"""High-voltage solution of a lossless two-bus system with a constant PQ load."""
from math import sqrt

def solve(case):
    x = 1 / case["strength_ratio"]
    q = case["load_Q_pu"] - case["injection_Q_pu"]

    def voltage(p):
        b = 1 - 2 * x * q
        discriminant = b ** 2 - 4 * x ** 2 * (p ** 2 + q ** 2)
        if discriminant < -1e-12:
            return None
        u = (b + sqrt(max(0, discriminant))) / 2
        return sqrt(u) if u > 0 else None

    trace = [[i / 50, voltage(i / 50)] for i in range(101)]
    point = voltage(case["load_P_pu"])
    return {"metrics": {"Equivalent reactance (pu)": x, "Net reactive demand (pu)": q,
                        "Voltage at selected load (pu)": point}, "series": trace}

if __name__ == "__main__":
    print(solve(dict(strength_ratio=3, load_Q_pu=0.2, injection_Q_pu=0, load_P_pu=1))["metrics"])
