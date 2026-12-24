// Compare the replay's constant 100 ms steps with complete, non-overlapping meter intervals.
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const records = JSON.parse(get('records').textContent);
  const scenario = get('meter-case'), width = get('meter-width'), edge = get('meter-edge');
  const graph = get('meter-graph');
  const num = n => String(Math.round(n*1e6)/1e6);
  const unit = ticks => ticks === 9000 ? '15 min' : ticks === 600 ? '1 min' : num(ticks/10)+' s';
  const signed = n => (n>0?'+':n<0?'−':'')+Math.abs(n).toFixed(2);
  // The value at tick t applies to [t, t+1). A full bin may extend beyond the view.
  function calculate() {
    const ticks = +width.value;
    const mode = scenario.value;
    const raw = new Map(records[mode==='two'?1:0].map(row=>[Math.round(row[0]*10),row[2]]));
    const importAt = t => mode==='rise' ? (t>=105 && t<155 ? 110 : 100) : (raw.get(t) ?? 100);
    const anchor = edge.value==='split' && ticks>=50 ? 130 : 0;
    const bin = t => anchor+Math.floor((t-anchor)/ticks)*ticks;
    const sums = new Map();
    for (let t=0;t<170;t++) sums.set(bin(t),(sums.get(bin(t))||0)+importAt(t)-100);
    const mean = t => 100+(sums.get(bin(t))||0)/ticks;
    const start = bin(110);
    return {ticks,mode,start,importAt,mean,delta:sums.get(start)||0};
  }
  function plot(data) {
    const {start,ticks,importAt,mean} = data;
    const w = Math.floor(graph.clientWidth);
    if(w<130) return;
    const x=t=>42+(t+10)*(w-54)/180, y=v=>169-v*1.22;
    const short=w<380;
    const text=(a,b,s,anchor='middle')=>'<text x="'+a+'" y="'+b+'" text-anchor="'+anchor+'" font-size="12.5" fill="#244655">'+s+'</text>';
    let svg='<svg width="'+w+'" height="220" viewBox="0 0 '+w+' 220" aria-hidden="true">';
    const begin=x(Math.max(-10,start)), end=x(Math.min(170,start+ticks));
    svg+='<rect x="'+begin+'" y="22" width="'+Math.max(1,end-begin)+'" height="147" fill="#e1f0eb"/>';
    svg+=text(1,14,'Grid import (MW)','start');
    for(const v of [0,50,100,110]) {
      svg+='<path d="M42 '+y(v)+' H'+(w-12)+'" stroke="#bdcfcc"/>'+text(36,y(v)+(v===110?1:5),v,'end');
    }
    for(const t of (short?[0,50,100,150]:[0,20,50,80,100,120,150,170])){
      svg+=text(x(t),187,t/10);
    }
    svg+=text(w/2,212,'Seconds from first fault');
    for(const [fn,color,dash] of [[importAt,'#00675f',''],[mean,'#ad450d','7 5']]){
      let prev=fn(-10),d='M42 '+y(prev);
      for(let t=-9;t<170;t++){
        const val=fn(t);
        if(prev!==val){d+=' H'+x(t)+' V'+y(val);prev=val}
      }
      svg+='<path d="'+d+' H'+x(170)+'" stroke="'+color+'" fill="none" stroke-width="'+(dash?2.5:3.5)+'" stroke-dasharray="'+(dash||'none')+'"/>';
    }
    svg+='<circle cx="'+x(110)+'" cy="'+y(mean(110))+'" r="4.5" stroke="white" stroke-width="1.5" fill="#ad450d"/></svg>';
    graph.innerHTML=svg;
  }
  function render() {
    edge.disabled = +width.value<50;
    if(edge.disabled)edge.value='start';
    const data=calculate();
    const {mode,ticks,start,mean,delta}=data;
    const period = num(start/10)+' to '+num((start+ticks)/10)+' s';
    get('meter-title').textContent=num(mean(110))+' MW averaged over '+unit(ticks);
    get('meter-bounds').textContent='Interval containing 11 s · '+period+'. Change from 100 MW · '+signed(delta*1000/ticks)+' kW.';
    get('meter-math').textContent='Net energy in this interval relative to 100 MW is '+signed(delta/36)+' kWh. '+(ticks>180?'The plot shows only the event. The rest of the interval is at 100 MW.':'The shaded band marks the selected interval within the plot.');
    const explanation = mode==='rise'?'The isolated rise adds 10 MW for 5 s.':mode==='one'?'At 0 s import falls to 10 MW for 0.5 s. At 10.5 s it rises to 110 MW for 5 s.':'Import falls to 10 MW at 0 s and to 20 MW at 12 s, each for 0.5 s. The second dip interrupts the 110 MW plateau.';
    get('meter-context').textContent=explanation+' '+(ticks===1?'The two traces coincide.':edge.value==='split'?'The 13 s boundary divides the rise across two readings. The next interval averages '+num(mean(130))+' MW.':ticks>=600?'One reading covers the entire event. It cannot establish the peak or the order of events.':'Each step in the dashed line represents a complete interval average.');
    get('meter-key').textContent=unit(ticks)+' average';
    plot(data);
  }
  get('repeat').addEventListener('click',()=>{
    scenario.value=get('repeat').getAttribute('aria-pressed')==='true'?'two':'one';
    render();
  });
  scenario.onchange=()=>{
    // The isolated rise is a calculation on the meter only. Leave the replay intact.
    if(scenario.value!=='rise' && (scenario.value==='two')!==(get('repeat').getAttribute('aria-pressed')==='true'))get('repeat').click();
    render();
  };
  width.onchange=edge.onchange=render;
  for (const btn of document.querySelectorAll('#meter [data-verdict]'))btn.onclick=()=>{
    get('meter-answer').textContent=(btn.dataset.verdict==='no'?'Correct. ':'Check the time scale. ')+'A brief peak can coexist with a near-normal average. Use time-aligned voltage, MW, UPS input, cooling and charger records to reconstruct the sequence.';
  };
  new ResizeObserver(()=>plot(calculate())).observe(graph);
  render();
})();
