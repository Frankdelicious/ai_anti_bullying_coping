// 详细的角色创建函数
// 为每个角色创建独特的像素艺术外观

export function drawCharacterFrame(scene, name, frame, size = 32, offsetY = 0, direction = 'idle', armOffset = 0, legOffset = 0) {
  const g = scene.add.graphics()
  
  // 角色设计配置
  const designs = {
    stan: {
      skin: 0xFFDBAC,
      hair: 0x000000,
      jacket: 0x4A90E2,
      shirt: 0xFFFFFF,
      pants: 0x333333,
      glasses: false,
      hasHeadphones: true, // Stan有耳机
      expression: 'neutral'
    },
    victor: {
      skin: 0xFFE4C4,
      hair: 0x000000,
      shirt: 0xF5F5DC,
      pants: 0x654321,
      glasses: true,
      glassesColor: 0x808080, // 灰色眼镜框
      glassesFrame: true, // 眼镜框，不是墨镜
      expression: 'nervous'
    },
    bailey: {
      skin: 0xFFCC99,
      hair: 0x000000,
      shirt: 0xE74C3C,
      pants: 0x1C1C1C,
      glasses: false,
      hairShort: true, // 短发
      shortSleeve: true, // 短袖
      hasTattoo: true, // 有纹身
      hasChain: true, // 有铁链装饰
      expression: 'tough' // 更厉害的表情
    },
    teacher: {
      skin: 0xFFDBAC,
      hair: 0x4A4A4A, // 灰色头发（中年教师）
      hairStyle: 'short_neat', // 整齐的短发
      suit: 0x2C2C2C, // 深灰色西装
      suitShading: 0x1C1C1C, // 西装阴影
      shirt: 0xFFFFFF, // 白色衬衫
      tie: 0x8B0000, // 深红色领带（严肃）
      tiePattern: true, // 领带图案
      pants: 0x2C2C2C, // 深灰色西裤
      shoes: 0x000000, // 黑色皮鞋
      glasses: true,
      glassesColor: 0x333333, // 深灰眼镜框
      glassesFrame: true,
      hasBook: true, // 手持书本
      bookColor: 0x8B4513, // 棕色书本
      expression: 'serious', // 严肃表情
      facialHair: 'mustache', // 胡子
      isTeacher: true,
      hasDetails: true // 更多细节
    },
    // 路人风格的背景NPC（不太起眼，普通学生）
    student: {
      skin: 0xFFE4C4, // 浅肤色
      hair: 0x2C2C2C, // 深灰色头发（不太起眼）
      shirt: 0x778899, // 浅灰色衬衫（普通）
      pants: 0x696969, // 灰色裤子（普通）
      glasses: false,
      expression: 'neutral', // 中性表情
      isBackgroundNPC: true // 标记为背景NPC
    }
  }
  
  const d = designs[name] || designs.stan
  const bodyX = direction === 'left' ? -1 : (direction === 'right' ? 1 : 0)
  const bodyY = direction === 'up' ? -2 : 0
  const headY = 6 + offsetY + bodyY
  
  // 完全透明背景（确保没有颜色滤镜或背景）
  g.clear()
  // 不绘制任何背景，保持完全透明
  
  // === 头部 ===
  g.fillStyle(d.skin, 1)
  g.fillCircle(size / 2 + bodyX, headY, 10)
  
  // 头发
  g.fillStyle(d.hair, 1)
  if (name === 'teacher' && d.hairStyle === 'short_neat') {
    // 教师：整齐的短发（成熟专业）
    g.fillEllipse(size / 2 + bodyX, headY - 7, 16, 6)
    g.fillRect(6 + bodyX, headY - 6, 20, 6)
    // 整齐的刘海
    g.fillRect(8 + bodyX, headY - 8, 16, 3)
    // 两侧短发（略长于Bailey）
    g.fillRect(5 + bodyX, headY - 4, 5, 8)
    g.fillRect(22 + bodyX, headY - 4, 5, 8)
    // 头发纹理（细节）
    g.fillStyle(d.suitShading || 0x1C1C1C, 0.3)
    g.fillRect(10 + bodyX, headY - 7, 2, 4)
    g.fillRect(14 + bodyX, headY - 7, 2, 4)
    g.fillRect(18 + bodyX, headY - 7, 2, 4)
  } else if (name === 'bailey' && d.hairShort) {
    // Bailey：短发，更短更利落
    g.fillEllipse(size / 2 + bodyX, headY - 6, 16, 6)
    g.fillRect(6 + bodyX, headY - 5, 20, 8)
    // 短发细节（更短的刘海）
    g.fillRect(8 + bodyX, headY - 7, 16, 3)
    // 两侧短发
    g.fillRect(4 + bodyX, headY - 4, 6, 10)
    g.fillRect(22 + bodyX, headY - 4, 6, 10)
  } else if (name === 'student' && d.isBackgroundNPC) {
    // 背景学生：简单的普通发型（不太起眼）
    g.fillEllipse(size / 2 + bodyX, headY - 7, 16, 7)
    g.fillRect(5 + bodyX, headY - 5, 6, 10)
    g.fillRect(21 + bodyX, headY - 5, 6, 10)
    g.fillRect(6 + bodyX, headY - 8, 20, 4) // 简单的刘海
  } else {
    // Stan和Victor：正常长度的头发
    g.fillEllipse(size / 2 + bodyX, headY - 8, 18, 8)
    g.fillRect(4 + bodyX, headY - 5, 8, 12)
    g.fillRect(20 + bodyX, headY - 5, 8, 12)
    g.fillRect(6 + bodyX, headY - 9, 20, 5)
  }
  
  // Stan的耳机
  if (name === 'stan' && d.hasHeadphones) {
    // 耳机头带（在头顶）
    g.fillStyle(0x2C2C2C, 1)
    g.fillRect(6 + bodyX, headY - 10, 20, 3)
    // 左耳机
    g.fillStyle(0x1C1C1C, 1)
    g.fillEllipse(10 + bodyX, headY - 5, 10, 8)
    // 右耳机
    g.fillEllipse(22 + bodyX, headY - 5, 10, 8)
    // 耳机装饰（小点）
    g.fillStyle(0x4A90E2, 0.6)
    g.fillCircle(10 + bodyX, headY - 5, 3)
    g.fillCircle(22 + bodyX, headY - 5, 3)
  }
  
  // === 五官 ===
  const eyeY = headY - 1
  const isBlinking = frame === 3 && direction === 'idle'
  
  if (isBlinking) {
    g.fillStyle(0x000000, 1)
    g.fillRect(10 + bodyX, eyeY, 4, 1)
    g.fillRect(18 + bodyX, eyeY, 4, 1)
  } else {
    if (d.expression === 'nervous') {
      g.fillStyle(0x000000, 1)
      g.fillRect(11 + bodyX, eyeY, 3, 3)
      g.fillRect(19 + bodyX, eyeY, 3, 3)
    } else if (d.expression === 'tough') {
      // Bailey：更厉害的表情（凶狠的眼神）- 更清楚
      g.fillStyle(0x000000, 1)
      // 眼睛（稍微大一点，但依然凶狠）
      g.fillRect(10 + bodyX, eyeY, 4, 3)
      g.fillRect(18 + bodyX, eyeY, 4, 3)
      // 明显的皱眉（向下，更粗）
      g.fillRect(8 + bodyX, eyeY - 5, 10, 2)
      g.fillRect(14 + bodyX, eyeY - 5, 10, 2)
      // 眉毛中间的连接（V字眉）
      g.fillRect(12 + bodyX, eyeY - 4, 8, 1)
      // 眼角细节（显得更锐利）
      g.fillRect(9 + bodyX, eyeY - 1, 1, 1)
      g.fillRect(22 + bodyX, eyeY - 1, 1, 1)
      // 眼睛高光（让眼睛更突出）
      g.fillStyle(0xFFFFFF, 0.8)
      g.fillRect(11 + bodyX, eyeY + 1, 2, 1)
      g.fillRect(19 + bodyX, eyeY + 1, 2, 1)
    } else if (d.expression === 'angry') {
      g.fillStyle(0x000000, 1)
      g.fillRect(10 + bodyX, eyeY - 1, 4, 2)
      g.fillRect(18 + bodyX, eyeY - 1, 4, 2)
      g.fillRect(9 + bodyX, eyeY - 3, 6, 1)
      g.fillRect(17 + bodyX, eyeY - 3, 6, 1)
    } else if (d.expression === 'serious' && name === 'teacher') {
      // 教师：严肃的眼神
      g.fillStyle(0x000000, 1)
      g.fillRect(10 + bodyX, eyeY, 4, 3)
      g.fillRect(18 + bodyX, eyeY, 4, 3)
      // 严肃的眉毛（水平，稍微低）
      g.fillRect(8 + bodyX, eyeY - 3, 8, 2)
      g.fillRect(16 + bodyX, eyeY - 3, 8, 2)
      g.fillStyle(0xFFFFFF, 0.6)
      g.fillRect(11 + bodyX, eyeY + 1, 2, 1)
      g.fillRect(19 + bodyX, eyeY + 1, 2, 1)
    } else {
      g.fillStyle(0x000000, 1)
      g.fillRect(10 + bodyX, eyeY, 4, 4)
      g.fillRect(18 + bodyX, eyeY, 4, 4)
      g.fillStyle(0xFFFFFF, 1)
      g.fillRect(11 + bodyX, eyeY + 1, 2, 2)
      g.fillRect(19 + bodyX, eyeY + 1, 2, 2)
    }
  }
  
  // 胡子（教师）
  if (name === 'teacher' && d.facialHair === 'mustache') {
    g.fillStyle(d.hair, 0.8)
    // 胡子（嘴巴上方）
    g.fillRect(12 + bodyX, headY + 5, 8, 2)
    // 胡子细节
    g.fillStyle(d.hair, 0.6)
    g.fillRect(11 + bodyX, headY + 6, 2, 1)
    g.fillRect(19 + bodyX, headY + 6, 2, 1)
  }
  
  // 眼镜（Victor）- 眼镜框，不是墨镜
  if (d.glasses && d.glassesFrame) {
    // 只绘制眼镜框（透明镜片）
    g.lineStyle(2, d.glassesColor, 1)
    // 左镜框
    g.strokeRect(8 + bodyX, eyeY - 2, 8, 6)
    // 右镜框
    g.strokeRect(16 + bodyX, eyeY - 2, 8, 6)
    // 镜框连接（鼻梁）
    g.fillRect(15 + bodyX, eyeY + 1, 2, 2)
    // 镜腿（侧边）
    g.fillRect(6 + bodyX, eyeY, 3, 2)
    g.fillRect(23 + bodyX, eyeY, 3, 2)
  }
  
  // 鼻子
  g.fillStyle(d.skin, 0.7)
  g.fillRect(size / 2 - 1 + bodyX, headY + 2, 2, 3)
  
  // 嘴巴
  if (d.expression === 'nervous') {
    g.fillStyle(0x000000, 0.6)
    g.fillRect(size / 2 - 1 + bodyX, headY + 5, 2, 1)
  } else if (d.expression === 'tough') {
    // Bailey：更厉害的表情（嘴角向下）
    g.fillStyle(0x000000, 1)
    g.fillRect(size / 2 - 3 + bodyX, headY + 6, 6, 1)
    // 嘴角细节
    g.fillRect(size / 2 - 3 + bodyX, headY + 5, 1, 2)
    g.fillRect(size / 2 + 2 + bodyX, headY + 5, 1, 2)
  } else if (d.expression === 'angry') {
    g.fillStyle(0x000000, 1)
    g.fillRect(size / 2 - 2 + bodyX, headY + 5, 4, 1)
  } else {
    g.fillStyle(0x8B4513, 1)
    g.fillRect(size / 2 - 2 + bodyX, headY + 5, 4, 2)
  }
  
  // === 身体和衣服 ===
  const torsoY = headY + 10
  
  if (name === 'stan') {
    g.fillStyle(d.shirt, 1)
    g.fillRect(9 + bodyX, torsoY, 14, 12)
    g.fillStyle(d.jacket, 1)
    g.fillRect(8 + bodyX, torsoY - 1, 16, 10)
    g.fillStyle(0x2E5C8A, 1)
    g.fillRect(10 + bodyX, torsoY - 1, 12, 2)
  } else if (name === 'victor') {
    g.fillStyle(d.shirt, 1)
    g.fillRect(8 + bodyX, torsoY, 16, 14)
    g.fillStyle(0xDDD4B8, 1)
    g.fillRect(10 + bodyX, torsoY, 12, 3)
  } else if (name === 'student') {
    // 背景学生：简单的灰色衬衫（不太起眼）
    g.fillStyle(d.shirt, 1)
    g.fillRect(8 + bodyX, torsoY, 16, 14)
    // 简单的纽扣（可选）
    g.fillStyle(0x5F5F5F, 0.5)
    g.fillRect(11 + bodyX, torsoY + 2, 1, 1)
    g.fillRect(11 + bodyX, torsoY + 5, 1, 1)
    g.fillRect(11 + bodyX, torsoY + 8, 1, 1)
  } else if (name === 'teacher') {
    // Teacher：专业西装和领带
    // 白色衬衫
    g.fillStyle(d.shirt, 1)
    g.fillRect(8 + bodyX, torsoY, 16, 14)
    
    // 深灰色西装外套
    g.fillStyle(d.suit, 1)
    // 左侧西装翻领
    g.fillRect(7 + bodyX, torsoY - 1, 7, 15)
    // 右侧西装翻领
    g.fillRect(18 + bodyX, torsoY - 1, 7, 15)
    
    // 西装阴影（立体感）
    g.fillStyle(d.suitShading, 0.5)
    g.fillRect(7 + bodyX, torsoY + 10, 7, 4)
    g.fillRect(18 + bodyX, torsoY + 10, 7, 4)
    
    // 西装领子
    g.fillStyle(0x1C1C1C, 1)
    g.fillRect(8 + bodyX, torsoY - 1, 4, 4)
    g.fillRect(20 + bodyX, torsoY - 1, 4, 4)
    
    // 深红色领带
    g.fillStyle(d.tie, 1)
    // 领带结
    g.fillRect(14 + bodyX, torsoY + 1, 4, 3)
    // 领带主体
    g.fillRect(15 + bodyX, torsoY + 4, 2, 9)
    // 领带底部（梯形）
    g.fillRect(14 + bodyX, torsoY + 12, 4, 2)
    
    // 领带图案（条纹）
    if (d.tiePattern) {
      g.fillStyle(0xA52A2A, 0.6)
      g.fillRect(15 + bodyX, torsoY + 6, 2, 1)
      g.fillRect(15 + bodyX, torsoY + 9, 2, 1)
    }
    
    // 西装纽扣（金色）
    g.fillStyle(0xFFD700, 1)
    g.fillCircle(10 + bodyX, torsoY + 5, 1.5)
    g.fillCircle(10 + bodyX, torsoY + 9, 1.5)
    
    // 衬衫纽扣
    g.fillStyle(0xE0E0E0, 1)
    g.fillCircle(16 + bodyX, torsoY + 2, 1)
    
    // 口袋方巾（细节）
    g.fillStyle(0xFFFFFF, 0.8)
    g.fillRect(20 + bodyX, torsoY + 2, 3, 2)
  } else if (name === 'bailey') {
    // Bailey：短袖运动服
    if (d.shortSleeve) {
      g.fillStyle(d.shirt, 1)
      // 短袖上衣（更短）
      g.fillRect(8 + bodyX, torsoY, 16, 12)
      // 短袖细节（露出肩膀一点）
      g.fillStyle(0xC0392B, 1)
      g.fillRect(9 + bodyX, torsoY + 4, 14, 1)
      g.fillRect(9 + bodyX, torsoY + 7, 14, 1)
      // 小纹身（在手臂上）
      if (d.hasTattoo) {
        g.fillStyle(0x000000, 1)
        // 左臂纹身（简单图案）
        g.fillRect(3 + bodyX, torsoY + 4, 3, 3)
        g.fillCircle(4.5 + bodyX, torsoY + 5.5, 1)
        // 右臂纹身
        g.fillRect(26 + bodyX, torsoY + 4, 3, 3)
        g.fillCircle(27.5 + bodyX, torsoY + 5.5, 1)
      }
    } else {
      g.fillStyle(d.shirt, 1)
      g.fillRect(7 + bodyX, torsoY, 18, 14)
      g.fillStyle(0xC0392B, 1)
      g.fillRect(9 + bodyX, torsoY + 4, 14, 1)
      g.fillRect(9 + bodyX, torsoY + 7, 14, 1)
    }
  }
  
  // 手臂
  let shirtColor = name === 'stan' ? d.jacket : d.shirt
  if (name === 'student') {
    shirtColor = d.shirt // 背景学生使用衬衫颜色
  } else if (name === 'teacher') {
    shirtColor = d.suit // 教师使用西装颜色
  }
  g.fillStyle(shirtColor, 1)
  
  if (name === 'bailey' && d.shortSleeve) {
    // Bailey：短袖手臂（更短，露出更多皮肤）
    if (direction === 'left' || direction === 'right') {
      const frontY = torsoY + 2 + (direction === 'left' ? -armOffset : armOffset)
      const backY = torsoY + 2
      if (direction === 'left') {
        g.fillRect(2 + bodyX, frontY, 6, 4)
        g.fillRect(22 + bodyX, backY, 6, 4)
      } else {
        g.fillRect(22 + bodyX, frontY, 6, 4)
        g.fillRect(2 + bodyX, backY, 6, 4)
      }
      // 铁链装饰
      if (d.hasChain) {
        g.fillStyle(0x696969, 1)
        // 左侧铁链
        g.fillRect(1 + bodyX, frontY + 2, 8, 1)
        // 右侧铁链
        g.fillRect(23 + bodyX, backY + 2, 8, 1)
      }
    } else {
      g.fillRect(4 + bodyX, torsoY + 2 + armOffset, 5, 8)
      g.fillRect(23 + bodyX, torsoY + 2 - armOffset, 5, 8)
      // 铁链装饰（正面/背面）
      if (d.hasChain) {
        g.fillStyle(0x696969, 1)
        g.fillRect(3 + bodyX, torsoY + 4 + armOffset, 7, 1)
        g.fillRect(22 + bodyX, torsoY + 4 - armOffset, 7, 1)
        // 链环细节
        g.fillCircle(4 + bodyX, torsoY + 4.5 + armOffset, 1)
        g.fillCircle(8 + bodyX, torsoY + 4.5 + armOffset, 1)
        g.fillCircle(23 + bodyX, torsoY + 4.5 - armOffset, 1)
        g.fillCircle(27 + bodyX, torsoY + 4.5 - armOffset, 1)
      }
    }
  } else {
    // Stan和Victor：正常长袖
    if (direction === 'left' || direction === 'right') {
      const frontY = torsoY + 2 + (direction === 'left' ? -armOffset : armOffset)
      const backY = torsoY + 2
      if (direction === 'left') {
        g.fillRect(2 + bodyX, frontY, 8, 6)
        g.fillRect(22 + bodyX, backY, 8, 6)
      } else {
        g.fillRect(22 + bodyX, frontY, 8, 6)
        g.fillRect(2 + bodyX, backY, 8, 6)
      }
    } else {
      g.fillRect(4 + bodyX, torsoY + 2 + armOffset, 6, 10)
      g.fillRect(22 + bodyX, torsoY + 2 - armOffset, 6, 10)
    }
  }
  
  // 腿部
  g.fillStyle(d.pants, 1)
  if (direction === 'left' || direction === 'right') {
    const frontLeg = torsoY + 12 + (direction === 'left' ? legOffset : -legOffset)
    const backLeg = torsoY + 12 + (direction === 'left' ? -legOffset : legOffset)
    g.fillRect(10 + bodyX, frontLeg, 5, 8)
    g.fillRect(17 + bodyX, backLeg, 5, 8)
  } else {
    g.fillRect(10 + bodyX, torsoY + 12 - legOffset, 5, 8)
    g.fillRect(17 + bodyX, torsoY + 12 + legOffset, 5, 8)
  }
  
  // 鞋子
  g.fillStyle(0x2F2F2F, 1)
  g.fillRect(9 + bodyX, torsoY + 20, 7, 3)
  g.fillRect(16 + bodyX, torsoY + 20, 7, 3)
  
  // 教师手持书本
  if (name === 'teacher' && d.hasBook) {
    const bookX = 3 + bodyX
    const bookY = torsoY + 6
    
    // 书本主体（棕色）
    g.fillStyle(d.bookColor || 0x8B4513, 1)
    g.fillRect(bookX, bookY, 9, 11)
    
    // 书本阴影（立体感）
    g.fillStyle(0x654321, 1)
    g.fillRect(bookX + 7, bookY + 1, 2, 10)
    
    // 书本边框
    g.lineStyle(1, 0x3E2723, 1)
    g.strokeRect(bookX, bookY, 9, 11)
    
    // 书页（白色边缘，多层）
    g.fillStyle(0xFFFFFF, 1)
    g.fillRect(bookX + 8, bookY + 1, 1, 9)
    g.fillStyle(0xF5F5DC, 1)
    g.fillRect(bookX + 7, bookY + 1, 1, 9)
    
    // 书本封面装饰（标题区域）
    g.fillStyle(0xFFD700, 0.6)
    g.fillRect(bookX + 1, bookY + 2, 6, 3)
    
    // 书脊线
    g.fillStyle(0x5C3317, 1)
    g.fillRect(bookX + 4, bookY, 1, 11)
    
    // 书本细节线条
    g.fillStyle(0x3E2723, 0.4)
    g.fillRect(bookX + 1, bookY + 6, 6, 1)
    g.fillRect(bookX + 1, bookY + 8, 6, 1)
    
    // 手握着书（皮肤色手指，更真实）
    g.fillStyle(d.skin, 1)
    // 左手拇指
    g.fillRect(bookX - 2, bookY + 4, 3, 3)
    // 左手其他手指
    g.fillRect(bookX - 1, bookY + 7, 2, 3)
    // 右手拇指
    g.fillRect(bookX + 8, bookY + 4, 3, 3)
    // 右手其他手指
    g.fillRect(bookX + 8, bookY + 7, 2, 3)
    
    // 手指阴影
    g.fillStyle(0xFFB380, 0.5)
    g.fillRect(bookX - 1, bookY + 5, 1, 2)
    g.fillRect(bookX + 9, bookY + 5, 1, 2)
  }
  
  return g
}

