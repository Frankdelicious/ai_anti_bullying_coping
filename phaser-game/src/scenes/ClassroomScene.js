import Phaser from 'phaser'
import Player from '../entities/Player'
import NPC from '../entities/NPC'
import AudioManager from '../systems/AudioManager'
import { InteractionScriptManager } from '../systems/InteractionScriptManager.js'

export default class ClassroomScene extends Phaser.Scene {
  constructor() {
    super({ key: 'ClassroomScene' })
  }

  create() {
    console.log('=== ClassroomScene creating ===')
    
    try {
      // 设置背景色（最重要，确保有可见背景）
      this.cameras.main.setBackgroundColor(0xF5F5DC) // 米白色背景
      
      // 初始化音频（可选，失败不影响游戏）
      this.audioManager = null
      try {
        this.audioManager = new AudioManager(this)
        if (this.audioManager) {
        this.audioManager.playBackgroundMusic('ClassroomScene')
        }
      } catch (audioError) {
        console.warn('Audio initialization failed (non-critical):', audioError)
      }
      
      // ========== 创建简化的教室环境 ==========
      // 深度层级：背景(0-5) -> 角色(100-105) -> 最上层
      
      // 1. 地板（最底层）
      try {
        this.createSimpleFloor()
      } catch (err) {
        console.warn('Floor creation failed:', err)
      }
      
      // 2. 墙壁
      try {
        this.createSimpleWalls()
      } catch (err) {
        console.warn('Walls creation failed:', err)
      }
      
      // 3. 黑板（前方）
      try {
        this.createSimpleBlackboard()
      } catch (err) {
        console.warn('Blackboard creation failed:', err)
      }
      
      // 4. 课桌（3行4列）
      try {
        this.desks = this.physics.add.staticGroup()
        this.createSimpleDesks()
      } catch (err) {
        console.warn('Desks creation failed:', err)
        if (!this.desks) {
          this.desks = this.physics.add.staticGroup()
        }
      }
      
      // 5. 背景学生NPC（静态，路人风格）
      try {
        this.createBackgroundStudents()
      } catch (err) {
        console.warn('Background students creation failed:', err)
      }
      
      // ========== 创建角色（确保在最上层） ==========
      
      // 6. 玩家（Stan - 可操作角色）
      try {
        this.createPlayer()
      } catch (err) {
        console.error('Player creation failed:', err)
        // 尝试创建简单玩家作为后备
      this.player = new Player(this, 400, 450)
        this.player.canMove = true
      }
      
      // 7. 主要NPC（Victor和Bailey）- 确保每次创建时都清理旧的
      try {
        // 清理旧的NPC引用（如果存在）
        if (this.victor) {
          try {
            if (this.victor.nameText) this.victor.nameText.destroy()
            if (this.victor.emotionText) this.victor.emotionText.destroy()
            if (this.victor.interactPrompt) this.victor.interactPrompt.destroy()
            if (this.victor.healthBar) this.victor.healthBar.destroy()
            if (this.victor.healthBarBg) this.victor.healthBarBg.destroy()
            if (this.victor.healthBarBorder) this.victor.healthBarBorder.destroy()
            if (this.victor.body) this.victor.destroy()
            this.victor = null
          } catch (e) {
            console.warn('Error cleaning up Victor:', e)
          }
        }
        if (this.bailey) {
          try {
            if (this.bailey.nameText) this.bailey.nameText.destroy()
            if (this.bailey.emotionText) this.bailey.emotionText.destroy()
            if (this.bailey.interactPrompt) this.bailey.interactPrompt.destroy()
            if (this.bailey.healthBar) this.bailey.healthBar.destroy()
            if (this.bailey.healthBarBg) this.bailey.healthBarBg.destroy()
            if (this.bailey.healthBarBorder) this.bailey.healthBarBorder.destroy()
            if (this.bailey.body) this.bailey.destroy()
            this.bailey = null
          } catch (e) {
            console.warn('Error cleaning up Bailey:', e)
          }
        }
        
        // 清理NPCs组
        if (this.npcs) {
          try {
            this.npcs.clear(true, true)
          } catch (e) {
            console.warn('Error clearing npcs group:', e)
          }
        }
        
        // 重新创建NPCs组
        this.npcs = this.physics.add.group()
        
        // 现在创建新的NPC
        this.createMainNPCs()
        console.log('Main NPCs created successfully after cleanup')
        
        // 8. 初始化互动脚本管理器
        try {
          this.interactionScriptManager = new InteractionScriptManager(this)
          
          // 注册角色到互动管理器
          if (this.player) {
            this.interactionScriptManager.registerCharacter('stan', this.player)
          }
          if (this.victor) {
            this.interactionScriptManager.registerCharacter('victor', this.victor)
          }
          if (this.bailey) {
            this.interactionScriptManager.registerCharacter('bailey', this.bailey)
          }
          
          // 监听故事进度变化，触发互动脚本
          this.events.on('story-progress-changed', (sceneId) => {
            console.log('Story progress changed, checking for interaction script:', sceneId)
            if (this.interactionScriptManager) {
              this.interactionScriptManager.executeScript(sceneId).then((executed) => {
                if (executed) {
                  console.log('Interaction script executed for scene:', sceneId)
                }
              })
            }
          })
          
          console.log('InteractionScriptManager initialized')
        } catch (interactionError) {
          console.warn('InteractionScriptManager initialization failed:', interactionError)
        }
      } catch (err) {
        console.error('Main NPCs creation failed:', err)
        console.error('Error stack:', err.stack)
        if (!this.npcs) {
      this.npcs = this.physics.add.group()
        }
      }
      
      // ========== 物理和交互系统 ==========
      try {
        this.setupPhysics()
      } catch (err) {
        console.warn('Physics setup failed:', err)
      }
      
      try {
        this.setupInput()
      } catch (err) {
        console.error('Input setup failed:', err)
      }
      
      // 确保UIScene已启动并等待初始化
      try {
        console.log('🔵🔵🔵 ClassroomScene: Checking UIScene...')
        let uiScene = this.scene.get('UIScene')
        console.log('🔵 UIScene exists:', !!uiScene)
        console.log('🔵 UIScene isInitialized:', uiScene?.isInitialized)
        console.log('🔵 UIScene has statusBar:', !!uiScene?.statusBar)
        
        // 如果UIScene存在但没有初始化，或者没有状态栏，需要重新启动它
        if (!uiScene || !uiScene.isInitialized || !uiScene.statusBar) {
          console.log('🔵 UIScene not properly initialized, restarting...')
          // 停止现有的UIScene（如果存在）
          if (uiScene) {
            this.scene.stop('UIScene')
            console.log('🔵 Stopped existing UIScene')
          }
          // 重新启动UIScene，这会调用create()
        this.scene.launch('UIScene')
          console.log('✅ UIScene relaunched')
          // 等待一下再获取
          this.time.delayedCall(50, () => {
            uiScene = this.scene.get('UIScene')
            console.log('🔵 UIScene after relaunch:', !!uiScene, 'isInitialized:', uiScene?.isInitialized, 'active:', uiScene?.scene?.isActive())
          })
        } else {
          this.scene.wake('UIScene') // 确保UIScene是活跃的
          console.log('✅ UIScene already exists and initialized, woken up')
        }
        
        // 确保UIScene是活跃的且正在运行
        uiScene = this.scene.get('UIScene')
        if (uiScene) {
          console.log('🔵 UIScene retrieved, checking state...')
          // 如果场景在休眠，唤醒它
          if (!uiScene.scene.isActive()) {
            uiScene.scene.wake()
            console.log('✅ UIScene woken up')
          }
          
          // 立即检查状态栏
          if (uiScene.statusBar) {
            console.log('🔵 Status bar exists!', uiScene.statusBar.visible)
            uiScene.statusBar.setVisible(true)
            uiScene.statusBar.setDepth(30000)
            uiScene.statusBar.setActive(true)
          } else {
            console.warn('⚠️ Status bar does not exist yet!')
          }
          
          // 等待UIScene初始化完成，并确保状态栏显示
          let retries = 0
          const checkInitialized = () => {
            console.log('🔵 Checking UIScene initialization, retry:', retries, 'isInitialized:', uiScene.isInitialized)
            if (uiScene.isInitialized) {
              console.log('✅ UIScene is ready and active:', uiScene.scene.isActive())
              // 确保键盘监听已初始化
              if (!uiScene._globalKeyListenersInitialized) {
                console.log('Keyboard listeners not initialized, setting up...')
                uiScene.setupGlobalKeyListeners()
              }
              
              // 强制显示状态栏
              if (uiScene.statusBar) {
                uiScene.statusBar.setVisible(true)
                uiScene.statusBar.setDepth(30000)
                uiScene.statusBar.setActive(true)
                console.log('✅✅✅ Status bar forced visible in ClassroomScene:', {
                  visible: uiScene.statusBar.visible,
                  depth: uiScene.statusBar.depth,
                  x: uiScene.statusBar.x,
                  y: uiScene.statusBar.y
                })
              } else {
                console.error('❌❌❌ Status bar still does not exist after initialization!')
              }
              if (uiScene.empathyBar) {
                uiScene.empathyBar.setVisible(true)
                uiScene.empathyBar.setDepth(30002)
              }
              if (uiScene.mentalHealthBar) {
                uiScene.mentalHealthBar.setVisible(true)
                uiScene.mentalHealthBar.setDepth(30002)
              }
            } else if (retries < 40) {
              retries++
              this.time.delayedCall(50, checkInitialized)
            } else {
              console.warn('❌ UIScene initialization timeout after', retries, 'retries')
            }
          }
          this.time.delayedCall(100, checkInitialized)
        } else {
          console.error('❌❌❌ Failed to get UIScene after launch!')
        }
      } catch (err) {
        console.error('❌❌❌ UIScene launch failed:', err)
        console.error('Error stack:', err.stack)
      }
      
      console.log('ClassroomScene created successfully')
      
      // 如果需要显示开场旁白，延迟显示
      const data = this.scene.settings.data || {}
      if (data.showOpeningNarration) {
        this.time.delayedCall(500, () => {
          this.displayOpeningNarration()
        })
      }
      
    } catch (error) {
      console.error('Critical error in ClassroomScene.create():', error)
      console.error('Error stack:', error.stack)
      
      // 确保至少显示背景和玩家
      this.cameras.main.setBackgroundColor(0xF5F5DC)
      if (!this.player) {
    try {
      this.player = new Player(this, 400, 450)
          this.player.canMove = true
      this.cursors = this.input.keyboard.createCursorKeys()
      this.wasd = this.input.keyboard.addKeys({
        up: Phaser.Input.Keyboard.KeyCodes.W,
        down: Phaser.Input.Keyboard.KeyCodes.S,
        left: Phaser.Input.Keyboard.KeyCodes.A,
        right: Phaser.Input.Keyboard.KeyCodes.D,
        interact: Phaser.Input.Keyboard.KeyCodes.SPACE
      })
    } catch (fallbackError) {
          console.error('Fallback player creation also failed:', fallbackError)
        }
      }
    }
  }

