"""Lab 46 · UPS tuning and shaft torque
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
  "Slow": [
    3.6990979445,
    0.63874570471,
    5.1456623254,
    0,
    0
  ],
  "T6": [
    7.4272337229,
    0.62825843265,
    10.285069462,
    0.0,
    0.0
  ],
  "T9": [
    10.748562973,
    0.58457274284,
    14.880115741000001,
    0.0,
    0.0
  ],
  "T12": [
    13.130172605,
    0.514569443,
    18.264199102,
    0.0,
    0.0
  ],
  "T15": [
    14.491181231,
    0.43255857046,
    20.158134322000002,
    0.0,
    0.0
  ]
}
for k,(mw,dc,torque,p,e) in cases.items():
    base='Fresh' if k in ('Fresh','Transfer') else 'Fast'
    print(k,'campus MW, DC %, torque %:',round(mw,3),round(dc,3),round(torque,3),
          'torque reduction %',round(100*(1-torque/cases[base][2]),2))
# Try a different permitted DC deviation (% of nominal).
limit=0.60
valid=[k for k,v in cases.items() if v[1]<=limit]
print('Lowest torque within voltage limit:', min(valid,key=lambda k:cases[k][2]) if valid else 'none')
