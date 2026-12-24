"""Build crawlable study notes. Run in a trusted checkout with Python 3.11+, beautifulsoup4.
Pass the path to the companion portfolio's dist folder as the only argument.
Only runs the tracked teaching scripts from labs/python."""
import contextlib, csv, io, json, math, re, runpy, sys
from pathlib import Path
from html import escape as e
from urllib.parse import urljoin
from bs4 import BeautifulSoup
from functools import lru_cache
from study_notes import TAKEAWAYS, time_plot

root=Path(__file__).resolve().parents[1]
site=Path(sys.argv[1]).resolve()
origin='https://mshams8.github.io/'
base=origin+'data-center-grid-integration/'
doi='10.5281/zenodo.25589123'
archive='https://doi.org/'+doi
date='2026-12-24'
author='Mohamed Shamseldein'
def read(p):return p.read_text(encoding='utf8')
def save(p,t):
    p.parent.mkdir(parents=True,exist_ok=True)
    if not p.exists() or read(p)!=t:p.write_text(t,encoding='utf8',newline='\n')
def encode(d):return json.dumps(d,ensure_ascii=False,indent=2)+'\n'
@lru_cache(None)
def doc(n):return BeautifulSoup(read(root/n),'html.parser')
def link(u,s,cls=''):return f'<a href="{e(u)}" class="{cls}">{e(s)}</a>'
def links(*args):return '<div class="links">'+''.join(link(*a) for a in args)+'</div>'
def page(path,title,description,tag,body,kind='TechArticle',sources=(),related=()):
    u=base+path+'/'
    citation=f'Shamseldein, M. (2026). {title} Data Center Grid Integration, online supplement. {u}' if title.endswith('?') else f'Shamseldein, M. (2026). {title}. Data Center Grid Integration, online supplement. {u}'
    heading=title+' | Data Center Grid Integration'
    metadata={'@context':'https://schema.org','@type':kind,'@id':u+'#page','url':u,'headline':title,'name':title,'inLanguage':'en','description':description,'author':{'@type':'Person','name':author,'url':origin,'sameAs':'https://orcid.org/0000-0001-9062-2329'},'datePublished':date,'isPartOf':{'@type':'WebSite','url':base,'name':'Data Center Grid Integration'},'citation':list(dict.fromkeys(sources)),'relatedLink':list(related)}
    if kind=='LearningResource':metadata.update(learningResourceType='Worked example',teaches=title)
    listing='listing' if kind=='CollectionPage' else ''
    schema=encode(metadata).replace('<',r'\u003c')
    extra_ld=''
    if path.startswith('questions/') and path!='questions':
        faq={'@context':'https://schema.org','@type':'FAQPage','mainEntity':[{'@type':'Question','name':title,'acceptedAnswer':{'@type':'Answer','text':description}}]}
        crumb={'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Data Center Grid Integration','item':base},{'@type':'ListItem','position':2,'name':'Engineering Questions','item':base+'questions/'},{'@type':'ListItem','position':3,'name':title,'item':u}]}
        extra_ld='<script type="application/ld+json">'+encode(faq).replace('<',r'\u003c')+'</script><script type="application/ld+json">'+encode(crumb).replace('<',r'\u003c')+'</script>'
    html=f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(heading)}</title><link rel="canonical" href="{u}"><meta name="description" content="{e(description)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Data Center Grid Integration">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(description)}"><meta property="og:url" content="{u}">
