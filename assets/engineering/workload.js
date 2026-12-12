(() => {
 const panel=document.querySelector(".grid-decision .motion");
 if(!panel)return;
 const path=panel.querySelector("polyline"), bars=[...panel.querySelectorAll("rect")];
 const buttons=[...panel.querySelectorAll("button[data-mode]")],out=panel.querySelector("output");
 let mode=0,tick=0,timer;
 const examples=[
   [ [5,3,7,5],[4,6,6,4],[8,2,3,7],[6,5,4,5] ],
   [ [8,8,8,8],[8,8,8,8],[2,2,2,2],[2,2,2,2] ],
   [ [3,4,1,2],[9,5,8,8],[5,4,3,2],[4,5,8,9] ]
 ];
 function paint(){
   const data=examples[mode],row=data[tick%4];
   bars.forEach((b,i)=>{b.setAttribute("height",row[i]*10);b.setAttribute("y",119-row[i]*10)});
   path.setAttribute("points",Array.from({length:13},(_,i)=>(222+i*25)+","+(119-data[(tick+i)%4].reduce((a,b)=>a+b)*2.8)).join(" "));
   out.textContent="Interval "+(tick%4+1)+" of 4. Rack groups draw "+row.join(", ")+" MW. Total IT demand is "+row.reduce((a,b)=>a+b)+" MW.";
 }
 function pause(){clearInterval(timer);timer=null;panel.querySelector("[data-play]").textContent="Play"}
 buttons.forEach((b,i)=>b.onclick=()=>{pause();mode=i;tick=0;buttons.forEach(b2=>b2.setAttribute("aria-pressed",String(b===b2)));paint()});
 panel.querySelector("[data-step]").onclick=()=>{pause();tick++;paint()};
 panel.querySelector("[data-play]").onclick=e=>{if(timer)pause();else{e.target.textContent="Pause";timer=setInterval(()=>{tick++;paint()},1200)}};
 document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
 panel.hidden=false;paint();
})();