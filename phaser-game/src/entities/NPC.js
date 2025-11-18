import Phaser from 'phaser'

export default class NPC extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture, name, data = {}, agentId = null) {
    // 根据角色名称确定使用的纹理和动画（必须在super()之前确定）
    const characterName = name.toLowerCase()
    let initialTexture = 'player' // 默认
    let characterId = 'player'
    
    if (characterName === 'victor') {
      initialTexture = 'victor_idle_0'
      characterId = 'victor'
    } else if (characterName === 'bailey') {
      initialTexture = 'bailey_idle_0'
      characterId = 'bailey'
    } else if (characterName === 'stan') {
      initialTexture = 'stan_idle_0'
      characterId = 'stan'
    }
    
    // 必须先调用super()才能访问this
    super(scene, x, y, initialTexture)
    
    // 现在可以安全地设置this属性
    this.characterId = characterId
    
    scene.add.existing(this)
    scene.physics.add.existing(this)
    
    this.setImmovable(true)
    this.setScale(1)
    
    this.agentId = agentId || characterName
    this.npcData = {
      name: name,
      personality: data.personality || 'neutral',
      dialogue: data.dialogue || 'Hello!',
      emotion: data.emotion || '😐'
    }
    
    this.currentDirection = 'down'
    this.isMoving = false
    
    // 名字标签
    this.nameText = scene.add.text(x, y - 20, name, {
      font: 'bold 12px Arial',
      fill: '#333333'
    })
    this.nameText.setOrigin(0.5, 1)
    
    // 情绪指示器
    this.emotionText = scene.add.text(x + 20, y - 10, this.getEmotionEmoji(), {
      font: '16px Arial'
    })
    this.emotionText.setOrigin(0, 0.5)
    
    // 交互提示（默认隐藏）
    this.interactPrompt = scene.add.text(x, y - 35, '💬', {
      font: '16px Arial'
    })
    this.interactPrompt.setOrigin(0.5, 1)
    this.interactPrompt.setVisible(false)
    
    // 思考气泡引用（由AgentManager管理）
    this.activeThoughtBubble = null
    
    // 血条系统（仅为Victor和Bailey显示）
    this.health = 100
    this.maxHealth = 100
    this.healthBar = null
    this.healthBarBg = null
    
    // 只为特定角色创建血条
    if (characterName === 'victor' || characterName === 'bailey') {
      this.createHealthBar(scene, x, y)
    }
    
