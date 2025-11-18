/**
 * Animated Cursor System - 动画光标系统
 * 为游戏添加像素风格的动画光标
 */

export class AnimatedCursor {
  constructor(scene) {
    this.scene = scene
    this.cursorSprite = null
    this.isVisible = true
    this.animation = null
  }

  /**
   * 创建动画光标
   * @param {string} textureKey - 光标纹理键
   * @param {number} frameRate - 动画帧率
   */
  create(textureKey = 'cursor', frameRate = 8) {
    // 隐藏浏览器默认光标
    this.scene.input.setDefaultCursor('none')

    // 创建光标精灵
    this.cursorSprite = this.scene.add.image(0, 0, textureKey)
    this.cursorSprite.setDepth(10000) // 确保在最上层
    this.cursorSprite.setScrollFactor(0) // 不随相机滚动
    this.cursorSprite.setScale(2) // 放大2倍，更清晰

    // 创建动画（如果纹理存在多帧）
    if (this.scene.anims.exists('cursor_animate')) {
      this.cursorSprite.play('cursor_animate')
    } else {
      // 创建简单的脉动动画
      this.scene.tweens.add({
        targets: this.cursorSprite,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      })
    }

    // 跟随鼠标移动
    this.scene.input.on('pointermove', (pointer) => {
      if (this.cursorSprite && this.isVisible) {
        this.cursorSprite.setPosition(pointer.x, pointer.y)
      }
    })

    // 点击动画
    this.scene.input.on('pointerdown', () => {
      if (this.cursorSprite && this.isVisible) {
        this.scene.tweens.add({
          targets: this.cursorSprite,
          scaleX: 0.8,
          scaleY: 0.8,
          duration: 100,
          yoyo: true,
          ease: 'Back.easeOut'
        })
      }
    })

    // 悬停在可交互对象上的反馈
    this.setupHoverEffects()
  }

  /**
   * 设置悬停效果
   */
  setupHoverEffects() {
    // 可以添加悬停在按钮等元素上的特效
  }

  /**
   * 显示/隐藏光标
   */
  setVisible(visible) {
    this.isVisible = visible
    if (this.cursorSprite) {
      this.cursorSprite.setVisible(visible)
    }
    if (visible) {
      this.scene.input.setDefaultCursor('none')
    } else {
      this.scene.input.setDefaultCursor('default')
    }
  }

  /**
   * 创建自定义光标纹理（如果不存在）
   */
  static createCursorTexture(scene) {
    // 创建一个简单的像素风格光标
    const graphics = scene.add.graphics()

    // 绘制光标形状（指向右上角的箭头）
    graphics.fillStyle(0xffffff, 1)
    graphics.lineStyle(2, 0x000000, 1)

    // 主箭头
    graphics.beginPath()
    graphics.moveTo(0, 0)
    graphics.lineTo(16, 0)
    graphics.lineTo(16, 4)
    graphics.lineTo(8, 4)
    graphics.lineTo(8, 12)
    graphics.lineTo(0, 12)
    graphics.closePath()
    graphics.fillPath()
    graphics.strokePath()

    // 阴影/高光效果
    graphics.fillStyle(0xcccccc, 0.5)
    graphics.fillRect(2, 2, 4, 4)

    // 生成纹理
    graphics.generateTexture('cursor', 16, 16)

    // 清理临时图形
    graphics.destroy()

    // 创建动画帧（可选：多帧动画）
    if (!scene.anims.exists('cursor_animate')) {
      scene.anims.create({
        key: 'cursor_animate',
        frames: [{ key: 'cursor', frame: 0 }],
        frameRate: 1,
        repeat: -1
      })
    }
  }

  /**
   * 销毁光标
   */
  destroy() {
    if (this.cursorSprite) {
      this.cursorSprite.destroy()
      this.cursorSprite = null
    }
    this.scene.input.setDefaultCursor('default')
  }

  /**
   * 更新光标状态（每帧调用）
   */
  update() {
    // 可以根据游戏状态改变光标外观
    // 例如：悬停在NPC上时改变颜色
  }
}



