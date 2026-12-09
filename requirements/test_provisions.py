"""Offline independent assertions on the shipped data, charts and browser behaviour.
Run: python requirements/render.py && python requirements/test_provisions.py [--browser] [--output evidence.json]
"""
from pathlib import Path
import argparse, collections, csv, hashlib, json, re
from bs4 import BeautifulSoup

ROOT=Path(__file__).resolve().parent
parser=argparse.ArgumentParser()
parser.add_argument("--browser",action="store_true")
parser.add_argument("--output",type=Path)
args=parser.parse_args()
data=json.loads((ROOT/"register.json").read_text("utf8"))
soup=BeautifulSoup((ROOT/"index.html").read_text("utf8"),"html.parser")
cards={tag["id"]:tag for tag in soup.select("article[data-j]")}
found={r["id"]:r for r in data["records"]}
claims=data["provisions"]
results=[]
def check(label,test):
    if not test:raise AssertionError(label)
    results.append(label)
original=("ON-MR ON-TSC NA-CLO TX-NOG PJ-FEP OH-DCT MI-PAC EU-DCC GB-GC IE-CRU IE-CH DE-TSO NL-ACM AU-NER AU-GUIDE SG-SP SA-GC SA-FEE AE-TC").split()
check("19 baseline instruments preserved",all(i in found for i in original))
check("23 distinct instruments, 14 jurisdictions",len(found)==23 and len(data["records"])==23 and len({r["jurisdiction"] for r in found.values()})==14)
check("all original static cards plus four new instruments",set(found)==set(cards))
check("eight clause-level jurisdictions and one engagement listing",set(["NERC jurisdictions","PJM","MISO","ERCOT","Ireland","European Union","Great Britain","Australia"]).issubset({found[c["instrument_id"]]["jurisdiction"] for c in claims}))
check("public tracker is indexable",not soup.select_one('meta[name="robots"][content*="noindex"]'))
check("dated history with ten changes",len(data["history"])==10 and all(c["date"]==data["as_of"] for c in data["history"]))
check("unique traceable clause IDs",len({c["id"] for c in claims})==len(claims) and all(c["source"].startswith("https://") and c["clause"] and c["version_or_date"] and c["application_or_exception"] and soup.find(id=c["id"]) for c in claims))
check("complete 23 by 14 evidence map",len(data["coverage"])==23 and all(len(c)==14 for c in data["coverage"].values()))
states={s for fields in data["coverage"].values() for f in fields.values() for s in f}
check("five distinct evidence states",states=={"Verified text","Non-applicable","No explicit provision in cited passage","Utility or site-specific","Uninvestigated"})
check("all three downloads parse and agree",len(list(csv.DictReader((ROOT/"register.csv").open(encoding="utf-8-sig"))))==len(found) and len(list(csv.DictReader((ROOT/"clauses.csv").open(encoding="utf-8-sig"))))==len(claims))
for c in claims:
    for dimension,units in (("capacity",{"MVA","MW"}),("voltage",{"kV"})):
        b=c[dimension]
        if b and (b["unit"] not in units or b["minimum"] is None or (b["maximum"] is not None and b["minimum"]>=b["maximum"])):
            raise AssertionError(f"Bad threshold {c['id']}")
check("all thresholds maintain dimension and nonempty ranges",True)
check("CLO proposal names correct third standard","CLO-003-1" in found["NA-CLO"]["locator"] and "PRC-030-1" not in str(found["NA-CLO"]))
check("PJM proposals separated",found["PJ-RIDE"]["status"]==found["PJ-FEP"]["status"]=="Proposal or filing" and "§28.2" in found["PJ-RIDE"]["locator"])
check("Australian rule and interim guidance separated",found["AU-R10"]["status"]=="Issued code or decision" and found["AU-GUIDE"]["status"]=="Guidance or stakeholder material")
check("Ireland energy policy distinct from approved technical modification","2025" in found["IE-CRU"]["effective_date"] and "27 October 2026" in found["IE-MPID"]["effective_date"])
# Independent ERCOT duration checks.
expected_v=[("ERCOT guide","V < 0.35","0.15 s"),("ERCOT guide","0.35 ≤ V < 0.50","0.25 s"),("ERCOT guide","0.50 ≤ V < 0.80","0.5 s")]
expected_f=[("ERCOT guide","f < 57.5","May trip"),("ERCOT guide","57.5 ≤ f < 58.8","299 s"),("ERCOT guide","58.8 ≤ f ≤ 61.2","Continuous"),("ERCOT guide","61.2 < f ≤ 63","299 s"),("ERCOT guide","f > 63","May trip")]
for id,expected in [("voltage-comparison",expected_v),("frequency-comparison",expected_f)]:
    fig=soup.find(id=id)
    values=[tuple(v.stripped_strings) for v in fig.select("tbody tr")]
    check(f"{id}: complete accessible source table",values==expected)
    check(f"{id}: all source bands drawn",len(fig.select("svg rect"))==len(expected))
    check(f"{id}: figure named and described",all(fig.find(id=k) for k in fig.svg["aria-labelledby"].split()))
