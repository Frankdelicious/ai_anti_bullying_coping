/**
 * Story Manager - 故事管理器
 * 根据流程图管理完整的故事流程
 */

import { stanStoryFlowchart, getNextScene, getSceneAfterChoice, isEndingScene } from '../data/stanStoryFlowchart.js'

export class StoryManager {
  constructor(scene) {
    this.scene = scene
    this.currentStoryId = 'scenario_intro'
    this.storyHistory = []
    this.decisions = []
    
    // 游戏状态
    this.gameState = window.gameState || {
      empathyScore: 100,
      mentalHealthScore: 100,
      currentTime: 'morning',
      storyProgress: [],
      playerName: 'Stan'
    }
  }

  /**
   * 开始故事
   */
  startStory() {
    this.currentStoryId = 'scenario_intro'
    this.storyHistory = [this.currentStoryId]
    return this.getCurrentStory()
  }

  /**
   * 获取当前故事场景
   */
  getCurrentStory() {
    return stanStoryFlowchart[this.currentStoryId] || null
  }

  /**
   * 推进到下一个场景
   */
  advanceToNext(sceneId = null) {
    if (sceneId) {
      this.currentStoryId = sceneId
    } else {
      const currentScene = this.getCurrentStory()
      if (currentScene && currentScene.next) {
        this.currentStoryId = currentScene.next
      } else {
        console.warn('No next scene available')
        return null
      }
    }

    this.storyHistory.push(this.currentStoryId)
    
    // 更新全局游戏状态
    if (window.gameState) {
      window.gameState.storyProgress = [...this.storyHistory]
    }
    
    // 触发故事进度变化事件（供InteractionScriptManager监听）
    if (this.scene && this.scene.events) {
      this.scene.events.emit('story-progress-changed', this.currentStoryId)
    }
    
    return this.getCurrentStory()
  }

  /**
   * 处理玩家选择
   */
  makeChoice(choiceId) {
    const currentStory = this.getCurrentStory()
    if (!currentStory || currentStory.type !== 'decision') {
      console.warn('Current scene is not a decision scene')
      return null
    }

    // 查找选择的选项
    const option = currentStory.options?.find(opt => opt.id === choiceId)
    if (!option) {
      console.warn('Choice option not found:', choiceId)
      return null
    }

    // 更新分数
    this.gameState.empathyScore = Math.max(0, Math.min(100, 
      this.gameState.empathyScore + (option.empathyChange || 0)
    ))
    this.gameState.mentalHealthScore = Math.max(0, Math.min(100, 
      this.gameState.mentalHealthScore + (option.mentalHealthChange || 0)
    ))

    // 记录决策
    this.decisions.push({
      sceneId: this.currentStoryId,
      choiceId: choiceId,
      choiceText: option.text,
      empathyChange: option.empathyChange || 0,
      mentalHealthChange: option.mentalHealthChange || 0
    })

    // 更新全局游戏状态
    window.gameState = this.gameState

    // 推进到下一个场景
    const nextScene = getSceneAfterChoice(choiceId)
    if (nextScene) {
      this.currentStoryId = nextScene.id
      this.storyHistory.push(this.currentStoryId)
      
      // 更新全局游戏状态
      if (window.gameState) {
        window.gameState.storyProgress = [...this.storyHistory]
      }
      
      // 触发故事进度变化事件
      if (this.scene && this.scene.events) {
        this.scene.events.emit('story-progress-changed', this.currentStoryId)
      }
      
      return nextScene
    }

    // 如果找不到，尝试使用option.next
    if (option.next) {
      this.currentStoryId = option.next
      this.storyHistory.push(this.currentStoryId)
      
      // 更新全局游戏状态
      if (window.gameState) {
        window.gameState.storyProgress = [...this.storyHistory]
      }
      
      // 触发故事进度变化事件
      if (this.scene && this.scene.events) {
        this.scene.events.emit('story-progress-changed', this.currentStoryId)
      }
      
      return stanStoryFlowchart[this.currentStoryId]
    }

    return null
  }

  /**
   * 处理AI文本输入（需要AI分析的场景）
   */
  async handleAITextInput(textInput) {
    const currentStory = this.getCurrentStory()
    if (!currentStory || !currentStory.isAIEnabled) {
      return null
    }

    // 这里应该调用OpenAI API分析文本
    // 暂时返回默认选项
    try {
      // 动态分析并选择合适的选项
      const selectedOption = await this.analyzeTextInput(textInput, currentStory)
      if (selectedOption) {
        return this.makeChoice(selectedOption.id)
      }
    } catch (error) {
      console.error('AI analysis failed:', error)
    }

    return null
  }

  /**
   * 分析文本输入（需要集成OpenAI）
   */
  async analyzeTextInput(textInput, storyScene) {
    // TODO: 集成OpenAI API
    // 目前返回第一个选项作为占位
    if (storyScene.options && storyScene.options.length > 0) {
      return storyScene.options[0]
    }
    return null
  }

  /**
   * 检查是否到达结局
   */
  isAtEnding() {
    return isEndingScene(this.currentStoryId)
  }

  /**
   * 获取当前结局信息
   */
  getEndingInfo() {
    if (!this.isAtEnding()) {
      return null
    }

    const ending = this.getCurrentStory()
    return {
      title: ending.title,
      text: ending.text,
      endingType: ending.endingType,
      empathyScore: this.gameState.empathyScore,
      mentalHealthScore: this.gameState.mentalHealthScore,
      decisions: this.decisions
    }
  }

  /**
   * 重置故事
   */
  reset() {
    this.currentStoryId = 'scenario_intro'
    this.storyHistory = [this.currentStoryId]
    this.decisions = []
    this.gameState = {
      empathyScore: 100,
      mentalHealthScore: 100,
      currentTime: 'morning',
      storyProgress: [],
      playerName: 'Stan'
    }
    window.gameState = this.gameState
  }

  /**
   * 获取故事历史
   */
  getStoryHistory() {
    return this.storyHistory.map(id => stanStoryFlowchart[id]).filter(Boolean)
  }

  /**
   * 获取决策历史
   */
  getDecisionHistory() {
    return this.decisions
  }
}
