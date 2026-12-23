"""Teaching notes and static traces generated from the interactive reference cases."""
from html import escape
from math import ceil, floor, log10, pi, sin

TAKEAWAYS = [
    "A fall in utility import can reflect a UPS transfer. Check rack power and the cooling feeder before estimating lost computing load.",
    "Once input current reaches its ceiling, lower voltage reduces available power. The battery must supply the difference for the full event.",
    "Check the counter reset interval as well as dip depth. Earlier dips can change the response to an otherwise identical event.",
    "Only the energy above the minimum DC voltage supports the load. Verify the converter threshold before relying on the calculated hold-up time.",
    "A sampled peak can be an alias. Seek a waveform record before assigning a physical frequency to the oscillation.",
    "A timing offset that cancels the fundamental can reinforce a harmonic. Compare the full spectrum at the meter.",
    "Proximity to a shaft mode warrants a closer study. Actual torque and fatigue exposure require the machine and shaft data.",
    "Compare the same interval at both sampling rates. An apparent low-frequency component may originate above the reporting bandwidth.",
    "At 70% retained demand the base case clears the 65% floor. At 50% it misses that floor even though both cases recover within two seconds. Check each criterion independently.",
    "Loss of a steady-state solution flags a stressed operating point. It cannot establish the dynamic response or protection sequence.",
    "Reactive current uses converter capacity. Check the remaining active current before promising simultaneous MW and voltage support.",
    "Compare the residual swing at the grid with storage duty and the workload deadline before choosing a mitigation.",
    "A successful dispatch can leave too little reserve for the next call. Check both state of charge and the available recharge window.",
    "The fraction that reconnects sets the endpoint. Faster ramping alone cannot restore demand that never reconnects.",
    "A close fit on the calibration dip does not establish performance on another dip. Keep an independent test event.",
    "The initial frequency slope depends on the size of the imbalance and system inertia. The peak also depends on the response that follows.",
    "Check each limiting interval. Headroom at opening can overstate the capacity available after other demand grows.",
    "A minimum bill can protect part of the investment if load arrives late. Verify which costs and years the agreement actually covers.",
    "At 25 MW of relief, Year 3 still needs 10 MW. Price the missing relief or an earlier upgrade before crediting any saving.",
    "A positive expected saving can coexist with an unacceptable failure outcome. Identify who funds and delivers the fallback.",
    "At 2 Hz the coordinated devices reduce a 10 MW swing to about 2.51 MW. With the battery alone the residual reaches 10.30 MW. Check the controller delay and phase before adding capacity.",
    "Read each storage device at its own terminals. One battery can absorb power at the site while the UPS battery supplies the racks.",
    "Voltage change alone does not determine flicker severity. Use the prescribed measurement method and observation period.",
    "Sites exposed to the same grid disturbance can respond differently. Compare local voltage, controls and equipment settings before assigning a cause.",
    "The measured recovery time depends on the clock origin. State both the start event and the threshold crossing.",
    "Loss of load can turn import into export while onsite generation remains online. Check both flow directions and the order of restoration.",
    "A stable isolated controller can interact with another device through the grid. Examine the combined response before assigning a limit.",
    "Keep the second event out of the calibration data. Compare timing and residual error before applying the model to another operating point.",
    "One second after forcing stops, the envelope falls to 37% of its initial free value with positive damping and rises to 129% with negative damping. Compare several peaks after 2 s.",
    "The thermal limit sets the available duration. Include cooling recovery and the next call when offering a reduction.",
    "Check when the input crosses the threshold and how long it stays there. A short crossing may never trigger cessation.",
    "Returning current changes the voltage at the connection point. Repeat the recovery study with a weaker grid before accepting a ramp.",
    "Battery energy left after two dips determines the margin for the third. Use the actual gap available for recharging.",
    "Adding 0.15 pu of assumed voltage support raises retained campus demand from 68 to 82.4 MW. Battery peak duty falls from 32 to 17.6 MW. Verify that the support can be delivered.",
    "The apparent drop is 7.33 MW, but the simultaneous undisturbed run shows that only 5 MW comes from the event. Check initialization before assigning the difference to the disturbance.",
    "With the weaker source the envelope grows to 182% after one second. Repeat the study over the credible range of grid strengths before accepting the control settings.",
    "At the coupling boundary the slow mode stops decaying. Stable individual controls alone cannot establish that the combined system is stable.",
    "Aligning the delay removes the 5 MW test error, but the 10 MW test still ends about 3 MW high. Check the limiting behavior before accepting the fit.",
    "The initial 100 MW includes 10 MW of charging while cooling is 10 MW below normal. When cooling restarts, overlap raises import to 110 MW for five seconds.",
    "At 1 s, the restored 95 MW clears the 90 MW target based on the window mean but misses the 99 MW target based on the last sample. Choose the reference before assessing recovery."
]
assert len(TAKEAWAYS)==40

