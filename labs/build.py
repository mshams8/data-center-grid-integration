"""Build the lab hub and five standalone Python benches. Run from any directory."""
import json
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
# Field tuples are label, symbol/unit, minimum, maximum, increment, default.
LABS = {
"dc-hold-up": dict(title="How long can the DC link support the PSU?", lesson="ride-through-and-return", chapter=3, unit=("Time (ms)", "DC voltage (V)"), fields=[
("capacitance_mF","DC-link capacitance (mF)",1,40,1,5),("initial_V","Starting DC voltage (V)",200,800,10,400),("threshold_percent","Shutdown threshold (% of initial V)",30,95,1,75),("load_kW","Regulated load (kW)",2,40,1,10),("input_kW","Power still supplied (kW)",0,40,1,0)],
aim="Predict the time between losing input power and reaching the PSU shutdown threshold.", eq="Usable energy = ½C(V₀² − Vmin²). Time to threshold = usable energy ÷ power deficit.", compare=("More capacitance",{"capacitance_mF":10},"Input covers demand",{"input_kW":10}), read="Compare the slope and the crossing time. If the input covers demand, this ideal regulator holds initial voltage.", limit="This ideal calculation assumes a constant deficit, zero losses and a regulated DC load. The declining trace beyond threshold extrapolates the energy balance; an actual unit may switch off.", source="chapter-02.html", source_title="Campus power paths and PSU energy storage", null="No threshold crossing"),
"frequency-response": dict(title="How fast does frequency rise after demand falls?", lesson="operating-handover",chapter=9,unit=("Time after load loss (s)","System frequency (Hz)"),fields=[
("H_s","Equivalent inertia H (s)",2,8,0.5,4),("system_MVA","System base (MVA)",10000,80000,1000,30000),("load_loss_MW","Sudden load loss (MW)",10,500,10,200),("damping_MW_Hz","Load damping (MW/Hz)",0,3000,100,1000),("response_delay_s","Response delay (s)",0,10,0.5,3),("response_MW","Generation reduction (MW)",0,500,10,200)],
aim="Distinguish initial rate of change of frequency from the peak after a response arrives.",eq="(2HS/f₀) dΔf/dt + DΔf = lost demand − response. Nominal frequency is 60 Hz.",compare=("Slower response",{"response_delay_s":8},"Lower inertia",{"H_s":2}),read="A faster reduction in generation limits the peak. When the response arrives after the event starts, the initial slope depends on the initial imbalance and inertia.",limit="This coherent, linear single-area model uses a single response step; real systems have distributed inertia, governor dynamics, deadbands and interchange.",source="chapter-09.html",source_title="Operating response and disturbance evidence",null="Undefined"),
"weak-grid": dict(title="When does a steady-state voltage solution disappear?",lesson="connection-assessment",chapter=5,unit=("Real power on load base (pu)","Receiving voltage (pu)"),fields=[
("strength_ratio","Source strength ratio (short-circuit MVA / load base MVA)",1,12,0.25,3),("load_P_pu","Selected real demand (pu)",0,2,0.05,1),("load_Q_pu","Reactive demand (pu)",0,0.6,0.05,.2),("injection_Q_pu","Reactive injection (pu)",0,0.6,0.05,0)],
aim="Find where a lossless two-bus steady-state screen can still represent the chosen operating point.",eq="For X = 1 / strength ratio, u = V² solves u² + (2XQ − 1)u + X²(P² + Q²) = 0. Plot the positive high-voltage branch.",compare=("Weaker source",{"strength_ratio":2},"Add reactive support",{"injection_Q_pu":.2}),read="The curve ends when there is no physical high-voltage root. Compare the selected-point voltage before and after reactive injection.",limit="One 1 pu source and constant P and Q. The ratio is on the stated load base. A feasible solution does not establish control stability or determine whether an EMT study is necessary.",source="chapter-05.html",source_title="Connection assessments and study scope",null="No high-voltage solution"),
"sampled-spectrum":dict(title="Which oscillation survives the reporting rate?",lesson="oscillations-and-shafts",chapter=4,unit=("Spectral bin (Hz)","Single-sided peak amplitude (MW)"),fields=[
("report_rate_Hz","Reporting rate (samples/s)",20,120,1,30),("window_s","Record length (s)",1,2,1,2),("forcing_Hz","True real-power oscillation (Hz)",1,55,.25,23),("amplitude_MW","True peak amplitude (MW)",1,50,1,12)],
aim="Predict where a 23 Hz real-power oscillation appears in a 30-report/s record; distinguish aliasing from spectral leakage.",eq="X[k] = Σ P[n] exp(−j2πkn/N). Scale by 2/N for positive-frequency peaks, and 1/N for DC and the Nyquist bin. Bin spacing = 1 / record length.",compare=("Faster reporting",{"report_rate_Hz":90},"Off-bin forcing",{"forcing_Hz":23.25}),read="The default folds 23 Hz to 7 Hz. Faster reporting resolves it; a non-integer number of cycles spreads amplitude across bins.",limit="Synthetic samples of real power with an ideal rectangular window. A PMU reporting rate, waveform sample rate and filter bandwidth describe different parts of the measurement chain. This example omits filtering and noise.",source="chapter-04.html",source_title="Texas event, reporting rate and waveform evidence",null="Undefined"),
"risk-deferral":dict(title="How much delivery risk can a deferral tolerate?",lesson="investment-deferral",chapter=12,unit=("Probability of early reinforcement (%)","Expected saving, PV (million USD)"),fields=[
("upgrade_MUSD","Upgrade today (million USD)",20,300,5,120),("discount_percent","Real discount rate (%)",0,12,.5,6),("delay_years","Successful deferral (years)",1,8,1,3),("annual_fee_MUSD","End-year contract payment (million USD)",0,12,.5,4),("emergency_premium_MUSD","Early reinforcement premium (million USD)",0,40,1,12),("failure_percent","Early reinforcement probability (%)",0,100,1,10)],
aim="Calculate the expected present-value saving, then find the probability at which it changes sign.",eq="Saving = upgrade today − [(1 − p) × PV of successful deferral + p × PV of early reinforcement]. Cash flows are discounted from year-end to t = 0.",compare=("Expensive contingency",{"emergency_premium_MUSD":30},"Higher failure chance",{"failure_percent":35}),read="Positive values indicate expected savings under the assumed probability and cash flows. A break-even probability outside 0–100% implies no crossover in the feasible range.",limit="Success delays the upgrade and pays all annual fees. Failure at the end of year 1 ends the contract after one fee and triggers the upgrade plus premium. Resource adequacy and contract enforceability require separate evidence.",source="chapter-12.html",source_title="Deferral economics and counterfactuals",null="No unique crossover")
}

