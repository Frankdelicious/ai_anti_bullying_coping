# 剧情整合总结 - Victor 血条系统

## 📋 任务完成

✅ 为 Victor 和 Bailey 添加头顶血条  
✅ 将血条系统与游戏剧情整合  
✅ 自动触发伤害效果  
✅ 添加视觉反馈效果

## 🎬 剧情时间线与血量变化

### 场景 1: 教室开场（ClassroomScene）

**触发时机**: 开场旁白播放完毕

**剧情内容**:
```
旁白1: "It's math class. Victor just solved a difficult problem. 
        Bailey didn't, and looks upset. You, Stan, sit behind them 
        and notice Bailey's face turn red."

旁白2: "Bailey then smash Victor with his book, yelling 
        'Wow the nerdy Vic thinks he is the coolest after 
        solving a math problem'."
```

**血量变化**:
- **伤害**: -35 点
- **Victor 血量**: 100 → 65 (65%)
- **血条颜色**: 🟢 绿色 (仍然健康)

**视觉效果**:
- Victor 闪烁 3 次（alpha: 1 → 0.3 → 1）
- Victor 表情变为 😢 悲伤
- Bailey 表情为 😠 愤怒
- 播放受击音效（如果可用）

---

### 场景 2: 走廊对抗（HallwayScene）

**触发时机**: 进入走廊后对抗场景开始

**剧情内容**:
```
Bailey: "You think you're better than me!"
Victor: "I... I didn't mean to..."
Bailey: "Stop making excuses! You always show off in class!"
[Bailey 推搡 Victor 并打掉笔记本]
旁白: "Bailey knocks Victor's notebook to the ground."
```

**血量变化**:
- **伤害**: -25 点
- **Victor 血量**: 65 → 40 (40%)
- **血条颜色**: 🟡 黄色 (健康状况一般)

**视觉效果**:
- Victor 被推动（x 位置抖动）
- Victor 闪烁 3 次（alpha: 1 → 0.4 → 1）
- Victor 表情保持 😢 悲伤/😰 紧张
- Bailey 表情保持 😠 愤怒
- 播放受击音效（如果可用）

---

## 📊 血量统计

| 场景 | 事件 | 伤害 | 当前血量 | 状态 | 颜色 |
|------|------|------|----------|------|------|
| 开始 | 游戏初始化 | - | 100/100 | 健康 | 🟢 绿色 |
| 教室 | Bailey 用书砸 | -35 | 65/100 | 中度受伤 | 🟢 绿色 |
| 走廊 | Bailey 推搡 + 笔记本 | -25 | 40/100 | 警告状态 | 🟡 黄色 |
| 如果继续 | 进一步霸凌 | -15~20 | <30/100 | 危险 | 🟠 橙红色 |

---

## 🎨 视觉效果详细说明

### 血条颜色系统
```javascript
// 血量 > 60%
血条颜色: 0x00FF00 (绿色)
状态: 健康

// 血量 30% - 60%
血条颜色: 0xFFFF00 (黄色)
状态: 警告

// 血量 < 30%
血条颜色: 0xFF6600 (橙红色)
状态: 危险
```

### 受伤动画
```javascript
// 教室场景 - 被书砸
- 闪烁: alpha 0.3 → 1, 持续 100ms, 重复 2 次
- 延迟: 500ms（配合旁白节奏）

// 走廊场景 - 被推搡
- 位置抖动: x-10 → x, 持续 100ms, 重复 1 次
- 闪烁: alpha 0.4 → 1, 持续 150ms, 重复 2 次
- 延迟: 3000ms（配合对抗场景动画）
```

---

## 🔧 技术实现

### ClassroomScene.js 修改
```javascript
displayOpeningNarration() {
  // 旁白结束后调用
  this.applyOpeningDamage()
}

applyOpeningDamage() {
  // 延迟 500ms 后
  this.victor.damageHealth(35)
  // 添加闪烁效果
  // 改变情绪
}
```