def time_plot(n, solve, a, b):
    if n not in (21,29,34,35,36,37,38,39,40):
        return ''
    ref,alt=solve(a),solve(b)
    y=ref["series"]
    other=ref.get("other",[])
    lines=[y,alt["series"]]
    unit='MW'
    if n==21:
        lines.append([(t,a["swing_MW"]*sin(2*pi*a["frequency_Hz"]*t)) for t,_ in y])
        names=['Coordinated','Battery only','Without storage']
    elif n==29:
        names=['2% damping','−0.5% damping']
    elif n==34:
        names=['Base dip','With voltage support']
    elif n==35:
        lines=[y,other[0],other[1]]
        names=['Disturbed','Undisturbed','Settled baseline']
    elif n==36:
        unit='pu'
        names=['Base response','Weaker source']
    elif n==37:
        unit='pu'
        names=['Coupled slow mode','At the boundary']
    elif n==38:
        lines=[y,other[0]]
        names=['Model at 10 MW','Reference at 10 MW']
    elif n==39:
        lines=[y,*other]
        names=['Grid import','Cooling','Charging']
    elif n==40:
        lines=[y,*other]
        names=['Import at 1 s · 95 MW','Last sample target · 99 MW','Mean target · 90 MW']
    title={21:'Residual power at the grid',29:'Response after forcing stops at 2 s',34:'Campus import through the dip',
           35:'Disturbance and initialization drift',36:'Response at two grid strengths',37:'Slow mode as coupling increases',
           38:'Response to the larger test',39:'Cooling restart and charging',40:'Recovery against two baselines'}[n]
    xs=[t for line in lines for t,v in line]
    ys=[v for line in lines for t,v in line]
    x0,x1=min(xs),max(xs)
    lo,hi=min(ys),max(ys)
    rough=(hi-lo)/4
    mag=10**floor(log10(rough))
    step=next(k*mag for k in [1,1.5,2,2.5,3,4,5,6,8,10] if k*mag>=rough)
    bottom,top=floor(lo/step),ceil(hi/step)
    left,right=56,494
    x=lambda t:left+(right-left)*(t-x0)/(x1-x0)
    ypix=lambda v:246-211*(v/step-bottom)/(top-bottom)
    parts=[f'<figure class="guide-trace"><h3>{title}</h3><svg viewBox="0 0 520 304" role="img" aria-labelledby="trace-title trace-detail"><title id="trace-title">{title} ({unit})</title><desc id="trace-detail">{escape(TAKEAWAYS[n-1])}</desc><g fill="#143841" font-family="system-ui,sans-serif" font-size="19"><text x="54" y="21">{unit}</text>']
    for tick in range(bottom,top+1):
        v=tick*step
        yy=ypix(v)
        parts.append(f'<path d="M{left} {yy:.2f}H{right}" stroke="{("#839c9f" if not tick else "#c8dad8")}"/><text x="46" y="{yy+6:.2f}" text-anchor="end">{v:g}</text>')
    xt={21:[0,.25,.5,.75,1],29:[0,1,2,3,4],34:[0,.3,.8,1.5,2.5],35:[0,1,2,3,4,5],36:[0,.5,1,1.5,2],37:[0,1,2,3,4],38:[0,.5,1,1.5,2],39:[0,5,10,15],40:[-10,-5,0,1,3]}[n]
    for t in xt:
        xx=x(t)
        parts.append(f'<path d="M{xx:.2f} 246v6" stroke="#536e73"/><text x="{xx:.2f}" y="274" text-anchor="middle">{t:g}</text>')
    parts.append('<text text-anchor="middle" x="270" y="300">Time (s)</text></g>')
    if n in (29,35,39):
        t={29:2,35:1,39:10}[n]
        parts.append(f'<path d="M{x(t):.2f} 35V246" stroke="#475669" stroke-width="1.7" stroke-dasharray="4 4"/>')
    colors=['#006b65','#a44304','#6d4494']
    legend=[]
    for i,line in enumerate(lines):
        points=' '.join(f'{x(t):.1f},{ypix(v):.1f}' for t,v in line)
        dash=['none','10 5','3 5'][i]
        parts.append(f'<polyline points="{points}" fill="none" stroke="{colors[i]}" stroke-width="3" stroke-dasharray="{dash}" stroke-linejoin="round"/>')
        legend.append(f'<span><svg width="35" height="12" aria-hidden="true"><path d="M0 6H35" stroke="{colors[i]}" stroke-width="3" stroke-dasharray="{dash}"/></svg>{names[i]}</span>')
    if n==40:
        parts.append(f'<circle cx="{x(1):.1f}" cy="{ypix(95):.1f}" r="5" fill="#06383e" stroke="white" stroke-width="1.5"/>')
    return ''.join(parts)+'</svg><figcaption>'+''.join(legend)+'</figcaption></figure>'
