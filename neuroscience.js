export const NEUROSCIENCE_SOURCES = [
  "neuroscienceEmotionMeta2012",
  "neuroscienceNetworksMeta2008",
  "fearAnxietyTwoSystem2016",
  "reappraisalNetworks2024",
  "contextFearLearning2013",
  "interoceptionInsula2025",
  "rewardNetworkNCBI",
  "psychotherapyEmotionChange2024",
  "cognitiveTrainingTransfer2022"
];

export const NEURAL_NETWORKS = [
  {
    id: "threat",
    title: "Threat detection & defensive responding",
    structures: "Amygdala, bed nucleus of the stria terminalis (BNST), hypothalamus, periaqueductal gray (PAG), brainstem, and their cortical connections.",
    functions: "Detecting biologically or learned-relevant threat, mobilising defensive responses, learning threat cues, and adjusting responses when danger or safety changes. These circuits can contribute to bodily defence without being identical to the conscious feeling of fear.",
    everydayPractice: "Practise distinguishing an immediate, observable threat from a prediction; make proportionate safety decisions; and learn from safe, ordinary experiences rather than avoiding every uncertain cue.",
    boundary: "The amygdala is not a dedicated fear button. Its activity is involved in several kinds of relevance and learning, and it does not by itself explain a person's subjective emotion."
  },
  {
    id: "interoception",
    title: "Interoception & body-state integration",
    structures: "Insula (including anterior insula), anterior and mid-cingulate regions, somatosensory areas, brainstem autonomic pathways, and prefrontal connections.",
    functions: "Representing and integrating signals from inside the body—such as heartbeat, breathing, temperature, pain, gut sensations, and arousal—with attention, memory, context, and expectations.",
    everydayPractice: "Practise noticing sensations accurately, naming them without immediately interpreting them as danger, and choosing a safe response. Awareness is not the same as monitoring every sensation.",
    boundary: "Body sensations can have medical as well as emotional causes. New, severe, or changing symptoms deserve appropriate medical assessment; this section must never replace it."
  },
  {
    id: "regulation",
    title: "Cognitive control & flexible regulation",
    structures: "Distributed lateral and medial prefrontal regions, anterior cingulate cortex, parietal frontoparietal control networks, and their connections with sensory and subcortical systems.",
    functions: "Maintaining goals, shifting attention, holding information in working memory, inhibiting a prepotent response when useful, and constructing alternative interpretations. Regulation is not simply suppressing emotion.",
    everydayPractice: "Practise pausing, shifting attention deliberately, checking facts, reappraising a specific situation, and choosing a values-consistent action while allowing feelings to be present.",
    boundary: "No worksheet can selectively strengthen one prefrontal area. Training effects are most defensible when described as practising the real-world skill itself, not as guaranteed brain rewiring."
  },
  {
    id: "context",
    title: "Context, memory & safety learning",
    structures: "Hippocampus and related medial temporal memory systems, ventromedial prefrontal cortex, amygdala, and wider memory networks.",
    functions: "Remembering where and when something happened, distinguishing present cues from past contexts, retrieving safety information, and updating predictions when context changes.",
    everydayPractice: "Compare past and present carefully, identify what is genuinely similar or different, and gather new information in safe situations. In treatment, appropriately designed exposure can support new safety learning.",
    boundary: "This is not an invitation to relive trauma or conduct unsupervised exposure. Trauma-memory processing and disorder-specific exposure protocols require appropriate clinical support."
  },
  {
    id: "social",
    title: "Social understanding & self-referential processing",
    structures: "Medial prefrontal cortex, temporoparietal junction, posterior cingulate/precuneus, anterior insula, anterior cingulate, and interacting default-mode and salience networks.",
    functions: "Thinking about oneself and other people, inferring intentions, evaluating social feedback, remembering social experiences, and integrating bodily responses during interpersonal situations.",
    everydayPractice: "Practise separating observable social feedback from guesses about other people's minds, considering more than one perspective, and communicating needs or repairing a mistake proportionately.",
    boundary: "There is no single shame, guilt, embarrassment, jealousy, or self-esteem centre. Social emotions are shaped by context, relationships, culture, learning, and individual meaning."
  },
  {
    id: "self-reference",
    title: "Self-reflection & repetitive thought",
    structures: "Default-mode network regions including medial prefrontal cortex and posterior cingulate/precuneus, interacting with salience and frontoparietal control networks.",
    functions: "Autobiographical memory, self-related thought, future simulation, meaning-making, and shifts between internally focused thinking and task-oriented attention.",
    everydayPractice: "Practise noticing when reflection becomes repetitive, changing attention to the current task, distinguishing solvable problems from loops, and taking a small action when useful.",
    boundary: "Default-mode activity is not inherently bad; self-reflection can be useful. Rumination is defined by its repetitive, unproductive function, not by one scan pattern."
  },
  {
    id: "reward",
    title: "Reward, motivation & approach learning",
    structures: "Ventral tegmental area dopamine pathways, ventral striatum/nucleus accumbens, orbitofrontal and medial prefrontal cortex, anterior cingulate, and memory systems.",
    functions: "Learning from outcomes, assigning value, anticipating rewards, allocating effort, and linking cues and actions to expected consequences. Dopamine is involved in learning and motivation, not simply a 'pleasure chemical'.",
    everydayPractice: "Use behavioural activation, achievable goal steps, meaningful activity, social connection, and planned alternative rewards. Compare predicted effort or enjoyment with what actually happens.",
    boundary: "Low mood, addiction, and motivation problems cannot be reduced to 'low dopamine'. Reward systems interact with sleep, stress, health, environment, learning, and social conditions."
  },
  {
    id: "habit",
    title: "Habit, action selection & checking loops",
    structures: "Cortico-striato-thalamo-cortical loops involving orbitofrontal cortex, anterior cingulate, dorsal and ventral striatum, thalamus, and prefrontal regions.",
    functions: "Selecting and monitoring actions, learning habits, updating action-outcome expectations, and responding to errors or uncertainty. Different loops contribute to different cognitive, motivational, and motor functions.",
    everydayPractice: "Use functional analysis, stimulus control, implementation intentions, competing responses where appropriate, and clinician-guided protocols for compulsive cycles.",
    boundary: "These circuits are not a simple 'OCD circuit' or 'addiction circuit'. Do not use a brain-network description to self-diagnose or improvise specialist treatment."
  },
  {
    id: "sleep",
    title: "Sleep, circadian timing & arousal",
    structures: "Suprachiasmatic nucleus and other hypothalamic regions, brainstem arousal systems, thalamus, basal forebrain, and homeostatic sleep-regulation systems.",
    functions: "Coordinating circadian timing, sleep pressure, wakefulness, arousal, and transitions between sleep and wake. Cognitive and emotional systems also influence sleep and are affected by it.",
    everydayPractice: "Use a consistent wake-time plan, an appropriate stimulus-control routine, a sleep diary, and evidence-based CBT-I methods. Protect adequate sleep opportunity.",
    boundary: "Do not use this page to self-prescribe sleep restriction, stop medication, or ignore possible sleep apnoea, mania, seizures, or other medical causes of sleep disruption."
  },
  {
    id: "pain",
    title: "Pain processing & modulation",
    structures: "Ascending nociceptive pathways, spinal cord and thalamus, primary and secondary somatosensory cortex, insula, anterior cingulate, and descending modulatory pathways including PAG and rostral ventromedial medulla.",
    functions: "Processing nociceptive input and integrating sensory intensity, location, attention, expectation, emotion, context, and descending modulation. Pain is real; it is not merely a thought or a signal from one brain location.",
    everydayPractice: "Where medically appropriate, practise pacing, flexible activity planning, relaxation, attention flexibility, and valued action alongside appropriate pain care.",
    boundary: "Do not imply that pain is imagined or caused by attitude. New, changing, or concerning pain requires medical assessment; treatment should be coordinated with qualified clinicians."
  }
];

