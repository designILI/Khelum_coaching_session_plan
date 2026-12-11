# Version 2

Features that are built but switched off, and what it takes to turn each one on.

## The helper looks online

**Status:** on hold. The code is in place and deployed, but the app hides **Look online too** (`WEB_SEARCH: false` in [`js/config.js`](../js/config.js)), so the helper plans from the Khelum library only.

**What it does once on.** When a coach makes a plan with the helper, it also searches a short list of free grassroots coaching sites (iCoachKids, England Football Learning, US Soccer, JFA, Barça Innovation Hub). It adapts one or two ideas to the group and links each one back to its page ("Adapted from …"). It only links pages the search really returned.

**Cost and time.** About 1 US cent per search, up to 4 per plan, on top of the 5 to 15 cents a plan already costs. A plan takes 30 to 60 seconds longer.

**To turn it on:**

1. An **admin** of the Anthropic organisation that owns `ANTHROPIC_API_KEY` signs in at console.anthropic.com, opens the organisation **Settings**, and turns on **web search**. It has usually been on the Privacy page.
2. Check the organisation has credit and a monthly spend limit.
3. Optional: in Supabase, **Edge Functions → Secrets**, add `WEB_SOURCES` to change which sites it searches, as domains separated by commas.
4. In [`js/config.js`](../js/config.js), set `WEB_SEARCH: true`, bump `VERSION` in [`sw.js`](../sw.js), and merge.
5. Test: open a session, **Plan with the helper**, leave **Look online too** on. Some activities should show "Adapted from …". If none do, check Supabase → **Edge Functions → plan-helper → Logs** for a line starting with `research`.

The `plan-helper` function does not need redeploying: the version with web search is already live.