    // 播放idle动画（如果角色有动画）
    if (this.characterId !== 'player' && scene.anims.exists(`${this.characterId}_idle`)) {
      this.anims.play(`${this.characterId}_idle`, true)
    }
  }

  getEmotionEmoji() {
    const emotions = {
      'nervous': '😰',
      'angry': '😠',
      'sad': '😢',
      'happy': '😊',
      'neutral': '😐'
    }
    return emotions[this.npcData.personality] || '😐'
  }

  createHealthBar(scene, x, y) {
    const barWidth = 50
    const barHeight = 6
    const barY = y - 35
    
    // 血条背景（红色，表示空血）
    this.healthBarBg = scene.add.rectangle(x, barY, barWidth, barHeight, 0xFF0000, 1)
    this.healthBarBg.setOrigin(0.5, 0.5)
    this.healthBarBg.setDepth(105)
    this.healthBarBg.setStrokeStyle(1, 0x000000, 1)
    
    // 血条前景（绿色，表示当前血量）
    this.healthBar = scene.add.rectangle(x, barY, barWidth, barHeight, 0x00FF00, 1)
    this.healthBar.setOrigin(0.5, 0.5)
    this.healthBar.setDepth(106)
    
    // 血条边框
    this.healthBarBorder = scene.add.rectangle(x, barY, barWidth + 2, barHeight + 2, 0x000000, 0)
    this.healthBarBorder.setOrigin(0.5, 0.5)
    this.healthBarBorder.setDepth(107)
    this.healthBarBorder.setStrokeStyle(2, 0x333333, 1)
  }

  setHealth(value) {
    this.health = Math.max(0, Math.min(this.maxHealth, value))
    this.updateHealthBar()
  }

  damageHealth(amount) {
    this.setHealth(this.health - amount)
  }

  healHealth(amount) {
    this.setHealth(this.health + amount)
  }

  updateHealthBar() {
    if (!this.healthBar || !this.healthBarBg) return
    
    // 确保血量在有效范围内
    const clampedHealth = Math.max(0, Math.min(this.maxHealth, this.health))
    const healthPercent = clampedHealth / this.maxHealth
    const barWidth = 50 // 背景宽度
    const maxBarWidth = barWidth - 2 // 确保血条不会溢出（留2px边距）
    
    // 更新血条宽度（确保不超过背景）
    const newWidth = Math.min(maxBarWidth, barWidth * healthPercent)
    this.healthBar.width = Math.max(0, newWidth) // 确保宽度不为负
    
    // 更新血条位置（因为原点在中心，宽度改变后需要调整位置）
    const offsetX = (barWidth - this.healthBar.width) / 2
    this.healthBar.x = this.healthBarBg.x - offsetX
    
    // 如果血量为0，隐藏血条
    if (clampedHealth <= 0) {
      this.healthBar.setVisible(false)
      this.healthBarBg.setVisible(false)
      if (this.healthBarBorder) {
        this.healthBarBorder.setVisible(false)
      }
    } else {
      this.healthBar.setVisible(true)
      this.healthBarBg.setVisible(true)
      if (this.healthBarBorder) {
        this.healthBarBorder.setVisible(true)
      }
    }
    
    // 根据血量改变颜色
    if (healthPercent > 0.6) {
      this.healthBar.setFillStyle(0x00FF00) // 绿色
    } else if (healthPercent > 0.3) {
      this.healthBar.setFillStyle(0xFFFF00) // 黄色
    } else {
      this.healthBar.setFillStyle(0xFF6600) // 橙红色
    }
  }

  update() {
    // 更新文本位置
    if (this.nameText) {
      this.nameText.setPosition(this.x, this.y - 20)
    }
    if (this.emotionText) {
      this.emotionText.setPosition(this.x + 20, this.y - 10)
    }
    if (this.interactPrompt) {
      this.interactPrompt.setPosition(this.x, this.y - 35)
    }
    
    // 更新血条位置
    if (this.healthBar) {
      const barY = this.y - 35
      this.healthBarBg.setPosition(this.x, barY)
      
      const healthPercent = this.health / this.maxHealth
      const barWidth = 50
      const offsetX = (barWidth - this.healthBar.width) / 2
      this.healthBar.setPosition(this.healthBarBg.x - offsetX, barY)
      
      if (this.healthBarBorder) {
        this.healthBarBorder.setPosition(this.x, barY)
      }
    }
    
    // 确保idle动画持续播放（如果角色有动画且不在移动）
    if (this.characterId !== 'player' && !this.isMoving) {
      const idleAnim = `${this.characterId}_idle`
      if (this.scene.anims.exists(idleAnim)) {
        if (!this.anims.currentAnim || this.anims.currentAnim.key !== idleAnim) {
          this.anims.play(idleAnim, true)
        }
      }
    }
  }
  
  /**
   * 设置NPC的移动方向和播放相应动画
   */
  setMovement(direction, isMoving = false) {
    this.isMoving = isMoving
    this.currentDirection = direction || 'down'
    
    if (this.characterId === 'player') return
    
    if (isMoving) {
      const walkAnim = `${this.characterId}_walk_${this.currentDirection}`
      if (this.scene.anims.exists(walkAnim)) {
        if (!this.anims.currentAnim || this.anims.currentAnim.key !== walkAnim) {
          this.anims.play(walkAnim, true)
        }
      }
    } else {
      const idleAnim = `${this.characterId}_idle`
      if (this.scene.anims.exists(idleAnim)) {
        if (!this.anims.currentAnim || this.anims.currentAnim.key !== idleAnim) {
          this.anims.play(idleAnim, true)
        }
      }
    }
  }

  showInteractPrompt(show) {
    if (this.interactPrompt) {
      this.interactPrompt.setVisible(show)
    }
  }

  setEmotion(emotion) {
    this.npcData.personality = emotion
    this.npcData.emotion = emotion
    if (this.emotionText) {
      this.emotionText.setText(this.getEmotionEmoji())
    }
  }

  /**
   * 从AgentBehavior更新情绪显示
   */
  updateFromBehavior(behavior) {
    if (behavior && behavior.currentEmotion !== this.npcData.emotion) {
      this.setEmotion(behavior.currentEmotion)
    }
  }

  /**
   * 移动到目标位置（支持回调）
   */
  moveTo(targetX, targetY, duration = 1000, onComplete = null) {
    this.isMoving = true
    
    // 确定移动方向
    if (Math.abs(targetX - this.x) > Math.abs(targetY - this.y)) {
      this.currentDirection = targetX > this.x ? 'right' : 'left'
    } else {
      this.currentDirection = targetY > this.y ? 'down' : 'up'
    }
    
    // 播放行走动画
    this.setMovement(this.currentDirection, true)
    
    // 执行移动
    this.scene.tweens.add({
      targets: this,
      x: targetX,
      y: targetY,
      duration: duration,
      ease: 'Power2',
      onComplete: () => {
        this.isMoving = false
        // 播放idle动画
        this.setMovement(this.currentDirection, false)
        if (onComplete) {
          onComplete()
        }
      }
    })
  }

  /**
   * 显示情绪（增强版，支持持续时间）
   */
  showEmotion(emotion, duration = 2000) {
    this.setEmotion(emotion)
    
    if (this.emotionText) {
      this.emotionText.setVisible(true)
      
      // 持续时间后隐藏或恢复默认
      if (duration > 0) {
        this.scene.time.delayedCall(duration, () => {
          if (this.emotionText) {
            this.emotionText.setVisible(false)
          }
        })
      }
    }
  }

  /**
   * 面向指定方向
   */
  faceDirection(direction) {
    this.currentDirection = direction
    // 更新精灵朝向（如果有对应的精灵或动画）
    // 这里可以根据实际需求实现
    this.setMovement(direction, false)
  }

  destroy() {
    if (this.nameText) this.nameText.destroy()
    if (this.emotionText) this.emotionText.destroy()
    if (this.interactPrompt) this.interactPrompt.destroy()
    if (this.healthBar) this.healthBar.destroy()
    if (this.healthBarBg) this.healthBarBg.destroy()
    if (this.healthBarBorder) this.healthBarBorder.destroy()
    super.destroy()
  }
}

