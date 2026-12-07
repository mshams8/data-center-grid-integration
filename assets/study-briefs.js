(() => {
  const readings={
    "recovery-clock":v=>{
      const mw=Math.min(100,60+0.5*v),diff=mw-90;
      return v+" MW/s gives "+mw+" MW after 500 ms. "+(diff<0?(-diff)+" MW below the target.":diff>0?diff+" MW above the target.":"Exactly at the 90 MW target.")+" Time to 90 MW: "+(30/v).toFixed(2)+" s.";
    },
    "shaft-screen":v=>{
      const index=0.4*(1-v/3000)**2;
      return v.toLocaleString("en-US")+" MVA gives an index of "+index.toFixed(4)+". The intact case is 0.0160. "+(index>0.01600001?"The assumed line-out case ranks higher.":index<0.01599999?"The intact case ranks higher.":"The cases have equal rank.")+" Check actual network configurations before drawing conclusions.";
    },
    "two-slopes":v=>{
      const a=200/v+80,b=220/v+60;
      return v.toFixed(2)+" pu/s gives A at "+a.toFixed(1)+" ms and B at "+b.toFixed(1)+" ms. "+(Math.abs(b-a)<1e-6?"The two times coincide.":"They differ by "+Math.abs(b-a).toFixed(1)+" ms.");
    }
  };
  document.querySelectorAll(".book-extra .be-adjust").forEach(box=>{
    const range=box.querySelector("input"),out=box.querySelector("output"),fn=readings[box.closest("section").id];
    if(!range||!out||!fn)return;
    const shaft=box.closest("section").id==="shaft-screen";
    if(shaft){
      const bars=document.createElement("div");
      bars.className="be-compare";bars.setAttribute("aria-hidden","true");
      bars.innerHTML='<span>Intact</span><i><b style="width:8.88889%"></b></i><span>0.0160</span><span>Line out</span><i><b></b></i><span></span>';
      box.insertBefore(bars,out);
    }
    function update(){
      const v=Number(range.value);
      out.textContent=fn(v);
      if(shaft){
        const index=0.4*(1-v/3000)**2;
        box.querySelector(".be-compare i:last-of-type b").style.width=100*index/.18+"%";
        box.querySelector(".be-compare span:last-child").textContent=index.toFixed(4);
        range.setAttribute("aria-valuetext",v.toLocaleString("en-US")+" MVA without the generator");
      }
    }
    range.addEventListener("input",update);
    box.querySelector("button").addEventListener("click",()=>{range.value=range.defaultValue;update();range.focus();});
    update();box.hidden=false;
  });
})();
