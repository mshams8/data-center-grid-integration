"""Single-sided spectrum of synthetic real-power samples using the direct DFT."""
from math import pi, cos, sin, sqrt

def solve(case):
    rate = int(case["report_rate_Hz"])
    n = rate * int(case["window_s"])
    f = case["forcing_Hz"]
    amplitude = case["amplitude_MW"]
    samples = [amplitude * cos(2 * pi * f * j / rate) for j in range(n)]
    trace = []
    for k in range(n // 2 + 1):
        re = sum(samples[j] * cos(2 * pi * k * j / n) for j in range(n))
        im = sum(samples[j] * sin(2 * pi * k * j / n) for j in range(n))
        scale = 1 if k == 0 or 2 * k == n else 2
        trace.append([k * rate / n, scale * sqrt(re ** 2 + im ** 2) / n])
    peak = max(trace, key=lambda point: point[1])
    return {"metrics": {"Bin spacing (Hz)": rate / n, "Largest bin (Hz)": peak[0],
                        "Apparent peak amplitude (MW)": peak[1]}, "series": trace}

if __name__ == "__main__":
    print(solve(dict(report_rate_Hz=30, window_s=2, forcing_Hz=23, amplitude_MW=12))["metrics"])
