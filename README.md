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

1. **Make a profile** the first time the app opens (name, coach or head coach, programme). No sign-in is needed for the pilot.
2. **Groups:** add each group they coach: name, school, age group, training days and time, players, and a **term plan** that sets the life-skill topic and football theme for each week.
3. **Schedule:** every week shows each group's sessions. Tap one and choose:
   - **Complete session plan**: a full session for the group's age and that week's topic, in the Khelum flow (warm-up, core activity, reflection, closing takeaway); or
   - **Pick and choose**: start empty and add activities from the library.
   Then swap, add or remove activities, change minutes, edit questions, tick **attendance**, write **notes** and **Mark as done**.
4. **Activities:** all 55 drills and fun games from the logbooks, with set-up diagrams, steps, coaching points and progressions.
5. **Dashboard:** sessions done vs due, sessions not marked, attendance, hours coached, and topics and themes covered, for today, this week, last week, this month, 90 days or any dates. A head coach with the head coach code sees every coach, with a per-coach table.
6. **Profile:** sync settings, coach code (to restore on a new phone), backup, and **Share the app** (link and QR code).
7. **Share plan** sends another coach a link that opens a copy of a session.

### Offline and sync

Everything is saved on the phone first and works with no internet. When a **sync link** and **team code** are set on the Profile page, changes go to a shared Google Sheet whenever the phone is online; the pill under the title shows "Synced", "changes waiting" or "Offline". Set-up steps: [server/SETUP.md](server/SETUP.md).

The age-group focus, outcomes and coach emphasis come from *KF_ Session topic and rules*.

## Files

- `index.html`, `app.js`: the app
- `store.js`: saving on the phone and syncing
- `server/Code.gs`, `server/SETUP.md`: the Google Sheet sync server and how to set it up
- `data/activities.js`: activities extracted from the *KF_ Logbook* documents
- `data/khelum.js`: age groups, topics (reflection questions, what to look for, takeaways) and Laws of the Game. Edit this to change the guidance.
- `img/`: set-up diagrams from the logbooks
- `manifest.webmanifest`, `sw.js`, `icons/`: make it an installable app that works offline
- `lib/qrcode.js`: QR code generator (Kazuhiko Arase, MIT licence)
- `tools/diagrams.js`: draws our own set-up diagrams (used in place of three watermarked ones): `node tools/diagrams.js`
- `tools/`: scripts used to extract the logbooks (`python3 tools/extract.py <docx folder> <out>` then `python3 tools/curate.py <out>/activities.raw.json data/activities.js`). Age-group tags per activity are set in `tools/curate.py`.
