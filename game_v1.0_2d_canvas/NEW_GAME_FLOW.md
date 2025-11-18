# 新的游戏流程设计

## 问题解决

原有的对话系统会导致游戏冻结，因为：
1. 对话显示时会阻止玩家移动 (`player.canMove = false`)
2. 复杂的键盘监听系统可能产生冲突
3. UIScene的对话状态管理过于复杂

## 新的设计

### 核心原则
**游戏永远不会被阻止！玩家始终可以移动和交互！**

### 新的通知系统

#### 1. 开场旁白 (`showSimpleNotification`)
- 在屏幕顶部显示通知文本
- **不阻止玩家移动**
- 5秒后自动消失，或按ENTER提前关闭
- 使用简单的文本+背景框，不需要复杂的UI

#### 2. NPC交互 (`showNPCInteraction`)
- 当玩家按空格与NPC交互时
- 显示NPC的对话文本（在屏幕顶部）
- **不阻止玩家移动**
- 玩家可以继续探索，同时看到对话内容
- 6秒后自动消失

#### 3. 游戏流程

```
1. 玩家进入教室场景
   ↓
2. 显示开场旁白（非阻塞通知）
   ↓
3. 玩家立即可以移动（不受任何限制）
   ↓
4. 玩家靠近NPC时，显示"Press SPACE to talk"
   ↓
5. 按空格后，在屏幕顶部显示NPC对话（非阻塞）
   ↓
6. 玩家可以继续移动和探索
   ↓
7. 靠近门时，显示"Press ENTER to enter hallway"
   ↓
8. 按回车进入下一个场景
```

### 代码改动

#### ClassroomScene.js
- ✅ 移除了 `displayOpeningNarration()` 中对 `player.canMove = false` 的设置
- ✅ 移除了所有复杂的对话函数（`startDialogue`, `actuallyShowDialogue`, `onDialogueComplete` 等）
- ✅ 移除了 `update()` 中对 `dialogueActive` 的检查
- ✅ 新增了 `showSimpleNotification()` - 简单的非阻塞通知系统
- ✅ 新增了 `showNPCInteraction()` - 简单的NPC交互

#### UIScene.js
- ⚠️ 保留了原有的对话框系统（但不再被ClassroomScene使用）
- ⚠️ 可以继续使用UIScene的对话框，但需要通过简单通知系统调用

### 关键代码

```javascript
// 显示简单的非阻塞通知
showSimpleNotification(name, text, duration = 3000) {
  // 在屏幕顶部创建通知背景和文本
  // 不阻止玩家移动
  // 自动消失或按ENTER关闭
}

// NPC交互（非阻塞）
showNPCInteraction(npc) {
  // 显示NPC对话文本
  // 不阻止玩家移动
  // 玩家可以继续探索
}
```

### 优势

1. **永远不会冻结** - 玩家始终可以移动
2. **简单可靠** - 没有复杂的状态管理
3. **更好的体验** - 玩家可以边看对话边探索
4. **易于扩展** - 可以轻松添加更多通知类型

### 未来改进方向

1. **通知队列** - 如果多个通知同时触发，可以排队显示
2. **更丰富的UI** - 可以美化通知样式，但不影响游戏运行
3. **可选的阻塞模式** - 对于重要剧情，可以添加可选的阻塞式对话框
4. **对话历史** - 记录玩家看过的对话

## 测试要点

1. ✅ 开场旁白不阻止移动
2. ✅ NPC对话不阻止移动
3. ✅ 玩家可以随时移动
4. ✅ 通知可以正确显示和消失
5. ✅ 游戏不会冻结

