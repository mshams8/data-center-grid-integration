"""Scalar small-signal driving-point impedance and cubic Routh test, 60 Hz."""
import math
def solve(case):
    x = 1 / (case["scr"] * math.sqrt(1.0144))
    r = 0.12*x
    L = x/(120*math.pi)
    C = 0.60/(120*math.pi)
    G = 0.05
    g = 0.9 if case["bypass"] else 0.45
    tau = 1/(2*math.pi*case["bandwidth_Hz"])
    a = L*C*tau
    b = L*C + tau*(L*G+r*C)
    c = L*(G-g)+r*C+tau*(1+r*G)
    d = 1+r*(G-g)
    margin = (b*c-a*d)/(abs(b*c)+a*d)
    series = []
    peak = 0
    for i in range(501):
        f = i
        w = 2*math.pi*f
        den = (d-b*w*w)**2+(c*w-a*w**3)**2
        if den == 0:
            series.append([f,None])
            continue
        z = math.sqrt((r*r+(w*L)**2)*(1+(tau*w)**2)/den)
        series.append([f,z])
        if z > peak:
            peak,fp = z,f
    return {"metrics":{"Normalized Routh margin":margin,"Peak scan (pu)":peak,
            "Peak frequency (Hz)":fp,"Active slope magnitude (pu)":g},"series":series}

if __name__ == "__main__":
    print(solve({"scr":3,"bandwidth_Hz":80,"bypass":0})["metrics"])
