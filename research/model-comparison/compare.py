"""Reproduce the review benchmark. Set OCTAVE_CLI if octave-cli is not on PATH."""
import argparse
import csv
import hashlib
import json
import os
import platform
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import scipy
from scipy.io import loadmat

ROOT = Path(__file__).resolve().parent


def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def references(c, voltage, step_us):
    if not np.isfinite(voltage) or voltage <= 0:
        raise ValueError('This comparison requires finite, strictly positive terminal voltage.')
    h = step_us / 1e6
    tick = np.arange(round(c["end_s"]/h)+1)
    t = tick*h
    on, off = [round(c[k]/h) for k in ("start_s", "clear_s")]
    v = np.where((tick >= on) & (tick < off), voltage, 1.)
    f = np.ones_like(t)
    if voltage < c["cease_below_pu"] and off-on >= round(c["cease_dwell_s"]/h):
        trip = on + round(c["cease_dwell_s"]/h)
        restore = off + round(c["reconnect_wait_s"]/h)
        ramp_progress = np.clip((tick-restore)*h/c["reconnect_ramp_s"],0,1)
        f[tick >= trip] = (c["retained_fraction"] + (1-c["retained_fraction"])*ramp_progress)[tick >= trip]
    current = np.minimum(1/v,c["i_max_pu"])*f
    ups = c["ups_mva"]*v*current
    return t,v,f,current,ups + c["cooling_mw_at_nominal"]*v*v


def recovery(t, p, c):
    start = np.searchsorted(t, c["clear_s"]-1e-10)
    below = np.flatnonzero(p[start:] < 90)
    if not below.size:
        return 0.
    last = start + below[-1]
    if last+1 == len(t):
        raise ValueError("90 MW sustained recovery was not reached")
    return (t[last+1]-t[start])*1000


