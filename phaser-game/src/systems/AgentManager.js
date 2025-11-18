/**
 * Agent Manager - 管理所有AI代理（类似斯坦福小镇的NPC管理系统）
 */

import { AgentBehavior } from './AgentBehavior.js'
import { npcBehaviors } from '../data/npcBehaviors.js'

export class AgentManager {
  constructor(scene) {
    this.scene = scene
    this.agents = new Map() // agentId -> AgentBehavior
    this.currentTime = 'morning'
    this.timeElapsed = 0
    this.timeAdvanceInterval = 30000 // 30秒推进一次时间
  }

  /**
   * 初始化NPC代理
   * @param {string} agentId - 代理ID ('victor', 'bailey')
   * @param {Phaser.GameObjects.Sprite} sprite - NPC精灵对象
   * @param {Object} position - 初始位置 {x, y}
   */
  initializeAgent(agentId, sprite, position) {
    const agentData = npcBehaviors[agentId]
    if (!agentData) {
      console.warn(`Agent data not found for: ${agentId}`)
      return null
    }

    // 创建行为系统
    const behavior = new AgentBehavior(agentId, agentData, this.scene)
    behavior.updateLocation(this.currentTime === 'morning' ? 'classroom' : 'hallway')
    
    // 存储到map
    this.agents.set(agentId, {
      behavior: behavior,
      sprite: sprite,
      position: position
    })

    // 添加初始记忆
    this.initializeAgentMemories(agentId, behavior)

    return behavior
  }

  /**
   * 初始化代理的记忆（基于角色背景）
   */
  initializeAgentMemories(agentId, behavior) {
    if (agentId === 'victor') {
      behavior.memory.addMemory({
        type: 'background',
        description: 'Victor has been struggling with Bailey\'s behavior for a while',
        importance: 0.8,
        participants: ['victor', 'bailey'],
        location: 'school',
        emotion: 'nervous'
      })
    }

    if (agentId === 'bailey') {
      behavior.memory.addMemory({
        type: 'background',
        description: 'Bailey\'s parents are getting divorced, feeling frustrated',
        importance: 0.8,
        participants: ['bailey'],
        location: 'home',
        emotion: 'angry'
      })
    }
  }

  /**
   * 更新所有代理
   * @param {number} delta - 时间差（毫秒）
   */
  update(delta) {
    this.timeElapsed += delta

    // 时间推进检查
    if (this.timeElapsed >= this.timeAdvanceInterval) {
      this.advanceTime()
      this.timeElapsed = 0
    }

    // 更新每个代理
    for (let [agentId, agentData] of this.agents) {
      this.updateAgent(agentId, agentData, delta)
    }
  }

  /**
   * 更新单个代理
   */
  updateAgent(agentId, agentData, delta) {
    const { behavior, sprite } = agentData

    // 确保sprite有物理体
    if (!sprite.body) {
      return
    }

    // 决定行为
    const action = behavior.decideAction(this.currentTime)
    behavior.currentAction = action

    // 执行移动（如果需要）
    if (action && action.type !== 'idle') {
      const targetLocation = this.getTargetLocationForAction(action, agentId)
      if (targetLocation) {
        action.target = targetLocation
        const arrived = behavior.executeMovement(sprite, action)
        
        // 如果到达目标，可以执行后续动作
        if (arrived && action.type === 'solving_math_problem') {
          // Victor完成解题动作
          behavior.memory.addMemory({
            type: 'achievement',
            description: 'Solved the math problem successfully',
            importance: 0.7,
            participants: [agentId],
            location: behavior.currentLocation,
            emotion: 'happy'
          })
        }
      } else {
        // 没有目标位置，停止移动
        if (sprite.body) {
          sprite.setVelocity(0, 0)
        }
        behavior.isMoving = false
      }
    } else {
      // 空闲状态，停止移动
      if (sprite.body) {
        sprite.setVelocity(0, 0)
      }
      behavior.isMoving = false
    }

    // 执行动作动画
    this.executeActionAnimation(sprite, action, behavior)

    // 定期遗忘旧记忆
    if (Math.random() < 0.001) { // 0.1% 概率
      behavior.memory.forgetOldMemories()
    }
  }

  /**
   * 获取行为的目标位置（从场景中获取）
   */
  getTargetLocationForAction(action, agentId) {
    // 这些位置应该从场景中获取或定义
    const locationMap = {
      'classroom': {
        'going_to_locker': null, // 不在教室
        'solving_math_problem': { x: 200, y: 300 }, // 课桌位置
        'struggling_with_math': { x: 250, y: 300 }, // 另一个课桌
        'sitting_alone': null
      },
      'hallway': {
        'going_to_locker': { x: 300, y: 250 }, // 储物柜位置
        'confronting_victor': null // 动态计算
      }
    }

    const sceneLocations = locationMap[action.location]
    if (!sceneLocations) return null

    // 特殊处理：confronting_victor需要找到victor的位置
    if (action.type === 'confronting_victor' && agentId === 'bailey') {
      const victorAgent = this.agents.get('victor')
      if (victorAgent && victorAgent.sprite) {
        return {
          x: victorAgent.sprite.x - 40,
          y: victorAgent.sprite.y
        }
      }
    }

    return sceneLocations[action.type] || null
  }

  /**
   * 执行动作动画（根据行为类型）
   */
  executeActionAnimation(sprite, action, behavior) {
    if (!action) return

    // 根据行为类型设置不同的动画
    switch (action.type) {
      case 'solving_math_problem':
        // 可以添加思考动画
        if (Math.random() < 0.01) {
          this.showThoughtBubble(sprite, '💭', 'working...')
        }
        break

      case 'struggling_with_math':
        if (Math.random() < 0.01) {
          this.showThoughtBubble(sprite, '😤', 'this is hard...')
        }
        break

      case 'confronting_victor':
        if (Math.random() < 0.02) {
          this.showThoughtBubble(sprite, '😠', action.description)
        }
        break

      case 'sitting_alone':
        if (behavior.currentEmotion === 'nervous' && Math.random() < 0.01) {
          this.showThoughtBubble(sprite, '😰', 'I feel alone...')
        }
        break
    }
  }

