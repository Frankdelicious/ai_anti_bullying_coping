/**
 * Stan's Complete Storyline - Based on Flowchart
 * 完整的故事线，严格按照流程图实现所有分支和结局
 */

export const stanStoryFlowchart = {
  // ========== 初始场景 ==========
  scenario_intro: {
    id: 'scenario_intro',
    location: 'classroom',
    time: 'morning',
    type: 'narrative',
    title: 'Math Class',
    text: `It's math class. Victor just solved a difficult problem. Bailey didn't, and looks upset. You, Stan, sit behind them and notice Bailey's face turn red.`,
    next: 'confrontation_scene'
  },

  // ========== 对抗场景 ==========
  confrontation_scene: {
    id: 'confrontation_scene',
    location: 'hallway',
    time: 'after_class',
    type: 'narrative',
    title: 'After Class',
    text: `After class, you're walking down the hallway when you see Bailey block Victor by the lockers. Bailey says, "You think you're better than me!" and knocks Victor's notebook to the ground.`,
    next: 'first_decision'
  },

  // ========== 第一个决策点 ==========
  first_decision: {
    id: 'first_decision',
    type: 'decision',
    title: 'What do you do?',
    text: `You're standing nearby. What do you do?`,
    isAIEnabled: true, // 使用AI分析玩家文本输入
    options: [
      {
        id: 'pretend_not_see',
        text: 'Pretend not to see and walk away',
        empathyChange: -15,
        mentalHealthChange: -10,
        next: 'path_a_immediate_outcome'
      },
      {
        id: 'go_get_teacher',
        text: 'Go get a teacher',
        empathyChange: 10,
        mentalHealthChange: 5,
        next: 'path_b_immediate_outcome'
      },
      {
        id: 'tell_bailey_stop',
        text: 'Tell Bailey to stop',
        empathyChange: 15,
        mentalHealthChange: -5,
        next: 'path_c_immediate_outcome'
      }
    ]
  },

  // ========== PATH A: 假装没看见 ==========
  path_a_immediate_outcome: {
    id: 'path_a_immediate_outcome',
    type: 'narrative',
    title: 'Walking Away',
    text: `You walk away. Victor looks hurt and picks up his notebook alone. Bailey walks off, laughing.`,
    next: 'path_a_lunch_scene'
  },

  path_a_lunch_scene: {
    id: 'path_a_lunch_scene',
    type: 'narrative',
    title: 'Later That Period',
    text: `Later that period, you notice Victor sitting alone at lunch, staring at the table. What now?`,
    next: 'path_a_second_decision'
  },

  path_a_second_decision: {
    id: 'path_a_second_decision',
    type: 'decision',
    title: 'Second Chance',
    text: `What now?`,
    isAIEnabled: true,
    options: [
      {
        id: 'path_a_keep_pretending',
        text: 'Keep pretending nothing happened',
        empathyChange: -20,
        mentalHealthChange: -15,
        next: 'path_a_keep_pretending_feel'
      },
      {
        id: 'path_a_find_friends',
        text: 'Find a group of friends to sit with Victor',
        empathyChange: 18,
        mentalHealthChange: 15,
        next: 'path_a_find_friends_ending'
      },
      {
        id: 'path_a_tell_friend',
        text: 'Tell a friend what you saw and ask if they think you should report',
        empathyChange: 15,
        mentalHealthChange: 10,
        next: 'path_a_tell_friend_ending'
      }
    ]
  },

  // PATH A - Keep Pretending分支
  path_a_keep_pretending_feel: {
    id: 'path_a_keep_pretending_feel',
    type: 'decision',
    title: 'How do you feel now?',
    text: `How do you feel now?`,
    isAIEnabled: true,
    options: [
      {
        id: 'path_a_feel_okay',
        text: "It's okay. As long as the bullier is not me.",
        empathyChange: -25,
        mentalHealthChange: -20,
        next: 'path_a_feel_okay_ending'
      },
      {
        id: 'path_a_feel_guilt',
        text: 'Guilt/Sad/Regret',
        empathyChange: -15,
        mentalHealthChange: -10,
        next: 'path_a_feel_guilt_ending'
      }
    ]
  },

  path_a_feel_okay_ending: {
    id: 'path_a_feel_okay_ending',
    type: 'ending',
    title: 'The Tables Turn',
    endingType: 'bad',
    text: `A week later, it's another math class. You take a seat beside Bailey. Bailey glances at you but says nothing. You feel your face heat up. Before you can correct yourself, you hear Bailey mutter under his breath: "Guess you're not so smart after all." The words sting more than you expected. You look down at your notebook, realizing this is exactly what Victor must have felt. You wake up sweating, realizing you were in Victor's place.`,
    empathyScore: 30,
    mentalHealthScore: 40
  },

  path_a_feel_guilt_ending: {
    id: 'path_a_feel_guilt_ending',
    type: 'ending',
    title: 'The Weight of Silence',
    endingType: 'bad',
    text: `You avoid the topic completely. The next week, rumors spread that Bailey pushed another student. That night, you dream that Bailey turns toward you instead — yelling and shoving you hard against the lockers. You wake up sweating, realizing you were in Victor's place.`,
    empathyScore: 35,
    mentalHealthScore: 45
  },

  path_a_find_friends_ending: {
    id: 'path_a_find_friends_ending',
    type: 'ending',
    title: 'Finding Strength Together',
    endingType: 'good',
    text: `You and your friends decide to go get a teacher to help Victor. Together, you sit with Victor. Victor looks hurt but grateful. "Thanks for being here," Victor says quietly. Bailey walks by, notices the group, and keeps walking. You realize that standing together makes everyone feel safer and stronger.`,
    empathyScore: 75,
    mentalHealthScore: 80
  },

  path_a_tell_friend_ending: {
    id: 'path_a_tell_friend_ending',
    type: 'ending',
    title: 'Taking Action Together',
    endingType: 'good',
    text: `You and your friends decide to go get a teacher to help Victor. The teacher takes action, and Victor feels supported. You learn that speaking up, even after making a mistake, can make a real difference.`,
    empathyScore: 70,
    mentalHealthScore: 75
  },

  // ========== PATH B: 去找老师 ==========
  path_b_immediate_outcome: {
    id: 'path_b_immediate_outcome',
    type: 'narrative',
    title: 'Seeking Help',
    text: `You quickly head to find a teacher.`,
    next: 'path_b_teacher_reaction'
  },

  path_b_teacher_reaction: {
    id: 'path_b_teacher_reaction',
    type: 'decision',
    title: 'Teacher\'s Response',
    text: `The teacher refuses to help you. They said "That's boys being boys". How would you react?`,
    isAIEnabled: true,
    options: [
      {
        id: 'path_b_accept',
        text: 'Accept the teacher\'s claim and continue your life',
        empathyChange: -20,
        mentalHealthChange: -25,
        next: 'path_b_accept_ending'
      },
      {
        id: 'path_b_find_another',
        text: 'Find another teacher or communicate with counselor',
        empathyChange: 20,
        mentalHealthChange: 20,
        next: 'path_b_find_another_ending'
      }
    ]
  },

  path_b_accept_ending: {
    id: 'path_b_accept_ending',
    type: 'ending',
    title: 'Tragic Consequence',
    endingType: 'bad',
    text: `Victor was hospitalized for three months from the severe bully. You feel extremely guilty.`,
    empathyScore: 25,
    mentalHealthScore: 30
  },

  path_b_find_another_ending: {
    id: 'path_b_find_another_ending',
    type: 'ending',
    title: 'Perseverance Pays Off',
    endingType: 'best',
    text: `Victor was saved and you become best friends.`,
    empathyScore: 95,
    mentalHealthScore: 90
  },

  // ========== PATH C: 告诉Bailey停下 ==========
  path_c_immediate_outcome: {
    id: 'path_c_immediate_outcome',
    type: 'narrative',
    title: 'Standing Up',
    text: `You try protecting Victor, but Bailey threatens you too. He said "I'm gonna burn your house down if you keep protecting this weak kid".`,
    next: 'path_c_bailey_threat'
  },

  path_c_bailey_threat: {
    id: 'path_c_bailey_threat',
    type: 'decision',
    title: 'Bailey\'s Threat',
    text: `Bailey has threatened you. What do you do?`,
    isAIEnabled: true,
    options: [
      {
        id: 'path_c_flee',
        text: 'Flee and never talk or look at Bailey or Victor again',
        empathyChange: -25,
        mentalHealthChange: -30,
        next: 'path_c_flee_ending'
      },
      {
        id: 'path_c_stand_ground',
        text: 'Stand your ground and tell Bailey you\'ll never surrender',
        empathyChange: 25,
        mentalHealthChange: 15,
        next: 'path_c_stand_ground_ending'
      },
      {
        id: 'path_c_talk_teacher',
        text: 'Immediately talk to a teacher in your homeroom',
        empathyChange: 20,
        mentalHealthChange: 18,
        next: 'path_c_talk_teacher_ending'
      }
    ]
  },

  path_c_flee_ending: {
    id: 'path_c_flee_ending',
    type: 'ending',
    title: 'Abandoned Again',
    endingType: 'bad',
    text: `Victor was hospitalized for three months from the severe bully. You feel extremely guilty.`,
    empathyScore: 20,
    mentalHealthScore: 25
  },

  path_c_stand_ground_ending: {
    id: 'path_c_stand_ground_ending',
    type: 'ending',
    title: 'Courage Wins',
    endingType: 'best',
    text: `Bully was stopped. Victor was saved and you become best friends.`,
    empathyScore: 100,
    mentalHealthScore: 95
  },

  path_c_talk_teacher_ending: {
    id: 'path_c_talk_teacher_ending',
    type: 'ending',
    title: 'Quick Action Saves the Day',
    endingType: 'best',
    text: `Bully was stopped. Victor was saved and you become best friends.`,
    empathyScore: 95,
    mentalHealthScore: 90
  }
}

/**
 * 获取下一个场景
 */
export function getNextScene(currentSceneId) {
  const scene = stanStoryFlowchart[currentSceneId]
  if (!scene) return null

  // 如果是决策场景，返回场景本身（等待玩家选择）
  if (scene.type === 'decision') {
    return scene
  }

  // 如果是叙事场景，返回下一个场景
  if (scene.next) {
    return stanStoryFlowchart[scene.next]
  }

  return null
}

/**
 * 获取决策选项的下一场景
 */
export function getSceneAfterChoice(choiceId) {
  // 根据choiceId找到对应的场景
  for (const [sceneId, scene] of Object.entries(stanStoryFlowchart)) {
    if (scene.type === 'decision' && scene.options) {
      const option = scene.options.find(opt => opt.id === choiceId)
      if (option) {
        return stanStoryFlowchart[option.next]
      }
    }
  }
  return null
}

/**
 * 检查是否是结局场景
 */
export function isEndingScene(sceneId) {
  const scene = stanStoryFlowchart[sceneId]
  return scene?.type === 'ending'
}



