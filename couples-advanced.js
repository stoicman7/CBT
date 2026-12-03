/**
 * Additional couples techniques and tools. These are educational adaptations,
 * not individually validated therapy protocols or substitutes for clinical care.
 */
export const COUPLE_ADVANCED_EXERCISES = [
  {
    id: "couple-deep-formulation",
    title: "DEEP Map: Understand the Pattern Beneath the Argument",
    category: "IBCT & Acceptance",
    approach: "Integrative Behavioural Couple Therapy (IBCT) formulation",
    duration: "20–25 minutes",
    description: "Map four layers that can shape a recurring disagreement: differences between partners, emotional sensitivities, external pressures, and the interaction pattern. This helps both partners understand the context before choosing a change.",
    when: "When the same argument keeps returning and the visible topic seems smaller than the emotions it triggers.",
    intro: "Complete the prompts from your own perspective first. Then build one shared map. The DEEP framework is a way to organise understanding, not a diagnosis or a score.",
    steps: [
      "D — Differences: each partner names preferences, temperaments, priorities, or expectations that differ. Do not decide that one person's preference is the correct one.",
      "E — Emotional sensitivities: name the vulnerable feelings or concerns that may be activated, such as feeling dismissed, controlled, alone, criticised, or not important. Share only what feels safe.",
      "E — External pressures: identify stressors outside the relationship, such as work, money, health, caregiving, distance, or lack of time. Do not treat outside pressures as excuses for harmful behaviour.",
      "P — Patterns: describe the repeating sequence: what tends to trigger it, how each person reacts, and how one reaction becomes the next trigger.",
      "Together, write a brief shared formulation: “When ___ happens, the pressure or sensitivity of ___ can lead us into ___; we want to respond by ___.”",
      "Choose one practical change and one acceptance or support response. Revisit the map when new information appears."
    ],
    evidence: "The DEEP formulation is an IBCT framework used in clinical couple therapy to organise differences, emotional sensitivities, external stressors, and interaction patterns. IBCT is among couple-therapy models with empirical support, although a 2026 systematic review using the Chambless criteria classified it as having modest rather than strong empirical support because of sample-size and independent-replication limitations. This self-guided worksheet is an educational adaptation, not a clinical formulation.",
    sources: ["coupleInterventionReview", "coupleModels2026", "ibctCommunicationStudy"],
    fields: [
      ["a_differences", "Partner A — differences or preferences that matter to me"],
      ["b_differences", "Partner B — differences or preferences that matter to me"],
      ["a_sensitivities", "Partner A — the vulnerable feeling or concern that may be activated"],
      ["b_sensitivities", "Partner B — the vulnerable feeling or concern that may be activated"],
      ["joint_pressures", "Together — outside pressures affecting us at the moment"],
      ["joint_pattern", "Together — describe the repeating interaction pattern without blame"],
      ["joint_strengths", "Together — what helps us interrupt or soften this pattern?"],
      ["joint_next", "Together — one practical change and one supportive response to try"]
    ]
  },
  {
    id: "couple-unified-detachment",
    title: "Unified Detachment: Put the Cycle Outside the Relationship",
    category: "IBCT & Acceptance",
    approach: "IBCT unified detachment",
    duration: "15–20 minutes",
    description: "Describe a recurring conflict as a shared pattern that both partners can observe, rather than as proof that one partner is the problem. The aim is a calmer, more objective view—not avoidance of responsibility.",
    when: "When a discussion quickly becomes “you always do this” versus “no, you do that”.",
    intro: "Choose one repeated, manageable pattern. Give the pattern a neutral name and examine what it does to both of you. Each person still remains responsible for their own actions.",
    steps: [
      "Describe the sequence in observable terms. Avoid personality labels, diagnoses, or assumptions about hidden motives.",
      "Give the cycle a short, neutral name such as “the pressure–withdraw loop” or “the criticism–defence spiral”. Avoid names that mock either partner.",
      "Partner A describes what the cycle pulls them toward doing and what it costs them. Partner B listens, then reflects the meaning without rebuttal.",
      "Switch roles. Partner B describes their experience while Partner A listens and reflects.",
      "Together, speak about the pattern as an “it”: “When the ___ cycle starts, it tends to make us ___.” Identify the earliest point where either person can pause or respond differently.",
      "Choose one small interruption each partner is willing to try. This does not excuse insults, threats, intimidation, or other harmful behaviour."
    ],
    evidence: "Unified detachment is an IBCT strategy: partners are helped to take a more objective, non-blaming view of a recurring interaction pattern as something affecting the relationship, rather than treating the partner as the problem. It is a clinical concept adapted here for self-guided reflection.",
    sources: ["ibctCommunicationStudy", "coupleInterventionReview", "coupleModels2026"],
    fields: [
      ["a_cycle_experience", "Partner A — what the cycle makes me think, feel, and do"],
      ["b_cycle_experience", "Partner B — what the cycle makes me think, feel, and do"],
      ["joint_cycle_name", "Together — a neutral name for the pattern"],
      ["joint_sequence", "Together — the usual sequence from trigger to reaction"],
      ["a_interrupt", "Partner A — one early point where I can respond differently"],
      ["b_interrupt", "Partner B — one early point where I can respond differently"],
      ["joint_statement", "Together — how we want to describe and face this pattern as a team"]
    ]
  },
  {
    id: "couple-empathic-joining",
    title: "Empathic Joining: Share the Softer Feeling Underneath",
    category: "IBCT & Acceptance",
    approach: "IBCT empathic joining",
    duration: "15–20 minutes",
    description: "Practise expressing a vulnerable feeling beneath a surface reaction, while the other partner listens with curiosity and compassion. The aim is understanding, not forcing agreement or an apology.",
    when: "When irritation, criticism, or withdrawal may be covering hurt, fear, disappointment, loneliness, or a wish to feel understood.",
    intro: "Choose a low-intensity example. Each person decides what they are comfortable sharing. No one is required to disclose trauma, private history, or anything they do not wish to share.",
    steps: [
      "Partner A completes: “When ___ happened, beneath my first reaction I felt ___; what mattered to me was ___.” Describe a specific event rather than the other person's character.",
      "Partner B listens without explaining, correcting, or defending. Reflect: “It sounds as though you felt ___ because ___ mattered to you. Have I understood?”",
      "Partner A clarifies what was understood and what was missed. Partner B does not have to agree with every interpretation to show that they understand the feeling.",
      "Switch roles. Partner B shares a softer feeling and Partner A reflects it.",
      "Each partner names one thing they understand better. Decide whether a practical request is needed, or whether being heard is enough for this conversation.",
      "Stop or switch to a neutral topic if either person feels pressured, overwhelmed, or unsafe."
    ],
    evidence: "Empathic joining is an IBCT strategy that explores softer emotions (such as hurt or disappointment) beneath harder surface emotions (such as anger or irritation). Research on IBCT/TBCT describes this as a way to increase emotional understanding and acceptance; the self-guided dialogue here is an adaptation, not a validated treatment protocol.",
    sources: ["ibctCommunicationStudy", "coupleInterventionReview"],
    fields: [
      ["a_soft_feeling", "Partner A — what I felt beneath my first reaction"],
      ["a_underlying_need", "Partner A — what mattered to me in that moment"],
      ["b_reflection_a", "Partner B — the feeling and meaning I heard from A"],
      ["b_soft_feeling", "Partner B — what I felt beneath my first reaction"],
      ["b_underlying_need", "Partner B — what mattered to me in that moment"],
      ["a_reflection_b", "Partner A — the feeling and meaning I heard from B"],
      ["joint_understanding", "Together — one thing we understand better now"]
    ]
  },
  {
    id: "couple-tolerance-building",
    title: "Tolerance Building: Understand a Recurring Difference",
    category: "IBCT & Acceptance",
    approach: "IBCT tolerance building",
    duration: "20 minutes",
    description: "Examine a recurring difference that may not be fully solvable. Understand its context and impact, distinguish acceptance from approval, and decide what can change and what needs a respectful boundary.",
    when: "When the same personal difference keeps producing frustration even after several reasonable attempts to solve it.",
    intro: "Use this only for differences that can be discussed safely. Acceptance never means accepting coercion, disrespect, discrimination, or harm.",
    steps: [
      "Each partner names one concrete behaviour or preference that repeatedly creates friction. Describe its impact without turning it into a global judgement.",
      "Each partner explains the context behind their own preference or behaviour: what it means to them, what constraints exist, and what they may not have noticed about its impact.",
      "Reflect on the wider context. Is the behaviour linked to a valued strength, an external pressure, a different priority, or a practical constraint? Do not invent a positive explanation that contradicts the facts.",
      "Separate three questions: what can reasonably change, what may need accommodation, and what crosses a personal boundary.",
      "Each partner states one change they are willing to make and one difference they can approach with greater flexibility.",
      "Agree how you will review the arrangement. Acceptance of a difference does not remove the right to revisit it if its impact changes."
    ],
    evidence: "Tolerance building is an IBCT acceptance strategy that places a frustrating behaviour in context and helps partners respond less reactively to differences that may not be fully changeable. The technique is described in clinical IBCT literature; this worksheet is an educational adaptation.",
    sources: ["ibctCommunicationStudy", "coupleInterventionReview"],
    fields: [
      ["a_difference", "Partner A — the recurring difference and its impact on me"],
      ["b_difference", "Partner B — the recurring difference and its impact on me"],
      ["a_context", "Partner A — context, preference, or constraint behind my view"],
      ["b_context", "Partner B — context, preference, or constraint behind my view"],
      ["joint_change", "Together — what can reasonably change?"],
      ["joint_acceptance", "Together — what difference may need accommodation?"],
      ["joint_boundary", "Together — what boundary or protection must be respected?"],
      ["joint_review", "Together — when and how will we review this arrangement?"]
    ]
  },
  {
    id: "couple-dyadic-coping",
    title: "Dyadic Coping: Support Each Other Through Outside Stress",
    category: "Stress & Support",
    approach: "Couple coping and relationship education",
    duration: "15–20 minutes",
    description: "Treat an external stressor as something you can understand together. Identify whether each partner needs listening, practical help, shared problem-solving, reassurance, or space before deciding what support would actually help.",
    when: "When work, finances, health, family demands, distance, or other stressors are spilling into the relationship.",
    intro: "Choose one current stressor outside the relationship. Ask what kind of support is wanted instead of assuming. Supporting a partner does not mean taking over their decisions.",
    steps: [
      "Partner A describes the stressor, what is within their control, and what feels hardest. Partner B listens and asks what kind of support would help.",
      "Partner A chooses one or more forms of support: listening, emotional reassurance, practical help, brainstorming, or respectful space. Partner B checks what they can genuinely offer.",
      "Switch roles so Partner B describes a stressor and Partner A asks what support is wanted.",
      "Identify any shared pressure. Separate the practical problem from the emotional impact it is having on each person.",
      "Agree on one shared action and one individual action. Specify what each person is and is not taking responsibility for.",
      "Review whether the support was helpful; change it if the need or circumstances shift."
    ],
    evidence: "Couple relationship education includes dyadic coping and communication about stress. A randomized trial involving 159 couples found small improvements in relationship satisfaction and dyadic coping after a structured coping-enhancement programme, including a shorter self-learning format. This brief worksheet is not that programme and should not be presented as an equivalent intervention.",
    sources: ["coupleDyadicCopingRCT", "coupleEducationReview", "coupleInterventionReview"],
    fields: [
      ["a_stressor", "Partner A — the stressor and its impact on me"],
      ["a_support", "Partner A — the kind of support I want right now"],
      ["b_offer_a", "Partner B — what support I can realistically offer A"],
      ["b_stressor", "Partner B — the stressor and its impact on me"],
      ["b_support", "Partner B — the kind of support I want right now"],
      ["a_offer_b", "Partner A — what support I can realistically offer B"],
      ["joint_shared_pressure", "Together — what outside pressure are we facing?"],
      ["joint_plan", "Together — one shared action and one individual action"],
      ["joint_review", "Together — how will we tell whether the support is helping?"]
    ]
  },
  {
    id: "couple-cognitive-reappraisal",
    title: "Cognitive Reappraisal: Check the Meaning You Gave an Event",
    category: "Cognitive & REBT",
    approach: "Cognitive-behavioural couple skill",
    duration: "20 minutes",
    description: "Separate an observable event from the meaning each partner assigned to it. Examine evidence and alternative explanations without minimising impact or treating assumptions as facts.",
    when: "When mind-reading, overgeneralising, catastrophising, or assuming intent is intensifying a disagreement.",
    intro: "Each person examines their own interpretation. Do not use cognitive restructuring to tell the other partner that their experience is wrong or that a valid boundary is irrational.",
    steps: [
      "Write the observable event as a neutral camera description. Leave out words that assume motive, such as “ignored me on purpose”.",
      "Partner A records the first interpretation, the emotion it triggered, and how strongly they believed it at the time.",
      "Partner B does the same independently. Do not debate the interpretations while either partner is writing.",
      "For each interpretation, ask: what supports it, what does not fit, what information is missing, and what else could explain the event?",
      "Create a balanced alternative that respects the impact while acknowledging uncertainty. For example: “I felt dismissed; I do not yet know whether that was the intention, and I can ask directly.”",
      "Turn the updated understanding into a specific request or boundary, not a demand that the other person adopt your interpretation."
    ],
    evidence: "Cognitive-behavioural couple therapy addresses how partners interpret one another's behaviour as well as the behaviour itself. Cognitive restructuring is an established CBT method; the couple-specific worksheet is an educational adaptation and has not been validated independently.",
    sources: ["cbctCoupleReview", "coupleModels2026", "coupleInterventionReview"],
    fields: [
      ["a_event", "Partner A — the observable event"],
      ["a_interpretation", "Partner A — the meaning I first gave it and how strongly I believed it"],
      ["a_evidence", "Partner A — evidence for, against, and information I do not yet have"],
      ["b_event", "Partner B — the observable event"],
      ["b_interpretation", "Partner B — the meaning I first gave it and how strongly I believed it"],
      ["b_evidence", "Partner B — evidence for, against, and information I do not yet have"],
      ["joint_alternative", "Together — a balanced interpretation that respects both experiences"],
      ["joint_request", "Together — one clear question, request, or boundary"]
    ]
  },
  {
    id: "couple-values-map",
    title: "Shared Values and Relationship Priorities",
    category: "Values & Commitment",
    approach: "Relationship education and values clarification",
    duration: "20–25 minutes",
    description: "Clarify what each partner wants the relationship to stand for, where priorities overlap, and where they differ. Translate one shared value into a small observable action.",
    when: "When the relationship feels busy or reactive and you want to reconnect with what matters to both of you.",
    intro: "Values are directions, not performance scores. You do not need identical priorities. Choose a shared action that both partners genuinely endorse.",
    steps: [
      "Each partner chooses three values they want the relationship to express, such as respect, honesty, reliability, warmth, independence, play, learning, or mutual support.",
      "For each value, write one behaviour that would make it visible in ordinary life. Avoid using vague standards as a way to criticise the other person.",
      "Compare the lists. Identify shared values, complementary values, and differences that need negotiation.",
      "Choose one shared value to practise during the coming week. Make the action small, specific, and within both partners' control.",
      "Each partner names one obstacle and one support that would make the action more realistic.",
      "Review what you learned without grading the relationship or treating one missed action as proof of failure."
    ],
    evidence: "Relationship-education reviews identify strengthening positive connection and commitment—including prioritising the relationship and considering a shared future—as recurring programme pillars. This values exercise is a self-guided reflection tool, not a validated outcome measure.",
    sources: ["coupleEducationReview", "coupleDyadicCopingRCT"],
    fields: [
      ["a_values", "Partner A — three values I want our relationship to express"],
      ["a_behaviours", "Partner A — what those values would look like in daily behaviour"],
      ["b_values", "Partner B — three values I want our relationship to express"],
      ["b_behaviours", "Partner B — what those values would look like in daily behaviour"],
      ["joint_overlap", "Together — shared values, complementary values, and differences"],
      ["joint_action", "Together — one small action that expresses a shared value"],
      ["joint_obstacles", "Together — likely obstacles and the support that would help"]
    ]
  },
  {
    id: "couple-fair-exchange",
    title: "Fair Exchange: Make a Clear Behavioural Agreement",
    category: "Behavioural Agreements",
    approach: "Traditional behavioural couple therapy",
    duration: "20–30 minutes",
    description: "Turn a recurring practical complaint into a specific agreement that both people consider workable and fair. Behavioural agreements should be voluntary, observable, revisable, and never a transaction for affection or consent.",
    when: "When a repeated practical issue—time, chores, planning, follow-through, or responsibilities—keeps creating resentment.",
    intro: "Choose one small, concrete issue. A fair agreement is not a scorecard or a way to control a partner. Both people must be able to say no or propose another arrangement.",
    steps: [
      "Describe the problem in observable terms. Replace “you never help” with the specific task, frequency, or missed hand-off.",
      "Each partner describes the impact, their capacity, and what would feel fair. Include time, money, health, energy, and other constraints.",
      "Brainstorm several ways to divide, share, simplify, outsource, or stop the task. Avoid assuming that one person's time is more valuable.",
      "Choose a small trial agreement both partners freely accept. Define exactly who will do what and by when.",
      "Decide what happens when the plan becomes impossible: how will the person communicate, renegotiate, or arrange a backup?",
      "Set a review date. Revise the agreement based on experience rather than using a missed task to attack someone's character."
    ],
    evidence: "Behavioural couple therapy uses behavioural exchange, negotiation, communication, and problem-solving to help partners develop mutually acceptable agreements. This practical worksheet is an educational adaptation; it is not the same as a clinician-supervised behavioural contract.",
    sources: ["coupleInterventionReview", "coupleModels2026"],
    fields: [
      ["a_issue", "Partner A — the specific recurring practical issue and its impact"],
      ["b_issue", "Partner B — the specific recurring practical issue and its impact"],
      ["a_capacity", "Partner A — my realistic capacity and constraints"],
      ["b_capacity", "Partner B — my realistic capacity and constraints"],
      ["joint_options", "Together — possible fair ways to handle this task"],
      ["joint_agreement", "Together — the specific trial agreement we both accept"],
      ["joint_backup", "Together — how we will communicate and renegotiate when the plan is not possible"],
      ["joint_review", "Together — review date and what we will learn from the trial"]
    ]
  },
  {
    id: "couple-repair-after-rupture",
    title: "Repair After a Difficult Interaction",
    category: "Communication & Repair",
    approach: "Behavioural communication and relationship education",
    duration: "15–25 minutes",
    description: "Review a difficult interaction, acknowledge impact, take responsibility for your own part, and decide whether a repair or practical change is possible. Repair does not require immediate forgiveness.",
    when: "After an argument, misunderstanding, or moment when one or both partners felt hurt or disconnected.",
    intro: "Use this after both people have had time to settle and both freely agree to talk. Do not use this to pressure someone into accepting an apology or resuming contact before they are ready.",
    steps: [
      "Each partner describes the specific moment that felt difficult and its impact. Avoid turning one episode into a list of every past grievance.",
      "Partner A identifies one part of their own behaviour they can honestly take responsibility for, without taking responsibility for actions they did not choose.",
      "Partner B reflects what they heard and may name what remains unresolved. Switch roles.",
      "Each person offers one concrete repair: an acknowledgement, correction, changed behaviour, clarification, or practical step.",
      "Discuss what would make the interaction less likely to repeat. A request can be negotiated; a safety boundary must be respected.",
      "Agree whether to continue, pause, or revisit the issue later. Forgiveness, reconciliation, and physical affection are not owed."
    ],
    evidence: "Constructive communication, behavioural change, and problem-solving are common components of couple interventions and relationship education. This structured repair worksheet is a self-guided adaptation and is not a validated protocol for abuse, coercion, or severe relationship distress.",
    sources: ["coupleEducationReview", "coupleInterventionReview", "ibctCommunicationStudy"],
    fields: [
      ["a_impact", "Partner A — the moment and its impact on me"],
      ["b_impact", "Partner B — the moment and its impact on me"],
      ["a_responsibility", "Partner A — one part of my own behaviour I can take responsibility for"],
      ["b_responsibility", "Partner B — one part of my own behaviour I can take responsibility for"],
      ["a_repair", "Partner A — one concrete repair I can offer"],
      ["b_repair", "Partner B — one concrete repair I can offer"],
      ["joint_prevention", "Together — one change that could reduce the chance of repeating this interaction"],
      ["joint_next", "Together — continue now, pause, or agree when to revisit"]
    ]
  },
  {
    id: "couple-weekly-checkin",
    title: "Weekly Relationship Check-In",
    category: "Communication & Planning",
    approach: "Relationship education routine",
    duration: "15–20 minutes each week",
    description: "Create a regular, time-limited space to share appreciation, stress, practical needs, and one small plan. This is a maintenance routine, not a meeting to solve every unresolved conflict.",
    when: "When important conversations happen only during arguments or when practical tasks become urgent.",
    intro: "Choose a predictable time when both people have enough privacy and energy. Keep the check-in brief. Move a high-conflict topic to a separate conversation or professional support rather than letting the check-in become an argument.",
    steps: [
      "Begin with one specific thing each partner appreciated or noticed since the last check-in.",
      "Each partner names one current stressor and whether they want listening, emotional support, practical help, or problem-solving.",
      "Review practical arrangements for the coming week: time, responsibilities, plans, and any changes that need agreement.",
      "Each partner names one request or concern. Keep it specific and ask whether now is a good time to discuss it.",
      "Agree on one small shared action and one time to revisit anything that remains unresolved.",
      "End by checking whether both felt heard and whether the length and format worked."
    ],
    evidence: "Relationship-education programmes commonly include skills for managing conflict, strengthening positive connection, and prioritising the relationship. This weekly check-in is a practical routine inspired by those components; this exact format has not been validated as a stand-alone intervention.",
    sources: ["coupleEducationReview", "coupleDyadicCopingRCT"],
    fields: [
      ["a_appreciation", "Partner A — one thing I appreciated this week"],
      ["b_appreciation", "Partner B — one thing I appreciated this week"],
      ["a_stressor", "Partner A — one stressor and the support I want"],
      ["b_stressor", "Partner B — one stressor and the support I want"],
      ["joint_practical", "Together — practical plans or responsibilities to coordinate"],
      ["joint_request", "Together — one request or concern to discuss"],
      ["joint_action", "Together — one small action before the next check-in"],
      ["joint_review", "Together — what should we keep, change, or revisit next week?"]
    ]
  },
  {
    id: "couple-joint-decision",
    title: "Joint Decision Tool: Compare Options Without Competing",
    category: "Shared Planning",
    approach: "Behavioural problem-solving and negotiation",
    duration: "20–30 minutes",
    description: "Make a shared decision by clarifying the question, each person's needs and constraints, possible options, and the criteria that matter. The process does not require one partner to surrender a non-negotiable boundary.",
    when: "When a decision affects both partners and discussion becomes a contest over whose preference should win.",
    intro: "Choose a decision with enough time to think. Do not use a joint decision worksheet to pressure someone into a choice involving safety, sex, medical care, finances, or major life changes.",
    steps: [
      "State the decision as one clear question and agree on when it must be made. Separate the decision from assumptions about what the answer means for the relationship.",
      "Each partner lists their preferred outcome, underlying needs, constraints, and any genuine non-negotiables.",
      "Generate at least three options, including a temporary trial or a hybrid option where possible.",
      "Compare options against agreed criteria such as fairness, feasibility, cost, time, wellbeing, and reversibility. Explain disagreements rather than hiding them in a score.",
      "Choose an option only if both partners can consent freely. If no option is acceptable, name the disagreement and identify what information or support is needed next.",
      "If you choose a trial, specify the duration, responsibilities, review date, and how either person can raise a concern."
    ],
    evidence: "Structured problem definition, option generation, negotiation, and review are standard elements of behavioural couple interventions. This decision tool is a practical adaptation and has not itself been evaluated as a treatment.",
    sources: ["coupleInterventionReview", "coupleModels2026"],
    fields: [
      ["a_preference", "Partner A — preferred outcome, needs, and constraints"],
      ["b_preference", "Partner B — preferred outcome, needs, and constraints"],
      ["joint_question", "Together — the one decision question and deadline"],
      ["joint_options", "Together — options we are willing to consider"],
      ["joint_criteria", "Together — the criteria that matter and why"],
      ["joint_nonnegotiables", "Together — boundaries or needs that must be respected"],
      ["joint_decision", "Together — decision, trial, or unresolved disagreement"],
      ["joint_review", "Together — responsibilities and review date"]
    ]
  },
  {
    id: "couple-mental-load-map",
    title: "Shared Workload and Mental-Load Map",
    category: "Behavioural Agreements",
    approach: "Behavioural problem-solving and fair negotiation",
    duration: "25–30 minutes",
    description: "Make visible the planning, remembering, organising, and practical tasks that may be easy to overlook. Then negotiate a realistic distribution based on capacity, preferences, and fairness rather than assuming one partner should simply help the other.",
    when: "When one or both partners feel overloaded, unseen, or unsure who is responsible for recurring tasks.",
    intro: "Adapt the examples to your household or shared life. The goal is a clear and fair division, not a judgement about who is the better partner.",
    steps: [
      "List recurring tasks, including the less visible work: noticing a need, planning, remembering, arranging, completing, and following up.",
      "Each partner marks what they currently notice, organise, perform, or monitor. Include outside work, health, caregiving, and other constraints.",
      "Compare the lists and identify tasks that are invisible, duplicated, unowned, or concentrated on one person.",
      "Discuss what a fair arrangement means to each of you. Equal numbers of tasks do not always mean equal effort or burden.",
      "Agree on owners for a small set of tasks. Define what “owning” a task includes so one person is not still doing all the planning and reminders.",
      "Review after a week or two and adjust based on actual effort and changing capacity."
    ],
    evidence: "Behavioural couple interventions include negotiation, behavioural agreements, and problem-solving. This household workload worksheet is a practical application of those skills; the exact tool has not been separately evaluated in clinical trials.",
    sources: ["coupleInterventionReview", "coupleModels2026"],
    fields: [
      ["a_tasks", "Partner A — tasks I currently notice, plan, remember, or complete"],
      ["b_tasks", "Partner B — tasks I currently notice, plan, remember, or complete"],
      ["joint_invisible", "Together — invisible, duplicated, or unowned work"],
      ["a_capacity", "Partner A — time, energy, health, and other constraints"],
      ["b_capacity", "Partner B — time, energy, health, and other constraints"],
      ["joint_owners", "Together — who owns which tasks, including planning and follow-through"],
      ["joint_review", "Together — when will we review whether this feels fair and workable?"]
    ]
  },
  {
    id: "couple-maintenance-plan",
    title: "Relationship Maintenance and Early-Warning Plan",
    category: "Maintenance & Prevention",
    approach: "Relationship education and maintenance planning",
    duration: "20 minutes",
    description: "Identify early signs that you are drifting into an unhelpful pattern and agree on small actions that help you reconnect or seek support before the problem escalates.",
    when: "When you want to maintain progress or notice recurring stress building before it becomes a major conflict.",
    intro: "This is a planning tool, not a guarantee that conflict can be prevented. It does not replace a safety plan or professional assessment.",
    steps: [
      "Each partner lists their own early signs of strain, such as avoiding conversations, irritability, missed agreements, or feeling disconnected.",
      "Identify shared warning signs in the interaction pattern. Avoid interpreting normal need for rest or independence as evidence of rejection.",
      "List protective actions that have helped before: a check-in, clearer requests, practical support, a pause with a return time, or professional help.",
      "Agree on one small action either partner can initiate and how the other person can respond respectfully.",
      "Name situations that require outside support rather than another self-help exercise, such as persistent distress, fear, coercion, threats, or repeated harmful behaviour.",
      "Choose a review date and update the plan as your circumstances change."
    ],
    evidence: "Relationship-education research includes preventive skills for conflict management, positive connection, and commitment. This planning worksheet is a maintenance aid and has not been validated as a relapse-prevention treatment.",
    sources: ["coupleEducationReview", "coupleModels2026", "coupleInterventionReview"],
    fields: [
      ["a_warning_signs", "Partner A — my early signs that I am becoming disconnected or overwhelmed"],
      ["b_warning_signs", "Partner B — my early signs that I am becoming disconnected or overwhelmed"],
      ["joint_pattern", "Together — early signs of our unhelpful interaction pattern"],
      ["joint_protective", "Together — actions that have helped us reconnect or de-escalate"],
      ["a_action", "Partner A — one action I can initiate"],
      ["b_action", "Partner B — one action I can initiate"],
      ["joint_external_support", "Together — when we will seek outside support rather than continue self-help"],
      ["joint_review", "Together — when we will review and update this plan"]
    ]
  },
  {
    id: "couple-connection-preferences",
    title: "Connection Preferences: What Helps Each of Us Feel Close?",
    category: "Positive Connection",
    approach: "Relationship education and mutual understanding",
    duration: "15–20 minutes",
    description: "Explore the everyday behaviours that help each partner feel connected—conversation, shared time, practical care, appreciation, affection, or space—and agree on small actions that both people freely welcome.",
    when: "When partners care about each other but differ in how they express or recognise closeness.",
    intro: "There is no single correct way to experience connection. Discuss preferences without treating them as obligations. Physical affection is always optional and requires ongoing consent.",
    steps: [
      "Each partner lists several behaviours that help them feel connected, including both shared activities and moments of individual space.",
      "For each behaviour, describe what it means and how often or in what context it is welcome. Be specific rather than expecting mind-reading.",
      "Compare preferences. Notice similarities and differences without ranking one partner's needs as more legitimate.",
      "Each partner chooses one small action they would enjoy receiving and one action they are genuinely willing to offer.",
      "Agree how to ask, decline, or suggest an alternative respectfully. A no should not trigger pressure, punishment, or withdrawal of basic respect.",
      "Review what felt connecting and adjust the plan."
    ],
    evidence: "Relationship-education reviews identify positive connection, friendship, and commitment as core programme themes. This preference-mapping tool is a self-guided adaptation; it is not a treatment for sexual or relationship difficulties.",
    sources: ["coupleEducationReview", "coupleInterventionReview"],
    fields: [
      ["a_connection", "Partner A — everyday behaviours that help me feel connected"],
      ["b_connection", "Partner B — everyday behaviours that help me feel connected"],
      ["a_preference", "Partner A — one action I would welcome and one I am willing to offer"],
      ["b_preference", "Partner B — one action I would welcome and one I am willing to offer"],
      ["joint_overlap", "Together — where do our preferences overlap or differ?"],
      ["joint_agreement", "Together — one small, voluntary action we both accept"],
      ["joint_boundaries", "Together — how will we communicate preferences, no, or alternatives respectfully?"]
    ]
  }
];
