import Phaser from 'phaser'
import Player from '../entities/Player'
import NPC from '../entities/NPC'
import AudioManager from '../systems/AudioManager'

export default class SchoolScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SchoolScene' })
  }

  create() {
    // 初始化音频管理器
    try {
      this.audioManager = new AudioManager(this)
      this.audioManager.playBackgroundMusic('SchoolScene')
    } catch (audioError) {
      console.warn('Audio initialization failed:', audioError)
      this.audioManager = null
    }

    // 创建学校外景环境（类似Stardew Valley风格）
    this.createSkyBackground()
    this.createGrassBase()
    this.createPaths()
    this.createSchoolBuilding()
    this.createVegetation()
    this.createDecorativeElements()
    
    // 创建玩家
    this.player = new Player(this, 400, 500)
    
    // 创建 NPCs
    this.npcs = this.physics.add.group()
    
    // 创建碰撞组
    this.colliders = this.physics.add.staticGroup()
    this.createColliders()
    
    // 碰撞检测
    this.physics.add.collider(this.player, this.colliders)
    this.physics.add.collider(this.npcs, this.colliders)
    
    // 交互检测
    this.physics.add.overlap(this.player, this.npcs, this.handleNPCInteraction, null, this)
    
    // 键盘控制
    this.cursors = this.input.keyboard.createCursorKeys()
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      interact: Phaser.Input.Keyboard.KeyCodes.SPACE
    })
    
    // 场景标签
    const sceneLabel = this.add.container(20, 20)
    const labelBg = this.add.rectangle(0, 0, 300, 40, 0x000000, 0.7)
    const labelText = this.add.text(10, 0, '🏫 School Grounds', {
      font: 'bold 14px Arial',
      fill: '#FFD700'
    })
    sceneLabel.add([labelBg, labelText])
    
    // 玩家阴影
    this.playerShadow = this.add.ellipse(400, 515, 25, 8, 0x000000, 0.3)
    this.playerShadow.setDepth(this.player.depth - 1)
    
    // 确保UIScene已启动
    if (!this.scene.get('UIScene')) {
      this.scene.launch('UIScene')
    }
    
    console.log('SchoolScene created successfully')
  }

  createSkyBackground() {
    // 创建天空渐变背景
    const gradient = this.add.graphics()
    try {
      gradient.fillGradientStyle(0x87CEEB, 0x87CEEB, 0xB0E0E6, 0xB0E0E6, 1)
      gradient.fillRect(0, 0, 800, 600)
    } catch (error) {
      // 后备方案：使用纯色
      gradient.fillStyle(0x87CEEB, 1)
      gradient.fillRect(0, 0, 800, 600)
    }
    gradient.setDepth(0)
  }

  createGrassBase() {
    // 创建基础草地
    for (let y = 0; y < 600; y += 32) {
      for (let x = 0; x < 800; x += 32) {
        // 随机选择草地变体
        const variant = Math.random() > 0.1 ? 'grass' : 'grass_flowers'
        if (this.textures.exists(variant)) {
          const tile = this.add.image(x + 16, y + 16, variant)
          tile.setOrigin(0.5, 0.5)
          tile.setDepth(1)
        } else {
          // 后备方案：使用矩形
          const tile = this.add.rectangle(x + 16, y + 16, 32, 32, 0x90EE90)
          tile.setDepth(1)
        }
      }
    }
  }

  createPaths() {
    // 创建从入口到学校的主要路径
    const pathWidth = 64
    
    // 主路径（从底部到学校）
    for (let y = 450; y < 600; y += 32) {
      for (let x = 368; x < 432; x += 32) {
        const tile = this.add.image(x, y, 'sidewalk')
        tile.setOrigin(0.5, 0.5)
        tile.setDepth(2)
      }
    }
    
    // 横向路径（连接不同区域）
    for (let x = 300; x < 500; x += 32) {
      const tile = this.add.image(x, 450, 'sidewalk')
      tile.setOrigin(0.5, 0.5)
      tile.setDepth(2)
    }
    
    // 通往侧门的路径
    for (let x = 50; x < 200; x += 32) {
      const tile = this.add.image(x, 350, 'stone_path')
      tile.setOrigin(0.5, 0.5)
      tile.setDepth(2)
    }
  }

  createSchoolBuilding() {
    const buildingX = 400
    const buildingY = 200
    const buildingWidth = 400
    const buildingHeight = 300
    
    // 建筑主体（砖墙）
    for (let y = buildingY - buildingHeight / 2; y < buildingY + buildingHeight / 2; y += 32) {
      for (let x = buildingX - buildingWidth / 2; x < buildingX + buildingWidth / 2; x += 32) {
        if (this.textures.exists('brick_wall')) {
          const wall = this.add.image(x, y, 'brick_wall')
          wall.setOrigin(0.5, 0.5)
          wall.setDepth(3)
        } else {
          const wall = this.add.rectangle(x, y, 32, 32, 0xC19A6B)
          wall.setDepth(3)
        }
      }
    }
    
    // 屋顶
    const roofWidth = buildingWidth + 100
    const roofHeight = 60
    const roofY = buildingY - buildingHeight / 2 - roofHeight / 2
    
    for (let y = 0; y < roofHeight; y += 32) {
      for (let x = buildingX - roofWidth / 2; x < buildingX + roofWidth / 2; x += 32) {
        if (this.textures.exists('roof_tile')) {
          const roof = this.add.image(x, roofY + y, 'roof_tile')
          roof.setOrigin(0.5, 0.5)
          roof.setDepth(4)
        }
      }
    }
    
    // 窗户（正面）
    const windowSpacing = 120
    for (let i = 0; i < 3; i++) {
      const windowX = buildingX - windowSpacing + i * windowSpacing
      const windowY = buildingY - 50
      
      if (this.textures.exists('school_window')) {
        const window = this.add.image(windowX, windowY, 'school_window')
        window.setOrigin(0.5, 0.5)
        window.setDepth(5)
      }
    }
    
    // 大门（中央）
    if (this.textures.exists('school_door')) {
      const door = this.add.image(buildingX, buildingY + 80, 'school_door')
      door.setOrigin(0.5, 1)
      door.setDepth(5)
      
      // 大门交互区域（可点击进入）
      door.setInteractive({ useHandCursor: true })
      door.on('pointerdown', () => {
        this.enterSchool()
      })
      
      // 提示文字
      this.doorPrompt = this.add.text(buildingX, buildingY + 120, '按SPACE进入', {
        font: '12px Arial',
        fill: '#FFFFFF',
        backgroundColor: '#000000',
        padding: { x: 5, y: 3 }
      })
      this.doorPrompt.setOrigin(0.5, 0.5)
      this.doorPrompt.setDepth(10)
      this.doorPrompt.setVisible(false)
    }
    
    // 添加碰撞体（建筑外墙）
    this.colliders.create(buildingX - buildingWidth / 2, buildingY, 10, buildingHeight).setDepth(10)
    this.colliders.create(buildingX + buildingWidth / 2, buildingY, 10, buildingHeight).setDepth(10)
    this.colliders.create(buildingX, buildingY - buildingHeight / 2, buildingWidth, 10).setDepth(10)
    // 底部留门，不添加完整碰撞
    this.colliders.create(buildingX - 60, buildingY + buildingHeight / 2, 60, 10).setDepth(10)
    this.colliders.create(buildingX + 60, buildingY + buildingHeight / 2, 140, 10).setDepth(10)
  }

  createVegetation() {
    // 树木（周围）
    const treePositions = [
      { x: 100, y: 150, type: 'tree_big' },
      { x: 700, y: 150, type: 'tree_big' },
      { x: 150, y: 300, type: 'tree_small' },
      { x: 650, y: 300, type: 'tree_small' },
      { x: 100, y: 500, type: 'tree_small' },
      { x: 700, y: 500, type: 'tree_small' }
    ]
    
    treePositions.forEach(pos => {
      if (this.textures.exists(pos.type)) {
        const tree = this.add.image(pos.x, pos.y, pos.type)
        tree.setOrigin(0.5, 1)
        tree.setDepth(6)
        
        // 树木碰撞
        this.colliders.create(pos.x, pos.y, 32, 32).setDepth(10)
      }
    })
    
    // 灌木丛
    const bushPositions = [
      { x: 200, y: 400 },
      { x: 600, y: 400 },
      { x: 250, y: 550 },
      { x: 550, y: 550 }
    ]
    
    bushPositions.forEach(pos => {
      if (this.textures.exists('bush')) {
        const bush = this.add.image(pos.x, pos.y, 'bush')
        bush.setOrigin(0.5, 0.5)
        bush.setDepth(5)
      }
    })
    
    // 花朵装饰
    for (let i = 0; i < 15; i++) {
      const x = Math.random() * 800
      const y = 150 + Math.random() * 400
      
      // 避免放在路径和建筑上
      if ((x < 300 || x > 500) && (y < 450 || y > 500)) {
        if (this.textures.exists('flower')) {
          const flower = this.add.image(x, y, 'flower')
          flower.setOrigin(0.5, 0.5)
          flower.setDepth(4)
          
          // 轻微动画
          this.tweens.add({
            targets: flower,
            y: flower.y + 2,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          })
        }
      }
    }
  }

  createDecorativeElements() {
    // 路灯
    const lampPositions = [
      { x: 250, y: 400 },
      { x: 550, y: 400 }
    ]
    
    lampPositions.forEach(pos => {
      if (this.textures.exists('street_lamp')) {
        const lamp = this.add.image(pos.x, pos.y, 'street_lamp')
        lamp.setOrigin(0.5, 1)
        lamp.setDepth(7)
      }
    })
    
    // 长椅
    const benchPositions = [
      { x: 200, y: 450 },
      { x: 600, y: 450 }
    ]
    
    benchPositions.forEach(pos => {
      if (this.textures.exists('bench')) {
        const bench = this.add.image(pos.x, pos.y, 'bench')
        bench.setOrigin(0.5, 0.5)
        bench.setDepth(5)
      }
    })
    
    // 垃圾桶
    if (this.textures.exists('trash_bin')) {
      const trash = this.add.image(750, 500, 'trash_bin')
      trash.setOrigin(0.5, 0.5)
      trash.setDepth(5)
    }
    
    // 标志牌
    if (this.textures.exists('sign_post')) {
      const sign = this.add.image(400, 520, 'sign_post')
      sign.setOrigin(0.5, 1)
      sign.setDepth(7)
    }
    
    // 围栏（学校边界）
    for (let x = 0; x < 800; x += 32) {
      if (this.textures.exists('fence')) {
        const fence = this.add.image(x, 580, 'fence')
        fence.setOrigin(0.5, 0.5)
        fence.setDepth(5)
      }
    }
  }

  createColliders() {
    // 边界碰撞（已在上面的方法中创建部分）
    // 这里可以添加更多静态碰撞体
  }

  handleNPCInteraction(player, npc) {
    if (Phaser.Input.Keyboard.JustDown(this.wasd.interact)) {
      if (this.audioManager) {
        this.audioManager.playSound('interact')
      }
      this.showDialogue(npc.npcData)
    }
  }

  showDialogue(npcData) {
    this.player.canMove = false
    if (this.audioManager) {
      this.audioManager.playSound('dialogue')
    }
    
    const uiScene = this.scene.get('UIScene')
    if (uiScene) {
      uiScene.showDialogue(npcData.name, npcData.dialogue, () => {
        this.player.canMove = true
      })
    } else {
      this.player.canMove = true
    }
  }

  enterSchool() {
    // 检查玩家是否接近大门
    const doorX = 400
    const doorY = 200 + 80
    const distance = Phaser.Math.Distance.Between(
      this.player.x, this.player.y,
      doorX, doorY
    )
    
    if (distance < 50) {
      // 切换到教室场景
      this.scene.start('ClassroomScene')
      if (this.scene.get('UIScene')) {
        this.scene.launch('UIScene')
      }
    }
  }

  update() {
    // 更新玩家
    if (this.player && this.player.canMove) {
      this.player.update(this.cursors, this.wasd)
      
      // 更新玩家阴影
      if (this.playerShadow) {
        this.playerShadow.setPosition(this.player.x, this.player.y + 15)
      }
      
      // 检查是否接近大门
      const doorX = 400
      const doorY = 280
      const distance = Phaser.Math.Distance.Between(
        this.player.x, this.player.y,
        doorX, doorY
      )
      
      if (this.doorPrompt) {
        if (distance < 50) {
          this.doorPrompt.setVisible(true)
          
          // 检查交互按键
          if (Phaser.Input.Keyboard.JustDown(this.wasd.interact)) {
            this.enterSchool()
          }
        } else {
          this.doorPrompt.setVisible(false)
        }
      }
    }
    
    // 更新 NPCs
    this.npcs.children.entries.forEach(npc => {
      if (npc.update) {
        npc.update()
      }
    })
  }

  shutdown() {
    if (this.audioManager) {
      this.audioManager.stopBackgroundMusic()
    }
  }
}

