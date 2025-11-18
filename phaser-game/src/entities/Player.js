import Phaser from 'phaser'

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'stan_idle_0')
    
    scene.add.existing(this)
    scene.physics.add.existing(this)
    
    this.setCollideWorldBounds(true)
    this.setScale(1)
    this.speed = 160
    this.canMove = true
    this.currentDirection = 'down'
    this.lastVelocityX = 0
    this.lastVelocityY = 0
    
    // 脚步声控制（每15帧播放一次，避免过于频繁）
    this.stepSoundCounter = 0
    this.stepSoundInterval = 15
    
    // 名字标签
    this.nameText = scene.add.text(0, 0, 'Stan', {
      font: 'bold 12px Arial',
      fill: '#333333'
    })
    this.nameText.setOrigin(0.5, 1)
    
    // 角色ID（默认为stan，可在创建后修改）
    this.characterId = 'stan'
    
    // 播放初始idle动画
    if (scene.anims.exists('stan_idle')) {
      this.anims.play('stan_idle', true)
    }
  }

  update(cursors, wasd) {
    if (!this.canMove) {
      this.setVelocity(0, 0)
      this.playIdleAnimation()
      this.updateNamePosition()
      return
    }
    
    let velocityX = 0
    let velocityY = 0
    
    // 检测方向键或 WASD
    if (cursors.left.isDown || wasd.left.isDown) {
      velocityX = -this.speed
    } else if (cursors.right.isDown || wasd.right.isDown) {
      velocityX = this.speed
    }
    
    if (cursors.up.isDown || wasd.up.isDown) {
      velocityY = -this.speed
    } else if (cursors.down.isDown || wasd.down.isDown) {
      velocityY = this.speed
    }
    
    // 归一化对角线移动
    if (velocityX !== 0 && velocityY !== 0) {
      velocityX *= 0.707
      velocityY *= 0.707
    }
    
    this.setVelocity(velocityX, velocityY)
    
    // 更新动画
    if (velocityX !== 0 || velocityY !== 0) {
      // 确定主要移动方向
      if (Math.abs(velocityY) > Math.abs(velocityX)) {
        this.currentDirection = velocityY > 0 ? 'down' : 'up'
      } else {
        this.currentDirection = velocityX > 0 ? 'right' : 'left'
      }
      
      // 播放行走动画（使用当前角色的动画）
      const walkAnim = `${this.characterId}_walk_${this.currentDirection}`
      if (this.scene.anims.exists(walkAnim)) {
        if (!this.anims.currentAnim || this.anims.currentAnim.key !== walkAnim) {
          this.anims.play(walkAnim, true)
        }
      }
      
      // 播放脚步声（控制频率）
      this.stepSoundCounter++
      if (this.stepSoundCounter >= this.stepSoundInterval) {
        this.stepSoundCounter = 0
        // 通过场景访问AudioManager
        if (this.scene.audioManager) {
          this.scene.audioManager.playSound('step')
        }
      }
    } else {
      // 静止时播放idle动画，重置脚步声计数器
      this.playIdleAnimation()
      this.stepSoundCounter = 0
    }
    
    this.lastVelocityX = velocityX
    this.lastVelocityY = velocityY
    this.updateNamePosition()
  }

  playIdleAnimation() {
    const idleAnim = `${this.characterId}_idle`
    if (this.scene.anims.exists(idleAnim)) {
      if (!this.anims.currentAnim || this.anims.currentAnim.key !== idleAnim) {
        this.anims.play(idleAnim, true)
      }
    }
  }

  updateNamePosition() {
    this.nameText.setPosition(this.x, this.y - 20)
  }

  destroy() {
    if (this.nameText) {
      this.nameText.destroy()
    }
    super.destroy()
  }
}

