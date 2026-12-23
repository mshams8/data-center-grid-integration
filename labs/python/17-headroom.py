# Data Center Grid Integration | Mohamed Shamseldein
# Chapter 10 · Test the loss of onsite generation
# A single path has the stated active transfer limit at the studied topology, voltage and reactive demand. Imports change loading one for one. The generator offsets campus load before the trip, with no export. Dependable relief acts only after a generator trips. With no generation online, both states are identical. This screen assumes timely relief and leaves transient response, other contingencies and supply adequacy for the connection study.

def solve(case):
    # This studied path has a 1:1 sensitivity to the campus import.
    limit = case["limit_MW"]
    sensitivity = 1.0  # MW on this path per MW of campus import
    room = limit - case["other_MW"]
    load = case["campus_MW"]
    # Onsite supply offsets demand up to the campus load. No export.
    normal = max(0, load - case["onsite_MW"])
    # The relief is armed for a generator trip. With no generator online,
    # that trigger does not occur and the two states are identical.
    after = max(0, load - case["secure_MW"]) if case["onsite_MW"] else normal
    before_path = normal * sensitivity
    after_path = after * sensitivity
    return {"headroom_MW": room, "normal_import_MW": normal,
            "post_trip_import_MW": after, "before_total_MW": case["other_MW"] + before_path,
            "after_total_MW": case["other_MW"] + after_path,
            "shortfall_MW": max(0, after_path - room),
            "base_shortfall_MW": max(0, before_path - room)}

case = {
    "limit_MW": 105,
    "other_MW": 70,
    "campus_MW": 40,
    "onsite_MW": 5,
    "secure_MW": 0
}
result = solve(case)
for key, value in result.items():
    print(key, value)