export const NEUROSCIENCE_PROFILES = [
  {
    id: "anger", name: "Anger", category: "Emotions", networks: ["threat","interoception","regulation"],
    summary: "Anger can involve detecting a blocked goal, threat, disrespect, or perceived injustice; interpreting intention; and preparing an approach response. Bodily arousal and action urges can rise quickly, while context and regulation systems influence what happens next.",
    researchNote: "Neuroimaging findings overlap with systems involved in salience, appraisal, action preparation, and control. They do not identify a unique anger centre.",
    practice: ["Recognise early arousal and the urge to act before choosing a response.","Check the interpretation, identify the boundary or need, and practise a deliberate pause."],
    exercises: [{id:"anger-interpretation-check",why:"Check the meaning assigned to an event before reacting."},{id:"anger-pause-return",why:"Practise creating space between an urge and an action."},{id:"anger-need-request",why:"Turn the underlying need or boundary into a clear request."}]
  },
  {
    id: "stress", name: "Stress", category: "Emotions", networks: ["threat","interoception","regulation"],
    summary: "Stress responses reflect interactions between perceived demands, available resources, autonomic and endocrine regulation, memory, attention, and coping. The hypothalamus and brainstem participate in body-state responses, while cortical appraisal and control networks shape how demands are interpreted and managed.",
    researchNote: "Stress is a coordinated brain-body response, not an emotion produced by one structure. Chronic stress also depends on ongoing environmental demands and recovery opportunities.",
    practice: ["Notice body arousal without assuming it means you must act immediately.","Sort solvable demands from uncertainty, then use problem-solving, boundaries, and recovery routines."],
    exercises: [{id:"stress-downshift",why:"Practise a safe downshift in arousal."},{id:"stress-control-influence-map",why:"Separate demands you can change from those you can only influence or manage."},{id:"stress-priority-triage",why:"Practise executive prioritisation rather than trying to hold every demand in mind."}]
  },
  {
    id: "anxiety", name: "Anxiety", category: "Emotions", networks: ["threat","interoception","context","regulation"],
    summary: "Anxiety often involves anticipating uncertain or future threat. Extended threat-processing systems, interoceptive signals, memory and context, attention, and appraisal interact to shape vigilance, worry, avoidance, and coping.",
    researchNote: "Threat circuits and conscious anxious experience are related but not identical. The amygdala and BNST contribute to defensive processing; conscious anxiety involves wider cortical and bodily interpretation processes.",
    practice: ["Distinguish possibility from probability and prediction from evidence.","Practise flexible attention and uncertainty tolerance without using repeated checking as reassurance."],
    exercises: [{id:"anxiety-attention-shift",why:"Practise moving attention away from threat monitoring when appropriate."},{id:"anxiety-coping-forecast",why:"Compare feared predictions with realistic coping options."},{id:"anxiety-act-defusion",why:"Practise noticing anxious thoughts without automatically obeying them."}]
  },
  {
    id: "fear", name: "Fear", category: "Emotions", networks: ["threat","context","interoception"],
    summary: "Fear in the presence of an immediate or imminent threat can recruit defensive-response circuits involving the amygdala, hypothalamus, PAG, and brainstem. Memory and prefrontal systems contribute to context, safety learning, and flexible responding. The felt experience is broader than these defensive circuits.",
    researchNote: "Threat-related defensive responses can occur without a fully conscious feeling of fear. The amygdala is important to threat learning and response, but is not a complete fear generator.",
    practice: ["Make an accurate distinction between genuine danger and a safe cue that resembles a past threat.","Where clinically appropriate, learn from safe approach experiences rather than trying to eliminate all fear."],
    exercises: [{id:"fear-real-risk-check",why:"Separate objective risk from an overgeneralised prediction."},{id:"fear-context-variation",why:"Notice what is different about the current context."},{id:"fear-learning-review",why:"Review what a safe experience actually taught you."}]
  },
  {
    id: "sadness", name: "Low mood", category: "Emotions", networks: ["reward","self-reference","regulation"],
    summary: "Sadness and persistent low mood involve interacting systems for autobiographical thought, social connection, reward and motivation, sleep, stress, and cognitive control. Some people experience reduced reward anticipation or effort, but there is no single sadness or depression centre.",
    researchNote: "Neural findings vary across people and tasks. A network description cannot diagnose depression or establish an individual's neurotransmitter levels.",
    practice: ["Rebuild contact with achievable reward, mastery, routine, and social connection.","Notice repetitive self-focused thought and take a small meaningful action even when motivation is low."],
    exercises: [{id:"activity-schedule",why:"Schedule meaningful activities instead of waiting for motivation to appear."},{id:"mood-activity-monitor",why:"Compare expected and actual activity, pleasure, and mastery."},{id:"sadness-act-values",why:"Practise values-consistent action while allowing sadness to be present."}]
  },
  {
    id: "frustration", name: "Frustration", category: "Emotions", networks: ["regulation","reward","interoception"],
    summary: "Frustration can arise when an expected outcome is blocked or delayed. Systems for reward prediction, effort allocation, conflict monitoring, bodily arousal, and goal control may all contribute.",
    researchNote: "Frustration is not localised to one area. Neural responses depend on whether the obstacle is uncertainty, effort, unfairness, pain, or loss of control.",
    practice: ["Notice the gap between the expected and actual outcome.","Practise flexible goals, problem-solving, and a deliberate response to the urge to push harder."],
    exercises: [{id:"frustration-abc",why:"Identify the event, belief, emotional response, and behaviour."},{id:"frustration-plan",why:"Translate a blocked goal into a practical next step."},{id:"frustration-urge",why:"Notice the urge before deciding whether to act on it."}]
  },
  {
    id: "guilt", name: "Guilt", category: "Emotions", networks: ["social","self-reference","regulation"],
    summary: "Guilt is often tied to appraisals about a specific action, responsibility, harm, or violated value. Social cognition, self-referential processing, memory, and action planning may contribute to evaluating what happened and whether repair is needed.",
    researchNote: "Guilt findings overlap with networks involved in social reasoning and self-evaluation; no single brain region uniquely produces guilt. Distinguish proportionate responsibility from excessive or imposed blame.",
    practice: ["Separate what you did from global judgements about who you are.","Practise proportionate responsibility, repair where appropriate, and learning without endless self-punishment."],
    exercises: [{id:"guilt-responsibility-map",why:"Estimate responsibility using specific facts and context."},{id:"repair-action",why:"Choose a proportionate repair action when one is warranted."},{id:"guilt-repair-boundary",why:"Distinguish responsibility from taking responsibility for everything."}]
  },
  {
    id: "shame", name: "Shame", category: "Emotions", networks: ["social","self-reference","interoception"],
    summary: "Shame often involves a global negative evaluation of the self under an imagined or real social gaze. Self-referential, social-inference, salience, and bodily systems can interact with memory and expectations of rejection or exposure.",
    researchNote: "Shame has heterogeneous social and cultural meanings. Neuroimaging does not reveal a dedicated shame centre or a universal shame signature.",
    practice: ["Separate a specific behaviour or mistake from a global identity conclusion.","Practise compassionate self-description and safe, proportionate social engagement rather than automatic concealment."],
    exercises: [{id:"shame-continuum",why:"Replace global self-rating with a more precise description."},{id:"shame-compassionate-response",why:"Practise a fair and compassionate response to self-criticism."},{id:"shame-concealment",why:"Notice when concealment protects you and when it maintains fear."}]
  },
  {
    id: "embarrassment", name: "Embarrassment", category: "Emotions", networks: ["social","interoception"],
    summary: "Embarrassment can follow a perceived social misstep, unwanted visibility, or a mismatch between how we want to appear and how we think we appeared. Social-evaluation and self-referential processes interact with bodily responses such as blushing or changes in arousal.",
    researchNote: "Evidence is more task- and context-dependent than a simple region-to-emotion map. Embarrassment is not just shame under another name, and no single region is responsible for it.",
    practice: ["Compare what others could actually observe with what you imagine they concluded.","Practise returning attention to the interaction and making a proportionate repair if needed."],
    exercises: [{id:"embarrassment-event-review",why:"Reconstruct the event without turning it into a global self-judgement."},{id:"embarrassment-audience-test",why:"Test assumptions about what other people noticed."},{id:"embarrassment-proportionate-repair",why:"Choose a simple repair rather than prolonged replay."}]
  },
  {
    id: "jealousy", name: "Jealousy", category: "Patterns", networks: ["social","threat","reward"],
    summary: "Jealousy can involve perceived threat to an important relationship, uncertainty about another person's intentions, attachment-related learning, reward value, and social comparison. Attention and memory can become biased toward cues that seem to confirm a feared loss.",
    researchNote: "Direct neural evidence for jealousy as a distinct category is limited and does not support a single jealousy centre. This profile draws on broader social-threat, reward, and attachment-related processes.",
    practice: ["Separate observable relationship facts from imagined motives and future outcomes.","Practise clear requests and boundaries while reducing checking that provides only brief reassurance."],
    exercises: [{id:"jealousy-facts",why:"Separate evidence from interpretations about a relationship."},{id:"relationship-request",why:"Communicate a need directly rather than through surveillance or testing."},{id:"checking-loop",why:"Notice how checking affects uncertainty in the short and long term."}]
  },
  {
    id: "rumination", name: "Rumination", category: "Patterns", networks: ["self-reference","regulation"],
    summary: "Rumination is repetitive, often self-focused thought. Internally oriented default-mode processes interact with salience and control networks; the key clinical feature is the repetitive process and its function, not a particular brain scan.",
    researchNote: "Default-mode activity is normal and useful in many contexts. Rumination is not simply 'too much default-mode network'; it depends on content, flexibility, attention, and behaviour.",
    practice: ["Recognise when thinking stops producing new information or a solvable next step.","Practise attention shifting, detached noticing, and action-oriented problem-solving when suitable."],
    exercises: [{id:"rumination-mode",why:"Identify the cues and function of the repetitive thinking loop."},{id:"rumination-action",why:"Switch from circular analysis to a concrete problem-solving step."},{id:"rumination-act-defusion",why:"Practise seeing thoughts as mental events rather than commands."}]
  },
  {
    id: "self-esteem", name: "Self-esteem", category: "Patterns", networks: ["self-reference","social","reward"],
    summary: "Self-evaluation draws on autobiographical memory, social comparison, reward and feedback learning, and expectations about competence and belonging. A person's self-view is shaped by experiences and environments, not stored in one brain area.",
    researchNote: "There is no self-esteem centre. Self-referential and social-cognitive networks are relevant to self-evaluation, but imaging cannot measure a person's worth or diagnose low self-esteem.",
    practice: ["Build a more balanced evidence base about strengths, limits, effort, and values.","Practise reducing global self-rating and taking actions that create new experiences of competence or connection."],
    exercises: [{id:"self-esteem-data",why:"Collect balanced evidence instead of relying on one negative evaluation."},{id:"core-belief-test",why:"Examine a tentative belief against examples and exceptions."},{id:"self-esteem-continuum",why:"Replace all-or-nothing self-evaluation with a continuum."}]
  },
  {
    id: "social-anxiety", name: "Social anxiety", category: "Focused care", networks: ["threat","social","interoception","context"],
    summary: "Social anxiety can involve threat learning, attention to possible evaluation, interoceptive signals, self-focused attention, and memory for social outcomes. Social cognition systems contribute to interpreting other people's reactions, while defensive responses and safety behaviours may maintain fear.",
    researchNote: "Social-anxiety research points to distributed systems. Neural explanations do not replace the disorder-specific CBT formulation or treatment protocol.",
    practice: ["Shift attention toward the conversation rather than continuous self-monitoring.","Use clinician-informed behavioural experiments to test predictions and reduce safety behaviours."],
    exercises: [{id:"social-attention",why:"Practise flexible attention and reduce excessive self-focus."},{id:"social-experiment",why:"Test a specific prediction through a safe behavioural experiment."},{id:"social-safety-behaviours",why:"Identify behaviours that may prevent new learning."}]
  },
  {
    id: "panic", name: "Panic", category: "Focused care", networks: ["interoception","threat","regulation"],
    summary: "Panic can involve intense interpretation of internal sensations, autonomic arousal, threat processing, and attention to bodily changes. Insula and cingulate systems are relevant to interoception; brainstem and autonomic pathways contribute to physical responses.",
    researchNote: "A body sensation, autonomic response, and conscious fear are related but distinct processes. Brain-network descriptions cannot establish that a new symptom is panic.",
    practice: ["Practise describing sensations without immediately assigning a catastrophic meaning.","Use panic-focused CBT with a trained clinician when indicated; interoceptive exposure should not be improvised from this page."],
    exercises: [{id:"panic-reappraisal",why:"Examine the interpretation attached to a bodily sensation."},{id:"panic-coping-card",why:"Prepare a realistic coping response for a panic episode."},{id:"panic-safety-behaviours",why:"Review safety behaviours within an appropriate treatment plan."}]
  },
  {
    id: "ocd", name: "OCD patterns", category: "Focused care", networks: ["habit","threat","regulation","interoception"],
    summary: "OCD research often examines cortico-striato-thalamo-cortical loops involved in action monitoring, error signals, uncertainty, and habit-like responding. Threat appraisal, attention, and interoceptive experience may also contribute.",
    researchNote: "These are group-level research models, not a scan-based diagnosis or a complete explanation of OCD. OCD involves more than an overactive error circuit.",
    practice: ["Understand the obsession–distress–compulsion cycle without using analysis as another ritual.","Learn about evidence-based ERP with a qualified clinician; do not turn this page into a self-prescribed exposure hierarchy."],
    exercises: [{id:"ocd-cycle",why:"Understand the cycle and the short-term effect of rituals."},{id:"ocd-reassurance",why:"Recognise reassurance and mental checking patterns."},{id:"ocd-mental-ritual-audit",why:"Notice covert rituals to discuss within appropriate care."}]
  },
  {
    id: "trauma", name: "Trauma reactions", category: "Focused care", networks: ["threat","context","interoception"],
    summary: "Post-traumatic reactions can involve threat learning, context and memory processing, autonomic arousal, sleep, and attention. Amygdala-related defensive responses, hippocampal context processing, and prefrontal safety learning are among the systems studied.",
    researchNote: "PTSD is heterogeneous. Findings are not a simple 'overactive amygdala, weak prefrontal cortex' formula, and cannot be used to infer trauma history from behaviour or a scan.",
    practice: ["Use present-focused orientation and supportive regulation only when they feel stabilising.","Trauma-focused exposure, memory processing, and intensive imagery work belong in evidence-based care with a trained clinician."],
    exercises: [{id:"trauma-present-time-orientation",why:"Practise orienting to present-day surroundings without revisiting traumatic details."},{id:"trauma-support-map",why:"Identify practical and interpersonal support."},{id:"trauma-next-step",why:"Plan a safe next step with appropriate professional support."}]
  },
  {
    id: "sleep", name: "Sleep difficulties", category: "Focused care", networks: ["sleep","interoception","regulation"],
    summary: "Sleep is coordinated by circadian timing and homeostatic sleep pressure, alongside hypothalamic, brainstem, thalamic, and basal-forebrain systems. Cognitive arousal, stress, light, routines, and health conditions can influence sleep and wakefulness.",
    researchNote: "Insomnia is not caused by a single brain region. CBT-I targets behavioural and cognitive factors within a broader sleep-wake system; it is not a brain-training game.",
    practice: ["Record sleep patterns and identify behaviours that disrupt sleep opportunity.","Use evidence-based CBT-I principles with appropriate guidance, including stimulus control; complex sleep problems may need medical assessment."],
    exercises: [{id:"sleep-diary",why:"Observe timing and patterns rather than estimating from memory."},{id:"sleep-beliefs",why:"Examine unhelpful sleep predictions and rules."},{id:"sleep-stimulus",why:"Learn the rationale for stimulus control within CBT-I."}]
  },
  {
    id: "perfectionism", name: "Perfectionism", category: "Patterns", networks: ["regulation","self-reference","habit"],
    summary: "Perfectionistic patterns can involve error monitoring, attention to discrepancies, rule-governed behaviour, reward valuation, and habits such as checking or over-preparing. Context and learned standards matter as much as neural processes.",
    researchNote: "No brain scan identifies perfectionism. Error-monitoring and control systems support several ordinary functions and are not pathological by themselves.",
    practice: ["Practise flexible standards and proportionate checking.","Run low-risk 'good enough' experiments and observe the real outcome rather than pursuing certainty."],
    exercises: [{id:"perfectionism-rule",why:"Identify rigid rules and feared consequences."},{id:"good-enough",why:"Practise a proportionate standard on a low-risk task."},{id:"perfectionism-mistake-learning",why:"Review errors as specific information rather than global failure."}]
  },
  {
    id: "health-anxiety", name: "Health anxiety", category: "Focused care", networks: ["interoception","threat","self-reference"],
    summary: "Health anxiety may involve heightened attention to body signals, threat interpretation, memory, uncertainty, and checking or reassurance cycles. Interoceptive and salience networks are relevant, but bodily symptoms can also have medical causes.",
    researchNote: "Neural network knowledge does not distinguish anxiety from disease in an individual. Do not use this profile to explain away new or concerning symptoms.",
    practice: ["Follow appropriate medical advice and distinguish it from repetitive checking for certainty.","Practise proportionate attention and uncertainty-management strategies within a suitable treatment plan."],
    exercises: [{id:"health-balanced-appraisal",why:"Examine the interpretation of a symptom without dismissing the symptom itself."},{id:"health-checking-plan",why:"Review checking and reassurance with medical-safety boundaries."},{id:"health-anxiety-metacognitive-loop",why:"Notice repetitive worry and monitoring processes."}]
  },
  {
    id: "chronic-pain", name: "Chronic pain", category: "Focused care", networks: ["pain","interoception","regulation"],
    summary: "Pain involves nociceptive pathways and distributed brain systems that integrate sensory input, attention, emotion, memory, expectation, context, and descending modulation. Pain is a real experience and is not reducible to mood or belief.",
    researchNote: "The contribution of these systems varies by person and pain condition. Neuroscience does not imply that pain is imagined or that a person can think pain away.",
    practice: ["Use medically appropriate pacing and gradual restoration of valued activity.","Practise flexible attention, coping plans, and self-management alongside medical care."],
    exercises: [{id:"pain-pacing",why:"Balance activity and rest to reduce boom-bust patterns."},{id:"pain-flare-plan",why:"Prepare for flare-ups without assuming every flare has the same cause."},{id:"pain-act-values",why:"Maintain meaningful activity within individual health limits."}]
  },
  {
    id: "adult-adhd", name: "Adult ADHD skills", category: "Focused care", networks: ["regulation","reward","habit"],
    summary: "ADHD research examines distributed frontostriatal, frontoparietal, default-mode, and cerebellar networks related to attention, inhibition, working memory, timing, motivation, and action. There is substantial individual variability.",
    researchNote: "ADHD is neurodevelopmental and cannot be diagnosed by a simple description of executive networks. Commercial brain games have not been shown to selectively repair an ADHD brain circuit.",
    practice: ["Externalise memory and planning with visible cues, calendars, and task breakdown.","Practise starting, time estimation, and implementation intentions in the real contexts where difficulties occur."],
    exercises: [{id:"adhd-task-capture",why:"Move intentions out of working memory into a trusted external system."},{id:"adhd-starting",why:"Practise starting with a defined first action."},{id:"adhd-implementation-intention",why:"Link a predictable cue to a specific response."}]
  },
  {
    id: "body-focused-repetitive-behaviours", name: "Body-focused repetitive behaviours", category: "Focused care", networks: ["habit","interoception","regulation"],
    summary: "Hair-pulling and skin-picking research examines habit learning, sensory urges, emotional states, attention, and response control. Cortico-striatal learning systems may contribute alongside interoceptive and contextual cues.",
    researchNote: "BFRBs are not simply bad habits or a failure of willpower. Neural models are not a diagnostic test or a complete explanation.",
    practice: ["Increase awareness of the cue, context, and action sequence without self-criticism.","Use habit-reversal components such as stimulus control and a competing response as part of appropriate care."],
    exercises: [{id:"bfrb-awareness",why:"Notice early cues and contexts."},{id:"bfrb-competing-response",why:"Practise a safe competing response from habit-reversal training."},{id:"bfrb-stimulus-control",why:"Adjust environmental cues where feasible."}]
  },
  {
    id: "substance-use", name: "Substance-use recovery skills", category: "Focused care", networks: ["reward","habit","threat","interoception"],
    summary: "Substance-use disorders can involve reward learning, incentive salience, habit formation, stress responses, interoceptive craving, memory, and executive control. Dopamine is one part of a broader system and does not equal pleasure or addiction by itself.",
    researchNote: "Substance-use disorders are heterogeneous and affected by social, medical, developmental, and environmental factors. A single dopamine explanation is inaccurate.",
    practice: ["Identify cues and the sequence leading to use; build alternative actions and supportive environments.","Practise craving-management and relapse-prevention skills within a recovery plan and appropriate treatment."],
    exercises: [{id:"substance-functional-analysis",why:"Map triggers, internal states, behaviour, and consequences."},{id:"substance-craving-plan",why:"Prepare a practical response to craving and high-risk cues."},{id:"substance-act-values",why:"Connect recovery actions with personally important values."}]
  },
  {
    id: "eating-disorder-cbt", name: "Eating-disorder CBT (CBT-ED)", category: "Focused care", networks: ["interoception","reward","regulation","self-reference"],
    summary: "Eating disorders involve interacting systems for appetite and homeostasis, interoception, reward learning, body and self-evaluation, anxiety, and cognitive control. These processes vary across diagnoses and individuals and are strongly affected by nutrition and medical state.",
    researchNote: "No brain-region explanation can diagnose an eating disorder or replace medical monitoring and specialist treatment. Starvation and malnutrition themselves can alter cognitive and emotional functioning.",
    practice: ["Use the prescribed treatment plan and specialist support; regular eating and monitoring should follow the relevant clinical protocol.","Avoid unsupervised restriction, weight manipulation, or exposure tasks based on this neuroscience summary."],
    exercises: [{id:"ed-treatment-plan",why:"Review the agreed specialist treatment plan and support needs."},{id:"ed-trigger-map",why:"Notice triggers in a clinician-informed formulation."},{id:"ed-body-image-thoughts",why:"Examine body-related interpretations within CBT-ED care."}]
  },
  {
    id: "prolonged-grief", name: "Prolonged grief support", category: "Focused care", networks: ["reward","social","self-reference","context"],
    summary: "Grief can involve attachment and social-bonding systems, memory, reward, self-referential thought, stress, and emotion regulation. Reminder cues may activate memories and yearning; adaptation often includes both connection with the loss and re-engagement with life.",
    researchNote: "Grief is not a brain disorder by default. The neural literature is developing and does not identify a single grief centre or a fixed timetable for recovery.",
    practice: ["Allow meaningful connection with memories while rebuilding present-day routines and relationships.","Use small re-engagement steps and values-guided activities without treating normal grief as an illness."],
    exercises: [{id:"grief-function-map",why:"Understand how grief affects daily functioning and needs."},{id:"grief-reconnection",why:"Plan a manageable step toward supportive connection or valued activity."},{id:"grief-act-values",why:"Identify values that can guide life alongside grief."}]
  },
  {
    id: "psychosis-cbt", name: "CBT for psychosis support", category: "Focused care", networks: ["threat","context","regulation","self-reference"],
    summary: "Psychosis research investigates interactions among salience processing, dopamine signalling, memory and context, perception, attention, and belief evaluation. Different experiences and diagnoses involve varied mechanisms; no single region explains hallucinations or delusions.",
    researchNote: "These are research models, not a way to prove or disprove an individual's experience. Avoid using this section to validate unusual beliefs or to advise stopping medication or clinical care.",
    practice: ["Record experiences and their impact in a neutral, non-confrontational way.","Practise coping, sleep and stress management, and collaborative reality-testing with a qualified care team."],
    exercises: [{id:"psychosis-experience-record",why:"Describe an experience and its impact without deciding its cause."},{id:"psychosis-coping-inventory",why:"Identify coping strategies and what helps in daily life."},{id:"psychosis-appointment-plan",why:"Prepare questions and observations for the treatment team."}]
  }
];

export function getNeuroscienceProfile(id) {
  return NEUROSCIENCE_PROFILES.find(profile => profile.id === id) || null;
}

export function getNeuralNetwork(id) {
  return NEURAL_NETWORKS.find(network => network.id === id) || null;
}