  displayOpeningNarration() {
    console.log('=== Displaying opening narration (non-blocking) ===')
    
    // 多句旁白：第一句显示后，按N键显示第二句
    const narratorTexts = [
      "It's math class. Victor just solved a difficult problem. Bailey didn't, and looks upset. You, Stan, sit behind them and notice Bailey's face turn red.",
      "Bailey then smash Victor with his book, yelling 'Wow the nerdy Vic thinks he is the coolest after solving a math problem'."
    ]
    
    // 使用UIScene的底部对话框系统（传入数组支持多句对话）
    const uiScene = this.scene.get('UIScene')
    if (uiScene && uiScene.showDialogue) {
      uiScene.showDialogue('Narrator', narratorTexts, () => {
        console.log('Opening narration dismissed - all messages shown')
        // 玩家可以立即移动
        if (this.player) {
          this.player.canMove = true
        }
        
        // 旁白结束后，Victor 受到伤害（被书砸）
        this.applyOpeningDamage()
      }, null) // null表示旁白，不显示立绘
    } else {
      console.warn('UIScene not available, using fallback')
      // 玩家可以立即移动
    if (this.player) {
        this.player.canMove = true
      }
      // 仍然应用伤害
      this.applyOpeningDamage()
    }
    
    // 播放通知音效
    if (this.audioManager) {
      this.audioManager.playSound('notification')
    }
  }

  applyOpeningDamage() {
    // Bailey 用书砸 Victor，造成显著伤害
    if (this.victor && this.victor.damageHealth) {
      console.log('🎬 Opening scene: Bailey hits Victor with book!')
      
      // 延迟一下，让玩家看到血条变化
      this.time.delayedCall(500, () => {
        // Victor 受到 35 点伤害（从 100 降到 65）
        this.victor.damageHealth(35)
        console.log('💥 Victor takes 35 damage! Current health:', this.victor.health)
        
        // Victor 显示受伤情绪
        if (this.victor.setEmotion) {
          this.victor.setEmotion('sad')
        }
        
        // 播放受击音效（如果有）
        if (this.audioManager) {
          this.audioManager.playSound('hit')
        }
        
        // 添加视觉效果：Victor 闪烁表示受伤
        this.tweens.add({
          targets: this.victor,
          alpha: 0.3,
          duration: 100,
          yoyo: true,
          repeat: 2,
          onComplete: () => {
            this.victor.setAlpha(1)
          }
        })
        
        // Bailey 显示愤怒情绪
        if (this.bailey && this.bailey.setEmotion) {
          this.bailey.setEmotion('angry')
        }
      })
    }
  }

  showSimpleNotification(name, text, duration = 3000) {
    // 创建简单的通知文本（屏幕顶部，不阻止游戏）
    const width = this.cameras.main.width || 800
    
    // 移除之前的通知（如果存在）
    if (this.currentNotification) {
      this.currentNotification.destroy()
    }
    
    // 创建通知背景
    const notificationBg = this.add.rectangle(width / 2, 80, width - 40, 120, 0x000000, 0.85)
    notificationBg.setDepth(1000)
    notificationBg.setScrollFactor(0)
    
    // 创建名字文本
    const nameText = this.add.text(width / 2, 50, name || 'Narrator', {
      font: 'bold 16px Arial',
      fill: '#FFD700',
      align: 'center'
    })
    nameText.setOrigin(0.5, 0.5)
    nameText.setDepth(1001)
    nameText.setScrollFactor(0)
    
    // 创建文本内容
    const textObj = this.add.text(width / 2, 80, text, {
      font: '14px Arial',
      fill: '#FFFFFF',
      align: 'center',
      wordWrap: { width: width - 80 }
    })
    textObj.setOrigin(0.5, 0.5)
    textObj.setDepth(1001)
    textObj.setScrollFactor(0)
    
    // 创建提示文本
    const promptText = this.add.text(width / 2, 135, 'Press ENTER to dismiss', {
      font: '12px Arial',
      fill: '#AAAAAA',
      align: 'center'
    })
    promptText.setOrigin(0.5, 0.5)
    promptText.setDepth(1001)
    promptText.setScrollFactor(0)
    
    // 存储为容器
    this.currentNotification = {
      bg: notificationBg,
      nameText: nameText,
      text: textObj,
      prompt: promptText,
      destroy: function() {
        if (this.bg) this.bg.destroy()
        if (this.nameText) this.nameText.destroy()
        if (this.text) this.text.destroy()
        if (this.prompt) this.prompt.destroy()
      }
    }
    
    // 设置回车键监听（可选，如果按回车提前关闭）
    this.notificationEnterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
    this.notificationEnterKey.once('down', () => {
      if (this.currentNotification) {
        // 播放关闭音效
        if (this.audioManager) {
          this.audioManager.playSound('notification_close')
        }
        this.currentNotification.destroy()
        this.currentNotification = null
      }
    })
    
    // 自动消失
    this.time.delayedCall(duration, () => {
      if (this.currentNotification) {
        this.currentNotification.destroy()
        this.currentNotification = null
      }
      if (this.notificationEnterKey) {
        this.notificationEnterKey.removeAllListeners()
        this.notificationEnterKey = null
      }
    })
  }

  createSimpleFloor() {
    // 简单的奶油黄色地板
    const floorBg = this.add.graphics()
    floorBg.fillStyle(0xF5E6D3, 1)
    floorBg.fillRect(0, 0, 800, 600)
    floorBg.setDepth(0)
    
    // 添加一些木纹线条
    for (let y = 0; y < 600; y += 40) {
      const line = this.add.rectangle(400, y, 800, 2, 0xE8DCC4, 0.3)
      line.setDepth(0.5)
    }
  }

