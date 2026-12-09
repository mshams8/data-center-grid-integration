"""Ideal DC link during a constant power deficit. Units are explicit in keys."""
from math import sqrt

def solve(case):
    c = case["capacitance_mF"] / 1000
    v0 = case["initial_V"]
    minimum = v0 * case["threshold_percent"] / 100
    deficit = (case["load_kW"] - case["input_kW"]) * 1000
    energy = 0.5 * c * (v0 ** 2 - minimum ** 2)
    hold_ms = 1000 * energy / deficit if deficit > 0 else None
    end = 1.2 * hold_ms if hold_ms else 50
    trace = []
    for i in range(101):
        ms = end * i / 100
        voltage = sqrt(max(0, v0 ** 2 - 2 * max(deficit, 0) * ms / (1000 * c)))
        trace.append([ms, voltage])
    return {"metrics": {"Energy above threshold (J)": energy, "Time to threshold (ms)": hold_ms},
            "series": trace}

if __name__ == "__main__":
    print(solve(dict(capacitance_mF=5, initial_V=400, threshold_percent=75, load_kW=10, input_kW=0))["metrics"])
