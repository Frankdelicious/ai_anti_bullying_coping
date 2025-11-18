# 快速部署指南 ⚡

## 最快方式：Vercel（推荐）

### 方法 1: 通过命令行（2分钟）

```bash
# 1. 安装 Vercel CLI
npm install -g vercel

# 2. 在项目目录运行
cd phaser-game
vercel

# 3. 按照提示：
#    - 登录/注册 Vercel
#    - 确认项目设置（直接回车）
#    - 完成！
```

### 方法 2: 通过 GitHub（推荐，自动部署）

1. **将代码推送到 GitHub**
2. **访问** https://vercel.com
3. **点击 "New Project"**
4. **导入你的 GitHub 仓库**
5. **Vercel 自动检测并部署** ✅

---

## 备选方案：Netlify

```bash
# 1. 安装 Netlify CLI
npm install -g netlify-cli

# 2. 构建并部署
cd phaser-game
npm run build
netlify deploy --prod --dir=dist
```

---

## 部署后

- ✅ 自动获得 HTTPS
- ✅ 全球 CDN 加速
- ✅ 自动生成 URL（如：`your-game.vercel.app`）
- ✅ 可以绑定自定义域名

---

## 环境变量（如果需要 OpenAI）

在部署平台的项目设置中添加：
- 变量名：`VITE_OPENAI_API_KEY`
- 值：你的 API Key

---

## 测试部署

部署后访问生成的 URL，确保：
- ✅ 游戏正常加载
- ✅ 图片显示正常
- ✅ 所有场景可以切换
- ✅ 对话系统工作正常

---

**需要帮助？** 查看 `DEPLOYMENT_GUIDE.md` 获取详细说明。

