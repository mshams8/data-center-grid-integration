"""Fictional classroom regions. No regional rule or equipment capability is encoded."""
def solve(case):
    v = int(round(100*case["voltage_pu"]))
    ms = case["duration_ms"]
    power = case["retained_MW"]
    limit = 0
    if 90 <= v <= 110:
        band = 1
        power = 100
        floor = 100
    else:
        if 50 <= v < 90 or 110 < v <= 120:
            limit = 1000
        elif v < 50:
            limit = 250
        band = (3 if v < 50 else 2) if ms <= limit else 4
        floor = None if band == 4 else (0 if band == 3 else min(v,100))
    clear = ms/1000 + (case.get("restore_s",0) if band in [2,3] else 0)
    start = clear + case["delay_s"]
    slope = case["ramp"]
    deadline = clear + case["deadline_s"]
    series = [[-0.1,100],[0,100]]
    crossing = at_check = margin = None
    if band == 4:
        initial = 0 if limit == 0 else power
        series.extend([[0,initial],[limit/1000,initial],[limit/1000,0],[deadline,0]])
    else:
        finish = start + (100-power)/slope
        series.extend([[0,power],[clear,power],[start,power],[finish,100],[max(deadline,finish)+0.2,100]])
        if band != 1:
            crossing = case["delay_s"]+(90-power)/slope if power < 90 else 0
            at_check = min(100,power + slope*max(0,case["deadline_s"]-case["delay_s"]))
            margin = at_check-90
    return {"metrics":{"Region (1=A to 4=D)":band,"Clock start from onset (s)":clear if crossing is not None else None,"Seconds to 90 MW after clearing":crossing+(case.get("restore_s",0) if power < 90 else 0) if crossing is not None else None,"Minimum during event (MW)":floor,
            "Retention margin (MW)":power-floor if floor is not None else None,
            "Seconds to 90 MW after recovery":crossing,"At deadline (MW)":at_check,
            "Recovery margin (MW)":margin}, "series":series}

if __name__ == "__main__":
    print(solve({'voltage_pu': 0.6, 'duration_ms': 150, 'retained_MW': 60, 'delay_s': 0, 'ramp': 10, 'deadline_s': 2})["metrics"])
