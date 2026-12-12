"""Illustrative complementary commands. Magnitudes are peaks, not RMS."""
from math import pi, sin, cos, sqrt

def solve(case):
    a, f = case["swing_MW"], case["frequency_Hz"]
    r = f / case["split_Hz"]
    lag = 2*pi*f*case["delay_ms"]/1000
    # In-phase and quadrature coefficients relative to sin(2*pi*f*t).
    bx, by = a/(1+r*r), -a*r/(1+r*r)
    sx, sy = a-bx, -by
    b = min(1, case["battery_MW"]/sqrt(bx*bx+by*by))
    s = min(1, case["buffer_MW"]/sqrt(sx*sx+sy*sy))
    x, y = b*bx+s*sx, b*by+s*sy
    u = a - (x*cos(lag) + y*sin(lag))
    v = x*sin(lag) - y*cos(lag)
    peak = sqrt(u*u+v*v)
    if peak < 1e-10:
        peak, u, v = 0, 0, 0
    pb, ps = b*sqrt(bx*bx+by*by), s*sqrt(sx*sx+sy*sy)
    trace = []
    for i in range(201):
        angle = 4*pi*i/200
        trace.append([i/(100*f), u*sin(angle)+v*cos(angle)])
    return {"series":trace, "metrics":{"Residual peak (MW)":peak,
        "Peak reduction (%)":100*(1-peak/a),"Battery peak (MW)":pb,
        "Fast buffer peak (MW)":ps,"Battery swing (MJ)":pb/(pi*f),
        "Fast buffer swing (MJ)":ps/(pi*f)}}

if __name__ == "__main__":
    print(solve({'swing_MW': 10, 'frequency_Hz': 2, 'split_Hz': 0.5, 'battery_MW': 5, 'buffer_MW': 12, 'delay_ms': 20})["metrics"])
