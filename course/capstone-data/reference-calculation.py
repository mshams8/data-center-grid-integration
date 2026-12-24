"""Run beside the three case data files with python reference-calculation.py."""
import csv
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent

def calculate():
    c = json.loads((HERE / "case.json").read_text(encoding="utf8"))
    with (HERE / "hourly-demand.csv").open(encoding="utf8") as f:
        profile = [float(r["gross_import_MW"]) for r in csv.DictReader(f)]
    with (HERE / "meter-oscillation.csv").open(encoding="utf8") as f:
        samples = [float(r["PCC_import_MW"]) for r in csv.DictReader(f)]
    n = len(samples)
    mean = sum(samples) / n
    def amplitude(bin_number):
        real = sum((v - mean) * math.cos(2 * math.pi * bin_number * j / n) for j, v in enumerate(samples))
        imag = sum((v - mean) * math.sin(2 * math.pi * bin_number * j / n) for j, v in enumerate(samples))
        return (1 if 2 * bin_number == n else 2) * math.hypot(real, imag) / n
    bins = [amplitude(k) for k in range(1, n // 2 + 1)]
    k = max(range(len(bins)), key=bins.__getitem__) + 1
    net, dip, base, bess, econ = (c[key] for key in ("network", "dip", "power_base", "BESS", "economics"))
    peak = max(profile)
    intact = min(net["corridor_intact_MW"], net["transformer_count"] * net["transformer_MVA_each"] * base["power_factor"])
    thermal_screen = min(net["corridor_after_one_path_out_MW"], (net["transformer_count"]-1) * net["transformer_MVA_each"] * base["power_factor"])
    required = peak - thermal_screen
    hours_over = sum(value > thermal_screen for value in profile)
    excess_full_day = sum(max(0, value - thermal_screen) for value in profile)
    sag = dip["voltage_pu"] * dip["UPS_input_current_command_pu"] * base["UPS_input_MVA"]
    missing = base["IT_MW"] - sag
    ramp = missing / dip["recovery_MW_per_s"]
    usable = bess["nameplate_MWh"] * (bess["initial_SOC_percent"] - bess["reserve_SOC_percent"]) / 100 * bess["one_way_discharge_efficiency"]
    duration = bess["sustained_response_h"]
    conditional_max = thermal_screen + bess["available_workload_shift_MW"] + min(bess["AC_discharge_power_MW"], usable/duration)
    r, years = econ["discount_percent"] / 100, econ["delay_years"]
    cost, annual = econ["upgrade_MUSD"], econ["annual_fee_MUSD"]
    good = sum(annual / (1+r) ** t for t in range(1, years+1)) + cost / (1+r) ** years
    assert econ["early_reinforcement_year"] == 1 and econ["fees_stop_at_reinforcement"]
    early = (annual + cost + econ["emergency_premium_MUSD"]) / (1+r)
    p = econ["failure_percent"] / 100
    return {"peak_MW":peak, "hours_at_peak":profile.count(peak), "intact_margin_MW":intact-peak,
            "N_minus_one_limit_MW":thermal_screen, "relief_MW":required, "hours_above_N_minus_one_without_dispatch":hours_over,
            "whole_day_excess_MWh_without_dispatch":excess_full_day, "two_hour_gross_demand_screen_MW":conditional_max,
            "sag_PCC_MW":sag+dip["cooling_remains_grid_fed_MW"],
            "UPS_energy_MWh":missing*(dip["duration_s"] + ramp / 2) / 3600,
            "DFT_spacing_Hz":c["oscillation"]["sample_rate_Hz"]/n, "DFT_bin":k, "DFT_RMS_MW":bins[k-1]/2**0.5, "DFT_peak_MW":bins[k-1], "DFT_frequency_Hz":k*c["oscillation"]["sample_rate_Hz"]/n,
            "available_AC_MWh":usable, "battery_only_minutes":60*usable/required,
            "shortfall_with_workload_MWh":(required-bess["available_workload_shift_MW"])*bess["sustained_response_h"]-usable,
            "required_workload_shift_MW":required-usable/bess["sustained_response_h"], "success_PV_MUSD":good,
            "early_PV_MUSD":early, "expected_saving_MUSD":cost-(1-p)*good-p*early,
            "break_even_probability_percent":100*(cost-good)/(early-good)}

if __name__ == "__main__":
    for key,value in calculate().items():
        print(key, round(value, 6))
