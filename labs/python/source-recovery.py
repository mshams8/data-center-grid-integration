def solve(case):
    x = 1.0 / case["strength"]
    s = []
    for i in range(201):
        t = i / 100.0
        e = .85 + .15*min(1,t/.4)
        ip = .2 + .8*min(1,t/case["return_s"])
        v = (e*e-(x*ip)**2)**.5 + x*case["support_pu"]
        s.append([t,v])
    return {"metrics":{"Minimum during recovery (pu)":min(v for t,v in s),"At 1 s (pu)":s[100][1],
            "Margin at 1 s (pu)":s[100][1]-case["threshold_pu"],
            "At 2 s (pu)":s[-1][1],"Peak (pu)":max([p[1] for p in s])},"series":s}

if __name__ == "__main__":
    print(solve({'strength': 3, 'support_pu': 0, 'return_s': 0.6, 'threshold_pu': 0.95})["metrics"])
