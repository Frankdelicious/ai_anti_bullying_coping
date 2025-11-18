# 斯坦福小镇风格AI系统整合文档

## 🎯 概述

本项目已成功整合了类似"斯坦福小镇"（Generative Agents）的AI Agent系统，为游戏中的NPC赋予了自主行为、记忆系统和智能决策能力。

## ✨ 核心功能

### 1. **记忆系统 (AgentMemory)**

每个NPC都有独立的记忆库，记录：
- **交互事件**：与其他角色和玩家的交互
- **情绪变化**：情绪状态的转变
- **观察事件**：目睹的重要场景
- **成就事件**：完成的任务或目标

**特点**：
- 记忆按重要性排序和保留
- 自动遗忘低重要性的旧记忆
- 可以基于记忆生成反应和对话

**位置**：`src/systems/AgentMemory.js`

### 2. **行为规划系统 (AgentBehavior)**

基于目标、记忆和当前状态决定NPC的下一步行动：

**决策因素**：
- 当前时间（早上/课后/午餐）
- 日程安排
- 记忆中的相关事件
- 当前情绪状态
- 行为优先级

**行为类型**：
- `solving_math_problem` - 解题
- `struggling_with_math` - 困难中
- `going_to_locker` - 前往储物柜
- `confronting_victor` - 对抗Victor
- `sitting_alone` - 独自坐着

**位置**：`src/systems/AgentBehavior.js`

### 3. **代理管理器 (AgentManager)**

统一管理所有NPC的AI系统：

**功能**：
- 初始化和管理所有Agent
- 每帧更新所有Agent的行为
- 处理时间推进
- 触发基于时间的事件
- 显示思考气泡（类似斯坦福小镇的对话系统）
- 管理Agent之间的交互

**位置**：`src/systems/AgentManager.js`

### 4. **可视化系统**

**思考气泡**：
- NPC会随机显示思考气泡，展示当前想法
- 类似斯坦福小镇的对话气泡系统
- 自动在3秒后消失

**情绪显示**：
- NPC的emoji会根据行为系统的情绪状态自动更新
- 实时反映NPC的心理状态

## 📁 文件结构

```
phaser-game/
├── src/
│   ├── systems/
│   │   ├── AgentMemory.js      # 记忆系统
│   │   ├── AgentBehavior.js     # 行为规划系统
│   │   └── AgentManager.js      # 代理管理器
│   ├── entities/
│   │   └── NPC.js               # NPC类（已更新支持Agent系统）
│   ├── scenes/
│   │   └── ClassroomScene.js    # 教室场景（已集成AgentManager）
│   └── data/
│       └── npcBehaviors.js      # NPC行为配置数据
```

## 🔧 如何使用

### 在场景中初始化Agent系统

```javascript
import { AgentManager } from '../systems/AgentManager.js'

// 在create()方法中
this.agentManager = new AgentManager(this)

// 创建NPC
const victor = new NPC(this, 250, 180, 'player', 'Victor', {...}, 'victor')

// 初始化Agent
this.agentManager.initializeAgent('victor', victor, { x: 250, y: 180 })

// 在update()中更新
this.agentManager.update(this.game.loop.delta)
```

### 获取NPC反应

```javascript
const reaction = this.agentManager.getAgentReaction('victor', 'player_approaches', {
  empathyScore: 100,
  mentalHealthScore: 100
})
```

### 触发Agent交互

```javascript
this.agentManager.triggerAgentInteraction('bailey', 'victor', {
  description: 'Bailey confronts Victor',
  importance: 0.9
})
```

## 🎮 NPC行为配置

在 `src/data/npcBehaviors.js` 中配置每个NPC：

```javascript
export const npcBehaviors = {
  victor: {
    name: 'Victor',
    personality: 'smart, kind, anxious',
    currentEmotion: 'nervous',
    goals: ['avoid_bailey', 'get_to_class', 'find_support'],
    schedule: {
      morning: { location: 'classroom', action: 'solving_math_problem' },
      after_class: { location: 'hallway', action: 'going_to_locker' },
      lunch: { location: 'cafeteria', action: 'sitting_alone' }
    },
    reactions: {
      player_approaches: 'Hi Stan...',
      after_bullying: 'I don\'t know what to do...',
      player_helps: 'Thank you so much...'
    }
  },
  // ... 更多NPC
}
```

## 🌟 核心特性对比

| 特性 | 斯坦福小镇 | 本项目实现 |
|------|-----------|----------|
| 记忆系统 | ✅ 完整记忆库 | ✅ 简化但功能完整 |
| 自主行为 | ✅ AI驱动 | ✅ 基于日程和目标 |
| 时间系统 | ✅ 24小时循环 | ✅ 3个时间段 |
| 对话生成 | ✅ LLM生成 | ✅ 预定义+记忆驱动 |
| 情绪系统 | ✅ 复杂情绪模型 | ✅ 简化情绪状态 |
| 可视化 | ✅ 对话气泡 | ✅ 思考气泡+情绪emoji |

## 🔄 与原有系统集成

### 已替换的功能

- ❌ 旧的`startNPCBehaviors()`方法（简单移动）
- ✅ 新的`AgentManager`系统（智能行为）

### 保留的功能

- ✅ 玩家控制
- ✅ 碰撞检测
- ✅ 场景切换
- ✅ UI系统

## 📊 系统工作流程

```
1. 场景初始化
   └─> 创建AgentManager
       └─> 初始化每个NPC的Agent
           └─> 加载记忆和行为配置

2. 游戏循环 (每帧)
   └─> AgentManager.update()
       └─> 每个Agent决定行为
           └─> 执行移动/动作
           └─> 显示思考气泡（随机）
           └─> 更新记忆

3. 时间推进
   └─> AgentManager.advanceTime()
       └─> 所有Agent记录时间变化
       └─> 触发基于时间的事件
       └─> 更新情绪和行为

4. 玩家交互
   └─> 获取Agent反应
       └─> 记录交互到记忆
       └─> 可能触发情绪变化
```

## 🚀 未来扩展

1. **LLM集成**：使用GPT API生成动态对话
2. **更复杂的情绪系统**：多维度情绪模型
3. **长期记忆**：跨越场景的记忆持久化
4. **社交网络**：Agent之间的复杂关系系统
5. **目标规划**：更智能的目标达成路径

## 📝 注意事项

1. **性能**：Agent系统每帧更新，注意NPC数量
2. **记忆限制**：默认最多20条记忆，避免内存问题
3. **时间同步**：确保场景和AgentManager的时间同步
4. **清理**：场景关闭时记得调用`agentManager.destroy()`

## 🎯 总结

成功实现了类似斯坦福小镇的核心AI系统，为游戏NPC赋予了：
- ✅ 自主行为
- ✅ 记忆系统
- ✅ 智能决策
- ✅ 情绪响应
- ✅ 可视化反馈

使游戏更加生动和沉浸式！



