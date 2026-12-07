"""Single-path planning screen, companion to Chapters 10–13.
Run with Python 3. Change the five values below to explore your project.
All power inputs are whole MW. The screen stops before the upgrade.
"""
REQUEST = 40
OPENING_HEADROOM = 35  # Book case: 105 MW path limit less 70 MW other demand
OTHER_LOAD_GROWTH = 10  # MW per year
GUARANTEED_REDUCTION = 25
UPGRADE_YEAR = 4  # Opening is Year 0. Upgrade enters service at the start of this year.


def screen(limit, request, relief, demand):
    """Return year, headroom, required relief and uncovered MW for each year."""
    if request <= 0 or not 0 <= relief <= request:
        raise ValueError("Use a positive request and a reduction from zero to the request.")
    rows = []
    for year, other in enumerate(demand):
        headroom = limit - other
        required = max(0, request - headroom)
        rows.append((year, headroom, required, max(0, required - relief)))
    return rows


def plan(request, opening_headroom, growth, relief, upgrade_year):
    """Use the same five inputs as the interactive planner, with no firm onsite credit."""
    if any(type(x) is not int or x < 0 or x > 10000
           for x in (request, opening_headroom, growth, relief)):
        raise ValueError("Enter whole MW from zero to 10,000.")
    if type(upgrade_year) is not int or not 1 <= upgrade_year <= 10:
        raise ValueError("Upgrade year must be a whole number from 1 to 10.")
    # Existing demand is already deducted. Only future growth consumes headroom here.
    return screen(opening_headroom, request, relief, [y * growth for y in range(upgrade_year)])


if __name__ == '__main__':
    rows = plan(REQUEST, OPENING_HEADROOM, OTHER_LOAD_GROWTH, GUARANTEED_REDUCTION, UPGRADE_YEAR)
    print('Year | headroom MW | relief needed MW | uncovered MW')
    for row in rows:
        print(*row, sep=' | ')
    first = next((row for row in rows if row[3]), None)
    if first:
        print('First gap:', first[3], 'MW in Year', first[0])
    elif rows[-1][2]:
        print('Curtailment needed, up to', rows[-1][2], 'MW.')
    else:
        print('No curtailment needed for this path before the upgrade.')
    if rows[-1][1] < 0:
        print('Other customers alone exceed this limit by', -rows[-1][1], 'MW in the last year.')
    print('Upgrade due at the start of Year', UPGRADE_YEAR)
    print('Illustrative screen only. Further studies are needed for connection approval.')
