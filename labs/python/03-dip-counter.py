# When does the third dip change the outcome?
# Teaching controller only. A dip below 0.80 pu lasts 0.20 s. A 100 MW protected block transfers and returns at clearance unless latched. The window includes its left edge. A latch requires manual release. Assume adequate stored energy, no losses and no other load. NERC describes three events in a minute as typical for one scheme. Its report does not establish these settings for every site.
def solve(case):
    count = case["count"]
    voltage = case["voltage"]
    spacing = case["spacing"]
    window = case["window"]
    threshold = case["threshold"]
    peak = 0
    held = -1
    for i in range(count):
        events = 0
        for j in range(i+1):
            if voltage < 0.8 and (i-j)*spacing <= window:
                events += 1
        peak = max(peak, events)
        if events >= threshold and held < 0:
            held = i*spacing
    return {"peak_count":peak, "latched":int(held>=0), "first_latch_s":held, "final_grid_MW":0 if held>=0 else 100}

case = {
    "count": 3,
    "voltage": 0.65,
    "spacing": 20,
    "window": 60,
    "threshold": 3
}
if __name__ == "__main__":
    print(solve(case))
