# Can the site sustain demand and recover on time?
# Single rectangular RMS event returning to 1.00 pu at clearance. Path 1 assumes a covered ERCOT facility meeting Planning Guide §9.5 after 1 January 2028, using proportional retention where applicable. Path 2 tests §2.15(3)(e) below 0.8 pu. Path 3 compares Irish recovery after an independently qualified fault. Time −1 indicates continuous duty or a check outside scope. Status −1 means review, 0 means a modeled miss and 1 means selected checks met. Hold assumptions include continued connection, no cooling trip, no exemptions and one transfer. For Texas undervoltage, estimate current at unity power factor with pre-event demand at the maximum normal current base and nominal voltage. Section 2.15(3)(d) permits up to 1.50 pu for at most 500 ms. For a flat step longer than 500 ms, this check limits current to 1.00 pu. Actual RMS current, unbalance, protection, exemptions and ramp agreements require separate checks. Exactly 0.80 pu and some upper edges need clause review. Extending beyond a minimum time never implies a trip order.
def solve(case):
    route = case["route"]
    voltage = case["voltage"]
    duration = case["duration"]
    power = case["power"]
    wait = case["wait"]
    ramp = case["ramp"]
    limit = 0 if voltage > 1.2 else 1000 if voltage > 1.1 else -1 if voltage >= .9 else 2000 if voltage >= .8 else 500 if voltage >= .5 else 250 if voltage >= .35 else 150
    floor = 100 if voltage >= .9 else 100*voltage if voltage >= .5 else 0
    deadline = 2000 if route == 1 else 500
    if route == 2 or route == 3:
        floor = 0
    t90 = 0 if power >= 90 else wait+ramp*(90.0-power)/(100-power)
    scope = (limit < 0 or duration <= limit) and voltage != .8 and voltage != 1.2 and not (voltage > 1.1 and duration == 1000)
    if route == 2:
        scope = scope and voltage < .8 and power < 100
    if route == 3:
        scope = voltage < .9
        limit = -1
    current = power/(100.0*voltage)
    cap = (1.5 if duration <= 500 else 1.0) if route != 3 and voltage < .9 else -1
    current_ok = cap < 0 or current <= cap+1e-7
    status = int(current_ok and power+1e-7 >= floor and t90 <= deadline+1e-7 and (route != 2 or wait <= 250))
    return {"current_pu":current, "current_cap_pu":cap, "window_ms":limit, "power_floor_pct":floor, "to_90_ms":t90, "deadline_ms":deadline, "status":status if scope else -1}

case = {
    "route": 1,
    "voltage": 0.65,
    "duration": 300,
    "power": 70,
    "wait": 150,
    "ramp": 1500
}
if __name__ == "__main__":
    print(solve(case))
