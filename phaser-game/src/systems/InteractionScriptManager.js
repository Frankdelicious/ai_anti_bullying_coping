/**
 * Interaction Script Manager - 互动脚本管理器
 * 管理角色之间的自动互动、动作和对话序列
 */

import { getInteractionScript, hasInteractionScript } from '../data/characterInteractions.js'

export class InteractionScriptManager {
  constructor(scene) {
    this.scene = scene
    this.currentScript = null
    this.currentInteractionIndex = 0
    this.isExecuting = false
    this.characterMap = {} // 存储角色引用 { 'victor': npcObject, 'bailey': npcObject, 'stan': playerObject }
    
    // 等待队列：用于处理需要等待完成的动作
    this.pendingActions = []
  }

  /**
   * 注册角色到管理器
   */
  registerCharacter(characterId, characterObject) {
    this.characterMap[characterId.toLowerCase()] = characterObject
    console.log(`Character registered: ${characterId}`, characterObject)
  }

  /**
   * 根据场景ID加载并执行互动脚本
   */
  async executeScript(sceneId) {
    if (!hasInteractionScript(sceneId)) {
      console.log(`No interaction script for scene: ${sceneId}`)
      return false
    }

    const script = getInteractionScript(sceneId)
    if (!script) {
      console.warn(`Failed to load interaction script for: ${sceneId}`)
      return false
    }

    console.log(`Executing interaction script: ${sceneId}`, script)

    // 重置状态
    this.currentScript = script
    this.currentInteractionIndex = 0
    this.isExecuting = true

    // 开始执行互动序列
    await this.executeNextInteraction()

    return true
  }

  /**
   * 执行下一个互动项
   */
  async executeNextInteraction() {
    if (!this.currentScript || !this.isExecuting) {
      return
    }

    // 如果所有互动已完成
    if (this.currentInteractionIndex >= this.currentScript.interactions.length) {
      console.log('All interactions completed')
      this.isExecuting = false
      this.onScriptComplete()
      return
    }

    const interaction = this.currentScript.interactions[this.currentInteractionIndex]
    console.log(`Executing interaction ${this.currentInteractionIndex + 1}/${this.currentScript.interactions.length}:`, interaction)

    // 执行当前互动
    await this.executeInteraction(interaction)

    // 移动到下一个互动
    this.currentInteractionIndex++

    // 如果是自动推进，继续下一个；否则等待
    if (interaction.autoAdvance !== false) {
      // 延迟后继续下一个互动（给玩家时间看到效果）
      this.scene.time.delayedCall(interaction.duration || 500, () => {
        this.executeNextInteraction()
      })
    } else {
      // 等待玩家操作或外部触发
      console.log('Waiting for player action or external trigger...')
    }
  }

  /**
   * 执行单个互动项
   */
  async executeInteraction(interaction) {
    const actor = interaction.actor.toLowerCase()
    const actorObject = this.characterMap[actor]

    if (!actorObject) {
      console.warn(`Actor not found: ${actor}`, this.characterMap)
      return
    }

    // 根据动作类型执行
    switch (interaction.action) {
      case 'moveTo':
        await this.executeMoveTo(actorObject, interaction)
        break

      case 'showEmotion':
        await this.executeShowEmotion(actorObject, interaction)
        break

      case 'faceDirection':
        await this.executeFaceDirection(actorObject, interaction)
        break

      case 'push':
        await this.executePush(actorObject, interaction)
        break

      case 'dropItem':
        await this.executeDropItem(actorObject, interaction)
        break

      case 'pickUpItem':
        await this.executePickUpItem(actorObject, interaction)
        break

      default:
        // 如果没有action，可能是纯对话
        if (interaction.dialogue) {
          await this.executeDialogue(actorObject, interaction)
        }
    }

    // 如果有对话，显示对话
    if (interaction.dialogue && interaction.action !== 'dialogue') {
      await this.executeDialogue(actorObject, interaction)
    }
  }

