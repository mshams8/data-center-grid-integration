"""Reproduce illustrative checks in the book's engineering notes (standard library)."""
from math import isclose, pi, sqrt


def calculate():
    active_current = sqrt(1.2**2 - .8**2)
    available_dc_mwh = 40 * (.60 - .25)
    return {
        "mean_import_MW": 20000 / 720,
        "reservation_utilization_pct": 100 * 20000 / (720 * 60),
        "load_factor_pct": 100 * 20000 / (720 * 44),
        "unity_pf_converter_MW": .5 * 1.2 * 80,
        "active_current_pu": active_current,
        "converter_MW_with_Q_priority": .5 * active_current * 80,
        "converter_MVAr_magnitude": .5 * .8 * 80,
        "campus_MW_with_Q_priority": 20 + .5 * active_current * 80,
        "dc_link_energy_J": .5 * .02 * (800**2 - 700**2),
        "dc_link_holdup_ms": 1000 * (.5 * .02 * (800**2 - 700**2)) / 100000,
        "amplification_at_two_percent_damping": 1/(2*.02),
        "amplification_at_four_percent_damping": 1/(2*.04),
        "aliased_Hz": abs(23-30),
        "four_second_FFT_bin_Hz": 1/4,
        "storage_energy_swing_MJ": 6/(pi*2),
        "storage_energy_swing_kWh": 6/(pi*2)/3.6,
        "quarter_hour_energy_MWh": 8*.25,
        "remaining_MVAr_at_10_MW": sqrt((20*.80)**2-10**2),
        "usable_dc_MWh": available_dc_mwh,
        "one_hour_relief_MW": 5 + available_dc_mwh*.95,
        "one_hour_shortfall_MW": 20 - (5 + available_dc_mwh*.95),
        "recharge_AC_MWh": available_dc_mwh/.95,
        "recharge_hours": available_dc_mwh/.95/5,
        "ZIP_power_pu": .30*.70**2 + .20*.70 + .50,
        "test_error_lower_MW": 1.6-.6,
        "test_error_upper_MW": 1.6+.6,
        "sequential_case_excess_MW": 60-48,
        "cancellation_exposure_million_USD": 12+2-3-7,
        "half_security_exposure_million_USD": 12+2-3-7/2,
        "expected_savings_at_85_percent_million_USD": .85*4-.15*6,
        "breakeven_probability": 6/(6+4),
        "expected_savings_at_55_percent_million_USD": .55*4-.45*6,
    }


def main():
    published = [27.8,46.3,63.1,48,.894,35.8,32,55.8,1500,15,25,12.5,7,.25,.955,.265,2,12.5,14,18.3,1.7,14.74,2.95,.787,1,2.2,12,4,7.5,2.5,.6,-.5]
    for (name, value), expected in zip(calculate().items(), published, strict=True):
        assert isclose(value, expected, rel_tol=.002, abs_tol=1e-9), (name,value,expected)
        print(f"{name},{value:.6g}")


if __name__ == "__main__":
    main()
