/**
 * Agent Memory System - 斯坦福小镇风格的记忆系统
 * 每个NPC都有自己的记忆库，记录重要事件和交互
 */

export class AgentMemory {
  constructor(maxMemories = 20) {
    this.memories = []
    this.maxMemories = maxMemories
    this.importanceThreshold = 0.7 // 重要性阈值
  }

  /**
   * 添加新记忆
   * @param {Object} event - 事件对象
   * @param {string} event.type - 事件类型 (interaction, observation, emotion_change, etc.)
   * @param {string} event.description - 事件描述
   * @param {number} event.importance - 重要性 (0-1)
   * @param {Object} event.participants - 参与者
   * @param {string} event.location - 发生地点
   */
  addMemory(event) {
    const memory = {
      timestamp: Date.now(),
      type: event.type || 'general',
      description: event.description || '',
      importance: event.importance || 0.5,
      participants: event.participants || [],
      location: event.location || 'unknown',
      emotion: event.emotion || null
    }

    // 插入到适当位置（按时间排序）
    this.memories.push(memory)
    
    // 只保留最重要的记忆
    this.memories.sort((a, b) => b.importance - a.importance)
    if (this.memories.length > this.maxMemories) {
      this.memories = this.memories.slice(0, this.maxMemories)
    }

    // 按时间重新排序
    this.memories.sort((a, b) => b.timestamp - a.timestamp)
  }

  /**
   * 获取最近的记忆
   * @param {number} count - 获取数量
   * @returns {Array}
   */
  getRecentMemories(count = 5) {
    return this.memories.slice(0, count)
  }

  /**
   * 获取特定类型的记忆
   * @param {string} type - 记忆类型
   * @returns {Array}
   */
  getMemoriesByType(type) {
    return this.memories.filter(m => m.type === type)
  }

  /**
   * 获取与特定角色相关的记忆
   * @param {string} characterName - 角色名称
   * @returns {Array}
   */
  getMemoriesWithCharacter(characterName) {
    return this.memories.filter(m => 
      m.participants.some(p => p.toLowerCase() === characterName.toLowerCase())
    )
  }

  /**
   * 获取重要记忆（重要性超过阈值）
   * @returns {Array}
   */
  getImportantMemories() {
    return this.memories.filter(m => m.importance >= this.importanceThreshold)
  }

  /**
   * 生成记忆摘要（用于AI生成对话）
   * @returns {string}
   */
  getMemorySummary() {
    const important = this.getImportantMemories().slice(0, 3)
    if (important.length === 0) return 'No significant memories'
    
    return important.map(m => {
      const timeAgo = this.getTimeAgo(m.timestamp)
      return `${timeAgo}: ${m.description}`
    }).join('; ')
  }

  /**
   * 获取时间差描述
   * @param {number} timestamp - 时间戳
   * @returns {string}
   */
  getTimeAgo(timestamp) {
    const seconds = Math.floor((Date.now() - timestamp) / 1000)
    if (seconds < 60) return 'just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`
    return `${Math.floor(seconds / 86400)} days ago`
  }

  /**
   * 清除旧记忆（超过一定时间的低重要性记忆）
   * @param {number} maxAge - 最大年龄（毫秒）
   */
  forgetOldMemories(maxAge = 3600000) { // 默认1小时
    const now = Date.now()
    this.memories = this.memories.filter(m => {
      const age = now - m.timestamp
      return age < maxAge || m.importance >= this.importanceThreshold
    })
  }
}



