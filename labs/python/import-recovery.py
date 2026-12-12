"""Illustrative after-clearance import restoration, lossless AC balance."""
def solve(case):
    gap = 80-case["retained_MW"]
    hold, ramp = case["hold_s"], case["return_s"]
    cap = min(gap, case["charge_MW"])
    room = case["room_kWh"]*3.6
    # Exact area under the clipped deficit, in MW seconds.
    flat = hold + ramp*(1-cap/gap) if gap else hold
    need = cap*(flat + hold + ramp)/2
    def missing(t):
        return gap*max(0,1-max(0,t-hold)/ramp)
    def energy(t):
        return cap*min(t,flat) + max(0,t-flat)*(cap+missing(t))/2
    stop = hold+ramp
    if room < need:
        lo, hi = 0, stop
        for _ in range(48):
            mid = (lo+hi)/2
            if energy(mid) < room:
                lo = mid
            else:
                hi = mid
        stop = 0 if room == 0 else hi
    trace = [[-0.5,100],[0,100],[0,100-gap],[0.2,100-gap]]
    times = [i*(hold+ramp)/160 for i in range(161)]+[hold,flat,stop]
    for t in sorted(times):
        lost = missing(t)
        if t == stop and room < need and stop > 0:
            trace.append([0.2+t, 100-lost+min(lost,cap)])
        charging = min(lost,cap) if t < stop else 0
        trace.append([0.2+t,100-lost+charging])
    return {"series":trace,"metrics":{"During dip (MW)":100-gap,
        "Post-clearance minimum (MW)":100-max(gap-cap,missing(stop)),
        "BESS energy absorbed (kWh)":min(room,need)/3.6,
        "UPS energy supplied (kWh)":gap*(0.2+hold+ramp/2)/3.6,
        "Unfilled import area after clearance (kWh)":max(0,gap*(hold+ramp/2)-min(room,need))/3.6}}

if __name__ == "__main__":
    print(solve({'retained_MW': 40, 'hold_s': 4, 'return_s': 8, 'charge_MW': 40, 'room_kWh': 120})["metrics"])
