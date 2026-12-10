// Khelum session guidance. Age outcomes and Laws of the Game come from
// "KF_ Session topic and rules". Reflection questions, cues and takeaways
// for each life-skill topic are starter prompts: edit them to suit your coaches.
window.KHELUM = {
  flow: ["Warm-up and connection", "Core activity linked to the topic", "Reflection and discussion", "Closing takeaway"],

  ages: [
    { id: "U8", label: "U8", years: "Ages 6–8", young: true,
      focus: "Joy, safety, and basic social awareness",
      outcomes: ["Developing a love for play and movement.", "Feeling safe, welcomed, and included in the session.", "Following simple instructions with support.", "Learning to take turns and respect space.", "Expressing emotions in healthy ways.", "Understanding basic rules and boundaries."],
      emphasis: ["Creating a fun, playful, and non-judgmental environment.", "Using short, clear, and repeated instructions.", "Encouraging effort and participation over results.", "Offering reassurance and positive reinforcement.", "Modelling kindness, patience, and calm behaviour."] },
    { id: "U10", label: "U10", years: "Ages 8–10", young: true,
      focus: "Confidence, cooperation, and routine",
      outcomes: ["Showing improved focus and attention during activities.", "Working cooperatively with teammates.", "Communicating needs, ideas, and feelings respectfully.", "Beginning to manage wins, losses, and mistakes.", "Developing consistency in attendance and effort."],
      emphasis: ["Reinforcing positive behaviour and teamwork consistently.", "Encouraging players to speak up and ask questions.", "Introducing simple routines and expectations.", "Helping players process emotions after wins and losses.", "Recognising effort, improvement, and helping behaviour."] },
    { id: "U12", label: "U11–U12", years: "Ages 10–12", young: false,
      focus: "Responsibility, self-control, and awareness",
      outcomes: ["Demonstrating self-discipline during sessions.", "Taking responsibility for behaviour and actions.", "Regulating emotions during challenges and competition.", "Communicating clearly with peers and coaches.", "Understanding how learnings apply beyond the field."],
      emphasis: ["Holding players accountable with clarity and care.", "Encouraging reflection instead of punishment.", "Supporting peer learning and shared responsibility.", "Naming and reinforcing positive choices and behaviours.", "Connecting session learnings to school and daily life."] },
    { id: "U13", label: "U13", years: "Age 13", young: false,
      focus: "Leadership, decision-making, and accountability",
      outcomes: ["Showing ownership of learning, effort, and behaviour.", "Demonstrating leadership through actions and support of others.", "Making better decisions under pressure.", "Managing emotions with maturity and resilience.", "Supporting peers and younger players positively.", "Beginning to understand long-term effort, discipline, and goals."],
      emphasis: ["Treating players as young leaders, not just participants.", "Encouraging honest self-reflection and feedback.", "Giving players responsibility within sessions.", "Challenging players while providing emotional support.", "Modelling respect, discipline, and composure consistently."] },
  ],

  themes: ["Ball Mastery", "Dribbling", "Passing & Receiving", "Attacking", "Defending", "Goalkeeping", "Fun Games"],

  topics: {
    "Teamwork": {
      look: ["Players share the ball and space", "Frozen or tagged teammates get rescued", "Players cheer each other on"],
      young: ["Who helped you today?", "How did your team work together to win?", "How can you help a teammate next time?"],
      older: ["When did our team work best today, and why?", "What did you do so someone else could succeed?", "Where do you need teamwork at school or at home?"],
      takeaway: "Together we are stronger." },
    "Focus": {
      look: ["Quick reactions to the coach's call", "Eyes up and scanning", "Back on task after a mistake"],
      young: ["What did you have to listen for in the game?", "When was it hard to concentrate?", "What helps you listen to the coach?"],
      older: ["What distracted you today, and how did you get back on task?", "Which moment needed your full focus?", "How can this kind of focus help you in class?"],
      takeaway: "Eyes up, ears open, mind ready." },
    "Respect": {
      look: ["No pushing or pulling; safe play", "Players accept decisions and rules", "High fives and kind words to all"],
      young: ["How did we keep each other safe today?", "How do we show respect to coaches and teammates?", "What do we say if we bump into someone?"],
      older: ["How did you treat an opponent who beat you?", "Did you follow the rules even when nobody was watching?", "How do you show respect at school and at home?"],
      takeaway: "Respect teammates, opponents, coaches and the game." },
    "Communication": {
      look: ["Players call names before passing", "Asking for help out loud", "Positive talk after mistakes"],
      young: ["How did you ask for the ball or for help?", "Did you say your teammate's name?", "What is a kind thing to say to a friend?"],
      older: ["Which words helped your team the most today?", "How did you talk to each other when things went wrong?", "When should you have spoken up but didn't?"],
      takeaway: "Talk, listen, help." },
    "Leadership": {
      look: ["Players organise and encourage others", "Someone helps a less confident player", "Owning mistakes without blaming"],
      young: ["Who showed us a good example today?", "How can you help a friend who is stuck?", "What does a good helper do?"],
      older: ["When did you lead without being the captain?", "How did you help someone younger or less confident?", "What should a leader do when the team is losing?"],
      takeaway: "Lead by example." },
    "Emotional Control": {
      look: ["Calm reaction to losing or being tagged", "Restarting quickly after mistakes", "Celebrating fairly when winning"],
      young: ["How did you feel when you got tagged or lost the ball?", "What can we do when we feel angry or sad?", "How did you feel when you won?"],
      older: ["What happened in your body when you made a mistake?", "What helped you calm down and go again?", "How do you handle pressure in exams or at home?"],
      takeaway: "Breathe, reset, go again." },
  },

  laws: [
    ["The Field of Play", "A rectangular field with clearly marked lines, goal areas, penalty areas, and goals at each end.", "Ensures a safe, fair, and standard playing surface for all teams."],
    ["The Ball", "A round ball of approved size, weight, and material.", "Provides consistency and fairness in how the game is played."],
    ["The Players", "Two teams, each with a maximum of 11 players including one goalkeeper. Substitutions as per competition rules.", "Maintains balance and structure in the game."],
    ["The Players' Equipment", "Jersey, shorts, socks, shin guards, and footwear. Unsafe items are not allowed.", "Protects players from injury."],
    ["The Referee", "The referee has full authority to enforce the Laws and ensure fair play.", "Keeps control, discipline, and fairness in the game."],
    ["The Other Match Officials", "Assistant referees and other officials support the referee.", "Ensures accurate decisions and smooth match flow."],
    ["The Duration of the Match", "Two halves of equal length, with added time for stoppages.", "Ensures fairness in playing time."],
    ["The Start and Restart of Play", "Kick-off starts the match and restarts play after a goal or stoppage.", "Provides a clear and fair way to resume the game."],
    ["The Ball In and Out of Play", "Out of play when it fully crosses the goal line or touchline, or when the referee stops play.", "Determines when the game should continue or stop."],
    ["Determining the Outcome", "A goal is scored when the whole ball crosses the goal line between the posts and under the crossbar.", "Decides the winner of the match."],
    ["Offside", "A player nearer the opponents' goal line than the ball and second-last defender when the ball is played to them, and gaining an advantage.", "Prevents goal-hanging and promotes team play."],
    ["Fouls and Misconduct", "Tripping, pushing, handball, or dangerous play result in free kicks, penalties, or cards.", "Protects players and encourages respect."],
    ["Free Kicks", "Restart play after fouls; can be direct or indirect.", "Punishes unfair play and restores fairness."],
    ["The Penalty Kick", "Awarded when a foul is committed inside the penalty area.", "A fair scoring chance after a serious foul."],
    ["The Throw-In", "When the ball crosses the touchline; both hands, from behind the head.", "Restarts play correctly and fairly."],
    ["The Goal Kick", "When the attacking team last touched the ball before it crossed the goal line without scoring.", "Restarts play fairly for the defending team."],
    ["The Corner Kick", "When the defending team last touched the ball before it crossed the goal line without scoring.", "Rewards attacking play."],
  ],
};
