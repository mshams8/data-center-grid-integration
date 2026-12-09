## 01 | Demand at the grid planning hour

**Engineering objective.** Convert a developer’s capacity request into the quantities needed for a network study. A site’s electrical ceiling, its observed maximum, and its demand when the rest of the system peaks each answer a different question.

Assume one campus has reserved 60 MW, its highest metered half-hour averages 44 MW, and it imports 32 MW in the system peak half-hour. If the same meter records 20 GWh over a 720-hour month, average import is 20,000 MWh ÷ 720 h = **27.8 MW**. Utilization relative to the reservation is 46.3%. Load factor relative to the measured maximum is 63.1%. Write the denominator next to either percentage. Neither percentage demonstrates spare transmission capacity during an outage.

A planner needs the individual phase dates, hourly demand by season, location, coincidence across campuses and evidence of committed demand. A cloud operator can host both conventional services and AI workloads. A colocation provider can host either workload. The business model alone cannot supply the load shape.

**Decision check.** Two campuses have the same monthly energy and maximum. What other evidence would support using the same peak contribution? Compare coincident meter intervals, cooling at the design weather condition and constraints on moving work. [Read the demand and planning sources](references.html#Source_2).

## 02 | Electrical paths, controls and measurement boundaries

**Engineering objective.** Trace IT and cooling power from the utility meter to the device in each operating mode. A device can maintain its output while its upstream meter falls sharply.

![Original conceptual one-line showing the utility intake, transformers, generator transfer, UPS and alternate bypass paths, separate cooling feeder, and IT rack boundary.](assets/engineering/campus-path.svg)

**Reading the one-line.** The normal path runs through the rectifier, DC link and inverter. In a short sag the battery can support the DC link while cooling remains on its grid-fed feeder. A static bypass can transfer suitably synchronized IT load to the AC source when transfer conditions permit. A maintenance bypass isolates the UPS power train for service. An interlocked standby transfer can supply designated downstream loads after an outage and generator start. Trace the site’s actual bypass, transformer, cooling and protection arrangement before assuming any of these transitions.

The server PSU rectifies its AC input and regulates lower-voltage DC rails. Its input capacitance bridges only a finite energy deficit. Workload scheduling changes the demand downstream of that PSU. Neither the battery’s DC output nor the IT rack meter captures the entire campus load. At the utility meter, positive import includes IT, cooling, conversion losses and charging, less local generation or battery discharge behind that meter.

**Decision check.** Identify which switch state, rectifier input status and cooling-feeder MW would distinguish UPS transfer from a campus outage. [UPS topologies](references.html#Source_4) · [NERC campus representations](references.html#Source_5).

## 03 | Current priority, stored energy and repeated disturbances

**Engineering objective.** Determine how much grid input a UPS can retain while its IT output remains energized. For a balanced fundamental-frequency example, align the d axis with the terminal voltage and use one three-phase MVA base throughout. Use positive MW for load import and give the reactive current magnitude separately.

For an 80 MVA converter at 0.50 pu voltage with a 1.20 pu current ceiling, the largest active input at unity displacement factor is 0.50 × 1.20 × 80 = **48 MW**. If the controller reserves 0.80 pu of quadrature current, the active-current limit becomes √(1.20² − 0.80²) = 0.894 pu. The active input falls to **35.8 MW** and reactive magnitude is 0.50 × 0.80 × 80 = **32 MVAr**. An independently grid-fed 20 MW cooling branch would bring campus import to 55.8 MW. Holding cooling constant is an assumption. Device current priority, voltage at its terminals and load composition determine the actual result.

At a smaller device, a 20 mF DC link dropping from 800 V to 700 V releases ½C(V₁² − V₂²) = **1,500 J**, enough for **15 ms** of a constant 100 kW deficit before losses. A battery can bridge a longer interval if the converter, state of charge and protection permit. A second sag before the capacitor recharges or a transfer latch resets can yield a different response to the same voltage. Record reset and reconnect timers, start state of charge, and the additional MW drawn during charging. For frequency disturbances, obtain the active-power versus frequency characteristic, deadband, enabled mode, delay, and import or export limits. A voltage-only envelope supplies none of these inputs.

**Decision check.** Rerun the example at zero reactive current and then repeat the sag before recovery. Report IT continuity and retained grid MW separately. For any pass/fail decision, identify the applicable connection agreement, performance metric and measurement window. [ITI envelope source and scope](references.html#Source_13) · [Performance-requirements survey](references.html#Source_14).

## 04 | Periodic forcing, modal response and recorder bandwidth

**Engineering objective.** Distinguish a measured oscillation in grid power from its excitation and the damped response of the grid or a generator. Synchronized compute cycles can drive periodic MW, a converter control loop can exchange energy with the grid, and a turbine-generator shaft can have several mechanical modes. A peak at the same frequency alone does not identify which mechanism dominates.

For a linear single-mode oscillator forced at frequency ratio r = forcing frequency / natural frequency, displacement divided by its static value is 1 / √[(1 − r²)² + (2ζr)²]. At r = 1 and damping ratio ζ = 0.02, the amplification is **25**. Doubling damping to 0.04 reduces it to **12.5**. Both modes decay after forcing stops. Both respond strongly while the source continues. These ratios cannot predict shaft stress without modal participation, the torque path and an OEM fatigue assessment.

Measure the physical quantity first. A 23 Hz oscillation in real power can appear near 7 Hz in a 30-report/s ideal sampled series because |23 − 30| = 7. The PMU first samples voltage and current at a much higher rate, estimates phasors, filters and reports them. An unknown filter or alias cannot be undone with a universal gain. Use a synchronized waveform recorder with adequate passband and anti-aliasing, document the FFT window and cross-check the MW peak against direct power reconstruction. A four-second window gives 0.25 Hz bin spacing before window effects.

**Decision check.** Compare the tone while equipment runs and after it stops, across more than one measurement location. Take estimates of natural damping from an appropriate ringdown or identified model. [PNNL measurement report](references.html#Source_16) · [Shaft-fatigue preprint](references.html#Source_15).

## 05 | Choosing studies from the connection risk

**Engineering objective.** Follow the limiting scenario from application to operating condition. Agree the actual study obligations with the applicable planning authority and transmitter. The route below is an illustrative engineering method.

![Study-selection flow showing the connection application, network baseline, conditional specialist studies and closure with mitigation, validation and monitoring.](assets/engineering/study-route.svg)

| Study question | Evidence and escalation |
|---|---|
| Can the planned system serve the site in each construction phase? | Run AC power flow and contingency cases, examine thermal loading and voltage, and test P–V or Q–V margin where appropriate. Represent normal and maintenance topologies. Include applicable sequential outages and switching actions. Compute fault levels, breaker duties and protection sensitivity for each supply route. |
| Could retained or returning demand affect system dynamics? | Apply credible voltage dips and frequency excursions in RMS simulations, with other responsive loads, plausible generation dispatch and load diversity. Test transient stability, recovery rate, frequency peak and reserve response. Escalate when aggregate controls or phase-specific protection materially change the answer. |
| Could controls, forcing or equipment duty dominate? | Use measured load spectra for voltage fluctuations, harmonic current spectra and network impedance for harmonic resonance, and forced-response or damping studies for periodic forcing and shaft exposure. Use EMT for fast controls, unbalance, protection interactions or weak-grid conditions where the RMS representation is insufficient. |
| What allows the connection to proceed? | For each binding case record corrective action, protection coordination, dependencies of any remedial action scheme, permissible operating state and fallback. Identify the model, staged tests, telemetry, continuing monitoring and change conditions needed to enforce the decision. |

**Decision check.** An overload that persists after a study topology change goes back to network design or a demonstrably enforceable operating limit. A voltage-triggered transfer goes to dynamic assessment and a matched test. Close each finding with an owner and a measurable criterion. [Planning practice](references.html#Source_2) · [Requirements and dated source status](requirements/).

## 06 | Sizing mitigation against a measured grid objective

**Engineering objective.** Specify the observable change at the connection point, its duration, and the failure fallback before choosing equipment. Compare solutions under the same voltage, network, state of charge and operating mode.

Suppose the connection point shows sinusoidal active-power variation of ±8 MW at 2 Hz. A target of ±2 MW at that frequency requires a counteracting **±6 MW** for perfect alignment. Integrating the sine gives an ideal peak-to-peak energy excursion A/(πf) = **0.955 MJ or 0.265 kWh**. By contrast, supplying 8 MW continuously for 15 minutes requires **2 MWh** before losses and reserves. Check delay, tracking error, cycling, headroom and repeatability. Perfect cancellation in this example assumes exactly known phase and amplitude.

For an ideal current-limited 20 MVA converter at 0.80 pu voltage and nominal current, S ≤ 16 MVA. At 10 MW, the remaining reactive capability magnitude is √(16² − 10²) = **12.5 MVAr**. Converter limits are voltage dependent. Reducing the forcing amplitude does not establish adequate damping of a coupled mode.

| Measure | Physical duty and control limit | Cost, failure mode and demonstration |
|---|---|---|
| PSU hold-up | DC capacitor energy and device current cover very short deficits. No dispatchable campus MVAr. | Component cost and aging. Replay a dip at the rack and record DC rail and input current. |
| UPS control or storage | AC current, DC-link support, battery usable energy and minimum backup reserve constrain retention and return. Static bypass changes the response. | Check warranty, retrofit and cycling. Replay repeated dips, transfer and return with bypass status. |
| Grid-side BESS | Contracted MW/MWh and P–Q capability at its own bus support the grid; its location determines whether it relieves the limiting asset. | Interconnection and degradation. Test plant controller, dispatch latency and unavailable plant case at both meters. |
| Behind-the-meter BESS | Four-quadrant converter subject to connection permissions, current and SOC. Recharge adds demand at the campus. | Battery and converter investment. Test tracking and recharge with IT online and an unavailable feeder. |
| STATCOM | Controls reactive current to support voltage. Continuous MW support requires an energy source. Weak-grid response depends on control tuning. | Converter losses and harmonic filtering. Check the Q–V characteristic, current saturation and a control-block outage. |
| Energy-storage STATCOM | Short active bursts and reactive current share the converter rating. DC energy and its restore time set repetition limits. | Additional storage and wear. Test simultaneous P and Q and DC voltage recovery between events. |
| Synchronous condenser | Excitation provides reactive support and short-time current; inertia affects transients. Sustained real-power service requires a prime mover. | Civil works, losses and outages. Verify excitation response, fault duty and protection after a unit trip. |
| Workload scheduling | Stagger or move flexible computing within deadlines. Actual MW depends on utilization, performance constraints and cooling lag. | Delayed or migrated jobs. Verify completed work, meter response and rebound with dispatch timestamps. |
| Contracted demand flexibility | Metered MW for a promised duration, dispatch notice and availability. Baseline error can mimic relief. | Availability payments and non-performance exposure. Test coincident delivery, communications and recovery under adverse conditions. |
| Controlled restoration | Per-block enable delays and ramp limits constrain MW/s during return. Deferring recharge spends reserve. | Control integration. Test loss of coordination and repeated events through full reserve restoration. |
| Grid reinforcement | Transformers, circuits or compensation increase specific transfer or voltage margins. No storage SOC restriction. | Construction, permits and lead time. Validate AC contingencies, ratings, relay coordination and staged energization. |
| Hybrid architecture | Allocate slow sustained MW, fast fluctuations and MVAr to different actuators. Coordinate priorities and bandwidth. | Additional interfaces and common-mode failure. Test simultaneous saturation, controller loss, failover and depleted reserve. |

Equipment response times and bandwidths are configuration-specific. Require a measured step response for the relevant MW or MVAr channel, measured gain and phase over the target band, response at low voltage, and a test at the end of the promised duration. Carry charging losses, standby energy, service interruptions and replacement through the economic comparison. [Download the 12-technology engineering specification](assets/engineering/mitigation-specification.csv) · [Mitigation guidance](references.html#Source_9) · [Model-comparison package](research/model-comparison/).

## 07 | Dependable flexibility through delivery and recharge

**Engineering objective.** Translate a resource nameplate into a deliverable reduction over the whole call and its recovery. A 40 MWh battery starting at 60% SOC with a 25% minimum can release 14 MWh DC. At 95% one-way discharge efficiency it delivers 13.3 MWh AC. For a one-hour call, a separate workload reduction of 5 MW sustained for the entire hour brings combined relief to **18.3 MW**. A 20 MW commitment is 1.7 MW short even if inverter power and the network can carry the initial step.

Replacing 14 MWh DC at 95% charge efficiency takes 14.74 MWh from the AC bus. With 5 MW of available charging headroom the minimum time is **2.95 hours**. Add cooling and any deferred computation over the same intervals. Check the stressed branch meter during recharge. An operator should decline a next call inside this recovery window unless sufficient reserve or alternate supply has been demonstrated.

**Decision check.** Ask for the starting SOC distribution, service window, dispatch latency, baseline and failed-call record, alongside the MW rating and tariff terms. A resource available every afternoon can still be inadequate for a second call on the same evening. [Measured demand-response study](references.html#Source_30).

## 08 | Selecting and validating campus models

**Engineering objective.** Choose the simplest representation that retains the physical mechanism and measurements relevant to the decision. Use a common initial operating point, terminal voltage and MW sign convention across model comparisons.

| Model | Question it can resolve | Information lost or needed for validation |
|---|---|---|
| Constant PQ and ZIP | Steady-state loading. For ZIP fractions 0.30 impedance, 0.20 current and 0.50 constant power, load at 0.70 pu is 0.30 × 0.70² + 0.20 × 0.70 + 0.50 = **0.787 pu**. Constant PQ retains 1.0 pu. | Coefficients require a defined calibration range. A low-voltage application needs current limits or other physically appropriate behavior. No time delays are represented. |
| Composite load with PERC1 | Represent feeder drop, motors and the electronic fraction’s filtered response, current bounds, voltage threshold, retained fraction and timed restart in positive-sequence dynamics. | Avoid double-counting the electronic fraction. Compare RMS P, Q and recovery at two or more dip depths using settings and units from the specific implementation. |
| PERC2 and alternate RMS dynamics | In PowerWorld’s documented PERC2, high-voltage threshold/time zones can trigger cessation and timed restoration. Frequency cessation can latch off without automatic reconnection. Check the software version, documented state machine, parameter definitions and thresholds. | Model names do not guarantee interchangeable parameter files. Confirm each enabled function against traces of the actual operating modes. |
| EMT and frequency-dependent models | Represent unbalance, fast controls, protection sensing and coupling beyond fundamental-frequency RMS. A frequency scan can isolate a candidate interaction for a detailed study. | A frequency sweep around one operating point cannot represent latching or mode changes. EMT accuracy depends on converter, DC and controls, numerical step and verified parameterization. |

Aggregate only blocks that share electrical location, voltage exposure, protection states, current priority and recovery logic to the fidelity required. Preserve distinct cohorts when their thresholds differ. Obtain parameters from vendor documentation, FAT/SAT records or identified data. Reserve independent disturbances and report the correlation and error for P, Q, voltage and current as well as delay, retention, ramp and tone amplitude. Verify time alignment before fitting thresholds.

**Decision check.** A model matches final MW after one sag. Which other observations could rule it out? Compare minimum retained power, asymmetric recovery, voltage and current during saturation and behavior during a second sag. The open benchmark identifies its implemented surrogates, inputs, solver assumptions and measured runtime. [Open model comparison](research/model-comparison/) · [PERC1 model information](references.html#Source_18) · [PERC2 documentation](references.html#Source_48).

## 09 | Acceptance evidence and operating handover

**Engineering objective.** Connect each operating promise to an approved test or replay, a meter, an acceptance criterion and an owner. Agree the test envelope, authorized personnel, stop criteria and fallback in advance. Use controller or hardware-in-the-loop replay for disturbances that cannot safely be imposed on an energized system.

| Stage | Evidence to collect | Release decision |
|---|---|---|
| Factory acceptance (FAT) | Complete settings, control/firmware IDs, time-stamped replay inputs, individual thresholds, P–Q limits, transfer latches and repeat-event response. | Resolve departures or explicitly bound them for site testing. |
| Site acceptance (SAT) | Verify polarity, scale, timing and channel mapping from equipment to utility meter. Check telemetry heartbeat, fallback and loss of communications. | Record as-found and as-left settings, discrepancies, operator and approval. |
| Staged commissioning | Start from recorded SOC, operating mode and build-out phase. Measure retained MW, recovery slope, reactive response, repeated-event reserve, oscillation amplitude and charging envelope. | Compare same-window measurements with a versioned model and pre-agreed tolerances. Investigate residuals before adjusting the model or widening limits. |
| In service | Record operating limits, monitoring alarms, periodic checks and triggers for reassessment after UPS, controls, cooling, network or workload changes. | Record who can release a restriction after retesting, and retain the prior evidence. |

For an illustrative absolute-error tolerance T = 2 MW and a bounded combined uncertainty U = 0.6 MW, an observed |error| of 1.6 MW gives a possible error interval of 1.0–2.2 MW. The result is **inconclusive**. A conservative pass requires |error| + U ≤ T. A definite fail requires |error| − U > T. Define the uncertainty model and decision rule before the test. Different metrics can require different rules.

**Working files.** [Download the commissioning checklist](assets/engineering/commissioning-checklist.csv) and [blank test evidence record](assets/engineering/test-evidence-record.csv). Identify test results as measured, simulated, replayed or assumed. [Operational practices](references.html#Source_9).

## 10 | Capacity margins and network deliverability

**Engineering objective.** Identify the limiting physical condition and the timing of any reinforcement. As a screening example, assume the same incremental campus load can be served up to 140 MW with an intact network, 65 MW after the limiting single contingency, and 48 MW after a particular applicable sequence of two outages, with the allowed intermediate actions. A 60 MW firm request appears to fit the first two limits but exceeds the third by **12 MW**.

These are assumed deliverable increments for three solved cases. Subtracting nameplate ratings across paths cannot establish them. Create the year-specific AC cases, apply the relevant operating criteria, check voltage and thermal limits, and repeat for generation dispatch, reactive reserves, seasonal ratings, topology and coincident load. Additional contingencies or a resource-adequacy constraint can change the limiting result. An N−1−1 sequence includes the permitted adjustment between events; a simultaneous N−2 scenario may require different actions or criteria.

**Decision check.** If deferring 12 MW of service would avoid the violation, document where curtailment is metered, who can issue it, time to respond and a fallback if it fails. Track the date reinforcement is needed in the reference and with-project cases. Cost responsibility follows the applicable agreement or tariff. [Transmission-planning practice](references.html#Source_2) · [Requirements by jurisdiction](requirements/).

## 11 | Cost responsibility if a customer cancels

**Engineering objective.** Separate committed investment, residual asset value and collectible security when assessing exposure. In an illustrative project, the utility has spent US$12 million and owes US$2 million to cancel committed works. Another customer can use US$3 million of the equipment. Expected collectible customer security is US$7 million. The net exposure after those amounts is **US$4 million**. If only half the security can be collected, exposure rises to **US$7.5 million**.

The resulting amount is an exposure estimate. The service agreement, tariff, regulator and timing of recovery determine its allocation. Avoid treating a refundable deposit as earned revenue or assuming the entire project cost is stranded. Check the asset’s alternative use, any insurance or liquidated damages, customer default, and how much future tariff revenue is actually secured. Compare firm and conditional offers using the same dollars and discount date.

**Decision check.** Which contract clauses establish when commitments become irreversible, acceptable security, how security is drawn and when the remaining balance is released? Identify these alongside the minimum billing demand and termination provisions in the applicable tariff. [Ohio tariff case](references.html#Source_27) · [Large-load rate-design research](references.html#Source_25).

## 12 | Deferral under uncertain delivery

**Engineering objective.** Identify which investment moves, who pays under each outcome and whether the service meets the reliability criterion. In a two-outcome example, both figures are net present values relative to building immediately and include the flexibility contract. Successful delivery saves US$4 million. Failure adds US$6 million of net cost through substitute procurement and accelerated work. At 85% probability of success, expected net savings are 0.85 × 4 − 0.15 × 6 = **US$2.5 million**. The financial break-even probability is **60%**. At 55% success the expected net result is a loss of US$0.5 million.

Probability-weighted dollars cannot make an unacceptable reliability outcome acceptable. Screen the limiting contingency, delivery hours, surviving control and fallback first. A shortfall on a contracted service is not itself evidence of unserved customer energy. To estimate the latter, explicitly model the system response and feasible remedial actions. Include correlated weather, dispatch calls, equipment outages, delays and the value of the next-best investment in a real assessment.

**Decision check.** Show the build-now and defer cases on the same timeline, including when the procurement is committed, when relief must be available, who bears non-performance costs, and the remaining life or residual value of either asset. [Public investment-deferral order](references.html#Source_43) · [Implementation and cost evidence](references.html#Source_44).

## 13 | Translating engineering findings into a connection offer

**Engineering objective.** State the maximum permitted demand, the conditions under which it applies, the evidence needed for release and the party carrying any residual cost. For the book’s illustrative 40 MW application, assemble a one-page decision using the year-by-year headroom and relief already derived. Preserve the scenario boundary when reusing the method for a different site.

| Decision | Evidence that supports it | Reopening condition |
|---|---|---|
| Firm service | Every binding study case and delivery period supports the requested load; required upgrades, performance evidence and cost arrangements are in place. | Material topology, control, project timing or workload changes trigger reassessment under the stated agreement. |
| Conditional or phased service | A lower firm tranche fits, additional access has an enforceable limit or tested curtailment, and responsibility and fallback are documented. | Release additional MW only after a named test, upgrade milestone or independent capacity finding. State the consequence of loss of telemetry or flexibility. |
| Wait for reinforcement | A credible binding case fails and feasible controls, security or payment terms cannot close the gap at the required date. | Specify the new evidence or commissioned asset that changes the decision, its owner and expected decision date. |

**Decision check.** Challenge the recommendation with one control failure, one late project phase and one lower-demand case. For each, identify the binding risk, who has authority to act, what the utility meter would show and whether other customers face a residual cost. [Connection-assessment evidence](chapter-05.html) · [Commissioning checklist](assets/engineering/commissioning-checklist.csv) · [Requirements and sources](requirements/).
