"use strict";
(()=>{
const format=(n,d)=>n.toFixed(d).replace(/^-0([.]0+)$/,'0$1');
const data=JSON.parse(document.getElementById("samples").textContent);
const get=id=>document.getElementById(id);
const fields=[["Voltage · pu",1,3],["Campus P · %",2,1],["Campus Q · % of P₀",8,2],["UPS input P · %",3,1],["Cooling drive P · %",4,1],["UPS DC link · pu",7,3]];
const panels=fields.map(([label,n,d],i)=>{
  const panel=document.createElement("div");panel.className="plot";
  const y=data.map(a=>a[n]),lo=Math.min(...y),hi=Math.max(...y);
  const min=Math.floor(10*(lo-.05*(hi-lo)))/10,max=Math.ceil(10*(hi+.05*(hi-lo)))/10;
  const Y=v=>100-86*(v-min)/(max-min),X=j=>47+303*j/599;
  const ticks=[min,(min+max)/2,max].map(v=>'<path d="M47 '+Y(v)+' H350" stroke="#d7e3e0"/><text x="41" text-anchor="end" y="'+(Y(v)+4)+'">'+Number(v.toFixed(2))+'</text>').join("");
  const clock=[4,5,6,7,8,9,10].map(t=>'<text x="'+X((t-4)*100)+'" y="119" text-anchor="middle">'+t+'</text>').join("");
  panel.innerHTML='<p>'+label+'<b></b></p><svg role="img" aria-label="'+label+' from 4 to 10 seconds. See the table and CSV for values." viewBox="0 0 374 128"><rect x="'+X(126)+'" y="14" width="'+(X(426)-X(126))+'" height="86" fill="#fff0d9"/>'+ticks+clock+'<polyline points="'+y.map((v,j)=>X(j).toFixed(2)+","+Y(v).toFixed(2)).join(" ")+'" stroke="'+(i===1?"#153d5a":"#006e67")+'" stroke-width="2.5" fill="none"/><line y1="10" y2="100" stroke="#a44313" stroke-width="1.6"/><circle r="4.3" fill="#a44313"/></svg>';
  get("charts").append(panel);
  return j=>{
    const line=panel.querySelector("line"),dot=panel.querySelector("circle");
    line.setAttribute("x1",X(j));line.setAttribute("x2",X(j));dot.setAttribute("cx",X(j));dot.setAttribute("cy",Y(y[j]));
    panel.querySelector("b").textContent=format(y[j],d);
  };
});
const buttons=Array.from(document.querySelectorAll("button[data-i]"));
function draw(){
 const j=Number(get("clock").value),a=data[j],on=a[9]===1;
 panels.forEach(render=>render(j));
 get("now").textContent=a[0].toFixed(2)+" s · "+(j<100?"Before dip":j<126?"During dip · backup inactive":on?(j<201?"During dip · backup enabled":"Voltage rising · backup enabled"):Math.abs(a[2]-data[0][2])<=data[0][2]/100?"Demand restored · backup off":a[2]>=90?"Demand ≥90% · backup off":"Backup released · demand recovering");
 get("clock").setAttribute("aria-valuetext",get("now").textContent);
 for(const [id,n] of [["feed",2],["drive",4],["fixed",5],["front",3]])get(id).textContent=format(a[n],1)+"%";
 get("bmode").textContent=on?"Backup on":"Backup off";
 get("batpath").setAttribute("stroke",on?"#a84a16":"#9ca8aa");
 get("batpath").setAttribute("stroke-dasharray",on?"none":"4 5");
 get("inpath").setAttribute("stroke-dasharray",on?"4 5":"none");
 get("meaning").textContent= (j<100?"Before the dip, the UPS accounts for about 65% of campus import.":j<126?"The voltage has fallen. Watch how the input responds before backup engages.":on?"Backup is active. Follow the other branches to explain the power still drawn from the grid.":a[2]<90?"Backup has released. Check whether campus power has returned as well.":Math.abs(a[2]-data[0][2])<=data[0][2]/100?"Campus import is within 1% of the initial level at this sample. This does not establish battery recharge or sustained recovery.":"Campus import has crossed the 90% level. Use the full export to test how long it stays there.")+" Campus "+format(a[2],1)+"%, UPS "+format(a[3],1)+"%, drive "+format(a[4],1)+"%, static "+format(a[5],1)+"%.";
 buttons.forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.i===j)));
}
buttons.forEach(b=>b.onclick=()=>{get("clock").value=b.dataset.i;draw()});
get("clock").addEventListener("input",draw);draw();
})();
