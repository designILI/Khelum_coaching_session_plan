// Offline stand-in for the AI session helper. It reads what the coach said and
// matches it to the topics and life skills the app already knows, so the
// "what I heard" step works in demo mode, offline, or before the AI is set up.
(() => {
const RX = {
  // topic name -> words that point to it
  "Dribbling with control": /dribbl|run(ning)? with the ball|close control|keep the ball close|touches/i,
  "Beating a player 1v1": /beat|1 ?v ?1(?! ?defend)|one (vs|v|on) one|skills?\b|fake|feint|take (people|players) on/i,
  "Passing and receiving": /pass|receiv|first touch|control the ball|kick(ing)? to/i,
  "Support and creating space": /space|spread|bunch|crowd|all chase|chase the ball|support|move after|stand still/i,
  "Keeping possession": /keep (the )?ball|possession|lose the ball|losing the ball|give (it|the ball) away/i,
  "2v1 and combination play": /2 ?v ?1|two (vs|v|on) one|combination|give and go|one-?two|wall pass/i,
  "Shooting and finishing": /shoot|shot|scor|finish|goals?\b(?!keep)/i,
  "Ball mastery and confidence": /ball mastery|confiden|both feet|new to football|beginner|scared of the ball/i,
  "1v1 defending (jockeying)": /jockey|dive in|diving in|stance|1 ?v ?1 defend|get beaten|beaten easily/i,
  "Pressing the ball": /press|pressur|close (them )?down|chase (them|the attacker)/i,
  "Cover and balance": /cover|balance|compact|gaps?\b/i,
  "Winning the ball back": /tackl|win (the )?ball|intercept|steal|get the ball back/i,
  "Shielding and protecting the ball": /shield|protect the ball|hold (off|the ball)|strong on the ball/i,
  "Defending as a team": /goal-?side|track|mark(ing)?\b|defend(ing)? (as a|together)|organi[sz]/i,
  "Goalkeeping basics": /keeper|goalkeep|catch|diving save|gk\b/i,
  "Transition: win it and go": /transition|switch off|react|counter|win it and/i,
  "Small-sided games": /small.?sided|match|play more games|just play|game day/i,
  "Communication on the pitch": /talk|call (names|for)|quiet|shout|communicat|silent/i,
};
const LIFE = [
  ["Emotional Control", /angry|anger|upset|cry|calm|frustrat|temper|emotion|sulk|lose (their|his|her) cool/i],
  ["Respect", /respect|fair|push|rude|rules|cheat|fight|bully/i],
  ["Focus", /listen|focus|concentrat|distract|attention|messing about/i],
  ["Communication", /talk|quiet|shy|communicat|call|speak/i],
  ["Leadership", /lead|captain|responsib|organi[sz]e (them|others)|older (ones|kids)/i],
  ["Teamwork", /team|together|selfish|share|help each other|alone/i],
];
const DEFEND = /defen|tackl|press|win (the )?ball|mark(ing)?\b|block|jockey|goal ?keep|keeper|shield|intercept|cover|concede|dive in|get beaten/i;
const ATTACK = /attack|dribbl|pass|shoot|scor|finish|space|support|possession|keep (the )?ball|beat|skills?\b|first touch|receiv/i;

function understand(text, ctx) {
  const t = String(text || "");
  const byFocus = ctx.topics; // { attacking: [names], defending: [...], both: [...] }
  const score = name => {
    const rx = RX[name];
    if (rx) return (t.match(new RegExp(rx.source, "gi")) || []).length;
    // a coach's own topic: count its words in the text
    return name.toLowerCase().split(/\W+/).filter(w => w.length > 3 && t.toLowerCase().includes(w)).length;
  };
  let best = null;
  for (const [focus, names] of Object.entries(byFocus)) for (const name of names) {
    const s = score(name); if (s && (!best || s > best.s)) best = { focus, name, s };
  }
  const d = (t.match(new RegExp(DEFEND.source, "gi")) || []).length, a = (t.match(new RegExp(ATTACK.source, "gi")) || []).length;
  const focus = best ? best.focus : d > a ? "defending" : a ? "attacking" : "both";
  const topic = best ? best.name : ""; // no clear signal: the coach picks
  const life = (LIFE.find(([, rx]) => rx.test(t)) || ["Teamwork"])[0];
  const lifeSkill = ctx.lifeSkills.includes(life) ? life : ctx.lifeSkills[0];
  // "I want them to ..." / "get better at ..." becomes the goal; otherwise name the topic
  const m = t.match(/(?:want (?:them|the players|my players|players) to|get better at|improve(?: their)?|learn to)\s+([^.!?\n]{4,120})/i);
  const goal = m ? m[1].trim().replace(/^\w/, c => c.toUpperCase()) : topic ? `Get better at ${topic.toLowerCase()}` : "";
  const label = { attacking: "attacking", defending: "defending", both: "playing both ways" }[focus];
  return {
    heard: topic ? `You want to work on ${topic.toLowerCase()} (${label}), with ${lifeSkill.toLowerCase()} as the life skill.` : "You want a fun, active session. Pick a focus and topic below.",
    focus, topic, goal, life_skill: lifeSkill, points: [],
    questions: [
      { question: "How confident are they with the ball?", options: ["New to football", "Getting there", "Confident"] },
      { question: "How should the session feel?", options: ["Playful", "Challenging", "Competitive"] },
    ],
  };
}
window.KhelumHelper = { understand };
})();
