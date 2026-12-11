# Khelum Huddle: design review

A review of the coach app in the style of [Impeccable](https://github.com/pbakaus/impeccable): its critique and audit commands, its rules, and its list of "AI slop" patterns. The point of view is a product designer who builds apps for sports clubs, in the spirit of club apps such as Boston Legacy FC and Como 1907.

Reviewed on 10 Dec 2026, against the demo data on a 400 px phone screen.

## The short version

The app already does the hard part: one column, big touch targets, plain words, and an order that matches a coach's day (Home, Grids, Session, Plan). What held it back was looks. It looked like a template, not a club:

- six bright colours all competing;
- a coloured icon tile beside every heading;
- a coloured stripe down the side of most cards;
- a different gradient on each session type.

Pro club apps do the opposite. They pick one club colour and one accent, show fixtures you can read in a second, use the same big condensed numbers everywhere, and hold colour back for things that matter: live, done, late.

The new direction is **matchday clarity**:

| | Before | After |
|---|---|---|
| Brand | White bar with a five-colour stripe | Khelum navy bar with a single amber rule |
| Main action | Orange button with a 3D shadow | Amber button with navy text (contrast about 8:1) |
| Helper (AI) | Purple gradient button | Navy button with an amber spark |
| Selection | Green, purple or orange, depending on the screen | Always navy |
| Green | Used for headings, chips, cards and selection | Only for done, live or progress |
| Session list | A kind icon tile, then "Tomorrow" | A fixture date block (FRI / 11 / DEC), then the time |
| Session header | Three different gradients | Solid navy, with the chosen type in amber |
| Headings | An icon in a rounded tile | A small icon in colour, no tile |
| Cards | Coloured side and top stripes | A clean white card; status shown as a pill |
| Role card | "YOU ARE SIGNED IN AS" eyebrow, then the role | "You're the **Driver**" in one line |
| Numbers | Mixed widths | Tabular figures in counts, dates and scores |

## Heuristic scores (0 to 4)

These are Nielsen's ten heuristics, as Impeccable's critique uses them, scored on the version before these changes.

| # | Heuristic | Score | Notes |
|---|---|---|---|
| 1 | Visibility of system status | 3 | Session status pills, a "Demo" pill and a setup checklist are good. Saving gives a toast, but sync state on a weak network is not shown when online. |
| 2 | Match with the real world | 4 | Coach words (grids, game day, coaching points), not app words. |
| 3 | User control and freedom | 3 | Back links everywhere, and removing items in the planner is easy. No undo after deleting a role or person; only a confirm. |
| 4 | Consistency and standards | 2 | **Main issue.** The same meaning had different colours: selection was green on chips, purple in the planner and orange in the session header. Five tab colours fought each other. |
| 5 | Error prevention | 3 | Required fields, a check on the email format, CSV preview. Dates can still be set with the end before the start. |
| 6 | Recognition rather than recall | 3 | Icons and labels together, last choices kept. The session kind was only shown as an icon tile with no word. |
| 7 | Flexibility and efficiency | 3 | Talk or type to the helper, CSV import, programme strip for admins. No quick "mark all here" on attendance. |
| 8 | Aesthetic and minimalist design | 2 | **Main issue.** Every heading had a tile, most cards had a stripe, the role card had an eyebrow and a big tile. It was busy before any content. |
| 9 | Help users recover from errors | 3 | Errors name the problem in plain words. Some still don't say what to do next. |
| 10 | Help and documentation | 3 | The setup checklist and role notes are good, in-place help. |

**Total: 29 out of 40.** The redesign targets 4 and 8.

## Personas

- **Alex, grid coach (new, on a cheap Android, at the pitch).** Needs to see the next session and take attendance in under a minute. *Before:* the session row made them read "Tomorrow" and work out the date. *After:* the date block reads like a fixture list, and the session type is written out.
- **Jordan, programme driver.** Sets up a programme and keeps roles moving. *Before:* the overview was a wall of coloured cards. *After:* the setup checklist and tabs (from the last update) plus calmer cards make the next step stand out; the amber "next step" row is the one bright thing on the page.
- **Sam, admin running several programmes.** Needs to compare programmes quickly. The programme strip and status pills work; the navy bar and one accent make the status colours (green running, grey finished) actually mean something now.
- **Riley, coach with low vision.** *Before:* the focus ring was purple on cream, and small white text sat on bright orange and green gradients (about 3:1 contrast). *After:* the focus ring is sky blue with an offset, and the session header is solid navy, where white text is well above 4.5:1.
- **Casey, volunteer who opens the app once a month.** Needs to know who they are and what to do. *After:* "You're a Grid coach" in one sentence, with what that role does underneath.

## Findings (P0 to P3)

**P0: blocks use.** None found.

**P1: hurts use or trust**
1. *Colour meant different things on different screens* (selection green, purple or orange). **Fixed:** navy means selected, amber means the main action, green means done or live, red means late or danger.
2. *Session list hard to scan.* **Fixed:** fixture date block, with the time and kind written out.
3. *Low-contrast focus ring, and white text on bright gradients.* **Fixed:** sky focus ring with offset; solid navy session header.

**P2: looks generic or busy**

4. *An icon tile beside every heading.* **Fixed:** a plain icon in colour.
5. *Coloured stripes on cards* (session blocks, programme cards, fold sections, grid cards, the programme header, the "I heard" box). **Fixed:** removed; status is shown with pills.
6. *Gradients* on the session header, helper button, mic and progress bars. **Fixed:** solid colours.
7. *An eyebrow label* on the role card ("YOU ARE SIGNED IN AS"). **Fixed:** one plain sentence.
8. *A striped placeholder* for library items with no picture. **Fixed:** a plain pitch-green tile.
9. *A text "✓" drawn in CSS* on selected tiles. **Fixed:** an SVG tick in amber on navy.
10. *Five tab colours.* **Fixed:** one active style (amber pill, navy icon).

**P3: polish for later**

11. Add a "Mark all here" button on attendance, then untick the few who are missing.
12. Undo for deleting a role, person or activity (a toast with "Undo" for 5 seconds), instead of a confirm box.
13. Show "Saved" or "Waiting to sync" on the session page when the network is weak.
14. Check that a programme's end date comes after its start date in the form.
15. A match-day "next session" hero on Home: a large fixture card with a countdown, a Plan button and an Attendance button, like a club app's next-match card.
16. Dark mode for evening sessions under floodlights.
17. Let each programme set its own accent colour from its logo, so a partner club's camp feels like theirs, while navy stays the Khelum frame.

## Design rules now written in `index.html`

The comment at the top of the stylesheet now holds these rules, so later changes keep to them:

- **Colour:** club navy for structure and selection; amber for the one main action; pitch green only for done or live; red only for late or danger. Other hues are small labels, never stripes or gradients.
- **Shape:** a border or a shadow, never both; no side stripes; no icon tiles beside headings.
- **Type:** Barlow Condensed for headings and numbers, Barlow for text; numbers are tabular.
