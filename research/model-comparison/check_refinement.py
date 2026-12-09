"""Post-observation follow-up: one forced-response run at 25 us to check the 17 Hz tolerance."""
import json,os,subprocess,sys
from pathlib import Path
import numpy as np
from scipy.io import loadmat
root,out=map(Path,sys.argv[1:3]);out.mkdir(exist_ok=True)
c=json.loads((root/"case.json").read_text())
c.update(scenarios=[dict(id="tone17",voltage=1.)],steps_us=[25],end_s=2.,
         modulation_hz=17.,mean_current=.8,amplitude_current=.1)
settings=out/"refinement-case.json";settings.write_text(json.dumps(c,indent=2),"utf8")
def quote(f):return str(f.resolve()).replace(chr(92),"/").replace("'","''")
subprocess.run([os.environ["OCTAVE_CLI"],"--quiet","--no-gui","--eval",
    f"addpath('{quote(root)}');emt_port('{quote(settings)}','{quote(out)}');"],check=True,timeout=120)
z=loadmat(out/"tone17-25us.mat",squeeze_me=True)
t=z["t"]; selected=(t>=1-1e-10)&(t<2-1e-10);p=z["grid_mw"][selected]; tt=t[selected]
amp=2*abs(np.mean((p-p.mean())*np.exp(-2j*np.pi*17*tt)))
record=dict(step_us=25,hz=17,computed_amplitude_MW=float(amp),exact_MW=8.010025415332208,
            registered_legacy_upper_bound_MW=8.01,old_gate_would_reject=bool(amp>=8.01))
print(json.dumps(record))
assert record["old_gate_would_reject"] and abs(amp-record["exact_MW"])<.00004
(out/"refinement-result.json").write_text(json.dumps(record,indent=2)+"\n","utf8")
