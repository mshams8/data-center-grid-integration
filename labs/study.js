"use strict";
window.studyPanel = function(id,cfg) {
  const q=s=>document.querySelector(s);
  if(!["impedance-scan","model-holdout","ringdown","cooling-shift"].includes(id))return window.disturbancePanel(id,cfg);
  const box=document.createElement("div");
  box.className="study-insight";
  box.setAttribute("aria-live","polite");
  q("#plot").after(box);
  const help=document.createElement("div");
  help.className="study-hint";
  help.innerHTML={
   "impedance-scan":"<b>Source → R–L feeder → bus → load and shunt capacitance</b><br>Online and bypass use different assumed load slopes. Positive margin means all poles decay. Zero marks the stability boundary.",
   "ringdown":"<b>Forced response → input removed → free response</b><br>The vertical dashed line marks the switch. Look at the envelope after the switch, even if the largest peak occurs earlier.",
   "model-holdout":"<b>Teal solid</b> · averaged EMT &nbsp; <b style='color:#91390e'>Rust dashes</b> · single wait &nbsp; <b style='color:#614291'>Violet dots</b> · two zones<br>The two predictions overlap on short dips. The grey line marks clearance. CSV includes all three traces.",
   "cooling-shift":"<b>Reduce cooling → store heat → remove heat</b><br>The horizontal limit is 28 °C. The vertical line marks the start of recovery. Both are classroom assumptions."
  }[id];
  q("#equation").after(help);
  const link=document.createElement("a");link.href="../research/operating-cases/";link.textContent="Equations, Octave checks and PSCAD case";q("#back").append(" · ",link);
  q("#back a").href+="#"+id;
  return {clear(){box.replaceChildren()},draw(p,result){
    if(q("#code").value.trim()!==cfg.source_code.trim())return;
    const m=result.metrics;
    if(id==="impedance-scan"){
      const x=m["Normalized Routh margin"];
      box.textContent=(Math.abs(x)<1e-9?"At the stability boundary":x>0?"Stable in this model":"Unstable in this model")+" · "+(p.bypass?"Bypass":"Online")+" at SCR "+p.scr+". Compare the sign with the peak, then change the control bandwidth.";
    }else if(id==="model-holdout"){
      const a=m["PERC1-like RMSE (MW)"],b=m["PERC2-like RMSE (MW)"];
      box.textContent=(Math.abs(a-b)<1e-7?"Same errors. These observations cannot choose between the models.":(b<a?"The two-zone":"The single-wait")+" rule has lower error on this event.")+" Error includes the first sample at clearance.";
    }else if(id==="ringdown"){
      box.textContent="After switch-off the free envelope "+(p.damping_pct>0?"decays":p.damping_pct<0?"grows":"stays constant")+". The envelope ratio is independent of forcing frequency. A zero residual leaves no observable ringdown.";
    }else{
      const t=m["Peak temperature (deg C)"];
      box.textContent=(t>28?"Above the illustrative limit. Shorten or reduce the dispatch.":t===28?"At the limit, with no margin.":"Below the illustrative limit.")+" Grid import moves from 100 to "+(100-p.cut_MW)+" MW, then to "+(100+p.extra_MW)+" MW before returning to 100 MW.";
    }
  }};
};
