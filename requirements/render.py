"""Build the reader's offline instrument list, clause ledger and dated comparisons."""
from collections import defaultdict
from pathlib import Path
import csv
from html import escape
import json
from build import ROOT, rows, add, draft, code, fields, unknown
from provisions import DATE, STATES, UNKNOWN, register, provisions
from envelopes import render as plots

records=register(rows,add,draft,code)
claims=provisions(records)
grouped=defaultdict(list)
for c in claims:grouped[c["instrument_id"]].append(c)
labels={"modelling":"Modelling","power_quality":"Power quality","cost_recovery":"Cost recovery","voltage_ride_through":"Voltage ride-through / operating range","frequency_ride_through":"Frequency ride-through / operating range"}
def label(k):return labels.get(k,k.replace("_"," ").capitalize())
def opts(entries):return ''.join(f'<option value="{escape(key)}">{escape(value)}</option>' for key,value in entries)
def jo(value):return json.dumps(value,ensure_ascii=False,separators=(",",":"))
def write_csv(path,entries):
    with path.open("w",encoding="utf-8-sig",newline="") as fh:
        writer=csv.DictWriter(fh,fieldnames=list(entries[0].keys()))
        writer.writeheader()
        for rec in entries:
            writer.writerow({k:jo(v) if isinstance(v,(dict,list)) else v for k,v in rec.items()})
def format_bound(bound):
    if not bound:return ""
    parts=[]
    if bound["minimum"] is not None:parts.append(("≥" if bound["lower_inclusive"] else ">")+str(bound["minimum"]))
    if bound["maximum"] is not None:parts.append(("<" if not bound["upper_inclusive"] else "≤")+str(bound["maximum"]))
    return " and ".join(parts)+" "+bound["unit"]
changes=[
        ("ON-MR","Linked the public stakeholder engagement."),
        ("NA-CLO","Corrected the third proposed standard to CLO-003-1; separated study scope, data and phased monitoring dates."),
        ("TX-NOG","Linked the December guide and protocols and compared actual voltage and frequency durations, exceptions and energy recovery."),
        ("PJ-FEP","Replaced a soft-404 source with the actual tariff filing. Separated the fast-energization study from the ER27-522 operational proposal."),
        ("MI-LLPR","Kept the February consultation and added the November proposed planning and cost-recovery tariff, with its requested date."),
        ("GB-GC","Added the 2018 implementation decision and current ECC user-class and frequency locators."),
        ("EU-DCC","Separated the European operating-voltage range from sub-second fault ride-through; recorded the synchronous area and voltage base."),
        ("IE-CRU","Added the de-minimis, autoproducer, dispatchable-capacity and renewable-energy scopes; retained MVA as stated."),
        ("IE-MPID","Added the Irish transmission fault ride-through and recovery modification and its compliance pathway for existing facilities."),
        ("AU-R10","Added the commenced November rule, access thresholds and transition, distinct from the interim guidance consultation."),
]
cards=[]
for row in rows:
    rid=row["id"]
    audited=grouped[rid]
    known=set(c["topic"] for c in audited)
    scoped=[]
    for c in audited:
        bounds=" · ".join(filter(None,[", ".join(c["connection"]),format_bound(c["capacity"]),format_bound(c["voltage"])]))
        scoped.append(f'<li id="{c["id"]}"><p><strong>{escape(label(c["topic"]))}</strong> · {escape(c["state"])}</p><p>{escape(c["interpretation"])}</p><p><b>Scope and exceptions.</b> {escape(c["application_or_exception"])}</p><p><a href="{escape(c["source"])}">{escape(c["clause"])}</a>{(" · "+escape(bounds)) if bounds else ""}</p></li>')
    legacy="".join(f"<dt>{escape(label(k))}</dt><dd>{escape(row[k])}</dd>" for k in fields if row[k]!=unknown)
    if not legacy:legacy="<dt>Coverage</dt><dd>Consult the primary source.</dd>"
    unexamined=[k for k in fields if k not in known]
    # Every one of the original records remains available as static content, including non-priority regions.
    dims=jo([dict(topic=c["topic"],state=c["state"],connection=c["connection"],capacity=c["capacity"],voltage=c["voltage"]) for c in audited])
    related=" · ".join(f'<a href="{escape(link["url"])}">{escape(link["title"])}</a>' for link in row["supporting_sources"])
    cards.append(f'''<article id="{rid}" data-j="{escape(row["jurisdiction"])}" data-s="{escape(row["status"])}" data-c="{escape(dims)}" data-u="{escape(" ".join(unexamined))}"><header><p>{escape(row["jurisdiction"])} · {escape(row["status"])}</p><h2>{escape(row["instrument"])}</h2><p>{escape(row["authority"])}</p></header><p>{escape(row["applicability"])} {escape(row["voltage_capacity_thresholds"])}</p><p><b>Instrument date and applicability.</b> {escape(row["effective_date"])}</p>
    {('<ul class="clauses">'+''.join(scoped)+'</ul>') if scoped else ''}
    <details><summary>Instrument overview and topics outside the clause audit</summary><dl>{legacy}</dl><p><b>Uninvestigated in this clause audit:</b> {escape(", ".join(label(k) for k in unexamined))}. An uninvestigated field supplies no conclusion about a jurisdiction.</p></details>
    <p><a href="{escape(row["primary_source"])}">Instrument source</a> · {escape(row["locator"])}</p>{('<p>'+related+'</p>') if related else ''}</article>''')
