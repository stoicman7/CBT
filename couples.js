/**
 * Shared, self-guided exercises for two partners.
 *
 * These are educational adaptations of evidence-informed couple skills.
 * They are not a diagnostic tool or a substitute for assessment and therapy.
 * The REBT worksheet asks each partner to examine their own beliefs; it must
 * never be used to label or invalidate the other partner's feelings or needs.
 */
export const COUPLE_EXERCISES = [
  {
    id: "couple-listening-turns",
    title: "Speaker–Listener Rotation",
    category: "Communication",
    approach: "Behavioural couple skills",
    duration: "15–20 minutes",
    description: "Take turns describing one manageable concern while the other listens, reflects the meaning and feeling, and checks whether they understood. Both people get equal time as speaker and listener.",
    when: "When conversations quickly turn into interruptions, defence, advice, or competing versions of what happened.",
    intro: "Complete the prompts in parallel. Then take turns: one person speaks while the other listens and reflects. Switch roles so both people are heard.",
    steps: [
      "Choose one specific, manageable topic. Avoid starting with the most painful issue or trying to settle several arguments at once.",
      "Partner A speaks for up to three minutes using specific observations and first-person language: “I felt… when… because…”. Partner B does not interrupt, correct details, or prepare a rebuttal.",
      "Partner B summarizes the situation and the feeling or need they heard. Ask: “Did I get that right?” Partner A corrects the summary until it feels accurate; understanding does not mean agreeing.",
      "Switch roles. Partner B speaks and Partner A listens, summarizes, and checks understanding.",
      "Together, identify one point you understand better and one small next step. Stop if either person feels unsafe or the conversation escalates."
    ],
    evidence: "Speaker–listener skills are used in evaluated couple relationship-education programmes. A study of 365 couples found that attentive listening during a partner's stress disclosure was associated with better dyadic coping and higher relationship satisfaction. This association does not prove that one short exercise will improve a relationship.",
    sources: ["cbctCoupleReview", "coupleEducationReview", "coupleListeningStudy"],
    fields: [
      ["a_topic", "Partner A — the specific situation I want to explain"],
      ["b_listening_summary", "Partner B — what I heard Partner A say"],
      ["a_feeling_need", "Partner A — the feeling or need underneath it"],
      ["b_check", "Partner B — what I want to check I understood"],
      ["b_topic", "Partner B — the specific situation I want to explain"],
      ["a_listening_summary", "Partner A — what I heard Partner B say"],
      ["b_feeling_need", "Partner B — the feeling or need underneath it"],
      ["joint_learning", "Together — what did we understand better, and what is one next step?"]
    ]
  },
  {
    id: "couple-cycle-map",
    title: "Map the Shared Conflict Cycle",
    category: "Understanding patterns",
    approach: "Cognitive-behavioural formulation",
    duration: "20 minutes",
    description: "Map how each person's interpretation, emotion, and protective response can unintentionally trigger the next response. The target is the repeating cycle, not a guilty partner.",
    when: "When the same disagreement repeats even though both people want it to stop.",
    intro: "Each partner first maps their own experience of one recent, non-threatening disagreement. Compare the maps to understand the interaction pattern without deciding who is the problem.",
    steps: [
      "Choose one recent disagreement that both partners feel safe discussing. Describe observable events rather than character traits.",
      "Partner A records the trigger, the meaning they gave it, their emotion, and what they did to protect themselves or get a need met.",
      "Partner B completes the same sequence independently. Try not to read or edit the other person's answers while they are writing.",
      "Compare the sequences. Notice how one response may be interpreted by the other person and become the next trigger.",
      "Give the cycle a neutral name, such as “pursue–withdraw” or “criticism–defence”. Each partner identifies one point where they could try a different response."
    ],
    evidence: "Contemporary couple interventions commonly use a relational or dyadic frame, helping partners view distress as a contextual interaction pattern rather than locating the whole problem in one person. This worksheet is a self-guided formulation aid, not a formal clinical assessment.",
    sources: ["cbctCoupleReview", "coupleInterventionReview"],
    fields: [
      ["a_trigger", "Partner A — what happened that I could observe"],
      ["b_trigger", "Partner B — what happened that I could observe"],
      ["a_interpretation", "Partner A — what I told myself it meant"],
      ["b_interpretation", "Partner B — what I told myself it meant"],
      ["a_emotion_response", "Partner A — what I felt and how I reacted"],
      ["b_emotion_response", "Partner B — what I felt and how I reacted"],
      ["a_impact", "Partner A — how my response may have affected the other person"],
      ["b_impact", "Partner B — how my response may have affected the other person"],
      ["joint_cycle", "Together — describe the repeating cycle without blame"],
      ["joint_breakpoint", "Together — one point where either of us can safely interrupt the cycle"]
    ]
  },
  {
    id: "couple-rebt-abcde",
    title: "REBT: Examine Your Own Demands",
    category: "Cognitive and REBT",
    approach: "REBT-informed shared practice",
    duration: "20–25 minutes",
    description: "Use the ABCDE framework to identify rigid demands, awfulising, low frustration tolerance, or global ratings in your own response to a relationship event. Each partner works on their own beliefs.",
    when: "When a disagreement activates thoughts such as “they must always…”, “this is unbearable”, or “if they loved me, they would never…”.",
    intro: "Choose a manageable event. Each partner independently examines their own belief about it. The goal is flexible thinking and clearer requests—not proving that the other person's feelings or boundaries are irrational.",
    steps: [
      "A — Activating event: describe the observable event without adding motives. You may both use the same event, but write your own interpretation.",
      "C — Consequences: note your emotion, bodily response, urge, and behaviour. Distinguish healthy disappointment or concern from overwhelming rage, panic, or despair.",
      "B — Belief: identify the evaluation underneath your reaction. Look for rigid demands (“must”, “should”), awfulising, “I cannot stand it”, or rating a whole person from one action.",
      "D — Dispute your own belief in three ways: empirical (what evidence supports it?), logical (does wanting something make it an absolute necessity?), and pragmatic (does holding this belief help you act toward your values?).",
      "E — Effective alternative: replace the demand with a strong preference, such as “I deeply want consideration, and I can tolerate disappointment; I can make a clear request and decide what boundary I need.”",
      "Share only what you choose. Listen without diagnosing or disputing your partner's private belief. Agree on one respectful action that follows from the more flexible view."
    ],
    evidence: "REBT's ABC/ABCDE model and empirical, logical, and pragmatic disputation are established REBT methods. Couple-specific research exists, including a small study of irrational beliefs in 15 married couples and a randomized rational-emotive couple intervention involving 67 parents seeking divorce. The evidence base is much smaller than the broader CBCT literature; this digital exercise is an educational adaptation, not a validated REBT couple-therapy protocol.",
    sources: ["rebtMaritalConflict", "rebtCoupleTrial", "cbctCoupleReview"],
    fields: [
      ["a_event", "Partner A — A: the observable activating event"],
      ["b_belief", "Partner A — B: the belief or demand I noticed"],
      ["c_consequence", "Partner A — C: my emotion, urge, and behaviour"],
      ["d_dispute", "Partner A — D: evidence, logic, and usefulness questions"],
      ["e_alternative", "Partner A — E: a flexible, rational alternative"],
      ["a_event_b", "Partner B — A: the observable activating event"],
      ["b_belief_b", "Partner B — B: the belief or demand I noticed"],
      ["c_consequence_b", "Partner B — C: my emotion, urge, and behaviour"],
      ["d_dispute_b", "Partner B — D: evidence, logic, and usefulness questions"],
      ["e_alternative_b", "Partner B — E: a flexible, rational alternative"],
      ["joint_action", "Together — one respectful action or request we can agree on"]
    ]
  },
  {
    id: "couple-problem-solving",
    title: "Collaborative Problem-Solving",
    category: "Problem-solving",
    approach: "Behavioural couple skills",
    duration: "20–30 minutes",
    description: "Turn a broad disagreement into one specific, solvable problem. Generate options before evaluating them, then agree on a small trial plan with clear responsibilities and a review date.",
    when: "When you are stuck repeating complaints but have not reached a workable, shared plan.",
    intro: "Work on a concrete problem that is within both partners' influence. The aim is not to decide who wins; it is to find a fair and testable next step.",
    steps: [
      "Each partner writes a neutral description of the problem and what outcome matters to them. Avoid labels such as “lazy”, “selfish”, or “never”.",
      "Agree on one shared problem statement. Separate facts, assumptions, preferences, and practical constraints.",
      "Brainstorm several possible solutions. For this stage, do not criticize or defend options; aim for a range of possibilities.",
      "Evaluate the options for fairness, feasibility, cost, effort, and whether both people can genuinely consent.",
      "Choose one small plan. Specify who will do what, when it will happen, and what would count as a useful result.",
      "Set a review date. If the plan does not work, treat that as information and revise it together rather than as proof that one partner failed."
    ],
    evidence: "Problem definition, brainstorming, option evaluation, negotiation, and follow-up are standard components of behavioural couple interventions and relationship-education programmes. The worksheet structures practice; it does not replace professional help for entrenched or unsafe conflict.",
    sources: ["cbctCoupleReview", "coupleInterventionReview", "coupleEducationReview"],
    fields: [
      ["a_problem", "Partner A — what specific problem needs solving?"],
      ["b_problem", "Partner B — what specific problem needs solving?"],
      ["a_important_outcome", "Partner A — what outcome matters most to me?"],
      ["b_important_outcome", "Partner B — what outcome matters most to me?"],
      ["joint_definition", "Together — our neutral, specific problem statement"],
      ["joint_options", "Together — possible solutions we brainstormed"],
      ["joint_trial", "Together — the small plan we both accept"],
      ["joint_owner_review", "Together — who will do what, by when, and when will we review it?"]
    ]
  },
  {
    id: "couple-needs-requests",
    title: "Turn Needs into Clear Requests",
    category: "Communication",
    approach: "CBT and communication skills",
    duration: "15–20 minutes",
    description: "Practise expressing a feeling, the observable situation, the need or value underneath it, and one specific request. Then switch roles and check that the request leaves room for a real answer.",
    when: "When needs come out as criticism, mind-reading, hints, or global statements about the relationship.",
    intro: "Each partner prepares one request. A request is an invitation to negotiate, not a command. A boundary describes what you will do to protect your wellbeing; it is not a way to control the other person.",
    steps: [
      "Partner A completes: “I feel… when… because I value/need… Would you be willing to…?” Keep the description behavioural and specific.",
      "Partner B paraphrases the request and checks what they understood before answering. They may ask for clarification without attacking.",
      "Partner B gives an honest response: yes, no, or a specific alternative they can genuinely offer. Both people can negotiate timing and feasibility.",
      "Switch roles so Partner B makes a request and Partner A listens and responds.",
      "Write down any agreement in observable terms. Respect a no; discuss compatibility or boundaries without threats, pressure, or punishment."
    ],
    evidence: "Constructive communication, specific positive requests, validation, and negotiation are common components of behavioural and cognitive-behavioural couple interventions. The format here is a practice scaffold rather than a stand-alone treatment protocol.",
    sources: ["cbctCoupleReview", "coupleInterventionReview", "coupleEducationReview"],
    fields: [
      ["a_feeling_situation", "Partner A — I feel… when…"],
      ["b_reflection_a", "Partner B — the need/request I heard from A"],
      ["a_request", "Partner A — because I value/need… would you be willing to…?"],
      ["a_answer", "Partner B — my honest response or workable alternative"],
      ["b_feeling_situation", "Partner B — I feel… when…"],
      ["a_reflection_b", "Partner A — the need/request I heard from B"],
      ["b_request", "Partner B — because I value/need… would you be willing to…?"],
      ["b_answer", "Partner A — my honest response or workable alternative"],
      ["joint_agreement", "Together — what did we freely agree to, and what remains unresolved?"]
    ]
  },
  {
    id: "couple-positive-exchange",
    title: "Positive Behaviour Exchange",
    category: "Positive connection",
    approach: "Behavioural couple skills",
    duration: "10–15 minutes, then practise for one week",
    description: "Notice specific helpful behaviours and choose one small, freely offered action each person can take to support the relationship. This is about building positive interactions, not keeping score or trading affection.",
    when: "When daily stress has crowded out appreciation, warmth, and practical support.",
    intro: "Each partner names something concrete they appreciated and chooses one realistic action they are willing to offer. Neither person owes a matching action, affection, sex, or agreement in return.",
    steps: [
      "Partner A names one specific action by Partner B that they appreciated and explains its impact. Avoid vague praise or using praise as a lead-in to criticism.",
      "Partner B does the same for Partner A. Listen without dismissing or arguing with the appreciation.",
      "Each partner chooses one small, observable action they genuinely want to offer this week. Make it realistic and voluntary.",
      "Check whether either action depends on an assumption, creates an unfair burden, or crosses a boundary. Adjust or remove it if needed.",
      "At the end of the week, discuss what felt helpful and what you learned. Do not treat the exercise as a debt ledger."
    ],
    evidence: "Behavioural couple therapy includes behavioural exchange and efforts to increase constructive, mutually meaningful behaviour. Couple relationship-education reviews also identify positive connection as a major pillar. The effect of any one suggested action will depend on the couple and context.",
    sources: ["coupleInterventionReview", "coupleEducationReview"],
    fields: [
      ["a_appreciation", "Partner A — one specific behaviour from B I appreciated"],
      ["b_appreciation", "Partner B — one specific behaviour from A I appreciated"],
      ["a_offer", "Partner A — one small action I freely choose to offer"],
      ["b_offer", "Partner B — one small action I freely choose to offer"],
      ["joint_check", "Together — are these actions realistic, voluntary, and respectful of boundaries?"],
      ["joint_review", "Together — when will we check what felt helpful?"]
    ]
  },
  {
    id: "couple-timeout-repair",
    title: "Agreed Pause and Repair Plan",
    category: "Emotion regulation",
    approach: "Conflict de-escalation skills",
    duration: "10–15 minutes",
    description: "Agree in advance how either person can pause an escalating discussion, regulate, and return at a clear time. A pause is not silent punishment or an indefinite withdrawal.",
    when: "When discussions become too heated for either person to listen, think clearly, or respond respectfully.",
    intro: "Make this plan while you are both calm. Either person must be free to request a pause. Never use a pause agreement to block someone from seeking safety or support.",
    steps: [
      "Each partner identifies their early signs of overload, such as rising voice, racing thoughts, shutting down, or an urge to attack or flee.",
      "Choose a neutral phrase either partner can use to request a pause. The request should be accepted without following, cornering, or continuing the argument.",
      "Agree on a realistic return time and place. If more time is needed, communicate that and propose a new time rather than disappearing indefinitely.",
      "During the pause, each person uses a non-harmful calming activity and avoids rehearsing accusations, sending hostile messages, or recruiting others to escalate the dispute.",
      "When you return, each person states one thing they understand, one thing they regret if applicable, and one specific issue to address. Resume only if both freely agree."
    ],
    evidence: "Time-out and emotion-regulation skills are taught in some evaluated relationship-education programmes to manage conflict. This is a general de-escalation scaffold, not a safety plan for violence, coercion, stalking, or intimidation.",
    sources: ["coupleEducationReview", "coupleInterventionReview", "coupleSafety"],
    fields: [
      ["a_early_signs", "Partner A — my early signs that I am becoming overwhelmed"],
      ["b_early_signs", "Partner B — my early signs that I am becoming overwhelmed"],
      ["a_calm_action", "Partner A — what helps me settle safely during a pause"],
      ["b_calm_action", "Partner B — what helps me settle safely during a pause"],
      ["joint_signal", "Together — the pause phrase either partner can use"],
      ["joint_return", "Together — how and when we will return to the discussion"],
      ["joint_repair", "Together — one respectful way to reopen the conversation"]
    ]
  },
  {
    id: "couple-expectation-test",
    title: "Test a Relationship Prediction",
    category: "Behavioural experiments",
    approach: "CBT behavioural experiment",
    duration: "Plan 15 minutes; review after a small agreed trial",
    description: "Identify a prediction about an everyday interaction and test it with a low-risk, transparent, mutually agreed action. Compare the prediction with what actually happens.",
    when: "When assumptions about what a partner will think or do are driving avoidance, resentment, or repeated misunderstandings.",
    intro: "Choose a small experiment that both people understand and freely accept. Do not create a trap, withhold information, provoke jealousy, or secretly test a partner.",
    steps: [
      "Each partner writes one prediction about a specific, low-stakes situation. Rate how strongly you believe it and what makes you expect it.",
      "Identify what evidence would support or weaken the prediction. Consider alternative explanations before you begin.",
      "Agree on one transparent, respectful action that can test the prediction without violating either person's boundaries.",
      "Decide in advance what you will observe and when you will review it. Do not move the goalposts after seeing the result.",
      "Compare the result with the prediction. Update the belief proportionately; one outcome does not prove a universal rule about your partner or relationship."
    ],
    evidence: "Behavioural experiments are an established CBT method for testing predictions. Their use here is adapted to everyday relationship expectations; this specific worksheet has not itself been evaluated as a couples intervention.",
    sources: ["cbctCoupleReview", "coupleInterventionReview"],
    fields: [
      ["a_prediction", "Partner A — my prediction and how strongly I believe it"],
      ["b_prediction", "Partner B — my prediction and how strongly I believe it"],
      ["joint_test", "Together — the transparent, low-risk action we both agree to test"],
      ["joint_observation", "Together — what we will observe and what would count as evidence"],
      ["a_result", "Partner A — what I noticed after the experiment"],
      ["b_result", "Partner B — what I noticed after the experiment"],
      ["joint_update", "Together — what did we learn, and what remains uncertain?"]
    ]
  },
  {
    id: "couple-connection-plan",
    title: "Plan a Shared Positive Activity",
    category: "Positive connection",
    approach: "Behavioural activation and relationship education",
    duration: "15 minutes to plan; choose a mutually acceptable activity",
    description: "Protect a small period for an activity that both people find enjoyable, meaningful, or restorative. The activity is for connection, not a disguised meeting to settle conflict.",
    when: "When the relationship has become dominated by logistics, stress, or problem-focused conversations.",
    intro: "Plan something that is accessible, affordable, and genuinely welcome to both partners. The activity does not need to be elaborate.",
    steps: [
      "Each partner lists a few activities they would enjoy or find meaningful. Include quiet, inexpensive, at-home, and accessible possibilities.",
      "Compare lists and look for overlap. If there is no overlap, take turns choosing rather than forcing one person to participate.",
      "Choose one specific activity and agree on a realistic time, duration, and any practical arrangements.",
      "During the activity, avoid turning it into a relationship review unless both people explicitly want that. Be present and curious.",
      "Afterwards, each partner says what they enjoyed and whether they would like to repeat, adapt, or choose something different next time."
    ],
    evidence: "Relationship-education reviews identify strengthening positive connection, friendship, and shared rewarding experiences as common programme targets. This planning tool is an educational prompt; it does not imply that enjoyable activities alone resolve serious relationship distress.",
    sources: ["coupleEducationReview", "coupleInterventionReview"],
    fields: [
      ["a_activities", "Partner A — activities I would genuinely enjoy"],
      ["b_activities", "Partner B — activities I would genuinely enjoy"],
      ["joint_choice", "Together — the activity we both freely choose"],
      ["joint_arrangements", "Together — time, duration, accessibility, and practical arrangements"],
      ["a_reflection", "Partner A — what felt connecting or enjoyable afterwards?"],
      ["b_reflection", "Partner B — what felt connecting or enjoyable afterwards?"],
      ["joint_next", "Together — repeat, adapt, or choose something different?"]
    ]
  }
];
