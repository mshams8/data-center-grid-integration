"""Extend the dip comparison with bus P/Q/I, ZIP and forced-demand tests."""
import argparse
import csv
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path
from time import perf_counter

import numpy as np
from scipy.io import loadmat
from compare import ROOT, references, recovery


def rotate(abc):
    alpha = (2 * abc[:, 0] - abc[:, 1] - abc[:, 2]) / 3
    beta = (abc[:, 1] - abc[:, 2]) / np.sqrt(3)
    return alpha, beta


def observed_port(data, c):
    va, vb = rotate(data["v"])
    ia, ib = rotate(data["current"])
    vmag = np.hypot(va, vb)
    if not np.all(np.isfinite(vmag)) or np.any(vmag <= 0):
        raise ValueError('This comparison requires finite, strictly positive terminal voltage.')
    p = c["ups_mva"] * (va * ia + vb * ib) + data["aux_mw"]
    q = c["ups_mva"] * (vb * ia - va * ib)
    current = np.hypot(p, q) / (c["base_mva"] * vmag)
    return p, q, current


def write_csv(path, rows):
    with path.open("w", newline="", encoding="utf-8") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def fit_tone(t, values, hz):
    basis = np.column_stack([np.ones(len(t)), np.sin(2*np.pi*hz*t), np.cos(2*np.pi*hz*t)])
    _, sine, cosine = np.linalg.lstsq(basis, values, rcond=None)[0]
    return np.hypot(sine, cosine), np.degrees(np.arctan2(cosine, sine))


def run(dip, out):
    c = json.loads((ROOT/"case.json").read_text())
    out.mkdir(parents=True, exist_ok=True)
    rows = []
    for event in c["scenarios"]:
        h = min(c["steps_us"])
        t, v, fraction, ref, positive = references(c, event["voltage"], h)
        data = loadmat(dip/"raw"/f'{event["id"]}-{h}us.mat', squeeze_me=True)
        p, q, current = observed_port(data, c)
        on = round(c["start_s"]/(h*1e-6))
        off = round(c["clear_s"]/(h*1e-6))
        plateau = slice(max(on, off-round(.04/(h*1e-6))),off)
        assert np.max(abs(p-data["grid_mw"])) < 1e-8
        aux = c["cooling_mw_at_nominal"]*v*v
        pq = c["nominal_it_mw"] + aux
        zip_p = c["nominal_it_mw"]*(.2*v*v + .3*v + .5) + aux
        for name, active, reactive in [("Static PQ UPS",pq,0*q),("Static ZIP UPS",zip_p,0*q),
                                      ("Positive-sequence control",positive,0*q),("Averaged three-phase EMT",p,q)]:
            amps = np.hypot(active,reactive)/(c["base_mva"]*v)
            rows.append(dict(event=event["id"], model=name, voltage_pu=float(v[plateau][0]),
                    plateau_mw=float(active[plateau].mean()),plateau_mvar=float(reactive[plateau].mean()),
                    peak_abs_mvar=float(np.max(abs(reactive))),peak_bus_current_pu=float(max(amps)),
                    retained_pct_prefault=float(active[plateau].mean()/active[0]*100),
                    sustained_recovery_after_clear_ms=float(recovery(t,active,c))))
    write_csv(out/"ports.csv", rows)
    exe = os.environ.get("OCTAVE_CLI") or shutil.which("octave-cli") or shutil.which("octave")
    if not exe:
        raise SystemExit("Set OCTAVE_CLI to GNU Octave.")
    def quoted(path):
        return str(path).replace(chr(92),"/").replace("'","''")
    waves = []
    for hz in (2, 17, 40):
        case = dict(c,scenarios=[dict(id="tone",voltage=1)],end_s=2.0,modulation_hz=hz,
                    mean_current=.8,amplitude_current=.1)
        with tempfile.TemporaryDirectory() as tmp:
            tmp=Path(tmp)
            settings=tmp/"case.json"
            settings.write_text(json.dumps(case))
            start=perf_counter()
            subprocess.run([exe,"--quiet","--no-gui","--eval",
                            f"addpath('{quoted(ROOT)}');emt_port('{quoted(settings)}','{quoted(tmp)}');"],
                           check=True,capture_output=True,timeout=120)
            elapsed=perf_counter()-start
            by_step=[]
            for us in case["steps_us"]:
                data=loadmat(tmp/f"tone-{us}us.mat",squeeze_me=True)
                t=data["t"]
                mask=(t>=1-1e-9)&(t<2-1e-9)
                p,q,_=observed_port(data,c)
                theory_start=perf_counter()
                reference=c["cooling_mw_at_nominal"]+c["ups_mva"]*(.8+.1*np.sin(2*np.pi*hz*t))
                theory_seconds=perf_counter()-theory_start
                amplitude,phase=fit_tone(t[mask],p[mask],hz)
                input_amplitude,_=fit_tone(t[mask],reference[mask],hz)
                q_amp,_=fit_tone(t[mask],q[mask],hz)
                assert abs(input_amplitude-8)<1e-8
                assert np.all(np.isfinite([amplitude,phase,q_amp])) and amplitude>0
                # Real-power gain may exceed unity near 17 Hz. Check measured
                # P/Q against the continuous-time transfer in independent_physics.py.
                waves.append(dict(hz=hz,step_us=us,samples=len(t),ideal_mw_amplitude=input_amplitude,
                             emt_mw_amplitude=amplitude,gain=amplitude/input_amplitude,phase_deg=phase,
                             emt_mvar_amplitude=q_amp,octave_process_seconds_both_timesteps=elapsed,
                             algebraic_waveform_seconds=theory_seconds))
                by_step.append((amplitude,phase,q_amp))
            assert np.max(np.abs(np.subtract(*by_step))) < .15
    write_csv(out/"frequency.csv",waves)
    print(f"{len(rows)} bus comparisons and {len(waves)} forced-response runs passed.")

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dip_run",type=Path)
    parser.add_argument("output",type=Path)
    args=parser.parse_args()
    run(args.dip_run,args.output)
