"""Build a searchable, offline-capable register from reviewed public instruments."""
import csv, html, json, re
from pathlib import Path
from html.parser import HTMLParser
ROOT=Path(__file__).resolve().parent
BOOK=ROOT.parent
from bs4 import BeautifulSoup
soup=BeautifulSoup((BOOK/"references.html").read_text("utf8"),"html.parser")
refs={}
for paragraph in soup.select("p"):
    match=re.match(r"\[(\d+)\]",paragraph.get_text(strip=True))
    link=paragraph.select_one("a[href^=http]")
    if match and link:
        refs[int(match[1])]=link["href"]
fields=["voltage_ride_through","frequency_ride_through","ramp_rate","restoration","demand_variability","oscillations","power_quality","reactive_power","modelling","commissioning","monitoring","resource_adequacy","annual_energy","cost_recovery"]
unknown="Not verified for this instrument."
rows=[]
def add(j,a,i,status,date,scope,threshold,src,locator,**facts):
    assert set(facts)<=set(fields)
    rows.append(dict(jurisdiction=j,authority=a,instrument=i,status=status,effective_date=date,applicability=scope,
        voltage_capacity_thresholds=threshold,**{key:facts.get(key,unknown) for key in fields},
        primary_source=refs[src] if isinstance(src,int) else src,locator=locator,last_verification="2026-12-09"))
draft="Proposal or filing"; code="Issued code or decision"; advice="Guidance or stakeholder material"
add("Ontario","IESO","Market rule amendment MR-00497-R00",draft,"No effective date established by this filing.",
    "Proposed provisions for large computational load facilities; transmission and embedded facilities have different provisions.","Read the facility definition, point of connection and transitional clauses.",
    "https://www.ieso.ca/-/media/Files/IESO/Document-Library/engage/large-computational-loads/Large-computational-loads-proposal.pdf","Proposed Appendix 4.3, transmission curve pp. 4–5 and category 17 (Load Ramping), printed p. 7.",
    ramp_rate="Proposal for self-initiated and dispatch-driven changes in either direction. The facility must be capable of controlling below 20 MW/min, with a maximum change of 5 MW in any 15 seconds. The proposed default setting is 20 MW/min or lower unless IESO approves a higher value. IESO may require lower or staggered ramps for synchronized sites. The limits are not intended to constrain system-event responses such as voltage or frequency excursions, UPS transfer and restoration, or remedial action, unless the relevant program explicitly requires it.",
    voltage_ride_through="On the proposed transmission curve, 0.50 to below 0.80 nominal voltage corresponds to 0.5 s. Apply the load-response and exception clauses as well.",
    frequency_ride_through="Check the frequency-duration bands and associated consumption behaviour.",
    restoration="Review the applicable recovery interval following return to the stated voltage band.",
    oscillations="Categories 13–14 address periodic load and interactions. A submitted profile needs assessment.",
    demand_variability="Compare the residual periodic variation at the connection point against the applicable draft provision.")
add("Ontario","Ontario Energy Board","Transmission System Code",code,"Use the amendments and effective dates in the OEB register.",
    "Transmitter connections and eligible customer contributions.","Connection and work classification determine treatment.",67,"Sections 6.3 and 6.5; associated amendments.",
    cost_recovery="Identify the connection facilities, expansion, customer contribution and financial security under the applicable code and agreement.")
add("NERC jurisdictions","NERC / applicable approval authority","Foundational computational load standards petition",draft,"Filed 16 November 2026; this petition establishes no compliance date.",
    "Qualifying computational load owners and operators, with jurisdiction-specific approval and implementation.","Petition describes at least 50 MW total connected load through equipment at 100 kV or above, subject to its scope.",
    "https://www.nerc.com/globalassets/who-we-are/legal--regulatory/filings--orders/nerc-filings-to-ferc/2026/petition-for-approval-of-foundational-large-load-standards_signed.pdf","Petition and attached CLO-001-1, CLO-002-1 and PRC-030-1; consult the implementation plans.",
    modelling="CLO-001-1 covers model and study data. Scope the needed studies with the planning entity.",
    monitoring="Operational communications/data and disturbance monitoring are addressed in the other filed standards. Check the entity and requirement.")
add("ERCOT","ERCOT","Nodal Operating Guide",code,"1 December 2026 edition.","Large computational loads covered by the respective operating-guide sections.",
    "Determine applicability separately for each provision; the planning-study threshold is a different test.",65,"§2.6.4 frequency and §2.15 voltage; apply exceptions only where the section provides one.",
    voltage_ride_through="Use §2.15 for the applicable voltage-time envelope, recovery obligations and exceptions.",
    frequency_ride_through="Use the large computational load provisions of §2.6.4.")
