export const PSYCHOLOGICAL_LABS = [
  {
    id: "cognitive-formulation",
    number: "01",
    title: "Interactive cognitive formulation",
    shortTitle: "Cognitive formulation",
    subtitle: "Map one real episode from trigger to consequence.",
    description: "Build a working map of the situation, appraisals, emotional and physical responses, behaviors, and what may keep the pattern going.",
    purpose: "Understand how a specific situation was interpreted and responded to. The map is a revisable hypothesis, not a diagnosis or a search for a hidden belief.",
    safety: "Keep the account present-focused. Include real external pressures, unsafe conditions, discrimination, health factors, and practical problems. Do not reinterpret actual harm as merely a thinking error.",
    related: [
      { id: "thought-restructuring", label: "Examine an automatic thought", reason: "Carry the exact thought and situation into a careful evidence review." },
      { id: "core-beliefs", label: "Explore a recurring belief", reason: "Use this only when a theme seems to repeat across different situations." }
    ],
    steps: [
      {
        title: "Describe the episode",
        intro: "Choose one recent, specific moment. Start with what an observer could notice; do not begin with a global explanation such as “I always fail”.",
        fields: [
          { id: "situation", label: "What happened?", question: "Describe the situation, who was present, and what happened immediately before the reaction.", placeholder: "A colleague questioned a figure in my presentation…", rows: 4 },
          { id: "observedFacts", label: "What is directly observable?", question: "Separate what could be recorded from assumptions about motives or meanings.", placeholder: "They asked me to check one number. I do not yet know what they thought.", rows: 3 }
        ]
      },
      {
        title: "Capture the appraisal",
        intro: "Record the closest thought, image, memory, prediction, or felt meaning from that moment. It is acceptable not to know.",
        fields: [
          { id: "automaticThought", label: "What went through your mind?", question: "Use the original wording if possible. Include images or predictions if there were no words.", placeholder: "“They will think I am incompetent”… or describe the image.", rows: 4 },
          { id: "personalMeaning", label: "What did the moment seem to mean?", question: "What did it seem to say about you, another person, the relationship, or the future? Keep this tentative.", placeholder: "It seemed to mean that one mistake would cost me respect.", rows: 3 }
        ]
      },
      {
        title: "Notice emotion and body",
        intro: "Keep emotion, physical sensations, and belief strength distinct. A physical response is not proof that a feared interpretation is true.",
        fields: [
          { id: "emotions", label: "Which emotions were present?", question: "Name each emotion rather than using a broad label such as “bad”.", placeholder: "Embarrassment, anxiety, frustration…", rows: 2 },
          { id: "emotionIntensity", label: "How intense was the main emotion?", question: "Use this as a snapshot of felt intensity, not a diagnostic score.", type: "range", min: 0, max: 100, defaultValue: 50, suffix: "/100" },
          { id: "bodyResponse", label: "What happened in your body?", question: "Note sensations without treating them as evidence for the thought.", placeholder: "Warm face, tense jaw, faster heartbeat…", rows: 2 },
          { id: "thoughtConviction", label: "How strongly did the thought feel true at the time?", question: "Rate conviction in the thought, separately from emotion intensity.", type: "range", min: 0, max: 100, defaultValue: 50, suffix: "% convinced" }
        ]
      },
      {
        title: "Map behaviour and urges",
        intro: "Notice what you did or felt pulled to do. Consider both overt actions and quieter strategies such as checking, rehearsing, pleasing, withdrawing, or monitoring.",
        fields: [
          { id: "behavior", label: "What did you do or want to do?", question: "Describe the response without judging it as weak, irrational, or wrong.", placeholder: "I went quiet, checked the slide repeatedly, and avoided asking for feedback.", rows: 4 },
          { id: "copingResponse", label: "What were you trying to prevent, manage, or obtain?", question: "This may be protection, certainty, respect, connection, relief, or something practical.", placeholder: "I was trying to avoid another visible mistake.", rows: 3 }
        ]
      },
      {
        title: "Examine consequences",
        intro: "Many coping responses make sense in the short term. Examine their effects without assuming that every coping strategy is harmful.",
        fields: [
          { id: "shortTermEffect", label: "What happened immediately?", question: "Did the response reduce distress, solve a problem, protect a boundary, or change the situation?", placeholder: "Checking briefly reduced my uncertainty.", rows: 3 },
          { id: "longTermEffect", label: "What happened later?", question: "Consider longer-term costs, benefits, and what the response may have prevented you from learning.", placeholder: "I spent more time checking and became less willing to present.", rows: 3 }
        ]
      },
      {
        title: "Build a tentative working map",
        intro: "Bring the pieces together. Include external conditions and alternative explanations. A formulation should guide useful action, not become a fixed story about your personality.",
        fields: [
          { id: "externalFactors", label: "What real-world factors matter?", question: "Consider workload, power differences, discrimination, health, culture, money, relationships, environment, and legitimate risk.", placeholder: "The deadline was unrealistic and the feedback was delivered publicly…", rows: 3 },
          { id: "tentativeCycle", label: "What pattern might connect the pieces?", question: "For example: situation → interpretation → emotion → coping response → short-term effect → longer-term effect.", placeholder: "When feedback is public, I predict rejection, feel shame, then over-check to avoid criticism…", rows: 4 },
          { id: "usefulFocus", label: "What would be useful to understand or change next?", question: "Choose a practical focus. You do not need to identify a core belief.", placeholder: "Check the factual error once, then ask for specific feedback.", rows: 3 }
        ]
      }
    ]
  },
  {
    id: "thought-restructuring",
    number: "02",
    title: "Advanced thought restructuring laboratory",
    shortTitle: "Thought restructuring",
    subtitle: "Test an interpretation without forcing positivity.",
    description: "Examine one automatic thought using context, evidence, uncertainty, alternative explanations, and a realistic next action.",
    purpose: "Improve the accuracy and usefulness of an appraisal. A thought can be accurate, partly accurate, mistaken, or uncertain; the goal is not to make it positive.",
    safety: "Do not use repeated analysis to seek certainty or reassurance. Do not dismiss real danger, injustice, new physical symptoms, or appropriate medical advice. Stop if the exercise becomes repetitive or destabilising.",
    related: [
      { id: "core-beliefs", label: "Explore a repeated belief", reason: "Use a broader belief map only if the same theme appears across several contexts." },
      { id: "cognitive-formulation", label: "Map the full episode", reason: "Return to the situation, emotion, behavior, and consequences if the thought record feels incomplete." }
    ],
    steps: [
      {
        title: "Choose one thought",
        intro: "Select a specific appraisal linked to a clear emotional response. If the thought is not clear, return to thought capture rather than inventing one.",
        fields: [
          { id: "situation", label: "What happened?", question: "Describe the specific event in observable terms.", placeholder: "My manager asked to discuss a report after the meeting…", rows: 3 },
          { id: "automaticThought", label: "What is the exact thought or image?", question: "Write the thought as it appeared. If it was an image, describe it before interpreting it.", placeholder: "“I am about to be told I am not good enough.”", rows: 3 },
          { id: "thoughtForm", label: "What form did it take?", question: "Choose the closest fit. More than one form can be present.", type: "select", options: ["Verbal thought", "Prediction", "Mental image", "Memory", "Personal meaning", "Worry or rumination stream", "Not sure"] }
        ]
      },
      {
        title: "Measure the starting point",
        intro: "Record the emotional response and conviction before examining the thought. These are personal ratings, not clinical scores.",
        fields: [
          { id: "emotion", label: "Which emotion was strongest?", question: "Name the emotion connected to this particular thought.", placeholder: "Anxiety, shame, anger, sadness…", rows: 2 },
          { id: "emotionIntensity", label: "Emotion intensity before review", question: "Rate the intensity right now or at the time of the episode.", type: "range", min: 0, max: 100, defaultValue: 50, suffix: "/100" },
          { id: "thoughtConviction", label: "How strongly do you believe the thought?", question: "Rate belief in the thought, not how intense the emotion feels.", type: "range", min: 0, max: 100, defaultValue: 50, suffix: "% convinced" }
        ]
      },
      {
        title: "Examine supporting evidence",
        intro: "Look for concrete, specific observations. Repeating the thought or treating a feeling as proof does not add independent evidence.",
        fields: [
          { id: "supportingEvidence", label: "What supports this interpretation?", question: "List facts, direct observations, and reliable information that support it. Include the strength and limits of each item.", placeholder: "They did ask for a revision, and the figure was incorrect…", rows: 5 }
        ]
      },
      {
        title: "Examine what complicates it",
        intro: "Consider missing information, exceptions, base rates, other explanations, and external context. This is not a requirement to deny a real problem.",
        fields: [
          { id: "complicatingEvidence", label: "What evidence or context does the thought leave out?", question: "What does not fit, what is unknown, and what other facts matter?", placeholder: "They also praised the analysis; the error was limited to one figure…", rows: 5 },
          { id: "realWorldContext", label: "Are there actual risks or unfair conditions to address?", question: "Name practical problems directly. They may call for boundaries, repair, information, or support rather than reframing.", placeholder: "The feedback process is public and the deadline is too short…", rows: 3 }
        ]
      },
      {
        title: "Ask better questions",
        intro: "Use only the questions that fit. Do not turn this into an interrogation or a search for absolute certainty.",
        fields: [
          { id: "alternativeExplanations", label: "What else could explain what happened?", question: "Consider more than one plausible interpretation, not simply the most comforting one.", placeholder: "They may need the report corrected before it goes out…", rows: 4 },
          { id: "socraticQuestions", label: "Which question changed your view most?", question: "Try: What would I tell a friend? Am I confusing possibility with probability? What information is missing? Am I applying an impossible standard? What is within my control?", placeholder: "The evidence shows a correctable error, not a global judgement of competence.", rows: 3 }
        ]
      },
      {
        title: "Write a balanced response",
        intro: "Create a fair statement that includes known facts, uncertainty, and any valid concern. It should feel credible—not artificially optimistic.",
        fields: [
          { id: "balancedAlternative", label: "What is a fuller, more balanced conclusion?", question: "A balanced response can acknowledge that something went wrong while rejecting unsupported global conclusions.", placeholder: "I made one error that needs correcting. I do not yet know what everyone thinks, and this does not define my overall competence.", rows: 5 }
        ]
      },
      {
        title: "Choose an action and review",
        intro: "A useful next step may be practical problem-solving, a conversation, a boundary, or a small experiment. A lower emotion score is not required for the work to be useful.",
        fields: [
          { id: "updatedConviction", label: "How strongly do you believe the original thought now?", question: "Use the same 0–100 scale. No change is also useful information.", type: "range", min: 0, max: 100, defaultValue: 50, suffix: "% convinced" },
          { id: "updatedEmotion", label: "Emotion intensity now", question: "Re-rate the same emotion, if useful.", type: "range", min: 0, max: 100, defaultValue: 50, suffix: "/100" },
          { id: "nextAction", label: "What is one proportionate next action?", question: "Choose an action based on the fuller picture, not on the need to eliminate every doubt.", placeholder: "Correct the figure, then request specific feedback.", rows: 3 }
        ]
      }
    ]
  },
  {
    id: "core-beliefs",
    number: "03",
    title: "Core beliefs & schema laboratory",
    shortTitle: "Core beliefs & schemas",
    subtitle: "Explore recurring themes across situations—not labels.",
    description: "Compare repeated experiences, identify tentative beliefs and rules, understand coping responses, and develop a more flexible working view.",
    purpose: "Explore whether a broad theme helps explain repeated appraisals and coping patterns. Core beliefs and schemas are hypotheses to examine, not diagnoses or fixed identities.",
    safety: "One incident or questionnaire result cannot establish a schema or childhood cause. Consider current realities and culture. Intensive schema methods such as imagery rescripting, chair work, and mode work should be guided by a suitably trained clinician.",
    related: [
      { id: "cognitive-formulation", label: "Return to a specific situation", reason: "Test whether the proposed theme actually helps explain a concrete episode." },
      { id: "thought-restructuring", label: "Examine a specific thought", reason: "Evaluate a present-day thought before drawing broader conclusions." }
    ],
    steps: [
      {
        title: "Look for repetition",
        intro: "Start with examples from different situations or time periods. A theme should not be inferred from one upsetting event.",
        fields: [
          { id: "repeatedExamples", label: "Which situations seem connected?", question: "Describe two or more distinct examples, including any that do not fit the suspected pattern.", placeholder: "At work I fear criticism; in close relationships I fear disappointing people…", rows: 5 }
        ]
      },
      {
        title: "Name a tentative belief",
        intro: "Use your own wording. A core belief is a broad conclusion about self, other people, or the world; it is not an objective description of who you are.",
        fields: [
          { id: "candidateBelief", label: "What broad conclusion might be recurring?", question: "Examples might begin with “I am…”, “People are…”, or “The world is…”. Keep the wording provisional.", placeholder: "“I am only acceptable when I perform well.”", rows: 4 },
          { id: "beliefDomain", label: "Which area does it mainly concern?", question: "Choose a broad area without treating it as a classification or diagnosis.", type: "select", options: ["Self / worth / competence", "Belonging / rejection", "Safety / trust", "Control / vulnerability", "Responsibility / standards", "Other or unclear"] }
        ]
      },
      {
        title: "Examine supporting experiences",
        intro: "Identify what appears to support the belief, while distinguishing remembered events, current facts, and the meaning you made of them.",
        fields: [
          { id: "supportingExperiences", label: "What experiences appear to support it?", question: "Be specific. Do not assume that a remembered event proves a global belief.", placeholder: "I received strong criticism after a mistake in a previous role…", rows: 5 }
        ]
      },
      {
        title: "Search for exceptions and context",
        intro: "Look for counterexamples and contextual factors. The purpose is not to force a positive conclusion or minimize harm.",
        fields: [
          { id: "exceptionsAndContext", label: "What does not fit the belief?", question: "Include exceptions, supportive relationships, different environments, strengths, discrimination, unsafe conditions, health, culture, and economic pressures where relevant.", placeholder: "There are people who value my input even when I make mistakes…", rows: 5 }
        ]
      },
      {
        title: "Identify rules and assumptions",
        intro: "Intermediate beliefs often connect a broad theme to situation-specific predictions and coping strategies.",
        fields: [
          { id: "intermediateRule", label: "What rule or if–then assumption follows?", question: "Look for “If… then…”, “I must…”, “I should…”, or “It is dangerous to…”.", placeholder: "If I show uncertainty, people will lose respect for me.", rows: 4 },
          { id: "fearedConsequence", label: "What seems likely to happen if the rule is broken?", question: "Describe the anticipated consequence, not whether it is objectively certain.", placeholder: "I may be criticised or excluded.", rows: 3 }
        ]
      },
      {
        title: "Understand coping patterns",
        intro: "Schema therapy describes broad coping responses such as surrender, avoidance, and overcompensation. These are descriptions of strategies, not character flaws or diagnoses.",
        fields: [
          { id: "copingPattern", label: "How do you respond when this theme is activated?", question: "Consider pleasing, withdrawing, over-preparing, controlling, checking, striving, seeking reassurance, or protecting a boundary.", placeholder: "I over-prepare and avoid asking questions so nobody sees uncertainty.", rows: 4 },
          { id: "needsAndContext", label: "What need, value, or real-world issue is present?", question: "Consider safety, respect, belonging, autonomy, rest, fairness, connection, or a practical condition that needs changing.", placeholder: "I need clear expectations and respectful feedback.", rows: 3 }
        ]
      },
      {
        title: "Develop a flexible working view",
        intro: "Do not replace one rigid global statement with another. Build a more nuanced working belief and identify what evidence would help you evaluate it.",
        fields: [
          { id: "flexibleBelief", label: "What is a fairer, more flexible working belief?", question: "It can acknowledge limits and painful experiences without defining your entire identity.", placeholder: "My performance matters, but mistakes do not determine my worth or whether I belong.", rows: 4 },
          { id: "whatWouldTestIt", label: "What present-day evidence or safe action could inform it?", question: "Choose an ordinary, safe observation or practical action. Do not design an intense exposure or revisit distressing memories alone.", placeholder: "Ask for specific feedback on one piece of work and observe the response.", rows: 3 }
        ]
      }
    ]
  }  ,
  {
    id: "belief-mismatch",
    number: "04",
    title: "Belief & counter-evidence mismatch",
    shortTitle: "Belief mismatch",
    subtitle: "Place a protective rule beside specific experiences that complicate it.",
    description: "Explore one recurring protective rule and compare it with ordinary, concrete experiences that do not fit. The result is a working perspective, not proof that a belief has been changed.",
    purpose: "Create space to consider more than one piece of lived evidence. Ratings are subjective snapshots, not a validated scale or a measure of memory accuracy.",
    safety: "Use manageable, ordinary memories rather than trauma details or events that feel destabilising. Do not force a positive interpretation or reinterpret actual harm as safe. Stop when the exercise becomes repetitive or uncomfortable; clinician-guided work is preferable for trauma-linked beliefs.",
    related: [
      { id: "core-beliefs", label: "Explore a recurring belief", reason: "Use the broader belief map when a rule appears across different situations." },
      { id: "cognitive-formulation", label: "Return to one specific episode", reason: "Check whether the proposed rule fits the concrete situation and its context." }
    ],
    steps: [
      {
        title: "Name the protective rule",
        intro: "Write the rule in your own words. It may have developed to help you anticipate difficulty or protect something important. Keep the wording tentative.",
        fields: [
          { id: "implicitRule", label: "What rule seems to guide your response?", question: "Examples: “I must not make mistakes”, “I need to handle everything alone”, or “If I disagree, the relationship will end”.", placeholder: "A rule I sometimes follow is…", rows: 4 }
        ]
      },
      {
        title: "Rate the starting certainty",
        intro: "Rate how strongly the rule feels true at this moment. This is a personal rating, not a diagnostic score.",
        fields: [
          { id: "certaintyBefore", label: "How certain does this rule feel?", question: "Use 0 for not at all certain and 10 for completely certain.", type: "range", min: 0, max: 10, defaultValue: 5, suffix: "/10" }
        ]
      },
      {
        title: "Recall concrete experiences that complicate it",
        intro: "Choose two or three specific, manageable experiences that do not fit the rule completely. Avoid forcing memories or searching for perfect counterexamples.",
        fields: [
          { id: "counterMemory1", label: "Experience 1", question: "What happened, and what does it show that the rule may leave out?", placeholder: "A specific moment when the rule did not fully describe what happened…", rows: 3 },
          { id: "counterMemory2", label: "Experience 2", question: "Choose a separate situation if one comes to mind.", placeholder: "Another ordinary example…", rows: 3 },
          { id: "counterMemory3", label: "Experience 3 (optional)", question: "A third example is optional. Two clear memories are enough.", placeholder: "An additional example, if useful…", rows: 3 }
        ]
      },
      {
        title: "Place the rule and experiences side by side",
        intro: "Compare what the rule predicts with what the memories actually show. Both supporting and complicating evidence can coexist.",
        fields: [
          { id: "rulePrediction", label: "What does the rule predict?", question: "State the general conclusion the rule tends to make.", placeholder: "The rule predicts that…", rows: 3 },
          { id: "memoryEvidence", label: "What do the experiences show?", question: "Describe only what these specific experiences support; avoid generalising beyond them.", placeholder: "These examples suggest that…", rows: 4 },
          { id: "mismatchReflection", label: "What is the mismatch?", question: "Where does the rule fit, partly fit, or fail to capture the full picture?", placeholder: "The rule may protect me in some situations, but it leaves out…", rows: 4 }
        ]
      },
      {
        title: "Re-rate the certainty",
        intro: "Look again at the same rule after considering both sides. No change is a valid result.",
        fields: [
          { id: "certaintyAfter", label: "How certain does the rule feel now?", question: "Use the same 0–10 scale. A rating that stays the same is still useful information.", type: "range", min: 0, max: 10, defaultValue: 5, suffix: "/10" }
        ]
      },
      {
        title: "Write a more flexible working view",
        intro: "Do not replace a rigid rule with a rigid positive statement. Include what remains true, what is uncertain, and where context matters.",
        fields: [
          { id: "flexibleRule", label: "What is a fairer, more flexible version?", question: "Keep the statement credible and connected to the evidence you recorded.", placeholder: "A more complete way to put it might be…", rows: 4 },
          { id: "nextStep", label: "What small, safe action could inform this view?", question: "Choose an everyday observation or practical action. Do not create a high-stakes test.", placeholder: "One small action I can try…", rows: 3 }
        ]
      },
      {
        title: "Close the exercise",
        intro: "Summarise what you want to keep. You can return later; there is no need to settle the belief today.",
        fields: [
          { id: "whatToTakeForward", label: "What would you like to remember?", question: "Write one balanced sentence or note for later.", placeholder: "The point I want to carry forward is…", rows: 3 }
        ]
      }
    ]
  }
];

export const LABORATORY_IDS = PSYCHOLOGICAL_LABS.map(lab => lab.id);

export function getLaboratory(id) {
  return PSYCHOLOGICAL_LABS.find(lab => lab.id === id) || null;
}
