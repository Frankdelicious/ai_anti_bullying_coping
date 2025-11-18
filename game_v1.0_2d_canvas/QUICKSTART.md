# 快速启动指南 🚀

## 第一步：安装依赖

打开终端，进入项目目录，运行：

```bash
npm install
```

## 第二步：配置 OpenAI API

1. 复制环境变量示例文件：
```bash
cp .env.example .env
```

2. 获取 OpenAI API Key：
   - 访问 https://platform.openai.com/api-keys
   - 登录或注册账号
   - 创建新的 API Key

3. 编辑 `.env` 文件，添加你的 API Key：
```
VITE_OPENAI_API_KEY=sk-your-actual-api-key-here
```

**注意**：如果没有 API Key，游戏仍然可以运行，但会使用模拟的 AI 回复。

## 第三步：启动游戏

```bash
npm run dev
```

游戏会在浏览器中自动打开：`http://localhost:3000`

## 游戏玩法

1. **首页**：点击 "Begin Your Journey" 开始
2. **选择角色**：目前只有 Stan (Bystander) 可玩
3. **阅读背景**：了解角色的故事
4. **做出选择**：
   - 有些场景提供多个选项按钮
   - 有些场景可以输入自己的想法（AI 会分析）
5. **查看反馈**：每个选择都会影响你的同情心分数和心理健康值
6. **到达结局**：根据你的选择获得不同的结局和教育信息

## 分数系统

- **同情心指数 (Empathy Meter)**：从 100 开始
  - 富有同情心的选择会增加分数
  - 冷漠或回避的选择会减少分数
  
- **心理健康值 (Mental Health)**：从 100 开始
  - 勇敢但有压力的行为会略微降低
  - 回避问题会显著降低
  - 寻求帮助会提升

## 结局类型

- **最佳结局** (Best)：同情心 ≥ 80
- **好结局** (Good)：同情心 60-79
- **中等结局** (Neutral)：同情心 40-59
- **需要改进** (Bad)：同情心 < 40

## 故事结构

Stan 的故事有 **9 个不同的场景**：

```
开始场景
    ↓
第一个决策点（3个选择）
    ↓
分支A/B/C（各有不同的后续场景）
    ↓
第二个决策点（每个分支3个选择）
    ↓
9个不同的结局
```

## 技术细节

- **框架**：React 18 + Vite
- **AI**：OpenAI GPT-4
- **样式**：纯 CSS（无需额外框架）
- **状态管理**：React Hooks

## 常见问题

### Q: 游戏无法启动？
A: 确保已安装 Node.js (v16+) 并运行了 `npm install`

### Q: AI 功能不工作？
A: 检查 `.env` 文件中的 API Key 是否正确配置

### Q: 想修改故事内容？
A: 编辑 `src/data/stanStory.js` 文件

### Q: 想调整分数变化？
A: 在 `stanStory.js` 中修改每个选项的 `empathyChange` 和 `mentalHealthChange` 值

### Q: 如何添加新角色？
A: 
1. 在 `src/data/characters.js` 添加角色信息
2. 创建新的故事文件（如 `baileyStory.js`）
3. 在 `GamePlay.jsx` 中添加逻辑处理新角色

## 下一步

- 完善 Bailey (霸凌者) 的故事线
- 完善 Victor (受害者) 的故事线
- 添加更多的 AI 互动场景
- 增加音效和背景音乐
- 添加角色插图

## 需要帮助？

查看完整的 `README.md` 文件了解更多详细信息！

---

祝你玩得开心，学到东西！💙

