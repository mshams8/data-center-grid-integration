"""Reviewed provision records; numeric scope describes the indicated facility rating only."""
from collections import defaultdict

DATE = "2026-12-09"
VERIFIED = "Verified text"
NA = "Non-applicable"
ABSENT = "No explicit provision in cited passage"
UNKNOWN = "Uninvestigated"
LOCAL = "Utility or site-specific"
STATES = (VERIFIED, NA, ABSENT, UNKNOWN, LOCAL)
IDS = ("ON-MR","ON-TSC","NA-CLO","TX-NOG","PJ-FEP","OH-DCT","MI-PAC","EU-DCC","GB-GC","IE-CRU",
       "IE-CH","DE-TSO","NL-ACM","AU-NER","AU-GUIDE","SG-SP","SA-GC","SA-FEE","AE-TC",
       "PJ-RIDE","MI-LLPR","AU-R10","IE-MPID")
TX = "https://www.ercot.com/files/docs/2026/11/29/December-1-2026-Nodal-Operating-Guide.pdf"
TX_DEF = "https://www.ercot.com/files/docs/2026/11/27/December-1-2026-Nodal-Protocols.pdf"
GB = "https://www.neso.energy/document/389341/download"
GB_ORDER = "https://www.neso.energy/document/125221/download"
PJM = "https://www.pjm.com/pjmfiles/directory/etariff/FercDockets/9997/20261116-er27-531-000.pdf"
PJM_R = "https://www.pjm.com/pjmfiles/directory/etariff/FercDockets/9995/20261116-er27-522-000.pdf"
PJM_NOTICE = "https://www.pjm.com/-/media/DotCom/documents/ferc/filings/2026/20261118-el26-67-000-el25-49-000-et-al-ad24-11-000-el25-20-000-er26-1479-000-er26-3537-000.pdf"
MISO = "https://cdn.misoenergy.org/2026-11-16_Docket%20No.%20ER27-526-000796625.pdf"
AU = "https://www.aemc.gov.au/sites/default/files/2026-11/final_determination_-_rule_change.pdf"
AU_NOTICE = "https://www.aemc.gov.au/sites/default/files/2026-11/ERC0394%20-%20Notice%20under%20National%20Electricity%20Law%20-%2020261112.pdf"
EU = "https://eur-lex.europa.eu/eli/reg/2016/1388/oj/eng"
EU_COPY = "https://www.legislation.gov.uk/eur/2016/1388/pdfs/eur_20161388_adopted_en.pdf"
IE_DECISION = "https://cruie-live-96ca64acab2247eca8a850a7e54b-5b34f62.divio-media.com/documents/Grid_Code_Modification_MPID_345Compliance_and_Derogation_Framework_Decision_Paper.pdf"
def interval(unit, minimum=None, maximum=None, *, lower_inclusive=True, upper_inclusive=False):
    return dict(unit=unit,minimum=minimum,maximum=maximum,lower_inclusive=lower_inclusive,upper_inclusive=upper_inclusive)
