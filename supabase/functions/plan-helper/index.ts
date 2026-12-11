// Khelum Huddle AI session helper: a Supabase Edge Function (Deno).
// The coach describes what they want (typed or spoken); Claude replies in two steps:
//   "understand": what it heard, so the coach can correct it before anything is designed
//   "design":     a first draft the coach then reviews step by step in the planner
// With "look online" on, the design step first searches a short list of free grassroots coaching
// sites (WEB_SOURCES) and adapts what fits, linking each idea back to its page.
// The Anthropic key lives in this function's secrets (ANTHROPIC_API_KEY), never in the app.
// Deploy and key set-up: supabase/SETUP.md, step 6.
import Anthropic from "npm:@anthropic-ai/sdk@1.19.0";
import { createClient } from "npm:@supabase/supabase-js@2";

const MODEL = "claude-opus-5-5";

// Free grassroots coaching sites the helper may search. Change with the WEB_SOURCES secret
// (comma-separated domains). Only these sites are searched; every idea links back to its page.
export const DEFAULT_SOURCES = [
  "icoachkids.org", "learn.englandfootball.com", "ussoccer.com", "jfa.jp", "barcainnovationhub.fcbarcelona.com",
];
const sources = () => {
  const env = typeof Deno !== "undefined" ? Deno.env.get("WEB_SOURCES") : "";
  const list = (env || "").split(",").map((x) => x.trim().toLowerCase()).filter((x) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(x));
  return list.length ? list : DEFAULT_SOURCES;
};

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// ---------- input clean-up: never trust sizes or types from the browser ----------
const str = (v: unknown, max = 300) => (typeof v === "string" ? v : "").replace(/\s+/g, " ").trim().slice(0, max);
const strs = (v: unknown, n = 12, max = 200) => (Array.isArray(v) ? v : []).map((x) => str(x, max)).filter(Boolean).slice(0, n);
const FOCUS = ["attacking", "defending", "both"] as const;

