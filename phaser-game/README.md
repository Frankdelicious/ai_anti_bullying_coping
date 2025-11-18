# 🎮 Middle School Chronicles - Phaser 3 Edition

一个专业的、像素风格的反霸凌教育游戏，使用 Phaser 3 游戏引擎构建。

## ✨ 特性

### 🎨 专业游戏引擎
- **Phaser 3** - 成熟的 2D 游戏引擎
- **像素艺术风格** - 可爱的复古美学
- **流畅动画** - 内置补间和物理引擎
- **模块化设计** - 易于扩展和维护

### 🎭 沉浸式体验
- **多个场景** - 教室、走廊、食堂
- **生动的 NPC** - 带情绪表情和动画
- **角色血条** - Victor 和 Bailey 头顶显示动态血条，随剧情自动更新
- **实时反馈** - HUD 显示分数和状态
- **分支故事** - 你的选择影响结局
- **剧情触发** - 开场时 Bailey 用书砸 Victor 会自动减少血量

### 📚 教育价值
- **基于真实场景** - 学校霸凌情况
- **多角度理解** - 旁观者、霸凌者、受害者
- **即时反馈** - 了解选择的影响
- **求助资源** - 提供真实的帮助热线

---

## 🚀 快速开始

### 安装

```bash
cd phaser-game
npm install
```

### 运行

```bash
npm run dev
```

游戏会在 `http://localhost:3000` 打开

### 构建

```bash
npm run build
```

---

## 🎮 游戏操作

### 移动
- **WASD** 或 **方向键** - 移动角色

### 互动
- **空格键** - 与 NPC 对话
- **回车键 (ENTER)** - 关闭对话 / 进入任何门（统一规则）
  - 靠近办公室门按 ENTER = 进入教师办公室
  - 靠近出口门按 ENTER = 离开教室（坏结局）

### 测试功能（开发调试）
- **数字键 1** - Victor 受到 20 点伤害
- **数字键 2** - Bailey 受到 20 点伤害
- **数字键 3** - 所有角色恢复 30 点血量
- **数字键 4** - 重置所有角色血量到满

---

## 📁 项目结构

```
phaser-game/
├── src/
│   ├── main.js              # 游戏入口和配置
│   ├── scenes/              # 游戏场景
│   │   ├── BootScene.js     # 加载场景
│   │   ├── MenuScene.js     # 菜单场景
│   │   ├── ClassroomScene.js # 教室场景
│   │   ├── HallwayScene.js  # 走廊场景
│   │   └── UIScene.js       # UI 覆盖层
│   └── entities/            # 游戏实体
│       ├── Player.js        # 玩家类
│       └── NPC.js           # NPC 类
├── data/                    # JSON 数据
│   ├── npcs.json           # NPC 配置
│   ├── story.json          # 故事流程
│   └── dialogues.json      # 对话和提示
├── assets/                  # 游戏资源（可选）
│   ├── sprites/            # 精灵图
│   ├── audio/              # 音频文件
│   └── ui/                 # UI 资源
├── index.html              # HTML 入口
├── package.json            # 依赖配置
└── vite.config.js          # Vite 配置
```

---

## 🎨 场景系统

### 1. BootScene（启动场景）
- 加载所有资源
- 创建像素精灵
- 显示加载进度

### 2. MenuScene（菜单场景）
- 游戏标题
- 开始按钮
- 操作说明

### 3. ClassroomScene（教室场景）
- 数学课场景
- Victor 和 Bailey
- 开场剧情触发
- 两个门：办公室门（右上）和出口门（右下）

### 4. HallwayScene（走廊/办公室场景）
- **模式A：教师办公室** - 从办公室门进入
  - Mr. Johnson 教师
  - 寻求帮助的地方
  - 继续游戏路径
- **模式B：空荡走廊（坏结局）** - 从出口门离开
  - 逃避问题的后果
  - Victor 住院 3 个月
  - 同理心降为 0
  - 游戏结束（可重新开始）

### 5. UIScene（UI 场景）
- HUD 显示
- 对话框系统
- 选择框系统

---

## 👥 角色系统