  /**
   * 执行移动到目标位置
   */
  async executeMoveTo(actor, interaction) {
    const target = interaction.target
    const duration = interaction.duration || 1000

    console.log(`Moving ${actor.characterId || actor.npcData?.name} to`, target)

    // 如果NPC支持moveTo方法，使用它
    if (actor.moveTo && typeof actor.moveTo === 'function') {
      return new Promise((resolve) => {
        actor.moveTo(target.x, target.y, duration, () => {
          if (interaction.waitForCompletion) {
            resolve()
          } else {
            resolve()
          }
        })
        // 如果不需要等待完成，立即resolve
        if (!interaction.waitForCompletion) {
          resolve()
        }
      })
    } else {
      // 简单实现：直接设置位置或使用tween
      if (interaction.immediate) {
        actor.setPosition(target.x, target.y)
        return Promise.resolve()
      } else {
        return new Promise((resolve) => {
          this.scene.tweens.add({
            targets: actor,
            x: target.x,
            y: target.y,
            duration: duration,
            ease: 'Power2',
            onComplete: () => {
              resolve()
            }
          })
        })
      }
    }
  }

  /**
   * 执行显示情绪
   */
  async executeShowEmotion(actor, interaction) {
    const emotion = interaction.emotion
    const duration = interaction.duration || 2000

    console.log(`Showing emotion ${emotion} for ${actor.characterId || actor.npcData?.name}`)

    // 如果NPC支持showEmotion方法
    if (actor.showEmotion && typeof actor.showEmotion === 'function') {
      actor.showEmotion(emotion, duration)
      return Promise.resolve()
    } else {
      // 简单实现：更新情绪文本
      if (actor.emotionText) {
        const emotionMap = {
          'proud': '😊',
          'angry': '😠',
          'nervous': '😰',
          'scared': '😨',
          'sad': '😢',
          'laughing': '😂',
          'threatening': '😡',
          'determined': '😤'
        }
        const emoji = emotionMap[emotion] || '😐'
        actor.emotionText.setText(emoji)
        actor.emotionText.setVisible(true)

        // 持续时间后恢复
        this.scene.time.delayedCall(duration, () => {
          if (actor.emotionText) {
            actor.emotionText.setVisible(false)
          }
        })
      }
      return Promise.resolve()
    }
  }

  /**
   * 执行面向方向
   */
  async executeFaceDirection(actor, interaction) {
    const direction = interaction.direction

    console.log(`Facing ${direction} for ${actor.characterId || actor.npcData?.name}`)

    // 如果NPC支持faceDirection方法
    if (actor.faceDirection && typeof actor.faceDirection === 'function') {
      actor.faceDirection(direction)
      return Promise.resolve()
    } else {
      // 简单实现：根据方向调整精灵（如果支持）
      // 这里可能需要根据实际的动画系统来实现
      return Promise.resolve()
    }
  }

  /**
   * 执行推的动作
   */
  async executePush(actor, interaction) {
    const targetId = interaction.target
    const target = this.characterMap[targetId.toLowerCase()]

    if (!target) {
      console.warn(`Push target not found: ${targetId}`)
      return Promise.resolve()
    }

    console.log(`${actor.characterId || actor.npcData?.name} pushing ${targetId}`)

    // 创建推的动画效果：目标NPC后退一步
    const pushDistance = 20
    const originalX = target.x
    const originalY = target.y

    // 根据actor的位置确定推的方向
    let pushX = originalX
    let pushY = originalY

    if (actor.x < target.x) {
      pushX = originalX + pushDistance // 向右推
    } else if (actor.x > target.x) {
      pushX = originalX - pushDistance // 向左推
    }

    if (actor.y < target.y) {
      pushY = originalY + pushDistance // 向下推
    } else if (actor.y > target.y) {
      pushY = originalY - pushDistance // 向上推
    }

    return new Promise((resolve) => {
      // 推的动作：快速移动然后回弹
      this.scene.tweens.add({
        targets: target,
        x: pushX,
        y: pushY,
        duration: 200,
        ease: 'Power2',
        onComplete: () => {
          // 回弹效果
          this.scene.tweens.add({
            targets: target,
            x: originalX,
            y: originalY,
            duration: 300,
            ease: 'Bounce.easeOut',
            onComplete: () => {
              resolve()
            }
          })
        }
      })
    })
  }