def register(rows, add, draft, code):
    add("PJM","PJM / FERC","Computational-load ride-through filing ER27-522",draft,
        "Filed 16 November 2026; 16 January 2027 requested. Acceptance and commencement are unconfirmed.",
        "Eligible Customers taking transmission service for an applicable new or existing Large Computational Load.",
        "A Large Load also needs at least 25 MW of maximum load served through power-electronic conversion equipment under the proposed definition.",
        PJM_R,"Transmittal §§III.A–B and effective-date request; proposed Tariff Part III §28.2.",
        voltage_ride_through="PJM proposes to place numerical minima in its manuals.",frequency_ride_through="The filing proposes a manual-based floor for frequency ride-through.")
    add("MISO","MISO / FERC","Large Load Planning Request and cost-recovery filing ER27-526",draft,
        "Filed 16 November 2026; 14 February 2027 requested. Tariff sheet dates in the filing express the request.",
        "Large Load transmission customer under the proposed process.","50 MW or more at one substation, including specified aggregation.",
        MISO,"Proposed Module A §1.L; Attachment FF §D.1.c; transmittal pp. 12–13, 26.",
        cost_recovery="The proposed agreements distinguish upgrades inside and outside the transmission pricing zone.")
    add("Australia","Australian Energy Market Commission","Improving the NEM access standards – Package 2, Rule 2026 No. 10",code,
        "Commenced 12 November 2026. Some already accepted technical requirements have transitional treatment to 12 May 2027.",
        "Inverter-based loads in the National Electricity Market; network and application stage affect applicability.",
        "30 MW nameplate marks the automatic large-IBL threshold; smaller plants may be included by network assessment.",
        AU,"ERC0394 final determination §§3, 5, 7 and 9; NER S5.3.1a and S5.3.11–14.",
        voltage_ride_through="S5.3.13 sets disturbance access standards.",frequency_ride_through="S5.3.12 addresses frequency disturbances.",
        oscillations="S5.3.14 addresses detecting and responding to unstable operation.",modelling="Check system-strength and modelling provisions and negotiated standards.")
    add("Ireland","Commission for Regulation of Utilities / EirGrid","MPID 345 demand fault ride-through, RoCoF and active-power recovery",code,
        "CRU2026145 issued 22 September 2026. Grid Code change effective five weeks later, 27 October 2026.",
        "All current and future transmission-connected demand facilities in Ireland.","The connection class governs; do not use the CRU large-energy-user policy’s MVA threshold here.",
        IE_DECISION,"CRU2026145 §2 items 1–3, §§2.2.2 and 2.3; approved compliance and derogation framework.",
        voltage_ride_through="Check the approved fault-voltage profile and the facility’s connection-point response.",
        restoration="Assess measured active demand against the post-fault recovery requirement.")
    assert len(rows)==len(IDS)
    for row,key in zip(rows,IDS):
        row["id"]=key
    records={r["id"]:r for r in rows}
    records["NA-CLO"]["effective_date"]="NERC filed all three proposed standards with FERC on November 16, 2026. On December 9, 2026, the NERC standards register lists all three as filed and pending regulatory approval."
    records["NA-CLO"]["applicability"]="Qualifying computational load owners and operators. Ontario lists a December 4, 2026 petition for approval. Alberta lists a notice of filing on that date. Check the applicable provincial authority, adoption decision, implementation plan and facility class before assigning a Canadian compliance date."
    records["NA-CLO"]["locator"]="The three standards in petition exhibits A1–A3 are CLO-001-1 (Computational Load Interconnection, Studies, & Modeling Data); CLO-002-1 (Computational Load Operational Data and Communications); CLO-003-1 (Computational Load Protection Coordination & Disturbance Monitoring)."
    records["TX-NOG"]["primary_source"]=TX
    records["TX-NOG"]["voltage_capacity_thresholds"]="December Protocols §2: site aggregate peak ≥75 MW and at least 50% computational power-electronic demand. Check guide-specific exceptions."
    records["PJ-FEP"].update(primary_source=PJM,effective_date="Filed 16 November 2026. Certain Part VIII and associated changes request 16 March 2027; other provisions request indefinite effective dates. Check implementing orders.")
    records["GB-GC"].update(locator="Ofgem GC0104 decision p. 1; consolidated Grid Code issue 6 rev. 47 ECC.3.1(c) and ECC.6.1.2.1.1–4.",
        effective_date="GC0104 implemented 7 September 2018. Consolidated text examined at issue 6 revision 47, 29 October 2026.")
    records["AU-NER"]["effective_date"]="Schedule 5.3 reference; see the separately recorded amendment Rule 2026 No. 10 and its transitional conditions."
    records["EU-DCC"]["effective_date"]="Entered into force 7 September 2016. Art. 59 provides for general application three years after publication on 18 August 2016, subject to the listed exceptions."
    records["AU-GUIDE"]["effective_date"]="AEMO published interim guidance 19 November 2026; comments close 17 December 2026. The interim guidance and the binding rule have separate status."
    records["DE-TSO"]["ramp_rate"]=records["DE-TSO"]["ramp_rate"].replace("10-second limit on sudden demand changes","criterion for abrupt changes evaluated over ten seconds")
    notes={
        "NA-CLO":[("NERC standards register","https://www.nerc.com/standards/reliability-standards/clo"),("Ontario Canadian filing","https://www.nerc.com/who-we-are/regulatory/canadian-filings-orders/ontario"),("Alberta Canadian filing","https://www.nerc.com/who-we-are/regulatory/canadian-filings-orders/alberta")],
        "TX-NOG":[("Nodal Protocols, December 2026 site definitions",TX_DEF)],
        "PJ-RIDE":[("PJM docket identification and service notice",PJM_NOTICE),("FERC docket ER27-522","https://elibrary.ferc.gov/eLibrary/docketsheet?docket_number=ER27-522")],
        "PJ-FEP":[("PJM docket identification and service notice",PJM_NOTICE)],
        "MI-LLPR":[("FERC docket ER27-526","https://elibrary.ferc.gov/eLibrary/docketsheet?docket_number=ER27-526"),("Separate reliability filing ER26-3650, accession 20261201-3053","https://elibrary.ferc.gov/eLibrary/docinfo?accession_Number=20261201-3053")],
        "GB-GC":[("Ofgem GC0104 decision and implementation date",GB_ORDER),("Consolidated issue 6 revision 47",GB)],
        "EU-DCC":[("Official Journal article and annex tables",EU),("Adopted Official Journal PDF, UK public archive",EU_COPY)],
        "IE-MPID":[("CRU approval and effective date","https://www.cru.ie/en-ie/publications/29222/")],
        "AU-R10":[("Notice of making and commencement",AU_NOTICE)]}
    for key,row in records.items():
        row["supporting_sources"]=[dict(title=title,url=url) for title,url in notes.get(key,[])]
    return records

