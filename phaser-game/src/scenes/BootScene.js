import Phaser from 'phaser'
import { drawCharacterFrame } from './createDetailedCharacter.js'

export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload() {
    // 加载进度条
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    const progressBar = this.add.graphics()
    const progressBox = this.add.graphics()
    progressBox.fillStyle(0x222222, 0.8)
    progressBox.fillRect(width / 2 - 160, height / 2 - 30, 320, 50)
    
    const loadingText = this.add.text(width / 2, height / 2 - 50, 'Loading...', {
      font: '20px monospace',
      fill: '#ffffff'
    })
    loadingText.setOrigin(0.5, 0.5)
    
    this.load.on('progress', (value) => {
      progressBar.clear()
      progressBar.fillStyle(0xffffff, 1)
      progressBar.fillRect(width / 2 - 150, height / 2 - 20, 300 * value, 30)
    })
    
    this.load.on('complete', () => {
      progressBar.destroy()
      progressBox.destroy()
      loadingText.destroy()
    })
    
    // 加载资源
    this.loadAssets()
  }

  loadAssets() {
    // 临时：创建简单的像素精灵（后续可替换为真实图片）
    this.createPixelSprites()
    
    // 加载数据文件
    this.load.json('npcs', '/data/npcs.json')
    this.load.json('story', '/data/story.json')
    this.load.json('dialogues', '/data/dialogues.json')
    
    // 加载结局插图
    this.load.image('badending', '/badending.png')
    this.load.image('goodending', '/goodending.png')
  }

  createPixelSprites() {
    // 创建Stan角色（使用与设计一致的颜色，不要偏蓝）
    // Stan的夹克是蓝色，但整体设计应该与createDetailedCharacter.js中的设计一致
    this.createAnimatedCharacter('stan', 0x4A90E2, [
      0x2E5C8A, // 深蓝色（阴影，用于夹克）
      0x5BA3FF, // 浅蓝色（高光）
      0xFFFFFF  // 白色（眼睛）
    ])
    
    // 创建Victor角色（紫色）- 受害者
    this.createAnimatedCharacter('victor', 0x9B59B6, [
      0x6B3F8A, // 深紫色（阴影）
      0xC57AFF, // 浅紫色（高光）
      0xFFFFFF  // 白色（眼睛）
    ])
    
    // 创建Bailey角色（红色）- 霸凌者
    this.createAnimatedCharacter('bailey', 0xE74C3C, [
      0xA02E1E, // 深红色（阴影）
      0xFF6B5A, // 浅红色（高光）
      0xFFFFFF  // 白色（眼睛）
    ])
    
    // 创建Teacher角色（黑色西装）- 教师
    this.createAnimatedCharacter('teacher', 0x2C2C2C, [
      0x1C1C1C, // 更深的黑色（阴影）
      0x4A4A4A, // 浅灰色（高光）
      0xFFFFFF  // 白色（眼睛）
    ])
    
    // 创建背景学生NPC（路人风格，不太起眼）
    this.createAnimatedCharacter('student', 0x778899, [
      0x5F6C7E, // 深灰色（阴影）
      0x95A5B8, // 浅灰色（高光）
      0xFFFFFF  // 白色（眼睛）
    ])
    
    // 创建通用的player纹理（用于向后兼容）
    const playerGraphics = this.add.graphics()
    playerGraphics.fillStyle(0x4A90E2, 1)
    playerGraphics.fillRect(0, 0, 32, 32)
    playerGraphics.fillStyle(0xFFFFFF, 1)
    playerGraphics.fillRect(8, 8, 6, 6)
    playerGraphics.fillRect(18, 8, 6, 6)
    playerGraphics.generateTexture('player', 32, 32)
    playerGraphics.destroy()
    
    // 创建地板瓦片
    const floorGraphics = this.add.graphics()
    floorGraphics.fillStyle(0xe8dcc4, 1)
    floorGraphics.fillRect(0, 0, 32, 32)
    floorGraphics.lineStyle(1, 0xd4c4a8, 1)
    floorGraphics.strokeRect(0, 0, 32, 32)
    floorGraphics.generateTexture('floor', 32, 32)
    floorGraphics.destroy()
    
    // 创建桌子
    const deskGraphics = this.add.graphics()
    deskGraphics.fillStyle(0x8B4513, 1)
    deskGraphics.fillRect(0, 0, 64, 48)
    deskGraphics.lineStyle(2, 0x654321, 1)
    deskGraphics.strokeRect(0, 0, 64, 48)
    deskGraphics.generateTexture('desk', 64, 48)
    deskGraphics.destroy()
    
    // 创建储物柜
    const lockerGraphics = this.add.graphics()
    lockerGraphics.fillStyle(0x7F8C8D, 1)
    lockerGraphics.fillRect(0, 0, 32, 48)
    lockerGraphics.lineStyle(2, 0x5F6C6D, 1)
    lockerGraphics.strokeRect(0, 0, 32, 48)
    lockerGraphics.strokeRect(0, 24, 32, 24)
    lockerGraphics.generateTexture('locker', 32, 48)
    lockerGraphics.destroy()
    
    // 创建学校环境纹理
    this.createSchoolEnvironmentSprites()
    
    // 创建动画配置
    this.createCharacterAnimations()
    
    // 创建光标纹理
    this.createCursorTexture()
  }

  createCursorTexture() {
    // 创建像素风格光标
    const g = this.add.graphics()
    
    // 绘制光标形状（指向右上角的箭头）
    g.fillStyle(0xffffff, 1)
    g.lineStyle(2, 0x000000, 1)

    // 主箭头
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(16, 0)
    g.lineTo(16, 4)
    g.lineTo(8, 4)
    g.lineTo(8, 12)
    g.lineTo(0, 12)
    g.closePath()
    g.fillPath()
    g.strokePath()

    // 阴影/高光效果
    g.fillStyle(0xcccccc, 0.5)
    g.fillRect(2, 2, 4, 4)

    // 生成纹理
    g.generateTexture('cursor', 16, 16)
    g.destroy()

    // 创建动画帧（可选：多帧动画）
    if (!this.anims.exists('cursor_animate')) {
      this.anims.create({
        key: 'cursor_animate',
        frames: [{ key: 'cursor', frame: 0 }],
        frameRate: 1,
        repeat: -1
      })
    }
  }

  createSchoolEnvironmentSprites() {
    // ============ 建筑纹理 ============
    // 学校外墙砖块
    this.createBrickWall()
    
    // 学校大门
    this.createSchoolDoor()
    
    // 窗户（带框架）
    this.createSchoolWindow()
    
    // 屋顶瓦片
    this.createRoofTiles()
    
    // ============ 植被纹理 ============
    // 树木（多种）
    this.createTrees()
    
    // 灌木丛
    this.createBushes()
    
    // 草地（多种变体）
    this.createGrassTiles()
    
    // 花朵
    this.createFlowers()
    
    // ============ 路径纹理 ============
    // 石路
    this.createStonePath()
    
    // 土路
    this.createDirtPath()
    
    // 人行道
    this.createSidewalk()
    
    // ============ 装饰元素 ============
    // 路灯
    this.createStreetLamp()
    
    // 长椅
    this.createBench()
    
    // 垃圾桶
    this.createTrashBin()
    
    // 邮箱
    this.createMailbox()
    
    // 标志牌
    this.createSignPost()
    
    // 围栏
    this.createFence()
    
    // ============ 学校内部元素 ============
    // 黑板（增强版）
    this.createBlackboard()
    
    // 书桌（增强版）
    this.createEnhancedDesk()
    
    // 椅子
    this.createChair()
    
    // 书架
    this.createBookshelf()
    
    // 教室门
    this.createClassroomDoor()
  }

  createBrickWall() {
    const g = this.add.graphics()
    const tileSize = 32
    
    // 砖块背景
    g.fillStyle(0xC19A6B, 1) // 米色砖
    g.fillRect(0, 0, tileSize, tileSize)
    
    // 砖块图案
    g.fillStyle(0xB8860B, 0.3) // 深色砖缝
    for (let y = 0; y < tileSize; y += 8) {
      g.fillRect(0, y, tileSize, 1) // 水平线
    }
    for (let x = 0; x < tileSize; x += 16) {
      g.fillRect(x, 0, 1, tileSize) // 垂直线（交错）
    }
    // 交错的垂直线
    for (let x = 8; x < tileSize; x += 16) {
      g.fillRect(x, 0, 1, tileSize) // 交错垂直线
    }
    
    g.generateTexture('brick_wall', tileSize, tileSize)
    g.destroy()
  }

  createSchoolDoor() {
    const g = this.add.graphics()
    const width = 48
    const height = 64
    
    // 门框
    g.fillStyle(0x8B4513, 1)
    g.fillRect(0, 0, width, height)
    
    // 门板
    g.fillStyle(0x654321, 1)
    g.fillRect(4, 4, width - 8, height - 8)
    
    // 门把手
    g.fillStyle(0xFFD700, 1)
    g.fillCircle(width - 12, height / 2, 3)
    
    // 门的装饰线条
    g.lineStyle(2, 0x4A2C1A, 1)
    g.strokeRect(6, 6, width - 12, height - 12)
    g.strokeRect(8, 8, width - 16, height / 2 - 8) // 上半部分的装饰
    
    g.generateTexture('school_door', width, height)
    g.destroy()
  }

  createSchoolWindow() {
    const g = this.add.graphics()
    const width = 64
    const height = 48
    
    // 窗框
    g.fillStyle(0x696969, 1)
    g.fillRect(0, 0, width, height)
    
    // 玻璃
    g.fillStyle(0x87CEEB, 0.6)
    g.fillRect(4, 4, width - 8, height - 8)
    
    // 窗格十字
    g.lineStyle(3, 0x2F2F2F, 1)
    g.moveTo(width / 2, 4)
    g.lineTo(width / 2, height - 4)
    g.strokePath()
    
    g.moveTo(4, height / 2)
    g.lineTo(width - 4, height / 2)
    g.strokePath()
    
    // 反光效果
    g.fillStyle(0xFFFFFF, 0.3)
    g.fillRect(8, 8, 20, 15)
    
    g.generateTexture('school_window', width, height)
    g.destroy()
  }

  createRoofTiles() {
    const g = this.add.graphics()
    const tileSize = 32
    
    // 屋顶瓦片图案
    g.fillStyle(0x8B0000, 1) // 深红色
    g.fillRect(0, 0, tileSize, tileSize)
    
    // 瓦片纹理
    for (let y = 0; y < tileSize; y += 4) {
      const offset = (y % 8) === 0 ? 0 : 8
      for (let x = offset; x < tileSize; x += 16) {
        g.fillStyle(0xA52A2A, 0.5) // 阴影
        g.fillRect(x, y, 12, 3)
      }
    }
    
    g.generateTexture('roof_tile', tileSize, tileSize)
    g.destroy()
  }

  createTrees() {
    // 小树
    const smallTree = this.add.graphics()
    smallTree.fillStyle(0x228B22, 1) // 深绿色树冠
    smallTree.fillCircle(16, 12, 14)
    smallTree.fillCircle(12, 8, 10)
    smallTree.fillCircle(20, 8, 10)
    smallTree.fillStyle(0x8B4513, 1) // 棕色树干
    smallTree.fillRect(14, 24, 4, 8)
    smallTree.generateTexture('tree_small', 32, 32)
    smallTree.destroy()
    
    // 大树
    const bigTree = this.add.graphics()
    bigTree.fillStyle(0x228B22, 1)
    bigTree.fillCircle(24, 20, 22)
    bigTree.fillCircle(16, 16, 18)
    bigTree.fillCircle(32, 16, 18)
    bigTree.fillCircle(24, 8, 16)
    bigTree.fillStyle(0x8B4513, 1)
    bigTree.fillRect(20, 36, 8, 12)
    bigTree.generateTexture('tree_big', 48, 48)
    bigTree.destroy()
  }

  createBushes() {
    const g = this.add.graphics()
    const size = 32
    
    // 灌木丛
    g.fillStyle(0x32CD32, 1)
    g.fillEllipse(size / 2, size / 2, size, size * 0.7)
    g.fillStyle(0x228B22, 0.6)
    g.fillEllipse(size / 2 + 2, size / 2, size * 0.8, size * 0.6)
    
    // 小装饰点（模拟叶子）
    for (let i = 0; i < 8; i++) {
      const x = Math.random() * size
      const y = Math.random() * size
      g.fillStyle(0x228B22, 0.8)
      g.fillCircle(x, y, 2)
    }
    
    g.generateTexture('bush', size, size)
    g.destroy()
  }

  createGrassTiles() {
    // 普通草地
    const grass1 = this.add.graphics()
    grass1.fillStyle(0x90EE90, 1)
    grass1.fillRect(0, 0, 32, 32)
    for (let i = 0; i < 6; i++) {
      const x = Math.random() * 32
      const y = Math.random() * 32
      grass1.fillStyle(0x7CFC00, 1)
      grass1.fillCircle(x, y, 1)
    }
    grass1.generateTexture('grass', 32, 32)
    grass1.destroy()
    
    // 带小花的草地
    const grass2 = this.add.graphics()
    grass2.fillStyle(0x90EE90, 1)
    grass2.fillRect(0, 0, 32, 32)
    for (let i = 0; i < 3; i++) {
      const x = Math.random() * 32
      const y = Math.random() * 32
      grass2.fillStyle(0xFFFFFF, 1)
      grass2.fillCircle(x, y, 2)
      grass2.fillStyle(0xFFB6C1, 1)
      grass2.fillCircle(x, y, 1)
    }
    grass2.generateTexture('grass_flowers', 32, 32)
    grass2.destroy()
  }

  createFlowers() {
    const g = this.add.graphics()
    const size = 16
    
    // 花瓣
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2
      const x = size / 2 + Math.cos(angle) * 4
      const y = size / 2 + Math.sin(angle) * 4
      g.fillStyle(0xFFB6C1, 1)
      g.fillCircle(x, y, 2)
    }
    
    // 花心
    g.fillStyle(0xFFD700, 1)
    g.fillCircle(size / 2, size / 2, 2)
    
    g.generateTexture('flower', size, size)
    g.destroy()
  }

  createStonePath() {
    const g = this.add.graphics()
    const tileSize = 32
    
    // 石头纹理
    const shades = [0xA9A9A9, 0x808080, 0x696969]
    g.fillStyle(shades[Math.floor(Math.random() * shades.length)], 1)
    g.fillRect(0, 0, tileSize, tileSize)
    
    // 石头边缘
    g.lineStyle(1, 0x555555, 0.8)
    g.strokeRect(2, 2, tileSize - 4, tileSize - 4)
    
    // 内部纹理
    g.fillStyle(0x505050, 0.3)
    g.fillRect(4, 4, 8, 8)
    g.fillRect(20, 20, 8, 8)
    
    g.generateTexture('stone_path', tileSize, tileSize)
    g.destroy()
  }

  createDirtPath() {
    const g = this.add.graphics()
    const tileSize = 32
    
    g.fillStyle(0x8B7355, 1)
    g.fillRect(0, 0, tileSize, tileSize)
    
    // 泥土纹理
    for (let i = 0; i < 10; i++) {
      const x = Math.random() * tileSize
      const y = Math.random() * tileSize
      g.fillStyle(0x6B5B3D, 0.5)
      g.fillCircle(x, y, 2)
    }
    
    g.generateTexture('dirt_path', tileSize, tileSize)
    g.destroy()
  }

  createSidewalk() {
    const g = this.add.graphics()
    const tileSize = 32
    
    g.fillStyle(0xC0C0C0, 1)
    g.fillRect(0, 0, tileSize, tileSize)
    
    // 混凝土纹理
    g.lineStyle(1, 0xA0A0A0, 0.5)
    g.strokeRect(0, 0, tileSize, tileSize)
    
    // 小点纹理
    for (let i = 0; i < 5; i++) {
      const x = Math.random() * tileSize
      const y = Math.random() * tileSize
      g.fillStyle(0x909090, 0.3)
      g.fillCircle(x, y, 1)
    }
    
    g.generateTexture('sidewalk', tileSize, tileSize)
    g.destroy()
  }

  createStreetLamp() {
    const g = this.add.graphics()
    const width = 16
    const height = 48
    
    // 灯杆
    g.fillStyle(0x2F2F2F, 1)
    g.fillRect(6, 8, 4, height - 8)
    
    // 灯头
    g.fillStyle(0xFFFFAA, 0.8)
    g.fillCircle(width / 2, 8, 6)
    
    // 灯罩
    g.fillStyle(0x1C1C1C, 1)
    g.fillRect(2, 2, 12, 8)
    g.lineStyle(2, 0x333333, 1)
    g.strokeRect(2, 2, 12, 8)
    
    g.generateTexture('street_lamp', width, height)
    g.destroy()
  }

  createBench() {
    const g = this.add.graphics()
    const width = 64
    const height = 32
    
    // 座位
    g.fillStyle(0x8B4513, 1)
    g.fillRect(0, 8, width, 8)
    
    // 靠背
    g.fillStyle(0x654321, 1)
    g.fillRect(0, 0, width, 8)
    
    // 支撑腿
    g.fillRect(4, 16, 6, 16)
    g.fillRect(width - 10, 16, 6, 16)
    
    // 装饰线条
    g.lineStyle(2, 0x4A2C1A, 1)
    g.strokeRect(0, 0, width, 32)
    
    g.generateTexture('bench', width, height)
    g.destroy()
  }

  createTrashBin() {
    const g = this.add.graphics()
    const size = 24
    
    // 垃圾桶主体
    g.fillStyle(0x696969, 1)
    g.fillRect(4, 4, size - 8, size - 4)
    
    // 盖子
    g.fillStyle(0x808080, 1)
    g.fillRect(2, 2, size - 4, 4)
    
    // 装饰线条
    g.lineStyle(1, 0x555555, 1)
    g.strokeRect(4, 4, size - 8, size - 4)
    
    g.generateTexture('trash_bin', size, size)
    g.destroy()
  }

  createMailbox() {
    const g = this.add.graphics()
    const width = 20
    const height = 32
    
    // 邮箱主体
    g.fillStyle(0x696969, 1)
    g.fillRect(4, 8, width - 8, height - 12)
    
    // 邮箱盖子（打开状态）
    g.fillStyle(0x808080, 1)
    g.fillRect(2, 4, width - 4, 6)
    
    // 旗标
    g.fillStyle(0xFF0000, 1)
    g.fillRect(width - 4, 6, 4, 8)
    
    // 支撑杆
    g.fillStyle(0x2F2F2F, 1)
    g.fillRect(width / 2 - 1, height - 4, 2, 4)
    
    g.generateTexture('mailbox', width, height)
    g.destroy()
  }

  createSignPost() {
    const g = this.add.graphics()
    const width = 48
    const height = 64
    
    // 支撑杆
    g.fillStyle(0x8B4513, 1)
    g.fillRect(width / 2 - 3, 32, 6, height - 32)
    
    // 标志牌
    g.fillStyle(0xFFFACD, 1)
    g.fillRect(0, 0, width, 32)
    
    // 边框
    g.lineStyle(2, 0x8B4513, 1)
    g.strokeRect(0, 0, width, 32)
    
    // 示例文字（可以用实际文字替换）
    g.fillStyle(0x000000, 1)
    g.fillRect(8, 10, 32, 2) // 模拟文字
    
    g.generateTexture('sign_post', width, height)
    g.destroy()
  }

  createFence() {
    const g = this.add.graphics()
    const width = 32
    const height = 32
    
    // 横杆
    g.fillStyle(0x8B4513, 1)
    g.fillRect(0, 8, width, 4)
    g.fillRect(0, 20, width, 4)
    
    // 竖杆
    g.fillRect(0, 8, 4, 16)
    g.fillRect(28, 8, 4, 16)
    
    g.generateTexture('fence', width, height)
    g.destroy()
  }

  createBlackboard() {
    const g = this.add.graphics()
    const width = 400
    const height = 100
    
    // 黑板背景
    g.fillStyle(0x2F4F4F, 1)
    g.fillRect(0, 0, width, height)
    
    // 边框
    g.lineStyle(4, 0x1C1C1C, 1)
    g.strokeRect(0, 0, width, height)
    
    // 装饰框架
    g.fillStyle(0x654321, 1)
    g.fillRect(-10, -10, width + 20, 10) // 顶部框架
    g.fillRect(-10, height, width + 20, 10) // 底部框架
    g.fillRect(-10, 0, 10, height) // 左边框架
    g.fillRect(width, 0, 10, height) // 右边框架
    
    // 粉笔字效果（模拟）
    g.fillStyle(0xFFFFFF, 0.8)
    g.fillRect(20, 20, 60, 3)
    g.fillRect(20, 30, 40, 3)
    g.fillRect(20, 40, 80, 3)
    
    g.generateTexture('blackboard', width, height)
    g.destroy()
  }

  createEnhancedDesk() {
    const g = this.add.graphics()
    const width = 64
    const height = 48
    
    // 桌面
    g.fillStyle(0x8B4513, 1)
    g.fillRect(0, 0, width, height)
    
    // 桌腿
    g.fillStyle(0x654321, 1)
    g.fillRect(4, height - 8, 6, 8)
    g.fillRect(width - 10, height - 8, 6, 8)
    
    // 桌面纹理
    g.lineStyle(1, 0x6B3E1A, 1)
    g.strokeRect(2, 2, width - 4, height - 4)
    
    // 抽屉（可选）
    g.fillStyle(0x4A2C1A, 1)
    g.fillRect(8, height - 6, 12, 4)
    
    g.generateTexture('desk_enhanced', width, height)
    g.destroy()
  }

  createChair() {
    const g = this.add.graphics()
    const width = 24
    const height = 32
    
    // 座位
    g.fillStyle(0x8B4513, 1)
    g.fillRect(4, 12, width - 8, 6)
    
    // 靠背
    g.fillRect(4, 4, width - 8, 8)
    
    // 椅腿
    g.fillStyle(0x654321, 1)
    g.fillRect(6, 18, 3, 14)
    g.fillRect(width - 9, 18, 3, 14)
    
    // 装饰
    g.lineStyle(1, 0x4A2C1A, 1)
    g.strokeRect(4, 4, width - 8, 24)
    
    g.generateTexture('chair', width, height)
    g.destroy()
  }

  createBookshelf() {
    const g = this.add.graphics()
    const width = 64
    const height = 96
    
    // 书架框架
    g.fillStyle(0x8B4513, 1)
    g.fillRect(0, 0, width, height)
    
    // 书架层
    for (let i = 1; i < 4; i++) {
      g.fillStyle(0x654321, 1)
      g.fillRect(4, i * 24, width - 8, 4)
    }
    
    // 书籍（不同颜色）
    const bookColors = [0x8B0000, 0x006400, 0x00008B, 0xFF8C00, 0x4B0082]
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 5; col++) {
        const x = 8 + col * 10
        const y = row * 24 + 8
        g.fillStyle(bookColors[col % bookColors.length], 1)
        g.fillRect(x, y, 8, 12)
        g.fillStyle(0x000000, 0.3)
        g.fillRect(x, y, 8, 1) // 书脊线
      }
    }
    
    g.generateTexture('bookshelf', width, height)
    g.destroy()
  }

  createClassroomDoor() {
    const g = this.add.graphics()
    const width = 32
    const height = 64
    
    // 门板
    g.fillStyle(0x8B4513, 1)
    g.fillRect(0, 0, width, height)
    
    // 门框
    g.lineStyle(2, 0x654321, 1)
    g.strokeRect(0, 0, width, height)
    
    // 门把手
    g.fillStyle(0xFFD700, 1)
    g.fillCircle(width - 8, height / 2, 3)
    
    // 装饰线条
    g.strokeRect(4, 4, width - 8, height - 8)
    
    g.generateTexture('classroom_door', width, height)
    g.destroy()
  }

  createAnimatedCharacter(name, mainColor, colorPalette) {
    const size = 32
    const frameNames = []
    
    // 创建Idle动画帧（4帧 - 轻微上下移动和呼吸效果）
    for (let frame = 0; frame < 4; frame++) {
      const offsetY = Math.sin(frame * Math.PI / 2) * 1
      const g = drawCharacterFrame(this, name, frame, size, offsetY, 'idle', 0, 0)
      
      const textureKey = `${name}_idle_${frame}`
      g.generateTexture(textureKey, size, size)
      frameNames.push(textureKey)
      g.destroy()
    }
    
    // 注册Idle动画帧
    this.anims.create({
      key: `${name}_idle`,
      frames: frameNames.map(key => ({ key })),
      frameRate: 8,
      repeat: -1
    })
    
    // 创建Walking动画帧（每个方向4帧）
    const directions = ['down', 'left', 'right', 'up']
    directions.forEach((dir) => {
      const walkFrameNames = []
      
      for (let frame = 0; frame < 4; frame++) {
        const legOffset = Math.sin(frame * Math.PI / 2) * 2
        const armOffset = Math.cos(frame * Math.PI / 2) * 2
        const g = drawCharacterFrame(this, name, frame, size, 0, dir, armOffset, legOffset)
        
        const textureKey = `${name}_walk_${dir}_${frame}`
        g.generateTexture(textureKey, size, size)
        walkFrameNames.push(textureKey)
        g.destroy()
      }
      
      // 注册Walking动画
      this.anims.create({
        key: `${name}_walk_${dir}`,
        frames: walkFrameNames.map(key => ({ key })),
        frameRate: 10,
        repeat: -1
      })
    })
  }

  createCharacterAnimations() {
    // 所有动画已经在createAnimatedCharacter中创建
    // 这个方法保留用于将来可能的全局动画配置
  }

  create() {
    console.log('BootScene create() called')
    
    // 初始化全局游戏状态（但不启动UIScene，等角色选择后再显示）
    if (!window.gameState) {
      window.gameState = {
        empathyScore: 100,
        mentalHealth: 100,
        mentalHealthScore: 100,
        moralJudgementScore: 0,
        currentTime: 'morning',
        storyProgress: [],
        playerName: 'Stan',
        selectedCharacter: 'stan'
      }
      console.log('Game state initialized:', window.gameState)
    }
    
    // 不在这里启动UIScene，等用户选择角色后再启动
    // 立即启动MenuScene，不等待资源加载
    console.log('Starting MenuScene immediately...')
    this.time.delayedCall(100, () => {
      this.scene.start('MenuScene')
    })
  }
}

