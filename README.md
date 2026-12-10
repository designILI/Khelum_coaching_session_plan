# Khelum session planner

A simple web app for Khelum coaches to plan age-based football sessions.

**Public link (once GitHub Pages is on):** https://designili.github.io/khelum_coaching_session_plan/

Anyone can open it on a phone or computer with no sign-in. Coaches can install it on their home screen and it then works offline on the field.

### Turning on the public link (one time)
1. On GitHub, open the repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, branch `claude/compassionate-cannon-51xk94`, folder `/ (root)`, and press **Save**.
3. After a minute or two the site is live at the link above. Every push to that branch updates it.

When you change any file, bump `VERSION` in `sw.js` so installed copies pick up the update.

## How coaches use it

1. **Plan**: pick an age group (U8, U10, U11–U12, U13), a life-skill topic (Teamwork, Focus, Respect, Communication, Leadership, Emotional Control), a football theme and the session length.
   The app builds a session in the Khelum flow:
   1. Warm-up and connection
   2. Core activity linked to the topic
   3. Reflection and discussion (age-appropriate questions)
   4. Closing takeaway
   Swap, add or remove activities, change minutes with − / +, edit the questions and takeaway.
2. **Activities**: browse all 55 drills and fun games from the logbooks, with set-up diagrams, instructions, coaching points and progressions. Filter by age, theme and type.
3. **Saved**: plans saved on this device. Copy any plan as text for WhatsApp or email, or press **Share plan** to send a link that opens a copy of the plan for another coach (notes stay private).
5. **Share app**: a link and QR code for the planner, with steps to install it on Android and iPhone.
4. **Guide**: the session flow and the 17 Laws of the Game.

The age-group focus, outcomes and coach emphasis come from *KF_ Session topic and rules*.

## Files

- `index.html`, `app.js`: the app
- `data/activities.js`: activities extracted from the *KF_ Logbook* documents
- `data/khelum.js`: age groups, topics (reflection questions, what to look for, takeaways) and Laws of the Game. Edit this to change the guidance.
- `img/`: set-up diagrams from the logbooks
- `manifest.webmanifest`, `sw.js`, `icons/`: make it an installable app that works offline
- `lib/qrcode.js`: QR code generator (Kazuhiko Arase, MIT licence)
- `tools/diagrams.js`: draws our own set-up diagrams (used in place of three watermarked ones): `node tools/diagrams.js`
- `tools/`: scripts used to extract the logbooks (`python3 tools/extract.py <docx folder> <out>` then `python3 tools/curate.py <out>/activities.raw.json data/activities.js`). Age-group tags per activity are set in `tools/curate.py`.
