// AI Agent System - 类似斯坦福小镇的 NPC 行为
import { npcBehaviors } from '../data/storyFlowchart'

export class AIAgent {
  constructor(npcId, gameEngine) {
    this.id = npcId
    this.data = npcBehaviors[npcId]
    this.gameEngine = gameEngine
    
    // 记忆系统
    this.memory = []
    this.currentGoal = this.data.goals[0]
    this.currentEmotion = this.data.currentEmotion
    
    // 行为状态
    this.isMoving = false
    this.targetLocation = null
    this.interactionCooldown = 0
  }
  
  // 添加记忆
  addMemory(event) {
    this.memory.push({
      timestamp: Date.now(),
      event: event,
      emotion: this.currentEmotion
    })
    
    // 只保留最近 10 条记忆
    if (this.memory.length > 10) {
      this.memory.shift()
    }
  }
  
  // 根据当前时间决定行为
  decideAction(currentTime) {
    const schedule = this.data.schedule[currentTime]
    if (!schedule) return null
    
    return {
      location: schedule.location,
      action: schedule.action
    }
  }
  
  // 对玩家的反应
  reactToPlayer(context) {
    const reactions = this.data.reactions
    
    if (context === 'player_approaches') {
      return reactions.player_approaches
    } else if (context === 'after_bullying') {
      return reactions.after_bullying
    } else if (context === 'player_helps') {
      return reactions.player_helps
    }
    
    return reactions.player_approaches || 'Hello...'
  }
  
  // 更新情绪状态
  updateEmotion(newEmotion) {
    this.currentEmotion = newEmotion
    this.addMemory(`Emotion changed to ${newEmotion}`)
  }
  
  // 自主移动到目标位置
  moveTowards(targetX, targetY, speed = 1) {
    const dx = targetX - this.x
    const dy = targetY - this.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    if (distance < 5) {
      this.isMoving = false
      return true // 到达目标
    }
    
    // 归一化方向并移动
    this.x += (dx / distance) * speed
    this.y += (dy / distance) * speed
    this.isMoving = true
    
    return false
  }
  
  // 获取当前状态描述（用于 AI 生成对话）
  getStateDescription() {
    return {
      name: this.data.name,
      personality: this.data.personality,
      emotion: this.currentEmotion,
      goal: this.currentGoal,
      recentMemories: this.memory.slice(-3)
    }
  }
}

// NPC 管理器
export class NPCManager {
  constructor(gameEngine) {
    this.gameEngine = gameEngine
    this.agents = new Map()
    this.currentTime = 'morning'
    this.timeElapsed = 0
  }
  
  // 初始化 NPC
  initializeNPC(npcId, x, y, color) {
    const agent = new AIAgent(npcId, this.gameEngine)
    agent.x = x
    agent.y = y
    agent.color = color
    
    this.agents.set(npcId, agent)
    return agent
  }
  
  // 更新所有 NPC
  update(deltaTime) {
    this.timeElapsed += deltaTime
    
    // 每 30 秒切换一次时间段
    if (this.timeElapsed > 30000) {
      this.advanceTime()
      this.timeElapsed = 0
    }
    
    // 更新每个 NPC
    for (let [id, agent] of this.agents) {
      const action = agent.decideAction(this.currentTime)
      
      if (action && action.location !== this.gameEngine.currentRoom) {
        // NPC 需要移动到其他房间（暂时隐藏）
        agent.visible = false
      } else {
        agent.visible = true
        
        // 执行当前动作
        this.executeAction(agent, action)
      }
    }
  }
  
  // 执行 NPC 动作
  executeAction(agent, action) {
    if (!action) return
    
    // 根据动作类型执行不同行为
    switch (action.action) {
      case 'solving_math_problem':
        // 待在原地
        break
        
      case 'going_to_locker':
        // 移动到储物柜
        if (!agent.targetLocation) {
          agent.targetLocation = { x: 300, y: 250 }
        }
        agent.moveTowards(agent.targetLocation.x, agent.targetLocation.y, 0.5)
        break
        
      case 'sitting_alone':
        // 移动到角落
        if (!agent.targetLocation) {
          agent.targetLocation = { x: 150, y: 400 }
        }
        agent.moveTowards(agent.targetLocation.x, agent.targetLocation.y, 0.5)
        break
        
      case 'confronting_victor':
        // Bailey 移动到 Victor 附近
        const victor = this.agents.get('victor')
        if (victor) {
          agent.moveTowards(victor.x - 40, victor.y, 0.8)
        }
        break
    }
  }
  
  // 推进时间
  advanceTime() {
    const timeSequence = ['morning', 'after_class', 'lunch']
    const currentIndex = timeSequence.indexOf(this.currentTime)
    
    if (currentIndex < timeSequence.length - 1) {
      this.currentTime = timeSequence[currentIndex + 1]
      console.log(`⏰ Time advanced to: ${this.currentTime}`)
      
      // 通知所有 NPC 时间变化
      for (let agent of this.agents.values()) {
        agent.addMemory(`Time changed to ${this.currentTime}`)
      }
    }
  }
  
  // 获取 NPC 对玩家的反应
  getNPCReaction(npcId, context) {
    const agent = this.agents.get(npcId)
    if (!agent) return null
    
    return agent.reactToPlayer(context)
  }
  
  // 获取可见的 NPC
  getVisibleNPCs() {
    return Array.from(this.agents.values()).filter(agent => agent.visible !== false)
  }
}

