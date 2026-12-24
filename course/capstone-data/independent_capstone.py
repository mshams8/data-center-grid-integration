"""Independent verification of Cedar Campus using raw CSVs, linear programming and cash flows.

Run python independent_capstone.py after python sensitivity.py (NumPy/SciPy). No reference
calculation or sensitivity implementation is imported. JSON on stdout is the review record.
"""
import csv
import json
from pathlib import Path
import sys

import numpy as np
from scipy.optimize import linprog, brentq

HERE = Path(__file__).resolve().parent

def read_csv(name):
    with (HERE/name).open(encoding="utf8") as f:
        return list(csv.DictReader(f))

def equal(actual, expected):
    if not np.isclose(actual,expected,atol=1e-7,rtol=1e-9):
        raise ValueError(f"Expected {expected}; obtained {actual}")


def review():
    case=json.loads((HERE/"case.json").read_text())
    curve=read_csv("hourly-demand.csv")
    gross=np.array([float(r["IT_MW"])+float(r["cooling_MW"]) for r in curve])
    assert list(range(24)) == [int(r["hour_start_local"]) for r in curve]
    np.testing.assert_allclose(gross,[float(r["gross_import_MW"]) for r in curve])
    n=case["network"]
    ratings=[min(n["corridor_intact_MW"],n["transformer_count"]*n["transformer_MVA_each"]),
             min(n["corridor_after_one_path_out_MW"],n["transformer_count"]*n["transformer_MVA_each"]),
             min(n["corridor_intact_MW"],(n["transformer_count"]-1)*n["transformer_MVA_each"])]
    np.testing.assert_allclose(ratings,[360,250,220])
    excess=np.maximum(0,gross-min(ratings))
    equal(sum(excess),810); equal(sum(excess>0),18)
    results={}
    for row in read_csv("sensitivity-results.csv"):
        name=row["label"]
        v={k:float(x) for k,x in row.items() if k not in ("label","network")}
        state=row["network"]
        corridor=250 if state=="one corridor path out" else 360
        units=1 if state=="transformer out" else 2
        net=min(220*units*v["pf"],corridor)
        intact=min(440*v["pf"],360.)
        if state=="common corridor lost":
            support=0.; net=0.; energy=0.
        else:
            energy=v["energy"]*(v["soc"]-v["reserve"])*v["eta"] if v["discharge"] else 0.
            # Decision variables: gross constant demand, battery MW and shifted MW per interval.
            times=[min(v["hours"],v["contract"]),max(0,v["hours"]-v["contract"])]
            periods=[(index,h) for index,h in enumerate(times) if h>0]
            m=len(periods)
            A=np.zeros((m+1,1+2*m)); rhs=[net]*m+[energy]
            bounds=[(0,intact)]+[(0,v["discharge"])]*m
            for j,(ix,h) in enumerate(periods):
                A[j,0]=1; A[j,1+j]=-1; A[j,1+m+j]=-1
                A[-1,1+j]=h
                bounds.append((0,v["shift"] if ix==0 else 0))
            opt=linprog([-1]+[0]*(2*m),A_ub=A,b_ub=rhs,bounds=bounds,method="highs")
            assert opt.success
            support=opt.x[0]
        equal(net,v["grid_MW"]);equal(energy,v["battery_AC_MWh"])
        equal(support,v["covered_gross_MW"]); equal(max(0,v["demand"]-support),v["gap_MW"])
        results[name]=round(support,6)
    assert len(results)==17
    equal(results["Two-hour base"],288.5)
    # Recovery sensitivity: 40 MW of deferred site work returns for two hours; 95% charging
    # efficiency; max 30 MW charge; restored intact network at h=19. Other terms from case.json.
    e=case["BESS"]["nameplate_MWh"]*(case["BESS"]["initial_SOC_percent"]-case["BESS"]["reserve_SOC_percent"])/100
    rr=case["recovery_sensitivity"]
    ac=e/rr["charge_efficiency"]
    shifted=case["BESS"]["available_workload_shift_MW"]*case["BESS"]["sustained_response_h"]
    returned=shifted*rr["return_energy_ratio"]
    charge_time=ac/rr["AC_charge_limit_MW"]
    equal(ac,63.1578947368421);equal(shifted,80);equal(charge_time,2.10526315789)
    pcc=gross[19]+rr["AC_charge_limit_MW"]+returned/rr["return_duration_h"]
    equal(pcc,330);equal(pcc-ratings[-1],110)
    # Agreed 300 MW import sensitivity. Check every changing hourly baseline.
    start=case["contingency_window"]["end_hour_local_exclusive"]
    # IT-only and grid constraints are checked separately.
    it_limit=rr["IT_continuous_MW"]
    equal(returned-2*(it_limit-210),20)
    work=[30,30,20,0]
    rates=[10,10,20,30]
    end=22+(ac-sum(rates[:3]))/rates[-1]
    staggered=[float(gross[start+j]+work[j]+rates[j]) for j in range(4)]
    assert all(i+w<=it_limit for i,w in zip([210,210,210,180],work))
    equal(sum(work[:3]),returned)
    assert staggered==[300,300,300,255] and max(staggered)<=rr["import_cap_MW"]
    equal((end-22)*60,46.31578947368421)
    # The area between the linear recovery and full load integrates the missing DC energy.
    equ=case["dip"]; peak_it=case["power_base"]["IT_MW"]
    pin=case["power_base"]["UPS_input_MVA"]*equ["voltage_pu"]*equ["UPS_input_current_command_pu"]
    delta=peak_it-pin
    energy=np.trapezoid([delta,delta,0],x=[0,equ["duration_s"],equ["duration_s"]+delta/equ["recovery_MW_per_s"]])/3600
    equal(pin+equ["cooling_remains_grid_fed_MW"],180);equal(energy,.205)
    assert delta<=equ["UPS_battery_peak_MW"] and energy<=equ["UPS_usable_energy_MWh"]
    # At 0.5 pu, keeping 60 MW cooling at PF=1 entails 2 pu on the cooling branch's own base.
    cooling_i=1/equ["voltage_pu"]
    oscill=read_csv("meter-oscillation.csv")
    t=np.array([float(r["time_s"]) for r in oscill]); p=np.array([float(r["PCC_import_MW"]) for r in oscill])
    np.testing.assert_allclose(np.diff(t),1/120,atol=1e-8)
    spec=2*np.abs(np.fft.rfft(p-p.mean()))/len(p); k=spec.argmax()
    equal(k/5,2.);equal(spec[k],12.);equal(p.mean(),280)
    # Solve the two-hour alternate dispatch LP for each bid.
    costs=[]
    for cb in (180,70):
        opt=linprog([220,2*cb],A_ub=[[-1,-1],[0,2]],b_ub=[-80,57],bounds=[(0,55),(0,80)])
        assert opt.success
        costs.append(opt.fun)
    np.testing.assert_allclose(costs,[21100,15320])
    cost=case["economics"]; rate=cost["discount_percent"]/100; prob=cost["failure_percent"]/100
    success=np.dot([4,4,124],(1+rate)**-np.arange(1.,4.))
    early=136/(1+rate)
    saving=lambda p:120-((1-p)*success+p*early)
    equal(round(saving(prob),6),6.868086)
    return {"thermal_screens_MW":ratings,"profile_excess_MWh":float(excess.sum()),"hours_over_screen":int((excess>0).sum()),
            "LP_covered_gross_MW":results,"recharge_AC_MWh":ac,"deferred_work_return_MWh":returned,"minimum_unconstrained_charge_h":charge_time,"scheduled_charge_h":end-start,
            "staggered_peak_MW":max(staggered),"staggered_charge_end_hour":end,"simultaneous_thermal_test_MW":pcc,"recovery_peak_PCC_MW":pcc,"outage_recovery_over_screen_MW":pcc-ratings[-1],
            "dip_PCC_MW":pin+equ["cooling_remains_grid_fed_MW"],"UPS_MWh":float(energy),"cooling_assumed_current_pu":cooling_i,
            "oscillation_Hz":float(k/5),"oscillation_peak_MW":float(spec[k]),"dispatch_USD":costs,
            "success_PV_MUSD":float(success),"early_PV_MUSD":float(early),"expected_savings_MUSD":float(saving(prob)),
            "break_even_probability":float(brentq(saving,0,1))}

if __name__=="__main__":
    record=json.dumps(review(),indent=2)+"\n"
    if len(sys.argv)>1:
        Path(sys.argv[1]).write_text(record,encoding="utf8")
    print(record)
