/**
 * 冲突场景的对话流程
 * 包括Bailey和Victor的冲突对话，以及Stan的选择
 */

export const confrontationDialogueFlow = {
  // 场景介绍
  intro: {
    text: "After class, you're walking down the hallway when you see Bailey block Victor by the lockers.",
    next: 'bailey_victor_confrontation'
  },
  
  // Bailey和Victor的冲突对话序列
  bailey_victor_confrontation: [
    {
      speaker: 'Bailey',
      characterId: 'bailey',
      text: "You think you're better than me!",
      emotion: 'angry'
    },
    {
      speaker: 'Victor',
      characterId: 'victor',
      text: "I... I didn't mean to...",
      emotion: 'nervous'
    },
    {
      speaker: 'Bailey',
      characterId: 'bailey',
      text: "Stop making excuses! You always show off in class!",
      emotion: 'angry'
    },
    {
      speaker: 'Narrator',
      characterId: null,
      text: "Bailey knocks Victor's notebook to the ground. Victor looks shocked and scared.",
      emotion: null
    },
    {
      speaker: 'Victor',
      characterId: 'victor',
      text: "...",
      emotion: 'sad'
    }
  ],
  
  // Stan的选择提示
  stan_choice: {
    title: 'What do you do?',
    text: "You're standing nearby. What do you do?",
    options: [
      {
        id: 'pretend_not_see',
        text: 'Pretend not to see and walk away',
        empathyChange: -15,
        mentalHealthChange: -10
      },
      {
        id: 'go_get_teacher',
        text: 'Go get a teacher',
        empathyChange: 10,
        mentalHealthChange: 5
      },
      {
        id: 'tell_bailey_stop',
        text: 'Tell Bailey to stop',
        empathyChange: 15,
        mentalHealthChange: -5
      }
    ]
  },
  
  // 选择后的反应
  reactions: {
    pretend_not_see: {
      text: "You walk away, trying to ignore what just happened. But you can't stop thinking about Victor's face.",
      empathyChange: -15
    },
    go_get_teacher: {
      text: "You quickly head to find a teacher. When you come back with Mr. Johnson, Bailey has already left.",
      empathyChange: 10
    },
    tell_bailey_stop: {
      text: "You step forward and say, 'Bailey, that's not okay. Stop.' Bailey turns to you, looking angry.",
      empathyChange: 15,
      next: 'bailey_response'
    }
  },
  
  bailey_response: {
    text: "Bailey says, 'Mind your own business!' But she does step back from Victor.",
    next: 'victor_thanks'
  },
  
  victor_thanks: {
    text: "Victor looks at you gratefully and whispers, 'Thank you...'"
  }
}