### Stan（玩家）
- **颜色**：蓝色 (#4A90E2)
- **角色**：旁观者
- **特点**：可移动，玩家控制

### Victor（受害者）
- **颜色**：紫色 (#9B59B6)
- **情绪**：😰 紧张
- **性格**：聪明、善良、焦虑

### Bailey（霸凌者）
- **颜色**：红色 (#E74C3C)
- **情绪**：😠 愤怒
- **背景**：父母离婚，感到沮丧

---

## 📊 评分系统

### 同情心指数（Empathy Score）
- **起始值**：100
- **范围**：0-100
- **颜色**：
  - 🟢 绿色（>70）- 高同情心
  - 🟡 黄色（40-70）- 中等同情心
  - 🔴 红色（<40）- 低同情心

### 结局判定
- **最佳结局**：同情心 ≥ 85
- **好结局**：同情心 60-84
- **坏结局**：同情心 < 60
- **即时坏结局**：按 ENTER 离开教室（逃避问题）→ 同理心立即降为 0

---

## 🎯 故事流程

```
开始菜单
    ↓
教室场景（Morning）
    ↓
开场剧情：Victor 解题，Bailey 用书砸他
    ↓
第一个关键决策：
  ├─ [办公室门] 按 ENTER 进入教师办公室
  │       ↓
  │   寻求帮助（正确选择）
  │       ↓
  │   继续游戏...
  │
  └─ [出口门] 按 ENTER 离开教室
          ↓
      逃避问题（错误选择）
          ↓
      ⚠️ 坏结局触发 ⚠️
          ↓
      Victor 住院 3 个月
      同理心 → 0
      Bailey 嘲笑你的懦弱
          ↓
      [R] 重新开始 / [M] 返回菜单
```

---

## 🔧 技术特性

### Phaser 3 优势
- ✅ **高性能** - WebGL 渲染
- ✅ **内置物理** - Arcade Physics
- ✅ **补间动画** - 流畅的过渡效果
- ✅ **场景管理** - 多场景并行
- ✅ **输入系统** - 键盘、鼠标、触摸
- ✅ **音频支持** - 完整的音频系统

### 像素艺术
- **像素完美渲染** - `pixelArt: true`
- **清晰的边缘** - `image-rendering: crisp-edges`
- **复古美学** - 8-bit/16-bit 风格

### 模块化设计
- **实体类** - Player 和 NPC 继承 Sprite
- **场景系统** - 独立的场景文件
- **数据驱动** - JSON 配置文件
- **易于扩展** - 添加新场景/NPC/故事

---

## 🎨 自定义和扩展

### 添加新场景

1. 创建场景文件：
```javascript
// src/scenes/CafeteriaScene.js
import Phaser from 'phaser'

export default class CafeteriaScene extends Phaser.Scene {
  constructor() {
    super({ key: 'CafeteriaScene' })
  }
  
  create() {
    // 场景逻辑
  }
}
```

2. 在 `main.js` 中注册：
```javascript
scene: [BootScene, MenuScene, ClassroomScene, HallwayScene, CafeteriaScene, UIScene]
```

### 添加新 NPC

1. 在 `data/npcs.json` 中添加配置
2. 在场景中创建：
```javascript
const newNPC = new NPC(this, x, y, 'texture', 'Name', {
  personality: 'happy',
  dialogue: 'Hello!'
})
```

### 替换像素精灵

1. 将图片放入 `assets/sprites/`
2. 在 `BootScene.js` 中加载：
```javascript
this.load.image('player', '/assets/sprites/player.png')
```

---

## 🔮 未来计划

### 短期
- [ ] 添加食堂场景
- [ ] 更多 NPC（Zora, Patricia）
- [ ] 完整的故事分支
- [ ] 音效和背景音乐

### 中期
- [ ] 真实的像素艺术资源
- [ ] 行走动画
- [ ] 粒子效果
- [ ] 保存/加载系统

### 长期
- [ ] Bailey 和 Victor 的故事线
- [ ] 多结局系统
- [ ] 成就系统
- [ ] 移动端适配

---

## 📝 与旧版本对比

### 旧版（Canvas + React）
- 自制游戏引擎
- 基础功能
- 性能有限

### 新版（Phaser 3）
- ✅ 专业游戏引擎
- ✅ 更好的性能
- ✅ 丰富的功能
- ✅ 易于扩展
- ✅ 更好的视觉效果

---

## 🐛 已知问题

目前没有重大问题。如果发现 bug，请记录。

---

## 📄 许可

教育项目，用于帮助儿童理解和应对霸凌。

---

## 🙏 致谢

- **Phaser 3** - 优秀的游戏引擎
- **Vite** - 快速的构建工具
- 基于真实的反霸凌教育研究

---

**准备好开始了吗？运行 `npm install` 和 `npm run dev` 开始游戏！** 🎮✨




