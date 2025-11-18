/**
 * Agent Behavior System - 斯坦福小镇风格的行为规划系统
 * 基于目标、记忆和当前状态决定下一步行动
 */

import { AgentMemory } from './AgentMemory.js'

export class AgentBehavior {
  constructor(agentId, agentData, scene) {
    this.agentId = agentId
    this.data = agentData
    this.scene = scene
    
    // 记忆系统
    this.memory = new AgentMemory(20)
    
    // 当前状态
    this.currentGoal = agentData.goals ? agentData.goals[0] : null
    this.currentEmotion = agentData.currentEmotion || 'neutral'
    this.currentLocation = null
    this.currentAction = null
    
    // 行为状态
    this.isMoving = false
    this.targetLocation = null
    this.interactionCooldown = 0
    this.lastActionTime = Date.now()
    
    // 日程安排
    this.schedule = agentData.schedule || {}
    
    // 反应模式
    this.reactions = agentData.reactions || {}
  }

  /**
   * 根据当前时间和状态决定行为
   * @param {string} currentTime - 当前时间 ('morning', 'after_class', 'lunch')
   * @returns {Object} 行为对象 {action, target, description}
   */
  decideAction(currentTime) {
    // 减少交互冷却
    if (this.interactionCooldown > 0) {
      this.interactionCooldown -= this.scene.game.loop.delta
    }

    // 获取当前时间段的日程
    const schedule = this.schedule[currentTime]
    if (!schedule) {
      return this.getDefaultAction()
    }

    // 根据日程决定行为
    const action = {
      type: schedule.action,
      location: schedule.location,
      target: null,
      description: this.getActionDescription(schedule.action),
      priority: this.calculatePriority(schedule)
    }

    // 基于记忆调整行为
    this.adjustActionByMemory(action)

    return action
  }

  /**
   * 获取动作描述
   */
  getActionDescription(actionType) {
    const descriptions = {
      'solving_math_problem': 'working on math problems',
      'struggling_with_math': 'struggling with the problem',
      'going_to_locker': 'heading to locker',
      'confronting_victor': 'feeling frustrated',
      'sitting_alone': 'sitting quietly',
      'sitting_alone_angry': 'sitting alone',
      'walking_in_hallway': 'walking to next class'
    }
    return descriptions[actionType] || 'standing around'
  }

  /**
   * 计算行为优先级
   */
  calculatePriority(schedule) {
    // 如果有重要记忆影响当前目标，提高优先级
    const importantMemories = this.memory.getImportantMemories()
    const relevantMemory = importantMemories.find(m => 
      m.description.toLowerCase().includes(this.agentId.toLowerCase())
    )
    
    if (relevantMemory) {
      return 0.9
    }
    return 0.5
  }

  /**
   * 基于记忆调整行为
   */
  adjustActionByMemory(action) {
    // 检查是否有与当前行为相关的记忆
    const relevantMemories = this.memory.getMemoriesByType('interaction')
    
    // 如果有负面交互记忆，可能改变行为
    const negativeMemory = relevantMemories.find(m => 
      m.description.includes('bully') || m.description.includes('confront')
    )
    
    if (negativeMemory && this.agentId === 'victor') {
      // Victor 可能会避开某些地点
      if (action.location === negativeMemory.location) {
        action.priority = 0.3 // 降低优先级
      }
    }
    
    if (negativeMemory && this.agentId === 'bailey') {
      // Bailey 可能会更激进
      if (action.type === 'confronting_victor') {
        action.priority = 0.9 // 提高优先级
      }
    }
  }

  /**
   * 获取默认行为
   */
  getDefaultAction() {
    return {
      type: 'idle',
      location: this.currentLocation || 'classroom',
      description: 'standing around',
      priority: 0.3
    }
  }

  /**
   * 执行自主移动
   * @param {Phaser.Physics.Arcade.Sprite} sprite - NPC精灵对象（必须有物理体）
   * @param {Object} action - 行为对象
   * @returns {boolean} 是否到达目标
   */
  executeMovement(sprite, action) {
    // 如果没有物理体，无法移动
    if (!sprite.body) {
      return true
    }

    if (!action.target) {
      // 如果action没有目标，不需要移动
      return true
    }

    const target = action.target
    const dx = target.x - sprite.x
    const dy = target.y - sprite.y
    const distance = Math.sqrt(dx * dx + dy * dy)

    if (distance < 15) {
      // 到达目标，停止移动
      sprite.setVelocity(0, 0)
      this.isMoving = false
      this.targetLocation = null
      return true
    }

    // 移动速度根据角色和情绪调整（像素/秒）
    const baseSpeed = 50 // 基础速度
    const speed = baseSpeed * this.getMovementSpeed()
    
    // 计算方向向量并归一化
    const moveX = (dx / distance) * speed
    const moveY = (dy / distance) * speed

    sprite.setVelocity(moveX, moveY)
    this.isMoving = true

    return false
  }

