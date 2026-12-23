(()=>{
const checks={
 campus:['Which measurement distinguishes a UPS transfer from a drop in server use?','Compare UPS input and output power at the same time.','Read the campus meter alone.',0,'If the output holds while input falls, the UPS may be supplying power from storage. The campus meter combines several branches.'],
 dip:['When the input current limit binds, what else can restrict active power?','A larger battery nameplate always raises input power.','Reactive current shares the converter current limit.',1,'The active component of the current vector can shrink even when stored energy is ample.'],
 spectrum:['Can a gain correction resolve an aliased frequency?','No. Different frequencies can produce identical reported samples.','Yes. Multiplying the samples recovers their original frequency.',0,'Use a suitably sampled waveform or a higher reporting rate with known bandwidth. Gain alone cannot identify the source frequency.'],
 converter:['Which quantity establishes how long a converter can sustain an active-power response?','Peak current alone.','Usable energy at the required power, allowing for losses.',1,'Current limits delivery at an instant. Energy and losses constrain duration.'],
 dispatch:['After a flexibility call, which check captures a possible rebound?','Examine the recovery interval against the import limit.','Compare only the energy delivered during the call.',0,'Deferred work and battery charging can overlap after release. Check power as well as total energy.'],
 perc1:['Does a return of the connected fraction to one prove the original campus MW has returned?','Yes, for any voltage and operating mode.','No. Check terminal conditions, current and the other loads.',1,'The connected fraction describes availability. Actual MW also depends on voltage, controls and the rest of the campus.'],
 headroom:['Which condition must a firm import study consider if onsite generation can trip?','The resulting grid import under that outage.','Only the net annual energy purchased.',0,'A generator trip can increase grid draw immediately even when annual purchases are small.'],
 billing:['What input is essential when testing a minimum demand charge?','Only average monthly energy.','The contract basis and applicable billing floor.',1,'A demand charge can depend on reserved capacity even if the monthly energy use is low.'],
 deferral:['What evidence supports postponing a network upgrade?','Enough dependable relief in each binding interval.','A large annual total of flexible energy alone.',0,'Check the size, timing and availability of relief against the constraint throughout the deferral period.'],
 'dip-counter':['Would three voltage dips necessarily trigger the same response at wider spacing?','Yes. The total count is unchanged.','No. Earlier dips can leave the counting window.',1,'The controller counts qualifying dips within a moving time window. Test both the depth and the spacing.'],
 'cluster-timing':['Does cancelling the fundamental guarantee a smooth combined load?','No. Higher harmonics may still align.','Yes. Every harmonic cancels equally.',0,'A timing shift has a different phase effect at each harmonic. Inspect the residual spectrum.'],
 'shaft-response':['If buffering halves the shaft response, does that prove damping increased?','Yes. Response amplitude measures damping directly.','No. The forcing itself may have fallen.',1,'Compare decay or modal damping under equivalent conditions. Reduced forcing alone can reduce vibration.'],
 'voltage-screen':['A site remains connected. Can its power still miss the recovery target?','Yes. The grid input can stay below the required level.','No. A closed breaker guarantees full load.',0,'Verify the import trace against the stated timing and power criteria. Breaker position alone is insufficient.'],
 'smoothing-options':['A buffer meets the MW request. What should you check next?','Its power rating settles the question.','Energy headroom, losses and the return to the initial state.',1,'Power sets the immediate swing. A longer or repeated event also tests usable energy and replenishment.'],
 'held-out-dip':['How should a second dip be used to test the fit?','Keep the fitted parameters fixed and compare the new response.','Retune on the second dip before measuring the error.',0,'A held-out case tests prediction. Retuning turns it into another calibration case.']
};
for(const h of document.querySelectorAll('.lab.practice,.sys-lab')){
 const k=h.dataset.model||h.id, q=checks[k];if(!q||h.querySelector('.after26'))continue;
 const box=document.createElement('section');box.className='after26';box.setAttribute('aria-label','Interpret your results');
 const heading=document.createElement('h3');heading.textContent='Check your interpretation';
 const prompt=document.createElement('p');prompt.textContent=q[0];
 const msg=document.createElement('p');msg.setAttribute('role','status');
 box.append(heading,prompt);
 for(const i of [0,1]){
  const b=document.createElement('button');b.type='button';b.textContent=q[i+1];b.setAttribute('aria-pressed','false');
  b.addEventListener('click',()=>{box.querySelectorAll('button').forEach(z=>z.setAttribute('aria-pressed',String(z===b)));msg.textContent=(i===q[3]?'Correct. ':'Try again. ')+q[4]});box.append(b)
 }
 box.append(msg);(h.querySelector('.sys-panel')||h).append(box)
}
})();
