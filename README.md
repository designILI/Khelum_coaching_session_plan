# Khelum session planner

A simple web app for Khelum coaches to plan age-based football sessions.

Open `index.html` in a browser (or host the folder on any static host, e.g. GitHub Pages). No install or build needed; it works on phones.

## How coaches use it

1. **Plan**: pick an age group (U8, U10, U11–U12, U13), a life-skill topic (Teamwork, Focus, Respect, Communication, Leadership, Emotional Control), a football theme and the session length.
   The app builds a session in the Khelum flow:
   1. Warm-up and connection
   2. Core activity linked to the topic
   3. Reflection and discussion (age-appropriate questions)
   4. Closing takeaway
   Swap, add or remove activities, change minutes with − / +, edit the questions and takeaway.
2. **Activities**: browse all 55 drills and fun games from the logbooks, with set-up diagrams, instructions, coaching points and progressions. Filter by age, theme and type.
3. **Saved**: plans saved on this device. Copy any plan as text to share on WhatsApp or email.
4. **Guide**: the session flow and the 17 Laws of the Game.

The age-group focus, outcomes and coach emphasis come from *KF_ Session topic and rules*.

## Files

- `index.html`, `app.js`: the app
- `data/activities.js`: activities extracted from the *KF_ Logbook* documents
- `data/khelum.js`: age groups, topics (reflection questions, what to look for, takeaways) and Laws of the Game. Edit this to change the guidance.
- `img/`: set-up diagrams from the logbooks
- `tools/diagrams.js`: draws our own set-up diagrams (used in place of three watermarked ones): `node tools/diagrams.js`
- `tools/`: scripts used to extract the logbooks (`python3 tools/extract.py <docx folder> <out>` then `python3 tools/curate.py <out>/activities.raw.json data/activities.js`). Age-group tags per activity are set in `tools/curate.py`.