<meta property="og:image" content="{base}assets/social-card.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Data Center Grid Integration — Book 2.7, Course 2.10, and 40 interactive labs with campus power and cooling cutaway">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{base}assets/social-card.jpg">
<meta name="author" content="{author}"><link rel="stylesheet" href="{base}assets/guide.css">
<script type="application/ld+json">{schema}</script>{extra_ld}
<link rel="stylesheet" href="{base}shared26.css">
<script defer src="{base}shared26.js"></script><script defer src="{base}experiment-lookup.js"></script>
<script defer src="{base}assets/guide.js"></script><script defer src="{base}assets/readership-live.js"></script></head>
<body><a href="#main" class="skip">Skip to content</a>
<header class="guide-nav"><nav aria-label="Engineering reference">{link(base,'Data Center Grid Integration')}{link(base+'questions/','Questions')}{link(base+'experiments/','Lab guides')}{link(base+'labs/','Run labs')}{link('#cite','Cite')}</nav></header>
<main id="main" class="{listing}"><p class="tag">{e(tag)}</p><h1>{e(title)}</h1>
<p class="lead">{e(description)}</p>{body}
<aside id="cite"><h2>Cite this page</h2><p id="citation" class="ref">{e(citation)}</p>
<button id="copy" type="button" hidden>Copy citation</button>
<p class="small">Use the page URL for this online supplement. The {link(archive,'archived Book 2.7 and Course 2.10')} have a shared DOI ({doi}). The archive preserves the original release.</p></aside></main>
<footer><nav aria-label="Related resources">{link(origin,author)}{link(base+'requirements/','Global tracker')}{link(base+'teach/','For educators')}{link(base+'reader-feedback.html','Feedback')}{link(base+'index.html#reader-privacy','Reader privacy')}</nav></footer></body></html>
"""
    feedback_match=re.search(r'course/course-feedback[.]html[?]chapter=l[0-9]+&amp;context=(?:guide|question)-[0-9]+',body)
    if feedback_match:
        html=html.replace(link(base+'reader-feedback.html','Feedback'),link(base+feedback_match[0].replace('&amp;', '&'),'Feedback'))
    save(root/path/'index.html',html.replace('href="'+base,'href="/data-center-grid-integration/').replace('src="'+base,'src="/data-center-grid-integration/').replace('rel="canonical" href="/data-center-grid-integration/','rel="canonical" href="'+base))
    return dict(title=title,url=u,summary=description,sources=sources,related=related)

refs={}
for p in doc('references.html').select('p'):
    mat=re.match(r'^\[(\d+)\]',p.text.strip())
    if mat and p.a:refs[int(mat[1])]=(p.a['href'],p.get_text(' ',strip=True).split(']',1)[1].strip())
qs={}
for line in read(root/'tools/engineering-questions.txt').splitlines():
    if not line or line.startswith('#'):continue
    i,slug,title,answer,check,nums=line.split('|')
    qs[int(i)]=(slug,title,answer,check,[int(x) for x in nums.split()])
assert len(qs)==25
def sources(items):
    return '<h2>Sources and further reading</h2><ul class="sources">'+''.join('<li>'+link(u,t)+'</li>' for u,t in items)+'</ul><p class="small">The sources explain the underlying methods or context. The numerical comparison is a teaching calculation. For a project, confirm the applicable documents and settings.</p>'
def num(v):
    if v is None:return 'No solution'
    if not isinstance(v,(int,float)):return str(v)
    assert math.isfinite(v)
    if abs(v)<1e-12:return '0'
    return f'{v:,.5g}' if abs(v)<1000 else f'{v:,.3f}'.rstrip('0').rstrip('.')
def label(k):
    custom={'spacing':'Dip spacing (s)','power':'Retained power (%)','tone':'Forcing frequency (Hz)','reports_s':'Reporting rate (samples/s)','shift':'Group phase shift (degrees)','shape':'Workload shaping (%)','command_pu':'Requested current (pu)','Frecon_pct':'Reconnecting share of ceased load (%)','secure_MW':'Secured relief (MW)','grid_MW':'Grid import (MW)','peak_count':'Most dips in one window','final_online_pct':'Final online share (%)','active_MW':'Active power (MW)','software_MW':'Residual after software shaping (MW)','battery_MW':'Battery power (MW)','monthly_USD':'Monthly demand charge (USD)','covered_years':'Years fully covered','fundamental_MW':'Fundamental amplitude (MW)','current_pu':'Active current (pu)','apparent_Hz':'Apparent frequency (Hz)','shaft_torque_pu':'Shaft torque amplitude (pu)'}
    if k in custom:return custom[k]
    if '_' not in k:return k
    value=k.replace('_',' ').replace(' pct',' (%)')
    return value[:1].upper()+value[1:]
def figure(key,v,w,name):
    low=min(0,v,w)
    span=max(0,v,w)-low
    assert span>0
    def bar(x,t,style):
        return f'<div>{e(t)} · <strong>{num(x)}</strong></div><div class="chart" aria-hidden="true"><span class="bar {style}" style="left:{100*(min(0,x)-low)/span:.5f}%;width:{100*abs(x)/span:.5f}%"></span><span class="axis" style="left:{-100*low/span:.5f}%"></span></div>'
    return f'<figure><figcaption>{e(label(key))}</figcaption>{bar(v,"Base case","")}{bar(w,name,"alt")}<small>Calculated comparison on a common scale. The dark line marks zero.</small></figure>'
def table(a,b,left,right,metric=False,units=None):
    out=''
    for k,v in a.items():
        name=(units or {}).get(k,k) if left=='Input' else label(k)
        tag='strong' if v!=b[k] else 'span'
        rightvalue='No latch' if k=='first_latch_s' and b[k]==-1 else num(b[k])
        if k in ['saving_million','total_PV_million','max_fee_million'] and b.get('gap_MW',0)>0:rightvalue='Infeasible'
        out+=f'<tr><th scope="row">{e(name)}</th><td>{e(num(v))}</td><td><{tag}>{e(rightvalue)}</{tag}></td></tr>'
    return f'<table><thead><tr><th scope="col">{left}</th><th scope="col">Base</th><th scope="col">{e(right)}</th></tr></thead><tbody>{out}</tbody></table>'
changes={1:('Common dip',dict(dip=1)),2:('Higher current',dict(command_pu=1.2)),3:('Longer gap',dict(spacing=40)),5:('Faster reporting',dict(reports_s=60)),6:('Aligned groups',dict(shift=0)),7:('Off resonance',dict(tone=15)),9:('Lower retention',dict(power=50)),11:('STATCOM',dict(device=1)),12:('No shaping',dict(shape=0)),13:('More storage',dict(nameplate_MWh=200)),14:('Full return',dict(Frecon_pct=100)),15:('Two zones',dict(zones=2)),17:('Firm relief',dict(secure_MW=5)),18:('Higher peak',dict(peak_MW=18)),19:('Less relief',dict(relief_MW=25))}
chapters={1:2,2:3,3:3,5:4,6:4,7:4,9:5,11:6,12:6,13:7,14:8,15:8,17:10,18:11,19:12}
extras={8:[22],10:[9],12:[41],15:[45,46],20:[61],23:[25],24:[17],25:[20],31:[11],32:[42],34:[11],35:[42],36:[42],37:[39],38:[11]}
models=json.loads(doc('labs/bench.html').select_one('#models').string)
labs=[];questions=[];bychapter={};bylesson={}
catalog=read(root/'labs/index.html')
catalog=re.sub(r'<!--guide-link-->.*?<!--/guide-link-->','',catalog)
for x in sorted(doc('labs/index.html').select('li[data-topic]'),key=lambda x:x.small.text):
    i=int(x.small.text.split()[1])
    assert i==len(labs)+1
    script=x.select_one('a[download]')['href']
    p=root/'labs'/script
    assert p.resolve().parent==(root/'labs/python').resolve() and p.suffix=='.py'
    k=p.stem
    title=x.a.get_text(' ',strip=True)
    desc=x.p.get_text(' ',strip=True)
    run=urljoin(base+'labs/',x.a['href'])
    py=base+'labs/'+script
    with contextlib.redirect_stdout(io.StringIO()):ns=runpy.run_path(str(p))
    if k in models:
        m=models[k]
        assert i==m['number']
        a={v[0]:v[-1] for v in m['fields']}
        name,delta=m['compare'][:2]
        solve=lambda c:ns['solve'](c)['metrics']
        eq,limit=m['eq'],m['limit']
        chapter=m['chapter'];lesson='course/'+m['lesson']+'.html'
        reading=[(urljoin(base+'labs/',m['reading'][1]),m['reading'][0])]
        names={r[0]:r[1] for r in m['fields']}
    else:
        a=ns['case'].copy()
        if i==15:a['test']=2
        name,delta=changes[i]
        solve=ns['solve']
        chapter=chapters[i];lesson=run.split('#')[0].removeprefix(base)
        d=doc(lesson).select_one('#method-'+k[3:])
        pp=d.find_all('p')
        eq=pp[0].get_text(' ',strip=True)
        limit=pp[1].get_text(' ',strip=True).removeprefix('Assumptions. ')
        reading=[];names={}
    b={**a,**delta}
    v,w=solve(a),solve(b)
    assert v.keys()==w.keys() and set(delta)<=set(a)
    picks={2:1,5:0,7:2,9:0,13:1,14:1,15:3,17:5,18:3,19:3,22:1,26:2,28:0,29:0,33:1,35:1,36:0,39:2,40:3}
    diff=[key for key in v if None not in (v[key],w[key]) and abs(v[key]-w[key])>1e-10]
    key=list(v)[picks[i]] if i in picks else diff[0]
    assert key in diff,(i,key,diff)
    graphic=figure(key,v[key],w[key],name)
    if i==28:
        second=list(v)[1]
        graphic+=figure(second,v[second],w[second],name)
    path='experiments/'+(k if i in chapters else f'{i:02d}-'+k)
    u=base+path+'/'
    ch=base+f'chapter-{chapter:02d}.html'
    connected=''
    r=extras.get(i,[])
    if i in qs:
        slug,q,answer,check,r=qs[i]
        qp='questions/'+slug
        connected='<p class="ref">'+link(base+qp+'/',q)+'</p>'
    items=[refs[j] for j in r]+reading
    resources=[row[0] for row in items]
    assert items and all(t.startswith('https://') for t in resources),items
    navigation=links((run,f'Run Lab {i:02d} →','action'),(py,'Python calculation'),(ch,f'Chapter {chapter}'),(base+lesson,'Course lesson'))
    changed=' · '.join(f'{names.get(z,label(z))} {num(a[z])} → {num(b[z])}' for z in delta)
    if i==1:changed='Grid condition · normal supply → common voltage dip'
    if i==11:changed='Converter · battery inverter → conventional STATCOM'
    hint={3:'A value of −1 in the Python results means the controller never latches.',9:'Status 1 means the selected checks are met, 0 means a modeled miss and −1 means review. Check the chosen route and its applicability in the interactive lab.',10:'No solution indicates that the selected steady-state branch has no feasible voltage in this model.',15:'Set test to 2 in both cases to evaluate the held-out disturbance.',19:'Only schedules that cover all four years can support the full deferral. A lower cost for an infeasible schedule is not a saving.'}.get(i,'')
    trace=time_plot(i,ns['solve'],a,b)
    if i==39:
        trace+=links((base+'replay.html#meter','What does the meter miss? Compare five averaging intervals →'))
    interpret=TAKEAWAYS[i-1]
    unit_names={}
    if trace:
        trace+=links((run+'&mode=explore','View traces in the interactive lab →'))
    if i==9:
        unit_names={'route':'route (code)','voltage':'voltage (pu)','duration':'duration (ms)','power':'power (%)','wait':'wait (ms)','ramp':'ramp (ms)'}
        hint+=' Both runs use route 1, the illustrative ERCOT proportional retention case. Route 2 examines a different Texas recovery condition and route 3 tests Irish recovery after a qualified fault. The wait starts at clearance. The ramp is the time from the retained level to full demand.'
    report=links((base+f'course/course-feedback.html?chapter=l{chapter}&context=guide-{i}',f'Report an issue with Guide {i:02d}'))
    body=navigation+connected+'<h2>Compare two cases</h2><p>'+e(changed)+'</p>'+graphic+trace+'<h2>Engineering takeaway</h2><p>'+e(interpret)+'</p><p>'+e(hint)+'</p>'+table(v,w,'Output','Variant')+'<h2>Calculation and limits</h2><p>'+e(eq)+'</p><p>'+e(limit)+'</p><details><summary>Reproduce both cases in Python</summary><p>Download the Python calculation above. Use the input names below in the dictionary passed to solve(). Bold values change in the second run.</p>'+table(a,b,'Input','Variant',units=unit_names)+'</details>'+report+sources(items)+links((base+'experiments/','All 40 guides'),(base+'labs/','Experiment catalogue'))
    entry=page(path,title,desc,f'Lab {i:02d} · '+x['data-application'],body,'LearningResource',resources,[run,py,ch,base+lesson])
    entry.update(number=i,chapter=chapter,lesson=base+lesson,experiment=run,python=py,inputs=[a,b],outputs=[v,w],comparison=name,limits=limit)
    labs.append(entry)
    if i in qs:
        feedback=links((base+f'course/course-feedback.html?chapter=l{chapter}&context=question-{i}',f'Report an issue with this question'))
        body='<h2>Engineering check</h2><p>'+e(check)+'</p><p class="tag">Illustrative calculation · Lab '+f'{i:02d}</p><p>'+e(changed)+'</p>'+graphic+'<p>'+e(limit)+'</p>'+links((u,'See both calculations','action'),(run,'Run the experiment'),(ch,f'Chapter {chapter}'),(base+lesson,'Course lesson'))+sources(items)+links((base+'questions/','All engineering questions'),(base+'requirements/','Check requirements'))
        body+=feedback
        question=page(qp,q,answer,x['data-application']+' · Engineering answer',body,'TechArticle',resources,[u,run,ch,base+lesson])
        question.update(lab=i,chapter=chapter,engineering_check=check)
        questions.append(question)
    for group,n in [(bychapter,chapter),(bylesson,lesson)]:
        group.setdefault(n,[]).append((u,f'Lab {i:02d} · {title}'))
    token=f'href="{script}"'
    assert catalog.count(token)==1
    catalog=re.sub(r'(<a [^>]*'+re.escape(token)+r'[^>]*>.*?</a>)',r'\1'+f'<!--guide-link--> <a href="../{path}/" aria-label="Lab {i:02d} worked guide">Guide</a><!--/guide-link-->',catalog)
assert len(labs)==40 and len(questions)==25
save(root/'labs/index.html',catalog)

def listing(entries):
    cards=''
    for item in entries:
        n=item.get('lab',item.get('number'))
        tag=f'Lab {n:02d} · Chapter {item["chapter"]}' if n else item['status']
        text=item['summary']
        cards+=f'<article data-lab="{n}" data-tags="{e(item.get("engineering_check",item.get("region","")))}"><span class="tag">{e(tag)}</span><h2>{link(item["url"],item["title"])}</h2><p>{e(text)}</p></article>'
    return '<div class="filter"><label for="find">Filter by keyword</label><input type="search" id="find" placeholder="Try Lab 2 or voltage dip"><p role="status" id="count"></p></div><div class="grid">'+cards+'</div>'
page('questions','Data center grid integration questions','Explore 25 engineering questions, from UPS behavior during voltage dips to who pays for new capacity. Each answer includes a calculation, sources and a related experiment.','Engineering reference',links((base+'experiments/','Browse all 40 worked guides'),(base+'requirements/compare/','Compare jurisdictions'))+listing(questions),'CollectionPage',[],[q['url'] for q in questions])
page('experiments','40 worked guides to data center grid experiments','Compare two calculated cases before running each experiment. Open the interactive model, inspect its limits or reproduce the results in Python.','Book 2.7 · Course 2.10',links((base+'labs/','Interactive catalogue'),(base+'questions/','Engineering questions'))+listing(labs),'CollectionPage',[],[l['url'] for l in labs])
# Small, offline search supplement generated from the same records as the directories.
rows=[[item.get('lab',item.get('number')),item['title'],item['url'].removeprefix(base)+'index.html',
       item['summary'],item.get('engineering_check','')] for item in questions+labs]
save(root/'assets/guide-index.js','window.guideIndex='+json.dumps(rows,ensure_ascii=False)+';\n')
study=json.JSONDecoder().raw_decode(read(root/'course/assets/study-data.js').split('=',1)[1])[0]
directory={'lessons':[{k:r[k] for k in ('file','number','title','label','group')} for r in study['entries'] if r['number']],
           'paths':study['paths'],'labs':[]}
for lab in labs:
    i=lab['number']
    question=next((a['url'].removeprefix(base) for a in questions if a['lab']==i),'')
    directory['labs'].append(dict(number=i,guide=lab['url'].removeprefix(base),question=question,
        chapter=lab['chapter'],url=lab['experiment'].removeprefix(base),note=TAKEAWAYS[i-1]))
save(root/'assets/study-directory.js','window.studyDirectory='+json.dumps(directory,ensure_ascii=False)+';\n')
for relative in ['course/course-feedback.html','reader-feedback.html','course/capstone-300.html','course/capstone-data/solution.html','labs/bench.html']+[f'chapter-{j:02}.html' for j in range(1,14)]+['course/'+r['file'] for r in directory['lessons']]:
    dest=root/relative
    raw=read(dest)
    prefix='../'*relative.count('/')
    if 'assets/study-directory.js' not in raw:
        tags=f'<script src="{prefix}assets/study-directory.js"></script>'
        if 'feedback.html' not in relative:
            tags+=f'<script defer src="{prefix}assets/study-links.js"></script>'
        save(dest,raw.replace('</head>',tags+'</head>'))
for group,items in [('questions',questions),('experiments',labs)]:
    save(root/group/'index.json',encode(items))
    save(root/group/'index.md','# Data Center Grid Integration · '+group+'\n\n'+''.join('## ['+j['title']+']('+j['url']+')\n\n'+j['summary']+'\n\n'+j.get('engineering_check',j.get('limits',''))+'\n\n'+' '.join('[Source '+str(no)+']('+url+')' for no,url in enumerate(j['sources'],1))+'\n\n' for j in items).rstrip()+'\n')
# Keep the audited clause register intact. These records have different scope and dates.
extensions=[
('British Columbia','BC Hydro','2026 Call for Demand for Emerging Industries','Competitive intake','Eligible AI and data center projects follow a selection process. The feasibility study and its fee are a step in that process. An application alone confers no firm capacity.','How it works, steps 1–3','https://app.bchydro.com/accounts-billing/electrical-connections/large-load/emerging-industries-connections.html'),
('New Zealand','Transpower','Connections Management Framework','Connection process','For new load, check the current application and investigation requirements before scheduling a grid connection. Keep readiness to enter the queue separate from technical acceptance.','2026 changes for new load and other non-generation investigation projects','https://www.transpower.co.nz/connections/information-connection-project-owners/connecting-grid/updates-our-connections'),
('Australia · Queensland','Powerlink','Network Connection Services','Connection process','Check the connection enquiry and application stages, applicable technical standards, fee category and contracts. Powerlink identifies inverter-based load in its application fee schedule.','Connection enquiry and application fees','https://www.powerlink.com.au/network-connections'),
('European Union','European Commission','Data center energy and water reporting','Reporting obligation','The energy efficiency framework includes monitoring and reporting. Delegated Regulation (EU) 2024/1364 sets out information and indicators. Check reporting scope independently of electrical connection criteria.','Energy performance of data centres, reporting database','https://energy.ec.europa.eu/topics/energy-efficiency/energy-efficiency-targets-directive-and-rules/energy-efficiency-directive/energy-performance-data-centres_en')]
records=[]
for item in json.loads(read(root/'requirements/register.json'))['records']:
    records.append(dict(region=item['jurisdiction'],authority=item['authority'],title=item['instrument'],status=item['status'],summary=item['applicability'],locator=item['locator'],primary_source=item['primary_source'],checked=item['last_verification'],detail=base+'requirements/#'+item['id']))
for reg,who,name,status,summary,locator,url in extensions:
    records.append(dict(region=reg,authority=who,title=name,status=status,summary=summary,locator=locator,primary_source=url,checked=date,detail=url))
cards=''
for d in sorted(records,key=lambda d:d['region']):
    cards+=f"""<article data-tags="{e(d['authority'])}"><span class="tag">{e(d['region'])} · {e(d['status'])}</span><h2>{e(d['title'])}</h2><p>{e(d['summary'])}</p><p><strong>{e(d['authority'])}</strong> · {e(d['locator'])}</p><small>Source check {e(d['checked'])}</small><p>{link(d['primary_source'],'Official source')}{' · '+link(d['detail'],'Tracker details') if d['detail']!=d['primary_source'] else ''}</p></article>"""
out=io.StringIO()
writer=csv.DictWriter(out,fieldnames=list(records[0]),lineterminator='\n')
writer.writeheader();writer.writerows(records)
save(root/'requirements/compare/sources.csv',out.getvalue())
save(root/'requirements/compare/sources.json',encode(records))
page('requirements/compare','International data center connection sources','Compare the scope and status of 27 sources. The 23 instruments in the detailed tracker are joined here by four additional sources on allocation, connection processes and reporting.','International tracker · Source comparison',links((base+'requirements/','Detailed tracker'),(base+'requirements/compare/sources.csv','Download CSV'),(base+'requirements/compare/sources.json','JSON'))+'<p>Filter by jurisdiction, authority or status. Check the date on each card and consult the official text for effective provisions. A filing or consultation alone does not establish a binding requirement.</p><div class="filter"><label for="find">Find a source</label><input type="search" id="find" placeholder="Try Ireland or New Zealand"><p id="count" role="status"></p></div><div class="grid">'+cards+'</div>','CollectionPage',[d['primary_source'] for d in records])
syllabus=f"""Data Center Grid Integration — free book and interactive course
Mohamed Shamseldein

