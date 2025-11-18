/**
 * NPC Behaviors Data - 斯坦福小镇风格的NPC行为配置
 * 这个文件定义了每个NPC的个性、目标、日程和反应模式
 */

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



