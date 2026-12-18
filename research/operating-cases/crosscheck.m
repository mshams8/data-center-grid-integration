% GNU Octave, no packages required. Run in this directory.
% Output each case as lab ID, preset (0 default), coordinate, value.
% Stable/unstable signs use eigenvalues independently of the Python Routh test.
out = [];
for k = 0:2
  sc = [3 3 9](k+1); gain = [0.45 0.9 0.9](k+1);
  X = 1/sc/abs(0.12+1i); R = 0.12*X;
  L = X/(120*pi); C = 0.60/(120*pi); T = 1/(160*pi);
  A = [-R/L,-1/L,0; 1/C,-.05/C,gain/C; 0,1/T,-1/T];
  assert((max(real(eig(A))) < 0) == (k != 1));
  for f = 0:500
    y = (2i*pi*f*eye(3)-A) \ [0;1/C;0];
    out(end+1,:) = [27,k,f,abs(y(2))];
  endfor
  % Reference current follows a voltage-feedforward R-L port in rotating coordinates.
  % Exact step by augmented matrix exponential, including the linear reference ramp.
  w = 120*pi; a = .195*w/.15; step = .005;
  E = expm(step*[-a,w,a,0;-w,-a,w,0;0,0,0,1;0,0,0,0]);
  current = [1;0];
  volt = [.4 .4 .7](k+1); clear_ms = [200 400 400](k+1);
  for t = -50:5:(clear_ms+1200)
    v = 1;
    if t>=0 && t<clear_ms, v=volt; endif
    frac=1; slope=0;
    from = clear_ms+[100 500 500](k+1);
    if volt<.5 && t>=50
      frac = .5+.5*max(0,min(1,(t-from)/400));
      if t>=from && t<from+400, slope=1.25; endif
    endif
    out(end+1,:)=[28,k,t,80*v*current(1)+20*v^2];
    full=min(1/v,1.2);
    current=E(1:2,:)*[current;frac*full;slope*full];
  endfor
  % Integrate the two oscillator states and two forcing states together.
  z=[.02 -.005 .02](k+1); a=16*pi; f=2*pi*[8 8 11](k+1);
  A=[0,1,0,0;-a^2,-2*z*a,a^2,0;0,0,0,f;0,0,-f,0];
  E=expm(A/200); state=[0;0;0;1];
  for i=0:800
    if i==400, state(3:4)=0; endif
    out(end+1,:)=[29,k,i/200,state(1)];
    state=E*state;
  endfor
  % Incremental heat balance with final partial minute.
  duration=[20 40 20](k+1); boost=[5 5 2](k+1);
  debt=0; t=0; out(end+1,:)=[30,k,0,24];
  while t<duration || debt>1e-10
    if t<duration, dt=1; debt+=20/60;
    else, dt=min(1,debt*60/(4*boost)); debt-=4*boost*dt/60;
    endif
    t+=dt; out(end+1,:)=[30,k,t,24+debt/2];
  endwhile
endfor
dlmwrite("octave.csv",out,"precision","%.16g");
printf("Wrote %d points. Eigenvalue signs passed.\n",rows(out));
