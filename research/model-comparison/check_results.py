"""Compare numerical results to the supplied reference; runtime depends on hardware."""
import csv,json,sys
from pathlib import Path
import numpy as np
from scipy.io import loadmat
from extended import observed_port,ROOT
if __name__=="__main__":
    original=Path(sys.argv[1]); extended=Path(sys.argv[2])
    checks=json.loads((original/"checks.json").read_text())
    assert len(checks)==68 and all(r["passed"] for r in checks)
    for file,keys in [("ports.csv",["event","model"]),("frequency.csv",["hz","step_us"])]:
        with (ROOT/"outputs"/file).open() as f: baseline=list(csv.DictReader(f))
        with (extended/file).open() as f: trial=list(csv.DictReader(f))
        assert len(baseline)==len(trial)
        for before,after in zip(baseline,trial,strict=True):
            assert all(before[k]==after[k] for k in keys)
            for key in before.keys()-set(keys):
                if "seconds" not in key:
                    np.testing.assert_allclose(float(after[key]),float(before[key]),rtol=2e-5,atol=1e-5)
    c=json.loads((ROOT/"case.json").read_text())
    angle=np.array([0,-2*np.pi/3,2*np.pi/3])
    v=np.cos(angle)[None,:]
    i=np.cos(angle-np.pi/6)[None,:]
    p,q,_=observed_port({"v":v,"current":i,"aux_mw":0},c)
    np.testing.assert_allclose(q,c["ups_mva"]*.5)
    np.testing.assert_allclose(p,c["ups_mva"]*np.cos(np.pi/6))
    print("Passed: all original gates, numerical reference rows and lagging-current sign test.")
