# Data Center Grid Integration | Mohamed Shamseldein
# Chapter 12 · Decide whether to defer construction
# The US$60 million build is paid now or at t = 4, with any common deposit deducted from the balance. The alternative adds US$0.70 million at t = 0 and service payments at t = 1 through 4. A 40 MW campus shares a 105 MW path with 70 MW of initial background demand. Only the campus can reduce its draw here, with a 40 MW ceiling and no export. The service must cover each critical interval in Years 0–3. A gap requires another resource or earlier construction. Savings assume equivalent reliability, constant real construction cost and full performance.

def solve(case):
    # US$ millions in real terms. Upgrade today or at t = 4.
    # Service is paid in arrears at t = 1, 2, 3 and 4.
    r = case["discount_pct"] / 100
    deposit = case["deposit_million"]
    factor = sum(1 / (1 + r) ** t for t in range(1, 5))
    work = deposit + (60 - deposit) / (1 + r) ** 4
    service = case["fee_million"] * factor
    cost = work + 0.70 + service
    # Fixed campus 40 MW. Background starts at 70 MW on a 105 MW path.
    growth = case["growth_MW_year"]
    # This is a non-exporting 40 MW campus. It cannot offset excess background load.
    available = min(40, case["relief_MW"])
    needs = [5 + year * growth for year in range(4)]
    peak_need = max(needs)
    gap = max(0, peak_need - available)
    covered_years = sum(1 for need in needs if need <= available)
    # A gap leaves the cost of a reliable alternative unknown.
    feasible = gap == 0
    return {"peak_need_MW": peak_need, "gap_MW": gap,
            "campus_credit_MW": available, "covered_years": covered_years,
            "background_excess_MW": max(0, peak_need - 40),
            "build_PV_million": work, "service_PV_million": service,
            "saving_million": 60 - cost if feasible else None,
            "total_PV_million": cost if feasible else None,
            "max_fee_million": (60 - work - 0.70) / factor if feasible else None}

case = {
    "growth_MW_year": 10,
    "relief_MW": 35,
    "discount_pct": 6,
    "fee_million": 3,
    "deposit_million": 0
}
result = solve(case)
for key, value in result.items():
    print(key, value)
