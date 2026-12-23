# Data Center Grid Integration | Mohamed Shamseldein
# Chapter 11 · Calculate the demand charge
# AEP Ohio Schedule DCT, November 2026, sheets 223-1 to 223-4. This energized new-load site has a 40 MW final contract. Year 1 ramp capacity starts at 50% of that contract. Assume primary service and the highest 30-minute peak during a ramp month. A zero reading here is an idle month after energization. Failure to energize is a separate tariff provision. The 85% floor applies to the agreed ramp capacity. A peak above that commitment calls for a separate contract check. This isolates the US$8.08 per kW monthly distribution demand component. Customer charges, riders, excess reactive demand, contract remedies and the post-ramp calculation are excluded.

def solve(case):
    # New-load ramp period. Fixed November 2026 primary service rate.
    rate = 8.08  # US dollars per kW-month
    floor = 0.85 * case["commitment_MW"]
    peak = case["peak_MW"]
    billed = max(peak, floor)
    charge = billed * 1000 * rate
    measured = peak * 1000 * rate
    return {"floor_MW": floor, "billing_MW": billed,
            "measured_cost_USD": round(measured, 2),
            "monthly_USD": round(charge, 2),
            "extra_USD": round(charge - measured, 2)}

case = {
    "commitment_MW": 20,
    "peak_MW": 10
}
result = solve(case)
for key, value in result.items():
    print(key, value)
