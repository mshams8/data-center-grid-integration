"""Shared service. Positive import and AC charging. Exact piecewise linear breakpoints."""
def solve(case):
    battery = case["battery_MW"]
    stop = min(case["pulse_s"],3.6*case["room_kWh"]/abs(battery)) if battery else 0
    l0,g0 = case["load_start"],case["gen_start"]
    def net(t):
        l = 100-case["load_drop"]*max(0,min(1,1-(t-l0)/5))
        g = 60-case["gen_drop"]*max(0,min(1,1-(t-g0)/5))
        return l-g
    series = [[-1,40],[0,40]]
    for t in sorted(set([0,l0,l0+5,g0,g0+5,stop,20])):
        if t == stop and stop > 0:
            series.append([t,net(t)+battery])
        series.append([t,net(t)+(battery if t < stop else 0)])
    values = [p[1] for p in series]
    return {"metrics":{"Load loss less generation loss (MW)":case["load_drop"]-case["gen_drop"], "Initial change in import (MW)":net(0)+(battery if stop>0 else 0)-40, "Import just after event (MW)":net(0)+(battery if stop>0 else 0),
            "Peak import (MW)":max(values),"Peak export (MW)":max(0,-min(values)),
            "Largest change from 40 MW":max([abs(x-40) for x in values]),
            "Battery duration (s)":stop,"Battery energy used (kWh)":abs(battery)*stop/3.6},
            "series":series}

if __name__ == "__main__":
    print(solve({'load_drop': 80, 'gen_drop': 0, 'load_start': 6, 'gen_start': 2, 'battery_MW': 30, 'room_kWh': 50, 'pulse_s': 8})["metrics"])
