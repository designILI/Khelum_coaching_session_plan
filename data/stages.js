// Age-stage guide: what each age needs, so plans fit the group.
// Based on the US Youth Soccer Player Development Model (pages in brackets), written in our own
// words and adapted for Khelum. Match formats change between federations: these are training
// games, sized for lots of touches. Edit freely.
window.KHELUM_STAGES = {
  bands: [
    { id: "U6", label: "Under 6", years: "Ages 4–5", side: 3, keepers: false, maxMin: 45, talkSec: 20, asks: 1, split: [0.34, 0.33, 0.33],
      game: "3v3, two small goals, no keepers", balls: "One ball each",
      like: "Always moving, short attention, 'me and my ball'. They swarm the ball: that's normal.",
      focus: "Moving well (run, stop, jump, turn), dribbling and shooting, sharing and fair play.",
      style: "Be a playful guide: show it, say one thing, praise loudly. Use stories and imagination.",
      avoid: ["Lines, laps or long talks", "Fixed positions or keepers", "Counting scores or results"] }, // [p.54–58]
    { id: "U8", label: "Under 8", years: "Ages 6–7", side: 4, keepers: false, maxMin: 60, talkSec: 30, asks: 2, split: [0.25, 0.4, 0.35],
      game: "4v4, two small goals, no keepers", balls: "One ball each, or one per pair",
      like: "Love to show their skills and need praise. Start to play with a partner. Hurt easily by mistakes in front of others.",
      focus: "Dribbling, turning, shooting, first passes to a partner, using both feet.",
      style: "Teach through games and questions: one or two coaching points per skill.",
      avoid: ["Shouting instructions during play", "Fixed positions or keepers", "Fitness without the ball"] }, // [p.59–62]
    { id: "U10", label: "Under 10", years: "Ages 8–9", side: 5, keepers: true, maxMin: 75, talkSec: 45, asks: 2, split: [0.2, 0.4, 0.4],
      game: "4v4 to 6v6, keepers from age 9", balls: "One ball per 1–2 players",
      like: "Want to play, not be told. Like belonging to a team. Start to think ahead and judge themselves.",
      focus: "Ball skills under pressure, 1v1 attack and defence, 2v1, passing and support in triangles.",
      style: "Teach technique and when to use it. Ask questions; watch matches and speak mostly to praise.",
      avoid: ["Expecting adult team play", "Same position every week", "League tables and results"] }, // [p.64–69]
    { id: "U12", label: "Under 12", years: "Ages 10–11", side: 6, keepers: true, maxMin: 90, talkSec: 60, asks: 3, split: [0.2, 0.4, 0.4],
      game: "4v4 to 8v8 with keepers", balls: "One ball per 1–3 players",
      like: "The golden age for learning skills. Can think and play at the same time. Friends and popularity matter.",
      focus: "Combinations (give-and-go, overlaps), 2v1 and 2v2 defending, talking on the pitch, set pieces.",
      style: "Show a lot, keep clear routines, and expect questions back.",
      avoid: ["Picking favourites early", "Long fitness runs", "Too many rules in one game (one or two at most)"] }, // [p.70–74]
    { id: "U14", label: "Under 14", years: "Ages 12–13", side: 7, keepers: true, maxMin: 90, talkSec: 60, asks: 3, split: [0.2, 0.4, 0.4],
      game: "5v5 to 7v7 in training; bigger teams on match day", balls: "One ball per 1–3 players",
      like: "Growth spurts: some lose touch for a while. Big differences in size. Strong team spirit; very self-critical.",
      focus: "Defending as a group (pressure, cover, balance), playing out, transitions, decisions.",
      style: "Mostly questions, some instruction. Involve players in decisions and team talks.",
      avoid: ["Judging talent by size", "Full adult pitches", "Punishing with running"] }, // [p.79–84]
    { id: "U16", label: "Under 16 and up", years: "Ages 14+", side: 7, keepers: true, maxMin: 90, talkSec: 60, asks: 3, split: [0.2, 0.4, 0.4],
      game: "5v5 to 7v7 in training; full teams on match day", balls: "One ball per 2–4 players",
      like: "Sensitive to praise and to looking silly in front of friends. Quick, impulsive decisions.",
      focus: "Team tactics, adapting during the game, competitive games with transitions, leadership.",
      style: "Coach the group to solve problems; give players leadership roles.",
      avoid: ["Ridicule or sarcasm", "Endless drills without a game", "Ignoring tiredness and injuries"] }, // [p.85–91]
  ],
  // ways of coaching that the models agree on, shown in the guide
  method: [
    "Play first: start and finish with a game.",
    "Lots of touches: small teams, many balls, no lines.",
    "Ask, don't tell: freeze rarely and ask a question.",
    "Coach during play when you can; stop the game only when you must.",
    "Change the game (space, numbers, rules) instead of giving a speech.",
    "Effort and bravery earn praise, not just goals.",
  ],
  // one-tap starting points for a programme's "How we coach"
  presets: [
    { id: "players-first", label: "Players first (all ages)",
      goals: ["Every child gets lots of touches in every session", "Every child plays at least half of every match", "Players enjoy football and want to come back", "Every player tries every position, including keeper from age 9"],
      principles: ["Play first: start and end every session with a game", "Ask, don't tell: let players find the answer", "Small teams and many balls: no lines, laps or lectures", "Plan for the age: see the age guide in the app", "Praise effort and bravery, not only results", "Change the game instead of stopping it"],
      musts: ["Check the ground is safe before we start", "Water breaks in every session", "No running or push-ups as punishment", "No coach is alone with one child out of sight of others", "Talk to the group for under a minute at a time", "Scores aren't the point for under-10s"] },
    { id: "young", label: "Young players (U6–U10)",
      goals: ["Every child has a ball for most of the session", "Children feel safe, welcome and proud", "Players use both feet"],
      principles: ["Fun first: games and stories, not drills", "One coaching point at a time", "No keepers or fixed positions under 8", "3v3 and 4v4: everyone touches the ball"],
      musts: ["One ball per child where we can", "Praise every child by name each session", "No shouting from the side during games"] },
    { id: "older", label: "Older players (U12+)",
      goals: ["Players make their own decisions in games", "Players lead parts of the session", "Everyone improves one thing each month"],
      principles: ["Every activity has opponents and a score", "Mostly questions, some instruction", "Coach within small-sided games (4v4 to 7v7)", "Players help choose the session focus"],
      musts: ["Warm up properly before hard work", "Respect for teammates, opponents and referees", "Rest and water after hard spells"] },
  ],
};
