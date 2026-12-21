"""36. Does a stronger grid change the damping?
This assumed sensitivity and single-frequency phase projection illustrate a mechanism. They cannot establish a grid-strength threshold or predict a real installation."""
import math
def solve(case):
    a = 1 - 2.5*case["gain"]/case["strength"]*math.cos(8*math.pi*case["delay_ms"]/1000)
    w = math.sqrt((8*math.pi)**2-a*a)
    p, up, low = [], [], []
    for i in range(301):
        t = i/150
        env = math.exp(-a*t)
        p.append([t,env*math.cos(w*t)])
        up.append([t,env])
        low.append([t,-env])
    return {"metrics":{"Decay (1/s)":a,"Damping ratio (%)":100*a/(8*math.pi),"Amplitude at 1 s (%)":100*math.exp(-a)},"series":p,"other":[up,low]}

if __name__ == "__main__":
    print(solve({'strength': 5.0, 'gain': 1.6, 'delay_ms': 0.0})["metrics"])
