"""Tidy titles, merge duplicates, tag age groups; write data.js for the app."""
import sys, json, re

raw = json.load(open(sys.argv[1]))
OUT = sys.argv[2]

ALL = ["U8", "U10", "U12", "U13"]
YOUNG = ["U8", "U10"]
MID = ["U10", "U12", "U13"]
OLD = ["U12", "U13"]

# rawTitle pattern -> (clean title, ages, merge key)
RULES = [
    (r"Directions", "Directions", ALL),
    (r"Caterpillar", "Caterpillar", YOUNG),
    (r"Dribbling Through the Gates", "Dribbling Through the Gates", ALL),
    (r"Warm Up \+ Ball mastery", "Warm-up + Ball Mastery", ALL),
    (r"Catch The Stars", "Catch the Stars", YOUNG),
    (r"Lock and Key", "Lock and Key", ALL),
    (r"Flip the markers", "Flip the Markers", ALL),
    (r"Zig Zag", "Zig Zag Dribbling", ALL),
    (r"Speed Agility", "Speed, Agility & Quickness (SAQ)", MID),
    (r"Dinosaur Tag", "Dinosaur Tag", YOUNG),
    (r"GATES DRIBBLING", "Gates Dribbling Drill", MID),
    (r"Beating The Opponent", "Beating the Opponent", MID),
    (r"Distance gates passing \(Using both", "Distance Gates Passing (Both Feet)", MID),
    (r"Distance gates passing", "Distance Gates Passing", ALL),
    (r"Passing Through the Gates", "Passing Through the Gates", ALL),
    (r"On The Move", "Receiving On The Move", MID),
    (r"Give & Take", "Give & Take", ALL),
    (r"Pass -> Receive", "Pass, Receive and Move", MID),
    (r"Pass and support", "Pass and Support Play (3v1)", MID),
    (r"1 Vs 1 Attacking", "1v1 Attacking: Beating the Defender", MID),
    (r"2v1 progression", "2v1 to 2v2 Attacking", OLD),
    (r"Mirror Mirror", "Mirror Mirror", YOUNG),
    (r"Knee Taps", "Knee Taps", ALL),
    (r"Basic Defending Stance", "Basic Defending Stance", MID),
    (r"1v1 Defending", "1v1 Defending", MID),
    (r"2v2 Defending", "2v2 Defending", OLD),
    (r"Press, Cover, Balance", "Press, Cover, Balance", ["U13"]),
    (r"Ball Feelings", "GK Ball Feelings", ALL),
    (r"Hand Ball game", "GK Handball Game", ALL),
    (r"Different ball handling", "GK Ball Handling Techniques", MID),
    (r"Ball distribution", "GK Ball Distribution", MID),
    (r"Red Light", "Red Light, Green Light, Yellow Light", YOUNG),
    (r"Island hopping", "Island Hopping", YOUNG),
    (r"Fox Tail", "Fox Tail", ALL),
    (r"Defend your ball", "Defend Your Ball", ALL),
    (r"HAND GOAL", "Hand Goal", ALL),
    (r"Hulk Game", "The Hulk Game (Shielding)", MID),
    (r"Hand-to-Hand", "Hand-to-Hand Circle", ALL),
    (r"Opposite Ball Hold", "Opposite Ball Hold Race", ALL),
    (r"Twins", "Twins", MID),
    (r"Move the Hoops", "Move the Hoops", ALL),
    (r"IN,OUT, SPIN", "In, Out, Spin and Jump", ["U8"]),
    (r"Protect the egg", "Protect the Egg", YOUNG),
    (r"Recreational Games", "Musical Cones", YOUNG),
    (r"6 balls", "6 Balls", ALL),
    (r"Traffic jam \.", "Traffic Jam", ALL),
    (r"Traffic Jam \(Coach", "Traffic Jam (Advanced)", MID),
    (r"Avoid the cones", "Avoid the Cones", YOUNG),
    (r"Dodge & Dash", "Dodge & Dash", ALL),
    (r"Clean the House", "Dribble & Clean the House", ALL),
    (r"Dribble Snake", "Dribble Snake", ALL),
    (r"HUMAN SHIELD", "The Human Shield", MID),
    (r"THE XO", "XO Relay (Speed)", ALL),
    (r"Blind Fold", "Blindfold Ball Guiding", MID),
    (r"Piggy in the Middle", "Piggy in the Middle", MID),
]