add("PJM","PJM / FERC","Fast Energization tariff filing ER27-531",draft,"Filed 16 November 2026. Consult the docket for subsequent orders and dates.",
    "Proposed large-load transmission service and study process; retail service terms depend on the utility.","Check the filed service category.",
    68,"Cover filing and proposed tariff attachments.",
    modelling="Requested service, load level and supply configuration affect the proposed studies.",
    cost_recovery="Compare requested service, contracting entity and transmission charges with the serving utility’s retail obligations.")
add("PJM","Ohio Power Company / PUCO","Schedule DCT",code,"November 2026 tariff compilation; check the applicable service agreement.",
    "Qualifying data-center load in AEP Ohio territory.","See Schedule DCT applicability and aggregation provisions.",34,"P.U.C.O. No. 22, sheets 223-3–223-6.",
    cost_recovery="The minimum billing demand, contract ramp, security and early termination terms allocate under-use exposure. Chapter 11 works the example.")
add("MISO","MISO Planning Advisory Committee","PAC-2024-1, large-load interconnection requirements",advice,"Stakeholder feedback dated 25 February 2026.",
    "Stakeholder proposal for regional planning of large load additions.","Use the later approved planning documents for binding thresholds.",
    "https://www.misoenergy.org/engage/stakeholder-feedback/2026/pac-definition-of-large-load-proposal-and-requirements-pac-2024-1-20260225/","Meeting material and formal feedback request.",
    modelling="Identify the proposed information and screening needs before consulting the governing planning document.")
add("European Union","European Commission / relevant system operator","Regulation (EU) 2016/1388, Demand Connection Code",code,"Entered into force 7 September 2016; check article-specific application and national implementation.",
    "New transmission-connected demand facilities, distribution facilities/systems, and specified demand-response units. Existing installations have distinct applicability rules.","Articles 3–4 determine scope; voltage level alone is insufficient.",
    "https://eur-lex.europa.eu/eli/reg/2016/1388/oj","Arts. 3–4 and 12–15; Title IV compliance.",
    voltage_ride_through="Art. 13 specifies voltage operating ranges for covered installations. Check the relevant synchronous area.",
    frequency_ride_through="Art. 12 sets frequency ranges and durations by synchronous area.",
    reactive_power="Art. 15 establishes reactive power capability provisions for transmission-connected facilities.",
    commissioning="Use the operational notification and compliance procedures for the covered connection class.")
add("Great Britain","NESO / Ofgem","Grid Code change GC0104",code,"Implemented modification. Confirm the consolidated code issue for a new application.",
    "GB implementation of the Demand Connection Code for affected demand facilities and distribution systems.","Use the definitions and connection agreement for the site.",
    "https://www.neso.energy/industry-information/codes/gc/modifications/gc0104-eu-connection-codes-gb-implementation-demand-connection-code","GC0104 decision and approved legal text.",
    commissioning="Map the facility to the connection and compliance requirements in the consolidated GB code.")
add("Ireland","Commission for Regulation of Utilities","CRU/2025236 large energy user connection policy",code,"Decision issued 12 December 2025.",
    "New data-center connections under the decision, with obligations by maximum import capacity (MIC).","1 to below 10 MVA and 10 MVA or above have different supply obligations.",
    "https://cruie-live-96ca64acab2247eca8a850a7e54b-5b34f62.divio-media.com/documents/CRU2025236_Large_Energy_User_connection_policy_decision_paper.pdf","§§3.4–3.5, pp. 61 and 69; examine scope and exceptions.",
    resource_adequacy="At 10 MVA or above, cover MIC with derated, separately connected and metered dispatchable generation or storage under the decision.",
    annual_energy="For covered sites, show how additional renewable electricity in Ireland will meet at least 80% of annual demand within six years of energization.")
add("Ireland","EirGrid","Transmission demand connection charges",code,"Use the applicable offer and charging statement.",
    "Transmission demand customers.","Project-specific design and MIC.",33,"Connection charging methodology, least-cost design and bonds.",
    cost_recovery="Under the cited least-cost design, the customer pays 50% of chargeable connection works. Alternative designs and deep reinforcement have different treatment.")
