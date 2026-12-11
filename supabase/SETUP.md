# Put Khelum Huddle online with Supabase

Until these steps are done, Khelum Huddle runs in **demo mode**: sample people and data, saved only on the phone or laptop in use. Going live takes about 20 minutes and needs no coding.

Supabase's free plan is enough for a pilot (500 MB database, 1 GB of files, 50,000 monthly users).

## 1. Create the project

1. Sign up at [supabase.com](https://supabase.com) and click **New project**.
2. Name it `khelum-huddle`, set a database password (keep it safe) and pick the region nearest to you (for Sikkim: Mumbai, `ap-south-1`).

## 2. Create the tables and rules

1. In the project, open **SQL Editor** → **New query**.
2. Paste the whole of [`schema.sql`](schema.sql) and click **Run**. It should end with "Success. No rows returned".

This creates the tables, the role rules (who can see and change what), a private `media` storage bucket for photos, PDFs and videos (50 MB per file), and live chat. Running it again later is safe.

## 3. Turn on sign-in by email

1. **Authentication → Sign In / Providers → Email**: make sure Email is enabled.
2. **Authentication → URL Configuration**: set **Site URL** to the app's address, for example `https://designili.github.io/Khelum_coaching_session_plan/`. The sign-in link in the email brings people back here.

That is enough to start: Supabase's default email has a **sign-in link**, and tapping it on the phone signs the coach in.

**Before inviting coaches, add your own email sender.** Supabase's built-in sender sends only a couple of emails an hour, and it doesn't let you change the email. Under **Authentication → Emails → SMTP Settings** (or **Set up SMTP**), add any SMTP service: Brevo (free, 300 emails a day), Resend, Amazon SES, or a Google Workspace account with an app password. Then, under **Authentication → Emails → Templates**, edit **Magic Link** and **Confirm signup** so the email also carries a 6-digit code. A code is easier on phones where the app is installed on the home screen, because a link may open in the browser instead:

```html
<h2>Your Khelum Huddle code</h2>
<p>Enter this code in the app: <b style="font-size:24px">{{ .Token }}</b></p>
<p>Or tap to sign in on this phone: <a href="{{ .ConfirmationURL }}">Sign in</a></p>
<p>If you did not ask for this, ignore this email.</p>
```

Also raise **Authentication → Rate Limits → emails per hour** once SMTP is set up.

## 4. Connect the app

1. Open **Project Settings → API** (or **Data API**). Copy the **Project URL** and the **anon public** key (newer projects call it the **publishable** key).
2. Paste both into [`js/config.js`](../js/config.js):

   ```js
   window.HUB_CONFIG = {
     SUPABASE_URL: "https://abcdefgh.supabase.co",
     SUPABASE_ANON_KEY: "eyJhbGciOi...",
   };
   ```

3. Commit and push. GitHub Pages updates in a minute or two.

The anon key is safe to publish: what each person can see is decided by the rules in `schema.sql`, not by the key. **Never** put the `service_role` or secret key in the app.

## 5. Make yourself the admin

1. Open the app, sign in with your email and enter the code.
2. Back in Supabase, open **SQL Editor** and run, with your own email:

   ```sql
   update public.profiles set is_admin = true where email = 'you@example.org';
   ```

3. Reload the app. You can now create programmes and invite drivers and coaches.

## 6. Programme details and roles (upgrade)

If your database was set up before programme details, roles and deadlines existed, run [`schema.sql`](schema.sql) again in **SQL Editor** (safe to re-run). It adds programme details (logo, venue, time, goals, principles, non-negotiables), name and phone on invitations, the `program_roles` table, archiving of finished programmes, and a check that a programme does not end before it starts. Until then, creating a programme or adding a person with a name or phone fails.

## 7. Turn on the session helper (AI)

The planner works without this: it then suggests from the Khelum library. To let the helper listen to a coach and draft a session:

1. **Run the new table.** If you set up the database before the helper existed, run [`schema.sql`](schema.sql) again in **SQL Editor** (it is safe to re-run). This adds `plan_words`, where coaches' own topics, points and questions are shared.
2. **Get an Anthropic API key** at [console.anthropic.com](https://console.anthropic.com) → **API keys**. Add a few dollars of credit and set a monthly spend limit there.
3. **Add the key to Supabase, not to the app.** **Edge Functions → Secrets** → add `ANTHROPIC_API_KEY` with the key. Never put it in `js/config.js` or in chat.
4. **Deploy the function.** **Edge Functions → Deploy a new function → Via editor**, name it `plan-helper`, paste [`functions/plan-helper/index.ts`](functions/plan-helper/index.ts) and **Deploy**. Or, with the Supabase CLI: `supabase functions deploy plan-helper`.
5. Reload the app, open a session and tap **Plan with the helper**. If it says the helper is not switched on, check the function name and the secret.

Only signed-in coaches can use it. Each plan is two short requests (understand, then design); expect roughly 5 to 15 US cents per plan. If the main model declines a request, a fallback model answers instead.

**Looking online (on hold until version 2).** This is switched off in the app for now: `WEB_SEARCH: false` in [`js/config.js`](../js/config.js) hides **Look online too**, and the helper plans from the Khelum library only. To turn it on later, follow [`docs/version-2.md`](../docs/version-2.md). How it works once on: on the "Is this right?" step coaches can leave **Look online too** on (it is on by default). The helper then searches a short list of free grassroots coaching sites, adapts one or two ideas to the group, and links each one back to its page ("Adapted from …"). It only links pages the search really returned. The sites are iCoachKids, England Football Learning, US Soccer, JFA and Barça Innovation Hub; to change them, add a secret `WEB_SOURCES` with the domains separated by commas (for example `icoachkids.org,learn.englandfootball.com`). Looking online costs about 1 US cent per search (up to 4 per plan) on top of the tokens, takes 30 to 60 seconds more, and needs web search switched on for your organisation in the Anthropic Console (an admin turns it on in the organisation settings). If the search fails, the plan is made from the library as before. Before redeploying, paste the updated [`functions/plan-helper/index.ts`](functions/plan-helper/index.ts).

Voice typing uses the phone's own speech service (Chrome or Safari), so speech goes to Google or Apple. Coaches can always type instead.

## 8. Turn on phone alerts (chat and check-ins)

Without this step the app still shows an unread count on **Chat**, and alerts arrive while the app is open or in the background. This step adds alerts when the app is closed: a new chat message, and a player who needs a check-in (3 moons) or a talk with parents (5 moons). Lock-screen alerts about a player never show the child's name, only the grid.

1. **Run the new tables.** Run [`schema.sql`](schema.sql) again in **SQL Editor** (safe to re-run). It adds `player_marks` (stars and moons) and `push_subs` (phones that asked for alerts).
2. **Make the keys.** Open [the key page](https://designili.github.io/Khelum_coaching_session_plan/tools/alert-keys.html) (`tools/alert-keys.html`) and tap **Make the keys**. It makes three values in your browser and sends them nowhere. Keep the page open for the next step. (If you prefer Node.js: `npx web-push generate-vapid-keys` for the key pair, and any long random text for the hook secret.)
3. **Keys into Supabase, never into the app or a chat.** **Edge Functions → Secrets**: add `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `HOOK_SECRET`, copying each from the page. You do not need to change [`js/config.js`](../js/config.js): the app asks the `notify` function for the public key. (Setting `VAPID_PUBLIC_KEY` in `config.js` still works and wins if both are set.)
4. **Deploy the function.** **Edge Functions → Deploy a new function → Via editor**, name it `notify`, paste [`functions/notify/index.ts`](functions/notify/index.ts), turn **off** "Enforce JWT verification" (the webhooks sign in with `HOOK_SECRET` instead, and the app reads the public key without signing in) and **Deploy**. With the CLI: `supabase functions deploy notify --no-verify-jwt`. If `notify` already exists, paste the new code over it and deploy again.
5. **Check it.** Open `https://voeysxgcwmxamupiifzb.supabase.co/functions/v1/notify` in a browser. It should show `{"publicKey":"B…"}` with your public key. An empty `publicKey` means the secret is missing or misspelt.
6. **Two webhooks.** **Database → Webhooks → Create a new hook**, twice:
   - Name `chat_alert`, table `messages`, event **Insert**, type **Supabase Edge Functions**, function `notify`, method **POST**, add an HTTP header `x-hook-secret` with your `HOOK_SECRET`.
   - Name `care_alert`, the same but with table `player_marks`.
7. **Each coach turns alerts on** in the app: **Me → Alerts → Turn on**, and allows notifications.
   - **Android (Chrome):** works in the browser or from the home screen.
   - **iPhone (iOS 16.4 or later):** first add Khelum Huddle to the Home Screen (Safari → Share → Add to Home Screen), open it from there, then turn alerts on. Safari tabs cannot receive alerts.

If alerts do not arrive, open **Edge Functions → notify → Logs**: `not_allowed` means the header does not match `HOOK_SECRET`; `not_configured` means a VAPID secret is missing.

## 9. Emoji reactions in chat (upgrade)

If your database was set up before chat reactions existed, run [`schema.sql`](schema.sql) again in **SQL Editor** (safe to re-run). It adds the `message_reactions` table and turns on live updates for it. People in a programme see everyone's reactions there. Each person can add or remove only their own. Until you re-run it, chat works as before, and tapping an emoji shows a message asking for the update.

## How people join

- **Admin** creates a programme (for example *Winter MCFC Program TNA*) and invites its **driver** by email.
- The **driver** creates grids, builds each grid's calendar (first date, days, time, number of sessions), and invites **grid coaches** by email, optionally straight into a grid. Drivers can also release coaches.
- Invited people open the app link, sign in with the **same email**, and join automatically.
- A grid coach can also create their own team in a programme they belong to.

| Role | Sees | Can change |
|---|---|---|
| Admin | Everything | Everything, including creating programmes and drivers |
| Driver | All grids, players, sessions and notes in their programme | Grids, calendars, coaches (invite, assign, release) |
| Grid coach | Their own grids' players, sessions and notes; programme chat | Their grids: players, attendance, plans, notes, stars and moons, session type |

## Backups

The free plan does not keep daily backups. Once a month, or before a big change, open **Database → Backups** on a paid plan, or export each table as CSV from **Table Editor**.
