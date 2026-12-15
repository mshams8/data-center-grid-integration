"""Synthetic counter exercise. See NERC white paper, Appendix B, for field evidence."""
def solve(case):
    gap = case["spacing_s"]
    accepted, history = [], []
    first = None
    peak = 0
    for i in range(int(case["sags"])):
        t = i * gap
        ok = case["voltage_pu"] < case["depth_limit"] and case["duration_ms"] >= case["minimum_ms"]
        if ok and (not accepted or t - accepted[-1] >= case["min_gap_s"]):
            accepted.append(t)
        n = sum([1 for start in accepted if t - start <= case["window_s"]])
        peak = max(n, peak)
        end = t + case["duration_ms"]/1000
        if first is None and n >= case["strikes"]:
            first = end
        history.append([end, n])
    return {"metrics":{"Qualifying dips":len(accepted),"Largest rolling count":peak,
                       "First transfer (s)":first}, "series":[[0,0]]+history}

if __name__ == "__main__":
    print(solve({'sags': 3, 'voltage_pu': 0.8202, 'depth_limit': 0.85, 'duration_ms': 120, 'minimum_ms': 100, 'spacing_s': 20, 'min_gap_s': 3, 'window_s': 55, 'strikes': 3})["metrics"])