type Input = ReturnType<typeof clean>;
export function clean(b: Record<string, unknown>) {
  const g = (b.grid ?? {}) as Record<string, unknown>;
  const c = (b.confirmed ?? {}) as Record<string, unknown>;
  const topics = (b.topics ?? {}) as Record<string, unknown>;
  const lifeSkills = [...new Set(strs(b.life_skills, 12, 40).filter((x) => /^[\p{L} &'-]+$/u.test(x)))];
  return {
    mode: b.mode === "design" ? "design" : "understand",
    web: b.web === true,
    text: str(b.text, 3000),
    grid: {
      ages: str(g.ages, 60), grade: str(g.grade, 60), level: str(g.level, 20), players: str(g.players, 40),
      length: Math.max(20, Math.min(150, Number(g.length) || 60)),
      activity_minutes: Math.max(10, Math.min(140, Number(g.activity_minutes) || 45)),
      kind: str(g.kind, 20),
    },
    topics: Object.fromEntries(FOCUS.map((f) => [f, strs(topics[f], 30, 60)])),
    lifeSkills: lifeSkills.length ? lifeSkills : ["Teamwork"],
    library: (Array.isArray(b.library) ? b.library : []).slice(0, 150).map((x: Record<string, unknown>) => ({
      id: str(x.id, 80), title: str(x.title, 80), kind: str(x.kind, 20), themes: strs(x.themes, 4, 30),
      minutes: Number(x.minutes) || 10, points: strs(x.points, 3, 80),
    })).filter((x) => x.id && x.title),
    confirmed: {
      focus: FOCUS.includes(c.focus as typeof FOCUS[number]) ? String(c.focus) : "",
      topic: str(c.topic, 80), goal: str(c.goal, 300), life_skill: str(c.life_skill, 40),
      points: strs(c.points, 6, 120),
      answers: (Array.isArray(c.answers) ? c.answers : []).slice(0, 4).map((a: Record<string, unknown>) => ({ question: str(a.question, 160), answer: str(a.answer, 160) })).filter((a) => a.answer),
    },
  };
}

// ---------- what Claude must return ----------
const S = (description?: string) => ({ type: "string", ...(description ? { description } : {}) });
const list = (items: unknown) => ({ type: "array", items });
const obj = (properties: Record<string, unknown>) => ({ type: "object", additionalProperties: false, required: Object.keys(properties), properties });

export const understandSchema = (lifeSkills: string[]) => obj({
  heard: S("1-2 sentences starting 'You want', in the coach's terms, so they can check you understood"),
  focus: { type: "string", enum: [...FOCUS] },
  topic: S("topic of the day: the closest one from the list for that focus, or a new short name (2-5 words)"),
  goal: S("what players should get better at, one short sentence starting with a verb"),
  life_skill: { type: "string", enum: lifeSkills },
  points: list(S("a coaching point, max 10 words")),
  questions: list(obj({ question: S("short question to the coach"), options: list(S("short answer option")) })),
});

const activity = obj({
  library_id: S("id from the library list, or empty string for a new activity"),
  title: S(), minutes: { type: "integer" },
  how: S("for a new activity: space, groups, rules and how to score in max 3 short sentences; for a library drill: how to set it up for today's topic"),
  ask: list(S("open question to ask players during a pause")),
  source_url: S("for an activity adapted from the online ideas: the exact page URL given there; otherwise empty string"),
  source_title: S("for an activity adapted from the online ideas: the site or page name, max 6 words; otherwise empty string"),
});
export const designSchema = obj({
  summary: S("one sentence: the session in a nutshell"),
  points: list(S("coaching point, max 10 words")),
  warm: list(activity), core: list(activity),
  reflection: list(S("reflection question for the end of the session")),
  takeaway: S("closing phrase, max 8 words"),
  coach_tip: S("one sentence: what to watch for, or how to adapt if it is too easy or too hard"),
});

export const SYSTEM = `You help volunteer football coaches at Khelum Foundation in Sikkim, India, plan sessions for children and young people. Khelum teaches life skills through football.

The coach designs the session; you support them. Build on what the coach says: keep their words, ideas and any game they mention at the centre, and never replace their intent with your own. The coach reviews and edits everything you suggest.

Sessions are inquiry-based (guided discovery): players solve football problems through games, challenges and constraints, and the coach asks more than tells. Every session follows the Khelum flow: warm-up and connection, core activity linked to the topic, reflection, closing takeaway.

How to design:
- Start each activity as a game or challenge, not a lecture. Everyone active, no long queues, simple equipment (cones, balls, bibs).
- Use constraints (size of space, number of touches, scoring rules) so the coaching point shows up in play.
- Keep coaching points few: 2 or 3, fewer for young or new players.
- Questions to players are open (what, how, where, why, when), never yes/no, and linked to the coaching points. 1 to 3 per activity.
- Reflection questions link the life skill to football and to life at school and at home.
- Fit the age: under 8s play stories and games with 1 or 2 points; under 10s play games with simple rules; 11 and older can take small-sided games and more decisions.
- Prefer drills from the library list (give their library_id and exact title) when they fit; otherwise invent a simple activity with library_id "".
- Activity minutes (warm-up plus core) must add up exactly to the activity minutes given. Warm-up 10 to 15 minutes; core 1 to 3 activities, ending with a game.
- If the coach answered your questions, use the answers.
- If ideas found online are given, use one or two of them where they fit this group better than the library, adapted to the coach's players, space and kit. Describe them in your own words and give their source_url and source_title exactly as listed. Never invent a URL.

Write in plain, short English that a coach can read quickly on a phone at the pitch. No jargon. The coach may write in English, Hindi or Nepali or a mix; always answer in simple English.`;

function prompt(i: Input) {
  const grid = `Group: ages ${i.grid.ages || "mixed"}${i.grid.grade ? `, ${i.grid.grade}` : ""}, level ${i.grid.level || "unknown"}, ${i.grid.players || "unknown number of"} players. Session: ${i.grid.length} minutes (${i.grid.activity_minutes} minutes for warm-up and core activities), type ${i.grid.kind || "training"}.`;
  const topics = FOCUS.map((f) => `${f}: ${i.topics[f].join("; ")}`).join("\n");
  if (i.mode === "understand") {
    return `${grid}\n\nTopics we already use, by focus:\n${topics}\n\nLife skills: ${i.lifeSkills.join(", ")}\n\nWhat the coach said:\n"""${i.text || "(nothing)"}"""\n\nTell the coach what you heard: focus, topic of the day, what players should get better at, a life skill, and 3 to 5 coaching points to choose from. Ask 1 or 2 short questions only where the answer would change the session, each with 2 to 4 short options; ask none if you already know enough.`;
  }
  const c = i.confirmed;
  const lib = i.library.map((a) => `${a.id} | ${a.title} | ${a.kind} | ${a.themes.join("/")} | ${a.minutes} min${a.points.length ? ` | ${a.points.join("; ")}` : ""}`).join("\n");
  return `${grid}\n\nWhat the coach said:\n"""${i.text || "(nothing)"}"""\n\nThe coach confirmed:\n- Focus: ${c.focus || "not given"}\n- Topic of the day: ${c.topic || "not given"}\n- Players should get better at: ${c.goal || "not given"}\n- Life skill: ${c.life_skill || "not given"}\n${c.points.length ? `- Coaching points they chose: ${c.points.join("; ")}\n` : ""}${c.answers.map((a) => `- ${a.question} ${a.answer}`).join("\n")}\n\nLibrary (id | title | type | themes | minutes | coaching points):\n${lib || "(empty)"}\n\nDesign a first draft of the session for the coach to review.`;
}

// ---------- look online: search free coaching sites for activities that fit ----------
export const RESEARCH = `You find football activities for a volunteer grassroots coach in Sikkim, India. Search only the coaching sites you are given. Find 2 to 4 games or practices that fit the coach's group and topic. Prefer games where everyone is active and the kit is simple (cones, balls, bibs).

For each one write, in your own words and in plain English (never copy long passages):
- Title
- URL: the exact page address from your search results
- Site: the site's name
- Ages it suits
- Set-up: space, groups, kit (1 sentence)
- How it works: rules and how to score (2 short sentences)
- Why it fits this coach's topic (1 sentence)

If nothing fits, say "Nothing suitable found." Do not add anything else.`;

type Seen = Map<string, string>;
// every page the search really returned: only these may be linked
// deno-lint-ignore no-explicit-any
export function collectPages(blocks: any[], seen: Seen) {
  for (const b of blocks || []) {
    if (b?.type === "web_search_tool_result" && Array.isArray(b.content)) {
      for (const r of b.content) if (r?.type === "web_search_result" && typeof r.url === "string") seen.set(r.url, String(r.title || ""));
    }
    if (b?.type === "text" && Array.isArray(b.citations)) {
      for (const c of b.citations) if (typeof c?.url === "string") seen.set(c.url, String(c.title || seen.get(c.url) || ""));
    }
  }
}
const hostOf = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
export function onList(u: string, list: string[]) { const h = hostOf(u); return !!h && list.some((d) => h === d || h.endsWith("." + d)); }

export async function research(i: Input, client: Anthropic) {
  const list = sources(), seen: Seen = new Map();
  const c = i.confirmed;
  const ask = `Coaching sites to search: ${list.join(", ")}\n\nGroup: ages ${i.grid.ages || "mixed"}, level ${i.grid.level || "unknown"}, ${i.grid.players || "unknown number of"} players, ${i.grid.activity_minutes} minutes of activities.\nTopic of the day: ${c.topic || "not given"} (${c.focus || "any"}).\nPlayers should get better at: ${c.goal || "not given"}.\nWhat the coach said: """${i.text || "(nothing)"}"""`;
  // deno-lint-ignore no-explicit-any
  const messages: any[] = [{ role: "user", content: ask }];
  // deno-lint-ignore no-explicit-any
  let res: any, container: string | undefined;
  for (let turn = 0; turn < 4; turn++) {
    res = await client.beta.messages.create({
      model: MODEL, max_tokens: 8000,
      betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
      output_config: { effort: "low" },
      system: RESEARCH,
      tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 4, allowed_domains: list }],
      ...(container ? { container } : {}),
      messages,
    // deno-lint-ignore no-explicit-any
    } as any);
    if (res.container?.id) container = res.container.id;
    collectPages(res.content, seen);
    if (res.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: res.content }); // the server resumes where it stopped
  }
  if (!res || res.stop_reason === "refusal" || res.stop_reason === "pause_turn") return { notes: "", seen };
  // deno-lint-ignore no-explicit-any
  const notes = res.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join("").trim().slice(0, 6000);
  for (const u of [...seen.keys()]) if (!onList(u, list)) seen.delete(u);
  return { notes: /nothing suitable found/i.test(notes) && notes.length < 80 ? "" : notes, seen };
}

// keep a source link only if the search really returned that page from an allowed site
// deno-lint-ignore no-explicit-any
export function checkSources(r: any, seen: Seen) {
  for (const k of ["warm", "core"]) for (const a of r?.[k] || []) {
    const u = typeof a.source_url === "string" ? a.source_url.trim() : "";
    if (u && seen.has(u)) { a.source_title = String(a.source_title || seen.get(u) || hostOf(u)).slice(0, 80); a.source_url = u; }
    else { a.source_url = ""; a.source_title = ""; }
  }
  return r;
}

export async function handle(body: Record<string, unknown>, client: Anthropic) {
  const i = clean(body);
  if (!i.text && i.mode === "understand") return { status: 400, body: { error: "Tell the helper what you want to work on." } };
  const schema = i.mode === "understand" ? understandSchema(i.lifeSkills) : designSchema;
  // look online first (design step only); if the search fails, design from the library alone
  let web = { notes: "", seen: new Map() as Seen }, webState = "off";
  if (i.mode === "design" && i.web) {
    try { web = await research(i, client); webState = web.notes && web.seen.size ? "used" : "none"; }
    catch (e) { console.error("research", e); webState = "failed"; }
  }
  const res = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default", // if a safety check declines, Anthropic retries on its recommended model
    output_config: { effort: i.mode === "design" ? "medium" : "low", format: { type: "json_schema", schema } },
    system: SYSTEM,
    messages: [{ role: "user", content: prompt(i) + (web.notes && web.seen.size ? `\n\nIdeas found online (adapt, don't copy):\n${web.notes}\n\nPages you may link (URL | title):\n${[...web.seen].map(([u, t]) => `${u} | ${t}`).join("\n")}` : "") }],
  });
  if (res.stop_reason === "refusal") return { status: 422, body: { error: "The helper could not answer that. Try saying it another way." } };
  if (res.stop_reason === "max_tokens") return { status: 502, body: { error: "The helper's answer was cut short. Please try again." } };
  const text = res.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  const result = JSON.parse(text);
  if (i.mode === "design") checkSources(result, web.seen);
  return { status: 200, body: { result, web: webState } };
}

if (typeof Deno !== "undefined") {
  Deno.serve(async (req: Request) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
    if (req.method !== "POST") return json({ error: "Use POST" }, 405);
    // only signed-in Khelum Huddle users
    const auth = req.headers.get("Authorization") ?? "";
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data } = await sb.auth.getUser(auth.replace(/^Bearer\s+/i, ""));
    if (!data?.user) return json({ error: "Please sign in again." }, 401);
    const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
    if (!apiKey) return json({ error: "not_configured" }, 503);
    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
    try {
      const out = await handle(body, new Anthropic({ apiKey }));
      return json(out.body, out.status);
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) return json({ error: "The helper is busy. Try again in a minute." }, 429);
      if (e instanceof Anthropic.AuthenticationError) return json({ error: "not_configured" }, 503);
      if (e instanceof Anthropic.APIError) return json({ error: `The helper had a problem (${e.status}). Try again.` }, 502);
      console.error(e);
      return json({ error: "The helper had a problem. Try again." }, 500);
    }
  });
}