  /**
   * 根据行为类型获取目标位置
   * 注意：这个方法已经被AgentManager的getTargetLocationForAction替代
   * 保留仅用于向后兼容
   */
  getTargetLocationForAction(action) {
    // 这些位置应该在场景中定义，但更好的做法是在AgentManager中处理
    return null // AgentManager会提供正确的位置
  }

  /**
   * 获取移动速度
   */
  getMovementSpeed() {
    const baseSpeed = 1.0
    
    // 根据情绪调整速度
    const emotionSpeedMultiplier = {
      'angry': 1.3,
      'nervous': 0.8,
      'sad': 0.7,
      'happy': 1.1,
      'neutral': 1.0
    }

    return baseSpeed * (emotionSpeedMultiplier[this.currentEmotion] || 1.0)
  }

  /**
   * 对玩家交互的反应
   * @param {string} context - 交互上下文
   * @param {Object} playerState - 玩家状态
   * @returns {string} 反应文本
   */
  reactToPlayer(context, playerState = {}) {
    // 添加交互记忆
    this.memory.addMemory({
      type: 'interaction',
      description: `Player interacted: ${context}`,
      importance: 0.7,
      participants: ['player', this.agentId],
      location: this.currentLocation || 'unknown',
      emotion: this.currentEmotion
    })

    // 根据上下文返回反应
    if (this.reactions[context]) {
      return this.reactions[context]
    }

    // 基于记忆生成反应
    return this.generateReactionFromMemory(context)
  }

  /**
   * 基于记忆生成反应
   */
  generateReactionFromMemory(context) {
    const recentMemories = this.memory.getRecentMemories(3)
    
    if (recentMemories.length === 0) {
      return this.getDefaultReaction(context)
    }

    // 检查是否有相关的负面记忆
    const negativeMemory = recentMemories.find(m => 
      m.description.includes('bully') || 
      m.description.includes('confront') ||
      m.emotion === 'angry' || 
      m.emotion === 'nervous'
    )

    if (negativeMemory && this.agentId === 'victor') {
      return "I don't want to talk about it right now..."
    }

    if (negativeMemory && this.agentId === 'bailey') {
      return "Leave me alone!"
    }

    return this.getDefaultReaction(context)
  }

  /**
   * 获取默认反应
   */
  getDefaultReaction(context) {
    const defaults = {
      'player_approaches': `Hi there...`,
      'after_bullying': `I... I need a moment.`,
      'player_helps': `Thank you...`
    }
    return defaults[context] || 'Hello...'
  }

  /**
   * 更新情绪状态
   */
  updateEmotion(newEmotion, reason = '') {
    const oldEmotion = this.currentEmotion
    this.currentEmotion = newEmotion

    // 记录情绪变化
    this.memory.addMemory({
      type: 'emotion_change',
      description: `Emotion changed from ${oldEmotion} to ${newEmotion}. ${reason}`,
      importance: 0.6,
      participants: [this.agentId],
      location: this.currentLocation || 'unknown',
      emotion: newEmotion
    })
  }

  /**
   * 更新当前位置
   */
  updateLocation(location) {
    this.currentLocation = location
  }

  /**
   * 获取当前状态描述（用于AI生成对话）
   */
  getStateDescription() {
    return {
      agentId: this.agentId,
      name: this.data.name,
      personality: this.data.personality,
      emotion: this.currentEmotion,
      goal: this.currentGoal,
      location: this.currentLocation,
      action: this.currentAction,
      memorySummary: this.memory.getMemorySummary(),
      recentMemories: this.memory.getRecentMemories(3)
    }
  }

  /**
   * 检查是否可以交互
   */
  canInteract() {
    return this.interactionCooldown <= 0 && !this.isMoving
  }

  /**
   * 设置交互冷却
   */
  setInteractionCooldown(duration = 2000) {
    this.interactionCooldown = duration
  }
}
