"""Lab 41. Single-point calculation. Times in milliseconds. Illustrative settings only."""
def protection(ms, kind='swell', duration=160):
    """Return input (pu or Hz), rule 1 MW, rule 2 MW and online percent for rule 2."""
    assert kind in ('swell', 'low', 'high') and 40 <= duration <= 320
    active = 0 <= ms < duration
    if kind == 'swell':
        signal = 1.16 if active else 1.08 if duration <= ms < duration+150 else 1.0
        command = 80
    else:
        signal = (59 if kind == 'low' else 61) if active else 60
        command = 80 + 5*(signal-60)
    share = 1.0
    if min(ms, duration) >= 100:
        share = 0.5
        if kind == 'swell':
            share += min(400, max(0, ms-duration-150-100))/800
    return signal, 20+command, 20+share*command, 100*share

if __name__ == '__main__':
    for kind in ('swell','low','high'):
        for ms in (-50,0,100,160,310,410,610,810):
            print(kind, ms, *protection(ms, kind))