EXISTING = [
("Facility","Campus import across UPS and cooling paths", "campus-power-paths","experiment"),
("Facility","Voltage dip, transfer and return","ride-through-and-return","experiment"),
("Facility","Repeated dips and transfer counters","ride-through-and-return","dip-counter"),
("Oscillations","Why a reported frequency can differ from the forcing frequency","oscillations-and-shafts","experiment"),
("Oscillations","Staggered workload starts","oscillations-and-shafts","cluster-timing"),
("Oscillations","Shaft response to periodic forcing","oscillations-and-shafts","shaft-response"),
("Assessment","Screen voltage ride-through, retained power and recovery time","connection-assessment","voltage-screen"),
("Mitigation","BESS versus STATCOM under a current limit","select-mitigation","experiment"),
("Mitigation","Workload smoothing and fast storage","select-mitigation","smoothing-options"),
("Mitigation","Flexibility, state of charge and recovery","dispatch-and-recovery","experiment"),
("Validation","PERC1 response to a voltage dip","models-and-validation","experiment"),
("Validation","Fit parameters and test a held-out dip","models-and-validation","held-out-dip"),
("Affordability","Connection capacity and headroom","capacity-and-investment","experiment"),
("Affordability","Capacity reservation and billing","rates-and-recovery","experiment"),
("Affordability","Investment deferral value","investment-deferral","experiment")]
GROUPS={"dc-hold-up":"Facility","frequency-response":"Operations","weak-grid":"Assessment","sampled-spectrum":"Oscillations","risk-deferral":"Affordability"}
READINGS={
    "dc-hold-up":("OpenStax, energy stored in a capacitor","https://openstax.org/books/university-physics-volume-2/pages/8-3-energy-stored-in-a-capacitor"),
    "frequency-response":("NREL, An Introduction to Grid Services","https://www.nrel.gov/docs/fy19osti/72578.pdf#page=22"),
    "weak-grid":("Chalmers, two-bus voltage stability case","https://publications.lib.chalmers.se/records/fulltext/243594/243594.pdf#page=28"),
    "sampled-spectrum":("NumPy, real-valued discrete Fourier transforms","https://numpy.org/doc/stable/reference/routines.fft.html"),
    "risk-deferral":("NIST Handbook 135, discount formulas","https://nvlpubs.nist.gov/nistpubs/hb/2022/NIST.HB.135e2022-upd1.pdf#page=55")
}

