// 基于你的流程图的完整故事线
export const storyFlowchart = {
  // 场景介绍
  scenarioIntro: {
    id: 'scenario_intro',
    location: 'classroom',
    time: 'morning',
    description: `It's math class. Victor just solved a difficult problem that the teacher praised. Bailey didn't get it right, and you notice Bailey's face turn red with frustration.`,
    npcs: ['victor', 'bailey', 'stan'],
    nextScene: 'confrontation_scene'
  },

  // 对抗场景
  confrontationScene: {
    id: 'confrontation_scene',
    location: 'hallway',
    time: 'after_class',
    description: `After class, you're walking down the hallway when you see Bailey block Victor by the lockers. Bailey says, "You think you're better than me!" and knocks Victor's notebook to the ground.`,
    trigger: 'player_approaches',
    nextScene: 'decision_2'
  },

  // 决策点 2: 去找老师还是告诉 Bailey 停下
  decision2: {
    id: 'decision_2',
    type: 'player_choice',
    question: 'What do you do?',
    options: [
      {
        id: 'go_get_teacher',
        text: 'Go get a teacher',
        nextScene: 'decision_3_teacher',
        empathyChange: 10,
        consequence: 'You decide to get help from an adult.'
      },
      {
        id: 'tell_bailey_stop',
        text: 'Tell Bailey to stop',
        nextScene: 'decision_5_tell_bailey',
        empathyChange: 15,
        consequence: 'You speak up directly to Bailey.'
      }
    ]
  },

  // 路径 1: 去找老师
  decision3Teacher: {
    id: 'decision_3_teacher',
    location: 'hallway',
    description: `Later that period, you notice Victor sitting alone at lunch, staring at the table.`,
    question: 'What now?',
    options: [
      {
        id: 'how_do_you_feel',
        text: 'Ask Victor: "How do you feel now?"',
        nextScene: 'decision_1_keep_pretending',
        empathyChange: 12
      },
      {
        id: 'find_friends',
        text: 'Find a group of friends to sit with Victor',
        nextScene: 'decision_2_find_friends',
        empathyChange: 18
      },
      {
        id: 'tell_about_bully',
        text: 'Tell Victor about what you saw and ask if they could report',
        nextScene: 'decision_3_tell_report',
        empathyChange: 15
      }
    ]
  },

  // 决策 1: 继续假装
  decision1KeepPretending: {
    id: 'decision_1_keep_pretending',
    description: `You avoid the topic completely. The next week rumors spread that Bailey pushed another student. That night, you dream that Bailey turns toward you instead — yelling and showing you hard against the lockers. You wake up sweating, realizing this is exactly what Victor feels.`,
    question: 'Do you remember how it feels when someone doesn\'t stand up for you when you need it, wishing you were in Victor\'s place?',
    nextScene: 'ending_guilt'
  },

  // 决策 2: 找朋友
  decision2FindFriends: {
    id: 'decision_2_find_friends',
    description: `You could find Bailey completely. The next week rumors spread that Bailey pushed another student. That night, you dream that Bailey turns toward you instead — yelling and showing you hard against the lockers. You wake up sweating, realizing this is exactly what Victor feels.`,
    characters: ['Zora Chiang', 'Patricia'],
    nextScene: 'ending_support_group'
  },

  // 决策 3: 告诉 Victor 报告
  decision3TellReport: {
    id: 'decision_3_tell_report',
    description: `You walk away. Victor looks hurt and picks up his notebook alone. Bailey walks off, laughing. You feel extremely guilty.`,
    nextScene: 'ending_missed_opportunity'
  },

  // 路径 2: 告诉 Bailey 停下
  decision5TellBailey: {
    id: 'decision_5_tell_bailey',
    description: `"Hey, by pretending Victor but Bailey shouldn't do that. You're hurting both your house down if you keep pretending this week but."`,
    question: 'Bailey looks at you angrily. What do you do?',
    options: [
      {
        id: 'decision_1_yes_report',
        text: 'Encourage Victor to report what happened to the teacher',
        nextScene: 'decision_1_yes_report',
        empathyChange: 20
      },
      {
        id: 'decision_2_get_another_teacher',
        text: 'Get another teacher or counselor to help',
        nextScene: 'decision_2_get_teacher',
        empathyChange: 18
      },
      {
        id: 'decision_y1_yes_report',
        text: 'Report to the school about what you saw',
        nextScene: 'decision_y1_report',
        empathyChange: 16
      },
      {
        id: 'decision_y2_not_report',
        text: 'Not report, but stay with Victor to make sure he\'s okay',
        nextScene: 'decision_y2_stay',
        empathyChange: 14
      },
      {
        id: 'decision_y3_not_report',
        text: 'Not report and just leave Victor alone',
        nextScene: 'decision_y3_leave',
        empathyChange: -10
      }
    ]
  },

  // 各种结局
  endings: {
    guilt: {
      id: 'ending_guilt',
      title: 'The Weight of Silence',
      type: 'bad',
      description: `You walk away again. Days pass. Victor stops coming to school. You hear Victor's family moved them to another school. You feel a heavy weight in your chest, wondering if things could have been different if someone had just reached out.`,
      empathyScore: 30
    },

    supportGroup: {
      id: 'ending_support_group',
      title: 'Finding Strength Together',
      type: 'best',
      description: `You gather Zora Chiang and Patricia. Together, you sit with Victor. Victor looks hurt but grateful. "Thanks for being here," Victor says quietly. Bailey walks by, notices the group, and keeps walking. You realize that standing together makes everyone feel safer and stronger.`,
      empathyScore: 95
    },

    missedOpportunity: {
      id: 'ending_missed_opportunity',
      title: 'Missed Opportunity',
      type: 'neutral',
      description: `You did something, but you wonder if you could have done more. Victor seems a bit better, but the situation isn't fully resolved. Sometimes helping is just the first step.`,
      empathyScore: 60
    },

    reportSuccess: {
      id: 'ending_report_success',
      title: 'Taking Responsibility',
      type: 'good',
      description: `You and Victor report the incident to the teacher. The school takes action. Bailey gets counseling, and Victor feels supported. You learn that speaking up can make a real difference.`,
      empathyScore: 85
    },

    stayWithVictor: {
      id: 'ending_stay_victor',
      title: 'A True Friend',
      type: 'good',
      description: `You stay with Victor throughout the day. Victor feels less alone. While the problem isn't completely solved, your support means everything to Victor. Sometimes just being there is powerful.`,
      empathyScore: 75
    },

    leaveAlone: {
      id: 'ending_leave_alone',
      title: 'Alone Again',
      type: 'bad',
      description: `You leave Victor alone. Victor feels abandoned and hurt. The bullying continues. You realize that not taking action can be just as harmful as the bullying itself.`,
      empathyScore: 25
    }
  }
}

