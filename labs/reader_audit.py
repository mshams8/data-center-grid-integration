"""Independent UI/physics audit. Optional argument: path to a staged read-only site checkout."""
import contextlib, os
import csv
import json
import math
import sys
import threading
from decimal import Decimal as D
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright

def capstone(site):
    root=site/"course/capstone-data"
    d=json.loads((root/"case.json").read_text(encoding="utf8"),parse_int=D,parse_float=D)
    with (root/"hourly-demand.csv").open(encoding="utf8") as f:
        hourly=[D(row["gross_import_MW"]) for row in csv.DictReader(f)]
    network,battery,economics=d["network"],d["BESS"],d["economics"]
    remaining=(network["transformer_count"]-1)*network["transformer_MVA_each"]*d["power_base"]["power_factor"]
    firm=min(remaining,network["corridor_after_one_path_out_MW"]); peak=max(hourly)
    deficits=[max(D(0),value-firm) for value in hourly]
    hours=sum(value>0 for value in deficits); area=sum(deficits)
    ac=battery["nameplate_MWh"]*(battery["initial_SOC_percent"]-battery["reserve_SOC_percent"])*battery["one_way_discharge_efficiency"]/100
    window=battery["sustained_response_h"]
    max_gross=firm+battery["available_workload_shift_MW"]+min(battery["AC_discharge_power_MW"],ac/window)
    assert (firm,peak,hours,area,ac,max_gross)==tuple(map(D,["220","300","18","810","57","288.5"]))
    rate=economics["discount_percent"]/100
    probability=economics["failure_percent"]/100
    payment=economics["annual_fee_MUSD"];upgrade=economics["upgrade_MUSD"]
    years=int(economics["delay_years"]);premium=economics["emergency_premium_MUSD"]
    success=[D(0)]+[payment]*years;success[-1]+=upgrade
    failure=[D(0),upgrade+payment+premium]+[D(0)]*(years-1)
    expected_cash=[(1-probability)*a+probability*b for a,b in zip(success,failure)]
    pv=lambda annual:sum(value/(1+rate)**year for year,value in enumerate(annual))
    benefit=upgrade-pv(expected_cash)
    p0=(upgrade-pv(success))/(pv(failure)-pv(success))
    assert (round(benefit,6),round(100*p0,5))==(D("6.868086"),D("50.74679"))
    a=d["dip"];base=d["power_base"]; retained=base["UPS_input_MVA"]*a["voltage_pu"]*a["UPS_input_current_command_pu"]
    missing=base["IT_MW"]-retained;ach=missing/a["recovery_MW_per_s"]
    short_energy=(a["duration_s"]*missing+D(".5")*ach*missing)/3600
    assert (retained+a["cooling_remains_grid_fed_MW"],short_energy)==(D(180),D(".205"))
    print(f"Independent case: {firm} MW N-1; {hours} profile hours / {area} MWh above that limit; {max_gross} MW gross during a two-hour peak; expected saving {benefit:.6f} million USD; break-even {100*p0:.5f}%.",flush=True)

def inputs(host,selector):
    return host.locator(selector).evaluate_all("""els=>Object.fromEntries(els.filter(e=>e.type!=='radio'||e.checked).map(e=>[e.name||e.id,e.type==='checkbox'?e.checked:e.value]))""")

def validate_native_ranges(host, selector):
    count=0
    for control in host.locator(selector).all():
        kind=control.evaluate("e=>e.type")
        if kind=="select-one":
            assert control.locator("option").count()>=2
        elif kind=="checkbox":
            assert isinstance(control.is_checked(),bool)
        elif kind=="range":
            result=control.evaluate("""e=>{const old=e.value; e.value=String(+e.max+1);const high=e.valueAsNumber; e.value=String(+e.min-1);const low=e.valueAsNumber; e.value=old;return [low,Number(e.min),high,Number(e.max),e.validity.valid]}""")
            assert result[0]==result[1] and result[2]==result[3] and result[4],result
        else:raise AssertionError(kind)
        count+=1
    return count

def export_exists(page,button):
    with page.expect_download() as event: button.click()
    f=Path(event.value.path()).read_text(encoding="utf8")
    assert len(f.splitlines())>6 and ".csv" in event.value.suggested_filename