  /**
   * 执行掉落物品
   */
  async executeDropItem(actor, interaction) {
    const itemType = interaction.item
    const position = interaction.position

    console.log(`Dropping ${itemType} at`, position)

    // 创建掉落物品的视觉表现（简单实现：一个矩形或图标）
    const itemGraphics = this.scene.add.rectangle(
      position.x,
      position.y,
      24,
      32,
      0x8B4513, // 棕色笔记本
      0.9
    )
    itemGraphics.setDepth(50) // 在地面上
    itemGraphics.setStrokeStyle(2, 0x654321)

    // 掉落动画：从actor位置落下
    const startY = actor.y
    itemGraphics.setPosition(actor.x, startY)
    itemGraphics.setAlpha(0)

    return new Promise((resolve) => {
      // 淡入并下落
      this.scene.tweens.add({
        targets: itemGraphics,
        alpha: 1,
        y: position.y,
        duration: interaction.duration || 500,
        ease: 'Bounce.easeOut',
        onComplete: () => {
          // 存储物品引用以便后续拾取
          if (!this.scene.droppedItems) {
            this.scene.droppedItems = []
          }
          this.scene.droppedItems.push({
            type: itemType,
            graphics: itemGraphics,
            position: position
          })

          resolve()
        }
      })
    })
  }

  /**
   * 执行拾取物品
   */
  async executePickUpItem(actor, interaction) {
    const itemType = interaction.item
    const position = interaction.position

    console.log(`Picking up ${itemType}`)

    // 查找掉落的物品
    if (!this.scene.droppedItems || this.scene.droppedItems.length === 0) {
      console.warn(`No dropped items found for pickup`)
      return Promise.resolve()
    }

    const item = this.scene.droppedItems.find(i => i.type === itemType)
    if (!item) {
      console.warn(`Item not found: ${itemType}`)
      return Promise.resolve()
    }

    // 移动到物品位置
    const moveToItem = actor.x !== position.x || actor.y !== position.y

    return new Promise((resolve) => {
      const pickupSequence = () => {
        // 拾取动画：物品向actor移动并消失
        this.scene.tweens.add({
          targets: item.graphics,
          x: actor.x,
          y: actor.y - 20,
          alpha: 0,
          scale: 0.5,
          duration: interaction.duration || 500,
          ease: 'Power2',
          onComplete: () => {
            // 移除物品
            item.graphics.destroy()
            const index = this.scene.droppedItems.indexOf(item)
            if (index > -1) {
              this.scene.droppedItems.splice(index, 1)
            }
            resolve()
          }
        })
      }

      if (moveToItem) {
        // 先移动到物品位置
        this.scene.tweens.add({
          targets: actor,
          x: position.x,
          y: position.y,
          duration: 500,
          ease: 'Power2',
          onComplete: pickupSequence
        })
      } else {
        pickupSequence()
      }
    })
  }

  /**
   * 执行对话
   */
  async executeDialogue(actor, interaction) {
    const dialogue = interaction.dialogue
    const emotion = interaction.emotion

    console.log(`Dialogue from ${actor.characterId || actor.npcData?.name}:`, dialogue)

    // 获取UIScene显示对话
    const uiScene = this.scene.scene.get('UIScene')
    if (!uiScene) {
      console.warn('UIScene not available for dialogue')
      return Promise.resolve()
    }

    return new Promise((resolve) => {
      // 确定说话者名称
      let speakerName = 'Unknown'
      let characterId = null

      if (actor === 'narrator' || interaction.actor === 'narrator') {
        speakerName = 'Narrator'
      } else {
        speakerName = actor.npcData?.name || actor.characterId || 'Unknown'
        characterId = actor.characterId
      }

      // 显示对话
      uiScene.showDialogue(speakerName, dialogue, () => {
        resolve()
      }, characterId)

      // 如果有自动推进且指定了持续时间，自动关闭
      if (interaction.autoAdvance && interaction.duration) {
        this.scene.time.delayedCall(interaction.duration, () => {
          uiScene.hideDialogue()
          resolve()
        })
      }
    })
  }

  /**
   * 脚本完成回调
   */
  onScriptComplete() {
    console.log('Interaction script completed')
    // 可以在这里触发选择提示或其他后续操作
    if (this.currentScript && this.currentScript.interactions) {
      const lastInteraction = this.currentScript.interactions[this.currentScript.interactions.length - 1]
      if (lastInteraction.triggerChoice) {
        // 触发选择界面（由场景处理）
        this.scene.events.emit('interaction-script-complete', {
          sceneId: this.currentScript.sceneId
        })
      }
    }
  }

  /**
   * 停止当前脚本执行
   */
  stopScript() {
    this.isExecuting = false
    this.currentScript = null
    this.currentInteractionIndex = 0
  }

  /**
   * 检查是否正在执行脚本
   */
  isExecutingScript() {
    return this.isExecuting
  }
}




