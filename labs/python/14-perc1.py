# Data Center Grid Integration | Mohamed Shamseldein
# Chapter 8 · Follow PERC1 cessation and reconnection
# The initial settings reproduce the ordinary return in Figure 8.3. The longer setting reproduces the timing of its second trace by changing two timers manually. PERC2 can select a response by voltage zone. This PERC1 timing exercise uses one filtered rectangular dip, a strict voltage threshold, an inclusive qualifying duration and zero extra cessation delay. Here qualification wins a tie with clearance. A sampled model that clears its timer first can give a different result at equality. Recovery to 1 pu clears a 0.90 pu reset threshold. The returning share ramps linearly over Tramp. MW after clearance assumes 80 MW at full participation plus 20 MW cooling. During the dip, actual MW also depends on converter current and voltage. The full network and current controls are outside this timing exercise.

def solve(case):
    # One rectangular filtered voltage dip. No additional turn-off delay.
    ups_MW = 80
    cooling_MW = 20
    # In this continuous-time example, qualification wins a tie with clearance.
    # A sampled implementation may clear the timer first at that same instant.
    qualifies = (case["voltage_pu"] < case["Vcease_pu"]
                 and case["duration_ms"] >= case["Tcease_ms"])
    off = case["Fcease_pct"] / 100 if qualifies else 0
    # Voltage returns to 1 pu, above the assumed 0.90 pu reset threshold.
    online = 1 - off
    final = online + off * case["Frecon_pct"] / 100
    start = case["duration_ms"] + case["Trecon_ms"]
    # Only report a ramp time when load actually ramps.
    return {"ceased_pct": 100 * off, "final_online_pct": 100 * final,
            "post_clear_MW": cooling_MW + ups_MW * online, "settled_MW": cooling_MW + ups_MW * final,
            "restart_ms": start if final > online else 0,
            "end_ms": start + case["Tramp_ms"] if final > online else 0}

case = {
    "voltage_pu": 0.7,
    "duration_ms": 150,
    "Vcease_pu": 0.8,
    "Tcease_ms": 50,
    "Fcease_pct": 60,
    "Frecon_pct": 75,
    "Trecon_ms": 50,
    "Tramp_ms": 150
}
result = solve(case)
for key, value in result.items():
    print(key, value)
