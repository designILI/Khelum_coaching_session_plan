# Khelum Huddle

Plan sessions. Track players. Talk as a team.
*Powered by KBU · Khangchendzonga Buddhist University*

Khelum Huddle is a phone-first app for Khelum football programmes. Coaches plan age-based sessions from the Khelum library, take attendance, keep notes on each player, and chat with their programme. Drivers and admins see what is being done each day and over the whole programme.

**Link (once GitHub Pages is on):** https://designili.github.io/Khelum_coaching_session_plan/

## Two modes

- **Demo mode** (now): sample people and data stay on the device in use. Open the link and pick a person (admin, driver, grid coach or an invited coach) to see the app as them.
- **Live mode**: everyone signs in with an email code and shares one database. To turn it on, follow [supabase/SETUP.md](supabase/SETUP.md), then paste two keys into [js/config.js](js/config.js).

## Roles

- **Admin**: the whole organisation. Runs several programmes at once from **Programmes** (running now, coming up, finished, archived), archives finished ones and restores them. Creates programmes (for example *Winter MCFC Program TNA*) and assigns each one a driver (name, email, phone) while creating it.
- **Driver**: lead of a programme. Fills in its details (logo, venue with a map pin, days and time, about), sets its **goals**, **coaching principles** and **non-negotiables**, gives people **roles with a deadline** and a one-line expectation, adds coaches one by one or from a CSV (`full_name,email,phone,role,grid`), creates grids, builds calendars, assigns and releases coaches.
- **Grid coach**: runs one or more grids and the kids in them. Sees the programme's goals, principles and roles, ticks off their own roles, and can create their own team.

The app always shows who is signed in and as what: a coloured badge in the header (purple Admin, orange Driver, green Grid coach), a "You are signed in as" card on Home and Me, and "your role here" on each programme page.

People join by signing in with the email they were added with. To try every role yourself you need one email per role; with Gmail, `yourname+driver@gmail.com` and `yourname+coach@gmail.com` reach the same inbox but count as different people.

The database enforces these rules itself (row level security in [supabase/schema.sql](supabase/schema.sql)), not just the app.

## What coaches do

- **Grids**: grid name, one or more age bands (U6 to adults, or none for any age), an optional grade or class, boys, girls or mixed, maximum players, level (beginner, foundation, advanced), venue.
- **Players**: upload a CSV with full name and gender, or add players one by one in the app (type a name, pick boy or girl, tap Add, repeat; duplicates are caught). A 16-player sample is at [data/demo-players.csv](data/demo-players.csv) and under "Download sample CSV" in the app. Names already in the grid are skipped.
- **Calendar**: the driver sets the first date, days, start and end time and number of sessions. Each session shows "Session 3 of 18". The coach sets its type: onboarding, training or game day.
- **Session plan**: five short steps, one screen each: **focus** (attacking, defending or both, topic of the day, life skill, length), **coaching points** (pick 1 to 3), **activities** (warm-up and core, with a time bar), **questions** for players (ask, don't tell), and **review**. Every step offers suggestions; the coach picks, reorders, changes or adds their own. Topics, points and questions a coach adds are shared with all coaches. Or upload photos or a PDF of a written plan.
- **Session helper**: the coach talks (English, Hindi or Nepali) or types what they want players to get better at. The helper says back what it heard and asks one or two questions, the coach corrects it, then it drafts an inquiry-based plan that opens in the same five steps, with its suggestions marked ✨. Nothing is saved until the coach saves it. Without the AI switched on (and in demo mode) the draft comes from the Khelum library. See [supabase/SETUP.md](supabase/SETUP.md) step 7.
- **Attendance and notes**: tick who came, add a note on any player for the day, and write session notes. Mark the session done.
- **Library**: 55 Khelum drills and games with set-up diagrams, plus drills any coach adds with photos or PDFs.
- **Chat**: one chat per programme, with photos, PDFs and videos up to 50 MB.
- **Home**: today's sessions, past sessions still to finish, and what's next. Drivers and admins also see sessions done against those due, attendance, and plans ready for the next 7 days, per grid, by week, month or whole programme.

Everything works offline. Changes are saved on the phone and sent when it is back online; the header shows "Offline" and how many changes are waiting.

## Turning on the link (one time)

1. On GitHub, open **Settings → Pages**.
2. Under **Build and deployment** choose **Deploy from a branch**, branch `claude/compassionate-cannon-51xk94`, folder `/ (root)`, and **Save**.
3. After a minute or two the app is live at the link above. Every push to that branch updates it. Bump `VERSION` in `sw.js` when files change so installed copies update.

## Files

- `index.html`: page and styles
- `js/hub.js`: screens and actions
- `js/helper.js`: reads a coach's words without AI (offline and demo fallback)
- `data/topics.js`: attacking and defending topics with coaching points and player questions
- `data/problems.js`: the problem library for "Fix a problem": what coaches see in games, why it happens at each age, game rules, and activities with ages and group sizes
- `data/stages.js`: the age guide (U6 to U16+: game size, session length, focus, how to coach, what to avoid) and the "How we coach" presets for programmes, based on the US Youth Soccer Player Development Model
- `data/concepts.js`: key ideas that remind coaches and players: the FA four corners, moments of the game (US Soccer), coach reminders before, during and after a session, keeping children safe, the Dutch session shape, and the player promises on the huddle card
- `supabase/functions/plan-helper/`: the AI session helper (Supabase Edge Function)
- `supabase/functions/notify/`: phone alerts (Web Push) for new chat messages and for players who need a check-in (3 moons) or a talk with parents (5 moons); set-up in `supabase/SETUP.md`, step 8
- `js/api.js`: data layer: Supabase (live) or this device (demo), with offline queue
- `js/config.js`: Supabase project URL and anon key (empty = demo mode)
- `js/seed.js`: demo data
- `supabase/schema.sql`, `supabase/SETUP.md`: database, roles, storage and set-up steps
- `data/activities.js`: activities extracted from the *KF_ Logbook* documents
- `data/khelum.js`: age-group focus and outcomes (from *KF_ Session topic and rules*), life-skill topics with reflection questions and takeaways. Edit to change the guidance.
- `img/`: set-up diagrams
- `lib/supabase.js` (supabase-js 2.120.0, MIT), `lib/qrcode.js` (Kazuhiko Arase, MIT)
- `manifest.webmanifest`, `sw.js`, `icons/`: installable app that works offline
- `tools/`: scripts that extracted the logbooks and drew replacement diagrams

## Branding

- **Khelum Huddle mark** (`icons/huddle-mark.svg`, app icons in `icons/`): five players seen from above, arms linked around the ball. The ball echoes the dot in the Khelum logo. Colours are Khelum navy `#023852` and amber `#F7A734`.
- **Powered by Khelum Foundation**: `icons/khelum-foundation.png`, taken from the header of the KF logbooks.
- **Co-powered by KBU (Khangchendzonga Buddhist University)**: official logo in `icons/kbu-logo.png`. Confirm with KBU that they are happy with the wording and the use of their logo.
