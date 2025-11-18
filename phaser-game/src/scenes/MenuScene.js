import Phaser from 'phaser'

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' })
  }

  create() {
    console.log('=== MenuScene create() called ===')
    console.log('Scene active:', this.scene.isActive())
    console.log('Camera exists:', !!this.cameras.main)
    
    try {
      const width = this.cameras.main.width || 800
      const height = this.cameras.main.height || 600
      
      console.log('MenuScene dimensions:', width, height)
      console.log('Canvas size:', this.game.canvas?.width, this.game.canvas?.height)
      
      // 设置背景色（确保有背景）
      this.cameras.main.setBackgroundColor(0x667eea)
      console.log('Background color set')
      
      // 渐变背景 - 确保覆盖整个屏幕
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x667eea)
      bg.setOrigin(0.5, 0.5)
      bg.setDepth(-100) // 最底层
      bg.setVisible(true)
      console.log('Background rectangle created at:', bg.x, bg.y, 'size:', bg.width, bg.height, 'visible:', bg.visible)
      
      // 标题 - 使用更大的字体确保可见，添加黑色描边提高对比度
      const title = this.add.text(width / 2, 80, 'Middle School Chronicles', {
        font: 'bold 36px Arial',
        fill: '#ffffff',
        align: 'center',
        stroke: '#000000',
        strokeThickness: 6,
        shadow: {
          offsetX: 2,
          offsetY: 2,
          color: '#000000',
          blur: 4,
          stroke: true,
          fill: true
        }
      })
      title.setOrigin(0.5, 0)
      title.setDepth(100)
      title.setVisible(true)
      console.log('Title created:', title.text, 'visible:', title.visible, 'x:', title.x, 'y:', title.y)
      
      // 副标题
      const subtitle = this.add.text(width / 2, 130, 'Choose Your Character', {
        font: 'bold 20px Arial',
        fill: '#ffffff',
        align: 'center',
        stroke: '#000000',
        strokeThickness: 3
      })
      subtitle.setOrigin(0.5, 0)
      subtitle.setDepth(100)
      subtitle.setVisible(true)
      console.log('Subtitle created:', subtitle.text, 'visible:', subtitle.visible)
      
      // 角色信息（不暴露角色类型）
      const characters = [
        {
          name: 'Stan',
          color: 0x4A90E2,
          description: 'A quiet observer who notices what happens around them.',
          hint: 'You pay attention to details and care about others.'
        },
        {
          name: 'Victor',
          color: 0x9B59B6,
          description: 'A smart student who enjoys solving problems.',
          hint: 'Coming soon...'
        },
        {
          name: 'Bailey',
          color: 0xE74C3C,
          description: 'A student dealing with challenges at home.',
          hint: 'Coming soon...'
        }
      ]
      
      // 创建角色卡片
      this.characterCards = []
      const cardWidth = 220
      const cardHeight = 320
      // 居中计算：总宽度 = 3个卡片 + 2个间距 = 3*220 + 2*40 = 740
      const totalWidth = cardWidth * 3 + 40 * 2
      const startX = width / 2 - totalWidth / 2 + cardWidth / 2
      const cardY = height / 2 + 20
      const spacing = 40
      
      console.log('Creating character cards...', characters.length)
      
      characters.forEach((char, index) => {
        const cardX = startX + index * (cardWidth + spacing)
        
        // 卡片背景
        const cardBg = this.add.rectangle(cardX, cardY, cardWidth, cardHeight, 0xffffff, 0.9)
        cardBg.setStrokeStyle(3, char.color)
        cardBg.setInteractive({ useHandCursor: true })
        
        // 角色像素动画精灵
        const characterId = char.name.toLowerCase()
        let characterSprite = null
        
        // 检查是否有对应的idle动画纹理
        if (this.textures.exists(`${characterId}_idle_0`)) {
          // 创建角色精灵并播放idle动画
          characterSprite = this.add.sprite(cardX, cardY - 90, `${characterId}_idle_0`)
          characterSprite.setScale(4) // 放大显示
          characterSprite.setOrigin(0.5, 0.5)
          
          // 播放idle动画
          if (this.anims.exists(`${characterId}_idle`)) {
            characterSprite.play(`${characterId}_idle`)
          }
        } else {
          // 后备方案：使用彩色方块
          const avatar = this.add.rectangle(cardX, cardY - 90, 80, 80, char.color)
          avatar.setStrokeStyle(2, 0x333333)
          characterSprite = avatar
        }
        
        // 角色名字
        const nameText = this.add.text(cardX, cardY - 20, char.name, {
          font: 'bold 20px Arial',
          fill: '#333333'
        })
        nameText.setOrigin(0.5)
        
        // 描述文字
        const descText = this.add.text(cardX, cardY + 30, char.description, {
          font: '12px Arial',
          fill: '#666666',
          wordWrap: { width: cardWidth - 20 },
          align: 'center'
        })
        descText.setOrigin(0.5)
        
        // 提示
        const hintText = this.add.text(cardX, cardY + 100, char.hint, {
          font: '10px Arial',
          fill: '#999999',
          wordWrap: { width: cardWidth - 20 },
          align: 'center'
        })
        hintText.setOrigin(0.5)
        
        // 交互（所有角色都可以选择）
        cardBg.on('pointerover', () => {
          cardBg.setFillStyle(0xffffff, 1)
          cardBg.setStrokeStyle(4, char.color)
          if (characterSprite && characterSprite.setScale) {
            this.tweens.add({
              targets: characterSprite,
              scaleX: 4.5,
              scaleY: 4.5,
              duration: 200
            })
          }
          this.tweens.add({
            targets: cardBg,
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 200
          })
        })
        
        cardBg.on('pointerout', () => {
          cardBg.setFillStyle(0xffffff, 0.9)
          cardBg.setStrokeStyle(3, char.color)
          if (characterSprite && characterSprite.setScale) {
            this.tweens.add({
              targets: characterSprite,
              scaleX: 4,
              scaleY: 4,
              duration: 200
            })
          }
          this.tweens.add({
            targets: cardBg,
            scaleX: 1,
            scaleY: 1,
            duration: 200
          })
        })
        
        cardBg.on('pointerdown', () => {
          // 播放选择音效
          try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)()
            const oscillator = audioContext.createOscillator()
            const gainNode = audioContext.createGain()
            oscillator.connect(gainNode)
            gainNode.connect(audioContext.destination)
            oscillator.frequency.value = 523.25
            oscillator.type = 'sine'
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2)
            oscillator.start(audioContext.currentTime)
            oscillator.stop(audioContext.currentTime + 0.2)
          } catch (e) {
            console.log('Audio not available:', e)
          }
          
          // 更新游戏状态（选择角色后初始化，准备显示状态栏）
          const selectedCharacterId = characterId
          const selectedCharacterName = char.name
          
          if (!window.gameState) {
            window.gameState = {
              empathyScore: 100,
              mentalHealth: 100,
              mentalHealthScore: 100,
              moralJudgementScore: 0,
              currentTime: 'morning',
              storyProgress: [],
              playerName: selectedCharacterName,
              selectedCharacter: selectedCharacterId
            }
          } else {
            window.gameState.playerName = selectedCharacterName
            window.gameState.selectedCharacter = selectedCharacterId
            // 确保有初始值
            if (window.gameState.empathyScore === undefined) {
              window.gameState.empathyScore = 100
            }
            if (window.gameState.mentalHealth === undefined) {
              window.gameState.mentalHealth = 100
              window.gameState.mentalHealthScore = 100
            }
            if (window.gameState.moralJudgementScore === undefined) {
              window.gameState.moralJudgementScore = 0
            }
          }
          
          console.log('Character selected:', selectedCharacterId)
          console.log('Game state updated:', window.gameState)
          
          // 启动UIScene（角色选择后才启动，显示状态栏）
          // 然后启动教室场景
          this.time.delayedCall(100, () => {
            try {
              // 启动UIScene（在切换场景前启动，确保状态栏显示）
              const existingUIScene = this.scene.get('UIScene')
              if (!existingUIScene || !existingUIScene.isInitialized) {
                // 如果UIScene不存在或未初始化，停止它（如果存在）然后重新启动
                if (existingUIScene) {
                  this.scene.stop('UIScene')
                  console.log('Stopped uninitialized UIScene')
                }
                this.scene.launch('UIScene')
                console.log('UIScene launched after character selection')
              } else {
                this.scene.wake('UIScene')
                console.log('UIScene already initialized, woken up')
              }
              
              // 直接启动教室场景
              this.time.delayedCall(200, () => {
                this.scene.start('ClassroomScene', { 
                  showOpeningNarration: true // 标记需要显示开场旁白
                })
              })
            } catch (error) {
              console.error('Error starting classroom:', error)
              this.scene.start('ClassroomScene')
              
              // 备用方案：直接启动
              this.time.delayedCall(1000, () => {
                try {
                  console.log('Trying direct scene start...')
                  this.scene.start('ClassroomScene')
                  this.scene.launch('UIScene')
                } catch (directError) {
                  console.error('Direct start also failed:', directError)
                }
              })
            }
          })
        })
        
        // 所有角色都可以选择，移除"Coming Soon"限制
        this.characterCards.push({
          card: cardBg,
          avatar: characterSprite,
          name: nameText,
          desc: descText,
          hint: hintText
        })
      })
    
      // 底部说明
      const instructions = this.add.text(width / 2, height - 40, 
        'Choose a character to begin your story', {
        font: '12px Arial',
        fill: '#ffffff',
        align: 'center'
      })
      instructions.setOrigin(0.5)
      console.log('Instructions created')
      
      // 闪烁提示（所有角色卡片）
      if (this.characterCards && this.characterCards.length > 0) {
        this.characterCards.forEach((cardData, index) => {
          if (cardData && cardData.card) {
            this.tweens.add({
              targets: cardData.card,
              alpha: 0.85,
              duration: 1500 + index * 200,
              yoyo: true,
              repeat: -1,
              delay: index * 300
            })
          }
        })
      }
      
      console.log('MenuScene created successfully!')
      
    } catch (error) {
      console.error('Error in MenuScene create():', error)
      console.error('Error stack:', error.stack)
      
      // 即使出错也显示基本内容
      const width = this.cameras.main.width || 800
      const height = this.cameras.main.height || 600
      this.cameras.main.setBackgroundColor(0x667eea)
      
      const errorText = this.add.text(width / 2, height / 2, 
        'Loading game...\nPlease check console for details', {
        font: '16px Arial',
        fill: '#ffffff',
        align: 'center'
      })
      errorText.setOrigin(0.5)
    }
  }
}

