# Data Center Grid Integration · Can staggering leave a larger harmonic?
# Each group contributes a fundamental and a third harmonic above a constant baseline. The graph shows changes in MW. It assumes identical periodic jobs and ideal summation at one bus. Real workloads drift. Different sites also have different transfer paths to a grid mode.
from math import sin, cos, pi, sqrt

def solve(case):
    # Sum sine and cosine components at each frequency.
    def amplitude(order):
        x, y = 0.0, 0.0
        for i in range(int(case["groups"])):
            phase = order * i * case["shift"] * pi / 180
            x += cos(phase)
            y += sin(phase)
        return sqrt(x*x + y*y)
    fund = case["peak"] * amplitude(1)
    harm = case["peak"] * case["third"] / 100 * amplitude(3)
    return {"fundamental_Hz": case["tone"], "third_Hz": 3*case["tone"],
            "fundamental_MW": fund, "third_MW": harm,
            "rms_MW": sqrt((fund*fund + harm*harm)/2)}

case = {
    "groups": 3,
    "shift": 120,
    "tone": 2,
    "peak": 4,
    "third": 20
}
result = solve(case)
if __name__ == "__main__":
    for quantity, value in result.items():
        print(quantity, round(value, 7))
