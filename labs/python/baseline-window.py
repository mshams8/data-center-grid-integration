"""Illustrative pre-event linear ramp and post-event grid demand."""
def solve(case):
    w, v, r = case['window_s'], case['last_MW'], case['ramp_MW_s']
    avg = v-r*w/2
    p = case['restored_MW']
    k = case['screen_pct']/100
    series = [[-w,v-r*w],[0,v],[0,0],[1,p],[3,p]]
    return {"series":series, "other":[[[t,k*v] for t,_ in series],[[t,k*avg] for t,_ in series]],
            "metrics":{"Window mean (MW)":avg,"Last sample (MW)":v,
            "Recovery vs last (%)":100*p/v,"Recovery vs mean (%)":100*p/avg,
            "Margin vs last (MW)":p-k*v,"Margin vs mean (MW)":p-k*avg,
            "Different decisions (1 = yes)":int((p>=k*v)!=(p>=k*avg))}}

if __name__ == "__main__":
    print(solve(dict(window_s=10, last_MW=110, ramp_MW_s=2, restored_MW=95, screen_pct=90))["metrics"])
