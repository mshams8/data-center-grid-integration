# Data Center Grid Integration | Mohamed Shamseldein
# Chapter 6 · Allocate converter current
# At 1 pu rated current, available MVA equals nominal MVA times terminal voltage. Active power has priority after a pure delay. The circle shows the operating limit while delivering power. A conventional STATCOM here supplies reactive current only. The battery has the indicated usable AC energy. Reactive margin is available capability, not a commanded output. Check the requested service from the instant the event starts. The source voltage is fixed. Network voltage improvement and closed-loop stability require a separate study.

def solve(case):
    # device: 0 = battery converter, 1 = conventional STATCOM.
    # Imax = 1 pu. Capability at the specified terminal voltage.
    capability = case["rating_MVA"] * case["voltage_pu"]
    request = case["request_MW"]
    active = 0
    energy = case["usable_MWh"]
    if case["device"] == 0 and energy > 0:
        reserve = 0.8 * capability if case.get("priority", 0) else 0.0
        active_limit = max(0, capability ** 2 - reserve ** 2) ** 0.5
        active = min(request, active_limit)
    # The remainder is the reactive headroom at this active operating point.
    reactive = max(0, capability ** 2 - active ** 2) ** 0.5
    available = max(0, case["window_s"] - case["delay_ms"] / 1000)
    delivered = min(energy, active * available / 3600)
    return {"active_MW": active, "reactive_MVAr": reactive,
            "capability_MVA": capability, "delivered_MWh": delivered,
            "average_MW": delivered * 3600 / case["window_s"],
            "supply_s": delivered * 3600 / active if active else 0,
            "required_MWh": request * case["window_s"] / 3600}

case = {
    "device": 0,
    "rating_MVA": 100,
    "voltage_pu": 0.5,
    "request_MW": 40,
    "usable_MWh": 5,
    "window_s": 60,
    "delay_ms": 100
}
result = solve(case)
for key, value in result.items():
    print(key, value)
