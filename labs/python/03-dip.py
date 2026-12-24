# Data Center Grid Integration | Mohamed Shamseldein
# Chapter 3 · Test a voltage dip and the return ramp
# The 80 MVA UPS feeds 80 MW of IT. At unity power factor the rectifier takes the lowest of the requested current, its ceiling and the current needed for 80 MW. Cooling adds 20 MW. The battery covers the balance without losses. Its energy is the area of the dip rectangle plus the ramp triangle. Later charging is excluded.

def solve(case):
    # 80 MVA UPS base. The current setpoint can be below its limit.
    active_current = min(case["command_pu"], case["limit_pu"])
    ceiling = 80 * case["voltage_pu"] * case["limit_pu"]
    retained = min(80, 80 * case["voltage_pu"] * active_current)
    missing = 80 - retained
    if not case["ramp_MW_s"] > 0:
        raise ValueError("The recovery ramp must be positive.")
    seconds = missing / case["ramp_MW_s"]
    # Rectangular dip plus triangular ramp. 1 MW s = 1 MJ = 1/3.6 kWh.
    dip = missing * case["duration_ms"] / 1000
    ramp = 0.5 * missing * seconds
    return {"grid_MW": 20 + retained, "UPS_input_MW": retained,
            "battery_MW": missing, "ceiling_MW": ceiling,
            "recovery_s": seconds, "ramp_kWh": ramp / 3.6,
            "total_kWh": (dip + ramp) / 3.6}

case = {
    "voltage_pu": 0.5,
    "duration_ms": 150,
    "command_pu": 1,
    "limit_pu": 1.2,
    "ramp_MW_s": 10
}
result = solve(case)
for key, value in result.items():
    print(key, value)