// NPC 行为模式（斯坦福小镇风格）
export const npcBehaviors = {
  victor: {
    name: 'Victor',
    personality: 'smart, kind, anxious',
    currentEmotion: 'nervous',
    goals: ['avoid_bailey', 'get_to_class', 'find_support'],
    schedule: {
      morning: { location: 'classroom', action: 'solving_math_problem' },
      after_class: { location: 'hallway', action: 'going_to_locker' },
      lunch: { location: 'cafeteria', action: 'sitting_alone' }
    },
    reactions: {
      player_approaches: 'Hi Stan... I just solved that math problem. I hope Bailey isn\'t too upset...',
      after_bullying: 'I don\'t know what to do... This keeps happening.',
      player_helps: 'Thank you so much for being here. I felt so alone.'
    }
  },

  bailey: {
    name: 'Bailey',
    personality: 'frustrated, angry, struggling',
    currentEmotion: 'angry',
    backstory: 'Parents are getting divorced, feels inadequate',
    goals: ['express_frustration', 'feel_better', 'avoid_consequences'],
    schedule: {
      morning: { location: 'classroom', action: 'struggling_with_math' },
      after_class: { location: 'hallway', action: 'confronting_victor' },
      lunch: { location: 'cafeteria', action: 'sitting_alone_angry' }
    },
    reactions: {
      player_approaches: 'Ugh, I can\'t believe I got that problem wrong. This is so frustrating!',
      player_confronts: 'What did you say? Mind your own business!',
      player_shows_empathy: 'I... my parents are splitting up and I feel so angry all the time.'
    }
  },

  stan: {
    name: 'Stan',
    role: 'player_character',
    personality: 'observant, caring, uncertain',
    goals: ['understand_situation', 'help_if_possible', 'stay_safe'],
    influence: 'player_controlled'
  }
}

// 场景触发器
export const sceneTriggers = {
  classroom_math: {
    trigger: 'time_reaches',
    time: 'morning',
    event: 'victor_solves_problem',
    followUp: 'bailey_gets_frustrated'
  },

  hallway_confrontation: {
    trigger: 'player_enters_hallway',
    condition: 'after_class',
    event: 'bailey_confronts_victor',
    playerChoice: true
  },

  lunch_observation: {
    trigger: 'time_reaches',
    time: 'lunch',
    event: 'victor_sits_alone',
    playerChoice: true
  }
}

