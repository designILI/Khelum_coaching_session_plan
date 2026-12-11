// Key ideas to remind coaches and players, in short words. Written for Khelum in our own words,
// drawing on: the FA Four Corner Model (England Football), ICOACHKIDS ("put kids first"),
// the KNVB / Dutch youth model (4v4, game forms, guided discovery, 4 praises to 1 correction),
// US Soccer game models (moments of the game) and child safeguarding good practice
// (U.S. Center for SafeSport's abuse prevention policies). Check your own federation's
// and Khelum's child protection policy too. Edit freely.
window.KHELUM_CONCEPTS = {
  // The four corners: every player grows in all four, and they help each other.
  corners: [
    { id: "tech", label: "Technical and tactical", kid: "My skills", icon: "ball", c: "var(--cone)",
      coach: "Ball skills and game understanding: what to do, and when.", look: "Tries skills in games, makes choices, sees space." },
    { id: "phys", label: "Physical", kid: "My body", icon: "sun", c: "var(--pitch)",
      coach: "Moving well: balance, agility, speed, coordination, rest and water.", look: "Moves with control, changes direction, knows when to rest." },
    { id: "psych", label: "Psychological", kid: "My mind", icon: "bulb", c: "var(--sky)",
      coach: "Confidence, focus, bravery, and bouncing back from mistakes.", look: "Tries again after a mistake, stays focused, is brave on the ball." },
    { id: "soc", label: "Social", kid: "My team", icon: "users", c: "var(--grape)",
      coach: "Teamwork, talking, respect and helping each other.", look: "Talks, encourages, includes others, respects everyone." },
  ],
  // what each life skill grows in the mind and team corners
  lifeCorners: {
    Teamwork: ["Feel part of the team", "Pass to and include everyone"],
    Communication: ["Speak up with confidence", "Call names and help with words"],
    Focus: ["Stay focused on the task", "Listen and respond to teammates"],
    "Emotional Control": ["Stay calm and bounce back", "Encourage, don't blame"],
    Respect: ["Play fair even when losing", "Respect teammates, opponents and referees"],
    Leadership: ["Take responsibility", "Help organise and lift others"],
  },
  // a body line for each age band
  bodyByStage: {
    U6: "Run, stop, jump and turn with control", U8: "Quick feet and changes of direction", U10: "Agility and balance with the ball",
    U12: "Speed of feet and good landing", U14: "Strength through good movement, rest when growing", U16: "Speed, power and recovery",
  },
  // moments of the game (US Soccer game models): two for U10 and under, four from U11
  moments: {
    two: [
      { label: "When we have the ball", lines: ["Make the pitch big: wide and deep", "Go forward by dribbling or short passes", "Can't go forward? Keep it until you can", "Near goal: take players on or find the free player"] },
      { label: "When they have the ball", lines: ["Stop them going forward", "Win it back as high up as we can, together", "Near our goal: protect it and win the ball"] },
    ],
    four: [
      { label: "When we have the ball", lines: ["Make the pitch big", "Play forward when we can, keep it when we can't", "Create chances with 1v1s and free players"] },
      { label: "When we lose it", lines: ["React at once: nearest player presses", "Others get compact behind the ball"] },
      { label: "When they have the ball", lines: ["Stay compact, stop forward passes", "Press together to win it back"] },
      { label: "When we win it", lines: ["Look forward first: can we attack fast?", "If not, keep it and spread out"] },
    ],
  },
  // reminders for the coach, by part of the session
  coach: {
    before: ["Check the ground: stones, holes, water, broken glass", "Water, first aid kit and a phone ready", "Set up all areas before players arrive", "Plan ready: one topic, two or three points", "Greet every child by name as they arrive"],
    during: ["Four praises for every correction", "Talk for under a minute; let them play", "Ask, don't tell: one question, then play", "Most of the time in games, not drills", "Change the game (space, numbers, rules) instead of a speech", "Everyone plays, everyone has a ball"],
    after: ["Two questions: what did we learn, what was fun?", "Praise effort by name", "Note one thing for next session", "Make sure every child is picked up safely"],
  },
  // keeping children safe: plain rules for volunteer coaches
  safe: [
    "Be seen and heard: meet children in open places where other adults can see and hear",
    "Never be alone with one child out of sight; if a child needs to talk, stay in view of others",
    "Messages to players include a parent or another coach; use the team group, not private chats",
    "No lifts alone with one child unless a parent has agreed and another adult knows",
    "Touch only when needed, in the open (a high-five, helping an injury), and explain first",
    "No shouting, name-calling, or exercise as punishment",
    "Stop bullying and teasing straight away",
    "If a child tells you something worrying, listen, stay calm, don't promise secrecy, and report it to your driver or Khelum's safeguarding lead the same day",
  ],
  // the KNVB-style shape of a session and of challenge
  shape: {
    gameShare: "About three quarters of the time in games with opponents; one quarter practising.",
    resistance: ["No opponent", "Passive opponent", "Half-active opponent", "Full game"],
    fourv4: "4v4 is the smallest real game: everyone has options forwards, sideways and back, and nobody can hide.",
  },
  // short promises for players, for the huddle card
  players: [
    { text: "Brave on the ball", corner: "psych" },
    { text: "Mistakes help me learn", corner: "psych" },
    { text: "Head up, find the space", corner: "tech" },
    { text: "Call names, help my team", corner: "soc" },
    { text: "Respect everyone", corner: "soc" },
    { text: "Water and rest keep me strong", corner: "phys" },
  ],
};
