"""Lab 48 · Active support and response time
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
  "S6L3": [
    9.1149650202,
    0.35368397892000003,
    11.463075856,
    6.0023245099,
    0.07974491364317937
  ],
  "S6L20": [
    13.716644111,
    0.35342862242,
    19.066713778,
    3.5801707837,
    0.03584199130278096
  ],
  "S16L3": [
    4.2541636411,
    0.35354497204,
    5.8706769717,
    14.383425824,
    0.1470536028359659
  ],
  "S16L20": [
    13.329546291,
    0.35337031702,
    18.497632994,
    6.8020553895,
    0.07225052421255435
  ]
}
for k,(mw,dc,torque,p,e) in cases.items():
    base='Fresh' if k in ('Fresh','Transfer') else 'Fast'
    print(k,'campus MW, DC %, torque %:',round(mw,3),round(dc,3),round(torque,3),
          'torque reduction %',round(100*(1-torque/cases[base][2]),2))
# MW equivalent at nominal voltage, first-order lag in ms. No reactive controls.
headroom_MJ=1.0
for k in cases:
 if k.startswith('S'):print(k,'terminal MW',round(cases[k][3],4),'peak energy change MJ',round(cases[k][4],4),'within illustrative headroom',cases[k][4]<=headroom_MJ)
