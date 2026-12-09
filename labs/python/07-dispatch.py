# Data Center Grid Integration | Mohamed Shamseldein
# Chapter 7 · Deliver a four-hour flexibility call
# The 100 MW campus offers 50 MW for four hours. The battery starts at its usable upper bound. It can withdraw 80% of nameplate with a 30 MW AC discharge limit. Charging and discharging are each 95% efficient. After the call, charging and any returning work share the spare import above 100 MW. Local work needs the same energy it would have used during the call. Assume the full spare capacity can be used continuously, with no other bottlenecks. The result is a minimum recovery time. Check job deadlines, tenant permission and the other site’s grid impact before relying on it.

def solve(case):
    # A four-hour 50 MW call, with a 30 MW discharge limit.
    # Reserve is excluded by the 80% usable window.
    ac = case["nameplate_MWh"] * 0.80 * 0.95
    work = case["workload_MW"]
    discharge = min(30, 50 - work)
    hours = min(4, ac / discharge) if discharge else 4
    used = discharge * hours
    # Replacing AC output incurs discharge and charging losses.
    recharge = used / (0.95 * 0.95)
    charge = case["charge_MW"]
    refill = recharge / charge
    # catch_up: 1 returns the deferred work locally, 0 assigns it elsewhere.
    backlog = 4 * work * case["catch_up"]
    recovery = recharge + backlog
    gap = case["gap_h"]
    recovery_gap = max(0, recovery - charge * gap)
    missing = max(0, 200 - (4 * work + used))
    return {"AC_budget_MWh": ac, "delivered_MWh": 4 * work + used,
            "minimum_MW": work + (discharge if hours >= 4 else 0),
            "battery_MW": discharge, "run_h": hours,
            "shortfall_MWh": missing, "refill_h": refill,
            "grid_recharge_MWh": recharge, "catch_up_MWh": backlog,
            "recovery_h": recovery / charge, "recovery_gap_MWh": recovery_gap,
            "minimum_spare_MW": recovery / gap,
            "recovery_import_MW": 100 + charge if recovery else 100}

case = {
    "nameplate_MWh": 150,
    "workload_MW": 20,
    "charge_MW": 10,
    "gap_h": 20,
    "catch_up": 1
}
result = solve(case)
for key, value in result.items():
    print(key, value)
