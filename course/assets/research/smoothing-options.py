# Data Center Grid Integration · Shape the job or buffer the load?
# One sinusoidal MW component, unchanged baseline and a one-hour reference job. Extra runtime is an independent assumption when shaping is enabled. Storage follows a sinusoidal command capped in amplitude before a first-order filter. Charge and discharge are symmetric and lossless. Energy is peak to peak within one cycle. The calculation excludes state-of-charge drift, reserve, reactive duty and later recharge. No preset represents a specific product.
from math import pi, sqrt

def solve(case):
    a = case["peak"]
    r = case["tone"]/case["band"]
    shaped = a*(1-case["shape"]/100)
    def track(load):
        command = min(load, case["limit"])
        # Residual magnitude of load - command/(1 + j r).
        swing = sqrt(((load-command)**2 + (load*r)**2)/(1+r*r))
        ac = command/sqrt(1+r*r)
        return swing, ac
    battery_only, unused = track(a)
    both, power = track(shaped)
    energy = 1000*power/(3600*pi*case["tone"])
    minutes = 60*case["overhead"]/100 if case["shape"] else 0.0
    return {"software_MW":shaped, "storage_MW":battery_only, "both_MW":both,
            "battery_peak_MW":power, "swing_kWh":energy, "extra_minutes":minutes}

case = {
    "peak": 20,
    "tone": 5,
    "shape": 50,
    "limit": 10,
    "band": 10,
    "overhead": 0.75
}
result = solve(case)
if __name__ == "__main__":
    for quantity, value in result.items():
        print(quantity, round(value, 7))