def provisions(records):
    out=[]
    def p(instrument,topic,state,locator,text,exception,*,route=(),cap=None,kv=None,url=None,revision=None):
        row=records[instrument]
        out.append(dict(id=f"{instrument}-{len([x for x in out if x['instrument_id']==instrument])+1:02d}",
            instrument_id=instrument,topic=topic,state=state,clause=locator,interpretation=text,application_or_exception=exception,
            connection=list(route),capacity=cap,voltage=kv,source=url or row["primary_source"],version_or_date=revision or row["effective_date"],
            checked=DATE))
    td=("Transmission","Distribution"); tr=("Transmission",); ds=("Distribution",)
    nerc=interval("MW",50); kv100=interval("kV",100); tx=interval("MW",75)
    p("NA-CLO","modelling",VERIFIED,"Petition Exhibit A1, CLO-001-1 §A.4 and R4.1–4.4, R5, R7",
      "For a new site or a qualified change, study affected systems and applicable criteria; R4.3 identifies steady-state, short-circuit and dynamics studies as necessary. The owner cooperates and provides data; the planning coordinator defines qualified change.",
      "Proposed site applicability combines at least 50 MW connected load with equipment connected at 100 kV or higher from one or more points. Check local governmental approval and the implementation plan.",cap=nerc,kv=kv100)
    p("NA-CLO","modelling",ABSENT,"CLO-001-1 R4.3",
      "This study clause supplies no numerical fault-level cutoff for dispensing with EMT assessment.",
      "That observation concerns R4.3 only. Other study, model-data or jurisdictional obligations may apply.",cap=nerc,kv=kv100)
    p("NA-CLO","monitoring",VERIFIED,"Petition Exhibit A3, CLO-003-1 R1–R10 and its implementation plan pp. 3–4",
      "R1–R8 address disturbance data and equipment; R9–R10 address protection coordination. Proposed phase-in periods depend on site in-service date and requirement.",
      "Approval and compliance dates differ. The implementation plan gives 36 months for qualifying existing sites for R1–8 and a 15-month/in-service rule for new sites; extensions have conditions.",cap=nerc,kv=kv100)
    p("TX-NOG","voltage_ride_through",VERIFIED,"December Guide §2.15(1)–(3), Table A and (3)(a)–(c), pp. 2-76–2-79",
      "At the service delivery point (or specified co-located resource POIB) the RMS-voltage minimum is 0.50 s at 0.50–<0.80 pu, 0.25 s at 0.35–<0.50 and 0.15 s below 0.35 pu.",
      "Apply the dated grandfathering, construction/security and study conditions; qualifying later modifications remove the exemption. Cooling/mechanical load may trip below 0.35 pu. Restoration duties depend on disturbance and site dates.",cap=tx)
    p("TX-NOG","frequency_ride_through",VERIFIED,"December Guide §2.6.4(1)–(6), Table A, pp. 2-38–2-40",
      "At 57.5–<58.8 Hz and >61.2–63.0 Hz, the minimum is 299 s. The continuous band is 58.8–61.2 Hz. Beyond the outer bands the facility may ride through or trip.",
      "The grandfathering and qualifying-modification clauses apply. UFLS-program or ancillary-service actions that require a reduction or trip are exceptions. Read the current, power and internal-transfer conditions separately.",cap=tx)
    p("TX-NOG","restoration",VERIFIED,"§2.15(3)(c), printed pp. 2-78–2-79",
      "After a required voltage ride-through below 0.80 pu, restore at least 90% of the pre-event grid consumption within two seconds after voltage recovers above 0.90 pu.",
      "The clause adjusts the compliance calculation for qualifying tripped cooling below 0.35 pu; see date- and capability-specific subclauses.",cap=tx)
    p("TX-NOG","voltage_ride_through",VERIFIED,"Nodal Protocols §2, definitions of Large Load and Large Computational Load",
      "The single-site aggregate peak must be at least 75 MW behind one or more common POIs or service delivery points; computational power-electronic load must make up at least half of site demand.",
      "A numerical MW screen alone cannot establish LCL status.",cap=tx,url=TX_DEF,revision="ERCOT Nodal Protocols, 1 December 2026")
    p("PJ-FEP","modelling",VERIFIED,"ER27-531 transmittal §III.B, proposed Tariff Part VIII; §V effective date",
      "The proposed Fast Energization Process studies eligible generation and load together. Its timing and service qualification are distinct from an individual facility’s operating envelope.",
      "16 March 2027 is requested for specific revisions; other dates were left indefinite. Review the prescribed service and any superseding order.",route=tr)
    p("PJ-RIDE","voltage_ride_through",VERIFIED,"ER27-522 transmittal §§III.A–B; proposed Part III §28.2",
      "PJM proposes manual-based voltage and frequency ride-through floors for eligible transmission customers serving existing or new Large Computational Loads.",
      "The 50 MW Large Load test and the proposed ≥25 MW power-electronic component test are distinct. Owners may require tighter terms under the clause.",route=tr,cap=interval("MW",50))
    p("PJ-RIDE","frequency_ride_through",ABSENT,"ER27-522, proposed Part III §28.2",
      "This proposed tariff paragraph delegates the numerical minima to PJM manuals. It supplies no frequency-duration coordinates for a plot.",
      "This finding is limited to §28.2. A site agreement, manual or later approved revision may supply additional criteria.",route=tr,cap=interval("MW",50))
    p("OH-DCT","cost_recovery",LOCAL,"Ohio Power Schedule DCT, sheets 223-1–223-6, applicability and minimum billing demand",
      "For qualifying new loads over 25,000 kW, billing provisions use contract capacity, specified aggregation and minimum charges.",
      "AEP Ohio service territory and the customer's contract control. This tariff cannot be applied to every PJM customer.",cap=interval("MW",25,lower_inclusive=False))
    p("MI-PAC","modelling",VERIFIED,"25 February 2026 PAC feedback request, Requirements Slide 7",
      "MISO requested stakeholder feedback on a strawman definition and requirements slide; feedback was due March 18.",
      "The consultation establishes no effective connection threshold; check subsequent tariff filings and orders.",route=tr)
    p("MI-LLPR","cost_recovery",VERIFIED,"ER27-526 proposed Module A §1.L, Attachment FF §D.1.c; transmittal §§III–IV, pp. 12–13 and 26",
      "The proposed large-load definition covers 50 MW or more at one substation under specified ownership or coordinated load control. Separate agreements allocate upgrades inside and outside the pricing zone; financial security is proposed.",
      "Use the November filing and its requested date. ER26-3650 on reliability requirements has a separate docket and effective-status inquiry.",route=tr,cap=interval("MW",50))
    p("EU-DCC","frequency_ride_through",VERIFIED,"Regulation 2016/1388, Arts. 3–4, 12(1), Annex I, Art. 59",
      "Covered transmission-connected demand/distribution facilities and distribution systems must remain connected over the synchronous-area ranges. For example, Ireland/Northern Ireland has a 90-minute minimum from 47.5 to 48.5 Hz.",
      "Account for existing-facility provisions and the relevant TSO’s longer or wider agreed ranges. Art. 59 separates entry into force from general application three years after publication.",url=EU)
    p("EU-DCC","voltage_ride_through",VERIFIED,"Art. 13(1), Annex II first table, Continental Europe (110 to <300 kV voltage base)",
      "The Continental Europe operating range is 0.90–1.118 pu for unlimited time; in the next band up to 1.15 pu, the TSO specifies 20 to 60 minutes.",
      "These are operating ranges by synchronous area and reference voltage. They do not provide an equivalent sub-second fault sag criterion; do not overlay them with the North American sag plot.",route=tr,kv=interval("kV",110,300),url=EU)
    p("EU-DCC","voltage_ride_through",NA,"Art. 4(1)–(2)",
      "The code generally excludes existing facilities unless the specified modernization or regulatory extension process applies.",
      "Check the original connection and final binding purchase contract dates, notification and the relevant decision. Existing status alone does not resolve each case.",url=EU)
    p("GB-GC","frequency_ride_through",VERIFIED,"Grid Code issue 6 rev. 47, ECC.3.1(c), ECC.6.1.2.1.1–4",
      "For applicable users, including Non-Embedded Customers classified as EU Code Users, 49–51 Hz requires continuous operation and the adjacent 47.5–49 and 51–51.5 Hz bands require at least 90 minutes.",
      "Use the GB Grid Code's defined user class and agreement. ECC.6.1.2.1.3–4 governs frequency disconnection and any wider ranges. GC0104 was implemented on 7 September 2018.",route=tr,url=GB)
    p("IE-CRU","resource_adequacy",VERIFIED,"CRU/2025236 §§3.2–3.4 and decision summary pp. 3–4",
      "At 1 to below 10 MVA MIC the applicant supplies derated autoproducer capacity matching MIC. At 10 MVA or more dispatchable onsite/proximate generation or storage must cover MIC on the stated derated basis and be separately connected and metered.",
      "Connection and ramp-up depend on delivery. Consider market participation, eligible renewable contribution and the system operator’s site assessment. MIC is expressed in MVA.",cap=interval("MVA",1))
    p("IE-CRU","annual_energy",VERIFIED,"CRU/2025236 §3.5, decision summary p. 5",
      "At/above the 1 MVA de-minimis level the policy calls for additional Irish renewable electricity covering at least 80% of annual demand, with a six-year glide path from energisation.",
      "This is an annual energy obligation alongside separate derated capacity requirements. Confirm the project stage, evidence and how the system operator implements the decision.",cap=interval("MVA",1))
    p("IE-CRU","resource_adequacy",NA,"CRU/2025236 §3.2, de-minimis provision",
      "Sites below 1 MVA MIC do not face the policy’s extra generation and renewable-electricity provisions.",
      "System operators still assess whether the connection can be accommodated.",cap=interval("MVA",0,1))
    p("AU-R10","modelling",VERIFIED,"Rule 2026 No. 10, S5.3.1a(a1)(2)(i) and S5.3.11; determination §§3 and 7.1",
      "All Schedule 5.3 access standards apply automatically to an IBL with nameplate rating of at least 30 MW. Chapter 5 provides for access-standard negotiation.",
      "For smaller IBLs, the network service provider has discretion on adverse impacts. Clusters can still attract S5.3.11. Transitional acceptance matters.",route=td,cap=interval("MW",30))
    p("AU-R10","oscillations",LOCAL,"S5.3.1a(a1)(2)(i)(B), S5.3.14; determination §§3, 7",
      "The network service provider can apply provisions to smaller inverter-based loads based on impact, electrical proximity and configuration.",
      "Check whether the negotiated standard includes instability monitoring for this site.",route=td,cap=interval("MW",0,30))
    for metric,section in (("frequency_ride_through","S5.3.12"),("voltage_ride_through","S5.3.13")):
        p("AU-R10",metric,VERIFIED,f"Rule 2026 No. 10, {section}; determination §§5 and 9",
          "Apply the access-standard framework to the specific disturbance and plant response. The rule commenced on 12 November 2026.",
          "Applicants with accepted technical requirements under 5.3.4A may qualify for the six-month transition ending 12 May 2027. Automatic, minimum and negotiated standards have distinct purposes.",route=td,cap=interval("MW",30))
    p("AU-R10","oscillations",NA,"S5.3.1a(a1)(2)(ii); determination Table 3.1",
      "The IBL-specific clauses S5.3.11–14 do not apply to a non-inverter-based load.",
      "Other Schedule 5.3 standards can still apply. Verify the plant’s actual classification.",route=td)
    p("AU-GUIDE","modelling",VERIFIED,"AEMO consultation, 19 November 2026, consultation dates",
      "AEMO published its interim connection guideline and invited comments by 17 December 2026 ahead of an update planned for early 2027.",
      "The consultation concerns a guidance document. The separately made Rule 2026 No. 10 already commenced.",route=td)
    p("IE-CH","cost_recovery",LOCAL,"EirGrid, Connection Charges and Bonds → For Demand Connections",
      "Where the least-cost connection is built, a demand customer pays 50% of that connection. Deep reinforcements are typically outside that charge.",
      "Use the applicable connection offer for alternative design, contestability and bonds. The webpage does not display an implementation date for this paragraph.",route=tr)
    p("ON-TSC","cost_recovery",VERIFIED,"Transmission System Code, 31 March 2025 compilation, §6.3.1",
      "For a customer electing transmitter-owned connection facilities, the required contribution is limited by the portion of costs not recovered through the applicable rates and economic evaluation.",
      "Check the remaining §6.3 cases, construction arrangements and subsequent amendments for the project; the compilation date does not establish its contract date.",route=tr,
      url="https://www.oeb.ca/sites/default/files/uploads/documents/regulatorycodes/2025-04/Transmission_System_Code_20250331.pdf")
    p("IE-MPID","voltage_ride_through",VERIFIED,"CRU2026145 §2 item 1 and §2.3, approved MPID 345",
      "Existing and future transmission-connected demand facilities must remain connected and stable through the specified connection-point voltage-time profile.",
      "Apply the approved compliance and derogation framework to an existing site. The CRU decision refers to the Grid Code profile; a summary alone is insufficient for testing.",route=tr)
    p("IE-MPID","restoration",VERIFIED,"CRU2026145 §2 item 3, §2.2.2 and approval §2.3",
      "Following fault clearance and recovery of voltage to 0.90 pu, restore at least 90% of pre-fault active power within 500 ms.",
      "Check the agreed implementation or derogation at an existing site. This Irish transmission requirement does not automatically apply to an embedded facility.",route=tr)
    return out
