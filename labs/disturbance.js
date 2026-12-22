"use strict";
// Field records never populate synthetic controller parameters.
window.disturbancePanel = (id, cfg) => {
  if (!["ohio-dips", "recovery-clock", "shared-connection"].includes(id)) return {clear(){},draw(){}};
  const area = document.createElement("section"), note = document.createElement("p");
  area.className = "disturbance";
  note.className = "finding";
  note.setAttribute("aria-live", "polite");
  document.querySelector("#equation").after(area);
  document.querySelector("#plot").after(note);
  const num = n => Number(n.toFixed(3));
  if (id==="ohio-dips") {
    area.innerHTML = '<h2>Ohio field records</h2><label>Compare sites on <select id="event-date"></select></label><table><caption></caption><thead><tr><th>Site</th><th>Sags</th><th>Min. V</th><th>Drop<br>MW</th><th>Load retained</th></tr></thead><tbody></tbody></table><p id="contrast"></p><h2>Test a fictional dip counter</h2><p>The inputs below are independent of the date above. Change one setting at a time. Dots mark observations at dip ends.</p>';
    const date = area.querySelector("select");
    cfg.events.forEach((e,i)=>date.add(new Option(e.date,i)));
    function show() {
      const e = cfg.events[date.selectedIndex];
      area.querySelector("caption").textContent = e.total + " MW reduction across reporting sites · NERC Appendix B";
      const tbody = area.querySelector("tbody");
      tbody.replaceChildren();
      for(const [site,n,mw,keep,v] of e.rows) {
        const row = tbody.insertRow();
        const head = document.createElement("th");
        head.scope="row";head.textContent=site;row.append(head);
        for (const cell of [n,v,mw,keep]) row.insertCell().textContent = cell;
        if (keep !== "N/A") {
          const percent=document.createElement("span");percent.textContent=keep;row.lastChild.replaceChildren(percent);
          const bar=document.createElement("i");
          bar.style.setProperty("--share",keep);
          row.lastChild.append(bar);
        }
      }
      area.querySelector("#contrast").textContent = [
        "Compare A and F. Both saw three sags with nearly identical minima. A kept its load and F lost 65 MW. What else would you need to know?",
        "Each site saw one sag. Compare C and E. The deeper minimum did not produce the larger reduction.",
        "C, H and J each recorded four sags. A recorded count is not the transfer threshold. Site I has no reported data."
      ][date.selectedIndex];
    }
    date.onchange=show;show();
  } else if(id==="recovery-clock") {
    area.innerHTML = '<h2>Which response applies?</h2><p>All region boundaries below are invented. The marker follows the event voltage and duration.</p><div class="region-map"><svg viewBox="0 0 340 230" role="img" aria-label="Illustrative operating regions. Horizontal axis is event duration in milliseconds. Vertical axis is event voltage in per unit. The selected point is described below."><rect x="42" y="23" width="280" height="154" fill="#f1e3dd"/><path fill="#a5dcd8" d="M42 45h140v77H42Z"/><rect x="42" y="56" width="280" height="22" fill="#d5ead4"/><rect x="42" y="122" width="35" height="55" fill="#ffe2a3"/><g stroke="#546b75" stroke-width=".8" fill="none"><path d="M42 23v154h280M42 45h140v11M42 56h280M42 78h280M182 78v44H42M77 122v55"/><path stroke-dasharray="2 3" d="M182 122v55"/></g><g font-size="12" fill="#183743" font-family="system-ui"><text x="6" y="14">V (pu)</text><text x="11" y="31">1.4</text><text x="11" y="46">1.2</text><text x="11" y="59">1.1</text><text x="11" y="82">0.9</text><text x="11" y="126">0.5</text><text x="23" y="180">0</text><g text-anchor="middle"><text x="42" y="194">0</text><text x="77" y="194">250</text><text x="182" y="194">1,000</text><text x="322" y="194">2,000</text><text x="182" y="216">Event duration (ms)</text><g font-weight="bold"><text x="256" y="71">A</text><text x="137" y="105">B</text><text x="59" y="156">C</text><text x="256" y="136">D</text></g></g></g><circle id="selected-event" r="5" fill="#102f43" stroke="white" stroke-width="2" visibility="hidden"/></svg><p id="event-result"></p></div><div class="bands"><div><b>A · Maintain</b>0.90–1.10 pu inclusive. Hold 100 MW.</div><div><b>B · Retain</b>0.50 to below 0.90 pu or above 1.10 through 1.20 pu for up to 1 s. Retain at least 100 × min(V, 1) MW.</div><div><b>C · Stay connected</b>Below 0.50 pu for up to 250 ms. Import can fall to zero.</div><div><b>D · Coordinate return</b>Above 1.20 pu or beyond B or C duration. This example disconnects.</div></div>';
  } else {
    area.innerHTML = '<h2>Check the meter immediately after the event</h2><div class="bands"><div><b>Before the event</b>100 MW load − 60 MW generation = 40 MW import</div><div id="balance"></div><div id="direction"></div></div>';
  }
  function clear(){
    if (id==="recovery-clock"){
      area.querySelector("#selected-event").setAttribute("visibility","hidden");
      area.querySelector("#event-result").textContent="";
    }
    note.textContent="";
    for(const box of area.querySelectorAll(".current"))box.classList.remove("current");
    for(const box of area.querySelectorAll("#balance,#direction"))box.replaceChildren();
  }
  function draw(p,q){
    const m=q.metrics;
    if(document.querySelector("#code").value.trim()!==cfg.source_code.trim()){
      note.textContent="Edited model. Interpret the results using the assumptions in your code.";return;
    }
    if(id==="ohio-dips"){
      const first=m["First transfer (s)"];
      note.textContent=first==null?"No transfer. The rolling count never reached "+p.strikes+".":"The counter first triggers at "+num(first)+" s. A dip leaves the window when its start is more than "+p.window_s+" s old.";
    }else if(id==="recovery-clock"){
      const i=m["Region (1=A to 4=D)"];
      const point=area.querySelector("#selected-event");
      point.setAttribute("cx",42+p.duration_ms*0.14);
      point.setAttribute("cy",177-p.voltage_pu*110);
      point.setAttribute("visibility","visible");
      area.querySelector("#event-result").textContent=p.voltage_pu+" pu for "+p.duration_ms+" ms · Region "+"ABCD"[i-1];
      area.querySelectorAll(".bands div")[i-1].classList.add("current");
      note.textContent=i===1?"A · The example maintains full demand. The retained MW setting is ignored.":i===4?"D · The site disconnects. A coordinated reconnection is a different process from post-fault recovery.":"Region "+(i===2?"B":"C")+" · "+(m["Retention margin (MW)"]<0?"Below":"At or above")+" the retention floor. At "+num(p.duration_ms/1000+p.restore_s+p.deadline_s)+" s from onset, import is "+num(m["At deadline (MW)"])+" MW. The 90 MW target "+(m["Recovery margin (MW)"]<0?"is missed.":"is met.")+" The dashed line marks the target from healthy voltage to the deadline.";
    }else{
      const net=m["Import just after event (MW)"], stop=m["Battery duration (s)"], ac=stop?p.battery_MW:0;
      function label(id,title,value){
        const head=document.createElement("b");head.textContent=title;
        area.querySelector(id).replaceChildren(head,value);
      }
      label("#balance","At the disturbance",(100-p.load_drop)+" MW load − "+(60-p.gen_drop)+" MW generation "+(ac<0?"− ":"+ ")+Math.abs(ac)+" MW "+(ac<0?"discharge":"charge"));
      label("#direction","Meter at 0⁺ (signed import)",net===0?"Balanced · 0 MW":(net>0?"+":"−")+Math.abs(net)+(net>0?" MW · import from grid":" MW · export to grid"));
      area.querySelector("#direction").classList.add("current");
      note.textContent=(stop?"The battery stops at "+num(stop)+" s. ":"No battery support. ")+(m["Peak export (MW)"]>0?"The site exports at some point. Check the reverse-flow limit.":"The site never exports. Check the maximum import during restoration.");
    }
  }
  return {clear,draw};
};