  /**
   * 显示思考气泡（类似斯坦福小镇的对话系统）
   */
  showThoughtBubble(sprite, emoji, text) {
    // 避免重复显示
    if (sprite.activeThoughtBubble) return

    const bubble = this.scene.add.container(sprite.x, sprite.y - 40)
    
    // 背景
    const bg = this.scene.add.rectangle(0, 0, 80, 30, 0xffffff, 0.9)
    bg.setStrokeStyle(2, 0x333333)
    bubble.add(bg)

    // 文本
    const label = this.scene.add.text(0, 0, `${emoji} ${text}`, {
      font: '10px Arial',
      fill: '#333333',
      wordWrap: { width: 70 }
    })
    label.setOrigin(0.5)
    bubble.add(label)

    sprite.activeThoughtBubble = bubble

    // 3秒后消失
    this.scene.time.delayedCall(3000, () => {
      this.scene.tweens.add({
        targets: bubble,
        alpha: 0,
        y: bubble.y - 20,
        duration: 500,
        onComplete: () => {
          bubble.destroy()
          sprite.activeThoughtBubble = null
        }
      })
    })
  }

  /**
   * 推进时间
   */
  advanceTime() {
    const timeSequence = ['morning', 'after_class', 'lunch']
    const currentIndex = timeSequence.indexOf(this.currentTime)

    if (currentIndex < timeSequence.length - 1) {
      const oldTime = this.currentTime
      this.currentTime = timeSequence[currentIndex + 1]

      console.log(`⏰ Time advanced: ${oldTime} → ${this.currentTime}`)

      // 通知所有代理时间变化
      for (let [agentId, agentData] of this.agents) {
        const behavior = agentData.behavior
        behavior.updateLocation(this.getLocationForTime(this.currentTime))
        
        behavior.memory.addMemory({
          type: 'time_change',
          description: `Time changed to ${this.currentTime}`,
          importance: 0.5,
          participants: [agentId],
          location: behavior.currentLocation,
          emotion: behavior.currentEmotion
        })
      }

      // 触发场景事件
      this.triggerTimeBasedEvents()
    }
  }

  /**
   * 根据时间获取位置
   */
  getLocationForTime(time) {
    const locationMap = {
      'morning': 'classroom',
      'after_class': 'hallway',
      'lunch': 'cafeteria'
    }
    return locationMap[time] || 'classroom'
  }

  /**
   * 触发基于时间的事件
   */
  triggerTimeBasedEvents() {
    if (this.currentTime === 'after_class') {
      // 触发对抗事件
      const bailey = this.agents.get('bailey')
      const victor = this.agents.get('victor')

      if (bailey && victor) {
        // Bailey 的记忆：准备对抗
        bailey.behavior.memory.addMemory({
          type: 'emotion_change',
          description: 'Bailey feels angry after failing the math problem',
          importance: 0.9,
          participants: ['bailey', 'victor'],
          location: 'hallway',
          emotion: 'angry'
        })

        // Victor 的记忆：担心
        victor.behavior.memory.addMemory({
          type: 'observation',
          description: 'Victor notices Bailey approaching and feels nervous',
          importance: 0.8,
          participants: ['victor', 'bailey'],
          location: 'hallway',
          emotion: 'nervous'
        })

        bailey.behavior.updateEmotion('angry', 'Frustrated with math class')
        victor.behavior.updateEmotion('nervous', 'Noticing Bailey\'s anger')
      }
    }
  }

  /**
   * 获取代理的反应
   */
  getAgentReaction(agentId, context, playerState = {}) {
    const agentData = this.agents.get(agentId)
    if (!agentData) return null

    return agentData.behavior.reactToPlayer(context, playerState)
  }

  /**
   * 触发代理之间的交互
   */
  triggerAgentInteraction(agentId1, agentId2, event) {
    const agent1 = this.agents.get(agentId1)
    const agent2 = this.agents.get(agentId2)

    if (!agent1 || !agent2) return

    // 两个代理都记录这次交互
    agent1.behavior.memory.addMemory({
      type: 'interaction',
      description: event.description,
      importance: event.importance || 0.7,
      participants: [agentId1, agentId2],
      location: agent1.behavior.currentLocation,
      emotion: agent1.behavior.currentEmotion
    })

    agent2.behavior.memory.addMemory({
      type: 'interaction',
      description: event.description,
      importance: event.importance || 0.7,
      participants: [agentId1, agentId2],
      location: agent2.behavior.currentLocation,
      emotion: agent2.behavior.currentEmotion
    })
  }

  /**
   * 获取当前时间
   */
  getCurrentTime() {
    return this.currentTime
  }

  /**
   * 设置时间（用于测试或手动控制）
   */
  setTime(time) {
    this.currentTime = time
    this.timeElapsed = 0
  }

  /**
   * 获取所有代理的状态（用于调试或AI生成）
   */
  getAllAgentStates() {
    const states = {}
    for (let [agentId, agentData] of this.agents) {
      states[agentId] = agentData.behavior.getStateDescription()
    }
    return states
  }

  /**
   * 清理所有代理
   */
  destroy() {
    for (let [agentId, agentData] of this.agents) {
      if (agentData.sprite && agentData.sprite.activeThoughtBubble) {
        agentData.sprite.activeThoughtBubble.destroy()
      }
    }
    this.agents.clear()
  }
}
