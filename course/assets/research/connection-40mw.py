# Data Center Grid Integration · Chapters 10–13 · illustrative teaching case
# No firm credit for the 5 MW onsite generator. Limit and demand are in MW.
def screen(limit, request, relief, demand):
    return [(year, limit - base, max(0, request + base - limit),
             max(0, request + base - limit - relief)) for year, base in enumerate(demand)]
if __name__ == '__main__':
    rows = screen(105,40,25,[70,80,90,100])
    print('Year | headroom MW | relief needed MW | uncovered MW')
    for row in rows:
        print(*row, sep=' | ')
    print('Illustrative monthly distribution charge (USD)', max(10, .85*20)*1000*8.08)
    print('The upgrade is due at the start of Year 4. Any positive gap needs action sooner.')