def check_classic(page,base,url):
    page.goto(base+"/labs/"+url)
    anchor=urlsplit(url).fragment
    host=page.locator("#"+anchor)
    host.evaluate("e=>{e.open=true;for(const d of e.querySelectorAll('details'))d.open=true}")
    host.locator(".modes29 button").nth(1).click()
    methods=host.locator(".lab-method");assert methods.count()==1 and "Assumptions" in methods.inner_text()
    assert methods.locator("li").count() and methods.locator('a[download]').count()==1
    skip=host.locator(".skip-pick")
    if skip.count() and skip.is_visible(): skip.click()
    basic=anchor=="experiment"
    fields=".lab-inputs input,.lab-inputs select" if basic else ".sys-params input"
    plot=".lab-chart svg" if basic else ".sys-svg svg"
    reset=host.locator(".lab-reset" if basic else ".sys-reset")
    presets=host.locator(".lab-scenario" if basic else "button[data-set]")
    def ready():
        if basic:page.wait_for_function("()=>document.querySelector('#experiment .lab-live').getAttribute('aria-busy')==='false'")
        host.locator(plot).first.wait_for(state="attached")
    reset.click();ready()
    reference=inputs(host,fields); count=validate_native_ranges(host,fields)
    for graph in host.locator(plot).all():
        assert graph.locator("path,line,rect,circle,polyline").count()>=2
        assert graph.locator("text,title,desc").count()>=1 or graph.get_attribute("aria-label")
    changed=False
    for preset in presets.all():
        preset.click();ready()
        if inputs(host,fields)!=reference:
            changed=True;break
    assert changed,(url,reference)
    export_exists(page,host.locator(".case-export"))
    reset.click();ready();assert inputs(host,fields)==reference,(url,reference)
    return count

def check_new(page,base,url):
    page.goto(base+"/labs/"+url)
    ready=lambda:page.wait_for_function("()=>document.getElementById('status').textContent==='Calculation complete.'",timeout=15000)
    assert page.locator("#result").is_hidden()
    page.locator("#skip").click()
    ready();baseline=inputs(page,"#fields input")
    assert page.locator("#plot svg path").first.get_attribute("d") and page.locator("#plot svg").get_attribute("aria-label")
    page.locator('#model summary').click()
    assert page.locator("#back a").count()>=3 and page.locator("#limit").inner_text() and page.locator("#equation").inner_text()
    checked=0
    if "impedance-scan" in url:
        assert page.locator("#fields input[type=radio]").evaluate_all("els=>els.map(el=>el.value)")==["0","1"]
    for c in page.locator("#fields input[type=number]").all():
        old=c.input_value()
        for v in [float(c.get_attribute("min"))-1,float(c.get_attribute("max"))+1]:
            c.fill(str(v))
            assert not page.locator("#export").is_enabled() and "range" in page.locator("#status").inner_text()
        c.fill(old);checked+=1
    ready()
    for button in page.locator("#presets button").all()[1:]:
        button.click();ready();assert inputs(page,"#fields input")!=baseline
    export_exists(page,page.locator("#export"))
    page.locator("#editor summary").click()
    source=page.locator("#code").input_value()
    page.locator("#code").fill("def solve(case):\n    return {}")
    page.locator("#run").click()
    page.wait_for_function("()=>document.getElementById('status').textContent.includes('Return metrics')")
    assert not page.locator("#export").is_enabled()
    page.get_by_role("button",name="Reset",exact=True).click();ready()
    assert inputs(page,"#fields input")==baseline and page.locator("#code").input_value()==source
    return checked

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*_):pass

def run(site):
    capstone(site)
    hub=BeautifulSoup((site/"labs/index.html").read_text(encoding="utf8"),"html.parser")
    cards=hub.select(".catalog li"); assert len(cards)==40
    external=os.getenv("LAB_PREVIEW_URL")
    if external: assert urlsplit(external).hostname=="127.0.0.1"
    with contextlib.nullcontext() if external else ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=site)) as srv:
        if srv:
            th=threading.Thread(target=srv.serve_forever,daemon=True);th.start()
        try:
            with sync_playwright() as pw:
                browser=pw.chromium.launch(channel="chrome",headless=True);page=browser.new_page()
                base=external or "http://127.0.0.1:"+str(srv.server_port)
                page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(base+"/") else r.abort())
                collected=[];page.on("pageerror",lambda e:collected.append(str(e)))
                nclassic=nnew=classicfields=newfields=0
                for card in cards:
                    url=card.a["href"];print(url,flush=True)
                    src=site/"labs"/card.select_one("a[download]")["href"]
                    assert "def solve(" in src.read_text(encoding="utf8") and card.select_one('small a')
                    if "bench.html" in url:
                        newfields+=check_new(page,base,url);nnew+=1
                    else:
                        classicfields+=check_classic(page,base,url);nclassic+=1
                browser.close();assert not collected,collected
            print(f"{nclassic} embedded labs ({classicfields} bounded or enumerated inputs); {nnew} standalone labs ({newfields} inputs tested above and below bounds); all plots, presets, downloads and resets passed.")
        finally:
            if srv:srv.shutdown()

if __name__=="__main__":
    run(Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parent.parent)