# which life-skill topics each activity naturally supports (for suggestions)
TOPIC_HINTS = {
    "Teamwork": r"team|pair|group|chain|snake|caterpillar|twins|give|support|hand goal|clean the house|xo|hoops|hold race|lock and key|help",
    "Focus": r"command|freeze|light|direction|in, out|zig|gates|mirror|blindfold|traffic",
    "Respect": r"safe|no push|no body contact|not legs|fair|knee taps|hulk|fox tail",
    "Communication": r"communicat|call|talk|guide|help|name",
    "Leadership": r"leader|head of the snake|guide|captain|roles|press, cover",
    "Emotional Control": r"lose|loses|out|tag|win|competition|compet|penalt|forfeit|defend",
}

def norm_lines(lines):
    out, seen = [], set()
    for l in lines:
        l = re.sub(r"^\d+\.\s*", "", l).strip()
        l = l[0].upper() + l[1:] if l else l
        if l and l.lower() not in seen and len(l) > 2:
            seen.add(l.lower()); out.append(l)
    return out

merged = {}
order = []
for a in raw:
    rule = next((r for r in RULES if re.search(r[0], a["rawTitle"], re.I)), None)
    if not rule:
        print("NO RULE", a["rawTitle"]); continue
    _, title, ages = rule
    key = title
    if key in merged:
        m = merged[key]
        for c in a["categories"]:
            if c not in m["categories"]: m["categories"].append(c)
        for d in a["durations"]:
            if d not in m["durations"]: m["durations"].append(d)
        for i in a["images"]:
            if i not in m["images"]: m["images"].append(i)
        for f in ("instructions", "coaching", "progression"):
            for l in a[f]:
                if l not in m[f]: m[f].append(l) if f != "instructions" else None
        if len(" ".join(a["instructions"])) > len(" ".join(m["instructions"])):
            m["instructions"] = a["instructions"]
        if a["credit"] and a["credit"] not in m["credits"]: m["credits"].append(a["credit"])
        continue
    kind = a["kind"]
    if "Goalkeeping" in a["categories"]: kind = "Technical"
    if title in ("Mirror Mirror", "Knee Taps", "Speed, Agility & Quickness (SAQ)", "Warm-up + Ball Mastery", "GK Ball Feelings"):
        kind = "Warm-up"
    m = {
        "id": re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-"),
        "title": title, "kind": kind, "categories": list(a["categories"]),
        "ages": ages, "durations": list(a["durations"]),
        "equipment": [e.strip(" .") for e in a["equipment"]],
        "instructions": a["instructions"], "coaching": a["coaching"],
        "progression": a["progression"], "links": a["links"],
        "images": a["images"], "credits": [a["credit"]] if a["credit"] else [],
    }
    merged[key] = m; order.append(key)

# Watermarked diagrams replaced by our own drawings (tools/diagrams.js)
REPLACE_IMG = {'img/3e4061bc97c6.jpg': 'img/draw-1v1-defending.jpg', 'img/334c2f715f22.jpg': 'img/draw-2v2-defending.jpg', 'img/f081df650006.jpg': 'img/draw-2v1-2v2-attacking.jpg'}

acts = []
for k in order:
    merged[k]["images"] = [REPLACE_IMG.get(i, i) for i in merged[k]["images"]]
    m = merged[k]
    for f in ("instructions", "coaching", "progression"):
        m[f] = norm_lines(m[f])
    m["durations"] = sorted(set(m["durations"])) or [10]
    m["minutes"] = m["durations"][len(m["durations"]) // 2] if len(m["durations"]) > 1 else m["durations"][0]
    m["minutes"] = min(m["minutes"], 20)


    acts.append(m)

with open(OUT, "w") as f:
    f.write("// Generated from the Khelum logbooks (KF_ Logbook *.docx). Edit freely.\n")
    f.write("window.KHELUM_ACTIVITIES = ")
    json.dump(acts, f, indent=1, ensure_ascii=False)
    f.write(";\n")
print(len(acts), "activities")
for a in acts: print(f'{a["title"]:<40} {a["kind"]:<9} {a["minutes"]:>3} {",".join(a["ages"]):<16} {",".join(a["categories"])} | {",".join(a["topics"])}')
