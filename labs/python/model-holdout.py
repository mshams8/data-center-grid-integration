"""One balanced event, two simplified reconnection rules, one averaged R-L port.
The averaged port is solved exactly between changes in command slope.
"""
import math
def solve(case):
    v = case["voltage_pu"]
    clear = int(case["duration_ms"])
    cease = v < 0.5 and clear >= 50
    long_event = cease and clear >= 300
    # The reference settings are fixed before either prediction is tested.
    waits = [100, int(case["long_wait_ms"]) if long_event else 100, 500 if long_event else 100]
    omega = 120*math.pi
    lam = 0.195*omega/0.15
    step = 0.005
    re = math.exp(-lam*step)*math.cos(omega*step)
    im = -math.exp(-lam*step)*math.sin(omega*step)
    u = lam/(lam**2+omega**2)
    h = -omega/(lam**2+omega**2)
    def fraction(t, wait):
        if not cease or t < 50:
            return 1
        return 0.5+0.5*max(0,min(1,(t-clear-wait)/400))
    # i = d + j q, normalized so 80 MW at V = i_d = 1.
    di,qi = 1,0
    traces = [[],[],[]]
    squares = [0,0]
    for t in range(-50,clear+1201,5):
        V = v if 0 <= t < clear else 1
        base = min(1.2,1/V)
        ref = base*fraction(t,waits[2])
        truth = 80*V*di + 20*V**2
        traces[2].append([t,truth])
        for k in range(2):
            pred = 80*V*base*fraction(t,waits[k])+20*V**2
            traces[k].append([t,pred])
            if t >= clear:
                squares[k] += (pred-truth)**2
        slope = 1.25 if cease and clear+waits[2] <= t < clear+waits[2]+400 else 0
        # e' = -(lambda + j omega)e - d(i_ref)/dt
        er,ei = di-ref+slope*u,qi+slope*h
        di,qi = ref+step*slope+re*er-im*ei-slope*u,im*er+re*ei-slope*h
    return {"metrics":{"PERC1-like RMSE (MW)":math.sqrt(squares[0]/241),
            "PERC2-like RMSE (MW)":math.sqrt(squares[1]/241),
            "Reference wait (ms)":waits[2] if cease else None,
            "Reference at +300 ms (MW)":traces[2][(clear+350)//5][1]},
            "series":traces[2],"other":traces[:2]}

if __name__ == "__main__":
    print(solve({"voltage_pu":0.4,"duration_ms":200,"long_wait_ms":400})["metrics"])