jur=sorted({r["jurisdiction"] for r in rows})
sopt=opts((x,x) for x in sorted({r["status"] for r in rows}))
body=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="canonical" href="https://mshams8.github.io/data-center-grid-integration/requirements/"><title>Global data center grid requirements tracker | Data Center Grid Integration</title><meta name="description" content="Filter instruments and checked provisions by jurisdiction, technical issue, connection level, capacity and evidence."><link rel="stylesheet" href="register.css"></head><body><a class="skip" href="#main">Skip to instruments</a><nav><a href="../index.html">Book</a> · <a href="../course/index.html">Course</a> · <a href="../appendix-d.html">Jurisdiction guide</a></nav><main id="main"><header><p>Public sources · checked 9 December 2026</p><h1>Global data center grid requirements</h1><p>Find the instrument for your facility, then read the clause and its exceptions. Start with the <a href="#plots">60 Hz ride-through charts</a>, <a href="#filters-area">filter the register</a> or <a href="#history">see the changes</a>.</p>
    <p>Download the <a href="register.csv" download>instrument CSV</a>, <a href="clauses.csv" download>clause CSV</a> or <a href="register.json" download>complete JSON</a>.</p></header>
    {plots(records["ON-MR"]["primary_source"])}
    <section id="filters-area"><h2>Find a provision</h2><p>Evidence and legal status answer different questions. Verified text can describe a proposal. “No explicit provision” applies only to the cited passage. A site-specific term calls for the agreement or network determination. Each instrument retains its earlier topic overview.</p>
    <form hidden id="filters"><label>Search instruments<input id="q" type="search"></label><label>Jurisdiction<select id="j"><option value="">All jurisdictions</option>{opts((x,x) for x in jur)}</select></label><label>Regulatory status<select id="s"><option value="">All statuses</option>{sopt}</select></label><label>Technical requirement<select id="topic"><option value="">All topics</option>{opts((k,label(k)) for k in fields)}</select></label><label>Evidence state<select id="state"><option value="">All evidence</option>{opts((s,s) for s in STATES)}</select></label>
    <label>Connection level<select id="connection"><option value="">All connections</option>{opts((x,x) for x in ("Transmission","Distribution"))}</select></label>
    <label>Source-stated connection voltage (kV)<input type="number" id="kv" min="0" step="any" inputmode="decimal" aria-describedby="rating-help"></label><label>Facility capacity<input type="number" id="cap" min="0" step="any" inputmode="decimal" aria-describedby="rating-help"></label><label>Capacity unit<select id="unit"><option>MW</option><option>MVA</option></select></label>
    <button type="reset">Clear filters</button></form><p id="rating-help">A numerical filter returns clauses with a documented bound in that unit. It omits clauses with no verified numerical threshold; an empty result is inconclusive. Use the facility metric specified by the clause (connected load, aggregate peak, nameplate or MIC). No MW-to-MVA conversion is assumed.</p><p id="count" role="status">{len(rows)} instruments across {len(jur)} jurisdictions.</p></section>
    {''.join(cards)}<section id="nerc-disturbance"><h2>Large load disturbance performance</h2><p>The December 2026 NERC white paper is technical guidance. It does not establish enforceable thresholds or change the status of the CLO proposals. Its conceptual voltage regions have no numerical boundaries. The authors suggest considering IEEE 2800 and PRC-029-2 as starting points for frequency and rate-of-change withstand. Separately, coordinate high-frequency load and generator settings.</p><p>Include existing sites in the assessment. Verify models using synchronized measurements. Evaluate any proposed cooling allowance at individual and aggregate scales. The authors also suggest broader event analysis for large loads.</p><p><small>NERC Large Loads Working Group, <cite>Large Load Disturbance Performance</cite> (December 2026) · <a href="https://www.nerc.com/globalassets/our-work/white-papers/white-paper-large-load-disturbance-performance.pdf#page=44">PDF 44</a> · <a href="https://www.nerc.com/globalassets/our-work/white-papers/white-paper-large-load-disturbance-performance.pdf#page=53">PDF 53</a> · <a href="https://www.nerc.com/globalassets/our-work/white-papers/white-paper-large-load-disturbance-performance.pdf#page=54">PDF 54</a> · <a href="https://www.nerc.com/globalassets/our-work/white-papers/white-paper-large-load-disturbance-performance.pdf#page=56">PDF 56</a> · <a href="https://www.nerc.com/globalassets/our-work/white-papers/white-paper-large-load-disturbance-performance.pdf#page=59">PDF 59</a>. Technical recommendations, not binding requirements.</small></p></section><section id="history"><h2>Register change history</h2><p>9 December 2026. The first release recorded 19 instruments in 14 jurisdictions. This edition retains all 19 and adds four instruments in the same jurisdictions.</p><ul>{''.join('<li><a href="#'+key+'">'+escape(records[key]["jurisdiction"])+'</a> — '+escape(txt)+'</li>' for key,txt in changes)}</ul></section></main><script src="register.js"></script></body></html>'''
(ROOT/"index.html").write_text(body,encoding="utf8")
coverage={rid:{k:sorted({c["state"] for c in grouped[rid] if c["topic"]==k}) or [UNKNOWN] for k in fields} for rid in records}
package=dict(as_of=DATE,records=rows,provisions=claims,coverage=coverage,history=[dict(date=DATE,id=k,change=t) for k,t in changes])
(ROOT/"register.json").write_text(json.dumps(package,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
write_csv(ROOT/"register.csv",rows)
write_csv(ROOT/"clauses.csv",claims)
print(f"{len(records)} instruments, {len(jur)} jurisdictions, {len(claims)} source-located provisions")
