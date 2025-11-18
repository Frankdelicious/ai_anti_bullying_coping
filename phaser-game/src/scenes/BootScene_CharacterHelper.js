// 辅助函数：创建详细的角色像素艺术
// 这个文件包含角色创建的核心逻辑

export function createDetailedCharacterSprite(scene, name, frame, offsetY = 0, direction = 'idle') {
  const g = scene.add.graphics()
  const size = 32
  
  // 角色特定的设计参数
  const characterDesigns = {
    stan: {
      skinColor: 0xFFDBAC,
      hairColor: 0x000000,
      jacketColor: 0x4A90E2,
      shirtColor: 0xFFFFFF,
      pantsColor: 0x333333,
      hasGlasses: false,
      expression: 'neutral'
    },
    victor: {
      skinColor: 0xFFE4C4,
      hairColor: 0x000000,
      shirtColor: 0xF5F5DC,
      pantsColor: 0x654321,
      hasGlasses: true,
      glassesColor: 0x2F2F2F,
      expression: 'nervous'
    },
    bailey: {
      skinColor: 0xFFCC99,
      hairColor: 0x000000,
      shirtColor: 0xE74C3C,
      pantsColor: 0x1C1C1C,
      hasGlasses: false,
      expression: 'angry'
    }
  }
  
  const design = characterDesigns[name] || characterDesigns.stan
  const headY = 6 + offsetY
  const bodyX = direction === 'left' ? -1 : (direction === 'right' ? 1 : 0)
  
  // 背景（透明）
  g.fillStyle(0x000000, 0)
  g.fillRect(0, 0, size, size)
  
  // ========== 头部 ==========
  // 头部轮廓（皮肤色）
  g.fillStyle(design.skinColor, 1)
  g.fillCircle(size / 2 + bodyX, headY, 10)
  
  // 黑色头发
  g.fillStyle(design.hairColor, 1)
  // 头顶
  g.fillEllipse(size / 2 + bodyX, headY - 8, 18, 8)
  // 左右两侧
  g.fillRect(4 + bodyX, headY - 5, 8, 12)
  g.fillRect(20 + bodyX, headY - 5, 8, 12)
  // 刘海
  if (name === 'bailey') {
    g.fillRect(7 + bodyX, headY - 8, 18, 4)
  } else {
    g.fillRect(6 + bodyX, headY - 9, 20, 5)
  }
  
  // ========== 五官 ==========
  const eyeY = headY - 1
  
  // 眼睛
  if (frame === 3 && direction === 'idle') {
    // 眨眼
    g.fillStyle(0x000000, 1)
    g.fillRect(10 + bodyX, eyeY, 4, 1)
    g.fillRect(18 + bodyX, eyeY, 4, 1)
  } else {
    if (design.expression === 'nervous') {
      // Victor：小眼睛
      g.fillStyle(0x000000, 1)
      g.fillRect(11 + bodyX, eyeY, 3, 3)
      g.fillRect(19 + bodyX, eyeY, 3, 3)
    } else if (design.expression === 'angry') {
      // Bailey：皱眉
      g.fillStyle(0x000000, 1)
      g.fillRect(10 + bodyX, eyeY - 1, 4, 2)
      g.fillRect(18 + bodyX, eyeY - 1, 4, 2)
      // 眉毛
      g.fillRect(9 + bodyX, eyeY - 3, 6, 1)
      g.fillRect(17 + bodyX, eyeY - 3, 6, 1)
    } else {
      // Stan：普通眼睛
      g.fillStyle(0x000000, 1)
      g.fillRect(10 + bodyX, eyeY, 4, 4)
      g.fillRect(18 + bodyX, eyeY, 4, 4)
      // 眼睛高光
      g.fillStyle(0xFFFFFF, 1)
      g.fillRect(11 + bodyX, eyeY + 1, 2, 2)
      g.fillRect(19 + bodyX, eyeY + 1, 2, 2)
    }
  }
  
  // 眼镜（Victor）
  if (design.hasGlasses) {
    g.fillStyle(design.glassesColor, 1)
    g.fillRect(8 + bodyX, eyeY - 2, 8, 6)
    g.lineStyle(1, design.glassesColor, 1)
    g.strokeRect(8 + bodyX, eyeY - 2, 8, 6)
    g.fillRect(16 + bodyX, eyeY - 2, 8, 6)
    g.strokeRect(16 + bodyX, eyeY - 2, 8, 6)
    g.fillRect(15 + bodyX, eyeY + 1, 2, 2)
  }
  
  // 鼻子
  g.fillStyle(design.skinColor, 0.7)
  g.fillRect(size / 2 - 1 + bodyX, headY + 2, 2, 3)
  
  // 嘴巴
  if (design.expression === 'nervous') {
    g.fillStyle(0x000000, 0.6)
    g.fillRect(size / 2 - 1 + bodyX, headY + 5, 2, 1)
  } else if (design.expression === 'angry') {
    g.fillStyle(0x000000, 1)
    g.fillRect(size / 2 - 2 + bodyX, headY + 5, 4, 1)
  } else {
    g.fillStyle(0x8B4513, 1)
    g.fillRect(size / 2 - 2 + bodyX, headY + 5, 4, 2)
  }
  
  // ========== 身体和衣服 ==========
  const bodyY = headY + 10
  const armOffset = direction !== 'idle' ? Math.cos(frame * Math.PI / 2) * 2 : 0
  
  if (name === 'stan') {
    // Stan：小夹克
    g.fillStyle(design.shirtColor, 1)
    g.fillRect(9 + bodyX, bodyY, 14, 12)
    g.fillStyle(design.jacketColor, 1)
    g.fillRect(8 + bodyX, bodyY - 1, 16, 10)
    g.fillStyle(0x2E5C8A, 1)
    g.fillRect(10 + bodyX, bodyY - 1, 12, 2)
  } else if (name === 'victor') {
    // Victor：米色衬衫
    g.fillStyle(design.shirtColor, 1)
    g.fillRect(8 + bodyX, bodyY, 16, 14)
    g.fillStyle(0xDDD4B8, 1)
    g.fillRect(10 + bodyX, bodyY, 12, 3)
  } else if (name === 'bailey') {
    // Bailey：运动服
    g.fillStyle(design.shirtColor, 1)
    g.fillRect(7 + bodyX, bodyY, 18, 14)
    g.fillStyle(0xC0392B, 1)
    g.fillRect(9 + bodyX, bodyY + 4, 14, 1)
    g.fillRect(9 + bodyX, bodyY + 7, 14, 1)
  }
  
  // 手臂
  if (name === 'stan') {
    g.fillStyle(design.jacketColor, 1)
  } else {
    g.fillStyle(design.shirtColor, 1)
  }
  
  if (direction === 'left' || direction === 'right') {
    const frontArmY = bodyY + 2 + (direction === 'left' ? -armOffset : armOffset)
    const backArmY = bodyY + 2
    if (direction === 'left') {
      g.fillRect(2 + bodyX, frontArmY, 8, 6)
      g.fillRect(22 + bodyX, backArmY, 8, 6)
    } else {
      g.fillRect(22 + bodyX, frontArmY, 8, 6)
      g.fillRect(2 + bodyX, backArmY, 8, 6)
    }
  } else {
    g.fillRect(4 + bodyX, bodyY + 2 + armOffset, 6, 10)
    g.fillRect(22 + bodyX, bodyY + 2 - armOffset, 6, 10)
  }
  
  // 腿部
  const legOffset = direction !== 'idle' ? Math.sin(frame * Math.PI / 2) * 2 : 0
  g.fillStyle(design.pantsColor, 1)
  
  if (direction === 'left' || direction === 'right') {
    const frontLegY = bodyY + 12 + (direction === 'left' ? legOffset : -legOffset)
    const backLegY = bodyY + 12 + (direction === 'left' ? -legOffset : legOffset)
    g.fillRect(10 + bodyX, frontLegY, 5, 8)
    g.fillRect(17 + bodyX, backLegY, 5, 8)
  } else {
    g.fillRect(10 + bodyX, bodyY + 12 - legOffset, 5, 8)
    g.fillRect(17 + bodyX, bodyY + 12 + legOffset, 5, 8)
  }
  
  // 鞋子
  g.fillStyle(0x2F2F2F, 1)
  g.fillRect(9 + bodyX, bodyY + 20, 7, 3)
  g.fillRect(16 + bodyX, bodyY + 20, 7, 3)
  
  return g
}