  createSimpleWalls() {
    const wallColor = 0xFFF8DC // 浅奶油黄
    
    // 上墙（黑板上方）
    const topWall = this.add.rectangle(400, 10, 800, 20, wallColor)
    topWall.setDepth(1)
    
    // 下墙
    const bottomWall = this.add.rectangle(400, 590, 800, 20, wallColor)
    bottomWall.setDepth(1)
    
    // 左墙（带窗户）
    const leftWall = this.add.rectangle(10, 300, 20, 600, wallColor)
    leftWall.setDepth(1)
    
    // 左墙窗户（多个）
    const windowY1 = 200
    const windowY2 = 350
    const windowY3 = 500
    
    // 创建窗户（带阳光光影动画）
    this.createWindowWithSunlight(25, windowY1)
    this.createWindowWithSunlight(25, windowY2)
    this.createWindowWithSunlight(25, windowY3)
    
    // 右墙（深色木墙 - 带两个门）
    const rightWallColor = 0x4A3020 // 深棕色木墙
    
    // 右墙分三段（上、中、下）避开两个门
    // 上段（顶部到第一个门上方）
    this.add.rectangle(790, 70, 20, 140, rightWallColor).setDepth(1)
    // 中段（两个门之间）
    this.add.rectangle(790, 280, 20, 180, rightWallColor).setDepth(1)
    // 下段（第二个门下方到底部）
    this.add.rectangle(790, 540, 20, 120, rightWallColor).setDepth(1)
    
    // ========== 门1：教师办公室（顶部右侧，地图旁边） ==========
    this.officeDoorX = 780
    this.officeDoorY = 160
    
    // 浅色木门（米白色木质地毯感）
    const officeDoor = this.add.rectangle(this.officeDoorX, this.officeDoorY, 40, 80, 0xF5E6D3)
    officeDoor.setDepth(2)
    officeDoor.setStrokeStyle(3, 0xD4C4A8) // 浅棕色边框
    
    // 门上的小窗户
    const officeDoorWindow = this.add.rectangle(this.officeDoorX, this.officeDoorY - 20, 20, 15, 0x87CEEB, 0.4)
    officeDoorWindow.setDepth(2.1)
    officeDoorWindow.setStrokeStyle(1, 0x654321)
    
    // 门把手（金色）
    const officeKnob = this.add.circle(this.officeDoorX - 12, this.officeDoorY, 4, 0xFFD700)
    officeKnob.setDepth(2.5)
    
    // 门牌
    const officePlate = this.add.rectangle(this.officeDoorX, this.officeDoorY - 50, 45, 15, 0x8B7355)
    officePlate.setDepth(2.2)
    const officePlateText = this.add.text(this.officeDoorX, this.officeDoorY - 50, 'Office', {
      font: 'bold 10px Arial',
      fill: '#FFFFFF'
    })
    officePlateText.setOrigin(0.5)
    officePlateText.setDepth(2.3)
    
    // 办公室门交互提示
    this.officeDoorPrompt = this.add.text(this.officeDoorX, this.officeDoorY + 50, "Press ENTER\nfor Office", {
      font: 'bold 12px Arial',
      fill: '#FFFFFF',
      backgroundColor: '#000000',
      padding: { x: 8, y: 4 },
      align: 'center'
    })
    this.officeDoorPrompt.setOrigin(0.5)
    this.officeDoorPrompt.setDepth(200)
    this.officeDoorPrompt.setVisible(false)
    
    // ========== 门2：走廊/出口（底部右侧） ==========
    this.hallwayDoorX = 780
    this.hallwayDoorY = 480
    
    // 浅色木门
    const hallwayDoor = this.add.rectangle(this.hallwayDoorX, this.hallwayDoorY, 40, 80, 0xF5E6D3)
    hallwayDoor.setDepth(2)
    hallwayDoor.setStrokeStyle(3, 0xD4C4A8)
    
    // 门上的小窗户
    const hallwayDoorWindow = this.add.rectangle(this.hallwayDoorX, this.hallwayDoorY - 20, 20, 15, 0x87CEEB, 0.4)
    hallwayDoorWindow.setDepth(2.1)
    hallwayDoorWindow.setStrokeStyle(1, 0x654321)
    
    // 门把手
    const hallwayKnob = this.add.circle(this.hallwayDoorX - 12, this.hallwayDoorY, 4, 0xFFD700)
    hallwayKnob.setDepth(2.5)
    
    // 出口标志
    const exitSign = this.add.rectangle(this.hallwayDoorX, this.hallwayDoorY - 50, 45, 15, 0x228B22)
    exitSign.setDepth(2.2)
    const exitText = this.add.text(this.hallwayDoorX, this.hallwayDoorY - 50, 'EXIT', {
      font: 'bold 10px Arial',
      fill: '#FFFFFF'
    })
    exitText.setOrigin(0.5)
    exitText.setDepth(2.3)
    
    // 走廊门交互提示
    this.hallwayDoorPrompt = this.add.text(this.hallwayDoorX, this.hallwayDoorY + 50, "Press ENTER\nto Exit", {
      font: 'bold 12px Arial',
      fill: '#FFFFFF',
      backgroundColor: '#000000',
      padding: { x: 8, y: 4 },
      align: 'center'
    })
    this.hallwayDoorPrompt.setOrigin(0.5)
    this.hallwayDoorPrompt.setDepth(200)
    this.hallwayDoorPrompt.setVisible(false)
    
    // 保留旧变量以兼容现有代码
    this.doorX = this.hallwayDoorX
    this.doorY = this.hallwayDoorY
    this.doorPrompt = this.hallwayDoorPrompt
  }

  createSimpleBlackboard() {
    // 黑板和讲台保持在原位置（上方）
    // 黑板（前方中央）- 黑色
    this.blackboardArea = this.physics.add.staticGroup()
    const blackboard = this.add.rectangle(400, 100, 500, 120, 0x000000)
    blackboard.setDepth(3)
    // 黑板作为碰撞体
    const blackboardCollider = this.add.rectangle(400, 100, 500, 120)
    blackboardCollider.setVisible(false) // 隐藏碰撞体
    this.physics.add.existing(blackboardCollider, true) // 添加到物理世界，true表示静态
    this.blackboardArea.add(blackboardCollider)
    
    // 黑板框架（木色）
    const frame = this.add.rectangle(400, 100, 510, 130, 0x8B7355)
    frame.setDepth(2.5)
    
    // 黑板内容
    const mathText = this.add.text(400, 80, 'Math: 2 + 2 = ?', {
      font: '20px Arial',
      fill: '#FFFFFF'
    })
    mathText.setOrigin(0.5)
    mathText.setDepth(3.5)
    
    const todayText = this.add.text(400, 120, 'Today: Fractions', {
        font: '16px Arial',
      fill: '#FFFFFF'
    })
    todayText.setOrigin(0.5)
    todayText.setDepth(3.5)
    
    // 讲台（黑板前方，保持在原位置）
    const podium = this.add.rectangle(400, 180, 120, 60, 0x8B7355)
    podium.setDepth(4)
    podium.setStrokeStyle(3, 0x654321)
    // 讲台作为碰撞体
    const podiumCollider = this.add.rectangle(400, 180, 120, 60)
    podiumCollider.setVisible(false) // 隐藏碰撞体
    this.physics.add.existing(podiumCollider, true) // 添加到物理世界，true表示静态
    this.blackboardArea.add(podiumCollider)
    
    // 讲台顶部
    const podiumTop = this.add.rectangle(400, 155, 130, 15, 0xA0522D)
    podiumTop.setDepth(4.5)
    
    // 移除绿植，改为书柜和地图
    // this.createDetailedPlant(150, 100)
    // this.createDetailedPlant(650, 100)
    
    // 黑板左边：书柜书架
    this.createBookshelf(170, 100)
    
    // 黑板右边：地图
    this.createMap(630, 100)
  }

