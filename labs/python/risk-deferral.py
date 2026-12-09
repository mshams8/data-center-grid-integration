"""Two-outcome discounted cost of a flexibility contract. All prices in millions of USD."""
def solve(case):
    r = case["discount_percent"] / 100
    years = int(case["delay_years"])
    upgrade = case["upgrade_MUSD"]
    annual = case["annual_fee_MUSD"]
    premium = case["emergency_premium_MUSD"]
    fees = sum(annual / (1 + r) ** t for t in range(1, years + 1))
    success = fees + upgrade / (1 + r) ** years
    # Failure at t=1: first fee earned, emergency reinforcement paid, contract ends.
    failure = (annual + upgrade + premium) / (1 + r)

    def saving(p):
        return upgrade - ((1 - p) * success + p * failure)

    p = case["failure_percent"] / 100
    spread = failure - success
    # An identical payment stream can round differently when amounts are summed before discounting.
    same_pv = abs(spread) <= 1e-12 * max(1, abs(success), abs(failure))
    threshold = None if same_pv else 100 * (upgrade - success) / spread
    trace = [[pct, saving(pct / 100)] for pct in range(101)]
    return {"metrics": {"Successful deferral cost PV (million USD)": success,
                        "Early reinforcement cost PV (million USD)": failure,
                        "Expected saving PV (million USD)": saving(p),
                        "Break-even probability (%)": threshold}, "series": trace}

if __name__ == "__main__":
    print(solve(dict(discount_percent=6, delay_years=3, upgrade_MUSD=120, annual_fee_MUSD=4,
                     emergency_premium_MUSD=12, failure_percent=10))["metrics"])
