// Lightweight navigation metadata. Full exercise content is loaded on demand from data.js.
export const EMOTION_INDEX = Object.freeze([
  {
    "id": "anger",
    "name": "Anger",
    "group": "Emotions",
    "initials": "AN",
    "subtitle": "Respond deliberately without denying what matters to you.",
    "description": "Anger can signal a blocked goal, perceived unfairness, threat, or violated boundary. The aim is not to eliminate anger; it is to understand what activates it and choose behavior that protects your values and safety.",
    "evidence": {
      "label": "Moderate; effects vary by program and population"
    }
  },
  {
    "id": "stress",
    "name": "Stress",
    "group": "Emotions",
    "initials": "ST",
    "subtitle": "Separate what can be changed from what needs to be managed.",
    "description": "Stress is a response to demands appraised as exceeding available resources. CBT work can target both the demands you can influence and the appraisals, habits, and avoidance patterns that amplify the strain.",
    "evidence": {
      "label": "Evidence-supported; context and follow-up matter"
    }
  },
  {
    "id": "anxiety",
    "name": "Anxiety",
    "group": "Emotions",
    "initials": "AX",
    "subtitle": "Work with worry, avoidance, and uncertainty.",
    "description": "Anxiety involves anticipating threat. A CBT formulation looks at predictions, attention, physical sensations, reassurance, avoidance, and the short-term relief that can keep fear going.",
    "evidence": {
      "label": "Strong for several anxiety disorders; treatment is condition-specific"
    }
  },
  {
    "id": "fear",
    "name": "Fear",
    "group": "Emotions",
    "initials": "FE",
    "subtitle": "Approach manageable fears gradually and safely.",
    "description": "Fear is a protective response to perceived danger. When a fear is disproportionate or avoidance is shrinking life, exposure-based CBT can help new learning occur through carefully planned contact with feared cues.",
    "evidence": {
      "label": "Strong for specific phobia; context-dependent elsewhere"
    }
  },
  {
    "id": "sadness",
    "name": "Low mood",
    "group": "Emotions",
    "initials": "LM",
    "subtitle": "Reconnect with meaningful action before waiting for motivation.",
    "description": "Low mood can narrow attention and reduce activity, connection, and reward. Behavioral activation helps people take small, planned actions linked to values and daily functioning, even when motivation is low.",
    "evidence": {
      "label": "Strong for depression treatment; assess severity and risk"
    }
  },
  {
    "id": "frustration",
    "name": "Frustration",
    "group": "Emotions",
    "initials": "FR",
    "subtitle": "Turn blocked goals into flexible, specific next steps.",
    "description": "Frustration often appears when effort is blocked, expectations collide with reality, or progress feels too slow. CBT can help identify rigid rules, clarify what is controllable, and shift from repetitive reaction to problem-solving.",
    "evidence": {
      "label": "Evidence-informed application; limited emotion-specific trial evidence"
    }
  },
  {
    "id": "guilt",
    "name": "Guilt",
    "group": "Emotions",
    "initials": "GU",
    "subtitle": "Distinguish responsibility from endless self-punishment.",
    "description": "Guilt is often linked to the belief that you did something wrong or failed to meet a responsibility. A balanced review examines evidence, proportional responsibility, repair, and whether guilt is being maintained by impossible standards.",
    "evidence": {
      "label": "Condition-specific; not a universal guilt protocol"
    }
  },
  {
    "id": "shame",
    "name": "Shame",
    "group": "Emotions",
    "initials": "SH",
    "subtitle": "Question global self-judgements and rebuild perspective.",
    "description": "Shame often turns an event or perceived flaw into a judgement about the whole self. CBT work can examine the evidence for that global conclusion, identify avoidance, and test more balanced ways of relating to others.",
    "evidence": {
      "label": "Limited and condition-dependent as a stand-alone target"
    }
  },
  {
    "id": "embarrassment",
    "name": "Embarrassment",
    "group": "Emotions",
    "initials": "EM",
    "subtitle": "Recover from social awkwardness without turning one moment into a verdict about yourself.",
    "description": "Embarrassment is a self-conscious emotion that can arise when a social interaction goes awkwardly, a convention is broken, or attention turns unexpectedly towards you. It often concerns how a moment may look to other people; it does not, by itself, prove that you are defective, immoral, or rejected.",
    "evidence": {
      "label": "Foundational; treatment evidence is mainly for social anxiety"
    }
  },
  {
    "id": "jealousy",
    "name": "Jealousy",
    "group": "Patterns",
    "initials": "JE",
    "subtitle": "Separate observable facts from threat stories and controlling urges.",
    "description": "Jealousy can involve fear of loss, comparison, uncertainty, and interpretations about a relationship. The goal is not to dismiss concerns but to respond to evidence, communicate clearly, and avoid behaviors that violate another person's privacy or autonomy.",
    "evidence": {
      "label": "No established universal jealousy-specific CBT protocol identified"
    }
  },
  {
    "id": "rumination",
    "name": "Rumination",
    "group": "Patterns",
    "initials": "RU",
    "subtitle": "Shift from repetitive analysis to concrete learning and action.",
    "description": "Rumination is repetitive thinking that revisits distress without producing useful new information or action. It is common across several conditions, so the intervention should target the process and the context maintaining it.",
    "evidence": {
      "label": "Moderate to strong process evidence; protocol still developing"
    }
  },
  {
    "id": "self-esteem",
    "name": "Self-esteem",
    "group": "Patterns",
    "initials": "SE",
    "subtitle": "Test global beliefs about your worth with real-life evidence.",
    "description": "Low self-esteem often involves rigid core beliefs such as 'I am not good enough' and rules for earning acceptance. CBT approaches examine the origins and maintenance of these beliefs and test them through balanced evidence and behavior.",
    "evidence": {
      "label": "Promising; dedicated CBT model has meta-analytic support"
    }
  },
  {
    "id": "depression",
    "name": "Depression",
    "group": "Focused care",
    "initials": "DE",
    "subtitle": "Understand the pattern, take manageable steps, and find the right support.",
    "description": "An adult-focused, non-diagnostic workspace with behavioural activation, CBT, problem-solving, connection, and care-planning tools.",
    "evidence": {
      "label": "Strong guideline support for structured care; self-guided worksheets are not treatment"
    }
  },
  {
    "id": "social-anxiety",
    "name": "Social anxiety",
    "group": "Focused care",
    "initials": "SA",
    "subtitle": "Reduce self-focused attention and test feared social predictions.",
    "description": "Social anxiety is maintained by threat predictions, inward attention, self-imagery, safety behaviors, and post-event processing. Disorder-specific CBT targets these processes rather than simply telling someone to socialise more.",
    "evidence": {
      "label": "Strong; NICE-recommended disorder-specific CBT"
    }
  },
  {
    "id": "panic",
    "name": "Panic",
    "group": "Focused care",
    "initials": "PA",
    "subtitle": "Understand the panic cycle without misreading physical symptoms.",
    "description": "Panic can involve rapid fear escalation and catastrophic interpretations of bodily sensations. Panic-focused CBT combines psychoeducation, self-monitoring, cognitive work, and exposure to feared cues.",
    "evidence": {
      "label": "Strong for panic disorder; assessment and protocol fidelity matter"
    }
  },
  {
    "id": "ocd",
    "name": "OCD patterns",
    "group": "Focused care",
    "initials": "OC",
    "subtitle": "Understand obsessions, compulsions, and the relief cycle.",
    "description": "Obsessive-compulsive disorder involves obsessions and/or compulsions that can consume time or impair life. Exposure and response prevention (ERP) is a specialised behavioral treatment; generic thought disputation or reassurance can sometimes strengthen the cycle.",
    "evidence": {
      "label": "Strong; ERP is a first-line specialised intervention"
    }
  },
  {
    "id": "trauma",
    "name": "Trauma reactions",
    "group": "Focused care",
    "initials": "TR",
    "subtitle": "Understand trauma responses and choose safe, supported care.",
    "description": "Trauma-related reactions can include intrusive memories, avoidance, hyperarousal, guilt, shame, sleep disruption, and changes in meaning. Evidence-based trauma treatment is not the same as general stress management.",
    "evidence": {
      "label": "Strong for trauma-focused CBT when PTSD criteria or clinically important symptoms are present"
    }
  },
  {
    "id": "sleep",
    "name": "Sleep difficulties",
    "group": "Focused care",
    "initials": "SL",
    "subtitle": "Use sleep-specific behavioral methods, not sleep tips alone.",
    "description": "Chronic insomnia is maintained by interactions among sleep timing, conditioned arousal, time in bed, worry about sleep, and daytime responses. CBT for insomnia (CBT-I) is a structured, multicomponent treatment.",
    "evidence": {
      "label": "Strong; multicomponent CBT-I is guideline-recommended"
    }
  },
  {
    "id": "perfectionism",
    "name": "Perfectionism",
    "group": "Patterns",
    "initials": "PE",
    "subtitle": "Replace rigid standards with flexible, testable rules.",
    "description": "Unhelpful perfectionism is not simply caring about quality. It involves rigid standards, self-worth tied to performance, fear of mistakes, checking, procrastination, and difficulty stopping.",
    "evidence": {
      "label": "Moderate; specific CBT programs have trial and meta-analytic support"
    }
  },
  {
    "id": "health-anxiety",
    "name": "Health anxiety",
    "group": "Focused care",
    "initials": "HA",
    "subtitle": "Respond to health concerns without becoming trapped in checking and reassurance.",
    "description": "Health anxiety involves persistent concern about having or developing a serious illness. It can involve body monitoring, internet searching, repeated reassurance, avoidance, or difficulty accepting appropriate medical explanations. The goal is not to ignore symptoms; it is to follow proportionate healthcare advice while working on the anxiety cycle.",
    "evidence": {
      "label": "Evidence supports CBT for health anxiety; clinical boundaries are essential"
    }
  },
  {
    "id": "chronic-pain",
    "name": "Chronic pain",
    "group": "Focused care",
    "initials": "CP",
    "subtitle": "Support meaningful activity while respecting pain and medical care.",
    "description": "Chronic pain can affect movement, sleep, mood, attention, and valued activity. CBT for pain does not mean pain is imaginary or that a person should ignore symptoms. It works with the effects of pain on coping, activity, distress, and daily functioning alongside appropriate healthcare.",
    "evidence": {
      "label": "Guideline-supported option; effects and outcomes vary"
    }
  },
  {
    "id": "adult-adhd",
    "name": "Adult ADHD skills",
    "group": "Focused care",
    "initials": "AD",
    "subtitle": "Externalise tasks, reduce friction, and build workable routines.",
    "description": "CBT-informed ADHD interventions focus on practical functioning: organizing, planning, prioritising, managing time, coping with procrastination, and revising unhelpful beliefs after repeated setbacks. These skills support care; they do not diagnose ADHD or replace medication review and comprehensive treatment.",
    "evidence": {
      "label": "Guideline-supported structured psychological intervention"
    }
  },
  {
    "id": "body-focused-repetitive-behaviours",
    "name": "Body-focused repetitive behaviors",
    "group": "Focused care",
    "initials": "BR",
    "subtitle": "Notice pulling or picking patterns and practice safer competing responses.",
    "description": "Body-focused repetitive behaviors (BFRBs), such as hair-pulling and skin-picking, can involve automatic or focused urges, sensory cues, and repeated patterns that are difficult to interrupt. Habit reversal training (HRT) is a specialised behavioral approach that includes awareness training, stimulus control, and competing-response practice.",
    "evidence": {
      "label": "Strong support for habit reversal in trichotillomania; condition-specific evidence differs"
    }
  },
  {
    "id": "substance-use",
    "name": "Substance-use recovery skills",
    "group": "Focused care",
    "initials": "SU",
    "subtitle": "Understand triggers, plan coping responses, and protect recovery.",
    "description": "CBT for substance-use disorders uses collaborative functional analysis, coping-skills training, and relapse-prevention planning. It can include identifying high-risk situations, managing cravings, refusing offers, building alternative rewards, and responding constructively to a lapse. CBT is often part of a broader personalized treatment and recovery plan.",
    "evidence": {
      "label": "Evidence supports CBT as one treatment option; not superior to all active treatments"
    }
  },
  {
    "id": "eating-disorder-cbt",
    "name": "Eating-disorder CBT (CBT-ED)",
    "group": "Focused care",
    "initials": "ED",
    "subtitle": "Understand eating-related cycles within specialist, medically informed care.",
    "description": "CBT-ED is a set of condition-specific treatment protocols for eating disorders. Depending on the diagnosis, treatment may address regular eating, binge cues, dietary restraint, emotional triggers, body-image concerns, self-esteem, cognitive restructuring, behavioral experiments, and relapse prevention. The correct care pathway depends on medical and psychological assessment.",
    "evidence": {
      "label": "Strong guideline support for specific CBT-ED pathways; specialist care required"
    }
  },
  {
    "id": "prolonged-grief",
    "name": "Prolonged grief support",
    "group": "Focused care",
    "initials": "PG",
    "subtitle": "Make space for loss while rebuilding connection with life.",
    "description": "Grief is a human response to loss and does not follow a fixed timetable. Prolonged grief disorder involves persistent, impairing grief symptoms that warrant assessment. Grief-focused CBT may combine cognitive restructuring, behavioral activation, exposure to avoided loss-related reminders, and restoration of social and valued functioning.",
    "evidence": {
      "label": "Evidence supports grief-focused CBT for prolonged grief; assessment is essential"
    }
  },
  {
    "id": "psychosis-cbt",
    "name": "CBT for psychosis support",
    "group": "Focused care",
    "initials": "PX",
    "subtitle": "Prepare for collaborative care and identify coping that reduces distress.",
    "description": "CBT for psychosis (CBTp) uses an individual formulation to understand experiences, appraisals, distress, coping, and functioning. It does not require arguing with a person about their experiences. The aim is collaborative exploration, distress reduction, and improved coping and quality of life.",
    "evidence": {
      "label": "Guideline-supported specialist treatment; not self-guided"
    }
  }
].map(item => Object.freeze(item)));
