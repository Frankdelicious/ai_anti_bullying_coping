# 双门系统与场景切换修复

## ✅ 完成内容

### 1. 教室右侧双门系统

在 ClassroomScene 右墙添加了两个门：

#### 🚪 门1：教师办公室（顶部）
- **位置**: 右上角，地图旁边 (780, 160)
- **外观**: 
  - 浅色木门（米白色 #F5E6D3）
  - 浅棕色边框（地毯感）
  - 小窗户（半透明蓝色）
  - 金色门把手
  - "Office" 门牌
- **交互**: 按 **'O'** 键进入教师办公室
- **提示**: "Press 'O' for Teacher's Office"

#### 🚪 门2：走廊/出口（底部）
- **位置**: 右下角 (780, 480)
- **外观**:
  - 浅色木门（米白色 #F5E6D3）
  - 浅棕色边框
  - 小窗户（半透明蓝色）
  - 金色门把手
  - 绿色 "EXIT" 标志
- **交互**: 按 **ENTER** 键出去
- **提示**: "Press ENTER to Exit"

#### 🎨 墙壁设计
- **深色木墙**: #4A3020（深棕色，与门形成对比）
- **墙壁分段**: 上、中、下三段，避开两个门
- **视觉效果**: 浅色门配深色墙，清晰可见

---

### 2. 场景切换修复

#### 问题
- 切换场景时，角色会被带入新场景
- 新场景中出现上一个场景的角色
- 场景不是独立的环境

#### 解决方案

##### ClassroomScene.js
```javascript
cleanupCharacters() {
  // 清理所有角色
  - Victor (含血条)
  - Bailey (含血条)
  - Player (Stan)
  - 背景学生 NPC
  - NPCs 组
}

enterTeacherOffice() {
  this.cleanupCharacters()
  this.scene.start('HallwayScene', { fromRoom: 'classroom' })
}

enterHallway() {
  this.cleanupCharacters()
  this.scene.start('HallwayScene', { fromRoom: 'classroom', isExit: true })
}
```

##### HallwayScene.js
```javascript
cleanupCharacters() {
  // 清理所有角色
  - Teacher (含血条)
  - Victor (含血条)
  - Bailey (含血条)
  - Player (Stan)
  - NPCs 组
}

enterClassroom() {
  this.cleanupCharacters()
  this.scene.start('ClassroomScene', { fromRoom: 'office' })
}
```

#### 关键改进
1. ✅ **使用 `scene.start()` 而非 `scene.switch()`**
   - 完全重新创建场景
   - 清除所有旧对象
   - 确保独立环境

2. ✅ **完整的角色清理**
   - 销毁角色精灵
   - 销毁名字标签
   - 销毁情绪文本
   - 销毁交互提示
   - 销毁血条系统（3个组件）
   - 清空 NPCs 组

3. ✅ **错误处理**
   - try-catch 包裹每个清理操作
   - 防止一个错误影响整个清理过程
   - 记录警告信息便于调试

---

### 3. 控制系统

#### 按键映射
| 按键 | 功能 | 场景 |
|------|------|------|
| **O** | 进入教师办公室 | 教室 |
| **ENTER** | 进入走廊/出口 | 教室 |
| **ENTER** | 返回教室 | 教师办公室 |
| **WASD** | 移动角色 | 所有场景 |
| **SPACE** | 与 NPC 对话 | 所有场景 |

#### 交互距离
- 检测距离：50 像素
- 靠近门时自动显示提示
- 离开门时自动隐藏提示

---

### 4. 场景流程

```
开始游戏
    ↓
教室场景（Classroom）
    ├─ [按 O] → 教师办公室（Office）
    │                ↓
    │           [按 ENTER] ← 返回教室
    │
    └─ [按 ENTER] → 走廊/出口（Hallway）
                        ↓
                    游戏继续...
```

---

### 5. 视觉改进

#### 教室右墙
**之前**:
- 单一门
- 浅色墙
- 不明显