def balance_error(c,t,v,f,i):
    # Discrete reactor energy accounting from adjacent states, using one-sided source and
    # command at the discontinuities. Compare grid work with bridge, copper and stored energy.
    h=t[1]-t[0]
    theta = 2*np.pi*c["frequency_hz"]*t[:,None]+np.array([0,-2*np.pi/3,2*np.pi/3])
    cs = np.cos(theta); sn=np.sin(theta)
    cos_mid=(cs[1:]+cs[:-1])/2; sin_mid=(sn[1:]+sn[:-1])/2
    i_mid=(i[1:]+i[:-1])/2
    fc=np.where(f[1:]>f[:-1],(f[1:]+f[:-1])/2,f[:-1])
    amp=(fc*np.minimum(1/v[:-1],c["i_max_pu"]))[:,None]
    vs=v[:-1,None]*cos_mid
    vb=(v[:-1,None]-c["r_pu"]*amp)*cos_mid+c["x_pu"]*amp*sin_mid-c["kp_pu"]*(amp*cos_mid-i_mid)
    L=c["x_pu"]/(2*np.pi*c["frequency_hz"])
    into_storage=0.5*L*np.diff((i*i).sum(axis=1))/h
    balance=((vs-vb-c["r_pu"]*i_mid)*i_mid).sum(axis=1)-into_storage
    return np.max(np.abs(balance))*2*c["ups_mva"]/3


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out",type=Path,default=Path("reproduced"))
    args=parser.parse_args()
    out=args.out.resolve()
    if out.exists() and any(out.iterdir()):
        parser.error("Choose a new or empty output folder to preserve earlier runs.")
    out.mkdir(parents=True,exist_ok=True)
    raw=out/"raw"; raw.mkdir()
    c=json.loads((ROOT/"case.json").read_text())
    exe=os.environ.get("OCTAVE_CLI") or shutil.which("octave-cli") or shutil.which("octave")
    if not exe:
        parser.error("Set OCTAVE_CLI to the GNU Octave executable.")
    version=subprocess.check_output([exe,"--version"],text=True).splitlines()[0]
    quote=lambda p: str(p).replace("\\","/").replace("'","''")
    cmd=f"addpath('{quote(ROOT)}'); emt_port('{quote(ROOT/'case.json')}','{quote(raw)}');"
    started=datetime.now(timezone.utc).isoformat()
    result=subprocess.run([exe,"--quiet","--no-gui","--eval",cmd],capture_output=True,text=True,timeout=120)
    (out/"octave.log").write_text(result.stdout+result.stderr,encoding="utf8")
    result.check_returncode()
    gates=c["gates"]; checks=[]; metrics=[]; records={}
    def check(run,name,value,limit):
        checks.append({"run":run,"check":name,"observed":float(value),"limit":float(limit),
                       "passed":bool(np.isfinite(value) and value<=limit)})
    for event in c["scenarios"]:
        name=event["id"]; voltage=event["voltage"]
        for us in c["steps_us"]:
            run=f"{name}-{us}us"
            mat=loadmat(raw/(run+".mat"),squeeze_me=True)
            t,v,f,ref,p=references(c,voltage,us)
            emt=mat["grid_mw"]; err=emt-p; i=mat["current"]; du=t[1]-t[0]
            peak=int(np.argmax(np.abs(err)))
            on = round(c["start_s"]/du)
            off = round(c["clear_s"]/du)
            first = max(on, off - round(.04/du))
            plateau = slice(first, off)
            dwell = round(c["cease_dwell_s"]/du)
            ceased_samples = max(0, off-max(first,on+dwell)) if voltage<c["cease_below_pu"] else 0
            mean_fraction = 1-(1-c["retained_fraction"])*ceased_samples/(off-first)
            plateau_theory = (c["cooling_mw_at_nominal"]*voltage**2
                              + c["ups_mva"]*min(1,c["i_max_pu"]*voltage)*mean_fraction)
            check(run,"same timestamps (s)",np.max(np.abs(t-mat["t"])),1e-12)
            check(run,"same phase-A voltage (pu)",np.max(np.abs(mat["v"][:,0]-v*np.cos(2*np.pi*c["frequency_hz"]*t))),1e-10)
            check(run,"same operating fraction",np.max(np.abs(f-mat["fraction"])),1e-10)
            check(run,"same commanded current",np.max(np.abs(ref-mat["ref"])),1e-10)
            check(run,"initial bus real power (MW)",abs(emt[0]-100),1e-8)
            check(run,"phase current sum (pu)",max(abs(i.sum(axis=1))),gates["phase_current_sum_pu"])
            check(run,"reactor power balance (MW)",balance_error(c,t,v,f,i),gates["power_balance_mw"])
            check(run,"algebraic plateau vs hand calculation (MW)",abs(p[plateau].mean()-plateau_theory),1e-8)
            check(run,"EMT plateau vs hand calculation (MW)",abs(emt[plateau].mean()-plateau_theory),gates["plateau_error_mw"])
            check(run,"final power (MW)",abs(emt[-1]-100),gates["final_grid_mw_error"])
            if name=="control":
                check(run,"undisturbed peak deviation (MW)",max(abs(emt-100)),gates["undisturbed_peak_deviation_mw"])
            row={"run":run,"rms_plateau_mw":p[plateau].mean(),"emt_plateau_mw":emt[plateau].mean(),
                 "peak_abs_difference_mw":abs(err[peak]),"peak_time_s":t[peak],
                 "abs_difference_kwh":np.trapezoid(np.abs(err),dx=du)/3.6,
                 "signed_difference_kwh":np.trapezoid(err,dx=du)/3.6,
                 "rms_recovery_ms":recovery(t,p,c),"emt_recovery_ms":recovery(t,emt,c)}
            metrics.append(row)
            records[(name,us)]=(t,p,emt)
            sample=np.arange(0,len(t),round(.001/du))
            np.savetxt(out/(run+".csv"), np.column_stack((t,v,ref,f,p,emt,err))[sample],delimiter=",",fmt="%.9f",
                header="t_s,pcc_voltage_pu,command_current_pu,active_fraction,positive_sequence_grid_mw,emt_grid_mw,emt_minus_positive_sequence_mw",comments="")
        coarse,fine=sorted(c["steps_us"],reverse=True)
        a=records[(name,coarse)][2]; tf,_,b=records[(name,fine)]
        check(name,"matched time step refinement (MW)",np.max(np.abs(a-b[::coarse//fine])),gates["step_sensitivity_mw"])
        check(name,"step refinement sustained recovery (s)",abs(recovery(tf,b,c)-recovery(records[(name,coarse)][0],a,c))/1000,gates["recovery_time_step_s"])
    with (out/"metrics.csv").open("w",newline="",encoding="utf8") as fh:
        writer=csv.DictWriter(fh,fieldnames=metrics[0].keys());writer.writeheader();writer.writerows(metrics)
    (out/"checks.json").write_text(json.dumps(checks,indent=2)+"\n",encoding="utf8")
    fig,axes=plt.subplots(2,2,figsize=(11,6),layout="constrained")
    for r,e in enumerate(c["scenarios"][1:]):
        t,p,emt=records[(e["id"],min(c["steps_us"]))]
        for j,ax in enumerate(axes[r]):
            ax.plot(t,p,label="Positive sequence",color="#15526d",lw=1.8)
            ax.plot(t,emt,label="Three-phase EMT",color="#ad452a",ls="--",lw=1.5)
            detail = c["clear_s"] if r==0 else c["start_s"]+c["cease_dwell_s"]
            ax.axvline(detail,color="0.5",lw=.7)
            ax.set_xlim((.18,1.0) if j==0 else (detail-.005,detail+.014))
            ax.set_title(f'{e["id"]} · {e["voltage"]:.2f} pu'+(("   |   clearing" if r==0 else "   |   cessation") if j else "   |   dip and recovery"))
            ax.set(xlabel="Time (s)",ylabel="PCC import (MW)");ax.grid(alpha=.2)
    axes[0,0].legend();fig.savefig(out/"grid-mw.png",dpi=160);plt.close(fig)
    hashes={p.relative_to(out).as_posix():digest(p) for p in sorted(out.rglob("*")) if p.is_file()}
    hashes.update({"../"+f:digest(ROOT/f) for f in ["case.json","PROTOCOL.md","compare.py","emt_port.m","requirements.txt"]})
    failures=[x for x in checks if not x["passed"]]
    manifest={"schema_version":"1.0","study_id":c["case_id"],"created_utc":started,
        "question":"Which features of PCC import are shared by the ideal positive-sequence and finite-tracking three-phase port?",
        "claim":"Numerical comparison of chosen balanced synthetic cases only.",
        "base_mva":c["base_mva"],"nominal_frequency_hz":c["frequency_hz"],
        "case_registry":{"config":"case.json","protocol":"PROTOCOL.md","pcc":"13.8 kV common meter","source":"author-created synthetic"},
        "tools":[{"name":"octave","version":version,"environment":platform.platform(),"case_hash":digest(ROOT/"case.json"),"role":"Three-phase averaged-bridge R-L circuit integration"}],
        "additional_runtime":{"python":sys.version,"numpy":np.__version__,"scipy":scipy.__version__,"matplotlib":matplotlib.__version__,"role":"independent algebraic positive-sequence implementation, measurements and checks"},
        "scenarios":[{"id":e["id"],"description":e["id"],"events":[{"start_s":c["start_s"],"stop_s":c["clear_s"],"magnitude_pu":e["voltage"]}]} for e in c["scenarios"]],
        "artifacts":[{"id":k,"path":k,"sha256":v,"role":"source" if k.startswith("../") else "run evidence"} for k,v in hashes.items()],
        "validations":{"checks":"checks.json","cross_tool":["Python classifies the disturbance and computes the analytical plateau independently of the Octave time-domain loop."]},
        "failed_runs":sorted({x["run"] for x in failures}),"decision":"provisional" if failures else "narrowed",
        "registered_pairs":6,"completed_pairs":len(metrics),"checks_passed":len(checks)-len(failures),"checks_total":len(checks),
        "finished_utc":datetime.now(timezone.utc).isoformat(),"field_evidence":"none"}
    (out/"run_manifest.json").write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf8")
    print(f'{len(metrics)} pairs; {len(checks)-len(failures)}/{len(checks)} checks passed.')
    for x in failures: print(x)
    return int(bool(failures))


if __name__=="__main__":
    raise SystemExit(main())
