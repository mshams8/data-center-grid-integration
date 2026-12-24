"""What does the meter miss? Standalone Python 3 calculation for the Lesson 9 replay.
Time is measured from the first fault. Each block is [start, end) in seconds.
A second dip replaces 110 MW with 20 MW, a change of -90 MW relative to the plateau.
"""
from math import floor

CASES = {
    "rise": [(10.5, 15.5, 10)],
    "one": [(0, 0.5, -90), (10.5, 15.5, 10)],
    "two": [(0, 0.5, -90), (10.5, 15.5, 10), (12, 12.5, -90)],
}

def meter(case="one", seconds=900, boundary=0, instant=11):
    """Return the complete fixed interval containing instant, with baseline import of 100 MW."""
    if seconds <= 0:
        raise ValueError("Use a positive averaging period.")
    start = boundary + floor((instant - boundary) / seconds) * seconds
    stop = start + seconds
    net_mj = sum(delta * max(0, min(stop, b) - max(start, a))
                 for a, b, delta in CASES[case])
    return dict(start_s=start, stop_s=stop, mean_MW=100 + net_mj / seconds,
                change_kW=1000 * net_mj / seconds, change_kWh=net_mj / 3.6)

if __name__ == "__main__":
    for case in CASES:
        for duration in (0.1, 1, 5, 60, 900):
            for edge in ([0, 13] if duration >= 5 else [0]):
                print(case, duration, edge, meter(case, duration, edge))
