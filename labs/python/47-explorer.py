"""Lab 47 · Staggered workloads
Arithmetic on recorded illustrative PSCAD peaks, not a transient solver.
Full projects, CSV and solver: https://mshams8.github.io/data-center-grid-integration/ssti/SSTI-25-projects.zip
Fast=18 Hz, Slow=3 Hz, T=design Hz, D=delay ms, Fresh=12 Hz baseline,
Transfer=12 Hz/32 ms, S=nominal current in MW equivalent, L=lag ms.
"""
# Peak absolute campus MW, DC %, shaft %, support MW and energy excursion MJ
cases = {
  "Fast": [
    15.01298231,
    0.35348433356000003,
    20.858858699000002,
    0,
    0
  ],
  "D16": [
    10.522442755,
    0.24770378429,
    14.638707921,
    0.0,
    0.0
  ],
  "D32": [
    1.8468265021,
    0.042758334229,
    0.38575607474,
    0.0,
    0.0
  ],
  "D63": [
    15.009665097,
    0.35344539405000003,
    20.809992329,
    0.0,
    0.0
  ],
  "Fresh": [
    14.797299317,
    0.31151363246999997,
    1.3931017338,
    0,
    0
  ],
  "Transfer": [
    5.27233397,
    0.11101171929,
    0.38472194379,
    0.0,
    0.0
  ]
}
for k,(mw,dc,torque,p,e) in cases.items():
    base='Fresh' if k in ('Fresh','Transfer') else 'Fast'
    print(k,'campus MW, DC %, torque %:',round(mw,3),round(dc,3),round(torque,3),
          'torque reduction %',round(100*(1-torque/cases[base][2]),2))
# Delay the second equal-amplitude sinusoid. This omits the finite burst edges.
from math import cos,pi
for tone,ms,base,k in [(15.8,16,'Fast','D16'),(15.8,32,'Fast','D32'),(15.8,63,'Fast','D63'),(12,32,'Fresh','Transfer')]:
 print(tone,ms,'ideal IT amplitude fraction',round(abs(cos(pi*tone*ms/1000)),4),'campus peak ratio',round(cases[k][0]/cases[base][0],4))
