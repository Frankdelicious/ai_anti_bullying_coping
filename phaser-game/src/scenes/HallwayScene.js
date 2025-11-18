import Phaser from 'phaser'
import Player from '../entities/Player'
import NPC from '../entities/NPC'
import AudioManager from '../systems/AudioManager'
import { InteractionScriptManager } from '../systems/InteractionScriptManager.js'

export default class HallwayScene extends Phaser.Scene {
  constructor() {
    super({ key: 'HallwayScene' })
  }

  create() {
    console.log('=== HallwayScene creating ===')
    
    // 根据进入方式决定场景类型
    const data = this.scene.settings.data || {}
    const fromRoom = data.fromRoom || 'classroom'
    const isExit = data.isExit || false
    
    if (isExit && fromRoom === 'classroom') {
      // 这是走廊/出口 - 显示坏结局
      this.showBadEnding()
      return
    }
    
    // 否则是教师办公室
    console.log('=== Creating Teacher Office ===')
    
    // 设置背景色（温暖的办公室色调）
    this.cameras.main.setBackgroundColor(0xFFF8E7) // 温暖的米黄色办公室背景
    
    // 初始化音频管理器
    try {
      this.audioManager = new AudioManager(this)
      this.audioManager.playBackgroundMusic('HallwayScene')
    } catch (audioError) {
      console.warn('Audio initialization failed:', audioError)
      this.audioManager = null
    }
    
    // 创建教师办公室环境
    this.createFloor()
    this.createWalls()
    this.createDoors()
    this.createTeacherDesk()      // 教师办公桌
    this.createBookshelf()         // 书架
    this.createFilingCabinet()     // 文件柜
    this.createOfficeChair()       // 办公椅
    this.createOfficeDetails()     // 办公室装饰
    
    // 创建玩家（Stan）
    const playerX = 400
    const playerY = 550
    this.player = new Player(this, playerX, playerY)
    
    if (this.textures.exists('stan_idle_0')) {
      this.player.setTexture('stan_idle_0')
      if (this.anims.exists('stan_idle')) {
        this.player.play('stan_idle')
      }
      this.player.characterId = 'stan'
      this.player.clearTint()
    }
    
    this.player.canMove = true
    this.player.setDepth(100)
    
    // 创建 NPCs（教师在办公室）
    this.npcs = this.physics.add.group()
    
    // 创建教师 NPC（坐在办公桌后）
    try {
      const teacherX = 400
      const teacherY = 320
      this.teacher = new NPC(this, teacherX, teacherY, 'teacher_idle_0', 'Mr. Johnson', {
        personality: 'neutral',
        dialogue: "Hello, Stan. How can I help you today?"
      }, 'teacher')
      this.npcs.add(this.teacher)
      this.teacher.setDepth(100)
      this.teacher.clearTint()
      
      // 隐藏血条（办公室场景不需要）
      if (this.teacher.healthBar) {
        this.teacher.healthBar.setVisible(false)
      }
      if (this.teacher.healthBarBg) {
        this.teacher.healthBarBg.setVisible(false)
      }
      if (this.teacher.healthBarBorder) {
        this.teacher.healthBarBorder.setVisible(false)
      }
      
      // 隐藏名字标签
      if (this.teacher.nameText) {
        this.teacher.nameText.setVisible(false)
      }
      
      // 隐藏情绪表情
      if (this.teacher.emotionText) {
        this.teacher.emotionText.setVisible(false)
      }
      
      // 添加轻微的呼吸动画（上下浮动）
      this.tweens.add({
        targets: this.teacher,
        y: teacherY + 2,
        duration: 2000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      })
      
      // 添加书本轻微摇晃动画（如果有书本的话）
      this.time.addEvent({
        delay: 5000,
        callback: () => {
          this.tweens.add({
            targets: this.teacher,
            angle: -2,
            duration: 300,
            yoyo: true,
            repeat: 1,
            ease: 'Sine.easeInOut'
          })
        },
        loop: true
      })
      
      // 确保教师有正确的纹理和动画
      if (this.textures.exists('teacher_idle_0')) {
        this.teacher.setTexture('teacher_idle_0')
        if (this.anims.exists('teacher_idle')) {
          this.teacher.play('teacher_idle')
        }
      }
      
      console.log('Teacher NPC created in office:', this.teacher)
      console.log('Teacher visible:', this.teacher.visible)
      console.log('Teacher position:', this.teacher.x, this.teacher.y)
    } catch (error) {
      console.warn('Failed to create Teacher:', error)
    }
    
    // 不创建 Victor 和 Bailey - 他们只在教室场景
    // 办公室场景只有教师
    this.victor = null
    this.bailey = null
    
    // 初始化互动脚本管理器（简化版，只用于教师）
    try {
      this.interactionScriptManager = new InteractionScriptManager(this)
      
      // 只注册玩家和教师
      if (this.player) {
        this.interactionScriptManager.registerCharacter('stan', this.player)
      }
      if (this.teacher) {
        this.interactionScriptManager.registerCharacter('teacher', this.teacher)
      }
      
      // 移除对抗场景的监听（办公室不需要）
      this.events.on('story-progress-changed', (sceneId) => {
        console.log('HallwayScene (Office): Story progress changed:', sceneId)
        if (this.interactionScriptManager && (
          sceneId === 'path_a_immediate_outcome' || 
          sceneId === 'path_c_immediate_outcome'
        )) {
          // 执行选择后的互动脚本
          this.interactionScriptManager.executeScript(sceneId).then((executed) => {
            if (executed) {
              console.log('Path outcome interaction script executed:', sceneId)
            }
          })
        }
      })
      
      console.log('InteractionScriptManager initialized in HallwayScene')
    } catch (interactionError) {
      console.warn('HallwayScene InteractionScriptManager initialization failed:', interactionError)
    }
    
    // 创建碰撞组
    this.colliders = this.physics.add.staticGroup()
    this.setupPhysics()
    
    // 键盘控制
    this.cursors = this.input.keyboard.createCursorKeys()
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      interact: Phaser.Input.Keyboard.KeyCodes.SPACE
    })
    
    // ENTER键（用于进入教室）
    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
    
    // 确保UIScene已启动并保持活跃
    const uiScene = this.scene.get('UIScene')
    if (!uiScene) {
      this.scene.launch('UIScene')
      console.log('UIScene launched in HallwayScene')
    } else {
      this.scene.wake('UIScene')
      console.log('UIScene woken up in HallwayScene')
    }
    
    // 确保状态栏显示（延迟一点，等待UIScene初始化）
    this.time.delayedCall(300, () => {
      const ui = this.scene.get('UIScene')
      if (ui) {
        if (ui.statusBar) {
          ui.statusBar.setVisible(true)
          ui.statusBar.setDepth(30000)
          console.log('✅ Status bar forced visible in HallwayScene')
        }
        if (ui.empathyBar) {
          ui.empathyBar.setVisible(true)
          ui.empathyBar.setDepth(30002)
        }
        if (ui.mentalHealthBar) {
          ui.mentalHealthBar.setVisible(true)
          ui.mentalHealthBar.setDepth(30002)
        }
      }
    })
    
    console.log('HallwayScene created successfully')
  }

  applyConfrontationDamage() {
    // Bailey 在走廊对抗中推搡和欺负 Victor
    if (this.victor && this.victor.damageHealth) {
      console.log('🎬 Hallway confrontation: Bailey pushes Victor and knocks down notebook!')
      
      // Victor 受到额外的 25 点伤害（推搡 + 心理伤害）
      this.victor.damageHealth(25)
      console.log('💥 Victor takes 25 damage from confrontation! Current health:', this.victor.health)
      
      // Victor 显示悲伤/恐惧情绪
      if (this.victor.setEmotion) {
        this.victor.setEmotion('sad')
      }
      
      // 播放受击音效（如果有）
      if (this.audioManager) {
        this.audioManager.playSound('hit')
      }
      
      // 添加视觉效果：Victor 抖动表示被推
      this.tweens.add({
        targets: this.victor,
        x: this.victor.x - 10,
        duration: 100,
        yoyo: true,
        repeat: 1
      })
      
      // Victor 闪烁表示受伤
      this.tweens.add({
        targets: this.victor,
        alpha: 0.4,
        duration: 150,
        yoyo: true,
        repeat: 2,
        onComplete: () => {
          this.victor.setAlpha(1)
        }
      })
      
      // Bailey 显示愤怒情绪（如果还没有）
      if (this.bailey && this.bailey.setEmotion) {
        this.bailey.setEmotion('angry')
      }
    }
  }

  createFloor() {
    // 浅米色瓷砖地板（参考图片）
    const floorColor = 0xF5E6D3
    const floorBg = this.add.graphics()
    floorBg.fillStyle(floorColor, 1)
    floorBg.fillRect(0, 0, 800, 600)
    floorBg.setDepth(0)
    
    // 添加瓷砖网格线（pixel风格）
    for (let y = 0; y < 600; y += 32) {
      const line = this.add.rectangle(400, y, 800, 1, 0xE8DCC4, 0.5)
      line.setDepth(0.5)
    }
    for (let x = 0; x < 800; x += 32) {
      const line = this.add.rectangle(x, 300, 1, 600, 0xE8DCC4, 0.5)
      line.setDepth(0.5)
    }
  }

  createWalls() {
    const wallColor = 0xFFFFFF // 白色墙壁
    const baseboardColor = 0xFFF8DC // 浅黄色踢脚线
    
    // 上墙
    const topWall = this.add.rectangle(400, 10, 800, 20, wallColor)
    topWall.setDepth(1)
    const topBaseboard = this.add.rectangle(400, 18, 800, 4, baseboardColor)
    topBaseboard.setDepth(1.1)
    
    // 下墙
    const bottomWall = this.add.rectangle(400, 590, 800, 20, wallColor)
    bottomWall.setDepth(1)
    const bottomBaseboard = this.add.rectangle(400, 582, 800, 4, baseboardColor)
    bottomBaseboard.setDepth(1.1)
    
    // 左墙
    const leftWall = this.add.rectangle(10, 300, 20, 600, wallColor)
    leftWall.setDepth(1)
    const leftBaseboard = this.add.rectangle(18, 300, 4, 600, baseboardColor)
    leftBaseboard.setDepth(1.1)
    
    // 右墙
    const rightWall = this.add.rectangle(790, 300, 20, 600, wallColor)
    rightWall.setDepth(1)
    const rightBaseboard = this.add.rectangle(782, 300, 4, 600, baseboardColor)
    rightBaseboard.setDepth(1.1)
  }

  createDoors() {
    // 左侧门（通往教室）- 可交互
    const leftDoorX = 50
    const leftDoorY = 300  // 调整到中间位置，更易接近
    this.classroomDoor = this.add.rectangle(leftDoorX, leftDoorY, 40, 80, 0x8B7355)
    this.classroomDoor.setDepth(2)
    
    // 门上的小窗户
    const doorWindow = this.add.rectangle(leftDoorX, leftDoorY - 20, 20, 15, 0x87CEEB, 0.3)
    doorWindow.setDepth(2.1)
    
    // 门把手
    this.classroomDoorHandle = this.add.circle(leftDoorX - 12, leftDoorY, 3, 0xFFD700)
    this.classroomDoorHandle.setDepth(2.2)
    
    // 门前的地垫
    const mat = this.add.rectangle(leftDoorX, leftDoorY + 50, 50, 30, 0x8B7355)
    mat.setDepth(2)
    const matCenter = this.add.rectangle(leftDoorX, leftDoorY + 50, 40, 20, 0xF5E6D3)
    matCenter.setDepth(2.1)
    
    // 教室门标签
    const doorLabel = this.add.text(leftDoorX, leftDoorY - 50, '📚 Classroom', {
      font: 'bold 12px Arial',
      fill: '#333333',
      backgroundColor: '#FFFFFF',
      padding: { x: 5, y: 2 }
    })
    doorLabel.setOrigin(0.5)
    doorLabel.setDepth(2.3)
    
    // 交互提示（初始隐藏，改为ENTER）
    this.classroomDoorPrompt = this.add.text(leftDoorX, leftDoorY + 60, '📚 Classroom\nPress ENTER to enter', {
      font: 'bold 12px Arial',
      fill: '#FFFFFF',
      backgroundColor: '#000000',
      padding: { x: 8, y: 4 },
      align: 'center'
    })
    this.classroomDoorPrompt.setOrigin(0.5)
    this.classroomDoorPrompt.setDepth(200)
    this.classroomDoorPrompt.setVisible(false)
    
    // 右侧门（其他房间）
    const rightDoorX = 750
    const rightDoorY = 100
    const door2 = this.add.rectangle(rightDoorX, rightDoorY, 40, 80, 0x8B7355)
    door2.setDepth(2)
    
    const doorWindow2 = this.add.rectangle(rightDoorX, rightDoorY - 20, 20, 15, 0x87CEEB, 0.3)
    doorWindow2.setDepth(2.1)
    
    const doorHandle2 = this.add.circle(rightDoorX + 12, rightDoorY, 3, 0xFFD700)
    doorHandle2.setDepth(2.2)
    
    const mat2 = this.add.rectangle(rightDoorX, rightDoorY + 50, 50, 30, 0x8B7355)
    mat2.setDepth(2)
    const matCenter2 = this.add.rectangle(rightDoorX, rightDoorY + 50, 40, 20, 0xF5E6D3)
    matCenter2.setDepth(2.1)
  }

  createTeacherDesk() {
    // 教师办公桌（房间中央偏后）
    this.desks = this.physics.add.staticGroup()
    const deskX = 400
    const deskY = 280
    const deskWidth = 180
    const deskHeight = 90
    
    // 桌面（深棕色木质）
    const deskTop = this.add.rectangle(deskX, deskY, deskWidth, deskHeight, 0x654321)
    deskTop.setDepth(4)
    deskTop.setStrokeStyle(3, 0x4A3020)
    
    // 桌面高光（木纹效果）
    const deskHighlight = this.add.rectangle(deskX, deskY - 5, deskWidth - 10, 20, 0x8B5A3C, 0.3)
    deskHighlight.setDepth(4.1)
    
    // 桌腿（4条）
    const legColor = 0x4A3020
    this.add.rectangle(deskX - 70, deskY + 40, 10, 30, legColor).setDepth(3.5)
    this.add.rectangle(deskX + 70, deskY + 40, 10, 30, legColor).setDepth(3.5)
    this.add.rectangle(deskX - 70, deskY - 40, 10, 30, legColor).setDepth(3.5)
    this.add.rectangle(deskX + 70, deskY - 40, 10, 30, legColor).setDepth(3.5)
      
      // 添加碰撞体
    const deskCollider = this.add.rectangle(deskX, deskY, deskWidth, deskHeight)
    deskCollider.setVisible(false)
    this.physics.add.existing(deskCollider, true)
    this.desks.add(deskCollider)
    
    // 桌上物品
    // 笔筒
    this.add.rectangle(deskX - 60, deskY - 20, 15, 20, 0x8B4513).setDepth(5)
    // 笔（在笔筒里）
    this.add.rectangle(deskX - 58, deskY - 25, 2, 15, 0x0000FF).setDepth(5.1)
    this.add.rectangle(deskX - 62, deskY - 23, 2, 13, 0xFF0000).setDepth(5.1)
    
    // 书本堆（3本）
    this.add.rectangle(deskX + 50, deskY - 15, 40, 8, 0x8B0000).setDepth(5)
    this.add.rectangle(deskX + 52, deskY - 22, 38, 8, 0x006400).setDepth(5.1)
    this.add.rectangle(deskX + 48, deskY - 29, 42, 8, 0x00008B).setDepth(5.2)
    
    // 笔记本/文件 - 已移除白色桌子
    
    // 咖啡杯
    const cupX = deskX + 20
    const cupY = deskY + 20
    this.add.circle(cupX, cupY, 8, 0x8B4513).setDepth(5)
    this.add.circle(cupX, cupY - 2, 7, 0xD2691E).setDepth(5.1)
    // 杯子把手
    this.add.arc(cupX + 8, cupY, 5, 270, 90, false, 0x8B4513).setDepth(5)
    this.add.arc(cupX + 8, cupY, 4, 270, 90, false, 0xD2691E).setDepth(5.1)
  }

  createBookshelf() {
    // 大书架（右侧墙壁，参考图书馆书架）
    const bookshelfX = 680
    const bookshelfY = 280
    const shelfWidth = 180
    const shelfHeight = 400
    
    // 确保colliders组存在
    if (!this.colliders) {
      this.colliders = this.physics.add.staticGroup()
    }
    
    // 书架背板（深棕色木质）
    const backboard = this.add.rectangle(bookshelfX, bookshelfY, shelfWidth, shelfHeight, 0x6B4423)
    backboard.setDepth(2)
    backboard.setStrokeStyle(3, 0x3E2723)
    
    // 书架框架（两侧）
    const leftFrame = this.add.rectangle(bookshelfX - shelfWidth/2 + 8, bookshelfY, 16, shelfHeight, 0x8B6F47)
    leftFrame.setDepth(2.1)
    leftFrame.setStrokeStyle(2, 0x654321)
    
    const rightFrame = this.add.rectangle(bookshelfX + shelfWidth/2 - 8, bookshelfY, 16, shelfHeight, 0x8B6F47)
    rightFrame.setDepth(2.1)
    rightFrame.setStrokeStyle(2, 0x654321)
    
    // 书架隔板（5层）
    for (let i = 0; i < 6; i++) {
      const shelfY = bookshelfY - shelfHeight/2 + 15 + i * 70
      const shelf = this.add.rectangle(bookshelfX, shelfY, shelfWidth - 20, 8, 0x8B6F47)
      shelf.setDepth(2.2)
      shelf.setStrokeStyle(2, 0x654321)
    }
    
    // 书籍（多层多本，颜色丰富）
    const bookColors = [
      0x8B0000, 0x00008B, 0x006400, 0x8B4513, 0x483D8B,
      0xB8860B, 0x8B008B, 0x556B2F, 0x8B4789, 0x2F4F4F
    ]
    
    for (let row = 0; row < 5; row++) {
      const shelfY = bookshelfY - shelfHeight/2 + 50 + row * 70
      const booksPerRow = 6 + (row % 2) // 6或7本书，错开
      
      for (let i = 0; i < booksPerRow; i++) {
        const bookW = 18 + Math.random() * 8 // 不同宽度
        const bookH = 45 + Math.random() * 15 // 不同高度
        const bookX = bookshelfX - shelfWidth/2 + 25 + i * 25
        const book = this.add.rectangle(bookX, shelfY, bookW, bookH, bookColors[(row * booksPerRow + i) % bookColors.length])
        book.setDepth(2.3)
        book.setStrokeStyle(1, 0x000000)
        
        // 书脊细节
        const spineColor = Phaser.Display.Color.IntegerToColor(bookColors[(row * booksPerRow + i) % bookColors.length])
        const darkerSpine = Phaser.Display.Color.GetColor(
          Math.max(0, spineColor.red - 30),
          Math.max(0, spineColor.green - 30),
          Math.max(0, spineColor.blue - 30)
        )
        this.add.rectangle(bookX, shelfY, 2, bookH - 4, darkerSpine).setDepth(2.4)
        
        // 书页边缘（白色）
        this.add.rectangle(bookX, shelfY + bookH/2 - 2, bookW - 2, 2, 0xFFF8DC).setDepth(2.4)
      }
    }
    
    // 顶部装饰（奖杯或装饰品）
    const trophy = this.add.circle(bookshelfX, bookshelfY - shelfHeight/2 - 10, 12, 0xFFD700)
    trophy.setDepth(2.5)
    trophy.setStrokeStyle(2, 0xB8860B)
    
    // 书架碰撞体
    const bookshelfCollider = this.add.rectangle(bookshelfX, bookshelfY, shelfWidth, shelfHeight)
    bookshelfCollider.setVisible(false)
    this.physics.add.existing(bookshelfCollider, true)
    this.colliders.add(bookshelfCollider)
  }

  createFilingCabinet() {
    // 文件柜（左侧墙边，避免与其他物体重叠）
    const cabinetX = 120
    const cabinetY = 250
    const cabinetWidth = 70
    const cabinetHeight = 110
    
    // 文件柜主体（灰色金属）
    const cabinet = this.add.rectangle(cabinetX, cabinetY, cabinetWidth, cabinetHeight, 0x808080)
    cabinet.setDepth(3)
    cabinet.setStrokeStyle(2, 0x606060)
    
    // 3个抽屉
    for (let i = 0; i < 3; i++) {
      const drawerY = cabinetY - 35 + i * 35
      // 抽屉边缘
      this.add.rectangle(cabinetX, drawerY, cabinetWidth - 4, 30, 0x909090).setDepth(3.1)
      // 抽屉把手
      this.add.rectangle(cabinetX, drawerY, 20, 4, 0x000000).setDepth(3.2)
    }
    
    // 添加碰撞体
    if (!this.colliders) {
      this.colliders = this.physics.add.staticGroup()
    }
    const cabinetCollider = this.add.rectangle(cabinetX, cabinetY, cabinetWidth, cabinetHeight)
    cabinetCollider.setVisible(false)
    this.physics.add.existing(cabinetCollider, true)
    this.colliders.add(cabinetCollider)
  }

  createOfficeChair() {
    // 办公椅（桌子后方，教师坐在上面）
    const chairX = 400
    const chairY = 330
    
    // 椅座（黑色皮质）
    const seat = this.add.rectangle(chairX, chairY, 45, 40, 0x1C1C1C)
    seat.setDepth(4)
    seat.setStrokeStyle(2, 0x000000)
    
    // 椅背（高背椅）
    const backrest = this.add.rectangle(chairX, chairY - 40, 50, 60, 0x2C2C2C)
    backrest.setDepth(4)
    backrest.setStrokeStyle(2, 0x000000)
    
    // 椅背高光
    this.add.rectangle(chairX - 10, chairY - 45, 10, 50, 0x3C3C3C, 0.5).setDepth(4.1)
    
    // 扶手
    this.add.rectangle(chairX - 25, chairY + 5, 8, 30, 0x1C1C1C).setDepth(4)
    this.add.rectangle(chairX + 25, chairY + 5, 8, 30, 0x1C1C1C).setDepth(4)
    
    // 底座（五星脚）
    const baseY = chairY + 25
    this.add.circle(chairX, baseY, 8, 0x000000).setDepth(3.9)
    // 5个轮子
    for (let i = 0; i < 5; i++) {
      const angle = (i * 72) * Math.PI / 180
      const wheelX = chairX + Math.cos(angle) * 20
      const wheelY = baseY + Math.sin(angle) * 20
      this.add.circle(wheelX, wheelY, 4, 0x404040).setDepth(3.9)
    }
  }

  createOfficeDetails() {
    // 办公室装饰元素
    
    // 墙上挂钟（上方中央）
    const clockX = 400
    const clockY = 80
    this.add.circle(clockX, clockY, 20, 0x2C2C2C).setDepth(2)
    this.add.circle(clockX, clockY, 18, 0xFFFFFF).setDepth(2.1)
    // 时针和分针
    this.add.rectangle(clockX, clockY - 8, 2, 10, 0x000000).setDepth(2.2)
    this.add.rectangle(clockX + 6, clockY, 10, 2, 0x000000).setDepth(2.2)
    // 钟表数字（12, 3, 6, 9）
    this.add.text(clockX, clockY - 10, '12', { font: '8px Arial', fill: '#000' }).setOrigin(0.5).setDepth(2.2)
    
    // 盆栽植物（左前角，不与文件柜重叠）
    const plantX = 200
    const plantY = 450
    // 花盆
    this.add.rectangle(plantX, plantY + 20, 30, 35, 0x8B4513).setDepth(3)
    // 植物（绿色）
    this.add.circle(plantX, plantY, 25, 0x228B22).setDepth(3.1)
    this.add.circle(plantX - 10, plantY - 10, 15, 0x32CD32).setDepth(3.2)
    this.add.circle(plantX + 10, plantY - 10, 15, 0x32CD32).setDepth(3.2)
    
    // 地毯（桌子前方，不与玩家位置重叠）
    const rugX = 400
    const rugY = 450
    this.add.rectangle(rugX, rugY, 180, 100, 0x8B0000, 0.3).setDepth(1)
    this.add.rectangle(rugX, rugY, 170, 90, 0xA52A2A, 0.4).setDepth(1.1)
    
    // 文凭/证书（左墙上）
    const diplomaX = 200
    const diplomaY = 150
    this.add.rectangle(diplomaX, diplomaY, 80, 60, 0xFFFFFF).setDepth(2)
    this.add.rectangle(diplomaX, diplomaY, 80, 60, 0x000000, 0).setStrokeStyle(3, 0x8B4513).setDepth(2.1)
    this.add.text(diplomaX, diplomaY - 10, 'DIPLOMA', { font: 'bold 8px Arial', fill: '#000' }).setOrigin(0.5).setDepth(2.2)
    this.add.text(diplomaX, diplomaY + 5, 'Education', { font: '6px Arial', fill: '#666' }).setOrigin(0.5).setDepth(2.2)
  }

  createDetails() {
    // 保留原有方法，但现在为空
    // 大部分细节已经在 createOfficeDetails 中创建
  }

  setupPhysics() {
    // 玩家与办公桌碰撞
    if (this.desks && this.desks.children) {
      this.physics.add.collider(this.player, this.desks)
      if (this.npcs && this.npcs.children) {
        this.physics.add.collider(this.npcs, this.desks)
      }
    }
    
    // 玩家与其他碰撞体碰撞
    if (this.colliders && this.colliders.children) {
      this.physics.add.collider(this.player, this.colliders)
      if (this.npcs && this.npcs.children) {
        this.physics.add.collider(this.npcs, this.colliders)
      }
    }
    
    // 玩家与世界边界碰撞
    this.physics.world.setBounds(0, 0, 800, 600)
  }

  update() {
    if (this.player && this.player.canMove) {
      this.player.update(this.cursors, this.wasd)
      this.player.clearTint()
      
      // 检测是否接近教室门
      if (this.classroomDoor) {
        const doorX = 50
        const doorY = 300
        const distance = Phaser.Math.Distance.Between(
          this.player.x, this.player.y,
          doorX, doorY
        )
        
        if (distance < 60) {
          // 显示交互提示（改为ENTER）
          if (this.classroomDoorPrompt) {
            this.classroomDoorPrompt.setText('📚 Classroom\nPress ENTER to enter')
            this.classroomDoorPrompt.setVisible(true)
            this.classroomDoorPrompt.setPosition(doorX, doorY + 60)
          }
          
          // 检查是否按ENTER键进入教室（不是SPACE）
          if (this.enterKey && Phaser.Input.Keyboard.JustDown(this.enterKey)) {
            this.enterClassroom()
          }
        } else {
          // 隐藏交互提示
          if (this.classroomDoorPrompt) {
            this.classroomDoorPrompt.setVisible(false)
          }
        }
      }
      
      // 检测是否接近教师
      if (this.teacher && !this.isDialogueActive) {
        const distance = Phaser.Math.Distance.Between(
          this.player.x, this.player.y,
          this.teacher.x, this.teacher.y
        )
        
        if (distance < 80) {
          // 显示交互提示
          if (!this.teacherPrompt) {
            this.teacherPrompt = this.add.text(this.teacher.x, this.teacher.y - 50, 'Press SPACE to talk', {
              font: 'bold 14px Arial',
              fill: '#FFFFFF',
              backgroundColor: '#000000',
              padding: { x: 10, y: 5 }
            })
            this.teacherPrompt.setOrigin(0.5)
            this.teacherPrompt.setDepth(200)
          }
          this.teacherPrompt.setVisible(true)
          
          // 检查SPACE键
          if (this.wasd.interact && Phaser.Input.Keyboard.JustDown(this.wasd.interact)) {
            this.startTeacherDialogue()
          }
        } else {
          // 隐藏提示
          if (this.teacherPrompt) {
            this.teacherPrompt.setVisible(false)
          }
        }
      }
    }
    
    // 更新NPC
    if (this.npcs && this.npcs.children) {
      this.npcs.children.entries.forEach(npc => {
        if (npc && npc.update) {
          npc.update()
        }
      })
    }
  }

  startTeacherDialogue() {
    console.log('Starting dialogue with teacher...')
    this.isDialogueActive = true
    
    // 隐藏交互提示
    if (this.teacherPrompt) {
      this.teacherPrompt.setVisible(false)
    }
    
    // 禁止玩家移动
    if (this.player) {
      this.player.canMove = false
    }
    
    // 获取UIScene
    const uiScene = this.scene.get('UIScene')
    if (!uiScene) {
      console.warn('UIScene not found!')
      return
    }
    
    // 教师对话内容
    const teacherDialogue = [
      "So, you came to report Bailey's behavior?",
      "Look, kids will be kids. That's just boys being boys.",
      "Victor needs to toughen up. This kind of thing builds character."
    ]
    
    // 显示教师对话
    uiScene.showDialogue('Mr. Johnson', teacherDialogue, () => {
      // 对话结束后，显示决策选项
      this.showTeacherDecisionChoices()
    }, 'teacher')
  }
  
  showTeacherDecisionChoices() {
    console.log('Showing teacher decision choices...')
    
    const uiScene = this.scene.get('UIScene')
    if (!uiScene) {
      console.warn('UIScene not found!')
      this.isDialogueActive = false
      if (this.player) this.player.canMove = true
      return
    }
    
    // 问题文本
    const questionText = "The teacher refuses to help you. He said \"That's boys being boys\". How would you react?"
    
    // 两个选项 - 显示在对话框旁边
    const choices = [
      {
        text: "Accept the teacher's claim and continue your life"
      },
      {
        text: "Find another teacher or communicate with counselor"
      }
    ]
    
    // 显示选择框，并在回调中处理选择
    uiScene.showChoices(questionText, choices, (selectedChoice, index) => {
      console.log('Choice selected:', index, selectedChoice)
      
      // 隐藏选择框和对话框
      uiScene.hideChoices()
      uiScene.hideDialogue()
      
      // 根据选择调用相应的处理函数
      if (index === 0) {
        // 第一个选项：Accept the teacher's claim
        this.handleTeacherDecision1()
      } else if (index === 1) {
        // 第二个选项：Find another teacher or communicate with counselor
        this.handleTeacherDecision2()
      }
    })
  }
  
  handleTeacherDecision1() {
    console.log('Player chose Decision 1: Accept teacher\'s claim')
    
    // 增加30点empathy points（但导致坏结局）
    if (window.gameState) {
      window.gameState.empathyScore += 30
      if (window.gameState.empathyScore > 100) window.gameState.empathyScore = 100
    }
    
    // 更新UI
    const uiScene = this.scene.get('UIScene')
    if (uiScene && uiScene.updateScores) {
      uiScene.updateScores(
        window.gameState?.empathyScore || 0,
        window.gameState?.mentalHealthScore || 100,
        window.gameState?.moralJudgementScore || 0
      )
    }
    
    // 确保玩家不被冻结（恢复移动能力）
    this.isDialogueActive = false
    if (this.player) {
      this.player.canMove = true
    }
    
    // 延迟一下，确保UI清理完成后再显示坏结局
    this.time.delayedCall(100, () => {
      console.log('Calling showBadEnding...')
      this.showBadEnding()
    })
  }
  
  handleTeacherDecision2() {
    console.log('Player chose Decision 2: Find another teacher/counselor')
    
    // 增加同理心分数
    if (window.gameState) {
      window.gameState.empathyScore += 25
      if (window.gameState.empathyScore > 100) window.gameState.empathyScore = 100
    }
    
    // 更新UI
    const uiScene = this.scene.get('UIScene')
    if (uiScene && uiScene.updateScores) {
      uiScene.updateScores(
        window.gameState?.empathyScore || 0,
        window.gameState?.mentalHealthScore || 100,
        window.gameState?.moralJudgementScore || 0
      )
    }
    
    // 确保玩家不被冻结（恢复移动能力）
    this.isDialogueActive = false
    if (this.player) {
      this.player.canMove = true
    }
    
    // 延迟一下，确保UI清理完成后再显示好结局
    this.time.delayedCall(100, () => {
      console.log('Calling showGoodEnding...')
      this.showGoodEnding()
    })
  }

  enterClassroom() {
    console.log('Entering classroom from office...')
    
    // 清理当前场景的角色（避免带入新场景）
    this.cleanupCharacters()
    
    // 播放音效（如果有）
    if (this.audioManager) {
      try {
        this.audioManager.playSound('interact')
      } catch (e) {
        console.warn('Audio play failed:', e)
      }
    }
    
    // 切换到教室场景
    const uiScene = this.scene.get('UIScene')
    
    // 使用 start 而不是 switch，确保场景完全重新创建
    this.scene.start('ClassroomScene', { fromRoom: 'office' })
    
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
    
    // 清理 Teacher
    if (this.teacher) {
      try {
        if (this.teacher.nameText) this.teacher.nameText.destroy()
        if (this.teacher.emotionText) this.teacher.emotionText.destroy()
        if (this.teacher.interactPrompt) this.teacher.interactPrompt.destroy()
        if (this.teacher.healthBar) this.teacher.healthBar.destroy()
        if (this.teacher.healthBarBg) this.teacher.healthBarBg.destroy()
        if (this.teacher.healthBarBorder) this.teacher.healthBarBorder.destroy()
        this.teacher.destroy()
        this.teacher = null
      } catch (e) {
        console.warn('Error cleaning up Teacher:', e)
      }
    }
    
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

  showBadEnding() {
    console.log('=== Showing Bad Ending ===')
    
    // 先显示互动场景（书本和讲台）
    this.showBadEndingInteraction()
  }

  showBadEndingInteraction() {
    console.log('=== Showing Bad Ending Interaction ===')
    
    // 清除所有当前场景的元素（避免绿色边框和斜线等元素显示）
    this.children.removeAll()
    
    // 隐藏UIScene的所有UI元素（避免遮挡）
    const uiScene = this.scene.get('UIScene')
    if (uiScene) {
      // 隐藏底部背景（黄色/米白色背景）
      if (uiScene.bottomWoodBackground) {
        uiScene.bottomWoodBackground.setVisible(false)
      }
      // 隐藏对话框
      if (uiScene.dialogueBox) {
        uiScene.dialogueBox.setVisible(false)
      }
      // 隐藏选择框
      if (uiScene.choiceBox) {
        uiScene.choiceBox.setVisible(false)
      }
      // 隐藏所有对话相关元素
      if (uiScene.dialogueName) {
        uiScene.dialogueName.setVisible(false)
      }
      if (uiScene.dialogueText) {
        uiScene.dialogueText.setVisible(false)
      }
      if (uiScene.continuePrompt) {
        uiScene.continuePrompt.setVisible(false)
      }
      // 隐藏左下角的控制提示（WASD/SPACE等）
      if (uiScene.controlsBox) {
        uiScene.controlsBox.setVisible(false)
      }
      if (uiScene.controlsText) {
        uiScene.controlsText.setVisible(false)
      }
    }
    
    // 黑色背景（黑暗的屏幕）
    this.cameras.main.setBackgroundColor(0x000000)
    
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    // 创建神圣的温柔光束（透明，有开关闪烁效果）
    const lightGraphics = this.add.graphics()
    this.badEndingLightGraphics = lightGraphics
    
    // 创建闪烁动画的光束
    const createLightBeam = (alpha) => {
      lightGraphics.clear()
      lightGraphics.fillStyle(0xFFF8DC, alpha) // 温柔的米白色光
      // 创建更柔和的光束（从顶部中心向下，更宽更柔和）
      lightGraphics.beginPath()
      lightGraphics.moveTo(width / 2, 0) // 顶部中心
      lightGraphics.lineTo(width / 2 - 200, height / 2 - 30) // 左下
      lightGraphics.lineTo(width / 2 + 200, height / 2 - 30) // 右下
      lightGraphics.closePath()
      lightGraphics.fillPath()
      
      // 添加光晕效果（更柔和的外层光）
      lightGraphics.fillStyle(0xFFF8DC, alpha * 0.3)
      lightGraphics.beginPath()
      lightGraphics.moveTo(width / 2, 0)
      lightGraphics.lineTo(width / 2 - 250, height / 2 - 20)
      lightGraphics.lineTo(width / 2 + 250, height / 2 - 20)
      lightGraphics.closePath()
      lightGraphics.fillPath()
    }
    
    // 初始显示
    createLightBeam(0.4)
    lightGraphics.setDepth(10)
    lightGraphics.setScrollFactor(0)
    
    // 创建闪烁动画（温柔地开关）
    this.tweens.add({
      targets: { alpha: 0.4 },
      alpha: 0.6,
      duration: 2000,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
      onUpdate: (tween) => {
        createLightBeam(tween.targets[0].alpha)
      }
    })
    
    // 创建T字型讲台（类似圣经讲台）
    const podiumX = width / 2
    const podiumY = height / 2
    const podiumBaseWidth = 100
    const podiumBaseHeight = 60
    const podiumTopWidth = 140
    const podiumTopHeight = 20
    const podiumStandHeight = 80
    
    // 讲台底座（T字的下半部分）
    const podiumBase = this.add.rectangle(podiumX, podiumY + 20, podiumBaseWidth, podiumBaseHeight, 0x654321, 1)
    podiumBase.setDepth(20)
    podiumBase.setScrollFactor(0)
    podiumBase.setStrokeStyle(3, 0x4A3020)
    
    // 讲台支柱（T字的中间部分）
    const podiumStand = this.add.rectangle(podiumX, podiumY - 10, 20, podiumStandHeight, 0x5C3317, 1)
    podiumStand.setDepth(21)
    podiumStand.setScrollFactor(0)
    podiumStand.setStrokeStyle(2, 0x4A3020)
    
    // 讲台顶部（T字的上半部分，放书的地方）
    const podiumTop = this.add.rectangle(podiumX, podiumY - 50, podiumTopWidth, podiumTopHeight, 0x8B5A3C, 1)
    podiumTop.setDepth(22)
    podiumTop.setScrollFactor(0)
    podiumTop.setStrokeStyle(3, 0x654321)
    
    // 讲台顶部装饰（让顶部看起来更精致）
    const podiumTopEdge = this.add.rectangle(podiumX, podiumY - 60, podiumTopWidth - 10, 3, 0xFFD700, 0.8)
    podiumTopEdge.setDepth(23)
    podiumTopEdge.setScrollFactor(0)
    
    // 创建书本（在讲台上）
    const bookX = podiumX
    const bookY = podiumY - 20
    const bookWidth = 60
    const bookHeight = 40
    
    // 书本主体（深红色/棕色）
    const book = this.add.rectangle(bookX, bookY, bookWidth, bookHeight, 0x8B4513, 1)
    book.setDepth(30)
    book.setScrollFactor(0)
    book.setStrokeStyle(2, 0x654321)
    book.setInteractive({ useHandCursor: true })
    
    // 书本装饰（书脊线）
    const bookSpine = this.add.rectangle(bookX, bookY, 3, bookHeight, 0x5C3317, 1)
    bookSpine.setDepth(31)
    bookSpine.setScrollFactor(0)
    
    // 书本标题区域（金色装饰）
    const bookTitle = this.add.rectangle(bookX, bookY - 10, bookWidth - 10, 8, 0xFFD700, 0.6)
    bookTitle.setDepth(31)
    bookTitle.setScrollFactor(0)
    
    // 书本高光效果（让它在光下更明显）
    const bookHighlight = this.add.rectangle(bookX - 15, bookY - 15, 20, 15, 0xFFFFFF, 0.2)
    bookHighlight.setDepth(32)
    bookHighlight.setScrollFactor(0)
    
    // 鼠标悬停效果
    book.on('pointerover', () => {
      book.setFillStyle(0xA0522D, 1) // 稍微亮一点
      book.setScale(1.1) // 稍微放大
    })
    book.on('pointerout', () => {
      book.setFillStyle(0x8B4513, 1)
      book.setScale(1.0)
    })
    
    // 点击书本显示文本
    book.on('pointerdown', () => {
      console.log('Book clicked')
      this.showBookText()
    })
    
    // 保存引用以便后续使用
    this.badEndingBook = book
    this.badEndingPodiumBase = podiumBase
    this.badEndingPodiumStand = podiumStand
    this.badEndingPodiumTop = podiumTop
  }

  showBookText() {
    console.log('=== Showing Book Text ===')
    
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    // 隐藏书本和讲台
    if (this.badEndingBook) {
      this.badEndingBook.setVisible(false)
    }
    if (this.badEndingPodiumBase) {
      this.badEndingPodiumBase.setVisible(false)
    }
    if (this.badEndingPodiumStand) {
      this.badEndingPodiumStand.setVisible(false)
    }
    if (this.badEndingPodiumTop) {
      this.badEndingPodiumTop.setVisible(false)
    }
    if (this.badEndingLightGraphics) {
      this.badEndingLightGraphics.setVisible(false)
    }
    
    // 创建半透明黑色背景（让文本更清晰）
    const textBg = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8)
    textBg.setDepth(100)
    textBg.setScrollFactor(0)
    
    // 显示教育文本
    const educationText = `Sometimes doing nothing feels easier — but silence can also cause harm.

When bullying happens, ignoring it doesn't make it stop.

Even if you feel scared or unsure, you can always take a safe step: talk to a teacher, school counselor, or another trusted adult.

Bystanders have power. Choosing to speak up or seek help can protect others — and yourself — from lasting harm.`
    
    const textDisplay = this.add.text(width / 2, height / 2, educationText, {
      font: '18px Arial',
      fill: '#FFFFFF',
      align: 'center',
      wordWrap: { width: width - 100 },
      lineSpacing: 10
    })
    textDisplay.setOrigin(0.5)
    textDisplay.setDepth(101)
    textDisplay.setScrollFactor(0)
    
    // Next按钮
    const nextButton = this.add.rectangle(width / 2, height - 100, 150, 50, 0x8B7355, 1)
    nextButton.setStrokeStyle(3, 0x654321)
    nextButton.setDepth(101)
    nextButton.setScrollFactor(0)
    nextButton.setInteractive({ useHandCursor: true })
    
    const nextText = this.add.text(width / 2, height - 100, 'Next', {
      font: 'bold 20px Arial',
      fill: '#FFFFFF'
    })
    nextText.setOrigin(0.5)
    nextText.setDepth(102)
    nextText.setScrollFactor(0)
    
    // 鼠标悬停效果
    nextButton.on('pointerover', () => {
      nextButton.setFillStyle(0xA0826D, 1)
    })
    nextButton.on('pointerout', () => {
      nextButton.setFillStyle(0x8B7355, 1)
    })
    
    // 点击Next按钮，显示bad ending图片
    nextButton.on('pointerdown', () => {
      console.log('Next button clicked, showing bad ending image')
      // 清除当前元素
      this.children.removeAll()
      // 显示bad ending图片
      this.showBadEndingImage()
    })
  }

  showBadEndingImage() {
    console.log('=== Showing Bad Ending Image ===')
    
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    // 黑色背景
    this.cameras.main.setBackgroundColor(0x000000)
    
    // 显示 badending.png 图片（全屏，居中）
    // 检查图片是否已加载
    if (this.textures.exists('badending')) {
      const badEndingImage = this.add.image(width / 2, height / 2, 'badending')
      badEndingImage.setDepth(1000) // 提高深度，确保在背景之上
      badEndingImage.setScrollFactor(0) // 固定到相机
      
      // 调整图片大小以适应屏幕，保持纵横比
      const imageScale = Math.min(width / badEndingImage.width, height / badEndingImage.height)
      badEndingImage.setScale(imageScale)
      
      console.log('Bad ending image displayed:', {
        x: badEndingImage.x,
        y: badEndingImage.y,
        scale: imageScale,
        width: badEndingImage.width,
        height: badEndingImage.height,
        visible: badEndingImage.visible,
        depth: badEndingImage.depth
      })
    } else {
      console.error('Bad ending texture not found! Available textures:', Object.keys(this.textures.list))
      // 如果图片未加载，显示错误信息
      const errorText = this.add.text(width / 2, height / 2, 'Image not loaded\nbadending.png', {
        font: 'bold 24px Arial',
        fill: '#FF0000',
        align: 'center'
      })
      errorText.setOrigin(0.5)
      errorText.setDepth(1000)
    }
    
    // 底部按钮区域（使用非常高的深度，确保在所有UI元素之上）
    const buttonY = height - 80
    const buttonSpacing = 200
    const buttonWidth = 180
    const buttonHeight = 50
    
    // Exit 按钮
    const exitButton = this.add.rectangle(width / 2 - buttonSpacing / 2, buttonY, buttonWidth, buttonHeight, 0x8B7355, 1)
    exitButton.setStrokeStyle(3, 0x654321)
    exitButton.setDepth(50000) // 非常高的深度，确保在所有UI元素之上
    exitButton.setScrollFactor(0) // 固定到相机
    exitButton.setInteractive({ useHandCursor: true })
    
    const exitText = this.add.text(width / 2 - buttonSpacing / 2, buttonY, 'Exit', {
      font: 'bold 20px Arial',
      fill: '#FFFFFF'
    })
    exitText.setOrigin(0.5)
    exitText.setDepth(50001)
    exitText.setScrollFactor(0)
    
    // 鼠标悬停效果
    exitButton.on('pointerover', () => {
      exitButton.setFillStyle(0xA0826D, 1)
    })
    exitButton.on('pointerout', () => {
      exitButton.setFillStyle(0x8B7355, 1)
    })
    
    // 点击事件
    exitButton.on('pointerdown', () => {
      console.log('Exit button clicked')
      // 返回主菜单
      this.scene.start('MenuScene')
    })
    
    // Use 30 points to start over 按钮
    const restartButton = this.add.rectangle(width / 2 + buttonSpacing / 2, buttonY, buttonWidth, buttonHeight, 0x8B7355, 1)
    restartButton.setStrokeStyle(3, 0x654321)
    restartButton.setDepth(50000) // 非常高的深度
    restartButton.setScrollFactor(0) // 固定到相机
    restartButton.setInteractive({ useHandCursor: true })
    
    const restartText = this.add.text(width / 2 + buttonSpacing / 2, buttonY, 'Use 30 points\nto start over', {
      font: 'bold 16px Arial',
      fill: '#FFFFFF',
      align: 'center'
    })
    restartText.setOrigin(0.5)
    restartText.setDepth(50001)
    restartText.setScrollFactor(0)
    
    // 鼠标悬停效果
    restartButton.on('pointerover', () => {
      restartButton.setFillStyle(0xA0826D, 1)
    })
    restartButton.on('pointerout', () => {
      restartButton.setFillStyle(0x8B7355, 1)
    })
    
    // 点击事件
    restartButton.on('pointerdown', () => {
      console.log('Restart button clicked - using 30 points')
      
      // 检查是否有足够的empathy points
      if (window.gameState && window.gameState.empathyScore >= 30) {
        // 扣除30点
        window.gameState.empathyScore -= 30
        
        // 通知 UIScene 更新分数
        const uiScene = this.scene.get('UIScene')
        if (uiScene && uiScene.updateEmpathyScore) {
          uiScene.updateEmpathyScore(window.gameState.empathyScore)
        }
        
        // 重新开始游戏
        this.scene.start('ClassroomScene', { showOpeningNarration: true })
      } else {
        console.warn('Not enough empathy points to restart')
        // 显示提示信息
        const warningText = this.add.text(width / 2, buttonY - 80, 'Not enough empathy points!', {
          font: 'bold 18px Arial',
          fill: '#FF0000'
        })
        warningText.setOrigin(0.5)
        warningText.setDepth(50002)
        warningText.setScrollFactor(0)
        
        // 3秒后消失
        this.time.delayedCall(3000, () => {
          warningText.destroy()
        })
      }
    })
  }

  showGoodEnding() {
    console.log('=== Showing Good Ending ===')
    
    // 先显示互动场景（书本和讲台）
    this.showGoodEndingInteraction()
  }

  showGoodEndingInteraction() {
    console.log('=== Showing Good Ending Interaction ===')
    
    // 清除所有当前场景的元素
    this.children.removeAll()
    
    // 隐藏UIScene的所有UI元素（避免遮挡）
    const uiScene = this.scene.get('UIScene')
    if (uiScene) {
      if (uiScene.bottomWoodBackground) {
        uiScene.bottomWoodBackground.setVisible(false)
      }
      if (uiScene.dialogueBox) {
        uiScene.dialogueBox.setVisible(false)
      }
      if (uiScene.choiceBox) {
        uiScene.choiceBox.setVisible(false)
      }
      if (uiScene.dialogueName) {
        uiScene.dialogueName.setVisible(false)
      }
      if (uiScene.dialogueText) {
        uiScene.dialogueText.setVisible(false)
      }
      if (uiScene.continuePrompt) {
        uiScene.continuePrompt.setVisible(false)
      }
      if (uiScene.controlsBox) {
        uiScene.controlsBox.setVisible(false)
      }
      if (uiScene.controlsText) {
        uiScene.controlsText.setVisible(false)
      }
    }
    
    // 黑色背景（黑暗的屏幕）
    this.cameras.main.setBackgroundColor(0x000000)
    
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    // 创建神圣的温柔光束（透明，有开关闪烁效果）
    const lightGraphics = this.add.graphics()
    this.goodEndingLightGraphics = lightGraphics
    
    // 创建闪烁动画的光束
    const createLightBeam = (alpha) => {
      lightGraphics.clear()
      lightGraphics.fillStyle(0xFFF8DC, alpha) // 温柔的米白色光
      // 创建更柔和的光束（从顶部中心向下，更宽更柔和）
      lightGraphics.beginPath()
      lightGraphics.moveTo(width / 2, 0) // 顶部中心
      lightGraphics.lineTo(width / 2 - 200, height / 2 - 30) // 左下
      lightGraphics.lineTo(width / 2 + 200, height / 2 - 30) // 右下
      lightGraphics.closePath()
      lightGraphics.fillPath()
      
      // 添加光晕效果（更柔和的外层光）
      lightGraphics.fillStyle(0xFFF8DC, alpha * 0.3)
      lightGraphics.beginPath()
      lightGraphics.moveTo(width / 2, 0)
      lightGraphics.lineTo(width / 2 - 250, height / 2 - 20)
      lightGraphics.lineTo(width / 2 + 250, height / 2 - 20)
      lightGraphics.closePath()
      lightGraphics.fillPath()
    }
    
    // 初始显示
    createLightBeam(0.4)
    lightGraphics.setDepth(10)
    lightGraphics.setScrollFactor(0)
    
    // 创建闪烁动画（温柔地开关）
    this.tweens.add({
      targets: { alpha: 0.4 },
      alpha: 0.6,
      duration: 2000,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
      onUpdate: (tween) => {
        createLightBeam(tween.targets[0].alpha)
      }
    })
    
    // 创建T字型讲台（类似圣经讲台）
    const podiumX = width / 2
    const podiumY = height / 2
    const podiumBaseWidth = 100
    const podiumBaseHeight = 60
    const podiumTopWidth = 140
    const podiumTopHeight = 20
    const podiumStandHeight = 80
    
    // 讲台底座（T字的下半部分）
    const podiumBase = this.add.rectangle(podiumX, podiumY + 20, podiumBaseWidth, podiumBaseHeight, 0x654321, 1)
    podiumBase.setDepth(20)
    podiumBase.setScrollFactor(0)
    podiumBase.setStrokeStyle(3, 0x4A3020)
    
    // 讲台支柱（T字的中间部分）
    const podiumStand = this.add.rectangle(podiumX, podiumY - 10, 20, podiumStandHeight, 0x5C3317, 1)
    podiumStand.setDepth(21)
    podiumStand.setScrollFactor(0)
    podiumStand.setStrokeStyle(2, 0x4A3020)
    
    // 讲台顶部（T字的上半部分，放书的地方）
    const podiumTop = this.add.rectangle(podiumX, podiumY - 50, podiumTopWidth, podiumTopHeight, 0x8B5A3C, 1)
    podiumTop.setDepth(22)
    podiumTop.setScrollFactor(0)
    podiumTop.setStrokeStyle(3, 0x654321)
    
    // 讲台顶部装饰（让顶部看起来更精致）
    const podiumTopEdge = this.add.rectangle(podiumX, podiumY - 60, podiumTopWidth - 10, 3, 0xFFD700, 0.8)
    podiumTopEdge.setDepth(23)
    podiumTopEdge.setScrollFactor(0)
    
    // 创建书本（在讲台顶部）
    const bookX = podiumX
    const bookY = podiumY - 50
    const bookWidth = 50
    const bookHeight = 35
    
    // 书本主体（深棕色，在神圣的光下）
    const book = this.add.rectangle(bookX, bookY, bookWidth, bookHeight, 0x8B4513, 1)
    book.setDepth(30)
    book.setScrollFactor(0)
    book.setStrokeStyle(2, 0x654321)
    book.setInteractive({ useHandCursor: true })
    
    // 书本装饰（书脊线）
    const bookSpine = this.add.rectangle(bookX, bookY, 3, bookHeight, 0x5C3317, 1)
    bookSpine.setDepth(31)
    bookSpine.setScrollFactor(0)
    
    // 书本标题区域（金色装饰，在神圣光下更明显）
    const bookTitle = this.add.rectangle(bookX, bookY - 8, bookWidth - 8, 6, 0xFFD700, 0.8)
    bookTitle.setDepth(31)
    bookTitle.setScrollFactor(0)
    
    // 书本高光效果（在神圣光下更明显）
    const bookHighlight = this.add.rectangle(bookX - 12, bookY - 12, 18, 12, 0xFFFFFF, 0.3)
    bookHighlight.setDepth(32)
    bookHighlight.setScrollFactor(0)
    
    // 鼠标悬停效果
    book.on('pointerover', () => {
      book.setFillStyle(0xA0522D, 1)
      book.setScale(1.1)
    })
    book.on('pointerout', () => {
      book.setFillStyle(0x8B4513, 1)
      book.setScale(1.0)
    })
    
    // 点击书本显示文本
    book.on('pointerdown', () => {
      console.log('Good ending book clicked')
      this.showGoodBookText()
    })
    
    // 保存引用以便后续使用
    this.goodEndingBook = book
    this.goodEndingPodiumBase = podiumBase
    this.goodEndingPodiumStand = podiumStand
    this.goodEndingPodiumTop = podiumTop
  }

  showGoodBookText() {
    console.log('=== Showing Good Book Text ===')
    
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    // 隐藏书本和讲台
    if (this.goodEndingBook) {
      this.goodEndingBook.setVisible(false)
    }
    if (this.goodEndingPodiumBase) {
      this.goodEndingPodiumBase.setVisible(false)
    }
    if (this.goodEndingPodiumStand) {
      this.goodEndingPodiumStand.setVisible(false)
    }
    if (this.goodEndingPodiumTop) {
      this.goodEndingPodiumTop.setVisible(false)
    }
    if (this.goodEndingLightGraphics) {
      this.goodEndingLightGraphics.setVisible(false)
    }
    
    // 创建半透明黑色背景（让文本更清晰）
    const textBg = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8)
    textBg.setDepth(100)
    textBg.setScrollFactor(0)
    
    // 显示教育文本（好结局的正面信息）
    const educationText = `You chose to speak up and seek help.

Your courage made a difference. Victor received the support he needed, and the bullying stopped.

By taking action, you showed that bystanders have power. Your empathy and willingness to help protected someone from lasting harm.

Remember: it's never too late to do the right thing.`
    
    const textDisplay = this.add.text(width / 2, height / 2, educationText, {
      font: '18px Arial',
      fill: '#FFFFFF',
      align: 'center',
      wordWrap: { width: width - 100 },
      lineSpacing: 10
    })
    textDisplay.setOrigin(0.5)
    textDisplay.setDepth(101)
    textDisplay.setScrollFactor(0)
    
    // Next按钮
    const nextButton = this.add.rectangle(width / 2, height - 100, 150, 50, 0x4A90E2, 1)
    nextButton.setStrokeStyle(3, 0x2E5C8A)
    nextButton.setDepth(101)
    nextButton.setScrollFactor(0)
    nextButton.setInteractive({ useHandCursor: true })
    
    const nextText = this.add.text(width / 2, height - 100, 'Next', {
      font: 'bold 20px Arial',
      fill: '#FFFFFF'
    })
    nextText.setOrigin(0.5)
    nextText.setDepth(102)
    nextText.setScrollFactor(0)
    
    // 鼠标悬停效果
    nextButton.on('pointerover', () => {
      nextButton.setFillStyle(0x5BA3FF, 1)
    })
    nextButton.on('pointerout', () => {
      nextButton.setFillStyle(0x4A90E2, 1)
    })
    
    // 点击Next按钮，显示good ending图片
    nextButton.on('pointerdown', () => {
      console.log('Next button clicked, showing good ending image')
      // 清除当前元素
      this.children.removeAll()
      // 显示good ending图片
      this.showGoodEndingImage()
    })
  }

  showGoodEndingImage() {
    console.log('=== Showing Good Ending Image ===')
    
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    // 黑色背景
    this.cameras.main.setBackgroundColor(0x000000)
    
    // 显示 goodending.png 图片（全屏，居中）
    if (this.textures.exists('goodending')) {
      const goodEndingImage = this.add.image(width / 2, height / 2, 'goodending')
      goodEndingImage.setDepth(1000)
      goodEndingImage.setScrollFactor(0)
      
      const imageScale = Math.min(width / goodEndingImage.width, height / goodEndingImage.height)
      goodEndingImage.setScale(imageScale)
      
      console.log('Good ending image displayed')
    } else {
      console.error('Good ending texture not found!')
      const errorText = this.add.text(width / 2, height / 2, 'Image not loaded\ngoodending.png', {
        font: 'bold 24px Arial',
        fill: '#FF0000',
        align: 'center'
      })
      errorText.setOrigin(0.5)
      errorText.setDepth(1000)
    }
    
    // 只有Exit按钮（好结局）
    const buttonY = height - 80
    const buttonWidth = 180
    const buttonHeight = 50
    
    const exitButton = this.add.rectangle(width / 2, buttonY, buttonWidth, buttonHeight, 0x4A90E2, 1)
    exitButton.setStrokeStyle(3, 0x2E5C8A)
    exitButton.setDepth(50000)
    exitButton.setScrollFactor(0)
    exitButton.setInteractive({ useHandCursor: true })
    
    const exitText = this.add.text(width / 2, buttonY, 'Exit', {
      font: 'bold 20px Arial',
      fill: '#FFFFFF'
    })
    exitText.setOrigin(0.5)
    exitText.setDepth(50001)
    exitText.setScrollFactor(0)
    
    // 鼠标悬停效果
    exitButton.on('pointerover', () => {
      exitButton.setFillStyle(0x5BA3FF, 1)
    })
    exitButton.on('pointerout', () => {
      exitButton.setFillStyle(0x4A90E2, 1)
    })
    
    // 点击事件
    exitButton.on('pointerdown', () => {
      console.log('Exit button clicked')
      this.scene.start('MenuScene')
    })
  }

  shutdown() {
    if (this.audioManager) {
      this.audioManager.stopBackgroundMusic()
    }
  }
}