def page(title, body, asset="", script=""):
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{escape(title)} | Data Center Grid Integration</title><meta name="description" content="{escape(title)}. Open engineering exercises with explicit assumptions, reproducible calculations and links to the book."><link rel="stylesheet" href="{asset}lab.css"></head><body><a class="skip" href="#main">Skip to content</a><header><nav><a href="../index.html">Data Center Grid Integration</a><a href="../course/index.html">Course</a><a href="index.html">Engineering labs</a><a href="../course/capstone-300.html">Advanced capstone</a></nav></header><main id="main">{body}</main>{script}</body></html>'''

def main():
    # Match the per-lab download byte-for-byte and keep builds reproducible.
    with ZipFile(ROOT/"course/assets/Python-experiments.zip","w",ZIP_DEFLATED) as out:
        for p in sorted((HERE/"python").glob("*.py")):
            member=ZipInfo(p.name,(2026,12, 9,0,0,0)); member.compress_type=ZIP_DEFLATED
            out.writestr(member,p.read_bytes())
    classic_ids={"campus-power-paths":"campus","ride-through-and-return":"dip","oscillations-and-shafts":"spectrum",
                 "select-mitigation":"converter","dispatch-and-recovery":"dispatch","models-and-validation":"perc1",
                 "capacity-and-investment":"headroom","rates-and-recovery":"billing","investment-deferral":"deferral"}
    records=[]
    for group,title,lesson,anchor in EXISTING:
        key=classic_ids[lesson] if anchor=="experiment" else anchor
        script=next(p.name for p in (HERE/"python").glob("[0-9][0-9]-*.py") if p.name.partition("-")[2]==key+".py")
        base="../course/"+lesson+".html#"
        records.append((group,title,base+anchor,base+"method-"+key,"python/"+script))
    records += [(GROUPS[k],v["title"],"bench.html?lab="+k,"bench.html?lab="+k+"#equation","python/"+k+".py") for k,v in LABS.items()]
    tiles=""
    for group in ("Facility","Oscillations","Assessment","Mitigation","Validation","Operations","Affordability"):
        links="".join(f'<li><a href="{url}">{escape(title)}</a><small><a href="{method}">Model and ranges</a> · <a href="{script}" download>Python</a></small></li>' for g,title,url,method,script in records if group==g)
        tiles+=f'<section><h2>{group}</h2><ul>{links}</ul></section>'
    body=f'''<p class="kicker">Engineering labs</p><h1>What changes at the grid connection?</h1><p class="lead">Choose a question, predict an outcome and test it. The 20 labs cover the power path, dynamic response, model evidence and investment decisions.</p><p><a href="../course/assets/Python-experiments.zip" download>Download all 20 Python experiments (ZIP)</a> · <a href="../course/index.html#competency-levels">Choose a learning level</a></p><div class="catalog">{tiles}</div>'''
    (HERE/"index.html").write_text(page("Engineering labs",body),encoding="utf-8")
    data={k:dict(v,reading=READINGS[k],source_code=(HERE/"python"/(k+".py")).read_text(encoding="utf-8").split('if __name__')[0].rstrip()) for k,v in LABS.items()}
    payload=json.dumps(data,ensure_ascii=False).replace("</","<\\/")
    body='''<a href="index.html">All engineering labs</a><p class="kicker">Python workbench</p><h1 id="title">Engineering experiment</h1><p class="lead" id="aim"></p><div id="bench"></div><noscript>Interactive controls require JavaScript. <a href="../course/assets/Python-experiments.zip">Download the standalone Python files</a> to calculate offline.</noscript>'''
    script=f'<script type="application/json" id="models">{payload}</script><script defer src="bench.js"></script>'
    (HERE/"bench.html").write_text(page("Interactive engineering workbench",body,script=script),encoding="utf-8")

if __name__=="__main__":
    main()