Suggested reading
Shamseldein, M. (2026). Data Center Grid Integration: Assessing and Mitigating Reliability and Affordability Risks (Book 2.7 with Course 2.10). Zenodo. {archive}

Read online  {base}
Study online  {base}course/
Engineering questions  {base}questions/
Worked experiments  {base}experiments/
Teaching materials  {base}teach/

Suggested assignment
Compare retained UPS input and battery duty in Lab 02. State the current limit, the cooling assumption and where MW are measured. Explain which additional measurements would establish full recovery in Lab 39.
{labs[1]['url']}
{labs[38]['url']}

Use the specific page URL and access date when referring to an online supplement. The edition DOI identifies the archived book and course.
"""
save(root/'teach/syllabus.txt',syllabus)
def insert(p,body,marker='</main>'):
    text=re.sub(r'<!--discover-->.*?<!--/discover-->','',read(p),flags=re.S)

    if marker not in text and '"' in marker:
        marker=re.search(r'<[^>]*'+re.escape(marker.split('"')[1])+r'[^>]*>',text)[0]
    assert marker in text,(p,marker)
    save(p,text.replace(marker,'<!--discover-->'+body+'<!--/discover-->'+marker,1))
def striplinks(content):
    return '<div class="dc-links" style="width:92%;display:flex;flex-wrap:wrap;gap:.55rem 1.4rem;align-items:baseline;margin:1.25rem auto;padding:1rem 0;border-block:1px solid #88a69e;max-width:72rem;line-height:1.55">'+content+'</div>'
def nav(p,items,marker='</main>',heading='Explore'):
    prefix='../' * (len(p.relative_to(root).parts)-1) if root in p.parents else '/data-center-grid-integration/'
    insert(p,striplinks('<strong>'+heading+'</strong>'+''.join(link(u,s) for u,s in items).replace('href="'+base,'href="'+prefix)),marker)
first=[(base+'questions/','25 engineering questions'),(base+'experiments/','40 worked lab guides'),(base+'requirements/compare/','International tracker')]
for n in ['index.html','course/index.html']:
    nav(root/n,first,'<section class="study-home"')
nav(root/'labs/index.html',first[:2],'<div class="filterbar"')
nav(root/'requirements/index.html',[(base+'requirements/compare/','Compare 27 sources and download the index'),(base+'questions/','Engineering questions')],'</header>')
nav(root/'teach/index.html',[(base+'teach/syllabus.txt','Syllabus citation and sample assignment')]+first[:2],'<section id="class"','For instructors')
for chap,items in bychapter.items():
    nav(root/f'chapter-{chap:02d}.html',items+first[:1],'</article>','Worked examples')
for lesson,items in bylesson.items():
    nav(root/lesson,items+first[:1],'</main>','Worked examples')
for f,mark in [('index.html','<section class="section container" id="research"'),('learn/index.html','<section class="container knowledge-links"')]:
    p=site/f
    if mark not in read(p):mark=re.search(r'<section [^>]*id="(?:research|resources)"',read(p))[0]
    nav(p,[(base+'search.html','Search book and course')]+first+[(base+'teach/','For instructors')],mark,'Grid integration')
resources={'engineering_answers':base+'questions/','answer_index':base+'questions/index.json','worked_guides':base+'experiments/','calculation_index':base+'experiments/index.json','international_sources':base+'requirements/compare/sources.json','syllabus':base+'teach/syllabus.txt'}
for folder in [root,root/'course']:
    path=folder/'agent-index.json'
    data=json.loads(read(path))
    data['online_guides']=resources
    data['guide_scope']='Standalone web supplements. Cite their URLs separately from the archived edition DOI.'
    data['experiment_guides']=[{k:j[k] for k in ['number','title','url','experiment','python','chapter','lesson']} for j in labs]
    data['engineering_questions']=[{k:j[k] for k in ['title','url','lab']} for j in questions]
    save(path,encode(data))
    ll=folder/'llms.txt'
    save(ll,read(ll).split('\n## Online engineering guides')[0].rstrip()+'\n\n## Online engineering guides\n\n'+''.join('- ['+s+']('+u+')\n' for u,s in first)+f'- [Questions with references]({base}questions/index.md)\n- [Experiment limits]({base}experiments/index.md)\n- [Paired numerical cases]({base}experiments/index.json)\n\nCite individual web supplements by URL. The edition DOI identifies the archived release.\n')
save(site/'llms.txt',f"""# Mohamed Shamseldein

