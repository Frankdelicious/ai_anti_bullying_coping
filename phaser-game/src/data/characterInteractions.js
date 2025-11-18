/**
 * Character Interactions - 角色互动脚本
 * 定义每个故事场景中的角色互动、动作和对话序列
 */

export const characterInteractions = {
  // ========== 教室场景：数学课 (scenario_intro) ==========
  scenario_intro: {
    sceneId: 'scenario_intro',
    location: 'classroom',
    time: 'morning',
    triggers: {
      storyProgress: 'scenario_intro',
      location: 'classroom'
    },
    interactions: [
      {
        // Victor完成题目后的动作和情绪
        actor: 'victor',
        action: 'showEmotion',
        emotion: 'proud',
        duration: 2000
      },
      {
        // Bailey看到后的反应
        actor: 'bailey',
        action: 'showEmotion',
        emotion: 'angry',
        duration: 2000
      },
      {
        // 叙述性对话
        actor: 'narrator',
        dialogue: "It's math class. Victor just solved a difficult problem. Bailey didn't, and looks upset.",
        autoAdvance: true
      },
      {
        actor: 'narrator',
        dialogue: "You, Stan, sit behind them and notice Bailey's face turn red.",
        autoAdvance: true
      }
    ]
  },

  // ========== 走廊对抗场景 (confrontation_scene) ==========
  confrontation_scene: {
    sceneId: 'confrontation_scene',
    location: 'hallway',
    time: 'after_class',
    triggers: {
      storyProgress: 'confrontation_scene',
      location: 'hallway'
    },
    interactions: [
      {
        // 初始位置设置：Victor在储物柜附近
        actor: 'victor',
        action: 'moveTo',
        target: { x: 300, y: 250 },
        duration: 0, // 立即设置位置
        immediate: true
      },
      {
        // Bailey移动到Victor面前
        actor: 'bailey',
        action: 'moveTo',
        target: { x: 320, y: 250 },
        duration: 1500,
        waitForCompletion: true
      },
      {
        // Bailey挡住Victor
        actor: 'bailey',
        action: 'faceDirection',
        direction: 'left', // 面向Victor
        duration: 500
      },
      {
        // Bailey的愤怒对话
        actor: 'bailey',
        dialogue: "You think you're better than me!",
        emotion: 'angry',
        duration: 2000,
        waitForCompletion: true
      },
      {
        // Victor的紧张反应
        actor: 'victor',
        dialogue: "I... I didn't mean to...",
        emotion: 'nervous',
        duration: 2000
      },
      {
        // Bailey继续愤怒
        actor: 'bailey',
        dialogue: "Stop making excuses! You always show off in class!",
        emotion: 'angry',
        duration: 2000
      },
      {
        // Bailey推Victor/打掉笔记本的动作
        actor: 'bailey',
        action: 'push',
        target: 'victor',
        duration: 800,
        waitForCompletion: true
      },
      {
        // 笔记本掉落的视觉效果（由Victor执行）
        actor: 'victor',
        action: 'dropItem',
        item: 'notebook',
        position: { x: 310, y: 270 },
        duration: 500
      },
      {
        // 叙述：笔记本掉地
        actor: 'narrator',
        dialogue: "Bailey knocks Victor's notebook to the ground.",
        autoAdvance: true
      },
      {
        // Victor的害怕反应
        actor: 'victor',
        action: 'showEmotion',
        emotion: 'scared',
        duration: 1500
      },
      {
        // Victor的沉默
        actor: 'victor',
        dialogue: "...",
        emotion: 'sad',
        duration: 1500
      },
      {
        // 最终提示Stan做选择
        actor: 'narrator',
        dialogue: "You're standing nearby. What do you do?",
        autoAdvance: false, // 等待玩家选择
        triggerChoice: true
      }
    ]
  },

  // ========== PATH A: 假装没看见的即时结果 ==========
  path_a_immediate_outcome: {
    sceneId: 'path_a_immediate_outcome',
    location: 'hallway',
    time: 'after_class',
    triggers: {
      storyProgress: 'path_a_immediate_outcome'
    },
    interactions: [
      {
        // Stan走开（玩家角色移动）
        actor: 'stan',
        action: 'moveTo',
        target: { x: 700, y: 550 }, // 远离场景
        duration: 2000,
        waitForCompletion: true
      },
      {
        // Victor独自捡笔记本
        actor: 'victor',
        action: 'pickUpItem',
        item: 'notebook',
        position: { x: 310, y: 270 },
        duration: 1500,
        waitForCompletion: true
      },
      {
        actor: 'victor',
        action: 'showEmotion',
        emotion: 'sad',
        duration: 2000
      },
      {
        // Bailey走开并笑
        actor: 'bailey',
        action: 'moveTo',
        target: { x: 100, y: 200 },
        duration: 1500
      },
      {
        actor: 'bailey',
        action: 'showEmotion',
        emotion: 'laughing',
        duration: 1500
      },
      {
        actor: 'narrator',
        dialogue: "You walk away. Victor looks hurt and picks up his notebook alone. Bailey walks off, laughing.",
        autoAdvance: true
      }
    ]
  },

  // ========== PATH C: 告诉Bailey停止的即时结果 ==========
  path_c_immediate_outcome: {
    sceneId: 'path_c_immediate_outcome',
    location: 'hallway',
    time: 'after_class',
    triggers: {
      storyProgress: 'path_c_immediate_outcome'
    },
    interactions: [
      {
        // Stan走向Bailey和Victor
        actor: 'stan',
        action: 'moveTo',
        target: { x: 340, y: 280 },
        duration: 1500,
        waitForCompletion: true
      },
      {
        // Stan说"Stop"
        actor: 'stan',
        dialogue: "Bailey, stop! This isn't right.",
        emotion: 'determined',
        duration: 2000
      },
      {
        // Bailey转向Stan，愤怒
        actor: 'bailey',
        action: 'faceDirection',
        direction: 'down', // 面向Stan
        duration: 500
      },
      {
        actor: 'bailey',
        dialogue: "What did you say?!",
        emotion: 'angry',
        duration: 2000
      },
      {
        // Bailey威胁Stan
        actor: 'bailey',
        action: 'moveTo',
        target: { x: 340, y: 300 },
        duration: 800,
        waitForCompletion: true
      },
      {
        actor: 'bailey',
        dialogue: "Stay out of this, or you'll regret it!",
        emotion: 'threatening',
        duration: 2500
      },
      {
        actor: 'narrator',
        dialogue: "Bailey turns her anger toward you. Victor looks even more scared now.",
        autoAdvance: true
      }
    ]
  }
}

/**
 * 获取指定场景的互动脚本
 */
export function getInteractionScript(sceneId) {
  return characterInteractions[sceneId] || null
}

/**
 * 检查是否有互动脚本需要执行
 */
export function hasInteractionScript(sceneId) {
  return !!characterInteractions[sceneId]
}




