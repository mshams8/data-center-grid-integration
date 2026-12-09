# Independent electrical verification of the synthetic terminal model

## Proposition and boundary

Four representations share a balanced 60 Hz, 13.8 kV source, an 80 MVA UPS input and a parallel 20 MW conductance for cooling. The two static P curves have no current limiter or controller state. The dynamic variants use the same assumed protection and instantaneous-voltage command. The algebraic variant is an ideal positive-sequence port. The other integrates three input-reactor currents connected to an ideal controlled bridge. Neither a utility network nor a validated commercial RMS/EMT equipment model is present.

With voltage magnitude v in pu, terminal MW is 80 + 20v² for static PQ and 80(0.2v² + 0.3v + 0.5) + 20v² for ZIP. Ideal controlled MW is 80v u + 20v², with u = fraction × min(1/v, 1.2). Current is positive into the site and Q positive for lagging demand. Reconstruct bus current magnitude on 100 MVA using |P+jQ|/(100v). Reactor current is on 80 MVA; its RMS base is 3.34696 kA. The corresponding bus base is 4.18370 kA. At unity power factor, all four start at 100 MW.

## A solution independent of the Octave integrator

Define z = (iα + j iβ) exp(−jωt), ω = 2π × 60, a = (R + Kp)ω/X and k = a + jω. Substituting the specified feed-forward bridge voltage into the per-phase reactor law gives

`dz/dt = k(u − z)`.

For a commanded current u(t) = u₀ + rτ over an interval of elapsed time τ, the continuous-time solution is

`z(τ) = u₀ + r(τ − 1/k) + (z₀ − u₀ + r/k) exp(−kτ)`.

The reference changes at source entry, the 50 ms cease threshold, clearance, the 100 ms hold expiry and the end of the 400 ms ramp. Keep z continuous across each boundary. Use the new source voltage at each change when computing terminal MW. Terminal P = 80v Re(z) + 20v²; Q = −80v Im(z). This solution uses no trapezoidal steps, shared state variables or production solver code.

For real sinusoidal u at angular frequency Ω, let s = jΩ and D = (s + a)² + ω². The in-phase and quadrature output ratios are H_P = [a(s+a) + ω²]/D and H_Q = −ωs/D. In this benchmark the electrical q-axis permits slight peaking in the real-power response. The command is 8 MW peak on the 80 MVA converter base. The predicted P amplitudes at 2, 17 and 40 Hz are 8.00019, 8.01003 and 7.97024 MW, respectively. The corresponding Q amplitudes are 0.09912, 0.83588 and 1.88011 Mvar.

## Observable checks and results

| Observation | Expected or observed result |
|---|---|
| Control and two sags at 100 and 50 µs | 108,006 time points tested. Independent voltage vector and reference matched within 1×10⁻¹⁰ pu; phase currents sum to zero within 1×10⁻¹⁰ pu. |
| 0.40 pu, 200 ms, last 40 ms | PQ 83.20 MW; ZIP 55.36 MW; algebraic controlled 22.40 MW; averaged bridge 22.39979 MW at 50 µs. Numerical finite-step drift is about 0.00021 MW at the latter plateau. |
| Restore above 90 MW for remainder of record | For the deep dip, 400.0 ms after clearance in the algebraic port and 401.3 ms in the integrated circuit at 50 µs. The maximum instantaneous difference is 19.2 MW when half the input ceases at t = 0.250 s, 150 ms before clearance. |
| Complete current trajectories | Maximum deviation from the exact current vector across all six simulations < 0.000096 pu. Max absolute active-power error < 0.0051 MW and reactive-power error < 0.0055 Mvar. Halving the step reduces the largest current error by approximately four. |
| Current ceiling | 1.2000 pu maximum reference, 1.206765 pu measured reactor-current vector magnitude in the sag cases at 50 µs. A command limiter alone cannot guarantee a semiconductor current limit. |
| Forced response at both steps | Maximum P deviation from the exact response < 0.00039 MW; maximum phase deviation < 0.0029°; maximum Q-amplitude deviation < 0.0013 Mvar. |
| Timer and voltage domain | Below/equal/above the dwell at 49/50/51 ms; exact 0.50 pu voltage retains full operating fraction. For this exercise coincident clearing and dwell credits cessation. Positive balanced voltage is required for the four-way comparison. |

Run `python independent_physics.py reproduced extended-results --output independent-results.json` after the commands in README.md. The script checks exact current, P, Q, plateaus and frequency response. Compare with `outputs/closed-form-expected.json`. Its tolerances bound registered cases and units, not vendor or system-operator acceptance. The older discrete reactor-balance check uses the same time discretization as the solver. The closed-form calculation provides a different numerical test of the stated ODE, while relying on the same idealized physical equations.

**Follow-up to a failed assumption.** The previous frequency test assumed that the output had to be below 8.01 MW. At 17 Hz the exact response is slightly larger. A separate 25 µs rerun gave 8.01000226 MW and would fail the old check despite improving agreement with the exact solution. The revised testing uses the analytical response. To reproduce this additional case with OCTAVE_CLI set, run `python check_refinement.py . refinement`. Compare the new result with `outputs/refinement-expected.json`.

## Limits that control interpretation

No bridge voltage or device current clamp, DC-energy balance, PWM, PLL, unbalanced network, feeder impedance or cooling drive protection is present. Zero voltage is excluded because the static PQ current is singular. The balanced source imposes the sag and cannot respond to the load. An 80 MW IT label does not demonstrate stored energy or downstream service continuity. The selected plateaus, transients and sinusoidal gains support the mathematical example at its stated boundary. Field prediction, shaft damping and site approval require equipment data, network coupling and independent measured events. Numerical agreement alone cannot establish them.