> Power systems research and teaching on data center grid integration, reliability and affordability.

## Research and teaching

- [Author]({origin})
- [Research]({origin}research/)
- [Publications]({origin}publications/)
- [Learning resources]({origin}learn/)
- [Book 2.7]({base})
- [Course 2.10]({base}course/)
- [Archived book and course]({archive})
- [Structured publication and lesson index]({base}agent-index.json)

## Online supplements

- [25 engineering questions and sources]({base}questions/index.md)
- [40 worked experiments]({base}experiments/)
- [Inputs, outputs, code links and limitations]({base}experiments/index.json)
- [Connection requirements and official sources]({base}requirements/compare/)
- [Syllabus and sample assignment]({base}teach/syllabus.txt)

Cite web additions by their page URLs. For rules, cite the relevant official instrument and confirm its scope and effective date. Teaching scenarios use illustrative inputs.
""")
# Preserve dates on unchanged URLs. Only publish self-canonical pages.
from lxml import html as lh
for directory,prefix in [(site,origin),(root,base)]:
    sitemap=directory/'sitemap.xml'
    entries=set()
    for f in directory.rglob('*.html'):
        if '.github' in f.parts:continue
        h=lh.fromstring(read(f))
        if any('noindex' in s.lower() for s in h.xpath('//meta[@name="robots"]/@content')):continue
        u=prefix+f.relative_to(directory).as_posix().removesuffix('index.html')
        can=h.xpath('//link[@rel="canonical"]/@href')
        if can and can[0]!=u:continue
        entries.add((u,'<!--discover-->' in read(f) or 'assets/guide.js' in read(f)))
    save(sitemap,'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>'+e(u)+'</loc>'+('<lastmod>'+date+'</lastmod>' if changed else '')+'</url>\n' for u,changed in sorted(entries))+'</urlset>\n')
    print(directory.name,len(entries))
