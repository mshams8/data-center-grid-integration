def solve(case):
    v = case["voltage_pu"]
    d = case["delay_ms"]
    t = case["duration_ms"]
    delay = d + 400*v
    hit = v < 0.8 and t + 1e-8 >= delay
    curve = [[x, min(.8,(x-d)/400.0)] for x in range(int(d),801,5)]
    return {"metrics":{"Input ceases (1 = yes)":int(hit),
            "Timer (ms)":delay if v < .8 else None,
            "Time margin (ms)":delay-t if v < .8 else None}, "series":curve}

if __name__ == "__main__":
    print(solve({'voltage_pu': 0.55, 'duration_ms': 270, 'delay_ms': 50})["metrics"])
