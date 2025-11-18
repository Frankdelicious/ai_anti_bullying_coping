# 游戏在线部署指南 🚀

## 部署选项

这个游戏可以部署到多个平台。以下是推荐的部署方案：

### 1. **Vercel** (推荐 - 最简单) ⭐

**优点**：
- 免费，自动 HTTPS
- 自动部署（连接 GitHub）
- 全球 CDN
- 零配置

**步骤**：

1. **构建项目**：
```bash
cd phaser-game
npm run build
```

2. **安装 Vercel CLI**（如果还没有）：
```bash
npm install -g vercel
```

3. **部署**：
```bash
vercel
```
按照提示操作：
- 登录/注册 Vercel 账号
- 选择项目设置（直接回车使用默认）
- 确认部署

4. **或者通过 GitHub**：
   - 将代码推送到 GitHub
   - 访问 https://vercel.com
   - 点击 "New Project"
   - 导入 GitHub 仓库
   - Vercel 会自动检测 Vite 项目并部署

**配置**（如果需要环境变量）：
- 在 Vercel 项目设置中添加环境变量：
  - `VITE_OPENAI_API_KEY` = 你的 API Key（如果使用 AI 功能）

---

### 2. **Netlify** (也很简单)

**步骤**：

1. **构建项目**：
```bash
npm run build
```

2. **安装 Netlify CLI**：
```bash
npm install -g netlify-cli
```

3. **部署**：
```bash
netlify deploy --prod --dir=dist
```

4. **或者通过拖拽**：
   - 访问 https://app.netlify.com
   - 将 `dist` 文件夹拖到 Netlify 页面
   - 完成！

**配置文件** `netlify.toml`（可选）：
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

### 3. **GitHub Pages** (免费，适合开源项目)

**步骤**：

1. **修改 `vite.config.js`**：
```javascript
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/your-repo-name/', // 改为你的 GitHub 仓库名
  server: {
    port: 3000
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          phaser: ['phaser']
        }
      }
    }
  }
})
```

2. **构建项目**：
```bash
npm run build
```

3. **安装 gh-pages**：
```bash
npm install --save-dev gh-pages
```

4. **添加部署脚本到 `package.json`**：
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "deploy": "npm run build && gh-pages -d dist"
  }
}
```

5. **部署**：
```bash
npm run deploy
```

6. **在 GitHub 仓库设置中启用 Pages**：
   - Settings → Pages
   - Source: `gh-pages` branch
   - 访问：`https://your-username.github.io/your-repo-name/`

---

### 4. **Cloudflare Pages** (快速，免费)

**步骤**：

1. **构建项目**：
```bash
npm run build
```

2. **访问** https://pages.cloudflare.com
3. **连接 GitHub 仓库**或直接上传 `dist` 文件夹
4. **构建设置**：
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Root directory: `phaser-game`

---

## 部署前检查清单 ✅

### 1. 构建测试
```bash
npm run build
npm run preview
```
确保构建成功且预览正常。

### 2. 环境变量（如果使用 OpenAI）
- 如果使用 AI 功能，需要在部署平台设置环境变量
- 变量名：`VITE_OPENAI_API_KEY`
- **注意**：环境变量只在构建时注入，不会暴露给客户端

### 3. 静态资源检查
确保以下文件在 `public/` 目录：
- `badending.png`
- `goodending.png`
- `book.gif`

### 4. 路径配置
如果部署到子路径（如 GitHub Pages），需要设置 `base` 路径。

---

## 优化建议 🚀

### 1. 压缩和优化
Vite 已经自动优化，但可以添加：

```bash
npm install --save-dev vite-plugin-compression
```

在 `vite.config.js` 中：
```javascript
import { defineConfig } from 'vite'
import { compression } from 'vite-plugin-compression'

export default defineConfig({
  plugins: [compression()],
  // ... 其他配置
})
```

### 2. 添加 `.gitignore`
确保不提交：
- `node_modules/`
- `dist/`
- `.env`（包含 API Key）

### 3. 性能监控
考虑添加：
- Google Analytics（可选）
- 错误追踪（Sentry 等）

---

## 常见问题 ❓

### Q: 部署后图片不显示？
**A**: 检查图片路径，确保使用相对路径，图片在 `public/` 目录。

### Q: 路由404错误？
**A**: 配置重定向规则，所有路由指向 `index.html`（SPA 路由）。

### Q: API Key 安全吗？
**A**: 
- `VITE_` 前缀的环境变量会暴露在客户端代码中
- 如果不想暴露，需要创建后端代理 API
- 或者使用 Netlify Functions / Vercel Serverless Functions

### Q: 构建文件太大？
**A**: 
- Vite 已经做了代码分割
- Phaser 已经单独打包
- 可以启用 gzip 压缩

---

## 快速部署命令总结

### Vercel（最快）：
```bash
npm run build
vercel --prod
```

### Netlify：
```bash
npm run build
netlify deploy --prod --dir=dist
```

### GitHub Pages：
```bash
npm run build
npm run deploy
```

---

## 推荐方案

**对于这个项目，我推荐使用 Vercel**：
1. ✅ 最简单，零配置
2. ✅ 自动 HTTPS
3. ✅ 全球 CDN
4. ✅ 免费额度充足
5. ✅ 支持环境变量
6. ✅ 自动部署（连接 GitHub）

部署后，你的游戏就可以在全球访问了！🎮

