"""Recalculate the synthetic Cedar Campus screens. Standard Python 3; values are net AC MW at the PCC."""
from dataclasses import dataclass, replace
from pathlib import Path
import csv
import json

HERE = Path(__file__).resolve().parent


@dataclass(frozen=True)
class Scenario:
    label: str
    demand: float
    hours: float
    energy: float
    soc: float
    reserve: float
    eta: float
    discharge: float
    shift: float
    contract: float
    network: str = "transformer out"
    pf: float = 1.


def screen(s, network):
    if not (0 <= s.reserve <= s.soc <= 1 and 0 < s.eta <= 1 and 0 < s.pf <= 1 and s.hours > 0):
        raise ValueError("Check SOC, efficiency, power factor and duration.")
    if min(s.energy, s.discharge, s.shift, s.contract, s.demand) < 0:
        raise ValueError("Energy, power and time must be nonnegative.")
    tx = network["transformer_MVA_each"]*s.pf
    intact = min(network["corridor_intact_MW"], network["transformer_count"]*tx)
    path = network["corridor_after_one_path_out_MW"]
    if s.network == "common corridor lost":
        return dict(grid_MW=0., battery_AC_MWh=0., covered_gross_MW=0., gap_MW=s.demand)
    grid = {"intact":intact, "transformer out":min(network["corridor_intact_MW"],(network["transformer_count"]-1)*tx),
            "one corridor path out":min(path,network["transformer_count"]*tx)}[s.network]
    energy = s.energy*(s.soc-s.reserve)*s.eta if s.discharge else 0
    first = min(s.contract, s.hours)
    periods = [(first,s.shift),(s.hours-first,0.)]
    def supports(gross):
        commands=[(h,max(0.,gross-grid-w)) for h,w in periods if h>0]
        return all(b <= s.discharge + 1e-10 for _,b in commands) and sum(h*b for h,b in commands)<=energy+1e-10
    # Gross load before the event is also constrained by the intact-system screen.
    low, high = grid, intact
    for _ in range(60):
        mid=(low+high)/2
        if supports(mid):
            low=mid
        else:
            high=mid
    return dict(grid_MW=grid, battery_AC_MWh=energy, covered_gross_MW=low,gap_MW=max(0.,s.demand-low))


def scenarios(c):
    b=c["BESS"]
    base=Scenario("Two-hour base",c["power_base"]["IT_MW"]+c["power_base"]["cooling_MW"],
                  b["sustained_response_h"],b["nameplate_MWh"],b["initial_SOC_percent"]/100,
                  b["reserve_SOC_percent"]/100,b["one_way_discharge_efficiency"],
                  b["AC_discharge_power_MW"],b["available_workload_shift_MW"],b["sustained_response_h"])
    return [base]+[replace(base,label=label,**changes) for label,changes in [
        ("Battery half size",dict(energy=50)),("Battery 150 MWh",dict(energy=150)),
        ("One-hour event",dict(hours=1)),("Four hours; two-hour workload contract",dict(hours=4)),
        ("Four hours; renewed four-hour shift",dict(hours=4,contract=4)),
        ("Initial SOC 50%",dict(soc=.5)),("At reserve",dict(soc=.2)),
        ("No verified workload response",dict(shift=0)),("55 MW workload offer",dict(shift=55)),
        ("BESS unavailable",dict(discharge=0)),("No contracted response delivered",dict(discharge=0,shift=0)),
        ("One corridor path out",dict(network="one corridor path out")),
        ("Intact system",dict(network="intact")),("Common corridor lost",dict(network="common corridor lost")),
        ("10% peak growth",dict(demand=330)),("Measured net PF 0.95",dict(pf=.95))]]


def main():
    c=json.loads((HERE/"case.json").read_text())
    rows=[]
    for s in scenarios(c):
        result=screen(s,c["network"])
        rows.append({**vars(s),**{k:round(v,6) for k,v in result.items()}})
    with (HERE/"sensitivity-results.csv").open("w",newline="",encoding="utf8") as f:
        writer=csv.DictWriter(f,fieldnames=list(rows[0]),lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    print(f"{len(rows)} deterministic scenarios written. No capacity award is inferred.")


if __name__=="__main__":
    main()
