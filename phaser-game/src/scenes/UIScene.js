import Phaser from 'phaser'

export default class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UIScene' })
  }

  create() {
    console.log('🔵🔵🔵 UIScene.create() CALLED 🔵🔵🔵')
    
    const width = this.cameras.main.width || 800
    const height = this.cameras.main.height || 750
    
    console.log('=== UIScene creating ===', width, height)
    console.log('Camera dimensions:', { width, height, cameraWidth: this.cameras.main.width, cameraHeight: this.cameras.main.height })
    console.log('Scene active:', this.scene.isActive())
    console.log('Scene visible:', this.scene.isVisible())
    
    // 初始化标志
    this.isInitialized = false
    this.dialogueActive = false
    this.dialogueOnClose = null
    this.processingEnter = false
    this._globalKeyListenersInitialized = false
    this.dialogueQueue = null
    this.currentDialogueIndex = 0
    this.lastNKeyPress = 0
    
    try {
      console.log('🔵 About to create status bar...')
      // 创建状态栏（最上方，显示Empathy和心理健康）
      this.createStatusBar(width, height)
      console.log('🔵 Status bar creation completed')
      
      // 创建 HUD
      this.createHUD(width, height)
      
      // 创建底部深色木材背景（当没有对话时显示）
      this.createBottomWoodBackground(width, height)
      
      // 创建对话框（默认隐藏）
      this.createDialogueBox(width, height)
      
      // 创建选择框（默认隐藏）
      this.createChoiceBox(width, height)
      
      // 标记为已初始化
      this.isInitialized = true
      
      console.log('UIScene created successfully')
      console.log('Status bar visible:', this.statusBar?.visible)
      console.log('Status bar depth:', this.statusBar?.depth)
      console.log('Status bar position:', {
        x: this.statusBar?.x,
        y: this.statusBar?.y,
        width: this.statusBar?.width,
        height: this.statusBar?.height
      })
      console.log('Status bar elements:', {
        statusBar: !!this.statusBar,
        empathyLabel: !!this.empathyLabel,
        empathyBar: !!this.empathyBar,
        empathyValue: !!this.empathyValue,
        mentalHealthTitle: !!this.mentalHealthTitle,
        mentalHealthHeart: !!this.mentalHealthHeart,
        mentalHealthBar: !!this.mentalHealthBar,
        mentalHealthValue: !!this.mentalHealthValue
      })
      console.log('Dialogue elements initialized:', {
        box: !!this.dialogueBox,
        line: !!this.dialogueLine,
        nameBg: !!this.dialogueNameBg,
        name: !!this.dialogueName,
        text: !!this.dialogueText,
        prompt: !!this.continuePrompt
      })

      this.setupGlobalKeyListeners()
      
      // 强制显示状态栏（延迟确保所有元素已创建）
      this.time.delayedCall(200, () => {
        console.log('🔍 Force showing status bar...')
        console.log('Status bar exists:', !!this.statusBar)
        console.log('Status bar current state:', {
          visible: this.statusBar?.visible,
          active: this.statusBar?.active,
          depth: this.statusBar?.depth,
          x: this.statusBar?.x,
          y: this.statusBar?.y,
          width: this.statusBar?.width,
          height: this.statusBar?.height,
          alpha: this.statusBar?.alpha
        })
        
        if (this.statusBar) {
          // 强制设置所有属性
          this.statusBar.setVisible(true)
          this.statusBar.setActive(true)
          this.statusBar.setDepth(30000)
          this.statusBar.setScrollFactor(0)
          this.statusBar.setAlpha(0.95)
          // 确保颜色和大小正确
          this.statusBar.setFillStyle(0x000000, 0.95)
          // 强制重新渲染
          const width = this.cameras.main.width || 800
          this.statusBar.setPosition(width / 2, 25)
          this.statusBar.setSize(width, 50)
          console.log('✅ Status bar forced visible:', {
            x: this.statusBar.x,
            y: this.statusBar.y,
            width: this.statusBar.width,
            height: this.statusBar.height,
            visible: this.statusBar.visible,
            depth: this.statusBar.depth
          })
        } else {
          console.error('❌ Status bar is null! Recreating...')
          const width = this.cameras.main.width || 800
          const height = this.cameras.main.height || 750
          this.createStatusBar(width, height)
        }
        if (this.empathyLabel) {
          this.empathyLabel.setVisible(true)
          this.empathyLabel.setDepth(30001)
          console.log('✅ Empathy label forced visible')
        }
        if (this.empathyBar) {
          this.empathyBar.setVisible(true)
          this.empathyBar.setDepth(30002)
          console.log('✅ Empathy bar forced visible')
        }
        if (this.empathyValue) {
          this.empathyValue.setVisible(true)
          this.empathyValue.setDepth(30003)
          console.log('✅ Empathy value forced visible')
        }
        if (this.mentalHealthTitle) {
          this.mentalHealthTitle.setVisible(true)
          this.mentalHealthTitle.setDepth(30001)
          console.log('✅ Mental health title forced visible')
        }
        if (this.mentalHealthHeart) {
          this.mentalHealthHeart.setVisible(true)
          this.mentalHealthHeart.setDepth(30002)
          console.log('✅ Mental health heart forced visible')
        }
        if (this.mentalHealthBar) {
          this.mentalHealthBar.setVisible(true)
          this.mentalHealthBar.setDepth(30002)
          console.log('✅ Mental health bar forced visible')
        }
        if (this.mentalHealthValue) {
          this.mentalHealthValue.setVisible(true)
          this.mentalHealthValue.setDepth(30003)
          console.log('✅ Mental health value forced visible')
        }
      })
    } catch (error) {
      console.error('❌❌❌ ERROR initializing UIScene:', error)
      console.error('Error stack:', error.stack)
      console.error('Error message:', error.message)
      console.error('Error name:', error.name)
      this.isInitialized = false
      // 即使出错也尝试创建状态栏
      try {
        console.log('🔵 Attempting to create status bar after error...')
        const width = this.cameras.main.width || 800
        const height = this.cameras.main.height || 750
        this.createStatusBar(width, height)
      } catch (statusBarError) {
        console.error('❌ Failed to create status bar even in error handler:', statusBarError)
      }
    }
  }

  /**
   * 创建像素风格的心形图标纹理
   */
  createPixelHeartTexture() {
    if (this.textures.exists('pixel_heart')) {
      return // 纹理已存在
    }
    
    const g = this.add.graphics()
    const size = 16 // 心形大小
    
    // 深灰色边框
    g.fillStyle(0x333333, 1)
    // 绘制心形边框（像素风格）
    // 心形顶部两个圆
    g.fillRect(2, 0, 3, 2)
    g.fillRect(11, 0, 3, 2)
    g.fillRect(1, 2, 5, 2)
    g.fillRect(10, 2, 5, 2)
    g.fillRect(0, 4, 7, 2)
    g.fillRect(9, 4, 7, 2)
    // 心形底部
    g.fillRect(1, 6, 14, 2)
    g.fillRect(2, 8, 12, 2)
    g.fillRect(3, 10, 10, 2)
    g.fillRect(4, 12, 8, 2)
    g.fillRect(5, 14, 6, 1)
    
    // 红色心形主体
    g.fillStyle(0xFF0000, 1)
    g.fillRect(3, 2, 3, 2)
    g.fillRect(10, 2, 3, 2)
    g.fillRect(2, 4, 5, 2)
    g.fillRect(9, 4, 5, 2)
    g.fillRect(1, 6, 6, 2)
    g.fillRect(9, 6, 6, 2)
    g.fillRect(2, 8, 5, 2)
    g.fillRect(9, 8, 5, 2)
    g.fillRect(3, 10, 4, 2)
    g.fillRect(9, 10, 4, 2)
    g.fillRect(4, 12, 3, 2)
    g.fillRect(9, 12, 3, 2)
    g.fillRect(5, 14, 2, 1)
    g.fillRect(9, 14, 2, 1)
    
    // 浅红色高光
    g.fillStyle(0xFF6666, 1)
    g.fillRect(4, 3, 1, 1)
    g.fillRect(11, 3, 1, 1)
    g.fillRect(3, 5, 1, 1)
    g.fillRect(12, 5, 1, 1)
    
    // 白色反光点
    g.fillStyle(0xFFFFFF, 1)
    g.fillRect(5, 4, 1, 1)
    
    g.generateTexture('pixel_heart', size, size)
    g.destroy()
  }

  /**
   * 创建像素风格的健康条纹理
   */
  createPixelHealthBarTexture(barWidth = 200, barHeight = 20) {
    const textureKey = `pixel_health_bar_${barWidth}_${barHeight}`
    if (this.textures.exists(textureKey)) {
      return textureKey
    }
    
    const g = this.add.graphics()
    
    // 深灰色边框
    g.fillStyle(0x333333, 1)
    g.fillRect(0, 0, barWidth, barHeight)
    
    // 浅紫色背景（未填充部分）
    g.fillStyle(0xDDA0DD, 1)
    g.fillRect(2, 2, barWidth - 4, barHeight - 4)
    
    // 生成基础纹理（绿色部分会在更新时动态绘制）
    g.generateTexture(textureKey, barWidth, barHeight)
    g.destroy()
    
    return textureKey
  }

  createStatusBar(width, height) {
    console.log('🔵🔵🔵 createStatusBar() CALLED with:', width, height)
    console.log('Creating status bar...', width, height)
    
    try {
      // 确保width和height有效
      if (!width || width === 0) width = 800
      if (!height || height === 0) height = 750
      
      // 创建像素风格纹理
      this.createPixelHeartTexture()
      this.createPixelHealthBarTexture(200, 20)
    
    // 状态栏（最上方，不挡住场景）
    // Y位置从顶部开始，确保完全可见
    this.statusBar = this.add.rectangle(width / 2, 25, width, 50, 0x000000, 0.95)
    // 确保状态栏在显示列表的最上层
    this.statusBar.setAlpha(0.95) // 使用setAlpha而不是在构造函数中设置
    this.statusBar.setDepth(30000) // 设置非常高的深度，确保在所有元素之上（包括对话框）
    this.statusBar.setScrollFactor(0) // 不随场景滚动
    this.statusBar.setVisible(true) // 确保可见
    this.statusBar.setActive(true)
    this.statusBar.setOrigin(0.5, 0.5) // 确保原点正确
    // 确保状态栏在正确的显示列表中（多次设置深度确保生效）
    this.statusBar.setDepth(30000)
    
    // 不要使用ignore，确保状态栏始终可见
    // this.cameras.main.ignore(this.statusBar) // 移除这行，可能阻止显示
    
    console.log('Status bar created:', {
      visible: this.statusBar.visible,
      active: this.statusBar.active,
      depth: this.statusBar.depth,
      x: this.statusBar.x,
      y: this.statusBar.y,
      width: this.statusBar.width,
      height: this.statusBar.height,
      alpha: this.statusBar.alpha,
      scrollFactor: this.statusBar.scrollFactorX,
      displayList: !!this.statusBar.displayList
    })
    
    // Empathy（同情心）血条
    this.empathyLabel = this.add.text(20, 15, '💛 Empathy:', {
      font: 'bold 14px Arial',
      fill: '#FFD700'
    })
    this.empathyLabel.setOrigin(0, 0.5)
    this.empathyLabel.setDepth(30001) // 确保在状态栏之上
    this.empathyLabel.setScrollFactor(0)
    this.empathyLabel.setVisible(true)
    this.empathyLabel.setActive(true)
    // 移除ignore，确保可见
    
    // Empathy血条背景
    this.empathyBarBg = this.add.rectangle(120, 15, 200, 20, 0x333333)
    this.empathyBarBg.setAlpha(0.8)
    this.empathyBarBg.setOrigin(0, 0.5)
    this.empathyBarBg.setDepth(30001)
    this.empathyBarBg.setScrollFactor(0)
    this.empathyBarBg.setVisible(true)
    this.empathyBarBg.setActive(true)
    
    // Empathy血条（绿色）
    this.empathyBar = this.add.rectangle(120, 15, 180, 16, 0x4CAF50)
    this.empathyBar.setOrigin(0, 0.5)
    this.empathyBar.setDepth(30002)
    this.empathyBar.setScrollFactor(0)
    this.empathyBar.setVisible(true)
    this.empathyBar.setActive(true)
    
    // Empathy数值文本
    this.empathyValue = this.add.text(330, 15, '100/100', {
      font: 'bold 12px Arial',
      fill: '#FFFFFF'
    })
    this.empathyValue.setOrigin(0, 0.5)
    this.empathyValue.setDepth(30003)
    this.empathyValue.setScrollFactor(0)
    this.empathyValue.setVisible(true)
    this.empathyValue.setActive(true)
    
    // 像素风格健康条
    // Health 标题
    this.mentalHealthTitle = this.add.text(550, 5, 'Health', {
      font: 'bold 12px Arial',
      fill: '#FFFFFF'
    })
    this.mentalHealthTitle.setOrigin(0.5, 0.5)
    this.mentalHealthTitle.setDepth(30001)
    this.mentalHealthTitle.setScrollFactor(0)
    this.mentalHealthTitle.setVisible(true)
    this.mentalHealthTitle.setActive(true)
    
    // 心形图标
    this.mentalHealthHeart = this.add.image(550, 15, 'pixel_heart')
    this.mentalHealthHeart.setOrigin(0.5, 0.5)
    this.mentalHealthHeart.setDepth(30002)
    this.mentalHealthHeart.setScrollFactor(0)
    this.mentalHealthHeart.setVisible(true)
    this.mentalHealthHeart.setActive(true)
    
    // 健康条背景（像素风格，带边框和浅紫色未填充部分）
    this.mentalHealthBarBg = this.add.graphics()
    this.mentalHealthBarBg.setDepth(30001)
    this.mentalHealthBarBg.setScrollFactor(0)
    this.mentalHealthBarBg.setVisible(true)
    this.mentalHealthBarBg.setActive(true)
    
    // 健康条填充部分（绿色，动态绘制）
    this.mentalHealthBar = this.add.graphics()
    this.mentalHealthBar.setDepth(30002)
    this.mentalHealthBar.setScrollFactor(0)
    this.mentalHealthBar.setVisible(true)
    this.mentalHealthBar.setActive(true)
    
    // 健康条位置
    this.mentalHealthBarX = 570
    this.mentalHealthBarY = 15
    this.mentalHealthBarWidth = 200
    this.mentalHealthBarHeight = 20
    
    // 绘制健康条背景（深灰色边框 + 浅紫色未填充部分）
    this.drawHealthBarBackground()
    
    // 心理健康数值文本
    this.mentalHealthValue = this.add.text(780, 15, '100/100', {
      font: 'bold 12px Arial',
      fill: '#FFFFFF'
    })
    this.mentalHealthValue.setOrigin(0, 0.5)
    this.mentalHealthValue.setDepth(30003)
    this.mentalHealthValue.setScrollFactor(0)
    this.mentalHealthValue.setVisible(true)
    this.mentalHealthValue.setActive(true)
    
    // Moral Judgement（道德判断）- 只显示分数，不显示进度条
    this.moralJudgementLabel = this.add.text(20, 40, '⚖️ Moral Judgement:', {
      font: 'bold 12px Arial',
      fill: '#FFA500'
    })
    this.moralJudgementLabel.setOrigin(0, 0.5)
    this.moralJudgementLabel.setDepth(30001)
    this.moralJudgementLabel.setScrollFactor(0)
    this.moralJudgementLabel.setVisible(true)
    this.moralJudgementLabel.setActive(true)
    
    // Moral Judgement分数文本（不显示进度条）
    this.moralJudgementValue = this.add.text(150, 40, '0 points', {
      font: 'bold 12px Arial',
      fill: '#FFA500'
    })
    this.moralJudgementValue.setOrigin(0, 0.5)
    this.moralJudgementValue.setDepth(30003)
    this.moralJudgementValue.setScrollFactor(0)
    this.moralJudgementValue.setVisible(true)
    this.moralJudgementValue.setActive(true)
    
    // 不再需要进度条相关的元素
    this.moralJudgementBarBg = null
    this.moralJudgementBar = null
    
    // 初始化gameState（如果不存在）
    if (!window.gameState) {
      window.gameState = {
        empathyScore: 100,
        mentalHealth: 100,
        mentalHealthScore: 100, // 兼容两种命名
        moralJudgementScore: 0, // 从0开始
        currentTime: 'morning',
        storyProgress: [],
        playerName: 'Stan',
        selectedCharacter: 'stan'
      }
    }
    
    // 初始化moral judgement分数（如果不存在）
    if (window.gameState && window.gameState.moralJudgementScore === undefined) {
      window.gameState.moralJudgementScore = 0
    }
    
    // 更新moral judgement显示
    this.updateMoralJudgement(window.gameState?.moralJudgementScore || 0)
    
    // 初始化数值（从gameState获取或默认值）- 延迟更新，确保元素已创建
    this.time.delayedCall(150, () => {
      const empathyScore = window.gameState.empathyScore || window.gameState.empathy || 100
      const mentalHealth = window.gameState.mentalHealth || window.gameState.mentalHealthScore || 100
      const moralJudgement = window.gameState.moralJudgementScore || 0
      
      // 确保值在有效范围内
      const finalEmpathy = Math.max(0, Math.min(100, empathyScore))
      const finalMentalHealth = Math.max(0, Math.min(100, mentalHealth))
      const finalMoralJudgement = Math.max(0, moralJudgement) // moral judgement可以是任意正数，不设上限
      
      // 绘制健康条背景
      this.drawHealthBarBackground()
      
      this.updateEmpathy(finalEmpathy)
      this.updateMentalHealth(finalMentalHealth)
      this.updateMoralJudgement(finalMoralJudgement)
      
      // 强制显示所有状态栏元素
      if (this.statusBar) {
        this.statusBar.setVisible(true)
        this.statusBar.setActive(true)
        this.statusBar.setDepth(30000)
      }
      if (this.empathyLabel) {
        this.empathyLabel.setVisible(true)
        this.empathyLabel.setDepth(30001)
      }
      if (this.empathyBarBg) {
        this.empathyBarBg.setVisible(true)
        this.empathyBarBg.setDepth(30001)
      }
      if (this.empathyBar) {
        this.empathyBar.setVisible(true)
        this.empathyBar.setDepth(30002)
      }
      if (this.empathyValue) {
        this.empathyValue.setVisible(true)
        this.empathyValue.setDepth(30003)
      }
      if (this.mentalHealthTitle) {
        this.mentalHealthTitle.setVisible(true)
        this.mentalHealthTitle.setDepth(30001)
      }
      if (this.mentalHealthHeart) {
        this.mentalHealthHeart.setVisible(true)
        this.mentalHealthHeart.setDepth(30002)
      }
      if (this.mentalHealthBarBg) {
        this.mentalHealthBarBg.setVisible(true)
        this.mentalHealthBarBg.setDepth(30001)
      }
      if (this.mentalHealthBar) {
        this.mentalHealthBar.setVisible(true)
        this.mentalHealthBar.setDepth(30002)
      }
      if (this.mentalHealthValue) {
        this.mentalHealthValue.setVisible(true)
        this.mentalHealthValue.setDepth(30003)
      }
      if (this.moralJudgementLabel) {
        this.moralJudgementLabel.setVisible(true)
        this.moralJudgementLabel.setDepth(30001)
      }
      if (this.moralJudgementValue) {
        this.moralJudgementValue.setVisible(true)
        this.moralJudgementValue.setDepth(30003)
      }
      
      console.log('✅ Status bar initialized and forced visible:', {
        empathy: finalEmpathy,
        mentalHealth: finalMentalHealth,
        moralJudgement: finalMoralJudgement,
        statusBarVisible: this.statusBar?.visible,
        empathyBarVisible: this.empathyBar?.visible,
        mentalHealthBarVisible: this.mentalHealthBar?.visible
      })
    })
    
    console.log('✅✅✅ createStatusBar completed successfully!', {
      statusBar: !!this.statusBar,
      empathyBar: !!this.empathyBar,
      mentalHealthBar: !!this.mentalHealthBar
    })
    
    } catch (error) {
      console.error('❌❌❌ ERROR in createStatusBar:', error)
      console.error('Error stack:', error.stack)
      console.error('Error message:', error.message)
      throw error // 重新抛出错误，让调用者知道
    }
  }

  updateEmpathy(value) {
    if (!this.empathyBar || !this.empathyValue) {
      console.warn('Empathy bar elements not found')
      return
    }
    
    const maxValue = 100
    const clampedValue = Math.max(0, Math.min(100, value))
    const percentage = clampedValue / maxValue
    const barWidth = 200 * percentage
    
    // 更新血条宽度（平滑过渡）
    this.tweens.add({
      targets: this.empathyBar,
      width: barWidth,
      duration: 300,
      ease: 'Power2'
    })
    
    // 更新数值文本
    this.empathyValue.setText(`${Math.round(clampedValue)}/${maxValue}`)
    
    // 根据血量改变颜色（绿色->黄色->红色）
    if (clampedValue >= 70) {
      this.empathyBar.setFillStyle(0x4CAF50, 1) // 绿色
    } else if (clampedValue >= 40) {
      this.empathyBar.setFillStyle(0xFFC107, 1) // 黄色
    } else {
      this.empathyBar.setFillStyle(0xF44336, 1) // 红色
    }
    
    // 保存到gameState
    if (window.gameState) {
      window.gameState.empathyScore = clampedValue
    }
    
    console.log('Empathy updated:', clampedValue)
  }

  /**
   * 绘制健康条背景（深灰色边框 + 浅紫色未填充部分）
   */
  drawHealthBarBackground() {
    if (!this.mentalHealthBarBg) return
    
    const x = this.mentalHealthBarX
    const y = this.mentalHealthBarY
    const w = this.mentalHealthBarWidth
    const h = this.mentalHealthBarHeight
    
    this.mentalHealthBarBg.clear()
    
    // 深灰色边框（像素风格，2像素宽）
    this.mentalHealthBarBg.fillStyle(0x333333, 1)
    // 顶部边框
    this.mentalHealthBarBg.fillRect(x, y - h/2, w, 2)
    // 底部边框
    this.mentalHealthBarBg.fillRect(x, y + h/2 - 2, w, 2)
    // 左侧边框
    this.mentalHealthBarBg.fillRect(x, y - h/2, 2, h)
    // 右侧边框
    this.mentalHealthBarBg.fillRect(x + w - 2, y - h/2, 2, h)
    
    // 浅紫色未填充部分（内部）
    this.mentalHealthBarBg.fillStyle(0xDDA0DD, 1)
    this.mentalHealthBarBg.fillRect(x + 2, y - h/2 + 2, w - 4, h - 4)
  }

  updateMentalHealth(value) {
    if (!this.mentalHealthBar || !this.mentalHealthValue) {
      console.warn('Mental health bar elements not found')
      return
    }
    
    const maxValue = 100
    const clampedValue = Math.max(0, Math.min(100, value))
    const percentage = clampedValue / maxValue
    
    // 计算填充宽度（像素风格，需要对齐到像素网格）
    const fillWidth = Math.floor((this.mentalHealthBarWidth - 4) * percentage)
    const x = this.mentalHealthBarX + 2
    const y = this.mentalHealthBarY
    const h = this.mentalHealthBarHeight - 4
    
    // 清除之前的绘制
    this.mentalHealthBar.clear()
    
    // 绘制绿色填充部分（像素风格）
    if (fillWidth > 0) {
      this.mentalHealthBar.fillStyle(0x00FF00, 1) // 绿色
      // 像素风格填充（确保对齐到像素网格）
      this.mentalHealthBar.fillRect(x, y - h/2, fillWidth, h)
      
      // 添加像素风格的内部边框（深绿色）
      this.mentalHealthBar.fillStyle(0x00CC00, 1)
      // 右侧边缘（与浅紫色未填充部分的交界处）
      if (fillWidth < this.mentalHealthBarWidth - 4) {
        this.mentalHealthBar.fillRect(x + fillWidth - 1, y - h/2, 1, h)
      }
    }
    
    // 更新数值文本
    this.mentalHealthValue.setText(`${Math.round(clampedValue)}/${maxValue}`)
    
    // 保存到gameState
    if (window.gameState) {
      window.gameState.mentalHealth = clampedValue
      window.gameState.mentalHealthScore = clampedValue
    }
    
    console.log('Mental health updated:', clampedValue)
  }

  updateMoralJudgement(value) {
    if (!this.moralJudgementValue) {
      console.warn('Moral judgement value text not found')
      return
    }
    
    // moral judgement可以是任意正数，不设上限
    const finalValue = Math.max(0, value)
    
    // 更新数值文本（显示为points）
    this.moralJudgementValue.setText(`${Math.round(finalValue)} points`)
    
    // 根据分数改变颜色（橙色->金色->深橙色）
    if (finalValue >= 50) {
      this.moralJudgementValue.setColor('#FFA500') // 橙色
    } else if (finalValue >= 20) {
      this.moralJudgementValue.setColor('#FFD700') // 金色
    } else {
      this.moralJudgementValue.setColor('#FF8C00') // 深橙色
    }
    
    // 保存到gameState
    if (window.gameState) {
      window.gameState.moralJudgementScore = finalValue
    }
    
    console.log('Moral judgement updated:', finalValue)
  }

  createHUD(width, height) {
    // 时间显示
    this.timeBox = this.add.rectangle(width - 110, 20, 200, 60, 0x000000, 0.7)
    this.timeBox.setOrigin(1, 0)
    
    this.timeText = this.add.text(width - 110, 25, '⏰ Morning', {
      font: 'bold 14px Arial',
      fill: '#FFD700'
    })
    this.timeText.setOrigin(1, 0)
    
    // 同情心分数（已移除，因为顶部状态栏已有显示）
    // this.empathyText = this.add.text(width - 110, 50, '💛 Empathy: 100', {
    //   font: 'bold 14px Arial',
    //   fill: '#4CAF50'
    // })
    // this.empathyText.setOrigin(1, 0)
    
    // 控制提示（已移除，避免遮挡按钮）
    // this.controlsBox = this.add.rectangle(130, height - 50, 250, 70, 0x000000, 0.7)
    // this.controlsBox.setOrigin(0, 1)
    this.controlsBox = null
    
    // const controlsText = this.add.text(20, height - 75, 
    //   '🎮 WASD/Arrows: Move\n💬 SPACE: Interact\n🔢 1-5: Choose', {
    //   font: '11px Arial',
    //   fill: '#ffffff'
    // })
    // controlsText.setOrigin(0, 0)
    this.controlsText = null
  }

  createBottomWoodBackground(width, height) {
    // 底部背景（160px高度，与对话框相同）- 使用浅米白色，与对话框一致
    const bottomHeight = 160
    const bottomY = height - bottomHeight / 2
    
    // 原本的颜色：浅米白色（与对话框背景色一致）
    this.bottomWoodBackground = this.add.rectangle(width / 2, bottomY, width, bottomHeight, 0xF5F5DC, 0.95)
    this.bottomWoodBackground.setDepth(20000) // 在对话框下方
    this.bottomWoodBackground.setScrollFactor(0)
    this.bottomWoodBackground.setVisible(true) // 默认可见
    console.log('Bottom background created:', {
      x: this.bottomWoodBackground.x,
      y: this.bottomWoodBackground.y,
      width: this.bottomWoodBackground.width,
      height: this.bottomWoodBackground.height
    })
  }

  createDialogueBox(width, height) {
    console.log('createDialogueBox called with:', width, height)
    
    // 如果元素已存在，先清除（overlay已移除，不需要检查）
    if (this.dialogueBox) {
      this.dialogueBox.destroy()
      this.dialogueBox = null
    }
    // dialogueLine已移除，不再需要
    // if (this.dialogueLine) {
    //   this.dialogueLine.destroy()
    //   this.dialogueLine = null
    // }
    if (this.portraitArea) {
      this.portraitArea.destroy()
      this.portraitArea = null
    }
    if (this.characterPortraitContainer) {
      this.characterPortraitContainer.destroy()
    }
    if (this.characterPortrait) {
      this.characterPortrait.destroy()
    }
    if (this.portraitBackground) {
      this.portraitBackground.destroy()
    }
    if (this.dialogueNameBg) {
      this.dialogueNameBg.destroy()
    }
    if (this.dialogueName) {
      this.dialogueName.destroy()
    }
    if (this.dialogueText) {
      this.dialogueText.destroy()
    }
    if (this.continuePrompt) {
      this.continuePrompt.destroy()
    }
    
    const statusBarHeight = 50 // 状态栏高度
    
    // 对话框固定在屏幕最底部，高度160px（减少高度，让场景区域更高）
    const boxHeight = 160
    // 对话框位置：屏幕最底部
    const boxY = height - boxHeight / 2
    console.log('Dialog box position:', { height, boxHeight, boxY, 'boxTop': boxY - boxHeight/2, 'boxBottom': boxY + boxHeight/2 })
    
    // === 重新设计的对话系统 ===
    // 布局：左侧立绘 + 右侧对话框内容
    
    const portraitWidth = 160 // 立绘区域宽度
    const dialogueContentX = portraitWidth + 20 // 对话框内容起始位置（立绘右侧）
    const dialogueContentWidth = width - portraitWidth - 40 // 对话框内容宽度
    
    // 不添加遮罩，让场景完全可见
    this.dialogueOverlay = null
    
    // 对话框背景（底部，米白色）
    this.dialogueBox = this.add.rectangle(width / 2, boxY, width - 20, boxHeight, 0xF5F5DC, 0.98)
    this.dialogueBox.setStrokeStyle(3, 0x8B7355)
    this.dialogueBox.setVisible(false)
    this.dialogueBox.setDepth(20001)
    this.dialogueBox.setScrollFactor(0)
    
    // 对话框装饰线条（已移除，避免黑色元素）
    // this.dialogueLine = this.add.rectangle(width / 2, boxY - boxHeight / 2 + 5, width - 60, 2, 0x8B7355, 1)
    // this.dialogueLine.setVisible(false)
    // this.dialogueLine.setDepth(20002)
    // this.dialogueLine.setScrollFactor(0)
    this.dialogueLine = null
    
    // 立绘区域背景（左侧）
    this.portraitArea = this.add.rectangle(portraitWidth / 2 + 10, boxY, portraitWidth, boxHeight - 20, 0xE8DCC4, 0.9)
    this.portraitArea.setStrokeStyle(2, 0x8B7355)
    this.portraitArea.setVisible(false)
    this.portraitArea.setDepth(20002)
    this.portraitArea.setScrollFactor(0)
    
    // 角色立绘容器（左侧，对话框内）
    this.characterPortraitContainer = this.add.container(portraitWidth / 2 + 10, boxY)
    this.characterPortraitContainer.setVisible(false)
    this.characterPortraitContainer.setDepth(20003)
    this.characterPortraitContainer.setScrollFactor(0)
    this.characterPortrait = null
    this.portraitBackground = null
    
    // 角色名字框（对话框内容区域左上角）
    // 设置原点为左侧中间，与文本对齐
    this.dialogueNameBg = this.add.rectangle(dialogueContentX + 10, boxY - boxHeight / 2 + 25, 180, 35, 0x8B7355, 1)
    this.dialogueNameBg.setOrigin(0, 0.5) // 设置原点为左侧中间，与文本对齐
    this.dialogueNameBg.setStrokeStyle(2, 0x654321)
    this.dialogueNameBg.setVisible(false)
    this.dialogueNameBg.setDepth(20002)
    this.dialogueNameBg.setScrollFactor(0)
    
    this.dialogueName = this.add.text(dialogueContentX + 10, boxY - boxHeight / 2 + 25, '', {
      font: 'bold 18px Arial',
      fill: '#FFFFFF'
    })
    this.dialogueName.setOrigin(0, 0.5)
    this.dialogueName.setVisible(false)
    this.dialogueName.setDepth(20003)
    this.dialogueName.setScrollFactor(0)
    
    // 对话文本（右侧内容区域）
    this.dialogueText = this.add.text(dialogueContentX + 10, boxY - boxHeight / 2 + 70, '', {
      font: '16px Arial',
      fill: '#333333',
      wordWrap: { width: dialogueContentWidth - 60 },
      lineSpacing: 6
    })
    this.dialogueText.setOrigin(0, 0)
    this.dialogueText.setVisible(false)
    this.dialogueText.setDepth(20003)
    this.dialogueText.setScrollFactor(0)
    
    // 继续提示（右下角，闪烁动画）- 显示N键
    this.continuePrompt = this.add.text(width - 40, boxY + boxHeight / 2 - 30, 'Press N to continue', {
      font: 'bold 14px Arial',
      fill: '#8B7355', // 棕色文字
      backgroundColor: '#F5F5DC',
      padding: { x: 8, y: 4 }
    })
    this.continuePrompt.setOrigin(1, 0.5)
    this.continuePrompt.setVisible(false)
    this.continuePrompt.setDepth(20003)
    this.continuePrompt.setScrollFactor(0)
    
    // 继续提示闪烁动画
    this.tweens.add({
      targets: this.continuePrompt,
      alpha: { from: 0.5, to: 1 },
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    })
    
    // 对话队列和当前对话索引
    this.dialogueQueue = []
    this.currentDialogueIndex = 0
    this.onDialogueComplete = null
  }

  createChoiceBox(width, height) {
    const dialogueBoxHeight = 160
    const boxY = height - dialogueBoxHeight / 2
    
    // 选择框显示在对话框旁边（右侧）
    // 对话框在左侧，选择框在右侧
    const dialogueBoxWidth = width - 20
    const choiceBoxWidth = 380 // 选择框宽度
    const choiceBoxX = width - choiceBoxWidth / 2 - 10 // 右侧，留10px边距
    const choiceBoxHeight = dialogueBoxHeight - 20 // 与对话框高度相近，稍小一点
    
    // 选择框背景 - 使用稍微暗一点的米白色（dimmer white-yellow）
    this.choiceBox = this.add.rectangle(choiceBoxX, boxY, choiceBoxWidth, choiceBoxHeight, 0xE8DCC4, 0.95)
    this.choiceBox.setStrokeStyle(3, 0xD4C4A8)
    this.choiceBox.setDepth(30000) // 确保在对话框之上
    this.choiceBox.setScrollFactor(0)
    this.choiceBox.setVisible(false)
    
    // 问题文本（隐藏，因为选项直接显示在对话框旁边）
    this.choiceQuestion = this.add.text(30, boxY + 20, '', {
      font: 'bold 16px Arial',
      fill: '#FFD700',
      wordWrap: { width: width - 80 }
    })
    this.choiceQuestion.setVisible(false)
    
    // 选项容器 - 显示在对话框旁边
    this.choiceButtons = []
    const optionStartY = boxY - choiceBoxHeight / 2 + 30
    const optionSpacing = 50
    
    for (let i = 0; i < 5; i++) {
      const optionY = optionStartY + i * optionSpacing
      // 选项按钮 - 使用稍微暗一点的米白色
      const button = this.add.rectangle(choiceBoxX, optionY, choiceBoxWidth - 20, 40, 0xD4C4A8, 0.9)
      button.setStrokeStyle(2, 0xC4B49A)
      button.setDepth(30001)
      button.setScrollFactor(0)
      button.setVisible(false)
      
      // 选项文本 - 使用深棕色，在米白色背景上清晰可见
      const text = this.add.text(choiceBoxX - choiceBoxWidth / 2 + 15, optionY, '', {
        font: '14px Arial',
        fill: '#654321',
        wordWrap: { width: choiceBoxWidth - 50 }
      })
      text.setOrigin(0, 0.5)
      text.setDepth(30002)
      text.setScrollFactor(0)
      text.setVisible(false)
      
      // 移除数字标记（因为选项直接显示）
      const number = this.add.text(choiceBoxX - choiceBoxWidth / 2 + 5, optionY, '', {
        font: 'bold 14px Arial',
        fill: '#654321'
      })
      number.setOrigin(0, 0.5)
      number.setDepth(30002)
      number.setScrollFactor(0)
      number.setVisible(false)
      
      this.choiceButtons.push({ button, text, number })
    }
  }

  setupGlobalKeyListeners() {
    if (this._globalKeyListenersInitialized) {
      console.log('⚠️ Keyboard listeners already initialized')
      return
    }

    if (!this.input || !this.input.keyboard) {
      console.warn('Keyboard plugin not ready for UIScene, retrying...')
      this.time.delayedCall(100, () => {
        this.setupGlobalKeyListeners()
      })
      return
    }

    // 使用addKey方式，改用N键替代ENTER
    this.globalNKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.N)
    this.globalEscKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
    
    // 添加事件监听器（更可靠的方式）
    if (this.globalNKey) {
      // 移除之前的监听器（如果有）
      this.globalNKey.removeAllListeners()
      
      this.globalNKey.on('down', () => {
        console.log('🔑🔑🔑 N key event listener triggered!')
        this.handleGlobalN(null)
      })
      
      console.log('N key listener attached, key object:', {
        isDown: this.globalNKey.isDown,
        enabled: this.globalNKey.enabled
      })
    } else {
      console.error('❌ Failed to create globalNKey!')
    }
    
    if (this.globalEscKey) {
      // 移除之前的监听器（如果有）
      this.globalEscKey.removeAllListeners()
      
      this.globalEscKey.on('down', () => {
        console.log('🔑🔑🔑 ESC key event listener triggered!')
        this.handleGlobalEsc(null)
      })
    } else {
      console.error('❌ Failed to create globalEscKey!')
    }
    
    // 也添加全局键盘事件作为备用（不依赖场景状态）
    if (this.input && this.input.keyboard) {
      // 移除之前的监听器
      this.input.keyboard.removeAllListeners('keydown-N')
      this.input.keyboard.removeAllListeners('keydown-ESC')
      
      // 添加全局事件
      this.input.keyboard.on('keydown-N', (event) => {
        console.log('🔑🔑🔑 Global keyboard event: N key pressed!')
        if (this.scene.isActive()) {
          this.handleGlobalN(event)
        }
      })
      
      this.input.keyboard.on('keydown-ESC', (event) => {
        console.log('🔑🔑🔑 Global keyboard event: ESC key pressed!')
        if (this.scene.isActive()) {
          this.handleGlobalEsc(event)
        }
      })
      
      console.log('✅ Global keyboard events registered')
    }
    
    this._globalKeyListenersInitialized = true
    console.log('✅ Global key listeners initialized in UIScene')
    console.log('N key:', this.globalNKey, 'ESC key:', this.globalEscKey)
    console.log('UIScene is active:', this.scene.isActive())
    console.log('UIScene is visible:', this.scene.isVisible())
  }

  handleGlobalN(event) {
    try {
      console.log('=== N key pressed, checking dialogue state ===')
    console.log('Scene active:', this.scene.isActive())
    console.log('dialogueActive:', this.dialogueActive)
    console.log('dialogueBox visible:', this.dialogueBox?.visible)
    console.log('choiceBox visible:', this.choiceBox?.visible)
    
    if (!this.scene.isActive()) {
      console.log('❌ Scene not active')
      return
    }
    
    if (!this.dialogueActive || !this.dialogueBox?.visible) {
      console.log('❌ Dialogue not active or not visible')
      return
    }
    
    if (this.choiceBox && this.choiceBox.visible) {
        console.log('❌ Choice box visible, ignoring N key')
      return
    }

      // 移除processingEnter检查 - 它阻止了正常推进
      // 改用防抖机制：如果短时间内多次触发，只处理一次
      const now = Date.now()
      if (this.lastNKeyPress && (now - this.lastNKeyPress) < 100) {
        console.log('❌ N key pressed too quickly, ignoring (debounce)')
      return
    }
      this.lastNKeyPress = now

    if (event && event.preventDefault) event.preventDefault()
      
      // 调试：打印对话队列状态
      console.log('Dialogue queue state:', {
        hasQueue: !!this.dialogueQueue,
        queueLength: this.dialogueQueue?.length,
        currentIndex: this.currentDialogueIndex,
        condition: this.dialogueQueue && this.currentDialogueIndex < this.dialogueQueue.length - 1,
        canAdvance: this.dialogueQueue && this.currentDialogueIndex < this.dialogueQueue.length - 1
      })
      
      // 如果有对话队列，推进到下一句
      if (this.dialogueQueue && this.currentDialogueIndex < this.dialogueQueue.length - 1) {
        console.log('✅ Processing N key - showing next dialogue')
        console.log('Moving from index', this.currentDialogueIndex, 'to', this.currentDialogueIndex + 1)
        this.currentDialogueIndex++
        this.showNextDialogue()
        return
      }
      
      // 没有更多对话，关闭对话框
      console.log('✅ Processing N key - closing dialogue (last message)')
      this.closeDialogue()
    } catch (error) {
      console.error('Error in handleGlobalN:', error)
      this.processingEnter = false
    }
  }

  handleGlobalEsc(event) {
    try {
    if (!this.scene.isActive()) return
    if (!this.dialogueActive || !this.dialogueBox?.visible) return

    if (event && event.preventDefault) event.preventDefault()
      console.log('=== ESC key pressed - Closing dialogue ===')

    if (this.choiceBox && this.choiceBox.visible) {
      this.hideChoices()
      return
    }

      // ESC随时关闭对话框，清理所有对话队列
      this.closeDialogue()
    } catch (error) {
      console.error('Error in handleGlobalEsc:', error)
      // 确保即使出错也能关闭对话框
    this.hideDialogue()
    }
  }

  showDialogue(name, text, onClose, characterId = null) {
    // 显示对话UI（传统RPG风格）
    // 支持多句对话：text可以是字符串或字符串数组
    console.log('showDialogue called:', name, text, characterId)
    
    // 初始化对话队列（支持多句对话）
    // 总是重新创建队列，不清除现有的（除非是新对话）
    // 如果text是数组，转换为对话队列
    if (Array.isArray(text)) {
      this.dialogueQueue = text.map(item => ({
        name: typeof item === 'string' ? name : (item.name || name),
        text: typeof item === 'string' ? item : item.text,
        characterId: typeof item === 'string' ? characterId : (item.characterId || characterId)
      }))
      console.log('Dialogue queue created from array:', {
        length: this.dialogueQueue.length,
        items: this.dialogueQueue.map(d => ({ name: d.name, textLength: d.text?.length }))
      })
    } else {
      // 单个对话
      this.dialogueQueue = [{
        name: name,
        text: text,
        characterId: characterId
      }]
      console.log('Single dialogue created')
    }
    
    this.currentDialogueIndex = 0
    this.dialogueOnClose = onClose
    
    console.log('Dialogue initialized:', {
      queueLength: this.dialogueQueue.length,
      currentIndex: this.currentDialogueIndex,
      firstText: this.dialogueQueue[0]?.text?.substring(0, 50) + '...'
    })
    
    // 显示第一句对话
    this.showNextDialogue()
  }
  
  showNextDialogue() {
    try {
      console.log('showNextDialogue called:', {
        hasQueue: !!this.dialogueQueue,
        queueLength: this.dialogueQueue?.length,
        currentIndex: this.currentDialogueIndex,
        isLast: this.currentDialogueIndex >= (this.dialogueQueue?.length || 0)
      })
      
      if (!this.dialogueQueue || this.currentDialogueIndex >= this.dialogueQueue.length) {
        // 所有对话结束，关闭对话框
        console.log('All dialogues shown, closing')
        this.closeDialogue()
        return
      }
      
      const currentDialogue = this.dialogueQueue[this.currentDialogueIndex]
      if (!currentDialogue) {
        console.warn('Invalid dialogue at index:', this.currentDialogueIndex, 'Queue:', this.dialogueQueue)
        this.closeDialogue()
        return
      }
      
      const name = currentDialogue.name
      const text = currentDialogue.text
      const characterId = currentDialogue.characterId
      
      console.log('Showing dialogue:', {
        index: this.currentDialogueIndex,
        name: name,
        textLength: text?.length,
        characterId: characterId
      })
    
    // 检查元素是否存在，如果不存在就立即创建（dialogueLine已移除）
    if (!this.dialogueBox || !this.portraitArea ||
        !this.dialogueNameBg || !this.dialogueName || !this.dialogueText || 
        !this.continuePrompt || !this.characterPortraitContainer) {
      console.warn('Dialogue elements missing, creating them now...')
      const width = this.cameras.main.width || 800
      const height = this.cameras.main.height || 750
      this.createDialogueBox(width, height)
      this.isInitialized = true
    }
    
    // 重新计算并设置对话框位置（确保在屏幕最底部）
    const width = this.cameras.main.width || 800
    const height = this.cameras.main.height || 750
    const boxHeight = 160 // 减少高度，让场景区域更高
    const boxY = height - boxHeight / 2
    
    // 立绘和内容区域布局
    const portraitWidth = 160
    const dialogueContentX = portraitWidth + 20
    const dialogueContentWidth = width - portraitWidth - 40
    
    // 确保对话框位置正确
    this.dialogueBox.setPosition(width / 2, boxY)
    this.dialogueBox.setSize(width - 20, boxHeight)
    this.dialogueBox.setScrollFactor(0)
    
    // 重新设置所有相关元素的位置
    // dialogueLine已移除
    // if (this.dialogueLine) {
    //   this.dialogueLine.setPosition(width / 2, boxY - boxHeight / 2 + 5)
    //   this.dialogueLine.setSize(width - 60, 2)
    //   this.dialogueLine.setScrollFactor(0)
    // }
    
    // 立绘区域
    if (this.portraitArea) {
      this.portraitArea.setPosition(portraitWidth / 2 + 10, boxY)
      this.portraitArea.setSize(portraitWidth, boxHeight - 20)
    }
    
    // 立绘容器位置
    if (this.characterPortraitContainer) {
      this.characterPortraitContainer.setPosition(portraitWidth / 2 + 10, boxY)
    }
    
    // 名字框位置（确保原点设置正确）
    this.dialogueNameBg.setOrigin(0, 0.5) // 确保原点为左侧中间
    this.dialogueNameBg.setPosition(dialogueContentX + 10, boxY - boxHeight / 2 + 25)
    this.dialogueNameBg.setScrollFactor(0)
    
    this.dialogueName.setPosition(dialogueContentX + 10, boxY - boxHeight / 2 + 25)
    this.dialogueName.setScrollFactor(0)
    
    // 对话文本位置
    this.dialogueText.setPosition(dialogueContentX + 10, boxY - boxHeight / 2 + 70)
    this.dialogueText.setWordWrapWidth(dialogueContentWidth - 60)
    this.dialogueText.setScrollFactor(0)
    
    // 继续提示位置
    this.continuePrompt.setPosition(width - 40, boxY + boxHeight / 2 - 30)
    this.continuePrompt.setScrollFactor(0)
    
    // 显示所有对话元素（确保设置文本后再显示）
    this.dialogueName.setText(name || 'Unknown')
    this.dialogueText.setText(text || '')
    
    // 动态调整名字背景宽度以适应名字长度
    const nameWidth = this.dialogueName.width + 40 // 添加左右各20像素的内边距
    const minWidth = 100 // 最小宽度
    const maxWidth = 300 // 最大宽度
    const finalWidth = Math.max(minWidth, Math.min(nameWidth, maxWidth))
    
    this.dialogueNameBg.setSize(finalWidth, 35)
    // 重新设置名字文本的原点，使其在背景中居中
    this.dialogueName.setOrigin(0, 0.5)
    
    // 调试：验证文本是否设置
    console.log('Text set in dialogue:', {
      nameText: this.dialogueName.text,
      nameWidth: this.dialogueName.width,
      bgWidth: finalWidth,
      dialogueText: this.dialogueText.text?.substring(0, 50) + '...',
      nameVisible: this.dialogueName.visible,
      textVisible: this.dialogueText.visible
    })
    
    // 确保元素可见（不显示overlay，保持场景可见）
    this.dialogueBox.setVisible(true)
    
    // 重要：设置dialogueActive为true，确保N键可以继续
    this.dialogueActive = true
    
    // 隐藏底部背景（当有对话时）
    if (this.bottomWoodBackground) {
      this.bottomWoodBackground.setVisible(false)
    }
    // dialogueLine已移除
    // if (this.dialogueLine) this.dialogueLine.setVisible(true)
    this.dialogueNameBg.setVisible(true)
    this.dialogueName.setVisible(true)
    this.dialogueText.setVisible(true)
    this.continuePrompt.setVisible(true)
    
    // 更新提示文本（如果是最后一句，提示关闭；否则提示继续）
    if (this.continuePrompt) {
      const isLastMessage = this.currentDialogueIndex >= this.dialogueQueue.length - 1
      if (isLastMessage) {
        this.continuePrompt.setText('Press N to close')
      } else {
        this.continuePrompt.setText('Press N to continue')
      }
    }
    
    // 显示立绘区域（如果有角色）
    if (characterId && this.portraitArea) {
      this.portraitArea.setVisible(true)
    }
    
    // 调试：确保位置和文本内容正确
    console.log('Dialogue displayed with corrected position:', {
      name: this.dialogueName.text,
      text: this.dialogueText.text,
      boxVisible: this.dialogueBox.visible,
      textVisible: this.dialogueText.visible,
      boxY: this.dialogueBox.y,
      boxHeight: this.dialogueBox.height,
      boxTop: this.dialogueBox.y - this.dialogueBox.height / 2,
      boxBottom: this.dialogueBox.y + this.dialogueBox.height / 2,
      screenHeight: height
    })
    
    // 根据角色设置名字框颜色
    if (characterId) {
      const characterColors = {
        'stan': 0x4A90E2,
        'victor': 0x9B59B6,
        'bailey': 0xE74C3C,
        'teacher': 0x95A5A6
      }
      const nameColor = characterColors[characterId] || 0x4A90E2
      this.dialogueNameBg.setFillStyle(nameColor, 0.9)
      this.dialogueName.setColor('#FFFFFF')
    }
    
    // 显示角色立绘（在对话框左侧）
    if (characterId) {
      this.showCharacterPortrait(characterId, 5)
      
      // 根据角色调整名字框颜色
      const characterColors = {
        'stan': 0x4A90E2,
        'victor': 0x9B59B6,
        'bailey': 0xE74C3C,
        'narrator': 0x8B7355
      }
      const nameColor = characterColors[characterId] || 0x4A90E2
      this.dialogueNameBg.setFillStyle(nameColor, 0.9)
    } else {
      // 旁白时不显示立绘
      if (this.portraitArea) {
        this.portraitArea.setVisible(false)
      }
      if (this.characterPortraitContainer) {
        this.characterPortraitContainer.setVisible(false)
      }
      // 旁白使用默认棕色
      this.dialogueNameBg.setFillStyle(0x8B7355, 0.9)
    }
    
    // 淡入动画（只对对话框）
    this.dialogueBox.setAlpha(0)
    this.tweens.add({
      targets: [this.dialogueBox],
      alpha: { from: 0, to: 1 },
      duration: 300,
      ease: 'Power2'
    })
    
    // 确保键盘输入被捕获（已使用全局监听，不需要额外设置）
    if (!this.input.keyboard.enabled) {
      this.input.keyboard.enabled = true
    }
    
    // 确保全局监听已初始化
    if (!this._globalKeyListenersInitialized) {
      this.setupGlobalKeyListeners()
    }
    
    this.dialogueActive = true
    
    console.log('✅ Dialogue displayed, waiting for N key...')
    } catch (error) {
      console.error('Error in showNextDialogue:', error)
      // 确保出错时也能关闭对话框
      this.hideDialogue()
      if (this.dialogueOnClose) {
        try {
          this.dialogueOnClose()
        } catch (e) {
          console.error('Error in onClose callback:', e)
        }
      }
    }
  }
  
  closeDialogue() {
    try {
      // 防止重复调用
      if (this.processingEnter || !this.dialogueActive) {
        return
      }
      
      this.processingEnter = true
      
      // 先保存回调（在hideDialogue清理状态之前）
      const callback = this.dialogueOnClose
      
      // 清理对话队列（在hideDialogue之前）
      this.dialogueQueue = null
      this.currentDialogueIndex = 0
      
      // 隐藏对话框
      this.hideDialogue()
      
      // 重置处理标志
      this.processingEnter = false
      
      // 调用回调（在状态清理之后）
      if (callback) {
        this.time.delayedCall(50, () => {
          try {
            callback()
          } catch (e) {
            console.error('Error in dialogue onClose callback:', e)
          }
        })
      }
    } catch (error) {
      console.error('Error in closeDialogue:', error)
      this.processingEnter = false
      this.hideDialogue()
    }
  }
  
  hideDialogue() {
    // 防止重复调用
    if (!this.dialogueActive && !this.dialogueBox?.visible) {
      console.log('Dialogue already hidden, skipping')
      return
    }
    
    // 立即标记对话不活跃（在动画之前）
    this.dialogueActive = false
    
    // 清理旧的键盘监听（已改用全局监听，这里只是确保清理）
    // 不再需要dialogueEnterKey和dialogueEscKey，已改用globalNKey和globalEscKey
    
    // 重置处理标志和时间戳
    this.processingEnter = false
    this.lastNKeyPress = 0
    
    // 立即隐藏（不等待动画，避免卡住）
    if (this.dialogueBox) {
      this.dialogueBox.setVisible(false)
      this.dialogueBox.setAlpha(1) // 重置透明度
    }
    // dialogueLine已移除
    // if (this.dialogueLine) this.dialogueLine.setVisible(false)
    if (this.portraitArea) this.portraitArea.setVisible(false)
    if (this.dialogueNameBg) this.dialogueNameBg.setVisible(false)
    if (this.dialogueName) {
      this.dialogueName.setVisible(false)
      this.dialogueName.setText('') // 清理文本，避免残留
    }
    if (this.dialogueText) {
      this.dialogueText.setVisible(false)
      this.dialogueText.setText('') // 清理文本，避免残留
    }
    if (this.continuePrompt) this.continuePrompt.setVisible(false)
    if (this.characterPortraitContainer) this.characterPortraitContainer.setVisible(false)
    
    // 显示底部背景（当没有对话时）
    if (this.bottomWoodBackground) {
      this.bottomWoodBackground.setVisible(true)
    }
    
    // 清理回调（但保存以便后续调用）
    const savedCallback = this.dialogueOnClose
    this.dialogueOnClose = null
    this.currentDialogueCallback = null
    
    console.log('Dialogue hidden immediately, keyboard listeners cleared')
    
    // 注意：不在这里调用savedCallback，让调用者决定何时调用
  }

  update() {
    // 确保UIScene正在运行
    if (!this.scene.isActive() || !this.scene.isVisible()) {
      // 场景未激活，不需要处理按键
      return
    }
    
    // 确保状态栏始终可见（在所有场景中）- 每帧检查
    if (!this.statusBar) {
      // 如果状态栏不存在，重新创建
      console.warn('⚠️ Status bar missing, recreating...')
      const width = this.cameras.main.width || 800
      const height = this.cameras.main.height || 750
      this.createStatusBar(width, height)
      return
    }
    
    // 强制显示状态栏（不检查visible状态，直接设置）
    // 每帧都强制设置，确保始终可见
    this.statusBar.setVisible(true)
    this.statusBar.setActive(true)
    this.statusBar.setDepth(30000)
    this.statusBar.setScrollFactor(0)
    // 确保位置正确
    const width = this.cameras.main.width || 800
    if (Math.abs(this.statusBar.x - width / 2) > 1) {
      this.statusBar.setPosition(width / 2, 25)
    }
    
    if (this.empathyLabel) {
      this.empathyLabel.setVisible(true)
      this.empathyLabel.setDepth(30001)
    }
    if (this.empathyBarBg) {
      this.empathyBarBg.setVisible(true)
      this.empathyBarBg.setDepth(30001)
    }
    if (this.empathyBar) {
      this.empathyBar.setVisible(true)
      this.empathyBar.setDepth(30002)
    }
    if (this.empathyValue) {
      this.empathyValue.setVisible(true)
      this.empathyValue.setDepth(30003)
    }
    if (this.mentalHealthTitle) {
      this.mentalHealthTitle.setVisible(true)
      this.mentalHealthTitle.setDepth(30001)
    }
    if (this.mentalHealthHeart) {
      this.mentalHealthHeart.setVisible(true)
      this.mentalHealthHeart.setDepth(30002)
    }
    if (this.mentalHealthBarBg) {
      this.mentalHealthBarBg.setVisible(true)
      this.mentalHealthBarBg.setDepth(30001)
    }
    if (this.mentalHealthBar) {
      this.mentalHealthBar.setVisible(true)
      this.mentalHealthBar.setDepth(30002)
    }
    if (this.mentalHealthValue) {
      this.mentalHealthValue.setVisible(true)
      this.mentalHealthValue.setDepth(30003)
    }
    if (this.moralJudgementLabel) {
      this.moralJudgementLabel.setVisible(true)
      this.moralJudgementLabel.setDepth(30001)
    }
    if (this.moralJudgementBarBg) {
      this.moralJudgementBarBg.setVisible(true)
      this.moralJudgementBarBg.setDepth(30001)
    }
    if (this.moralJudgementBar) {
      this.moralJudgementBar.setVisible(true)
      this.moralJudgementBar.setDepth(30002)
    }
    if (this.moralJudgementValue) {
      this.moralJudgementValue.setVisible(true)
      this.moralJudgementValue.setDepth(30003)
    }
    
    // 确保按键对象存在
    if (!this.globalNKey && this.input && this.input.keyboard) {
      // 如果按键未初始化，尝试初始化
      console.log('⚠️ Keyboard not initialized, setting up...')
      this.setupGlobalKeyListeners()
    }
    
    // 双重检查：在update中也检查（作为备用）
    if (this.globalNKey && Phaser.Input.Keyboard.JustDown(this.globalNKey)) {
      console.log('🔑 N key detected in update() (backup method)')
      this.handleGlobalN(null)
    }
    
    if (this.globalEscKey && Phaser.Input.Keyboard.JustDown(this.globalEscKey)) {
      console.log('🔑 ESC key detected in update() (backup method)')
      this.handleGlobalEsc(null)
    }
  }

  showStoryDialogue(title, text, onClose) {
    this.showDialogue(title, text, onClose)
  }

  showDialogueWithChoices(name, text, choices, onChoose, characterId = null) {
    console.log('showDialogueWithChoices called:', name, text, choices)
    
    // 确保对话框元素存在
    if (!this.dialogueBox || !this.dialogueText) {
      console.warn('Dialogue elements missing, creating them...')
      const width = this.cameras.main.width || 800
      const height = this.cameras.main.height || 600
      this.createDialogueBox(width, height)
      this.isInitialized = true
    }
    
    // 显示对话UI（但不立即关闭，不显示overlay）
    this.dialogueBox.setVisible(true)
    
    // 隐藏底部深色木材背景（当有对话时）
    if (this.bottomWoodBackground) {
      this.bottomWoodBackground.setVisible(false)
    }
    
    // dialogueLine已移除
    // if (this.dialogueLine) this.dialogueLine.setVisible(true)
    this.dialogueNameBg.setVisible(true)
    this.dialogueName.setText(name || 'Unknown').setVisible(true)
    this.dialogueText.setText(text || '').setVisible(true)
    this.continuePrompt.setVisible(false) // 隐藏继续提示，因为要显示选项
    
    // 根据角色设置名字框颜色
    if (characterId) {
      const characterColors = {
        'stan': 0x4A90E2,
        'victor': 0x9B59B6,
        'bailey': 0xE74C3C,
        'teacher': 0x95A5A6
      }
      const nameColor = characterColors[characterId] || 0x4A90E2
      this.dialogueNameBg.setFillStyle(nameColor, 0.9)
      this.dialogueName.setColor('#FFFFFF')
    }
    
    // 显示角色立绘
    if (characterId) {
      this.showCharacterPortrait(characterId)
    }
    
    // 设置选择回调
    this.choiceOnChoose = onChoose
    this.choiceChoices = choices
    
    // 淡入动画（只对对话框）
    this.dialogueBox.setAlpha(0)
    this.tweens.add({
      targets: [this.dialogueBox],
      alpha: { from: 0, to: 1 },
      duration: 300,
      ease: 'Power2',
      onComplete: () => {
        // 动画完成后显示选项
        this.showChoices('', choices, (selectedChoice) => {
          // 选择后关闭对话
          this.hideDialogue()
          this.hideChoices()
          if (onChoose) {
            onChoose(selectedChoice)
          }
        })
      }
    })
    
    // 设置ESC键处理（在update中处理）
    this.dialogueEscKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC, false)
    this.dialogueActive = true
  }

  showChoices(question, choices, onChoose) {
    // 隐藏对话继续提示（因为现在要显示选项）
    if (this.continuePrompt) {
      this.continuePrompt.setVisible(false)
    }
    
    // 通用规则：当玩家需要选择选项时，对话框左侧显示Stan的立绘
    this.showStanPortrait()
    
    this.choiceBox.setVisible(true)
    // 隐藏问题文本，因为选项直接显示在对话框旁边
      this.choiceQuestion.setVisible(false)
    
    // 清理之前的键盘监听
    if (this.choiceKeyHandlers) {
      this.choiceKeyHandlers.forEach(({ key, handler }) => {
        key.off('down', handler)
      })
    }
    this.choiceKeyHandlers = []
    
    choices.forEach((choice, index) => {
      if (index < this.choiceButtons.length) {
        const { button, text, number } = this.choiceButtons[index]
        button.setVisible(true)
        button.setInteractive({ useHandCursor: true })
        text.setText(choice.text || '').setVisible(true)
        // 不显示数字标记（选项直接显示在对话框旁边）
        number.setVisible(false)
        
        // 鼠标点击
        button.removeAllListeners()
        button.on('pointerdown', () => {
          this.hideChoices()
          if (onChoose) onChoose(choice, index)
        })
        
        // 鼠标悬停效果 - 使用稍微亮一点的米白色
        button.on('pointerover', () => {
          button.setFillStyle(0xE8DCC4, 1.0)
        })
        button.on('pointerout', () => {
          button.setFillStyle(0xD4C4A8, 0.9)
        })
        
        // 键盘快捷键 (1-5)
        const key = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE + index)
        const handler = () => {
          this.hideChoices()
          key.off('down', handler)
          if (onChoose) onChoose(choice, index)
        }
        key.on('down', handler)
        this.choiceKeyHandlers.push({ key, handler })
      }
    })
  }

  hideChoices() {
    this.choiceBox.setVisible(false)
    this.choiceQuestion.setVisible(false)
    this.choiceButtons.forEach(({ button, text, number }) => {
      button.setVisible(false)
      button.setInteractive(false)
      text.setVisible(false)
      number.setVisible(false)
    })
    
    // 清理键盘监听
    if (this.choiceKeyHandlers) {
      this.choiceKeyHandlers.forEach(({ key, handler }) => {
        key.off('down', handler)
      })
      this.choiceKeyHandlers = []
    }
  }

  // 通用函数：显示角色立绘
  showCharacterPortrait(characterId, scale = 5) {
    const portraitTexture = `${characterId}_idle_0`
    if (this.textures.exists(portraitTexture)) {
      // 如果角色立绘不存在，创建它
      if (!this.characterPortrait) {
        this.characterPortrait = this.add.sprite(0, 0, portraitTexture)
        this.characterPortrait.setScale(scale)
        this.characterPortrait.setOrigin(0.5, 0.5)
        
        if (this.characterPortraitContainer) {
          this.characterPortraitContainer.add(this.characterPortrait)
        }
      } else {
        this.characterPortrait.setTexture(portraitTexture)
        this.characterPortrait.setScale(scale)
      }
      
      // 播放动画
      if (this.anims.exists(`${characterId}_idle`)) {
        this.characterPortrait.play(`${characterId}_idle`)
      }
    } else {
      console.warn('Portrait texture not found:', portraitTexture)
    }
    
    // 显示立绘区域和容器
    if (this.portraitArea) {
      this.portraitArea.setVisible(true)
    }
    if (this.characterPortraitContainer) {
      this.characterPortraitContainer.setVisible(true)
    }
  }

  // 通用规则：当玩家需要选择选项时，显示Stan的立绘
  showStanPortrait() {
    // 确保对话框可见
    if (this.dialogueBox) {
      this.dialogueBox.setVisible(true)
    }
    // 显示Stan的立绘
    this.showCharacterPortrait('stan', 5)
    
    // 设置Stan的名字框颜色
    if (this.dialogueNameBg) {
      this.dialogueNameBg.setFillStyle(0x4A90E2, 0.9) // Stan的蓝色
    }
    if (this.dialogueName) {
      this.dialogueName.setText('Stan').setVisible(true)
      this.dialogueName.setColor('#000000') // 黑色文字，在蓝色背景上更明显
    }
    // 确保立绘区域可见
    if (this.portraitArea) {
      this.portraitArea.setVisible(true)
    }
  }

  updateEmpathy(score) {
    this.updateEmpathyScore(score)
  }

  updateEmpathyScore(score) {
    // 右侧empathyText已移除，只更新全局状态和顶部状态栏
    // const color = score > 70 ? '#4CAF50' : score > 40 ? '#FFC107' : '#F44336'
    // if (this.empathyText) {
    //   this.empathyText.setText(`💛 Empathy: ${score}`)
    //   this.empathyText.setColor(color)
    // }
    
    // 更新全局状态
    if (window.gameState) {
      window.gameState.empathyScore = score
    }
  }

  updateScores(empathyScore, mentalHealthScore, moralJudgementScore = null) {
    // 更新empathy
    if (empathyScore !== undefined && empathyScore !== null) {
      this.updateEmpathy(empathyScore)
    }
    
    // 更新mental health
    if (mentalHealthScore !== undefined && mentalHealthScore !== null) {
      this.updateMentalHealth(mentalHealthScore)
    }
    
    // 更新moral judgement（如果提供）
    if (moralJudgementScore !== undefined && moralJudgementScore !== null) {
      this.updateMoralJudgement(moralJudgementScore)
    } else if (window.gameState && window.gameState.moralJudgementScore !== undefined) {
      // 如果没有提供，使用gameState中的值
      this.updateMoralJudgement(window.gameState.moralJudgementScore)
    }
  }

  updateTime(time) {
    const timeMap = {
      'morning': '⏰ Morning',
      'after_class': '⏰ After Class',
      'lunch': '⏰ Lunch Time'
    }
    this.timeText.setText(timeMap[time] || time)
    if (window.gameState) {
      window.gameState.currentTime = time
    }
  }

  /**
   * 显示决策选项
   */
  showDecision(title, text, options, onChoose) {
    this.hideDialogue()
    this.hideChoices()
    
    // 显示标题和描述
    this.choiceQuestion.setText(`${title}\n\n${text}`).setVisible(true)
    this.choiceBox.setVisible(true)
    
    // 显示选项
    options.forEach((option, index) => {
      if (index < this.choiceButtons.length) {
        const { button, text: buttonText, number } = this.choiceButtons[index]
        button.setVisible(true)
        button.setInteractive({ useHandCursor: true })
        buttonText.setText(option.text).setVisible(true)
        number.setVisible(true)
        
        // 鼠标点击
        button.on('pointerdown', () => {
          this.hideChoices()
          if (onChoose) onChoose(option)
        })
        
        // 鼠标悬停效果
        button.on('pointerover', () => {
          button.setFillStyle(0x4A90E2, 0.6)
        })
        button.on('pointerout', () => {
          button.setFillStyle(0x4A90E2, 0.3)
        })
        
        // 键盘快捷键 (1-5)
        const key = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE + index)
        const handler = () => {
          this.hideChoices()
          key.off('down', handler)
          if (onChoose) onChoose(option)
        }
        key.on('down', handler)
      }
    })
  }

  /**
   * 显示AI文本输入界面
   */
  showAIInput(title, text, options, onChoose) {
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    this.hideDialogue()
    this.hideChoices()
    
    // 创建AI输入框背景
    if (!this.aiInputBox) {
      this.aiInputBox = this.add.rectangle(width / 2, height / 2, width - 40, 350, 0x000000, 0.95)
      this.aiInputBox.setStrokeStyle(3, 0xFFD700)
      this.aiInputBox.setVisible(false)
      
      // 标题
      this.aiInputTitle = this.add.text(width / 2, height / 2 - 140, '', {
        font: 'bold 18px Arial',
        fill: '#FFD700',
        align: 'center'
      })
      this.aiInputTitle.setOrigin(0.5)
      this.aiInputTitle.setVisible(false)
      
      // 描述
      this.aiInputDescription = this.add.text(width / 2, height / 2 - 100, '', {
        font: '14px Arial',
        fill: '#ffffff',
        align: 'center',
        wordWrap: { width: width - 100 }
      })
      this.aiInputDescription.setOrigin(0.5)
      this.aiInputDescription.setVisible(false)
      
      // 文本输入提示
      this.aiInputPrompt = this.add.text(width / 2, height / 2 - 20, 'Type your response:', {
        font: '14px Arial',
        fill: '#AAAAAA'
      })
      this.aiInputPrompt.setOrigin(0.5)
      this.aiInputPrompt.setVisible(false)
      
      // 选项提示
      this.aiInputOptionsHint = this.add.text(width / 2, height / 2 + 80, 'Or choose an option:', {
        font: '14px Arial',
        fill: '#AAAAAA'
      })
      this.aiInputOptionsHint.setOrigin(0.5)
      this.aiInputOptionsHint.setVisible(false)
    }
    
    // 显示输入框
    this.aiInputBox.setVisible(true)
    this.aiInputTitle.setText(title).setVisible(true)
    this.aiInputDescription.setText(text).setVisible(true)
    this.aiInputPrompt.setVisible(true)
    this.aiInputOptionsHint.setVisible(true)
    
    // 创建HTML输入框（使用DOM元素）
    const inputElement = document.createElement('textarea')
    inputElement.style.position = 'absolute'
    inputElement.style.left = `${width / 2 - (width - 100) / 2}px`
    inputElement.style.top = `${height / 2}px`
    inputElement.style.width = `${width - 100}px`
    inputElement.style.height = '40px'
    inputElement.style.backgroundColor = '#333'
    inputElement.style.color = '#fff'
    inputElement.style.border = '2px solid #4A90E2'
    inputElement.style.borderRadius = '5px'
    inputElement.style.padding = '10px'
    inputElement.style.fontSize = '14px'
    inputElement.style.fontFamily = 'Arial'
    inputElement.placeholder = 'Type your thoughts...'
    document.body.appendChild(inputElement)
    inputElement.focus()
    
    // 显示选项（可选）
    this.showDecision(title, text, options, async (selectedOption) => {
      const textInput = inputElement.value.trim()
      document.body.removeChild(inputElement)
      this.hideAIInput()
      if (onChoose) {
        await onChoose(selectedOption, textInput)
      }
    })
    
    // 回车提交（使用文本输入或第一个选项）
    const enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
    const handler = async () => {
      const textInput = inputElement.value.trim()
      document.body.removeChild(inputElement)
      this.hideAIInput()
      enterKey.off('down', handler)
      
      // 如果用户输入了文本，尝试AI分析；否则使用第一个选项
      if (textInput && onChoose) {
        await onChoose(options[0], textInput)
      } else if (onChoose) {
        await onChoose(options[0], '')
      }
    }
    enterKey.on('down', handler)
    
    // 存储引用以便清理
    this.currentInputElement = inputElement
  }

  hideAIInput() {
    if (this.aiInputBox) {
      this.aiInputBox.setVisible(false)
      if (this.aiInputTitle) this.aiInputTitle.setVisible(false)
      if (this.aiInputDescription) this.aiInputDescription.setVisible(false)
      if (this.aiInputPrompt) this.aiInputPrompt.setVisible(false)
      if (this.aiInputOptionsHint) this.aiInputOptionsHint.setVisible(false)
    }
    if (this.currentInputElement && document.body.contains(this.currentInputElement)) {
      document.body.removeChild(this.currentInputElement)
      this.currentInputElement = null
    }
    this.hideChoices()
  }

  /**
   * 显示结局
   */
  showEnding(endingInfo) {
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    // 隐藏所有其他UI
    this.hideDialogue()
    this.hideChoices()
    this.hideAIInput()
    
    // 创建结局背景
    if (!this.endingBox) {
      this.endingBox = this.add.rectangle(width / 2, height / 2, width - 40, height - 40, 0x000000, 0.95)
      this.endingBox.setStrokeStyle(4, endingInfo.endingType === 'best' ? 0xFFD700 : 
                                               endingInfo.endingType === 'good' ? 0x4CAF50 : 
                                               endingInfo.endingType === 'bad' ? 0xF44336 : 0x9E9E9E)
      this.endingBox.setVisible(false)
      
      // 结局标题
      this.endingTitle = this.add.text(width / 2, height / 2 - 200, '', {
        font: 'bold 32px Arial',
        fill: '#FFD700',
        align: 'center'
      })
      this.endingTitle.setOrigin(0.5)
      this.endingTitle.setVisible(false)
      
      // 结局文本
      this.endingText = this.add.text(width / 2, height / 2 - 50, '', {
        font: '18px Arial',
        fill: '#ffffff',
        align: 'center',
        wordWrap: { width: width - 100 }
      })
      this.endingText.setOrigin(0.5)
      this.endingText.setVisible(false)
      
      // 分数显示
      this.endingScores = this.add.text(width / 2, height / 2 + 150, '', {
        font: '16px Arial',
        fill: '#FFD700',
        align: 'center'
      })
      this.endingScores.setOrigin(0.5)
      this.endingScores.setVisible(false)
      
      // 继续提示
      this.endingContinue = this.add.text(width / 2, height / 2 + 220, 'Press N to continue...', {
        font: '14px Arial',
        fill: '#AAAAAA',
        align: 'center'
      })
      this.endingContinue.setOrigin(0.5)
      this.endingContinue.setVisible(false)
      
      // 闪烁动画
      this.tweens.add({
        targets: this.endingContinue,
        alpha: 0.3,
        duration: 800,
        yoyo: true,
        repeat: -1
      })
    }
    
    // 显示结局
    const endingTypeColors = {
      'best': '#FFD700',
      'good': '#4CAF50',
      'bad': '#F44336',
      'neutral': '#9E9E9E'
    }
    
    this.endingBox.setStrokeStyle(4, Phaser.Display.Color.HexStringToColor(
      endingTypeColors[endingInfo.endingType] || '#9E9E9E'
    ).color)
    this.endingBox.setVisible(true)
    this.endingTitle.setText(endingInfo.title).setVisible(true)
    this.endingText.setText(endingInfo.text).setVisible(true)
    this.endingScores.setText(
      `💛 Empathy: ${endingInfo.empathyScore} | Health: ${endingInfo.mentalHealthScore}`
    ).setVisible(true)
    this.endingContinue.setVisible(true)
    
    // 监听回车键
    const enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
    const handler = () => {
      this.hideEnding()
      enterKey.off('down', handler)
      // TODO: 可以在这里触发返回主菜单或其他操作
    }
    enterKey.on('down', handler)
  }

  hideEnding() {
    if (this.endingBox) {
      this.endingBox.setVisible(false)
      if (this.endingTitle) this.endingTitle.setVisible(false)
      if (this.endingText) this.endingText.setVisible(false)
      if (this.endingScores) this.endingScores.setVisible(false)
      if (this.endingContinue) this.endingContinue.setVisible(false)
    }
  }
}

