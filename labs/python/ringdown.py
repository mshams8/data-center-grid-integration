"""Forced single-mode oscillator, exact convolution with a switched sinusoid."""
import math
def solve(case):
    z = case["damping_pct"]/100
    w = 2*math.pi*case["mode_Hz"]
    f = 2*math.pi*case["forcing_Hz"]
    stop = case["stop_s"]
    a = -z*w
    b = w*math.sqrt(1-z*z)
    # Closed-form integral of exp((a+jk)t) over [0,t].
    def integ(k,t):
        if a == 0 and abs(k) < 1e-10:
            return t,0
        x,y = math.exp(a*t)*math.cos(k*t)-1,math.exp(a*t)*math.sin(k*t)
        return (a*x+k*y)/(a*a+k*k),(a*y-k*x)/(a*a+k*k)
    def on(t):
        p,q = integ(b-f,t)
        r,s = integ(b+f,t)
        return w*w/(2*b)*((r-p)*math.cos(f*t)+(q+s)*math.sin(f*t))
    series = []
    for i in range(int((stop+2)*200)+1):
        t = i/200
        # Switch at a whole cycle of the integer-Hz forcing.
        y = on(t) if t <= stop else on(t)-on(t-stop)
        series.append([t,y])
    return {"metrics":{"Free envelope ratio after 1 s":math.exp(a),
            "Free frequency (Hz)":b/(2*math.pi),
            "Peak absolute response (MW)":max([abs(y) for t,y in series])},"series":series}

if __name__ == "__main__":
    print(solve({"mode_Hz":8,"forcing_Hz":8,"damping_pct":2,"stop_s":2})["metrics"])