add("Germany","German transmission system operators","Technical requirements for connecting data centers",advice,"Position paper of 16 October 2026.",
    "Data centers connecting to high- and extra-high-voltage networks.","Read alongside VDE-AR-N 4120/4130 and the project agreement.",
    "https://www.netztransparenz.de/de-de/%C3%9Cber-uns/Studien-und-Positionspapiere/Technische-Anforderungen-f%C3%BCr-den-Anschluss-von-Rechenzentren-16102026","Four-TSO position paper, pp. 3–4 and sections 2.6–2.6.3, printed p. 10.",
    ramp_rate="The position paper calls for smooth changes at the grid connection during normal operation, startup and shutdown. Section 2.6.3 calls for the network operator to specify the ramp for starting or stopping computing workloads or their power consumption. Section 2.6.1 gives a distinct 10-second limit on sudden demand changes.",
    frequency_ride_through="Discuss grid-compatible behaviour during frequency changes.",
    voltage_ride_through="Review behaviour during grid faults.",restoration="Assess prompt restoration of active demand after clearance.",
    reactive_power="Describe reactive power control.",demand_variability="Assess short-duration changes in power.")
add("Netherlands","Autoriteit Consument & Markt","Alternative transport rights on regional networks",code,"In force 1 April 2025 in the cited ACM summary.",
    "Eligible flexible large users with a regional connection or application.","Regional time-block product; distinguish national-network products.",
    "https://www.acm.nl/system/files/documents/overzicht-netcongestiemaatregelen-acm.pdf","ACM overview dated 30 April 2025, §2.3.",
    demand_variability="Transport entitlement is confined to time blocks agreed with the regional operator.",
    cost_recovery="The user pays for the contracted hours under this product. Establish which tariff and transport right apply to the site.")
add("Australia","Australian Energy Market Commission","National Electricity Rules, Schedule 5.3",code,"Check the NER version and access standard that apply at the connection date.",
    "Customer load connections within the National Electricity Market, subject to the Rules.","Obtain connection-specific access standards and negotiated terms.",
    "https://energy-rules.aemc.gov.au/ner/851/969828","Schedule 5.3, technical connection requirements for loads.",
    power_quality="Check harmonic and voltage-fluctuation provisions in the schedule and the negotiated performance standard.",
    reactive_power="Check power factor and reactive demand at the point of connection.")
add("Australia","Australian Energy Market Operator","Interim guideline for connection of inverter-based loads",advice,"Consultation issued 19 November 2026; submissions close 17 December 2026. A consultation deadline is not an effective date.",
    "Proponents and connecting networks studying inverter-based demand.","Confirm the scope of the current notice and connection agreement.",
    "https://www.aemo.com.au/consultations/current-and-closed-consultations/interim-guideline-for-connection-of-inverter-based-loads","Consultation and downloadable technical material.",
    modelling="Use the guideline as a study and information source alongside the applicable access standard.")
add("Singapore","SP Group / Energy Market Authority","How to Apply for Electricity Connection",advice,"November 2026 edition.",
    "Applicants requesting electricity connection; obligations differ by supply class.","Confirm the chosen connection scheme and contracted capacity.",73,"Connection schemes, transmission charges and Appendix 35.",
    cost_recovery="Check charges for intake facilities, dedicated works and recurring contracted capacity against the offer.")
add("Saudi Arabia","Saudi Electricity Regulatory Authority / National Grid SA","Saudi Arabian Grid Code",code,"May 2026 updated version.",
    "Direct transmission users within the code’s scope.","Verify connection level and demand-facility classification.",74,"Chapter 2, especially §§2.4 and 2.13.",
    modelling="Grid impact studies and applicant information depend on the proposed connection.",
    commissioning="Agree on connection evidence and tests with the transmission service provider.")
add("Saudi Arabia","Saudi Electricity Regulatory Authority","Electricity Service Guide",code,"Use the current schedule and the customer offer.",
    "Transmission-level applicants.","Consult the fee category for the site.",75,"Transmission connection fees, table 3.",
    cost_recovery="Separate study and engineering fees from the price of works in the connection offer.")
add("United Arab Emirates","Abu Dhabi Department of Energy","Electricity Transmission Code, version 3.0",code,"2022 version examined; confirm latest issue with the licensee.",
    "Abu Dhabi transmission system users; other emirates need their own instruments.","Confirm class and connection voltage with the transmission licensee.",
    "https://www.doe.gov.ae/-/media/Project/DOE/Department-Of-Energy/Media-Center-Publications/Codes/2022Electricity-Transmission-Code-Version-30.pdf","Connection Conditions and Planning Code; identify the user class before applying technical limits.",
    modelling="Use the Planning Code data schedules for the applicable user.",
    commissioning="Check the connection conditions and the project agreement for pre-energization evidence.")
