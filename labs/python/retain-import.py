def solve(case):
    v = min(1,case["voltage_pu"]+case["support_pu"])
    ip = (case["current_pu"]**2-case["reactive_pu"]**2)**.5
    retained = min(80,80*v*ip)
    dur = case["duration_ms"]/1000.0
    ramp = case["return_s"]
    miss = 80-retained
    series = [[-.1,100],[0,100],[0,20+retained],[dur,20+retained],[dur+ramp,100],[2.5,100]]
    return {"metrics":{"Campus during dip (MW)":20+retained,"Battery peak (MW)":miss,
            "Battery duty (kWh)":miss*(dur+ramp/2)/3.6,
            "Cessation duty (kWh)":80*(dur+ramp/2)/3.6,
            "Return rate (MW/s)":miss/ramp},"series":series}

if __name__ == "__main__":
    print(solve({'voltage_pu': 0.5, 'duration_ms': 300, 'current_pu': 1.2, 'reactive_pu': 0, 'support_pu': 0, 'return_s': 0.5})["metrics"])