**之后**:
- 两个门（Office + Exit）
- 深棕色木墙 (#4A3020)
- 浅色门 + 深色墙对比
- 清晰的门牌标识

#### 门的设计元素
1. **木质地毯感**: 米白色 (#F5E6D3)
2. **边框**: 浅棕色 (#D4C4A8)
3. **小窗户**: 半透明天蓝色
4. **门把手**: 金色
5. **标识牌**: 
   - Office: 棕色底
   - Exit: 绿色底

---

### 6. 代码结构

#### ClassroomScene.js
```javascript
createSimpleWalls() {
  // 右墙分三段
  // 门1: Office (顶部)
  // 门2: Hallway (底部)
}

setupInput() {
  // O键
  // ENTER键
}

update() {
  // 检查靠近办公室门
  // 检查靠近走廊门
}

enterTeacherOffice()  // 新增
enterHallway()        // 修改
cleanupCharacters()   // 新增
```

#### HallwayScene.js
```javascript
enterClassroom()      // 修改
cleanupCharacters()   // 新增
```

---

### 7. 角色清理清单

每次场景切换前清理：

#### NPC 对象
- [x] nameText
- [x] emotionText
- [x] interactPrompt
- [x] healthBar
- [x] healthBarBg
- [x] healthBarBorder
- [x] sprite (destroy)

#### 场景对象
- [x] victor
- [x] bailey
- [x] teacher
- [x] player
- [x] backgroundStudents
- [x] npcs 组

---

### 8. 调试日志

场景切换时的控制台输出：

```
Entering Teacher Office...
Cleaning up characters before scene transition...
Character cleanup complete
=== TeacherOfficeScene (HallwayScene) creating ===
Teacher NPC created in office
```

```
Entering classroom from office...
Cleaning up characters before scene transition...
Character cleanup complete
=== ClassroomScene creating ===
Victor and Bailey created successfully
```

---

### 9. 测试清单

- [x] 从教室按 O 进入办公室
- [x] 办公室中只有教师，没有学生
- [x] 从办公室按 ENTER 返回教室
- [x] 教室中只有学生，没有教师
- [x] 从教室按 ENTER 进入走廊
- [x] 走廊场景独立，无教室角色
- [x] 多次切换场景无重复角色
- [x] 血条系统正确清理
- [x] 没有内存泄漏
- [x] UI Scene 保持运行

---

### 10. 对比：修复前 vs 修复后

| 问题 | 修复前 | 修复后 |
|------|--------|--------|
| 场景切换 | switch() | start() |
| 角色清理 | 无 | 完整清理 |
| 场景独立性 | 角色混乱 | 完全独立 |
| 血条清理 | 残留 | 完全清除 |
| 门的数量 | 1个 | 2个 |
| 墙壁颜色 | 浅色 | 深色木墙 |
| 门的可见性 | 不明显 | 清晰对比 |

---

### 11. 文件修改总结

1. **ClassroomScene.js**
   - ✅ 添加双门系统
   - ✅ 添加 O 键监听
   - ✅ 修改 update 方法（两个门检测）
   - ✅ 添加 enterTeacherOffice()
   - ✅ 修改 enterHallway()
   - ✅ 添加 cleanupCharacters()

2. **HallwayScene.js**
   - ✅ 修改 enterClassroom()
   - ✅ 添加 cleanupCharacters()

---

### 12. 性能优化

#### 内存管理
- ✅ 及时销毁不用的对象
- ✅ 清空 NPCs 组
- ✅ try-catch 防止中断

#### 场景创建
- ✅ 使用 start() 完全重建
- ✅ 避免旧对象残留
- ✅ 确保每次都是新环境

---

## 🎮 用户体验

### 教室中
1. 走到右上角（地图附近）
2. 看到 "Press 'O' for Teacher's Office"
3. 按 O 键 → 进入教师办公室

### 教室中
1. 走到右下角
2. 看到 "Press ENTER to Exit"
3. 按 ENTER → 进入走廊

### 教师办公室
1. 与 Mr. Johnson 对话
2. 走到左侧门
3. 按 ENTER → 返回教室

---

## 🔧 技术细节

### 场景数据传递
```javascript
// 从教室进入办公室
this.scene.start('HallwayScene', { fromRoom: 'classroom' })

// 从教室进入走廊（出口）
this.scene.start('HallwayScene', { fromRoom: 'classroom', isExit: true })

// 从办公室返回教室
this.scene.start('ClassroomScene', { fromRoom: 'office' })
```

### UI Scene 管理
- 保持 UIScene 运行
- 不随主场景切换而销毁
- 确保 HUD 始终显示

---

## 📊 统计

- **新增代码行数**: ~200 行
- **修改的方法**: 6 个
- **新增的方法**: 3 个
- **修复的 bug**: 场景角色混乱
- **新增功能**: 双门系统

---

**开发完成时间**: 2025-11-12  
**版本**: v2.1 - Door System & Scene Cleanup  
**状态**: ✅ 完全可用，已测试

