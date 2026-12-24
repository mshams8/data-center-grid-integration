"""Run from this repository: python labs/verify.py. Needs playwright, Chrome and bs4."""
import os
import contextlib
import csv
import io
import json
import math
import runpy
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, unquote
from zipfile import ZipFile

def check_copy(archive, path, name):
    data, expected = archive.read(name), path.read_bytes()
    if path.suffix in {".txt",".csv",".md",".svg",".json",".py",".html"}:
        data, expected = (x.replace(b"\r\n", b"\n") for x in (data,expected))
    assert data == expected, name

from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
from build import LABS, EXISTING, ROOT

def close(a,b):
    if a is None or b is None:
        assert a is None and b is None,(a,b)
    else:
        assert math.isclose(a,b,abs_tol=1e-7,rel_tol=1e-7),(a,b)

def download_rows(page, control):
    with page.expect_download() as event:
        control.click(timeout=10000)
    with Path(event.value.path()).open(encoding="utf8",newline="") as f:
        return list(csv.reader(f))

class Silent(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def classic(page, base, zipfile):
    checked=0
    for _,_,lesson,anchor in EXISTING:
        page.goto(base+"/course/"+lesson+".html#"+anchor)
        host=page.locator("#"+anchor)
        host.evaluate("el=>{el.open=true; for(const d of el.querySelectorAll('details'))d.open=true}")
        # A prediction prompt can cover the baseline controls.
        skip=host.locator(".skip-pick")
        if skip.count() and skip.is_visible(): skip.click()
        if anchor!="experiment":
            host.locator(".modes29 button").nth(1).click()
        assert host.locator(".modes29 button").nth(1).get_attribute("aria-pressed")=="true"
        if anchor=="experiment":
            model=host.get_attribute("data-model"); names=[n for n in zipfile.namelist() if n[:2].isdigit() and n.partition("-")[2]==model+".py"]
            fields=host.locator(".lab-inputs input,.lab-inputs select");variant=host.locator(".lab-scenario")
            reset=host.locator(".lab-reset")
        else:
            names=[n for n in zipfile.namelist() if n.endswith("-"+anchor+".py")]
            fields=host.locator(".sys-params input");variant=host.locator("button[data-set]").last
            reset=host.locator(".sys-reset")
        assert len(names)==1,(lesson,anchor,names)
        code=zipfile.read(names[0]).decode("utf8"); env={"__name__":"regression"}
        with contextlib.redirect_stdout(io.StringIO()): exec(code,env)
        for scenario in range(2):
            if scenario: variant.click()
            if anchor=="experiment":
                page.wait_for_function("()=>document.querySelector('#experiment .lab-live').getAttribute('aria-busy')==='false'")
            rows=download_rows(page,host.locator(".case-export"))
            row=rows.index(["Reference model output","Value"])
            params={k:json.loads(v) for k,v in rows[2:row-1]}
            actual={k:float(v) if v else None for k,v in rows[row+1:]}
            expect=env["solve"](params)
            if anchor=="experiment" and model=="deferral":
                for metric in ("total_PV_million","saving_million","max_fee_million"):
                    assert (actual[metric] is None)==(actual["gap_MW"]>0)
            assert set(expect)==set(actual),(anchor,expect,actual)
            for k in expect:close(expect[k],actual[k])
            checked+=1
        reset.click()
        if anchor=="experiment" and model=="converter":
            host.locator('select[name="priority"]').select_option("1")
            host.locator('select[name="priority"]').dispatch_event("input")
            page.wait_for_function("()=>document.querySelector('#experiment .lab-live').getAttribute('aria-busy')==='false'")
            rows=download_rows(page,host.locator(".case-export"));row=rows.index(["Reference model output","Value"])
            outputs=dict(rows[row+1:]);close(float(outputs["active_MW"]),30);close(float(outputs["reactive_MVAr"]),40)
            reset.click()
    return checked

def workbenches(page,base):
    checked=0
    for name,c in LABS.items():
        calc=runpy.run_path(str(ROOT/"labs/python"/(name+".py")))["solve"]
        page.goto(base+"/labs/bench.html?lab="+name)
        assert page.locator("#result").is_hidden()
        page.locator("#choices label").first.click()
        page.locator("#calculate").click()
        page.wait_for_function("document.querySelector('#status').textContent==='Calculation complete.'")
        assert page.locator("#verdict").inner_text() and "Edited Python" not in page.locator("#read").inner_text()
        outcomes=[]
        for choice in page.locator("#answers button").all():
            choice.click()
            outcomes.append(page.locator("#feedback").inner_text().startswith("Correct."))
        assert sorted(outcomes)==[False,True]
        page.locator("#more").click()
        for index in range(3):
            if index: page.get_by_role("button",name=c["compare"][(index-1)*2],exact=True).click()
            page.wait_for_function("()=>document.querySelector('#status').textContent==='Calculation complete.'",timeout=16000)
            rows=download_rows(page,page.locator("#export"))
            before=rows.index(["Result","Value"]);params={k:float(v) for k,v in rows[2:before-1]}
            expect=calc(params); series=rows.index([c["unit"][0],"Averaged EMT (MW)","PERC1-like (MW)","PERC2-like (MW)"] if name=="model-holdout" else list(c["unit"])+c.get("columns",[]))
            actual={k:(float(v) if v else None) for k,v in rows[before+1:series-1]}
            for k,v in expect["metrics"].items():close(v,actual[k])
            curve=rows[series+1:];assert len(curve)==len(expect["series"])
            for idx,((x,y),(xx,yy,*extra)) in enumerate(zip(expect["series"],curve)):
                if name=="model-holdout" or "columns" in c:
                    assert len(extra)==2
                    for k in range(2):close(expect["other"][k][idx][1],float(extra[k]))
                close(x,float(xx));close(y,None if yy=="" else float(yy))
            assert page.locator("#plot svg").count()==1
            checked+=1
        page.get_by_role("button",name="Reset",exact=True).click()
        page.wait_for_function("()=>document.querySelector('#status').textContent==='Calculation complete.'")
        first=page.locator("#fields input").first
        first.fill(str(float(first.get_attribute("max"))+1))
        assert page.locator("#metrics b").count() and first.get_attribute("aria-invalid")=="true"
        assert "range" in page.locator("#status").inner_text() and not page.locator("#export").is_enabled()
        page.get_by_role("button",name="Reset",exact=True).click()
    return checked

def content(page,base):
    htmls=[p for p in (ROOT/"course").glob("*.html") if 'id="engineering-task"' in p.read_text(encoding="utf8")]
    assert len(htmls)==13
    for p in htmls:
        d=BeautifulSoup(p.read_text(encoding="utf8"),"html.parser")
        assert d.select_one("h1") and len(d.select("form.quiz"))==2 and d.select_one("#worked")
        assert d.select_one("#engineering-task details") and d.select_one("#engineering-task a[download]")
        page.goto(base+"/course/"+p.name)
        assert page.locator("#engineering-task").count()==1
        for quiz in page.locator("form.quiz").all():
            correct=quiz.get_attribute("data-correct")
            for target, outcome in [(str((int(correct)+1)%3),"false"),(correct,"true")]:
                quiz.locator('input[value="'+target+'"]').check()
                quiz.locator("button.check").click()
                assert quiz.locator(".feedback").get_attribute("data-ok")==outcome
                assert len(quiz.locator(".feedback").inner_text())>15
    for route,steps in [("foundations",6),("reliability",9),("affordability",7)]:
        page.goto(base+"/course/index.html#paths")
        page.locator('#paths a[href$="path='+route+'"]').click()
        for step in range(1,steps+1):
            page.wait_for_load_state("domcontentloaded")
            page.locator("#route-info").filter(has_text=f"Step {step} of {steps}").wait_for(state="attached",timeout=8000)
            assert f"Step {step} of {steps}" in page.locator("#route-info").inner_text(), (route,step,page.url)
            link=page.locator("#next")
            next_url=link.evaluate("a=>a.href")
            link.click()
            page.wait_for_url(next_url,wait_until="domcontentloaded",timeout=10000)
    for p in [ROOT/"labs/index.html",ROOT/"course/capstone-300.html",ROOT/"course/capstone-data/solution.html"]+htmls:
        d=BeautifulSoup(p.read_text(encoding="utf8"),"html.parser")
        root=d.select_one("#engineering-task") or d
        for link in root.select("a[href]"):
            parts=urlsplit(link["href"])
            if parts.scheme or parts.netloc: continue
            target=(p.parent/unquote(parts.path)).resolve() if parts.path else p
            if target.is_dir():target=target/"index.html"
            assert target.is_file(),(p.name,link["href"])
            if parts.fragment and target.suffix==".html":
                if target.name=="bench.html" and parts.fragment=="equation":
                    page.goto(base+"/labs/"+link["href"])
                    assert page.locator("#equation").count()==1
                else:
                    assert BeautifulSoup(target.read_text(encoding="utf8"),"html.parser").find(id=parts.fragment),(p,link["href"])
    for route in ["/labs/","/course/capstone-300.html","/course/index.html#competency-levels","/labs/bench.html?lab=weak-grid"]:
        page.goto(base+route)
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"),(route,page.viewport_size)
    print("13 lessons; 26 quizzes with wrong/right diagnostics; three complete pathways; capstone, links and mobile layout verified")

def reader_paths(page,base):
    """Check the surfaces that share the lab registry and the course bookmark."""
    page.goto(base+"/search.html#q=Lab+2")
    for query in ["2","LAB 02","Lab #2","experiment 2"]:
        page.fill("#query",query)
        assert sorted(page.locator("#results li").evaluate_all("list=>list.map(el=>el.dataset.type)"))==["guide","lab","question"],query
    for phrase,part in [("Chapter 12","chapter-12.html"),("Lesson 3","ride-through-and-return.html"),("300 MW capstone","capstone-300.html")]:
        page.fill("#query",phrase)
        assert page.locator("#results li").count()==1,phrase
        assert part in page.locator("#results li a").first.get_attribute("href")
    page.fill("#query","N+1")
    assert 0<page.locator("#results li").count()<20
    page.fill("#query","300 MW")
    assert "300 ms" not in page.locator("#results").inner_text()
    page.fill("#query","voltage dip")
    for category in ["book","course","question","guide","lab"]:
        page.locator(f'button[data-scope="{category}"]').click()
        assert page.locator(f'#results li[data-type="{category}"]').count(),category
    page.goto(base+"/course/workload-and-demand.html?path=full")
    read_state="()=>JSON.parse(localStorage.getItem('dcgi:course:'+new URL('./',location.href).pathname))"
    original=page.evaluate(read_state)
    assert original["recent"]["file"]=="workload-and-demand.html"
    for slug in ["campus-power-paths.html#experiment","ride-through-and-return.html#dip-counter","ride-through-and-return.html#experiment"]:
        page.goto(base+"/course/"+slug)
        page.wait_for_selector("#"+slug.split("#")[1]+" #preview-route",state="attached",timeout=4000)
        assert page.evaluate(read_state)==original,slug
    for lesson in (ROOT/"course").glob("*.html"):
        doc=BeautifulSoup(lesson.read_text("utf8"),"html.parser")
        for model in doc.select("details[id^='method-']"):
            panel=model.find_parent("details")
            if not panel or not panel.get("id"):continue
            page.goto(base+"/course/"+lesson.name+"#"+model["id"])
            page.wait_for_selector("#"+panel["id"]+" #preview-route",state="attached",timeout=4000)
            assert page.evaluate(read_state)==original,model["id"]
    page.evaluate("localStorage.removeItem('dcgi:course:'+new URL('./',location.href).pathname)")
    page.goto(base+"/course/workload-and-demand.html?path=foundations")
    page.locator(".toggle-read").first.click()
    page.goto(base+"/course/")
    assert page.locator("#unfinished").get_attribute("href").endswith("campus-power-paths.html?path=foundations")
    page.locator("#unfinished").click()
    page.wait_for_url("**/campus-power-paths.html?path=foundations",wait_until="domcontentloaded")
    page.locator("#route-info").filter(has_text="Step 2 of 6").wait_for(state="attached",timeout=10000)
    assert "Step 2 of 6" in page.locator("#route-info").inner_text()
    assert page.locator(".ms-search").get_attribute("href").endswith("search.html?path=foundations")
    print("Technical search, model previews and path-specific continuation verified",flush=True)

def main():
    data=ROOT/"course/capstone-data"
    path=ROOT/"labs/python"
    fringe=runpy.run_path(str(path/"frequency-response.py"))["solve"](
        dict(H_s=4,system_MVA=30000,damping_MW_Hz=0,load_loss_MW=200,response_delay_s=0,response_MW=200))
    close(fringe["metrics"]["Initial RoCoF (Hz/s)"],0)
    for _, hz in fringe["series"]: close(hz,60)
    spectrum=runpy.run_path(str(path/"sampled-spectrum.py"))["solve"]
    edge=spectrum(dict(report_rate_Hz=30,window_s=1,forcing_Hz=15,amplitude_MW=12))
    close(edge["metrics"]["Apparent peak amplitude (MW)"],12)
    edge=runpy.run_path(str(path/"weak-grid.py"))["solve"](dict(strength_ratio=1,load_P_pu=2,load_Q_pu=.6,injection_Q_pu=0))
    assert edge["metrics"]["Voltage at selected load (pu)"] is None
    close(2*(55*110+25*180),21100); close(2*(51.5*110+28.5*70),15320)
    got=runpy.run_path(str(data/"reference-calculation.py"))["calculate"]()
    for k,v in {"peak_MW":300,"intact_margin_MW":60,"hours_at_peak":2,"N_minus_one_limit_MW":220,"sag_PCC_MW":180,"UPS_energy_MWh":.205,"DFT_peak_MW":12,"DFT_frequency_Hz":2,"available_AC_MWh":57,"shortfall_with_workload_MWh":23,"required_workload_shift_MW":51.5,"expected_saving_MUSD":6.8680857352}.items():close(got[k],v)
    with ZipFile(data/"student-pack.zip") as z:
        assert not any("solution" in n or "reference-calculation" in n for n in z.namelist())
        for n in z.namelist(): check_copy(z,data/n,n)
    with ZipFile(data/"reference-solution.zip") as z:
        assert any(n.endswith("reference-calculation.py") for n in z.namelist())
    external=os.getenv("LAB_PREVIEW_URL")
    if external:
        assert urlsplit(external).hostname=="127.0.0.1"
    with contextlib.nullcontext() if external else ThreadingHTTPServer(("127.0.0.1",0),partial(Silent,directory=ROOT)) as srv:
        base=external
        if srv:
            thread=threading.Thread(target=srv.serve_forever,daemon=True);thread.start();base="http://127.0.0.1:"+str(srv.server_port)
        try:
            with sync_playwright() as pw, ZipFile(ROOT/"course/assets/Python-experiments.zip") as files:
                assert (ROOT/"course/assets/Python-experiments.zip").read_bytes()==(ROOT/"assets/Python-experiments.zip").read_bytes()
                assert sum(n.endswith(".py") for n in files.namelist())==40
                for name in files.namelist():
                    check_copy(files,path/name,name)
                b=pw.chromium.launch(headless=True)
                page=b.new_page(viewport={"width":1280,"height":850}); errors=[]
                page.route("**/*",lambda route:route.continue_() if route.request.url.startswith(base+"/") else route.abort())
                page.on("pageerror",lambda e:errors.append(str(e)))
                print("Legacy default and alternate numerical CSV comparisons:",classic(page,base,files),flush=True)
                print("New default and alternate browser/standalone full-curve comparisons:",workbenches(page,base),flush=True)
                page.set_viewport_size({"width":375,"height":812});content(page,base)
                reader_paths(page,base)
                b.close();assert not errors,errors
        finally:
            if srv:srv.shutdown()
    print("All tests passed")
if __name__=="__main__":
    main()