### HallwayScene.js 修改
```javascript
events.on('story-progress-changed', (sceneId) => {
  if (sceneId === 'confrontation_scene') {
    // 对抗场景脚本执行后延迟 3000ms
    this.time.delayedCall(3000, () => {
      this.applyConfrontationDamage()
    })
  }
})

applyConfrontationDamage() {
  this.victor.damageHealth(25)
  // 添加抖动和闪烁效果
}
```

### NPC.js 新增方法
```javascript
// 血量管理
setHealth(value)        // 设置血量（0-100）
damageHealth(amount)    // 造成伤害
healHealth(amount)      // 恢复血量
updateHealthBar()       // 更新血条显示

// 血条创建
createHealthBar(scene, x, y)  // 创建血条UI
```

---

## 🎮 玩家体验流程

1. **游戏开始**
   - 进入教室，看到 Victor 和 Bailey
   - 两人都有绿色满血条

2. **开场旁白**
   - 阅读旁白了解情况
   - 第二段旁白：Bailey 砸 Victor

3. **视觉冲击**
   - Victor 闪烁！
   - 血条缩短到 65%
   - 表情变为悲伤

4. **情节发展**
   - 按 ENTER 进入走廊
   - 对抗场景自动触发

5. **对抗场景**
   - Bailey 推搡 Victor
   - Victor 再次闪烁和抖动
   - 血条变黄，降到 40%

6. **教育意义**
   - 可视化霸凌的累积伤害
   - 血条颜色变化提醒严重性
   - 促使玩家思考如何帮助 Victor

---

## 🎯 教育价值

### 可视化伤害
- 霸凌不仅是物理的，也是心理的
- 血条代表 Victor 的身心状态
- 每次欺负都会累积伤害

### 情绪表达
- 结合表情系统（😢 😰 😠）
- 动画效果增强共情
- 玩家能感受到 Victor 的痛苦

### 行动呼吁
- 血条颜色变化提醒危急
- 黄色 = 需要帮助
- 橙红色 = 紧急情况
- 促使玩家做出友善选择

---

## 🧪 测试快捷键

开发调试用（保留原有功能）：

| 按键 | 功能 |
|------|------|
| 1 | Victor -20 血量 |
| 2 | Bailey -20 血量 |
| 3 | 所有角色 +30 血量 |
| 4 | 重置到满血 |

---

## 📁 修改的文件

1. ✅ `src/entities/NPC.js` - 血条系统核心
2. ✅ `src/scenes/ClassroomScene.js` - 开场伤害
3. ✅ `src/scenes/HallwayScene.js` - 对抗伤害
4. ✅ `README.md` - 文档更新
5. ✅ `HEALTH_BAR_FEATURE.md` - 功能说明
6. ✅ `STORY_INTEGRATION_SUMMARY.md` - 本文档

---

## 🔮 未来扩展建议

### 玩家选择影响血量
```javascript
// 好的选择 - 恢复血量
if (choice === 'help_victor') {
  victor.healHealth(20)
  showMessage('Victor feels supported!')
}

// 坏的选择 - 继续伤害
if (choice === 'ignore') {
  victor.damageHealth(10)
  showMessage('Victor feels more alone...')
}
```

### 血量影响对话
```javascript
if (victor.health < 30) {
  dialogue = "I... I can't take this anymore..."
} else if (victor.health < 60) {
  dialogue = "Thanks for noticing... I'm not okay."
} else {
  dialogue = "I'm handling it, but it's hard."
}
```

### 结局系统
```javascript
// Victor 的最终血量影响结局
if (victor.health < 20) {
  ending = 'BAD_ENDING_VICTOR_SEVERELY_HURT'
} else if (victor.health < 50) {
  ending = 'NEUTRAL_ENDING_VICTOR_STILL_STRUGGLING'
} else if (victor.health > 80) {
  ending = 'GOOD_ENDING_VICTOR_RECOVERS'
}
```

---

**开发完成**: 2025-11-12  
**功能状态**: ✅ 完全可用  
**测试状态**: 准备就绪

