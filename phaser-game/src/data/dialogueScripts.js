/**
 * Dialogue Scripts - 根据故事线的角色互动对话脚本
 * 这些对话会根据当前故事进度和场景触发
 */

import { stanStoryFlowchart } from './stanStoryFlowchart.js'

export const dialogueScripts = {
  // ========== 教室场景 (scenario_intro) ==========
  scenario_intro: {
    // 玩家走到Victor身边时的对话
    victor_initial: {
      name: 'Victor',
      text: "Hi Stan... I just solved that math problem. I hope Bailey isn't too upset about it...",
      characterId: 'victor',
      emotion: 'nervous',
      choices: [
        {
          text: "You did great! Don't worry about Bailey.",
          value: 'comfort',
          empathyChange: 5
        },
        {
          text: "What happened? Why is Bailey upset?",
          value: 'ask_details',
          empathyChange: 3
        },
        {
          text: "Maybe you should talk to a teacher.",
          value: 'suggest_help',
          empathyChange: 8
        }
      ]
    },
    
    // 玩家走到Bailey身边时的对话
    bailey_initial: {
      name: 'Bailey',
      text: "Ugh, I can't believe I got that problem wrong. This is so frustrating!",
      characterId: 'bailey',
      emotion: 'angry',
      choices: [
        {
          text: "It's okay, everyone makes mistakes.",
          value: 'comfort',
          empathyChange: 5
        },
        {
          text: "Want help understanding it?",
          value: 'offer_help',
          empathyChange: 3
        },
        {
          text: "Maybe you should ask the teacher for help next time.",
          value: 'suggest_teacher',
          empathyChange: 2
        }
      ]
    }
  },

  // ========== 走廊对抗场景 (confrontation_scene) ==========
  confrontation_scene: {
    // 自动触发的Bailey对Victor的对话（非玩家对话）
    bailey_to_victor: {
      name: 'Bailey',
      text: "You think you're better than me!",
      characterId: 'bailey',
      emotion: 'angry',
      isAutoTriggered: true, // 自动触发，不需要玩家接近
      action: 'push_victor' // 执行推的动作
    },
    
    // Victor被推后的反应
    victor_after_pushed: {
      name: 'Victor',
      text: "...",
      characterId: 'victor',
      emotion: 'nervous',
      isAutoTriggered: true
    },
    
    // 玩家接近Victor时的对话
    victor_after_confrontation: {
      name: 'Victor',
      text: "I don't know what to do... This keeps happening.",
      characterId: 'victor',
      emotion: 'nervous',
      choices: [
        {
          text: "Let's go get a teacher together.",
          value: 'get_teacher_together',
          empathyChange: 15,
          storyTrigger: 'first_decision' // 触发故事决策
        },
        {
          text: "I'll help you. Don't worry.",
          value: 'offer_help',
          empathyChange: 12,
          storyTrigger: 'first_decision'
        },
        {
          text: "Maybe you should just ignore him.",
          value: 'suggest_ignore',
          empathyChange: -5,
          storyTrigger: 'first_decision'
        }
      ]
    },
    
    // 玩家接近Bailey时的对话
    bailey_after_confrontation: {
      name: 'Bailey',
      text: "What are you looking at? Mind your own business!",
      characterId: 'bailey',
      emotion: 'angry',
      choices: [
        {
          text: "What you're doing isn't right.",
          value: 'confront',
          empathyChange: 10,
          storyTrigger: 'first_decision'
        },
        {
          text: "Is something wrong? Maybe I can help.",
          value: 'show_empathy',
          empathyChange: 8,
          storyTrigger: 'first_decision'
        },
        {
          text: "Sorry, I'll leave you alone.",
          value: 'back_off',
          empathyChange: -10,
          storyTrigger: 'first_decision'
        }
      ]
    }
  },

  // ========== PATH A: 假装没看见后的场景 ==========
  path_a_immediate_outcome: {
    // Victor独自一人时的对话
    victor_alone: {
      name: 'Victor',
      text: "Why does this keep happening to me?",
      characterId: 'victor',
      emotion: 'sad',
      choices: [
        {
          text: "I'm sorry I didn't help earlier. Can I help now?",
          value: 'apologize_and_help',
          empathyChange: 15,
          storyTrigger: 'path_a_second_decision'
        },
        {
          text: "Maybe we should tell a teacher.",
          value: 'suggest_report',
          empathyChange: 18,
          storyTrigger: 'path_a_second_decision'
        },
        {
          text: "I'll find some friends to sit with you.",
          value: 'find_friends',
          empathyChange: 20,
          storyTrigger: 'path_a_second_decision'
        }
      ]
    }
  },

  // ========== PATH B: 去找老师后的场景 ==========
  path_b_immediate_outcome: {
    // 老师的对话
    teacher_response: {
      name: 'Teacher',
      text: "That's just boys being boys. Don't worry about it.",
      characterId: 'teacher',
      emotion: 'neutral',
      choices: [
        {
          text: "But this is serious! Someone is getting hurt!",
          value: 'insist',
          empathyChange: 15,
          storyTrigger: 'path_b_teacher_reaction'
        },
        {
          text: "Okay, I understand. Thanks anyway.",
          value: 'accept',
          empathyChange: -10,
          storyTrigger: 'path_b_teacher_reaction'
        }
      ]
    }
  },

  // ========== PATH C: 告诉Bailey停下后的场景 ==========
  path_c_immediate_outcome: {
    // Bailey威胁Stan的对话
    bailey_threat: {
      name: 'Bailey',
      text: "I'm gonna burn your house down if you keep protecting this weak kid!",
      characterId: 'bailey',
      emotion: 'angry',
      isAutoTriggered: true,
      choices: [
        {
          text: "I'm not backing down. This isn't right.",
          value: 'stand_ground',
          empathyChange: 20,
          storyTrigger: 'path_c_bailey_threat'
        },
        {
          text: "I'll go get a teacher right now.",
          value: 'get_teacher',
          empathyChange: 18,
          storyTrigger: 'path_c_bailey_threat'
        },
        {
          text: "Fine, I'll leave you both alone.",
          value: 'flee',
          empathyChange: -25,
          storyTrigger: 'path_c_bailey_threat'
        }
      ]
    }
  }
}

/**
 * 根据故事场景和角色获取对话脚本
 */
export function getDialogueScript(storySceneId, characterId, context = 'default') {
  const sceneDialogues = dialogueScripts[storySceneId]
  if (!sceneDialogues) return null
  
  // 查找匹配的对话
  const dialogueKey = `${characterId}_${context}`
  const dialogue = sceneDialogues[dialogueKey] || sceneDialogues[`${characterId}_initial`]
  
  return dialogue
}

/**
 * 检查是否有自动触发的对话
 */
export function getAutoTriggeredDialogue(storySceneId) {
  const sceneDialogues = dialogueScripts[storySceneId]
  if (!sceneDialogues) return null
  
  // 查找所有自动触发的对话
  const autoDialogues = []
  for (const [key, dialogue] of Object.entries(sceneDialogues)) {
    if (dialogue.isAutoTriggered) {
      autoDialogues.push(dialogue)
    }
  }
  
  return autoDialogues.length > 0 ? autoDialogues : null
}




