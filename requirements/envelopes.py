"""Draw the ERCOT voltage and frequency duration bands from the cited guide."""
import html
from provisions import TX
# Each tuple gives displayed limits, minimum time in seconds or a named category, and source notation.
VOLTAGE = {
    "ERCOT guide": [(0,.35,.15,"V < 0.35"),(.35,.5,.25,"0.35 ≤ V < 0.50"),(.5,.8,.5,"0.50 ≤ V < 0.80")]
}
FREQUENCY = {
    "ERCOT guide": [(56.5,57.5,"may trip","f < 57.5"),(57.5,58.8,299,"57.5 ≤ f < 58.8"),(58.8,61.2,"continuous","58.8 ≤ f ≤ 61.2"),(61.2,63,299,"61.2 < f ≤ 63"),(63,63.5,"may trip","f > 63")]
}
colors={.15:"#d6eaf5",.16:"#b6d7ec",.25:"#8fc4da",.5:"#54a5bd",10:"#f0d69f",299:"#8fc4da","0 s":"#eeeeee","may trip":"#eeeeee","continuous":"#88c9ae"}
def label(value):
    if value=='continuous': return "Continuous"
    if value=='may trip': return "May trip"
    return f"{value} s" if isinstance(value,(int,float)) else value
def chart(key,title,groups,axis,ticks,note):
    x0,x1=153,748
    lo,hi=ticks[0],ticks[-1]
    coord=lambda x:x0+(x-lo)/(hi-lo)*(x1-x0)
    svg=['<svg class="duration-plot" viewBox="0 0 770 174" role="img" aria-labelledby="'+key+'-title '+key+'-desc"><title id="'+key+'-title">'+html.escape(title)+'</title><desc id="'+key+'-desc">The coloured bands show the minimum duration in each band. The adjacent table gives all values and exact boundaries.</desc>']
    table=[]
    for j,(group,segs) in enumerate(groups.items()):
        y=24+49*j
        svg.append(f'<text x="6" y="{y+22}" font-weight="600">{group}</text>')
        for a,b,v,txt in segs:
            x,w=coord(a),coord(b)-coord(a)
            svg.append(f'<rect x="{x:.2f}" y="{y}" width="{w:.2f}" height="36" fill="{colors[v]}" stroke="#34505d" stroke-width="1"/>')
            if w>48 or v=="0 s":
                svg.append(f'<text x="{x+w/2:.2f}" y="{y+23}" font-size="13" text-anchor="middle">{label(v)}</text>')
            elif v=="may trip":
                svg.append(f'<text x="{x+w/2:.2f}" y="{y+15}" font-size="12" text-anchor="middle">May<tspan x="{x+w/2:.2f}" dy="13">trip</tspan></text>')
            else:
                svg.append(f'<text x="{x+w/2:.2f}" y="{y+23}" font-size="11" text-anchor="middle">{label(v)}</text>')
            table.append(f'<tr><th scope="row">{group}</th><td>{html.escape(txt)}</td><td>{label(v)}</td></tr>')
    for val in ticks:
        x=coord(val)
        svg.append(f'<path d="M{x:.2f} 114 v7" stroke="#34505d"/><text x="{x:.2f}" y="136" font-size="12" text-anchor="middle">{val:g}</text>')
    svg.append(f'<text x="439" y="161" text-anchor="middle">{html.escape(axis)}</text></svg>')
    return f'<figure id="{key}"><h3>{html.escape(title)}</h3><div class="scroll-graph" role="region" tabindex="0" aria-label="Scrollable {html.escape(title)}">'+''.join(svg)+'</div><figcaption>'+note+'</figcaption><details><summary>Read the exact values as a table</summary><table><thead><tr><th>Instrument</th><th>Band</th><th>Minimum time</th></tr></thead><tbody>'+''.join(table)+'</tbody></table></details></figure>'
def render(*unused):
    return '<section id="plots"><h2>Reading an operating envelope</h2><p>These two tables from the ERCOT guide describe different disturbances. Check the connection class, measurement point and exceptions before using either table.</p>'+chart('voltage-comparison','Low-voltage ride-through',VOLTAGE,'Terminal voltage (per unit)',[0,.2,.35,.5,.7,.8],'Shown for the low-voltage domain below 0.80 pu.')+chart('frequency-comparison','Frequency ride-through',FREQUENCY,'Frequency (Hz)',[56.5,57.5,58.8,60,61.2,63,63.5],'The displayed range is clipped at its ends. The table gives the exact bands.')+f'<p><a href="{TX}">ERCOT Nodal Operating Guides, §§2.6.4 and 2.15, Tables A</a></p></section>'
