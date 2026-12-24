"""Illustrative AC balance after service to IT returns. Lossless separate charger."""
def solve(case):
    c = case["cooling_MW"]
    start = case["restart_s"]
    q = case["charger_MW"]
    stop = min(case["charge_s"]+case.get("stop_delay_s",0), 3.6*case["room_kWh"]/q) if q and case["charge_s"]>0 else 0
    grid, cooling, charging = [], [], []
    for t in sorted(set([0, start, stop, max(start,stop)+2])):
        # Apply simultaneous changes atomically. A zero duration never creates a spike.
        for before in ([True, False] if t > 0 else [False]):
            plant = c if t < start or (before and t == start) else 20
            power = q if t < stop or (before and t == stop) else 0
            grid.append([t,80+plant+power])
            cooling.append([t,plant])
            charging.append([t,power])
    return {"metrics":{"Initial grid import (MW)":grid[0][1],
             "Initial cooling shortfall (MW)":20-cooling[0][1],
             "Peak grid import (MW)":max(p for t,p in grid),
             "Seconds above 100 MW": stop if 80+c+q>100 else max(0,stop-start),
             "Charging energy (kWh)":q*stop/3.6,
             "Remaining headroom (kWh)":max(0,case["room_kWh"]-q*stop/3.6)},
            "series":grid,"other":[cooling,charging]}

if __name__ == "__main__":
    print(solve(dict(cooling_MW=10, restart_s=10, charger_MW=10, charge_s=15, room_kWh=60))["metrics"])
