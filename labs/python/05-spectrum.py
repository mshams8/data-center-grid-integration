# Data Center Grid Integration | Mohamed Shamseldein
# Chapter 4 · Find the frequency hidden by sampling
# This synthetic sinusoid illustrates ideal uniform sampling of real power. Peak amplitude is half the peak-to-peak swing. The selected gain scales the peak before reporting. At zero and the Nyquist frequency, possible magnitudes range from zero to the filtered peak, depending on sampling phase. It is independent of reporting rate and has no phase shift here. The lower graph assumes pure amplitude modulation of 60 Hz current. The two Texas records are from different dates and do not establish a filter gain.

def solve(case):
    # Fold a real sinusoid into the first Nyquist interval.
    f = case["signal_Hz"]
    rate = case["reports_s"]
    folded = abs((f + rate / 2) % rate - rate / 2)
    filtered = case["peak_MW"] * case["gain_pct"] / 100
    boundary = folded == 0 or folded == rate / 2
    # The sampling phase affects the recorded peak at DC and Nyquist.
    # For sinusoidal amplitude modulation of the current carrier:
    carrier_Hz = 60
    return {"apparent_Hz": folded, "nyquist_Hz": rate / 2,
            "filtered_peak_MW": filtered, "physical_peak_MW": case["peak_MW"],
            "sampled_tone_min_MW": 0 if boundary else filtered,
            "sampled_tone_max_MW": filtered,
            "lower_Hz": abs(carrier_Hz - f), "upper_Hz": carrier_Hz + f}

case = {
    "signal_Hz": 23,
    "peak_MW": 25,
    "reports_s": 30,
    "gain_pct": 100
}
result = solve(case)
for key, value in result.items():
    print(key, value)
