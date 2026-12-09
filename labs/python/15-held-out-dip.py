# Will a fit survive a second disturbance?
# Post-clearance active power on a 100 MW base, sampled every 100 ms for 4 s. Each 200 ms dip clears to 1 pu. A reaches 0.70 pu with 60 MW remaining. B reaches 0.40 pu with 20 MW remaining. The two-zone variant below 0.50 pu adds 0.70 s delay and 0.60 s ramp to the fitted values. These are illustrative timer models inspired by PERC1 and PERC2, with synthetic comparison traces. They are neither full model implementations nor EMT runs. An imported trace replaces the comparison samples only. Timing, filter and base alignment remain your responsibility.
def solve(case):
    wait = case["wait"]
    ramp = case["ramp"]
    test = case["test"]
    zones = case["zones"]
    def score(held):
        initial = 20 if held else 60
        extra = held and zones == 2
        delay = wait + (700 if extra else 0)
        length = ramp + (600 if extra else 0)
        trace = case.get("B" if held else "A", [])
        errors = []
        for k in range(41):
            t = k*100
            pred = initial+(100-initial)*max(0,min(1,(t-delay)/float(length)))
            ref = initial+(100-initial)*max(0,min(1,(t-(900 if held else 200))/(1400.0 if held else 800.0)))
            errors.append(pred-(trace[k] if trace else ref))
        return (sum([x*x for x in errors])/41.0)**0.5
    forecast = 20 + 80*max(0, min(1, (1000-wait-(700 if zones==2 else 0))/float(ramp+(600 if zones==2 else 0))))
    sample = case.get("B", [])
    observed = sample[10] if sample else 20+80/14.0
    return {"predicted_B_at_1s_MW":forecast if test==2 else -1, "reference_B_at_1s_MW":observed if test==2 else -1, "fit_RMSE_MW":score(False), "test_RMSE_MW":score(True) if test==2 else -1, "samples_per_test":41}

case = {
    "wait": 400,
    "ramp": 1000,
    "test": 1,
    "zones": 1
}
if __name__ == "__main__":
    print(solve(case))
