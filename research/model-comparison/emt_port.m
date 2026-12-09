function emt_port(case_file, result_dir)
  c = jsondecode(fileread(case_file));
  omega = 2*pi*c.frequency_hz;
  L = c.x_pu / omega;
  lambda = (c.r_pu + c.kp_pu) / L;
  for k = 1:numel(c.scenarios)
    event = c.scenarios(k);
    if !isscalar(event.voltage) || !isfinite(event.voltage) || event.voltage <= 0
      error('This comparison requires finite, strictly positive terminal voltage.');
    endif
    for step = c.steps_us(:)'
      h = step * 1e-6;
      t = (0:round(c.end_s/h))' * h;
      % Integer event boundaries avoid a floating-point one-sample relay delay.
      ix = (0:(length(t)-1))';
      enter = round(c.start_s/h); clear_at = round(c.clear_s/h);
      voltage = ones(size(t));
      voltage(ix >= enter & ix < clear_at) = event.voltage;
      fraction = ones(size(t));
      if event.voltage < c.cease_below_pu && (clear_at-enter) >= round(c.cease_dwell_s/h)
        cease = enter + round(c.cease_dwell_s/h);
        release = clear_at + round(c.reconnect_wait_s/h);
        fraction(ix >= cease) = c.retained_fraction;
        restore = ix >= release;
        fraction(restore) = min(1,c.retained_fraction + (1-c.retained_fraction)*(ix(restore)-release)*h/c.reconnect_ramp_s);
      endif
      ref = fraction .* min(c.i_max_pu,1./voltage);
      forced = isfield(c,'modulation_hz');
      if forced
        ref = c.mean_current + c.amplitude_current*sin(2*pi*c.modulation_hz*t);
      endif
      % Midpoint reference for each step. Preserve jump discontinuities at nodes.
      mid_fraction = fraction(1:end-1);
      recovering = (mid_fraction < 1 & fraction(2:end) > mid_fraction);
      mid_fraction(recovering) = (mid_fraction(recovering)+fraction(find(recovering)+1))/2;
      amp_mid = mid_fraction .* min(c.i_max_pu,1./voltage(1:end-1));
      if forced
        amp_mid = c.mean_current + c.amplitude_current*sin(2*pi*c.modulation_hz*(t(1:end-1)+h/2));
      endif
      theta = omega*t + [0,-2*pi/3,2*pi/3];
      cs = cos(theta); sn = sin(theta);
      v = voltage .* cs;
      % v_bridge = v_open - kp*(i_ref-i); plug into the R-L branch equation.
      % On an interval use the one-sided source magnitude for both endpoints.
      vleft = voltage(1:end-1);
      c0 = cs(1:end-1,:); c1 = cs(2:end,:);
      open0 = (vleft-c.r_pu*amp_mid).*c0 + c.x_pu*amp_mid.*sn(1:end-1,:);
      open1 = (vleft-c.r_pu*amp_mid).*c1 + c.x_pu*amp_mid.*sn(2:end,:);
      d0 = (vleft.*c0-open0+c.kp_pu*amp_mid.*c0)/L;
      d1 = (vleft.*c1-open1+c.kp_pu*amp_mid.*c1)/L;
      den = 1+h*lambda/2; a = (1-h*lambda/2)/den;
      forcing = h*(d0+d1)/(2*den);
      current = zeros(size(v)); current(1,:) = ref(1)*cs(1,:);
      for phase = 1:3
        current(2:end,phase) = filter(1,[1,-a],forcing(:,phase),a*current(1,phase));
      endfor
      bridge = (voltage-c.r_pu*ref).*cs + c.x_pu*ref.*sn - c.kp_pu*(ref.*cs-current);
      ups_mw = (2/3)*c.ups_mva*sum(v.*current,2);
      aux_mw = (2/3)*c.cooling_mw_at_nominal*sum(v.^2,2);
      grid_mw = ups_mw + aux_mw;
      save('-mat7-binary',fullfile(result_dir,sprintf('%s-%dus.mat',event.id,step)),'t','v','current','bridge','fraction','ref','ups_mw','aux_mw','grid_mw');
    endfor
  endfor
endfunction
