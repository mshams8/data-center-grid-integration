"""Independent closed-form check of every registered reactor waveform and tone.

Run after compare.py and extended.py: python independent_physics.py reproduced extended-results
Uses complex rotating-frame algebra, raw phase samples, and no functions from the simulators.
"""
import argparse
import csv
import json
from pathlib import Path

import numpy as np
from scipy.io import loadmat

ROOT = Path(__file__).resolve().parent


def exact_response(t, c, vlow):
    """Stationary voltage is imposed; z is the complex converter current in its rotating frame."""
    w = 2 * np.pi * c["frequency_hz"]
    a = (c["kp_pu"] + c["r_pu"]) * w / c["x_pu"]
    k = complex(a, w)
    start, clear = c["start_s"], c["clear_s"]
    cease = start + c["cease_dwell_s"]
    release = clear + c["reconnect_wait_s"]
    end_ramp = release + c["reconnect_ramp_s"]
    trip = vlow < c["cease_below_pu"] and clear >= cease
    fraction = c["retained_fraction"] if trip else 1
    cap = min(c["i_max_pu"], 1 / vlow)
    steps = [(0, start, 1., 0.)]
    if trip:
        steps += [(start, cease, cap, 0.), (cease, clear, cap*fraction, 0.)]
    else:
        steps += [(start, clear, cap, 0.)]
    steps += [(clear, release, fraction, 0.),
              (release, end_ramp, fraction, (1-fraction)/c["reconnect_ramp_s"]),
              (end_ramp, max(t[-1], end_ramp)+1, 1., 0.)]
    z = np.full(t.shape, complex(np.nan, np.nan))
    command = np.full(t.shape, np.nan)
    initial = complex(1., 0.)
    for left, right, demand, ramp in steps:
        if right <= left:
            continue
        inside = (t >= left - 1e-12) & (t < right - 1e-12)
        elapsed = t[inside]-left
        # d z/dt = k(u-z); exact propagation for u=u0+rt.
        def value(dt):
            return demand + ramp*(dt-1/k) + (initial-demand+ramp/k)*np.exp(-k*dt)
        z[inside] = value(elapsed)
        command[inside] = demand+ramp*elapsed
        initial = value(right-left)
    voltage = np.where((t >= start-1e-12) & (t < clear-1e-12), vlow, 1.)
    return z, command, voltage


def audit(dip, extended):
    c = json.loads((ROOT/"case.json").read_text())
    with (extended/"ports.csv").open() as f:
        ports = {(r["event"], r["model"]): r for r in csv.DictReader(f)}
    anchor = np.exp(2j*np.pi*np.arange(3)/3)
    records, tones = [], []
    for ev in c["scenarios"]:
        vlow = ev["voltage"]
        plateaus = {"Static PQ UPS": 80+20*vlow**2, "Static ZIP UPS": 80*(0.20*vlow**2+0.30*vlow+0.50)+20*vlow**2}
        for model, expected in plateaus.items():
            assert abs(float(ports[(ev["id"],model)]["plateau_mw"])-expected)<1e-8
        for us in c["steps_us"]:
            f = loadmat(dip/"raw"/f"{ev['id']}-{us}us.mat",squeeze_me=True)
            t=f["t"]
            z, u, v = exact_response(t,c,vlow)
            rot = np.exp(-2j*np.pi*c["frequency_hz"]*t)
            zm = (2./3)*(f["current"]@anchor)*rot
            vm = (2./3)*(f["v"]@anchor)*rot
            error = abs(zm-z)
            p = c["ups_mva"]*v*z.real + c["cooling_mw_at_nominal"]*v**2
            q = -c["ups_mva"]*v*z.imag
            pm = f["grid_mw"]
            measured_q = -c["ups_mva"]*v*zm.imag
            # The first two columns below also detect incorrect source or sign conventions.
            result = dict(event=ev["id"], step_us=us, samples=len(t),
                          max_voltage_vector_error_pu=float(max(abs(vm-v))),
                          max_reference_error_pu=float(max(abs(f["ref"]-u))),
                          max_current_vector_error_pu=float(max(error)),
                          max_p_error_MW=float(max(abs(pm-p))),
                          max_q_error_Mvar=float(max(abs(measured_q-q))),
                          max_inductor_current_pu=float(max(abs(zm))),
                          max_reference_pu=float(max(u)))
            ideal = c["cooling_mw_at_nominal"]*v**2+c["ups_mva"]*v*u
            ix = int(np.argmax(abs(pm-ideal)))
            result.update(peak_model_difference_MW=float(abs(pm[ix]-ideal[ix])),
                          peak_model_difference_at_s=float(t[ix]))
            if ev["id"] == "dip-B":
                assert abs(t[ix] - (c["start_s"]+c["cease_dwell_s"])) < 1e-9
                assert abs(result["peak_model_difference_MW"] - 19.2)<.004
                after = np.where(t >= c["clear_s"]-1e-10)[0]
                last_below = after[pm[after]<90][-1]
                result["sustained_90_MW_ms"] = float(1000*(t[last_below+1]-c["clear_s"]))
                assert abs(result["sustained_90_MW_ms"]-401.3)<=.101
            assert result["max_voltage_vector_error_pu"] < 1e-10
            assert result["max_reference_error_pu"] < 1e-10
            assert result["max_current_vector_error_pu"] < 0.00015
            assert result["max_p_error_MW"] < 0.01 and result["max_q_error_Mvar"] < 0.01
            assert np.max(abs(f["current"].sum(axis=1))) < 1e-10
            assert abs(z[0]-1)<1e-12 and abs(zm[0]-1)<1e-12
            records.append(result)
    w = 2*np.pi*c["frequency_hz"]
    a = (c["kp_pu"]+c["r_pu"])*w/c["x_pu"]
    with (extended/"frequency.csv").open() as f:
        for trial in csv.DictReader(f):
            freq=float(trial["hz"])
            s=2j*np.pi*freq
            denom=(s+a)**2+w**2
            hp=(a*(s+a)+w*w)/denom
            hq=-w*s/denom
            expected=(8*abs(hp),np.angle(hp,deg=True),8*abs(hq))
            observed=tuple(float(trial[k]) for k in ("emt_mw_amplitude","phase_deg","emt_mvar_amplitude"))
            delta=abs(np.subtract(expected,observed))
            assert np.all(delta < [0.003,0.02,0.003]), (trial,expected)
            tones.append(dict(hz=freq,step_us=int(trial["step_us"]),expected_MW=expected[0],
                              expected_deg=expected[1],expected_Mvar=expected[2],
                              error_MW=delta[0],error_deg=delta[1],error_Mvar=delta[2]))
    return {"basis":{"converter_kA_rms":80/(np.sqrt(3)*13.8),"bus_kA_rms":100/(np.sqrt(3)*13.8),
                     "converter_R_ohm":0.015*13.8**2/80,"reactor_L_H":0.15*13.8**2/(80*w)},
            "raw_cases":records,"forced_response":tones}


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("dip",type=Path)
    p.add_argument("extended",type=Path)
    p.add_argument("--output",type=Path)
    args=p.parse_args()
    result=audit(args.dip,args.extended)
    text=json.dumps(result,indent=2)
    if args.output:
        args.output.write_text(text+"\n",encoding="utf8")
    print(text)
