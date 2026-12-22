def solve(case):
    cap = case["reserve_kWh"]
    p = case["deficit_MW"]
    dur = case["duration_ms"]/1000.0
    gap = case["gap_s"]
    need = p*dur/3.6
    e = cap
    unmet = 0
    first = 0
    points = [[0,e]]
    for i in range(3):
        start = i*(dur+gap)
        if e < need - 1e-8:
            if not first:
                first = i+1
            if e > 1e-8:
                points.append([start+3.6*e/p,0])
            unmet += need-e
        e = max(0,e-need)
        points.append([start+dur,e])
        if i < 2:
            charge = case["charge_MW"]
            if charge*gap/3.6 > cap-e+1e-8:
                points.append([start+dur+3.6*(cap-e)/charge,cap])
            e = min(cap,e+charge*gap/3.6)
            points.append([(i+1)*(dur+gap),e])
    return {"metrics":{"Reserve before second dip (kWh)":min(cap,max(0,cap-need)+case["charge_MW"]*gap/3.6),"Reserve before third dip (kWh)":min(cap,max(0,min(cap,max(0,cap-need)+case["charge_MW"]*gap/3.6)-need)+case["charge_MW"]*gap/3.6),"Per dip (kWh)":need,"First uncovered dip (0 = none)":first,
            "Total uncovered (kWh)":unmet,"Final reserve (kWh)":e},"series":points}

if __name__ == "__main__":
    print(solve({'gap_s': 0.5, 'duration_ms': 450, 'deficit_MW': 60, 'reserve_kWh': 18, 'charge_MW': 3})["metrics"])
