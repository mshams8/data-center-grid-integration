"""Single-area small-disturbance swing model; positive MW denotes a load loss."""
from math import exp

def solve(case):
    nominal = 60
    inertia = 2 * case["H_s"] * case["system_MVA"] / nominal
    damping = case["damping_MW_Hz"]
    loss = case["load_loss_MW"]
    delay = case["response_delay_s"]
    response = case["response_MW"]

    def step(power, duration):
        if duration <= 0:
            return 0
        if damping == 0:
            return power * duration / inertia
        return (power / damping) * (1 - exp(-damping * duration / inertia))

    times = sorted(set([i / 10 for i in range(201)] + [delay]))
    trace = [[t, nominal + step(loss, t) - step(response, t - delay)] for t in times]
    initial_imbalance = loss - response if delay == 0 else loss
    return {"metrics": {"Initial RoCoF (Hz/s)": initial_imbalance / inertia, "Without response at 20 s (Hz)":nominal+step(loss,20), "Rise avoided at 20 s (Hz)":step(response,20-delay),
                        "Highest frequency in 20 s (Hz)": max(row[1] for row in trace),
                        "Frequency at 20 s (Hz)": trace[-1][1]}, "series": trace}

if __name__ == "__main__":
    print(solve(dict(H_s=4, system_MVA=30000, damping_MW_Hz=1000, load_loss_MW=200,
                     response_delay_s=3, response_MW=200))["metrics"])
