"""Small-signal voltage screen only. No flicker severity index."""
from math import sin, pi, sqrt

def solve(case):
    x = case["xr"]
    f = case["frequency_Hz"]
    peak = -100*(case["swing_MW"]+x*case["swing_Mvar"])/(case["fault_MVA"]*sqrt(1+x*x))
    count = int(80*f)
    trace = [[2*i/count, peak*sin(4*pi*f*i/count)] for i in range(count+1)]
    return {"series":trace,"metrics":{"Voltage peak (%)":abs(peak),
        "Peak-to-peak (%)":2*abs(peak),"Cycles in 2 seconds":2*f,
        "Period (ms)":1000/f}}

if __name__ == "__main__":
    print(solve({'fault_MVA': 2000, 'xr': 5, 'swing_MW': 10, 'swing_Mvar': 0, 'frequency_Hz': 2})["metrics"])
