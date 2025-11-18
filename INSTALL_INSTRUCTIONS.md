# 安装和运行指南

## 🎮 三步启动游戏

### 步骤 1: 安装依赖包

打开终端（Terminal），进入项目文件夹，然后运行：

```bash
npm install
```

这会安装所有需要的包（React, Vite, OpenAI 等）。

等待安装完成（可能需要 1-2 分钟）。

---

### 步骤 2: 配置 OpenAI API（可选）

#### 选项 A：使用真实的 AI 功能

1. 创建 `.env` 文件：
   - 在项目根目录创建一个名为 `.env` 的文件
   - 或者复制 `.env.example` 并重命名为 `.env`

2. 获取 OpenAI API Key：
   - 访问：https://platform.openai.com/api-keys
   - 登录或注册账号
   - 点击 "Create new secret key"
   - 复制密钥（格式：sk-proj-...）

3. 在 `.env` 文件中添加：
   ```
   VITE_OPENAI_API_KEY=sk-你的实际密钥
   ```

#### 选项 B：不使用 API（使用模拟 AI）

如果你暂时不想配置 API，可以跳过这一步。游戏会使用内置的模拟 AI 回复，功能完全正常！

---

### 步骤 3: 启动游戏

在终端运行：

```bash
npm run dev
```

你会看到类似这样的输出：

```
  VITE v5.0.0  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

游戏会自动在浏览器中打开！🎉

如果没有自动打开，手动访问：`http://localhost:3000`

---

## 🎯 开始玩游戏

1. 点击 **"Begin Your Journey"**
2. 选择 **Stan** 角色（目前唯一完整的角色）
3. 阅读角色背景
4. 开始体验故事！

---

## 🛠 常见问题解决

### 问题 1: `npm: command not found`

**原因**：你的电脑没有安装 Node.js

**解决方案**：
1. 访问 https://nodejs.org/
2. 下载并安装 LTS 版本（推荐 v18 或 v20）
3. 安装完成后重启终端
4. 验证安装：`node --version`

---

### 问题 2: 端口 3000 被占用

**错误信息**：`Port 3000 is already in use`

**解决方案**：
- 方案 A：关闭占用 3000 端口的程序
- 方案 B：使用其他端口：
  ```bash
  npm run dev -- --port 3001
  ```

---

### 问题 3: 安装依赖时出错

**错误信息**：`npm ERR!` 相关错误

**解决方案**：
1. 删除 `node_modules` 文件夹
2. 删除 `package-lock.json` 文件
3. 重新运行：`npm install`

或者尝试：
```bash
npm install --legacy-peer-deps
```

---

### 问题 4: AI 功能不工作

**症状**：输入文本后没有 AI 反馈

**检查清单**：
- [ ] 是否创建了 `.env` 文件？
- [ ] API Key 是否正确复制？
- [ ] API Key 前面是否有 `VITE_OPENAI_API_KEY=`？
- [ ] 是否重启了开发服务器？（Ctrl+C 停止，然后重新 `npm run dev`）

**注意**：如果没有配置 API，游戏会使用模拟 AI，这是正常的！

---

### 问题 5: 页面显示空白

**解决方案**：
1. 打开浏览器的开发者工具（F12）
2. 查看 Console 标签页的错误信息
3. 尝试清除浏览器缓存
4. 确保所有文件都已正确保存

---

## 📝 开发模式 vs 生产模式

### 开发模式（当前）
```bash
npm run dev
```
- 热重载（修改代码自动刷新）
- 详细的错误信息
- 适合开发和测试

### 生产构建
```bash
npm run build
```
- 生成优化的文件到 `dist/` 文件夹
- 文件更小，加载更快
- 适合部署到服务器

预览生产构建：
```bash
npm run preview
```

---

## 🎨 自定义和修改

### 修改故事内容
编辑文件：`src/data/stanStory.js`

### 修改角色信息
编辑文件：`src/data/characters.js`

### 修改样式
编辑对应的 `.css` 文件

### 调整 AI 行为
编辑文件：`src/services/openaiService.js`

---

## 📚 更多帮助

- **完整文档**：查看 `README.md`
- **快速指南**：查看 `QUICKSTART.md`
- **项目总结**：查看 `PROJECT_SUMMARY.md`

---

## ✅ 检查清单

在开始之前，确保：

- [ ] 已安装 Node.js（v16 或更高）
- [ ] 已运行 `npm install`
- [ ] （可选）已配置 `.env` 文件
- [ ] 已运行 `npm run dev`
- [ ] 浏览器已打开 `http://localhost:3000`

---

## 🎉 准备好了！

如果一切正常，你应该能看到游戏的首页了！

享受游戏，学习如何应对霸凌情况！💙

有任何问题，随时查看文档或寻求帮助。




