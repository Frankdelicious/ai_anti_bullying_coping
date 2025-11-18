# Vercel 部署配置说明

## 问题
项目在 `phaser-game/` 子目录中，但 Vercel 默认在根目录构建。

## 解决方案
根目录的 `vercel.json` 已配置：
- 构建命令在 `phaser-game` 目录运行
- 输出目录指向 `phaser-game/dist`

## 如果还有问题

### 方法 1: 在 Vercel 项目设置中配置
1. 进入 Vercel 项目设置
2. Settings → General
3. Root Directory: 设置为 `phaser-game`
4. Build Command: `npm run build`
5. Output Directory: `dist`

### 方法 2: 使用根目录的 package.json（不推荐）
如果方法1不行，可以修改根目录的 `package.json` 来代理到子目录。

### 方法 3: 将 phaser-game 内容移到根目录
如果以上都不行，可以将 `phaser-game/` 的内容移到根目录。



