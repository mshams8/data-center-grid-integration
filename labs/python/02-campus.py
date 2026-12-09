# Data Center Grid Integration | Mohamed Shamseldein
# Chapter 2 · Trace the power path
# Each train can supply the full 80 MW. Available trains share equally. During a dip, each online rectifier stops drawing and each standby switch transfers successfully. Static bypass stays on an acceptable grid source in this scenario. Isolation removes the whole train, including bypass. Cooling remains grid-fed. The snapshot ignores losses, switching gaps and battery duration.

def solve(case):
    # Each complete train can serve the 80 MW rack load.
    # The second train is available only in the 2N arrangement.
    # mode: 0 = double conversion, 1 = standby, 2 = static bypass.
    # dual: 1 adds train B. outage: 1 isolates A. dip: 1 affects both.
    it = 80
    trains = 1 + case["dual"]
    healthy = trains - case["outage"]
    if healthy == 0:
        grid_it = 0
        battery = 0
    elif case["dip"] and case["mode"] != 2:
        # Rectifiers cease or standby switches transfer successfully.
        grid_it = 0
        battery = it
    else:
        # The bypass source is assumed usable for this demonstration.
        grid_it = it
        battery = 0
    served = grid_it + battery
    cooling = case["cooling"]
    return {"grid_MW": grid_it + cooling, "battery_MW": battery,
            "IT_served_MW": served, "IT_unserved_MW": it - served,
            "IT_per_live_train_MW": served / max(1, healthy),
            "live_trains": healthy}

case = {
    "mode": 0,
    "dual": 1,
    "outage": 0,
    "dip": 0,
    "cooling": 20
}
result = solve(case)
for key, value in result.items():
    print(key, value)
