"""Extract activities from Khelum logbook .docx files into JSON + images."""
import sys, os, re, json, io, hashlib
import docx
from docx.oxml.ns import qn
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(os.path.join(OUT, "img"), exist_ok=True)

FILES = {
    "KF_ Logbook for Ball Mastery.docx": "Ball Mastery",
    "KF_ Logbook for Dribbling.docx": "Dribbling",
    "KF_ Logbook for Passing and Receving.docx": "Passing & Receiving",
    "KF_ Logbook for Attacking.docx": "Attacking",
    "KF_ Logbook for Defending.docx": "Defending",
    "KF_ Logbook for Goal Keeper.docx": "Goalkeeping",
    "KF_ Logbook for Fun Games.docx": "Fun Games",
}

SECTION_RE = [
    ("coaching", re.compile(r"^(coaching\s*(points?|tips?)|feedbacks?|note|kindly remember|important to note|objective)\b.*?[:\-]*\s*(.*)$", re.I)),
    ("progression", re.compile(r"^(progressions?)( for [^:\-]*)?( if needed)?\s*[:\-]*\s*(.*)$", re.I)),
    ("instructions", re.compile(r"^(instructi\w*|instructions|procedure|how to play|setup|set\s*-\s*up|starting the game|forming the chain|winning the round|rotating roles|fun veration|3v1 instructions)\s*[:\-]*\s*(.*)$", re.I)),
]

