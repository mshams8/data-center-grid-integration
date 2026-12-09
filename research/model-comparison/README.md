# Grid demand through a voltage dip

Run the same balanced, synthetic 100 MW campus through four demand representations. The exercise asks which results depend on equipment physics and which survive model simplification.

## Run the comparison

Use Python 3.11, GNU Octave 11.3 and the package versions in requirements.txt. Install the Python packages in a fresh virtual environment. If Octave is outside PATH, set OCTAVE_CLI to the octave-cli executable. Run from this directory. Set aside about 100 MB for intermediate waveforms.

```sh
python -m pip install -r requirements.txt
python compare.py --out reproduced
python extended.py reproduced extended-results
python check_results.py reproduced extended-results
python check_edges.py
python independent_physics.py reproduced extended-results
```

compare.py writes six raw MAT files, per-run CSVs, a graph, numerical checks and a manifest with file hashes and solver versions. extended.py solves six more time-domain cases and writes ports.csv and frequency.csv. Source data and chart files for the reference runs are in outputs. Computation is local after dependencies are installed. Each run of compare.py needs an empty output directory.

## What is being compared

All four receive the same imposed terminal voltage. Both static models use an 80 MW UPS block and a 20 MW constant-impedance cooling block. The static PQ and ZIP alternatives represent UPS demand as 100% constant power or 20/30/50% impedance/current/power respectively. Their purpose is to expose the sensitivity to a modelling assumption. In the controlled alternatives an 80 MVA grid input has a 1.2 pu current-command ceiling. The physical reactor current can overshoot. A 0.40 pu dip can trigger partial cessation after 50 ms. An algebraic balanced model tracks commanded current instantly. An averaged three-phase bridge integrates a feedback-controlled R–L input. Read PROTOCOL.md and case.json for base values, timers and criteria. These are transparent teaching implementations, without vendor parameter sets, switching harmonics, shaft modes or network-voltage feedback.

For the frequency experiment the UPS draws 0.8 pu mean current with a 0.1 pu sinusoidal command. The terminal voltage remains at 1 pu. At 2, 17 and 40 Hz, least-squares projection on sine and cosine over the last second returns the oscillation amplitude and phase of bus MW. The instantaneous positive-sequence model yields an 8 MW amplitude. The three-phase model has finite tracking time and develops a transient reactive component. This is an imposed-demand frequency response. It cannot establish system damping or self-excited oscillation.

## Reading the outputs

ports.csv uses positive real power for import and positive reactive power for lagging demand. Voltage is terminal line-to-line RMS per unit. Bus current is normalized to the 100 MVA bus base. The solver phase currents use the 80 MVA converter base. Plateau retention is average measured MW during the last 40 ms of the dip divided by prefault MW. Sustained recovery is elapsed time after clearance until power stays at or above 90 MW for the rest of the record. A model can exceed its reference immediately after clearance.

The 0.40 pu dip retains 83.2 MW (static PQ), 55.36 MW (ZIP), 22.4 MW (instantaneous controlled) and approximately 22.4 MW (averaged three-phase). The two controlled models agree during the sustained dip, yet differ by up to 19.2 MW during transitions. At 40 Hz the three-phase result has about 7.97 MW amplitude and 19.8 degrees of lag. This is a controlled comparison on synthetic data. Field measurements and site-specific settings would be needed for validation.

frequency.csv reports samples, wall-clock time for Octave startup plus both time steps and MAT writes, and timed in-process algebraic waveform generation. Those timings use different boundaries. Compare steps and workload before drawing performance conclusions.

## Independent review

Start with the three hand calculations in PROTOCOL.md. Reproduce both time steps, inspect the raw phase current and reconstruct P and Q with the indicated sign convention. Run check_results.py to compare the results to the included reference. Report a failure with event, time step, executable versions and the relevant CSV row. check_edges.py exercises the 50 ms timer at and around its boundary in both solvers. The comparison requires strictly positive, balanced terminal voltage because the static constant-power current is undefined at zero. The candidate includes no equipment validation or independent professional sign-off.

Refer to the book’s citation page for the published edition. The candidate benchmark does not have a separately registered DOI.

## Continuous-time check and interpretation

independent_physics.py reconstructs positive-sequence current, terminal MW and Mvar independently in rotating coordinates; it does not import either solver. Its six complete time-domain records cover 108,006 sample instants in aggregate. It also checks both static models and all six frequency-response results. The exact initial current is 1 pu on the converter base. On the 13.8 kV bus the 80 MVA and 100 MVA RMS current bases are 3.347 kA and 4.184 kA. The reactor has 0.03571 ohm series resistance and 0.947 mH inductance per phase.

The 1.2 pu command yields 1.206765 pu maximum physical current magnitude at 50 microseconds. The 17 Hz in-phase real-power amplitude approaches 8.01003 MW for an 8 MW command; reactive/active coordinate coupling can produce slight peaking. At 40 Hz the exact P amplitude is 7.97024 MW, phase is –19.8064° and Q amplitude is 1.88011 Mvar. The two implementations exercise chosen equations on an imposed, balanced voltage. Neither the instantaneous tracking model nor the ideal averaged bridge is a site-validated RMS or EMT model. A synthetic agreement in plateau MW cannot establish battery behaviour, feasible bridge voltage, physical overcurrent protection, grid damping or field performance.

See PHYSICS_AUDIT.md and outputs/closed-form-expected.json for independent equations, scope, tolerances and expected values. The registered event thresholds, input cases and old numerical reference outputs are preserved.