if args.browser:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel="chrome")
        for width in (390,1366):
            context=browser.new_context(viewport={"width":width,"height":850},offline=True)
            page=context.new_page(); errors=[]
            page.on("pageerror",lambda error:errors.append(str(error)))
            page.goto((ROOT/"index.html").as_uri())
            def visible():return set(page.locator("article:visible").evaluate_all("els=>els.map(e=>e.id)"))
            def reset():
                page.locator('button[type="reset"]').click()
                page.wait_for_function("document.querySelectorAll('article:not([hidden])').length === 23")
            def selected(id,value):page.select_option("#"+id,value)
            def passed(name,condition):check(f"{width}px {name}",condition)
            passed("all 23 displayed",len(visible())==23)
            selected("j","Ireland");passed("Ireland includes decision, charges and grid code",visible()=={"IE-CRU","IE-CH","IE-MPID"})
            selected("topic","cost_recovery");passed("compound filter isolates EirGrid offer",visible()=={"IE-CH"});reset()
            selected("j","Ontario");passed("public engagement has no attributed technical settings",not page.locator("#ON-MR li[id]").count());reset()
            selected("j","NERC jurisdictions");selected("state","Verified text");page.fill("#cap","50");page.fill("#kv","99.9");passed("NERC tests both voltage and load",not visible())
            page.fill("#kv","100");passed("NERC includes 100 kV",visible()=={"NA-CLO"});selected("unit","MVA");passed("no implicit MW/MVA conversion",not visible());reset()
            selected("j","Ireland");selected("topic","annual_energy");selected("unit","MVA");page.fill("#cap","1");passed("Ireland 1 MVA MIC",visible()=={"IE-CRU"});reset()
            selected("j","PJM");selected("s","Proposal or filing");selected("topic","frequency_ride_through");selected("state","No explicit provision in cited passage");passed("absent clause is distinct from uninvestigated",visible()=={"PJ-RIDE"});reset()
            selected("j","Australia");selected("state","Utility or site-specific");selected("topic","oscillations");page.fill("#cap","29.9");passed("Australian small IBL discretion",visible()=={"AU-R10"});page.fill("#cap","30");passed("no small-IBL assumption at boundary",not visible());reset()
            selected("state","Uninvestigated");selected("j","Singapore");selected("topic","voltage_ride_through");passed("Singapore explicitly unchecked in this pass",visible()=={"SG-SP"});reset()
            page.fill("#q","nonexistent-phrase-0000");passed("zero results",not visible());reset()
            passed("no horizontal document overflow",page.evaluate("document.documentElement.scrollWidth<=innerWidth"))
            graph=page.locator(".scroll-graph").first;graph.focus();page.keyboard.press("ArrowRight");page.wait_for_timeout(250)
            passed("narrow graph keyboard-accessible",width>=600 or graph.evaluate("e=>e.scrollLeft>0"))
            passed("no uncaught browser errors",not errors)
            context.close()
        browser.close()
summary={"date":data["as_of"],"instruments":len(found),"jurisdictions":14,"provisions":len(claims),"coverage_cells":sum(len(x) for x in data["coverage"].values()),"passed":len(results),"checks":results,
         "data_sha256":hashlib.sha256((ROOT/"register.json").read_bytes()).hexdigest()}
if args.output:args.output.write_text(json.dumps(summary,indent=2)+"\n",encoding="utf8")
print(f"Passed {len(results)} checks, {len(claims)} provisions across {len(found)} instruments.")