  createSimpleDesks() {
    // 3行4列的课桌布局（整体下移，避免与讲台重合）
    const deskPositions = []
    const startX = 200
    const startY = 280 // 下移80像素（从200变为280），增加与讲台的距离
    const spacingX = 140
    const spacingY = 110
    
    // 课桌碰撞组（不能走进去）
    this.deskColliders = this.physics.add.staticGroup()
    // 椅子不添加到碰撞组（可以走进去，用于对话）
    this.chairs = []
    
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const deskX = startX + col * spacingX
        const deskY = startY + row * spacingY
        
        // 创建课桌（浅黄色）- 不能走进去
        const desk = this.add.rectangle(deskX, deskY, 60, 40, 0xFFF8DC)
        desk.setStrokeStyle(2, 0xE8DCC4)
        desk.setDepth(4)
        
        // 课桌碰撞体（不能走进去）
        const deskCollider = this.add.rectangle(deskX, deskY, 60, 40)
        deskCollider.setVisible(false) // 隐藏碰撞体
        this.physics.add.existing(deskCollider, true) // 添加到物理世界，true表示静态
        this.deskColliders.add(deskCollider)
        
        // 创建椅子（桌子后面，办公室椅子形状）- 可以走进去
        this.createOfficeChair(deskX, deskY + 30)
        
        deskPositions.push({ x: deskX, y: deskY, row, col })
      }
    }
    
    this.deskPositions = deskPositions
  }

  createOfficeChair(x, y) {
    // 办公室椅子（pixel风格，带靠背）- 去掉底座灰色圆圈
    // 椅座（灰色）
    const seat = this.add.rectangle(x, y + 10, 35, 15, 0xD3D3D3)
    seat.setDepth(4)
    seat.setStrokeStyle(1, 0xB0B0B0)
    
    // 靠背（灰色，矩形）
    const backrest = this.add.rectangle(x, y - 5, 30, 20, 0xC0C0C0)
    backrest.setDepth(4)
    backrest.setStrokeStyle(1, 0xA0A0A0)
    
    // 靠背装饰（横条）
    const backrestBar1 = this.add.rectangle(x, y - 2, 28, 2, 0xA0A0A0)
    backrestBar1.setDepth(4.1)
    const backrestBar2 = this.add.rectangle(x, y + 2, 28, 2, 0xA0A0A0)
    backrestBar2.setDepth(4.1)
    
    // 椅子腿（4条，底部）
    const leg1 = this.add.rectangle(x - 12, y + 20, 4, 8, 0x808080)
    leg1.setDepth(4)
    const leg2 = this.add.rectangle(x + 12, y + 20, 4, 8, 0x808080)
    leg2.setDepth(4)
    
    // 去掉底座灰色圆圈，不再添加
    
    // 椅子不添加到碰撞组，可以走进去（用于对话）
    this.chairs.push({ seat, backrest })
  }

  createBackgroundStudents() {
    // 背景学生NPC（静态，无动画）
    this.backgroundStudents = []
    
    const deskPositions = this.deskPositions || []
    
    // 跳过玩家和主要NPC的位置
    const skipPositions = [
      { row: 2, col: 1 }, // Stan的位置
      { row: 0, col: 1 }, // Victor的位置
      { row: 0, col: 2 }  // Bailey的位置
    ]
    
    deskPositions.forEach(pos => {
      const shouldSkip = skipPositions.some(sp => sp.row === pos.row && sp.col === pos.col)
      if (shouldSkip) return
      
      const textureKey = 'student_idle_0'
      if (this.textures.exists(textureKey)) {
        // 背景学生站在椅子上（椅子在deskY + 30，椅座在y + 10，所以站在y位置）
        const student = this.add.image(pos.x, pos.y + 30, textureKey)
        student.setScale(1)
        student.setDepth(102) // 背景学生也在102层（Stan在101层，所以学生在Stan上面）
        student.clearTint()
        
        // 轻微随机朝向
        if (Math.random() > 0.7) {
          student.setFlipX(Math.random() > 0.5)
        }
        
        this.backgroundStudents.push({ sprite: student, position: pos })
      }
    })
    
    console.log(`Created ${this.backgroundStudents.length} background students`)
  }

  createPlayer() {
    // Stan站在第3行第2列（教室后方，整体下移）
    const playerX = 200 + 1 * 140 // 第2列
    const playerY = 280 + 2 * 110 + 30 // 第3行（下移80像素），站在椅子上（桌子在deskY，椅子在deskY + 30）
    
    try {
      this.player = new Player(this, playerX, playerY)
      
      // 确保Stan使用正确的纹理和动画
      if (this.textures.exists('stan_idle_0')) {
        this.player.setTexture('stan_idle_0')
        if (this.anims.exists('stan_idle')) {
          this.player.play('stan_idle')
        }
        this.player.characterId = 'stan'
        this.player.clearTint()
      }
      
      // 确保玩家可以移动
      this.player.canMove = true
      
      // 设置玩家深度（在背景学生之上，但在Victor和Bailey之下）
      this.player.setDepth(101) // Stan在101层
      if (this.player.nameText) {
        this.player.nameText.setDepth(104)
        this.player.nameText.setText('Stan')
      }
      
      // 玩家阴影
      try {
        this.playerShadow = this.add.ellipse(playerX, playerY + 15, 25, 8, 0x000000, 0.3)
        this.playerShadow.setDepth(99)
      } catch (shadowError) {
        console.warn('Shadow creation failed:', shadowError)
      }
      
      console.log('Player (Stan) created at:', playerX, playerY)
    } catch (error) {
      console.error('Error creating player:', error)
      throw error // 重新抛出，让外层catch处理
    }
  }

  createMainNPCs() {
    if (!this.npcs) {
      this.npcs = this.physics.add.group()
    }
    
    console.log('Creating Victor and Bailey NPCs...')
    console.log('Available textures:', Object.keys(this.textures.list).filter(k => k.includes('victor') || k.includes('bailey')))
    console.log('Available animations:', Object.keys(this.anims.anims.entries).filter(k => k.includes('victor') || k.includes('bailey')))
    
    try {
      // Victor - 第1行第2列（整体下移，站在椅子上）
      const victorX = 200 + 1 * 140
      const victorY = 280 + 0 * 110 + 30 // 站在椅子上（桌子在deskY，椅子在deskY + 30，所以是deskY + 30）
      
      console.log('Creating Victor at:', victorX, victorY)
      console.log('victor_idle_0 exists:', this.textures.exists('victor_idle_0'))
      console.log('victor_idle animation exists:', this.anims.exists('victor_idle'))
      
      this.victor = new NPC(this, victorX, victorY, 'victor_idle_0', 'Victor', {
        personality: 'nervous',
        dialogue: "Hi Stan... I just solved that math problem. I hope Bailey isn't too upset... She got really angry when I answered before her."
      }, 'victor')
      
      this.npcs.add(this.victor)
      this.victor.setDepth(103) // Victor在103层（Stan在101层，所以Victor在上面）
      this.victor.clearTint()
      
      // 确保名字和情绪文本也在正确位置
      if (this.victor.nameText) {
        this.victor.nameText.setDepth(104)
        this.victor.nameText.setVisible(true)
      }
      if (this.victor.emotionText) {
        this.victor.emotionText.setDepth(104)
        this.victor.emotionText.setVisible(true)
      }
      
      // 确保播放动画
      if (this.anims.exists('victor_idle')) {
        this.victor.play('victor_idle', true)
      } else {
        console.warn('victor_idle animation not found')
      }
      
      console.log('Victor created successfully at:', victorX, victorY)
      console.log('Victor texture:', this.victor.texture.key)
      console.log('Victor visible:', this.victor.visible)
      
    } catch (victorError) {
      console.error('Failed to create Victor:', victorError)
      console.error('Victor error stack:', victorError.stack)
    }
    
    try {
      // Bailey - 第1行第3列（整体下移，站在椅子上）
      const baileyX = 200 + 2 * 140
      const baileyY = 280 + 0 * 110 + 30 // 站在椅子上（桌子在deskY，椅子在deskY + 30）
      
      console.log('Creating Bailey at:', baileyX, baileyY)
      console.log('bailey_idle_0 exists:', this.textures.exists('bailey_idle_0'))
      console.log('bailey_idle animation exists:', this.anims.exists('bailey_idle'))
      
      this.bailey = new NPC(this, baileyX, baileyY, 'bailey_idle_0', 'Bailey', {
        personality: 'angry',
        dialogue: "Ugh, I can't believe I got that problem wrong. This is so frustrating! Why does Victor always have to show off?"
      }, 'bailey')
      
      this.npcs.add(this.bailey)
      this.bailey.setDepth(103) // Bailey在103层（Stan在101层，所以Bailey在上面）
      this.bailey.clearTint()
      
      // 确保名字和情绪文本也在正确位置
      if (this.bailey.nameText) {
        this.bailey.nameText.setDepth(104)
        this.bailey.nameText.setVisible(true)
      }
      if (this.bailey.emotionText) {
        this.bailey.emotionText.setDepth(104)
        this.bailey.emotionText.setVisible(true)
      }
      
      // 确保播放动画
      if (this.anims.exists('bailey_idle')) {
        this.bailey.play('bailey_idle', true)
        } else {
        console.warn('bailey_idle animation not found')
      }
      
      console.log('Bailey created successfully at:', baileyX, baileyY)
      console.log('Bailey texture:', this.bailey.texture.key)
      console.log('Bailey visible:', this.bailey.visible)
      
    } catch (baileyError) {
      console.error('Failed to create Bailey:', baileyError)
      console.error('Bailey error stack:', baileyError.stack)
    }
    
    console.log('NPCs group size:', this.npcs.children.size)
  }

  setupPhysics() {
    // 确保物理组存在
    if (!this.deskColliders) {
      this.deskColliders = this.physics.add.staticGroup()
    }
    if (!this.blackboardArea) {
      this.blackboardArea = this.physics.add.staticGroup()
    }
    if (!this.npcs) {
      this.npcs = this.physics.add.group()
    }
    
    // 玩家与课桌碰撞（课桌不能走进去）
    if (this.deskColliders && this.deskColliders.children && this.deskColliders.children.size > 0) {
      if (this.player) {
        this.physics.add.collider(this.player, this.deskColliders)
      }
      if (this.npcs && this.npcs.children && this.npcs.children.size > 0) {
        this.physics.add.collider(this.npcs, this.deskColliders)
      }
    }
    
    // 玩家与黑板/讲台碰撞（不能走上去）
    if (this.blackboardArea && this.blackboardArea.children && this.blackboardArea.children.size > 0) {
      if (this.player) {
        this.physics.add.collider(this.player, this.blackboardArea)
      }
      if (this.npcs && this.npcs.children && this.npcs.children.size > 0) {
        this.physics.add.collider(this.npcs, this.blackboardArea)
      }
    }
    
    // 玩家与世界边界碰撞
    if (this.player) {
      this.physics.world.setBounds(0, 0, 800, 600)
    }
    
    // NPC交互检测（走近时显示提示）
    if (this.player && this.npcs && this.npcs.children && this.npcs.children.size > 0) {
      this.physics.add.overlap(this.player, this.npcs, this.checkNPCProximity, null, this)
    }
  }

  setupInput() {
    // 键盘控制
    this.cursors = this.input.keyboard.createCursorKeys()
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      interact: Phaser.Input.Keyboard.KeyCodes.SPACE
    })
    
    // 回车键（用于所有门交互 - 统一规则）
    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
    
    // 测试键（T键）- 直接测试对话框
    this.testKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.T)
    
    // 血条测试键（数字键 1-5）
    this.healthTestKeys = {
      damage1: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
      damage2: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
      heal: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
      reset: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR)
    }
    
    // 交互提示（靠近NPC时显示）
    this.interactionPrompt = null
    this.nearbyNPC = null
  }

  checkNPCProximity(player, npc) {
    // 检测玩家是否靠近NPC（只用于标记，不在这里处理按键）
    const distance = Phaser.Math.Distance.Between(player.x, player.y, npc.x, npc.y)
    const interactionDistance = 50
    
    if (distance < interactionDistance) {
      // 玩家靠近NPC，显示交互提示
      if (this.nearbyNPC !== npc) {
        this.nearbyNPC = npc
        this.showInteractionPrompt(npc)
        console.log('Player near NPC:', npc.npcData?.name, 'Distance:', distance)
      }
    } else if (this.nearbyNPC === npc) {
      // 玩家离开NPC，隐藏提示
      this.hideInteractionPrompt()
      this.nearbyNPC = null
    }
  }

  showInteractionPrompt(npc) {
    if (!this.interactionPrompt) {
      this.interactionPrompt = this.add.text(npc.x, npc.y - 40, 'Press SPACE to talk', {
        font: 'bold 14px Arial',
        fill: '#FFFFFF',
        backgroundColor: '#000000',
        padding: { x: 8, y: 4 }
      })
      this.interactionPrompt.setOrigin(0.5)
      this.interactionPrompt.setDepth(200) // 最上层
    }
    this.interactionPrompt.setPosition(npc.x, npc.y - 40)
    this.interactionPrompt.setVisible(true)
    
    // 闪烁效果
    this.tweens.add({
      targets: this.interactionPrompt,
      alpha: { from: 0.5, to: 1 },
      duration: 500,
      yoyo: true,
      repeat: -1
    })
  }

  hideInteractionPrompt() {
    if (this.interactionPrompt) {
      this.interactionPrompt.setVisible(false)
      this.tweens.killTweensOf(this.interactionPrompt)
      this.interactionPrompt.setAlpha(1)
    }
  }

  showNPCInteraction(npc) {
    // 简单的NPC交互（非阻塞）
    if (!npc || !npc.npcData) {
      console.error('Invalid NPC:', npc)
      return
    }
    
    console.log('Showing NPC interaction:', npc.npcData.name)
    
    // 播放交互音效
    if (this.audioManager) {
      this.audioManager.playSound('interact')
      // NPC说话音效
      this.time.delayedCall(200, () => {
        if (this.audioManager) {
          this.audioManager.playSound('npc_talk')
        }
      })
    }
    
    // 获取NPC对话文本
    const dialogueText = npc.npcData.dialogue || 'Hello...'
    const npcName = npc.npcData.name || 'Unknown'
    
    // 获取角色ID（用于显示立绘）
    let characterId = null
    if (npc.characterId) {
      characterId = npc.characterId.toLowerCase()
    } else if (npcName) {
      characterId = npcName.toLowerCase()
    }
    
    // 使用UIScene的底部对话框系统
    const uiScene = this.scene.get('UIScene')
    if (uiScene && uiScene.showDialogue) {
      uiScene.showDialogue(npcName, dialogueText, () => {
        console.log('NPC dialogue dismissed')
        // 玩家可以继续移动
        if (this.player) {
      this.player.canMove = true
    }
      }, characterId) // 传入角色ID以显示立绘
        } else {
      console.warn('UIScene not available, using fallback')
      // 玩家可以继续移动
      if (this.player) {
        this.player.canMove = true
      }
    }
    
    // 隐藏交互提示
    this.hideInteractionPrompt()
  }

  // 已移除所有复杂的对话系统函数 - 现在使用简单的非阻塞通知系统

  unlockStoryProgress(npc, choice) {
    // 更新游戏状态
    if (!window.gameState) {
      window.gameState = {
        empathyScore: 100,
        mentalHealthScore: 100,
        currentTime: 'morning',
        storyProgress: [],
        playerName: 'Stan',
        selectedCharacter: 'stan'
      }
    }
    
    // 记录对话选择
    if (!window.gameState.storyProgress) {
      window.gameState.storyProgress = []
    }
    
    window.gameState.storyProgress.push({
      npc: npc.characterId,
      choice: choice.value,
      timestamp: Date.now()
    })
    
    console.log('Story progress updated:', window.gameState.storyProgress)
    
    // 根据选择更新分数
    if (npc.characterId === 'victor' && choice.value === 'comfort') {
      window.gameState.empathyScore = Math.min(100, (window.gameState.empathyScore || 100) + 5)
    }
  }

  update() {
    // 移除所有对话相关的阻止逻辑 - 玩家始终可以移动！
    
    // 检查N键和ESC键（用于对话控制）- 直接在ClassroomScene中检测，更可靠
    const uiScene = this.scene.get('UIScene')
    if (uiScene && uiScene.dialogueActive && uiScene.dialogueBox?.visible) {
      // 如果对话框正在显示，检测N和ESC键
      if (!this.nKey) {
        this.nKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.N)
        this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
      }
      
      if (this.nKey && Phaser.Input.Keyboard.JustDown(this.nKey)) {
        console.log('🔑 N key detected in ClassroomScene update()')
        if (uiScene.handleGlobalN) {
          uiScene.handleGlobalN(null)
        }
      }
      
      if (this.escKey && Phaser.Input.Keyboard.JustDown(this.escKey)) {
        console.log('🔑 ESC key detected in ClassroomScene update()')
        if (uiScene.handleGlobalEsc) {
          uiScene.handleGlobalEsc(null)
        }
      }
    }
    
    // 更新玩家移动（始终允许移动，除非明确设置canMove=false）
    if (this.player) {
      // 始终更新玩家移动
      if (this.player.canMove) {
      this.player.update(this.cursors, this.wasd)
      }
      this.player.clearTint()
      
      // 更新玩家阴影
      if (this.playerShadow) {
        this.playerShadow.setPosition(this.player.x, this.player.y + 15)
      }
      
      // 检查NPC交互（不再检查对话状态，直接处理）
      if (this.nearbyNPC && this.wasd && this.wasd.interact) {
        // 使用isDown而不是JustDown，因为JustDown可能在overlap回调中已经消耗了
        if (Phaser.Input.Keyboard.JustDown(this.wasd.interact)) {
          console.log('=== SPACE PRESSED - Starting NPC interaction ===')
          console.log('Nearby NPC:', this.nearbyNPC.npcData?.name)
          
          // 显示简单的NPC对话提示（非阻塞）
          this.showNPCInteraction(this.nearbyNPC)
        }
      }
      
      // 检查玩家是否靠近办公室门（顶部）
      if (this.officeDoorX && this.officeDoorY) {
        const distanceToOfficeDoor = Phaser.Math.Distance.Between(
          this.player.x, 
          this.player.y, 
          this.officeDoorX, 
          this.officeDoorY
        )
        
        if (distanceToOfficeDoor < 50) {
          // 显示办公室门交互提示
          if (this.officeDoorPrompt) {
            this.officeDoorPrompt.setVisible(true)
          }
          
          // 标记玩家靠近办公室门
          this.nearOfficeDoor = true
        } else {
          // 隐藏办公室门提示
          if (this.officeDoorPrompt) {
            this.officeDoorPrompt.setVisible(false)
          }
          this.nearOfficeDoor = false
        }
      }
      
      // 检查玩家是否靠近走廊门（底部）
      if (this.hallwayDoorX && this.hallwayDoorY) {
        const distanceToHallwayDoor = Phaser.Math.Distance.Between(
          this.player.x, 
          this.player.y, 
          this.hallwayDoorX, 
          this.hallwayDoorY
        )
        
        if (distanceToHallwayDoor < 50) {
          // 显示走廊门交互提示
          if (this.hallwayDoorPrompt) {
            this.hallwayDoorPrompt.setVisible(true)
          }
          
          // 标记玩家靠近走廊门
          this.nearHallwayDoor = true
        } else {
          // 隐藏走廊门提示
          if (this.hallwayDoorPrompt) {
            this.hallwayDoorPrompt.setVisible(false)
          }
          this.nearHallwayDoor = false
        }
      }
      
      // 统一的ENTER键处理 - 根据玩家位置决定进入哪个门
          if (this.enterKey && Phaser.Input.Keyboard.JustDown(this.enterKey)) {
        if (this.nearOfficeDoor) {
          // 播放开门音效
          if (this.audioManager) {
            this.audioManager.playSound('door_open')
          }
          this.enterTeacherOffice()
        } else if (this.nearHallwayDoor) {
          // 播放开门音效
          if (this.audioManager) {
            this.audioManager.playSound('door_open')
          }
          this.enterHallway()
        }
      }
    }
    
    // 更新NPC（Victor和Bailey的动画）
    if (this.npcs && this.npcs.children) {
    this.npcs.children.entries.forEach(npc => {
        if (npc && npc.characterId !== 'student') {
          npc.clearTint()
      if (npc.update) {
        npc.update()
          }
        }
      })
    }
    
    // 更新交互提示位置
    if (this.interactionPrompt && this.interactionPrompt.visible && this.nearbyNPC) {
      this.interactionPrompt.setPosition(this.nearbyNPC.x, this.nearbyNPC.y - 40)
    }
    
    // 血条测试快捷键（开发调试用）
    if (this.healthTestKeys) {
      // 1键 - Victor 受到 20 点伤害
      if (Phaser.Input.Keyboard.JustDown(this.healthTestKeys.damage1)) {
        if (this.victor && this.victor.damageHealth) {
          this.victor.damageHealth(20)
          console.log('Victor 受到 20 点伤害，当前血量:', this.victor.health)
        }
      }
      
      // 2键 - Bailey 受到 20 点伤害
      if (Phaser.Input.Keyboard.JustDown(this.healthTestKeys.damage2)) {
        if (this.bailey && this.bailey.damageHealth) {
          this.bailey.damageHealth(20)
          console.log('Bailey 受到 20 点伤害，当前血量:', this.bailey.health)
        }
      }
      
      // 3键 - 所有角色恢复 30 点血量
      if (Phaser.Input.Keyboard.JustDown(this.healthTestKeys.heal)) {
        if (this.victor && this.victor.healHealth) {
          this.victor.healHealth(30)
          console.log('Victor 恢复 30 点血量，当前血量:', this.victor.health)
        }
        if (this.bailey && this.bailey.healHealth) {
          this.bailey.healHealth(30)
          console.log('Bailey 恢复 30 点血量，当前血量:', this.bailey.health)
        }
      }
      
      // 4键 - 重置所有角色血量到满
      if (Phaser.Input.Keyboard.JustDown(this.healthTestKeys.reset)) {
        if (this.victor && this.victor.setHealth) {
          this.victor.setHealth(100)
          console.log('Victor 血量已重置为满')
        }
        if (this.bailey && this.bailey.setHealth) {
          this.bailey.setHealth(100)
          console.log('Bailey 血量已重置为满')
        }
      }
    }
  }

  createBookshelf(x, y) {
    // 书柜主体（棕色木色）
    const shelfWidth = 80
    const shelfHeight = 140
    const shelfBody = this.add.rectangle(x, y, shelfWidth, shelfHeight, 0x8B7355)
    shelfBody.setDepth(3.1)
    shelfBody.setStrokeStyle(2, 0x654321)
    
    // 书柜顶部和底部框架
    const topFrame = this.add.rectangle(x, y - shelfHeight/2 + 5, shelfWidth, 8, 0x654321)
    topFrame.setDepth(3.15)
    const bottomFrame = this.add.rectangle(x, y + shelfHeight/2 - 5, shelfWidth, 8, 0x654321)
    bottomFrame.setDepth(3.15)
    
    // 书柜侧边框架
    const leftFrame = this.add.rectangle(x - shelfWidth/2 + 5, y, 8, shelfHeight, 0x654321)
    leftFrame.setDepth(3.15)
    const rightFrame = this.add.rectangle(x + shelfWidth/2 - 5, y, 8, shelfHeight, 0x654321)
    rightFrame.setDepth(3.15)
    
    // 书架分隔板（分成4层）
    for (let i = 1; i < 4; i++) {
      const shelf = this.add.rectangle(x, y - shelfHeight/2 + i * (shelfHeight/4), shelfWidth - 16, 4, 0x654321)
      shelf.setDepth(3.12)
    }
    
    // 书籍（每层放一些书，不同颜色）
    const bookColors = [0x4A90E2, 0xE74C3C, 0xF39C12, 0x2ECC71, 0x9B59B6, 0x1ABC9C]
    let bookIndex = 0
    for (let layer = 0; layer < 4; layer++) {
      const layerY = y - shelfHeight/2 + 15 + layer * (shelfHeight/4)
      const booksPerLayer = 5
      for (let i = 0; i < booksPerLayer; i++) {
        const bookX = x - shelfWidth/2 + 12 + i * 11
        const book = this.add.rectangle(bookX, layerY, 8, 18, bookColors[bookIndex % bookColors.length])
        book.setDepth(3.2)
        book.setStrokeStyle(1, 0x333333)
        // 书脊装饰线条
        const bookLine = this.add.rectangle(bookX, layerY - 6, 6, 1, 0x222222, 0.6)
        bookLine.setDepth(3.21)
        bookIndex++
      }
    }
    
    // 书柜顶部装饰（可选）
    const topDecoration = this.add.rectangle(x, y - shelfHeight/2 - 3, shelfWidth + 4, 6, 0x654321)
    topDecoration.setDepth(3.16)
  }

  createMap(x, y) {
    // 地图（精细世界地图）
    const mapWidth = 120
    const mapHeight = 160 // 保持原有高度，不增大
    
    // 地图背景（米白色或浅棕色，像羊皮纸）
    const mapBg = this.add.rectangle(x, y, mapWidth, mapHeight, 0xF5E6D3)
    mapBg.setDepth(3.1)
    mapBg.setStrokeStyle(3, 0xD4C4A8)
    
    // 如果有阴影无法去除，用相同颜色覆盖地图下方的阴影区域
    // 覆盖层覆盖地图底部以及下方可能的阴影区域
    const shadowCover = this.add.rectangle(x, y + mapHeight/2 + 4, mapWidth + 4, 12, 0xF5E6D3, 1)
    shadowCover.setDepth(3.11)
    shadowCover.setStrokeStyle(0, 0x000000, 0) // 无边框
    
    // 地图标题（顶部）- 无黑色背景
    const mapTitle = this.add.text(x, y - mapHeight/2 + 10, 'WORLD MAP', {
      font: 'bold 10px Arial',
      fill: '#654321',
      align: 'center'
    })
    mapTitle.setOrigin(0.5, 0)
    mapTitle.setDepth(3.2)
    
    // ========== 精细世界地图绘制 ==========
    // 使用graphics绘制更精细的陆地板块和海洋
    
    const mapGraphics = this.add.graphics()
    mapGraphics.setDepth(3.12)
    
    // 海洋背景（整体蓝色）
    mapGraphics.fillStyle(0x4682B4, 0.7)
    mapGraphics.fillRect(x - mapWidth/2 + 4, y - mapHeight/2 + 20, mapWidth - 8, mapHeight - 40)
    
    // === 绘制主要陆地板块 ===
    
    // 1. 欧洲（左上）
    mapGraphics.fillStyle(0x228B22, 0.85)
    mapGraphics.beginPath()
    mapGraphics.moveTo(x - 45, y - 50)
    mapGraphics.lineTo(x - 35, y - 55)
    mapGraphics.lineTo(x - 25, y - 50)
    mapGraphics.lineTo(x - 20, y - 45)
    mapGraphics.lineTo(x - 25, y - 40)
    mapGraphics.lineTo(x - 40, y - 42)
    mapGraphics.closePath()
    mapGraphics.fillPath()
    
    // 2. 亚洲（中上，最大的大陆）
    mapGraphics.fillStyle(0x228B22, 0.85)
    mapGraphics.beginPath()
    mapGraphics.moveTo(x - 20, y - 45)
    mapGraphics.lineTo(x - 15, y - 50)
    mapGraphics.lineTo(x + 10, y - 55)
    mapGraphics.lineTo(x + 35, y - 50)
    mapGraphics.lineTo(x + 40, y - 45)
    mapGraphics.lineTo(x + 35, y - 35)
    mapGraphics.lineTo(x + 20, y - 30)
    mapGraphics.lineTo(x - 10, y - 32)
    mapGraphics.lineTo(x - 20, y - 38)
    mapGraphics.closePath()
    mapGraphics.fillPath()
    
    // 亚洲延伸（东南亚）
    mapGraphics.beginPath()
    mapGraphics.moveTo(x + 25, y - 25)
    mapGraphics.lineTo(x + 35, y - 30)
    mapGraphics.lineTo(x + 40, y - 25)
    mapGraphics.lineTo(x + 38, y - 20)
    mapGraphics.lineTo(x + 28, y - 22)
    mapGraphics.closePath()
    mapGraphics.fillPath()
    
    // 3. 非洲（左中）
    mapGraphics.fillStyle(0x228B22, 0.85)
    mapGraphics.beginPath()
    mapGraphics.moveTo(x - 25, y - 10)
    mapGraphics.lineTo(x - 15, y - 15)
    mapGraphics.lineTo(x - 10, y - 5)
    mapGraphics.lineTo(x - 12, y + 15)
    mapGraphics.lineTo(x - 18, y + 25)
    mapGraphics.lineTo(x - 25, y + 20)
    mapGraphics.lineTo(x - 28, y + 10)
    mapGraphics.lineTo(x - 30, y - 5)
    mapGraphics.closePath()
    mapGraphics.fillPath()
    
    // 4. 北美洲（右上）
    mapGraphics.fillStyle(0x228B22, 0.85)
    mapGraphics.beginPath()
    mapGraphics.moveTo(x + 25, y - 45)
    mapGraphics.lineTo(x + 45, y - 50)
    mapGraphics.lineTo(x + 50, y - 45)
    mapGraphics.lineTo(x + 48, y - 30)
    mapGraphics.lineTo(x + 45, y - 20)
    mapGraphics.lineTo(x + 40, y - 15)
    mapGraphics.lineTo(x + 30, y - 18)
    mapGraphics.lineTo(x + 25, y - 25)
    mapGraphics.closePath()
    mapGraphics.fillPath()
    
    // 5. 南美洲（右中下）
    mapGraphics.fillStyle(0x228B22, 0.85)
    mapGraphics.beginPath()
    mapGraphics.moveTo(x + 30, y + 5)
    mapGraphics.lineTo(x + 42, y)
    mapGraphics.lineTo(x + 45, y + 10)
    mapGraphics.lineTo(x + 43, y + 35)
    mapGraphics.lineTo(x + 38, y + 40)
    mapGraphics.lineTo(x + 32, y + 35)
    mapGraphics.lineTo(x + 28, y + 25)
    mapGraphics.lineTo(x + 28, y + 12)
    mapGraphics.closePath()
    mapGraphics.fillPath()
    
    // 6. 澳洲（右下）
    mapGraphics.fillStyle(0x228B22, 0.85)
    mapGraphics.beginPath()
    mapGraphics.moveTo(x + 20, y + 30)
    mapGraphics.lineTo(x + 35, y + 28)
    mapGraphics.lineTo(x + 38, y + 35)
    mapGraphics.lineTo(x + 35, y + 42)
    mapGraphics.lineTo(x + 28, y + 45)
    mapGraphics.lineTo(x + 22, y + 40)
    mapGraphics.closePath()
    mapGraphics.fillPath()
    
    // 7. 南极洲（底部）
    mapGraphics.fillStyle(0xC0C0C0, 0.8) // 灰色，表示冰雪覆盖
    mapGraphics.fillRect(x - 35, y + 50, 70, 12)
    
    // 海洋区域标记（用更浅的蓝色表示不同深度）
    // 大西洋（中间）
    mapGraphics.fillStyle(0x5F9EA0, 0.5)
    mapGraphics.fillRect(x - 15, y - 30, 30, 60)
    
    // 太平洋（右侧）
    mapGraphics.fillStyle(0x4682B4, 0.6)
    mapGraphics.fillRect(x + 20, y - 25, 25, 50)
    
    // 地图标记点（主要城市/地点）
    const markers = [
      { x: x - 5, y: y - 20, color: 0xFF0000, label: 'EU' }, // 欧洲
      { x: x + 15, y: y - 25, color: 0xFF0000, label: 'AS' }, // 亚洲
      { x: x - 15, y: y + 10, color: 0xFF0000, label: 'AF' }, // 非洲
      { x: x + 38, y: y - 25, color: 0xFF0000, label: 'NA' }, // 北美洲
      { x: x + 36, y: y + 25, color: 0xFFD700, label: 'SA' }, // 南美洲
      { x: x + 30, y: y + 38, color: 0xFFD700, label: 'AU' }  // 澳洲
    ]
    
    markers.forEach(marker => {
      // 标记点
      const markerPoint = this.add.circle(marker.x, marker.y, 3, marker.color)
      markerPoint.setDepth(3.13)
      // 标记连接线（向上的线）
      const markerLine = this.add.line(0, 0, marker.x, marker.y - 8, marker.x, marker.y, 0x654321, 0.8)
      markerLine.setDepth(3.12)
      markerLine.setLineWidth(1)
    })
    
    // 地图图例（底部）
    const legendBg = this.add.rectangle(x, y + mapHeight/2 - 12, mapWidth - 8, 15, 0xFFFFFF, 0.9)
    legendBg.setDepth(3.15)
    legendBg.setStrokeStyle(1, 0x8B7355)
    const legendText = this.add.text(x, y + mapHeight/2 - 12, 'Scale 1:100M', {
      font: '8px Arial',
      fill: '#654321',
      align: 'center'
    })
    legendText.setOrigin(0.5)
    legendText.setDepth(3.16)
  }

  createDetailedPlant(x, y) {
    // 精致pixel风格的绿色植物
    // 花盆（棕色，pixel风格，带边框）
    const pot = this.add.rectangle(x, y + 45, 48, 24, 0x654321)
    pot.setDepth(3.1)
    pot.setStrokeStyle(2, 0x4A3728)
    
    // 花盆边缘（顶部，pixel风格）
    const potRim = this.add.rectangle(x, y + 33, 52, 4, 0x8B7355)
    potRim.setDepth(3.15)
    potRim.setStrokeStyle(1, 0x654321)
    
    // 花盆装饰（pixel风格线条）
    for (let i = 0; i < 3; i++) {
      const potLine = this.add.rectangle(x - 12 + i * 12, y + 42, 2, 8, 0x4A3728, 0.6)
      potLine.setDepth(3.12)
    }
    
    // 植物主干（深绿色，pixel风格，矩形）
    const stem = this.add.rectangle(x, y + 20, 8, 25, 0x2F5233)
    stem.setDepth(3.2)
    stem.setStrokeStyle(1, 0x1F4A1F)
    
    // 大叶子（左侧，pixel风格，椭圆形）
    const leaf1 = this.add.ellipse(x - 12, y + 10, 20, 16, 0x228B22)
    leaf1.setDepth(3.3)
    leaf1.setStrokeStyle(1, 0x1F6B1F)
    
    // 叶脉（pixel风格线条，使用graphics绘制）
    const leaf1veinG = this.add.graphics()
    leaf1veinG.lineStyle(2, 0x1F6B1F, 0.8)
    leaf1veinG.beginPath()
    leaf1veinG.moveTo(x - 22, y + 2)
    leaf1veinG.lineTo(x - 12, y + 10)
    leaf1veinG.lineTo(x - 2, y + 18)
    leaf1veinG.strokePath()
    leaf1veinG.setDepth(3.35)
    
    // 大叶子（右侧）
    const leaf2 = this.add.ellipse(x + 12, y + 15, 20, 16, 0x228B22)
    leaf2.setDepth(3.3)
    leaf2.setStrokeStyle(1, 0x1F6B1F)
    
    // 叶脉
    const leaf2veinG = this.add.graphics()
    leaf2veinG.lineStyle(2, 0x1F6B1F, 0.8)
    leaf2veinG.beginPath()
    leaf2veinG.moveTo(x + 2, y + 7)
    leaf2veinG.lineTo(x + 12, y + 15)
    leaf2veinG.lineTo(x + 22, y + 23)
    leaf2veinG.strokePath()
    leaf2veinG.setDepth(3.35)
    
    // 顶部小叶子（左侧，浅绿色，pixel风格）
    const smallLeaf1 = this.add.ellipse(x - 8, y - 5, 14, 12, 0x32CD32)
    smallLeaf1.setDepth(3.4)
    smallLeaf1.setStrokeStyle(1, 0x228B22)
    
    // 顶部小叶子（中间）
    const smallLeaf2 = this.add.ellipse(x, y - 8, 16, 14, 0x32CD32)
    smallLeaf2.setDepth(3.4)
    smallLeaf2.setStrokeStyle(1, 0x228B22)
    
    // 顶部小叶子（右侧）
    const smallLeaf3 = this.add.ellipse(x + 8, y - 5, 14, 12, 0x32CD32)
    smallLeaf3.setDepth(3.4)
    smallLeaf3.setStrokeStyle(1, 0x228B22)
    
    // 叶子高光（pixel风格高光点）
    const highlight1 = this.add.circle(x - 10, y + 8, 3, 0x66FF66, 0.5)
    highlight1.setDepth(3.36)
    const highlight2 = this.add.circle(x + 10, y + 13, 3, 0x66FF66, 0.5)
    highlight2.setDepth(3.36)
    const highlight3 = this.add.circle(x, y - 5, 2, 0x88FF88, 0.4)
    highlight3.setDepth(3.37)
  }

  createWindowWithSunlight(x, y) {
    // 重新设计：简洁现代的窗户，与墙形成整体
    const windowWidth = 70
    const windowHeight = 90
    
    // 窗户凹槽（在墙内，形成深度感）
    const windowRecess = this.add.rectangle(x, y, windowWidth, windowHeight, 0xE8E0D6, 0.95)
    windowRecess.setDepth(1.4)
    windowRecess.setStrokeStyle(2, 0xD4C4A8)
    
    // 窗户框架（浅木色，与墙协调）
    const windowFrame = this.add.rectangle(x, y, windowWidth, windowHeight, 0xD4C4A8, 1)
    windowFrame.setDepth(1.45)
    windowFrame.setStrokeStyle(3, 0xC4B49A)
    
    // 窗外天空（简洁的渐变，不要太复杂）
    const skyTop = this.add.rectangle(x, y - 30, windowWidth - 10, 35, 0xB0D4F0, 0.85)
    skyTop.setDepth(1.46)
    const skyBottom = this.add.rectangle(x, y + 15, windowWidth - 10, 35, 0xC8E2F5, 0.85)
    skyBottom.setDepth(1.46)
    
    // 简单云朵（一两个即可）
    const cloud1 = this.add.ellipse(x - 10, y - 15, 18, 10, 0xFFFFFF, 0.9)
    cloud1.setDepth(1.47)
    const cloud2 = this.add.ellipse(x + 10, y + 5, 16, 8, 0xFFFFFF, 0.9)
    cloud2.setDepth(1.47)
    
    // 玻璃（透明，带轻微反射）
    const windowGlass = this.add.rectangle(x, y, windowWidth - 8, windowHeight - 8, 0xE0F0FF, 0.25)
    windowGlass.setDepth(1.5)
    
    // 窗户分割线（简洁的十字分割）
    const windowCrossV = this.add.rectangle(x, y, 1.5, windowHeight - 8, 0x9A8A7A, 0.6)
    windowCrossV.setDepth(1.51)
    const windowCrossH = this.add.rectangle(x, y, windowWidth - 8, 1.5, 0x9A8A7A, 0.6)
    windowCrossH.setDepth(1.51)
    
    // 窗户内框装饰（可选，增加细节）
    const innerFrame = this.add.rectangle(x, y, windowWidth - 14, windowHeight - 14, 0xFFFFFF, 0.1)
    innerFrame.setDepth(1.52)
    innerFrame.setStrokeStyle(1, 0xD4C4A8, 0.5)
    
    // 轻微的阳光反射高光（简化版，更自然）
    const reflection = this.add.rectangle(x - 15, y - 20, 25, 35, 0xFFFFFF, 0.08)
    reflection.setDepth(1.53)
    
    // 轻微的高光动画（非常微妙）
    this.tweens.add({
      targets: reflection,
      alpha: { from: 0.05, to: 0.12 },
      duration: 3000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    })
  }

  enterTeacherOffice() {
    console.log('Entering Teacher Office...')
    // 确保HallwayScene存在（教师办公室使用HallwayScene）
    if (!this.scene.get('HallwayScene')) {
      console.error('HallwayScene not found! Please check if HallwayScene is registered in main.js')
      return
    }
    
    // 清理当前场景的角色（避免带入新场景）
    this.cleanupCharacters()
    
    // 切换到教师办公室场景
    const uiScene = this.scene.get('UIScene')
    
    // 使用 start 而不是 switch，确保场景完全重新创建
    this.scene.start('HallwayScene', { fromRoom: 'classroom' })
    
    // 确保UIScene继续运行
    if (!uiScene) {
      this.scene.launch('UIScene')
    } else {
      this.scene.wake('UIScene')
    }
  }

  enterHallway() {
    console.log('Entering hallway...')
    // 确保HallwayScene存在
    if (!this.scene.get('HallwayScene')) {
      console.error('HallwayScene not found! Please check if HallwayScene is registered in main.js')
      return
    }
    
    // 清理当前场景的角色（避免带入新场景）
    this.cleanupCharacters()
    
    // 切换到走廊场景
    const uiScene = this.scene.get('UIScene')
    
    // 使用 start 而不是 switch，确保场景完全重新创建
    this.scene.start('HallwayScene', { fromRoom: 'classroom', isExit: true })
    
    // 确保UIScene继续运行
    if (!uiScene) {
      this.scene.launch('UIScene')
    } else {
      this.scene.wake('UIScene')
    }
  }
  
  cleanupCharacters() {
    // 清理所有角色，防止带入新场景
    console.log('Cleaning up characters before scene transition...')
    
    // 清理 Victor
    if (this.victor) {
      try {
        if (this.victor.nameText) this.victor.nameText.destroy()
        if (this.victor.emotionText) this.victor.emotionText.destroy()
        if (this.victor.interactPrompt) this.victor.interactPrompt.destroy()
        if (this.victor.healthBar) this.victor.healthBar.destroy()
        if (this.victor.healthBarBg) this.victor.healthBarBg.destroy()
        if (this.victor.healthBarBorder) this.victor.healthBarBorder.destroy()
        this.victor.destroy()
        this.victor = null
      } catch (e) {
        console.warn('Error cleaning up Victor:', e)
      }
    }
    
    // 清理 Bailey
    if (this.bailey) {
      try {
        if (this.bailey.nameText) this.bailey.nameText.destroy()
        if (this.bailey.emotionText) this.bailey.emotionText.destroy()
        if (this.bailey.interactPrompt) this.bailey.interactPrompt.destroy()
        if (this.bailey.healthBar) this.bailey.healthBar.destroy()
        if (this.bailey.healthBarBg) this.bailey.healthBarBg.destroy()
        if (this.bailey.healthBarBorder) this.bailey.healthBarBorder.destroy()
        this.bailey.destroy()
        this.bailey = null
      } catch (e) {
        console.warn('Error cleaning up Bailey:', e)
      }
    }
    
    // 清理 Player
    if (this.player) {
      try {
        if (this.player.nameText) this.player.nameText.destroy()
        this.player.destroy()
        this.player = null
      } catch (e) {
        console.warn('Error cleaning up Player:', e)
      }
    }
    
    // 清理背景学生
    if (this.backgroundStudents) {
      this.backgroundStudents.forEach(student => {
        try {
          if (student.sprite) student.sprite.destroy()
        } catch (e) {
          console.warn('Error cleaning up background student:', e)
        }
      })
      this.backgroundStudents = []
    }
    
    // 清理 NPCs 组
    if (this.npcs) {
      try {
        this.npcs.clear(true, true)
      } catch (e) {
        console.warn('Error clearing npcs group:', e)
      }
    }
    
    console.log('Character cleanup complete')
  }

  shutdown() {
      if (this.audioManager) {
        this.audioManager.stopBackgroundMusic()
      }
    if (this.interactionPrompt) {
      this.interactionPrompt.destroy()
      }
      }
    }
