"""35. Did the disturbance cause the entire drop?
The drift is identical in both runs by construction. A nonlinear control change can invalidate this subtraction. Settle and repeat before drawing conclusions."""
import math
def solve(case):
    tau, t0, step = case['tau_s'], case['event_s'], case['drop_MW']
    def drift(t):
        return 10 * math.exp(-t/tau)
    p, b, z = [], [], []
    for i in range(501):
        t = i/100
        base = 100 + drift(t)
        b.append([t, base])
        z.append([t, 100])
        p.append([t, base - (step if t >= t0 else 0)])
    return {'metrics':{'Initial error at event (MW)':drift(t0),'Apparent drop (MW)':step+drift(t0)-drift(t0+1),'Paired drop (MW)':step},'series':p,'other':[b,z]}

if __name__ == "__main__":
    print(solve({'tau_s': 1.0, 'event_s': 1.0, 'drop_MW': 5.0})["metrics"])