def clean(s):
    s = s.replace(" ", " ").replace("\t", " ")
    s = re.sub(r"^[\s●•✅\-\*]+", "", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s

def parse_header(cells):
    title, dur, equip = cells[0], "", ""
    for c in cells[1:]:
        if re.search(r"(duration|minutes)", c, re.I):
            dur = c
        elif re.search(r"equip", c, re.I):
            equip = c
    m = re.search(r"(\d+)", dur)
    minutes = int(m.group(1)) if m else None
    equip = re.sub(r"^equip\w*\s*[:\-]*\s*", "", equip, flags=re.I).strip()
    equip = [e.strip().lower() for e in re.split(r"[,;]", equip) if e.strip()]
    return title, minutes, equip

def parse_title(raw):
    t = clean(raw)
    kind = "Technical"
    if re.match(r"^(fun\s*game)", t, re.I): kind = "Fun Game"
    elif re.match(r"^warm\s*ups?", t, re.I): kind = "Warm-up"
    elif re.match(r"^activity", t, re.I): kind = "Warm-up"
    t = re.sub(r"^(fun\s*game|technical|tech|warm\s*ups?|activity|nical)[\s_\-\d]*(\([^)]*\))?\s*[:\-]?\s*", "", t, flags=re.I)
    t = re.sub(r"^activity\s*\d*\s*:?\s*", "", t, flags=re.I)
    notes = []
    for m in re.findall(r"\(([^)]*)\)?", t):
        notes.append(m)
    credit = ""
    for n in notes:
        if re.search(r"coach|ashmita|marmit|taanam|mevan|uzal|mangala|prateek|prayrit|jigmee|abhinash|sadeep|gyalon", n, re.I):
            credit = re.sub(r"^coach\s*", "", n.strip(), flags=re.I).strip()
    t = re.sub(r"\((coach[^)]*|ashmita|marmit|taanam[^)]*|mevan|uzal[^)]*|coach marmit)\)?", "", t, flags=re.I)
    t = re.sub(r",?\s*mario\b", "", t, flags=re.I)
    t = re.sub(r"\blink\b", "", t, flags=re.I)
    t = re.sub(r"\(\s*(FOR GRADE[^)]*)\)", "", t, flags=re.I)
    t = re.sub(r"\s+", " ", t).strip(" .,:-_")
    return kind, t, credit

def table_images(table, part):
    blips = table._tbl.xpath(".//a:blip")
    out = []
    for b in blips:
        rid = b.get(qn("r:embed"))
        if rid and rid in part.related_parts:
            out.append(part.related_parts[rid].blob)
    return out

def save_image(blob):
    h = hashlib.sha1(blob).hexdigest()[:12]
    name = f"img/{h}.jpg"
    path = os.path.join(OUT, name)
    if not os.path.exists(path):
        im = Image.open(io.BytesIO(blob))
        if im.mode in ("RGBA", "LA", "P"):
            im = im.convert("RGBA")
            bg = Image.new("RGB", im.size, (255, 255, 255))
            bg.paste(im, mask=im.split()[-1])
            im = bg
        else:
            im = im.convert("RGB")
        im.thumbnail((900, 900))
        im.save(path, "JPEG", quality=78, optimize=True)
    return name

activities, seen = [], {}
for fname, cat in FILES.items():
    d = docx.Document(os.path.join(SRC, fname))
    pending_coach = None
    for t in d.tables:
        rows = []
        for r in t.rows:
            cells = []
            for c in r.cells:
                tx = c.text.strip()
                if tx not in cells:
                    cells.append(tx)
            rows.append(cells)
        header = rows[0]
        # tables that are only coaching points belong to previous activity
        if len(rows) == 1 and len(header) == 1 and re.match(r"coaching", header[0], re.I):
            if activities:
                lines = [clean(x) for x in header[0].splitlines()[1:] if clean(x)]
                for l in lines:
                    if l not in activities[-1]["coaching"]:
                        activities[-1]["coaching"].append(l)
            continue
        title_raw, minutes, equip = parse_header(header)
        kind, title, credit = parse_title(title_raw)
        sec = {"instructions": [], "coaching": [], "progression": []}
        links = []
        body = []
        for r in rows[1:]:
            for c in r:
                if c in header: continue
                body.append(c)
        cur = "instructions"
        for block in body:
            for line in block.splitlines():
                l = clean(line)
                if not l: continue
                if re.match(r"^set\s*-?\s*up\s*[:\-]*$", l, re.I):
                    cur = "instructions"; continue
                if re.match(r"^of 1 v 1", l, re.I): continue
                l = re.sub(r"^up the grid", "Set up the grid", l)
                l = re.sub(r"^Set First,", "First,", l)
                urls = re.findall(r"https?://\S+", l)
                if urls:
                    links += urls; continue
                if re.fullmatch(r"(link|ex:.*video)", l, re.I): continue
                matched = False
                for name, rx in SECTION_RE:
                    m = rx.match(l)
                    if m:
                        cur = name; matched = True
                        rest = clean(m.groups()[-1] or "")
                        if name == "coaching" and re.match(r"^(note|kindly remember|important to note|objective)", l, re.I) and rest == "":
                            pass
                        if rest and len(rest) > 2:
                            sec[cur].append(rest)
                        break
                if not matched:
                    sec[cur].append(l)
        imgs = [save_image(b) for b in table_images(t, d.part)]
        ages = []
        grade = re.search(r"(grade[^)|]*|U\d+\s*-\s*U\d+|\(U\d+\))", title_raw, re.I)
        key = re.sub(r"[^a-z0-9]", "", title.lower())
        sig = key + "|" + "|".join(sec["instructions"][:3])
        if sig in seen:
            a = seen[sig]
            if cat not in a["categories"]: a["categories"].append(cat)
            if minutes and minutes not in a["durations"]: a["durations"].append(minutes)
            for i in imgs:
                if i not in a["images"]: a["images"].append(i)
            continue
        a = {
            "id": key[:40] + "-" + str(len(activities)),
            "title": title, "kind": kind, "categories": [cat],
            "durations": [minutes] if minutes else [], "equipment": equip,
            "instructions": sec["instructions"], "coaching": sec["coaching"],
            "progression": sec["progression"], "links": links, "images": imgs,
            "credit": credit, "rawTitle": clean(title_raw),
        }
        seen[sig] = a
        activities.append(a)

json.dump(activities, open(os.path.join(OUT, "activities.raw.json"), "w"), indent=1, ensure_ascii=False)
for a in activities:
    print(f'{a["id"]:<45} {a["kind"]:<10} {",".join(a["categories"]):<28} {a["durations"]} imgs={len(a["images"])} | {a["rawTitle"]}')
print(len(activities))
