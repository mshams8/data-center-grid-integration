# Data Center Grid Integration · questions

## [Why can grid demand fall while data center servers stay online?](https://mshams8.github.io/data-center-grid-integration/questions/ups-transfer/)

A UPS can switch its energy source while keeping power at the racks. The utility meter sees the lost rectifier input even when the servers do the same work.

Trace the cooling feeder separately. With 80 MW on batteries and 20 MW of cooling still on the grid, the meter falls from 100 to 20 MW. Check UPS input and output records before calling this an IT outage.

[Source 1](https://www.se.com/sg/en/download/document/SPD_SADE-5TNM3Y_EN/) [Source 2](https://www.nerc.com/globalassets/our-work/webinars/large-loads-technical-conference-presenations-public.pdf)

## [How much power can a UPS draw during a voltage dip?](https://mshams8.github.io/data-center-grid-integration/questions/voltage-dip/)

At a fixed current ceiling, available input power falls with voltage. A battery can supply the difference until it reaches its power or energy limit.

At unity power factor, 0.5 pu voltage × 1.2 pu current × 80 MVA gives a ceiling of 48 MW. A 1 pu current command draws only 40 MW. Add cooling separately and integrate the deficit through recovery.

[Source 1](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/data_center_load_modeling_technical_reference_r3_clean.pdf) [Source 2](https://www.esig.energy/reports-briefs/large-load-interconnection-performance-requirements/)

## [Why might a UPS transfer on the third voltage dip?](https://mshams8.github.io/data-center-grid-integration/questions/repeated-dips/)

A protection counter can retain earlier events. A new dip can then meet a count threshold even if its depth and duration match the previous two.

In this teaching controller, dips at 0, 20 and 40 seconds fit one 60-second window. Move them farther apart. Check whether the counter resets on voltage recovery and whether operators must release a latch.

[Source 1](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/whitepaper-characteristics-and-risks-of-emerging-large-loads.pdf) [Source 2](https://www.nerc.com/globalassets/our-work/guidelines/reliability/RG_Risk-Mitigation-For-Emerging-Large-Loads.pdf)

## [How long can a server power supply ride through a loss of input?](https://mshams8.github.io/data-center-grid-integration/questions/server-hold-up/)

Divide the usable capacitor energy by the power deficit for an ideal constant-power interval. The usable energy ends at the converter’s minimum DC voltage.

With 5 mF, a fall from 400 to 300 V releases ½ × 0.005 × (400² − 300²) = 175 J. At 10 kW this lasts 17.5 ms. Check the actual shutdown voltage, efficiency and load.

[Source 1](https://www.wbdg.org/FFC/ARMYCOE/COETM/tm_5_689.pdf) [Source 2](https://www.se.com/sg/en/download/document/SPD_SADE-5TNM3Y_EN/) [Source 3](https://openstax.org/books/university-physics-volume-2/pages/8-3-energy-stored-in-a-capacitor)

## [How can a 23 Hz load oscillation appear at 7 Hz?](https://mshams8.github.io/data-center-grid-integration/questions/aliasing/)

Sampling at 30 reports per second makes a 23 Hz sinusoid indistinguishable from a 7 Hz component in an ideal sampled record.

The nearest image is at abs(30 − 23) = 7 Hz. Compare an independent waveform recorder and the reporting filter before attributing a 7 Hz peak to a physical mode.

[Source 1](https://www.pnnl.gov/publications/measurement-adequacy-monitoring-data-center-oscillations) [Source 2](https://arxiv.org/abs/2605.17190)

## [Can staggering AI workloads leave a large oscillation?](https://mshams8.github.io/data-center-grid-integration/questions/workload-staggering/)

Yes. The timing shift that cancels one frequency can align another. A lower fundamental alone does not establish that the total disturbance is smaller.

Three equal groups spaced by 120 degrees cancel at the fundamental. Their third harmonics shift by 360 degrees and add. Compare the residual spectrum with the plant’s sensitive frequencies.

[Source 1](https://arxiv.org/abs/2508.14318v2) [Source 2](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/whitepaper-characteristics-and-risks-of-emerging-large-loads.pdf)

## [Can a data center trigger subsynchronous torsional interaction?](https://mshams8.github.io/data-center-grid-integration/questions/torsional-interaction/)

A workload can excite a shaft mode through the network. A sustained tone near a natural frequency can force vibration even with positive damping. A claim of adverse control interaction requires evidence of feedback.

For a lightly damped mode at resonance, 1/(2 × 0.03) gives a magnification of about 16.7. Check electrical coupling, mode shapes and damping with the generator owner. The single-mode result cannot establish fatigue damage.

[Source 1](https://ssrn.com/abstract=7598920) [Source 2](https://arxiv.org/abs/2609.33553)

## [Does staying connected demonstrate voltage ride-through?](https://mshams8.github.io/data-center-grid-integration/questions/ride-through-screen/)

An energized breaker tells you little about how much active power the facility retained. Measure import during the dip and the time to restore demand against the applicable criteria.

On a common base and at unity power factor, retaining 0.70 pu power at 0.65 pu voltage takes about 1.08 pu current. Check the current ceiling, measurement point, timing definitions and applicability separately.

[Source 1](https://www.ercot.com/files/docs/2026/10/27/October-29-2026-Planning-Guide.pdf) [Source 2](https://www.ercot.com/mktrules/guides/noperating/library)

## [Can a STATCOM mitigate active power oscillations?](https://mshams8.github.io/data-center-grid-integration/questions/statcom-active-power/)

A conventional STATCOM controls reactive current. It can damp a coupled mode through voltage control, but sustained direct MW buffering requires an energy source or a change in load.

At half voltage the example converter has 50 MVA of capability. Allocating 40 MW leaves at most √(50² − 40²) = 30 MVAr. Test the actual control priority under low voltage and compare damping and residual MW independently.

[Source 1](https://arxiv.org/abs/2609.33553) [Source 2](https://doi.org/10.1049/gtd2.70369)

## [Can a 150 MWh battery deliver a four-hour data center flexibility call?](https://mshams8.github.io/data-center-grid-integration/questions/flexibility-delivery/)

The usable AC energy, the workload reduction and the requested duration determine delivery. Nameplate energy alone overstates what the grid can count on.

A 50 MW call needs 200 MWh. The workload supplies 80 MWh of reduction and the battery delivers 114 MWh. The 194 MWh total averages 48.5 MW and leaves an interval shortfall. Check catch-up and recharge before promising a repeat.

[Source 1](https://www.osti.gov/servlets/purl/1174175) [Source 2](https://www.esig.energy/wp-content/uploads/2026/04/ESIG-Large-Loads-Resource-Adequacy-report-2026.pdf)

## [How does a PERC1 cessation fraction change recovered MW?](https://mshams8.github.io/data-center-grid-integration/questions/perc-reconnection/)

Only the ceased fraction is eligible to reconnect in this simplified model. The rest of the protected load continues operating.

If 60% ceases and 75% of that part returns, 40% + 0.75 × 60% = 85% is online. This gives 68 MW on an 80 MW block and 88 MW with 20 MW of cooling.

[Source 1](https://www.powerworld.com/files/Power-Electronic-Reconnecting-and-Ceasing-PERC1-Load-Model.pdf) [Source 2](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/data_center_load_modeling_technical_reference_r3_clean.pdf)

## [Why does system frequency rise after a sudden loss of data center demand?](https://mshams8.github.io/data-center-grid-integration/questions/frequency-rise/)

Generation initially exceeds demand. In a synchronous system the excess accelerates rotating machines until frequency-sensitive demand and controls reduce the imbalance.

A 200 MW load loss on a 30,000 MVA base at 60 Hz with 4 seconds of inertia gives an initial rise of 60 × 200 / (2 × 4 × 30,000) = 0.05 Hz/s. Response delay affects the later peak. The numbers are synthetic.

[Source 1](https://www.pjm.com/-/media/DotCom/committees-groups/committees/oc/2026/20260806/20260806-item-05---dominion-july-loss-of-load-event---presentation.pdf) [Source 2](https://www.nerc.com/globalassets/our-work/webinars/large-loads-technical-conference-presenations-public.pdf) [Source 3](https://www.nrel.gov/docs/fy19osti/72578.pdf#page=22)

## [Does on-site generation remove the need for grid upgrades?](https://mshams8.github.io/data-center-grid-integration/questions/onsite-generation/)

An on-site unit can lower normal import while leaving a larger import requirement after a trip. The result depends on which contingencies and automatic reductions the service agreement covers.

The path has 105 − 70 = 35 MW available. A 40 MW site with 5 MW of local generation fits until the unit trips. Test whether 5 MW of relief is dependable within the permitted time.

[Source 1](https://www.eirgrid.ie/industry/becoming-customer/demand-connections) [Source 2](https://www.ferc.gov/sites/default/files/2026-06/EL25-49-002_0.pdf)

## [Who pays for transmission upgrades when a data center opens late?](https://mshams8.github.io/data-center-grid-integration/questions/transmission-upgrade-costs/)

The tariff and executed agreements determine the allocation. Check construction contributions, security, failure-to-energize terms and recovery of shared network costs separately.

Distinguish delay before service from low use after service. The example below covers the latter. An 85% floor on 20 MW yields 17 MW billed at a 10 MW peak. This distribution charge alone cannot tell you who funds a transmission upgrade.

[Source 1](https://www.aepohio.com/lib/docs/ratesandtariffs/Ohio/November_2026_Ohio_Power_Tariff_Book.pdf) [Source 2](https://www.aepohio.com/company/about/rates/data-center-tariff/) [Source 3](https://www.pjm.com/pjmfiles/directory/etariff/FercDockets/8328/20240906-er24-2990-000.pdf)

## [How can data center flexibility defer a grid upgrade?](https://mshams8.github.io/data-center-grid-integration/questions/grid-upgrade-deferral/)

A dependable reduction can postpone construction when it covers the binding intervals until the upgrade enters service. Compare avoided carrying costs with the cost and risk of procuring relief.

In the four-year example, the required relief grows from 5 to 15, 25 and 35 MW. An offer of 25 MW covers only three years. Compare costs only for schedules that can actually serve the load.

[Source 1](https://www.oregon.gov/energy/get-involved/Documents/06-John-McFarland-PGE-DCAC-05-29-2026.pdf) [Source 2](https://documents.dps.ny.gov/public/Common/ViewDoc.aspx?DocRefId=%7B809F1F9C-0000-C535-9ED3-8FC0D97EE293%7D)

## [When should a data center combine a fast buffer with a battery?](https://mshams8.github.io/data-center-grid-integration/questions/fast-buffer/)

A fast buffer can take rapid changes in demand while a battery handles slower energy transfers. Control delay and saturation can leave a residual swing even when both devices have ample energy.

A 20 ms delay at 2 Hz creates 360 × 2 × 0.020 = 14.4 degrees of phase lag. Compare the residual amplitude with and without the fast branch, then check each device’s current and energy duty.

[Source 1](https://arxiv.org/abs/2508.14318v2) [Source 2](https://doi.org/10.1049/gtd2.70369) [Source 3](https://www.esig.energy/reports-briefs/large-loads-behaviors-capabilities/)

## [Why can one battery charge while the UPS battery discharges?](https://mshams8.github.io/data-center-grid-integration/questions/two-batteries/)

They serve different control objectives. The UPS supports the racks while a separate battery can absorb grid power during a controlled return of the UPS input.

Immediately after clearance, 40 MW of UPS input plus 20 MW of cooling and 40 MW of charging restores 100 MW at the meter. The UPS battery still supplies 40 MW. Check headroom and state of charge on both devices.

[Source 1](https://www.nerc.com/globalassets/our-work/guidelines/reliability/RG_Risk-Mitigation-For-Emerging-Large-Loads.pdf) [Source 2](https://www.eaton.com/us/en-us/products/backup-power-ups-surge-it-power-distribution/backup-power-ups/dual-purpose-ups-technology.html) [Source 3](https://www.nerc.com/globalassets/our-work/guidelines/reliability/RG_Risk-Mitigation-For-Emerging-Large-Loads.pdf)

## [How can a load drop turn a shared connection into an exporter?](https://mshams8.github.io/data-center-grid-integration/questions/reverse-power/)

If on-site generation continues and load falls by more than the initial import plus local absorption, net power reverses. Define positive power as import before adding the changes.

Starting at 40 MW import, losing 80 MW of demand and absorbing 30 MW gives 40 − 80 + 30 = −10 MW. That is 10 MW of export. Check reverse-power protection and the permitted operating modes.

[Source 1](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/whitepaper-characteristics-and-risks-of-emerging-large-loads.pdf) [Source 2](https://www.ferc.gov/sites/default/files/2026-06/EL25-49-002_0.pdf) [Source 3](https://www.nerc.com/globalassets/our-work/white-papers/white-paper-large-load-disturbance-performance.pdf#page=48)

## [How should engineers screen a data center for EMT studies?](https://mshams8.github.io/data-center-grid-integration/questions/emt-screening/)

Start with the study question and identify the fastest controls, protection and network interactions that could change the decision. Escalate when the available model cannot represent those mechanisms or the result is sensitive to uncertain settings.

For a 125 Hz feature the period is 8 ms. Check model bandwidth, nearby controls, bypass paths and the source impedance over frequency. A short-circuit ratio or a single peak alone cannot waive electromagnetic transient studies or model requirements.

[Source 1](https://www.esig.energy/wp-content/uploads/2026/04/ESIG-Large-Loads-Modeling-for-Dynamic-Studies-report-2026d.pdf) [Source 2](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/data_center_load_modeling_technical_reference_r3_clean.pdf) [Source 3](https://github.com/simscape/Data-Center-Simscape)

## [How do PERC1 and PERC2 differ for data center load modeling?](https://mshams8.github.io/data-center-grid-integration/questions/perc1-perc2/)

PERC1 represents cessation and reconnection with a compact set of controls. PERC2 supports more detailed voltage zones and recovery logic. Select the simplest model that reproduces independent events over the required range.

Fit a 200 ms dip and withhold a 400 ms dip. Compare errors on the longer disturbance before choosing the extra parameters. The two teaching models isolate one timing difference and do not implement the full specifications.

[Source 1](https://www.powerworld.com/files/Power-Electronic-Reconnecting-and-Ceasing-PERC1-Load-Model.pdf) [Source 2](https://www.powerworld.com/WebHelp/Content/TransientModels_HTML/Load%20Characteristic%20PERC2.htm) [Source 3](https://www.powerworld.com/WebHelp/Content/TransientModels_HTML/Load%20Characteristic%20PERC2.htm)

## [Why can a data center cause negative damping?](https://mshams8.github.io/data-center-grid-integration/questions/negative-damping/)

A power controller can return energy to an oscillatory mode if its gain and phase reinforce the motion. A periodic workload can also force a stable mode. Distinguish these mechanisms before changing controls.

For an 8 Hz mode with 2% damping the free envelope after one second is exp(−0.02 × 2π × 8) ≈ 0.366 times its starting value. Remove forcing in the model and compare growth with decay. In field records, first check for continuing inputs.

[Source 1](https://arxiv.org/abs/2609.33553) [Source 2](https://arxiv.org/abs/2605.17190) [Source 3](https://mshams8.github.io/data-center-grid-integration/chapter-04.html)

## [How much cooling demand can a data center shift?](https://mshams8.github.io/data-center-grid-integration/questions/cooling-flexibility/)

Thermal storage buys time until the hottest equipment reaches its limit. Available cooling capacity after the event determines whether the facility can recover safely.

Cutting electrical input by 5 MW for 20 minutes saves 1.67 MWh during dispatch. At a coefficient of performance of four, 6.67 MWh of heat removal is postponed. Check local temperatures and the rebound peak.

[Source 1](https://www.osti.gov/servlets/purl/1174175) [Source 2](https://www.energy.gov/sites/default/files/2024-07/best-practice-guide-data-center-design_0.pdf) [Source 3](https://github.com/simscape/Data-Center-Simscape)

## [Why can a UPS pass one dip and fail on the next?](https://mshams8.github.io/data-center-grid-integration/questions/repeat-reserve/)

A short interval can leave too little time to replace the previous discharge. Calculate reserve just before each event and check deliverable power independently.

A 60 MW deficit for 450 ms uses 7.5 kWh. At 3 MW a half-second gap restores only 0.417 kWh before losses. Starting with 18 kWh leaves about 3.83 kWh before the third dip.

[Source 1](https://www.nerc.com/globalassets/our-work/guidelines/reliability/RG_Risk-Mitigation-For-Emerging-Large-Loads.pdf) [Source 2](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/data_center_load_modeling_technical_reference_r3_clean.pdf) [Source 3](https://mshams8.github.io/data-center-grid-integration/research/ride-through/#replay)

## [Does a return to pre-event MW prove that a data center has recovered?](https://mshams8.github.io/data-center-grid-integration/questions/recovery-balance/)

Charging can mask missing cooling load. Check the grid meter, IT service, cooling status and stored energy on the same clock.

A 10 MW cooling shortfall can cancel 10 MW of charging at the meter. If cooling restarts at 10 seconds and charging lasts 15 seconds, import can exceed baseline by 10 MW for five seconds.

[Source 1](https://www.nerc.com/globalassets/our-work/guidelines/reliability/RG_Risk-Mitigation-For-Emerging-Large-Loads.pdf) [Source 2](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/whitepaper-characteristics-and-risks-of-emerging-large-loads.pdf) [Source 3](https://www.nerc.com/globalassets/standards/projects/2026-03/related-files/project-2026-03-webinar-day-3-12172026.pdf)

## [Which baseline should engineers use to measure load recovery?](https://mshams8.github.io/data-center-grid-integration/questions/recovery-baseline/)

Use the baseline specified for the assessment and record its window, sampling and exclusions. A ramp before the event can make the last sample quite different from a window mean.

With 95 MW restored, the result is 95% of a 100 MW mean but only 86.4% of a 110 MW final sample. The same trace falls on opposite sides of a 90% screen. Report both values if the definition is unsettled.

[Source 1](https://www.esig.energy/reports-briefs/large-load-interconnection-performance-requirements/) [Source 2](https://www.nerc.com/globalassets/our-work/guidelines/reliability/RG_Risk-Mitigation-For-Emerging-Large-Loads.pdf) [Source 3](https://www.nerc.com/globalassets/standards/projects/2026-03/related-files/project-2026-03-webinar-day-2-12162026.pdf)
