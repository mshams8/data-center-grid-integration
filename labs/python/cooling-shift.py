"""Thermal store with constant IT heat, COP, curtailed and catch-up cooling."""
def solve(case):
    cut = case["cut_MW"]
    minutes = int(case["minutes"])
    extra = case["extra_MW"]
    cop = case["cop"]
    capacity = case["capacity"]
    start = 24
    rise = cut*cop*minutes/(60*capacity)
    catch = cut*minutes/extra
    series = []
    for i in range(int(minutes+catch)+2):
        t = min(i,minutes+catch)
        temp = start+cop*max(0,cut*min(t,minutes)-extra*max(0,t-minutes))/(60*capacity)
        series.append([t,temp])
        if t >= minutes+catch:
            break
    return {"metrics":{"Peak temperature (deg C)":start+rise,
            "Minutes to 28 deg C if sustained":4*capacity*60/(cut*cop),
            "Reduction (MWh)":cut*minutes/60,"Rebound (MWh)":extra*catch/60,
            "Recovery (min)":catch,"Rebound import (MW)":100+extra},"series":series}

if __name__ == "__main__":
    print(solve({"cut_MW":5,"minutes":20,"extra_MW":5,"capacity":2,"cop":4})["metrics"])
