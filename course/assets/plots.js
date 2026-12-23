"use strict";
window.labPlots = (() => {
  const teal = "#00665d", gold = "#ad4a13", blue = "#354e90", ink = "#193b38";
  const fmt = (v, decimals=2) => Number(v.toFixed(decimals)).toLocaleString("en-US", {maximumFractionDigits:decimals});
  const label = (x, y, s, color=ink, anchor="middle", size=15) =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}">${s}</text>`;
  const line = (x,y,X,Y,c,w=2,dash="") =>
    `<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/>`;
  const rect = (x,y,w,h,color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" rx="3"/>`;
  const dot = (x,y,c) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${c}"/>`;
  const svg = (body,height,desc) =>
    `<svg viewBox="0 0 560 ${height}" role="img" aria-label="${desc}">${body}</svg>`;
  const legend = (pairs) => `<div class="lab-key">${pairs.map(([name,c,dash]) =>
    `<span><i style="border-color:${c};border-style:${dash?'dashed':'solid'}"></i>${name}</span>`).join("")}</div>`;
  const chart = (desc, content, height, keys=[]) => svg(content,height,desc) + legend(keys);
  function trend(desc, series, xMax, yMax, units, time, xMin=0) {
    const values=series.flatMap(row=>row[3].map(p=>p[1]));
    yMax=Math.max(yMax,Math.max(...values)*1.05);
    const x = t => 51 + 485 * (t-xMin)/(xMax-xMin);
    const y = v => 207 - 166*v/yMax;
    let body = label(12,19,units,ink,"start");
    for (let i=0; i<=4; i++) {
      const ordinate = i*yMax/4;
      const t=xMin+i*(xMax-xMin)/4;
      body += line(51,y(ordinate),536,y(ordinate),"#d1dcd7",1) +
        label(43,y(ordinate)+5,fmt(ordinate,1),ink,"end",14) +
        label(i===4?554:x(t),229,fmt(t,2),ink,i===4?"end":"middle",14);
    }
    if (xMin < 0) body += line(x(0),36,x(0),207,blue,1.8,"4 5");
    body += label(294,253,time);
    body+='<defs><clipPath id="trend-bounds"><rect x="49" y="39" width="489" height="170"/></clipPath></defs><g clip-path="url(#trend-bounds)">';
    for (const [,color,dashed,points] of series) {
      body += `<polyline fill="none" stroke="${color}" stroke-width="3.3" stroke-dasharray="${dashed?'8 5':''}" points="${points.map(([t,v])=>x(t)+","+y(v)).join(" ")}"/>`;
    }
    return chart(desc,body+'</g>',263,series);
  }
  function bars(rows,limit,unit,desc,limitLabel="limit") {
    const scale = 345/Math.max(1,limit || 0,...rows.map(r=>r[1]));
    let body = "";
    rows.forEach(([name,v,c],i)=>{
      const y=20+i*42;
      body+=label(6,y+5,name,ink,"start",15)+rect(143,y-11,345,22,"#edf1ec")+
        rect(143,y-11,v*scale,22,c)+label(551,y+5,fmt(v),ink,"end");
    });
    const base=rows.length*42;
    if (limit !== null) {
      const x = 143 + limit*scale;
      body += line(x,3,x,base,ink,2,"5 3")+label(143,base+19,`Dashed line · ${fmt(limit)} ${unit} ${limitLabel}`,ink,"start",14);
    } else body+=label(551,base+16,unit,ink,"end",14);
    return chart(desc,body,base+30);
  }
  function campus(c,r) {
    const battery = r.battery_MW > 0;
    const idle = "#abc0bb";
    function wire(points, live, color=teal) {
      return `<polyline points="${points}" stroke="${live?color:idle}" stroke-width="${live?3:2}" stroke-dasharray="${live?'':'5 5'}" fill="none"/>`+
        (live ? `<polyline class="lab-flow" points="${points}" stroke="white" stroke-width="1.8" fill="none" stroke-dasharray="5 17"/>`:"");
    }
    function node(x,y,w,title,value,live,color=teal) {
      return rect(x,y,w,55,live?"#e0f1e9":"#eff0ee") + label(x+w/2,y+22,title,ink,"middle",17) +
        label(x+w/2,y+44,value,live?color:"#576362","middle",16);
    }
    const path = ["AC → DC → AC", "Direct AC", "Static bypass"][c.mode];
    const branch = battery ? "DC → AC" : path;
    let body=wire("85,151 111,151",r.grid_MW>0)+ wire("111,151 111,301 153,301",c.cooling>0)+wire(c.dual?"111,48 111,180":"111,114 111,151",r.grid_MW>c.cooling);
    const rackX=453;
    for (let index=0; index<=c.dual; index++) {
      const y = c.dual ? 48 + index*132 : 114;
      const live = index===1 || !c.outage;
      const name = index===0?"A":"B";
      const flow = live ? r.IT_per_live_train_MW : 0;
      body += wire(`111,${y} 235,${y}`,live&&!battery);
      body += wire(`203,${y+63} 290,${y+63} 290,${y+25}`,live&&battery,gold);
      body += wire(`388,${y} ${rackX},${y}`,live,battery?gold:teal);
      body += node(235,y-28,153,`Train ${name} · ${flow} MW`,live?branch:"Isolated",live);
      body += node(130,y+36,112,`Battery ${name}`,`${battery?flow:0} MW`,live&&battery,gold);
    }
    body += node(0,124,94,"Meter",`${r.grid_MW} MW`,r.grid_MW>0);
    body += node(148,274,126,"Cooling",`${c.cooling} MW`,c.cooling>0);
    body += rect(rackX,20,106,188,r.IT_served_MW?"#e0f1e9":"#eff0ee")+
      label(506,93,"PDU",ink,"middle",17)+label(506,118,"IT racks",ink,"middle",17)+
      label(506,146,`${r.IT_served_MW} MW`,teal,"middle",17);
    const available = c.dual ? (c.outage?"B only":"A + B") : (c.outage?"None":"A only");
    const reading = r.IT_unserved_MW ?
      "Isolation leaves no complete train. All 80 MW of IT is unserved. The grid meter counts any remaining cooling demand." :
      battery ? "All live trains respond to the same dip. The batteries carry IT, so the grid meter sees only cooling." :
      c.mode===2 ? "The bypass connects the rack supply to the incoming source. Verify that source stays inside transfer and equipment limits." :
      c.dual ? "Each available train can supply the full IT load. Isolating one transfers its share to the other." :
      "One train supplies all 80 MW of IT. Isolating it would interrupt service.";
    return [["Grid meter",r.grid_MW,"MW"],["IT served",r.IT_served_MW,"MW"],["IT per live train",r.IT_per_live_train_MW,"MW"],
      chart(`Grid ${r.grid_MW} MW, battery ${r.battery_MW} MW, ${available}.`,body,342,[["Grid supply",teal],["Battery supply",gold],["Idle path",idle,true]]),reading];
  }
  function dip(c,r) {
    const d = c.duration_ms/1000, t = r.recovery_s, end=Math.max(Math.ceil(t),1);
    const pre=-d-0.1;
    const graph = trend("Grid import and battery output through the dip and recovery.",[
      ["Grid import",teal,false,[[pre,100],[-d,100],[-d,r.grid_MW],[0,r.grid_MW],[t,100],[end,100]]],
      ["Battery",gold,true,[[pre,0],[-d,0],[-d,r.battery_MW],[0,r.battery_MW],[t,0],[end,0]]]
    ],end,100,"MW","Seconds from voltage restoration",pre);
    return [["Grid during dip",r.grid_MW,"MW"],["Return time",t,"s"],["Battery total",r.total_kWh,"kWh"],graph,
      `At t = 0 the voltage recovers. During the dip the UPS takes ${fmt(r.UPS_input_MW)} MW against a ${fmt(r.ceiling_MW)} MW current-based ceiling. The battery covers ${fmt(r.battery_MW)} MW. It supplies ${fmt(r.total_kWh-r.ramp_kWh)} kWh during the dip and ${fmt(r.ramp_kWh)} kWh during recovery.`];
  }
  function spectrum(c,r) {
    const x = f => 38+f*4.08;
    let body = "";
    const boundary=r.apparent_Hz===0 || r.apparent_Hz===r.nyquist_Hz;
    const measured=r.filtered_peak_MW>0;
    const phase=boundary && measured;
    for (const [y,name,f,amp,color,dependent] of [
      [36,"Input power · peak",c.signal_Hz,r.physical_peak_MW,teal,false],
      [145,"PMU · ideal sampling",r.apparent_Hz,r.filtered_peak_MW,gold,phase]
    ]) {
      const top=y+56-amp*1.24;
      body+=label(5,y-16,name,ink,"start")+line(x(0),y+56,x(120),y+56,"#abbeb7");
      if (amp) {
        body+=line(x(f),y+56,x(f),top,color,4,dependent?"4 4":"");
        if (dependent) body+=line(x(f)-6,top,x(f)+6,top,color,3);
        else body+=dot(x(f),top,color);
      }
      const text = !amp?"No signal":dependent?`${fmt(f)} Hz · 0–${fmt(amp)} MW`:`${fmt(f)} Hz · ${fmt(amp)} MW`;
      body+=label(550,y+15,text,color,"end");
    }
    if (!phase) body+=line(x(r.nyquist_Hz),139,x(r.nyquist_Hz),201,blue,2,"5 4");
    else body+=label(550,194,"Phase dependent",gold,"end",14);
    body+=label(5,238,"60 Hz current · sideband positions",ink,"start")+line(x(0),286,x(120),286,"#abbeb7");
    for(const f of [r.lower_Hz,r.upper_Hz]) body+=line(x(f),261,x(f),286,blue,3);
    body+=line(x(60),250,x(60),286,ink,2,"4 3");
    for(let i=0;i<=120;i+=20)body+=label(x(i),309,i);
    body+=label(287,335,"Frequency (Hz)");
    const warning = !measured ? `The filter removes the signal. ${r.apparent_Hz} Hz is the mathematical fold only.` :
      r.apparent_Hz===0 ? "Every report samples the same phase. A constant offset or zero can result." :
      phase ? "At Nyquist the samples can alternate between opposite peaks or all fall at zero, depending on phase." :
      c.signal_Hz>r.nyquist_Hz ? "The peak folds below Nyquist. Raising gain alone cannot identify the original frequency." :
      "The input is below Nyquist. Confirm instrument gain at the oscillation frequency.";
    const keys=phase?[["Possible magnitude",gold,true]]:[["Nyquist limit",blue,true]];
    keys.push(["Current sidebands",blue]);
    return [["Sampled frequency",measured?r.apparent_Hz:"None",measured?"Hz":""],["Filtered peak",r.filtered_peak_MW,"MW"],["Nyquist limit",r.nyquist_Hz,"Hz"],
      chart(`Input ${c.signal_Hz} Hz. ${warning} Current sidebands at ${r.lower_Hz} and ${r.upper_Hz} Hz.`,body,345,keys),
      `${warning} The ${c.peak_MW} MW input peak spans ${2*c.peak_MW} MW peak to peak. The current sidebands lie at ${r.lower_Hz} and ${r.upper_Hz} Hz. Their heights are schematic.`];
  }
  function converter(c,r) {
    const radius=185, origin=64, base=231;
    const p = origin+radius*r.active_MW/r.capability_MVA;
    const q = base-radius*r.reactive_MVAr/r.capability_MVA;
    let body=`<path d="M64 46 A185 185 0 0 1 249 231 L64 231 Z" fill="#e9f3ee" stroke="${ink}" stroke-width="2"/>`+
      line(origin,base,p,base,teal,5)+line(p,base,p,q,gold,4,"6 3")+line(origin,base,p,q,blue,3)+dot(p,q,blue)+
      label(9,22,"Reactive power (MVAr)",ink,"start")+label(54,52,fmt(r.capability_MVA),ink,"end")+
      label(54,237,"0",ink,"end")+label(249,254,fmt(r.capability_MVA))+label(150,277,"Active power (MW)")+
      label(292,71,"At the current limit",ink,"start",17)+label(292,103,`${fmt(r.capability_MVA)} MVA available`,blue,"start")+
      label(292,137,`${fmt(r.active_MW)} MW while active`,teal,"start")+label(292,169,`${fmt(r.reactive_MVAr)} MVAr remaining`,gold,"start");
    const duration = r.supply_s;
    const notes=[];
    if (!c.request_MW) {
      notes.push("No active power is requested. The full current allowance is available for reactive support.");
    } else if (c.device) {
      notes.push("The conventional STATCOM can provide reactive support. A separate source must cover the active power request.");
    } else if (!c.usable_MWh) {
      notes.push("No usable battery energy remains. Only reactive support is available under these assumptions.");
    } else {
      if (c.request_MW>r.active_MW+1e-8) notes.push("The current ceiling limits output below the requested MW.");
      notes.push(`After ${c.delay_ms} ms the battery supplies ${fmt(r.active_MW)} MW for ${fmt(duration,3)} s.`);
      if (duration + c.delay_ms/1000 + 1e-6 < c.window_s) notes.push("Usable energy runs out before the window ends.");
      else if (c.delay_ms) notes.push("The initial delay leaves the first part of the window uncovered.");
    }
    notes.push(`Delivered energy is ${fmt(r.delivered_MWh,4)} MWh against ${fmt(r.required_MWh,4)} MWh requested.`);
    return [["Output after delay",r.active_MW,"MW"],["Reactive margin",r.reactive_MVAr,"MVAr"],["Window average",r.average_MW,"MW"],
      chart(`At ${fmt(r.active_MW)} MW the converter has ${fmt(r.reactive_MVAr)} MVAr of reactive capability.`,body,289),notes.join(" ")];
  }
  function rechargeTimeline(c,r) {
    const scale=377/Math.max(r.recovery_h,c.gap_h);
    const marker=157+scale*c.gap_h;
    const total=scale*r.recovery_h;
    const charge=scale*r.refill_h;
    const labelText = r.recovery_h ? "Recovery at the shared import limit" : "No local recovery energy required";
    let content=label(6,22,labelText,ink,"start",17)+label(6,59,"Hours",ink,"start",16)+
      rect(157,42,377,20,"#e7eee9")+rect(157,42,charge,20,teal)+
      rect(157+charge,42,Math.max(0,total-charge),20,gold)+
      line(marker,32,marker,71,ink,2.5,"5 3")+
      label(157,89,"0",ink,"middle",15)+
      label(539,89,`${fmt(Math.max(c.gap_h,r.recovery_h))} h`,ink,"end",15);
    const keys = [["Charging first",teal],["Workload catch-up",gold],[`Next call in ${c.gap_h} h`,ink,true]];
    return chart(`Charging takes ${fmt(r.refill_h)} hours. Total recovery takes ${fmt(r.recovery_h)} hours. The next call starts in ${c.gap_h} hours.`,content,98,keys);
  }
  function dispatch(c,r) {
    const total = c.workload_MW + r.battery_MW;
    const series=[["Total relief",teal,false,[[0,total],[r.run_h,total],[r.run_h,r.minimum_MW],[4,r.minimum_MW]]],
      ["Target",ink,true,[[0,50],[4,50]]],["Workload alone",gold,true,[[0,c.workload_MW],[4,c.workload_MW]]]];
    const immediate=total<50-1e-8 ? "From the start, "+fmt(total)+" MW falls "+fmt(50-total)+" MW short of the 50 MW target. " : "";
    const reading = r.shortfall_MWh>1e-6 ?
      immediate+`Delivery falls short by ${fmt(r.shortfall_MWh)} MWh.${r.run_h<4 ? ` Battery support ends ${fmt(60*(4-r.run_h),1)} minutes early.`:" The power limit binds."}`:
      "The site meets 50 MW through the entire call.";
    const onTime = r.recovery_gap_MWh<=1e-8;
    const refill = r.recovery_h ?
      `Charging needs ${fmt(r.grid_recharge_MWh)} MWh and deferred work adds ${fmt(r.catch_up_MWh)} MWh locally. At ${fmt(r.recovery_import_MW)} MW total import, recovery takes at least ${fmt(r.recovery_h)} h.` :
      "There is no local charging or catch-up load.";
    const repeat = !onTime ?
      `At the next call, ${fmt(r.recovery_gap_MWh)} MWh remains outstanding. Full recovery needs an average of ${fmt(r.minimum_spare_MW)} MW above baseline.` :
      r.shortfall_MWh>1e-6 ? "Recovery fits the gap, but the original 50 MW offer failed." :
      "The energy balance closes before or at the next call. Check workload deadlines and availability.";
    return [["Minimum relief",r.minimum_MW,"MW"],["Delivered",r.delivered_MWh,"MWh"],["Recovery time",r.recovery_h,"h"],
      trend("Delivered load relief throughout a four-hour call.",series,4,60,"MW","Hours from dispatch") + rechargeTimeline(c,r),
      `${reading} ${fmt(r.AC_budget_MWh)} MWh is available at the AC terminals. ${refill} ${repeat}`];
  }
  function perc1(c,r) {
    const clear=c.duration_ms, off=c.Tcease_ms;
    const last=Math.max(1000,r.end_ms+100);
    const remaining=100-r.ceased_pct;
    const points=r.ceased_pct?[[0,100],[off,100],[off,remaining],[r.restart_ms||last,remaining],
      [r.end_ms||last,r.final_online_pct],[last,r.final_online_pct]]:[[0,100],[last,100]];
    const mw=[[clear,r.post_clear_MW],[r.restart_ms||last,r.post_clear_MW],[r.end_ms||last,r.settled_MW],[last,r.settled_MW]];
    const graph=trend("UPS participation and campus MW. The MW trace starts at clearance.",[
      ["UPS online (%)",teal,false,points],["Campus after clearance (MW)",gold,true,mw],
      ["Voltage clears",blue,true,[[clear,0],[clear,100]]]
    ],last,100,"Online share (%) and campus import (MW)","Milliseconds from dip onset");
    const msg=c.voltage_pu>=c.Vcease_pu ? "The filtered voltage never falls below the threshold. All inputs remain active." :
      c.duration_ms<c.Tcease_ms ? "Voltage recovers before the qualifying timer expires. All inputs remain active." :
      !r.ceased_pct ? "The timer expires, but the share set to cease is zero." :
      !r.restart_ms ? "The ceased group stays off because its returning share is zero." :
      `The return starts at ${r.restart_ms} ms and ends at ${r.end_ms} ms from onset.`;
    return [["Ceased share",r.ceased_pct,"%"],["At clearance",r.post_clear_MW,"MW"],["After return",r.settled_MW,"MW"],graph,
      `${msg} ${fmt(r.final_online_pct)}% of the UPS group is online at the end. ${c.duration_ms===c.Tcease_ms && c.voltage_pu<c.Vcease_pu?"At equality this exercise qualifies the dip first. A sampled implementation may clear the timer first. ":""}During the dip, participation alone cannot establish MW.`];
  }
  function headroom(c,r) {
    const online=c.onsite_MW>0;
    const graph=bars([["Other demand",c.other_MW,blue],[online?"Before trip":"Starting load",r.before_total_MW,r.base_shortfall_MW?gold:teal],
      [online?"After trip":"No trip",r.after_total_MW,r.shortfall_MW?gold:teal]],c.limit_MW,"MW",online?"Total path loading before and after onsite generation trips.":"No onsite generation is running. Path loading does not change.");
    if (!online) return [["Path headroom",r.headroom_MW,"MW"],["Path excess",r.base_shortfall_MW,"MW"],["Campus import",r.normal_import_MW,"MW"],graph,
      "No generator is online. Trip-triggered relief is unavailable."+(r.headroom_MW<0?" Even with the campus offline, other demand exceeds the limit by "+fmt(-r.headroom_MW)+" MW. The utility needs independent relief or an upgrade.":r.base_shortfall_MW>0?" Reduce import using a separate control before relying on this loading.":" The present import fits this path screen.")];
    const notes=[r.normal_import_MW===r.post_trip_import_MW
      ? `Relief replaces the lost onsite supply. Campus import stays at ${r.normal_import_MW} MW.`
      : `Campus import changes from ${r.normal_import_MW} to ${r.post_trip_import_MW} MW.`];
    if (c.onsite_MW>c.campus_MW || c.secure_MW>c.campus_MW) notes.push("Credit stops at zero import. Export is excluded.");
    if (r.headroom_MW<0) notes.push(`Other demand alone exceeds the path limit by ${-r.headroom_MW} MW. The grid needs relief beyond this campus.`);
    else {
      if (r.base_shortfall_MW) notes.push(`The starting state exceeds the limit by ${r.base_shortfall_MW} MW. A post-trip response cannot correct it.`);
      if (r.shortfall_MW) notes.push(`The post-trip state needs another ${r.shortfall_MW} MW of path relief.`);
      if (!r.base_shortfall_MW && !r.shortfall_MW) notes.push("Both states fit the studied limit. Confirm relief timing and other system constraints.");
    }
    return [["Path headroom",r.headroom_MW,"MW"],["Pre-trip excess",r.base_shortfall_MW,"MW"],["Post-trip excess",r.shortfall_MW,"MW"],graph,notes.join(" ")];
  }
  function billing(c,r) {
    const graph=bars([["Ramp capacity",c.commitment_MW,blue],["Meter peak",c.peak_MW,teal],["Billing demand",r.billing_MW,gold]],null,"MW","Agreed ramp capacity, metered peak and applicable billing demand.");
    return [["Billing floor",r.floor_MW,"MW"],["Billing demand",r.billing_MW,"MW"],["Monthly charge",r.monthly_USD,"US$"],graph,
      `At US$8.08 per kW, metered demand alone costs US$${fmt(r.measured_cost_USD)}. ${r.extra_USD>0?`The floor adds US$${fmt(r.extra_USD)} this month.`:"The peak meets or exceeds the floor."} This covers one primary distribution charge.${c.peak_MW>c.commitment_MW?" The peak exceeds the ramp commitment. Check the service agreement.":""}`];
  }
  function compareSpending(r) {
    const width=383/Math.max(60,r.total_PV_million);
    const x=157;
    let body=label(6,22,"Present value · US$ million",ink,"start",17)+
      label(6,60,"Build now",ink,"start",16)+rect(x,43,width*60,21,blue)+
      label(6,102,"Defer",ink,"start",16)+rect(x,85,width*r.build_PV_million,21,teal)+
      rect(x+width*r.build_PV_million,85,width*(0.7+r.service_PV_million),21,gold)+
      line(x+60*width,32,x+60*width,114,ink,2,"5 3")+
      label(x+60*width,134,"60",ink,"middle",16);
    return chart(`Immediate build costs US$60 million. Deferred plan costs US$${fmt(r.total_PV_million,5)} million.`,body,143,
      [["Build now",blue],["Deferred project",teal],["Enabling and service",gold]]);
  }
  function deferral(c,r) {
    const rows=[0,1,2,3].map(i=> {
      const need=5+c.growth_MW_year*i;
      return [`Year ${i}`,need,need>c.relief_MW?gold:teal];
    });
    const graph=bars(rows,r.campus_credit_MW,"MW","Yearly required relief compared with the non-exporting campus limit.","available relief");
    const short = r.gap_MW > 0;
    const notes=[];
    if (short) {
      notes.push(`The first shortfall occurs in Year ${r.covered_years}. By Year 3 the remaining gap is ${fmt(r.gap_MW)} MW.`);
      if (r.background_excess_MW) notes.push(`Even at zero campus import, other loads exceed the path limit by ${fmt(r.background_excess_MW)} MW in Year 3.`);
      notes.push("Four-year deferral is infeasible with this relief. Price additional relief or earlier construction before comparing costs.");
      return [["Uncovered need",r.gap_MW,"MW"],["Years covered",r.covered_years,"of 4"],["Peak need",r.peak_need_MW,"MW"],graph,notes.join(" ")];
    } else {
      notes.push("Campus relief covers all four years.");
      if (Math.abs(r.saving_million)<1e-9) notes.push("The two plans have equal present cost.");
      else notes.push(r.saving_million>0 ? "Deferral costs less in this case." : "Building now costs less in this case.");
    }
    notes.push(`The project and deposit cost US$${fmt(r.build_PV_million)} million in present value. Add US$${fmt(r.service_PV_million)} million for service and US$0.70 million upfront.`);
    if (r.max_fee_million < 0) notes.push("Even a zero fee cannot cover the enabling cost.");
    else notes.push(`The financial break-even fee is US$${fmt(r.max_fee_million,Math.abs(r.saving_million)<0.01?6:3)} million per year.`);
    const near = Math.abs(r.saving_million)<0.01;
    const saving = near ? Math.round(r.saving_million*1e6) : r.saving_million;
    return [["Uncovered need",r.gap_MW,"MW"],["Deferred plan",near?fmt(r.total_PV_million,5):r.total_PV_million,"US$ m"],
      ["PV saving",saving,near?"US$":"US$ m"],graph + compareSpending(r),notes.join(" ")];
  }
  return {campus,dip,spectrum,converter,dispatch,perc1,headroom,billing,deferral};
})();
