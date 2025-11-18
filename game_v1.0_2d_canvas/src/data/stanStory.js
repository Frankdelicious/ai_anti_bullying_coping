// Stan's (Bystander) complete story with 9 scenes
// Structure: Initial scene -> 3 branches (Decision 1) -> Each branch has 3 sub-branches (Decision 2) -> Each leads to ending

export const stanStory = {
  // Initial scenes
  intro: {
    id: 'intro',
    title: 'Math Class',
    text: `It's math class. Victor just solved a difficult problem that the teacher praised. Bailey didn't get it right, and you notice Bailey's face turn red with frustration. You, Stan, sit behind them and can feel the tension in the air.`,
    type: 'narrative',
    next: 'confrontation'
  },

  confrontation: {
    id: 'confrontation',
    title: 'After Class',
    text: `After class, you're walking down the hallway when you see Bailey block Victor by the lockers. Bailey says, "You think you're better than me!" and knocks Victor's notebook to the ground. Papers scatter everywhere. You're standing nearby. What do you do?`,
    type: 'decision',
    options: [
      {
        id: 'option_a',
        text: 'Pretend you don\'t see and walk away',
        empathyChange: -15,
        mentalHealthChange: -10,
        next: 'path_a_intro',
        feedback: 'Walking away might feel safer, but it leaves Victor alone...'
      },
      {
        id: 'option_b',
        text: 'Go get a teacher',
        empathyChange: 10,
        mentalHealthChange: 5,
        next: 'path_b_intro',
        feedback: 'Getting help from an adult is a responsible choice.'
      },
      {
        id: 'option_c',
        text: 'Tell Bailey to stop',
        empathyChange: 15,
        mentalHealthChange: -5,
        next: 'path_c_intro',
        feedback: 'Speaking up takes courage, but it might be risky...'
      }
    ]
  },

  // ========== PATH A: Walked Away ==========
  path_a_intro: {
    id: 'path_a_intro',
    title: 'Keeping Distance',
    text: `You avoid the topic completely. The next week rumors spread that Bailey pushed another student. That night, you dream that Bailey turns toward you instead — yelling and shoving you hard against the lockers. You wake up sweating, realizing you were in Victor's place.`,
    type: 'narrative',
    next: 'path_a_decision'
  },

  path_a_decision: {
    id: 'path_a_decision',
    title: 'A Second Chance',
    text: `Later that period, you notice Victor sitting alone at lunch, staring at the table. What now?`,
    type: 'decision',
    isAIEnabled: true, // This decision will use AI to analyze user's text input
    options: [
      {
        id: 'option_a1',
        text: 'Find a group of friends to sit with Victor',
        empathyChange: 20,
        mentalHealthChange: 15,
        next: 'path_a1_ending',
        feedback: 'Bringing friends to support Victor shows real empathy and courage.'
      },
      {
        id: 'option_a2',
        text: 'Sit with Victor alone and ask if they\'re okay',
        empathyChange: 15,
        mentalHealthChange: 10,
        next: 'path_a2_ending',
        feedback: 'Reaching out one-on-one can make a big difference.'
      },
      {
        id: 'option_a3',
        text: 'Keep pretending nothing happened',
        empathyChange: -20,
        mentalHealthChange: -15,
        next: 'path_a3_ending',
        feedback: 'Continuing to ignore the situation makes things worse for everyone.'
      }
    ]
  },

  // PATH A Endings
  path_a1_ending: {
    id: 'path_a1_ending',
    title: 'Finding Strength Together',
    text: `You gather Zora, Chiang, and Patricia. Together, you sit with Victor. Victor looks hurt but grateful. "Thanks for being here," Victor says quietly. Bailey walks by, notices the group, and keeps walking. You realize that standing together makes everyone feel safer and stronger.`,
    type: 'ending',
    endingType: 'good'
  },

  path_a2_ending: {
    id: 'path_a2_ending',
    title: 'A Quiet Connection',
    text: `You walk over and sit next to Victor. "Hey, are you okay?" Victor looks up, surprised. "Not really, but... thanks for asking." You both sit in comfortable silence. It's not a big dramatic moment, but Victor seems a little less alone. Sometimes small acts of kindness matter most.`,
    type: 'ending',
    endingType: 'neutral'
  },

  path_a3_ending: {
    id: 'path_a3_ending',
    title: 'The Weight of Silence',
    text: `You walk away again. Days pass. Victor stops coming to school. You hear Victor's family moved them to another school. You feel a heavy weight in your chest, wondering if things could have been different if someone had just reached out. The guilt stays with you.`,
    type: 'ending',
    endingType: 'bad'
  },

  // ========== PATH B: Got a Teacher ==========
  path_b_intro: {
    id: 'path_b_intro',
    title: 'Getting Help',
    text: `You quickly walk to the nearest classroom and find Ms. Johnson. "There's a problem in the hallway," you say. She follows you back. By the time you return, Bailey has walked away, but Victor is still picking up papers. Ms. Johnson helps Victor and thanks you for getting her.`,
    type: 'narrative',
    next: 'path_b_decision'
  },

  path_b_decision: {
    id: 'path_b_decision',
    title: 'The Aftermath',
    text: `The next day, Bailey glares at you in the hallway. You overhear someone say Bailey got detention. Later, you see Victor sitting alone at lunch. What do you do?`,
    type: 'decision',
    options: [
      {
        id: 'option_b1',
        text: 'Approach Victor and ask how they\'re doing',
        empathyChange: 15,
        mentalHealthChange: 10,
        next: 'path_b1_ending',
        feedback: 'Checking in on Victor shows you care about their wellbeing.'
      },
      {
        id: 'option_b2',
        text: 'Try to talk to Bailey and understand why they\'re upset',
        empathyChange: 20,
        mentalHealthChange: 5,
        next: 'path_b2_ending',
        feedback: 'Trying to understand Bailey takes courage and empathy.'
      },
      {
        id: 'option_b3',
        text: 'Stay away from both of them to avoid drama',
        empathyChange: -10,
        mentalHealthChange: -5,
        next: 'path_b3_ending',
        feedback: 'Avoiding the situation doesn\'t help anyone heal.'
      }
    ]
  },

  // PATH B Endings
  path_b1_ending: {
    id: 'path_b1_ending',
    title: 'Building Bridges',
    text: `You sit with Victor at lunch. "Thanks for getting the teacher yesterday," Victor says. "I didn't know what to do." You talk about classes and discover you both like the same video games. Over the next few weeks, you become friends. Victor seems happier and more confident knowing someone has their back.`,
    type: 'ending',
    endingType: 'good'
  },

  path_b2_ending: {
    id: 'path_b2_ending',
    title: 'Understanding Both Sides',
    text: `You carefully approach Bailey. "Hey, I know you're mad at me, but I was worried someone would get hurt." Bailey looks surprised. "Whatever. My parents are getting divorced and everything sucks." You realize Bailey is hurting too. "That sounds really hard," you say. Bailey nods. It's not a perfect resolution, but it's a start toward understanding.`,
    type: 'ending',
    endingType: 'good'
  },

  path_b3_ending: {
    id: 'path_b3_ending',
    title: 'Missed Opportunities',
    text: `You avoid both Victor and Bailey. The tension at school continues. You did the right thing by getting a teacher, but you wonder if you could have done more to help both of them. Sometimes doing the right thing is just the first step, not the whole journey.`,
    type: 'ending',
    endingType: 'neutral'
  },

  // ========== PATH C: Told Bailey to Stop ==========
  path_c_intro: {
    id: 'path_c_intro',
    title: 'Speaking Up',
    text: `"Hey Bailey, that's not cool," you say, your voice shaking slightly. Bailey turns to you, surprised. "What did you say?" For a moment, you're scared, but then other students stop to watch. Bailey looks around, realizes everyone is watching, and walks off, laughing nervously. Victor picks up the notebook and whispers, "Thanks."`,
    type: 'narrative',
    next: 'path_c_decision'
  },

  path_c_decision: {
    id: 'path_c_decision',
    title: 'The Next Day',
    text: `The next day, you see Bailey alone in the hallway, looking upset. You also see Victor with some friends, looking relieved. You could talk to either of them, or focus on yourself. What do you do?`,
    type: 'decision',
    options: [
      {
        id: 'option_c1',
        text: 'Talk to Bailey to see if they\'re okay',
        empathyChange: 20,
        mentalHealthChange: 10,
        next: 'path_c1_ending',
        feedback: 'Showing empathy even to those who make mistakes is powerful.'
      },
      {
        id: 'option_c2',
        text: 'Check in with Victor to make sure they\'re alright',
        empathyChange: 15,
        mentalHealthChange: 15,
        next: 'path_c2_ending',
        feedback: 'Following up with Victor shows consistent support.'
      },
      {
        id: 'option_c3',
        text: 'Feel proud of yourself and move on',
        empathyChange: 5,
        mentalHealthChange: 10,
        next: 'path_c3_ending',
        feedback: 'You stood up, which is good, but the situation needs more attention.'
      }
    ]
  },

  // PATH C Endings
  path_c1_ending: {
    id: 'path_c1_ending',
    title: 'Compassion for All',
    text: `You approach Bailey carefully. "Hey, are you okay?" Bailey looks surprised. "Why do you care? I was mean to Victor." You take a breath. "Yeah, but something seems wrong. Do you want to talk?" Bailey's eyes water. "My parents are splitting up and I feel so angry all the time." You listen. Over time, Bailey starts talking to the school counselor and apologizes to Victor. You helped break a cycle of hurt.`,
    type: 'ending',
    endingType: 'best'
  },

  path_c2_ending: {
    id: 'path_c2_ending',
    title: 'A True Friend',
    text: `You walk over to Victor. "How are you doing after yesterday?" Victor smiles. "Better, actually. Thanks for standing up for me. Nobody's ever done that before." You become good friends. Victor joins your lunch table and seems much happier. You learn that sometimes one person speaking up can change everything.`,
    type: 'ending',
    endingType: 'good'
  },

  path_c3_ending: {
    id: 'path_c3_ending',
    title: 'The Job Half Done',
    text: `You feel good about standing up to Bailey, and that's important. But over the next few weeks, you notice Bailey getting into more trouble and Victor still seems lonely. You realize that standing up was brave, but following through with support and understanding could have made an even bigger difference.`,
    type: 'ending',
    endingType: 'neutral'
  }
}

