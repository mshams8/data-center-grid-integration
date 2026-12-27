# Data Center Grid Integration · experiments

## [Campus import across UPS and cooling paths](https://mshams8.github.io/data-center-grid-integration/experiments/01-campus/)

Follow a rack load through the available UPS trains and compare the meter reading.

The simplified UPS state and common-dip assumption do not establish the reliability or certification tier of a real campus.

[Source 1](https://www.se.com/sg/en/download/document/SPD_SADE-5TNM3Y_EN/) [Source 2](https://www.nerc.com/globalassets/our-work/webinars/large-loads-technical-conference-presenations-public.pdf)

## [Voltage dip, transfer and return](https://mshams8.github.io/data-center-grid-integration/experiments/02-dip/)

Track the transfer to stored energy and the ramp back to grid supply.

Unity power factor, a common voltage at the PCC and UPS input, and fixed cooling draw are assumed.

[Source 1](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/data_center_load_modeling_technical_reference_r3_clean.pdf) [Source 2](https://www.esig.energy/reports-briefs/large-load-interconnection-performance-requirements/)

## [Repeated dips and transfer counters](https://mshams8.github.io/data-center-grid-integration/experiments/03-dip-counter/)

Change the spacing of disturbances and watch the rolling trip count.

Thresholds, reset logic and counting intervals are illustrative. Do not infer installed protection settings.

[Source 1](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/whitepaper-characteristics-and-risks-of-emerging-large-loads.pdf) [Source 2](https://www.nerc.com/globalassets/our-work/guidelines/reliability/RG_Risk-Mitigation-For-Emerging-Large-Loads.pdf)

## [How long can the DC link support the PSU?](https://mshams8.github.io/data-center-grid-integration/experiments/04-dc-hold-up/)

Relate stored capacitor energy to the duration of an input interruption.

This ideal calculation assumes a constant deficit, zero losses and a regulated DC load. The declining trace beyond threshold extrapolates the energy balance; an actual unit may switch off.

[Source 1](https://www.wbdg.org/FFC/ARMYCOE/COETM/tm_5_689.pdf) [Source 2](https://www.se.com/sg/en/download/document/SPD_SADE-5TNM3Y_EN/) [Source 3](https://openstax.org/books/university-physics-volume-2/pages/8-3-energy-stored-in-a-capacitor)

## [Why a reported frequency can differ from the forcing frequency](https://mshams8.github.io/data-center-grid-integration/experiments/05-spectrum/)

Compare a real-power oscillation with the frequency reported by a sampled record.

A single reported peak cannot identify its true frequency. A measured filter and an independent waveform record are needed to attribute a field response.

[Source 1](https://www.pnnl.gov/publications/measurement-adequacy-monitoring-data-center-oscillations) [Source 2](https://arxiv.org/abs/2605.17190)

## [Staggered workload starts](https://mshams8.github.io/data-center-grid-integration/experiments/06-cluster-timing/)

Spread cluster starts in time and measure the combined demand ramp.

Favorable cancellation depends on repeatable timing. It may change if jobs drift or run in fewer groups.

[Source 1](https://arxiv.org/abs/2508.14318v2) [Source 2](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/whitepaper-characteristics-and-risks-of-emerging-large-loads.pdf)

## [Shaft response to periodic forcing](https://mshams8.github.io/data-center-grid-integration/experiments/07-shaft-response/)

Move the forcing frequency toward a mechanical mode and inspect the response.

Changing the amplitude of forcing changes torque exposure. Determining actual modal damping or fatigue requires machine-specific evidence.

[Source 1](https://ssrn.com/abstract=7598920) [Source 2](https://arxiv.org/abs/2609.33553)

## [Which oscillation survives the reporting rate?](https://mshams8.github.io/data-center-grid-integration/experiments/08-sampled-spectrum/)

Locate the apparent frequency of a sampled oscillation and inspect spectral leakage.

Synthetic samples of real power with an ideal rectangular window. A PMU reporting rate, waveform sample rate and filter bandwidth describe different parts of the measurement chain. This example omits filtering and noise.

[Source 1](https://www.pnnl.gov/publications/measurement-adequacy-monitoring-data-center-oscillations) [Source 2](https://numpy.org/doc/stable/reference/routines.fft.html)

## [Screen voltage ride-through, retained power and recovery time](https://mshams8.github.io/data-center-grid-integration/experiments/09-voltage-screen/)

Compare retained demand and recovery timing with an illustrative voltage envelope.

One screening envelope and declared route are represented. A screen cannot establish every dynamic limit or project-specific obligation.

[Source 1](https://www.ercot.com/files/docs/2026/10/27/October-29-2026-Planning-Guide.pdf) [Source 2](https://www.ercot.com/mktrules/guides/noperating/library)

## [When does a steady-state voltage solution disappear?](https://mshams8.github.io/data-center-grid-integration/experiments/10-weak-grid/)

Trace the high-voltage branch as source strength and reactive demand change.

One 1 pu source and constant P and Q. The ratio is on the stated load base. A feasible solution does not establish control stability or determine whether an EMT study is necessary.

[Source 1](https://www.esig.energy/reports-briefs/transmission-planning-large-loads/) [Source 2](https://publications.lib.chalmers.se/records/fulltext/243594/243594.pdf#page=28)

## [BESS versus STATCOM under a current limit](https://mshams8.github.io/data-center-grid-integration/experiments/11-converter/)

Allocate limited converter current between active and reactive power.

The current circle is instantaneous capability. Usable battery energy, response delay and duration constrain real-power support; the conventional STATCOM here supplies reactive power.

[Source 1](https://arxiv.org/abs/2609.33553) [Source 2](https://doi.org/10.1049/gtd2.70369)

## [Workload smoothing and fast storage](https://mshams8.github.io/data-center-grid-integration/experiments/12-smoothing-options/)

Compare shifting work with using storage to smooth a power swing.

A battery with adequate power can leave a residual when its controller has delay or insufficient bandwidth.

[Source 1](https://arxiv.org/abs/2508.14318v2)

## [Flexibility, state of charge and recovery](https://mshams8.github.io/data-center-grid-integration/experiments/13-dispatch/)

Check the energy needed for dispatch and the recovery load that follows.

Returned work and battery charging can extend recovery; agreement on repeat-call availability matters.

[Source 1](https://www.osti.gov/servlets/purl/1174175) [Source 2](https://www.esig.energy/wp-content/uploads/2026/04/ESIG-Large-Loads-Resource-Adequacy-report-2026.pdf)

## [PERC1 response to a voltage dip](https://mshams8.github.io/data-center-grid-integration/experiments/14-perc1/)

Explore the timing assumptions in an aggregate load model.

This trajectory illustrates one part of PERC1. It omits detailed converter switching and several possible equipment controls.

[Source 1](https://www.powerworld.com/files/Power-Electronic-Reconnecting-and-Ceasing-PERC1-Load-Model.pdf) [Source 2](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/data_center_load_modeling_technical_reference_r3_clean.pdf)

## [Fit parameters and test a held-out dip](https://mshams8.github.io/data-center-grid-integration/experiments/15-held-out-dip/)

Use a different disturbance to test a model calibrated on one event.

The synthetic two-zone response or imported traces test transferability only over the sampled conditions. Retuning on the second trace removes its independence.

[Source 1](https://www.powerworld.com/files/Power-Electronic-Reconnecting-and-Ceasing-PERC1-Load-Model.pdf) [Source 2](https://www.powerworld.com/WebHelp/Content/TransientModels_HTML/Load%20Characteristic%20PERC2.htm)

## [How fast does frequency rise after demand falls?](https://mshams8.github.io/data-center-grid-integration/experiments/16-frequency-response/)

Compare the initial frequency slope with the peak after generation responds.

This coherent, linear single-area model uses a single response step; real systems have distributed inertia, governor dynamics, deadbands and interchange.

[Source 1](https://www.pjm.com/-/media/DotCom/committees-groups/committees/oc/2026/20260806/20260806-item-05---dominion-july-loss-of-load-event---presentation.pdf) [Source 2](https://www.nerc.com/globalassets/our-work/webinars/large-loads-technical-conference-presenations-public.pdf) [Source 3](https://www.nrel.gov/docs/fy19osti/72578.pdf#page=22)

## [Connection capacity and headroom](https://mshams8.github.io/data-center-grid-integration/experiments/17-headroom/)

Compare planned demand with available connection capacity and credited relief.

A 1:1 path sensitivity is assumed. Real networks redistribute flow and require the appropriate contingency model.

[Source 1](https://www.eirgrid.ie/industry/becoming-customer/demand-connections) [Source 2](https://www.ferc.gov/sites/default/files/2026-06/EL25-49-002_0.pdf)

## [Capacity reservation and billing](https://mshams8.github.io/data-center-grid-integration/experiments/18-billing/)

Trace the effect of billing assumptions on cost recovery.

The historical primary-service example excludes other bill components. Use the applicable tariff and service agreement for an actual bill.

[Source 1](https://www.aepohio.com/lib/docs/ratesandtariffs/Ohio/November_2026_Ohio_Power_Tariff_Book.pdf) [Source 2](https://www.aepohio.com/company/about/rates/data-center-tariff/) [Source 3](https://www.pjm.com/pjmfiles/directory/etariff/FercDockets/8328/20240906-er24-2990-000.pdf)

## [Investment deferral value](https://mshams8.github.io/data-center-grid-integration/experiments/19-deferral/)

Compare the present costs of upgrading immediately and waiting.

The training path assumes 1:1 relief and no campus export. Lower spending alone cannot establish that an upgrade can move.

[Source 1](https://www.oregon.gov/energy/get-involved/Documents/06-John-McFarland-PGE-DCAC-05-29-2026.pdf) [Source 2](https://documents.dps.ny.gov/public/Common/ViewDoc.aspx?DocRefId=%7B809F1F9C-0000-C535-9ED3-8FC0D97EE293%7D)

## [How much delivery risk can a deferral tolerate?](https://mshams8.github.io/data-center-grid-integration/experiments/20-risk-deferral/)

Locate the break-even probability for early reinforcement.

Success delays the upgrade and pays all annual fees. Failure at the end of year 1 ends the contract after one fee and triggers the upgrade plus premium. Resource adequacy and contract enforceability require separate evidence.

[Source 1](https://documents.dps.ny.gov/public/Common/ViewDoc.aspx?DocRefId=%7B809F1F9C-0000-C535-9ED3-8FC0D97EE293%7D) [Source 2](https://nvlpubs.nist.gov/nistpubs/hb/2022/NIST.HB.135e2022-upd1.pdf#page=55)

## [Can two storage devices amplify a swing?](https://mshams8.github.io/data-center-grid-integration/experiments/21-storage-coordination/)

Change device limits and delay to test whether two storage commands cancel a swing.

Illustrative steady sinusoid. Each device tracks its allocated command up to a peak limit. No clipping harmonics, losses, energy exhaustion or closed-loop plant dynamics. Smoothing alone cannot establish modal damping.

[Source 1](https://arxiv.org/abs/2508.14318v2) [Source 2](https://doi.org/10.1049/gtd2.70369) [Source 3](https://www.esig.energy/reports-briefs/large-loads-behaviors-capabilities/)

## [Why charge a battery after a voltage dip?](https://mshams8.github.io/data-center-grid-integration/experiments/22-import-recovery/)

Compare grid demand with and without a separate charging battery.

Restoring import is an illustrative control objective that requires site approval. Both batteries are idle before the dip. The site BESS waits for clearance. The model assumes lossless conversion, immediate charger response and sufficient UPS reserve. Check current limits, protection, actual ramp rates and later UPS recharge separately.

[Source 1](https://www.nerc.com/globalassets/our-work/guidelines/reliability/RG_Risk-Mitigation-For-Emerging-Large-Loads.pdf) [Source 2](https://www.eaton.com/us/en-us/products/backup-power-ups-surge-it-power-distribution/backup-power-ups/dual-purpose-ups-technology.html) [Source 3](https://www.nerc.com/globalassets/our-work/guidelines/reliability/RG_Risk-Mitigation-For-Emerging-Large-Loads.pdf)

## [Does a voltage swing predict flicker?](https://mshams8.github.io/data-center-grid-integration/experiments/23-voltage-fluctuation/)

Hold voltage amplitude fixed while changing the number of cycles.

Small balanced changes around nominal voltage, fixed source and constant impedance. This screen omits controls, frequency weighting and background fluctuations. It calculates neither short-term Pst nor long-term Plt and gives no compliance verdict.

[Source 1](https://standards.ieee.org/ieee/1453/10459/) [Source 2](https://webstore.iec.ch/en/publication/4173)

## [Why did two Ohio sites respond differently?](https://mshams8.github.io/data-center-grid-integration/experiments/24-ohio-dips/)

Test which disturbances count toward an illustrative UPS transfer threshold.

The field table gives the worst voltage and the total sag count. Individual times, durations and controller states are unavailable. The experiment uses equally spaced, identical dips. It cannot recover site settings or predict the MW of a transfer.

[Source 1](https://www.nerc.com/globalassets/our-work/guidelines/reliability/RG_Risk-Mitigation-For-Emerging-Large-Loads.pdf) [Source 2](https://www.nerc.com/globalassets/our-work/white-papers/white-paper-large-load-disturbance-performance.pdf#page=61)

## [When does the recovery clock start?](https://mshams8.github.io/data-center-grid-integration/experiments/25-recovery-clock/)

Separate fault clearance from voltage restoration and the return of demand.

One rectangular event. The duration selects a region for the whole event. D shows a chosen disconnection at the boundary crossing and zero import thereafter. No permission to reconnect is inferred. This exercise omits phase imbalance, losses, current limits, state of charge and protection. It does not test compliance.

[Source 1](https://www.esig.energy/reports-briefs/large-load-interconnection-performance-requirements/) [Source 2](https://www.nerc.com/globalassets/our-work/white-papers/white-paper-large-load-disturbance-performance.pdf#page=43)

## [Could a campus become a power exporter?](https://mshams8.github.io/data-center-grid-integration/experiments/26-shared-connection/)

Balance simultaneous demand, generation and battery changes at one meter.

Teaching dispatch with a fixed power command and an AC energy budget. All load and generation losses occur together at the start if selected. Start times refer to restoration. The model assumes ideal ramps and no reactive limits, auxiliary losses, protection or export restrictions. Net behavior alone cannot establish individual equipment compliance.

[Source 1](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/whitepaper-characteristics-and-risks-of-emerging-large-loads.pdf) [Source 2](https://www.ferc.gov/sites/default/files/2026-06/EL25-49-002_0.pdf) [Source 3](https://www.nerc.com/globalassets/our-work/white-papers/white-paper-large-load-disturbance-performance.pdf#page=48)

## [When can converter controls destabilize the bus?](https://mshams8.github.io/data-center-grid-integration/experiments/27-impedance-scan/)

Compare an impedance peak with the sign of the stability margin.

One scalar mode on a 60 Hz base. Bypass changes an assumed incremental slope, not a measured device curve. No sequence coupling, saturation, protection, switching or shaft model. An unstable scan is formal frequency response, not a sustained sinusoidal test.

[Source 1](https://www.esig.energy/wp-content/uploads/2026/04/ESIG-Large-Loads-Modeling-for-Dynamic-Studies-report-2026d.pdf) [Source 2](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/data_center_load_modeling_technical_reference_r3_clean.pdf) [Source 3](https://github.com/simscape/Data-Center-Simscape)

## [Can a model fitted to one dip predict another?](https://mshams8.github.io/data-center-grid-integration/experiments/28-model-holdout/)

Test two recovery rules against an independent dip.

PERC1-like and PERC2-like refer only to a single wait versus a duration-dependent second wait. These are teaching reductions, not vendor implementations. The synthetic reference shares assumptions with both. No network feedback, physical current clamp, unbalance, switching or field validation.

[Source 1](https://www.powerworld.com/files/Power-Electronic-Reconnecting-and-Ceasing-PERC1-Load-Model.pdf) [Source 2](https://www.powerworld.com/WebHelp/Content/TransientModels_HTML/Load%20Characteristic%20PERC2.htm) [Source 3](https://www.powerworld.com/WebHelp/Content/TransientModels_HTML/Load%20Characteristic%20PERC2.htm)

## [Forced oscillation or negative damping?](https://mshams8.github.io/data-center-grid-integration/experiments/29-ringdown/)

Inspect the free response after periodic forcing stops.

One ideal linear mode, initially at rest. Exact convolution sampled at 200 Hz. The envelope ratio describes a free mode, even when its initial amplitude is zero. Real records can contain multiple modes, other forcing, noise and control changes.

[Source 1](https://arxiv.org/abs/2609.33553) [Source 2](https://arxiv.org/abs/2605.17190) [Source 3](https://mshams8.github.io/data-center-grid-integration/chapter-04.html)

## [How long can cooling demand be reduced?](https://mshams8.github.io/data-center-grid-integration/experiments/30-cooling-shift/)

Track the thermal limit and the extra demand needed to remove stored heat.

One well-mixed heat store with fixed heat gain of 80 MW thermal. Baseline chiller power is 80/COP MW. Other electrical loads keep the baseline at 100 MW. Assumes spare cooling capacity, constant COP and no losses. The trace continues beyond the illustrative ceiling to show infeasible requests. It is not a rack inlet forecast.

[Source 1](https://www.osti.gov/servlets/purl/1174175) [Source 2](https://www.energy.gov/sites/default/files/2024-07/best-practice-guide-data-center-design_0.pdf) [Source 3](https://github.com/simscape/Data-Center-Simscape)

## [When does the UPS stop drawing power?](https://mshams8.github.io/data-center-grid-integration/experiments/31-dip-envelope/)

Compare a selected voltage dip with the input cessation timer.

Illustrative logic for a single rectangular dip. The clock starts at dip onset and has no filtering. Cessation refers only to grid input. The battery and server state require separate evidence.

[Source 1](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/data_center_load_modeling_technical_reference_r3_clean.pdf) [Source 2](https://mshams8.github.io/data-center-grid-integration/research/ride-through/#replay)

## [How does grid strength change voltage during recovery?](https://mshams8.github.io/data-center-grid-integration/experiments/32-source-recovery/)

Check voltage at the connection as load current returns.

Balanced phasor snapshots on a single base. Current follows the local voltage angle. No resistance, converter dynamics or current saturation. A separate device supplies Iq. This is a sensitivity screen, not an EMT result.

[Source 1](https://www.esig.energy/wp-content/uploads/2026/04/ESIG-Large-Loads-Modeling-for-Dynamic-Studies-report-2026d.pdf) [Source 2](https://mshams8.github.io/data-center-grid-integration/research/ride-through/#replay)

## [Will the battery cover the third dip?](https://mshams8.github.io/data-center-grid-integration/experiments/33-repeat-reserve/)

Carry available battery energy across three closely spaced voltage dips.

An illustrative AC-deliverable energy budget with unlimited discharge power and constant recharge after losses. The reserve is the portion allocated to this service. No switching, timer memory, or other backup supply is modeled.

[Source 1](https://www.nerc.com/globalassets/our-work/guidelines/reliability/RG_Risk-Mitigation-For-Emerging-Large-Loads.pdf) [Source 2](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/data_center_load_modeling_technical_reference_r3_clean.pdf) [Source 3](https://mshams8.github.io/data-center-grid-integration/research/ride-through/#replay)

## [Which mitigation preserves grid demand?](https://mshams8.github.io/data-center-grid-integration/experiments/34-retain-import/)

Compare retained input and battery duty under a shared current limit.

Unity efficiency, fixed grid-fed cooling, ideal storage, external voltage uplift capped at nominal voltage. Reactive current lasts only during the dip. Voltage is imposed independently of current. Recheck both with the network and protection in PSCAD.

[Source 1](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/data_center_load_modeling_technical_reference_r3_clean.pdf) [Source 2](https://mshams8.github.io/data-center-grid-integration/research/ride-through/#replay)

## [Did the disturbance cause the entire drop?](https://mshams8.github.io/data-center-grid-integration/experiments/35-startup-drift/)

Use a matched no-event run to separate startup drift from the disturbance.

The drift is identical in both runs by construction. A nonlinear control change can invalidate this subtraction. Settle and repeat before drawing conclusions.

[Source 1](https://www.esig.energy/wp-content/uploads/2026/04/ESIG-Large-Loads-Modeling-for-Dynamic-Studies-report-2026d.pdf) [Source 2](https://mshams8.github.io/data-center-grid-integration/pscad/#study-14)

## [Does a stronger grid change the damping?](https://mshams8.github.io/data-center-grid-integration/experiments/36-strength-gain/)

Track the decay envelope as fault level and control gain change.

This assumed sensitivity and single-frequency phase projection illustrate a mechanism. They cannot establish a grid-strength threshold or predict a real installation.

[Source 1](https://www.esig.energy/wp-content/uploads/2026/04/ESIG-Large-Loads-Modeling-for-Dynamic-Studies-report-2026d.pdf) [Source 2](https://mshams8.github.io/data-center-grid-integration/pscad/#study-13)

## [Can two stable controls interact?](https://mshams8.github.io/data-center-grid-integration/experiments/37-shared-mode/)

Compare isolated and coupled decay rates as interaction increases.

Same 4 Hz natural frequency, symmetric coupling and normalized modal responses. With zero coupling the modes are independent. These traces are not measured terminal power.

[Source 1](https://arxiv.org/abs/2609.33553) [Source 2](https://mshams8.github.io/data-center-grid-integration/pscad/#study-15)

## [Does the model predict a second test?](https://mshams8.github.io/data-center-grid-integration/experiments/38-commissioning-fit/)

Use a larger step to reveal errors hidden in a smaller commissioning test.

Both tests are synthetic. A second test used to tune the model is no longer independent. Reserve a fresh record for validation.

[Source 1](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/data_center_load_modeling_technical_reference_r3_clean.pdf) [Source 2](https://mshams8.github.io/data-center-grid-integration/pscad/#study-16)

## [Has the data center actually recovered?](https://mshams8.github.io/data-center-grid-integration/experiments/39-recovery-balance/)

Separate cooling and charging when grid import returns to its original value.

Illustrative steps with no losses, generation or other loads. The 100 MW ceiling is a study assumption. Check actual charger limits, thermal margin and reserve before concluding the site can sustain a second dip.

[Source 1](https://www.nerc.com/globalassets/our-work/guidelines/reliability/RG_Risk-Mitigation-For-Emerging-Large-Loads.pdf) [Source 2](https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/whitepaper-characteristics-and-risks-of-emerging-large-loads.pdf) [Source 3](https://www.nerc.com/globalassets/standards/projects/2026-03/related-files/project-2026-03-webinar-day-3-12172026.pdf)

## [Which pre-event demand should be used?](https://mshams8.github.io/data-center-grid-integration/experiments/40-baseline-window/)

Compare recovery decisions based on a single reading and a window mean.

Synthetic linear trend and one-second return. No filtering or measurement noise. A specified assessment method takes precedence. Do not select the window after seeing the result.

[Source 1](https://www.esig.energy/reports-briefs/large-load-interconnection-performance-requirements/) [Source 2](https://www.nerc.com/globalassets/our-work/guidelines/reliability/RG_Risk-Mitigation-For-Emerging-Large-Loads.pdf) [Source 3](https://www.nerc.com/globalassets/standards/projects/2026-03/related-files/project-2026-03-webinar-day-2-12162026.pdf)

## [PERC1 and PERC2 recovery timers](https://mshams8.github.io/data-center-grid-integration/models/41.html#guide)

Compare a voltage dip, overvoltage and frequency protection. Compare two simplified rules with the same dip and the same 80 MW UPS input and 20 MW cooling load.

These are the simplified predictions from Lab 28. Compare 300 ms after clearance at 700 ms from onset for the base case and 500 ms for the variant. Full PERC2 adds other zones, combined current limits and load-dependent ramp timing.

[PowerWorld · PERC1](https://www.powerworld.com/files/Power-Electronic-Reconnecting-and-Ceasing-PERC1-Load-Model.pdf) [PowerWorld · PERC2](https://www.powerworld.com/WebHelp/Content/TransientModels_HTML/Load%20Characteristic%20PERC2.htm)

## [Who supports the UPS DC link?](https://mshams8.github.io/data-center-grid-integration/models/42.html#guide)

The UPS feeds 80 MW of IT equipment while 20 MW of cooling stays grid-fed. Follow the capacitor and battery during the first 2 ms of a dip on the 80 MVA rectifier base.

This ideal online UPS holds IT power constant. Cooling stays at 20 MW, unlike the voltage-dependent cooling in Lab 41. Battery power and energy are assumed sufficient. Losses, trips, voltage regulation and subsequent recharge are omitted.

[Eaton · UPS topologies](https://www.eaton.com/us/en-us/products/backup-power-ups-surge-it-power-distribution/backup-power-ups/types-of-ups-systems.html)

## [Reactive support during a voltage dip](https://mshams8.github.io/data-center-grid-integration/models/43.html#guide)

Compare a static var compensator (SVC) with a static synchronous compensator (STATCOM) at their capacitive limits.

At 0.60 pu, the respective currents are 60% and 100% of rated current. The curves show maximum capacitive output. Neither device sets the imposed bus voltage. The calculation excludes control delays, overload ratings, blocking and network feedback.

[IEEE · STATCOM overview](https://technav.ieee.org/topic/statcom/)

## [When does battery support end?](https://mshams8.github.io/data-center-grid-integration/models/44.html#guide)

A battery energy storage system (BESS) supports a 100 MW site. Follow discharge, the reserve floor and recharge with 90% efficiency in each direction.

The model holds site load constant and excludes thermal derating, auxiliary losses and ramp limits. A positive battery reading means discharge. The reserve is an illustrative operating choice.

[WECC · battery model specification](https://www.wecc.org/sites/default/files/documents/meeting/2024/Battery%20Energy%20Storage%20Model%20Spec.pdf)

## [Grid-forming control at the current limit](https://mshams8.github.io/data-center-grid-integration/models/45.html#guide)

A grid-forming (GFM) source initially delivers 80 MW on a 100 MVA base. Compare two ways of limiting active and reactive current.

Both command signals follow 0.1 dΔf/dt + Δf = 3(0.8 − Ppu), with t in seconds and Δf in Hz. They have no angle feedback. The example isolates current allocation. It cannot predict grid frequency or rank REGFM models.

[WECC · REGFM_A1 droop](https://www.wecc.org/sites/default/files/documents/products/2024/Model%20Specification%20of%20Droop-Controlled%20Grid-Forming%20Inverters-REGFM_A1.pdf) [WECC · REGFM_B1 VSM](https://www.wecc.org/sites/default/files/documents/products/2024/Virtual%20Synchronous%20Machine%20Grid-Forming%20Inverter%20Model%20Specification-REGFM_B1.pdf)
