# 志阶 · ASCENT

**把一件想做成的事，写成一条走得完的路。**

一个只属于你自己的创意网站：写下志向 → 拆成几阶 → 每一阶里放具体的步骤 → 每一步都写得出「什么算完成」→ 勾掉它。

- 在线访问：<https://maxyu666.github.io/zhijie/>
- 技术栈：React 18 + Vite 5，纯静态，托管在 GitHub Pages
- 数据只存在浏览器本地（localStorage），没有账号、没有服务器

![志阶 · 首屏](docs/preview.png)

## 页面里能做的事

| 动作 | 怎么做 |
| --- | --- |
| 改写志向、阶段名、步骤、完成标志 | 直接点那段文字，改完点空白处即可（Esc 取消） |
| 标记某一步走完 | 点左边的圆圈，文字会被划掉，进度环和顶栏一起涨 |
| 加一步 / 加一阶 / 删掉 | 每张阶段卡底部与最后一阶下面 |
| 写给自己定的规矩 | 页面下方「THE PACT」 |
| 备份 / 换设备 | 顶栏「导出」存一份 JSON，另一台设备「导入」 |
| 换个心情 | 右上角 ◐ 切换深色 / 浅色 |
| 从头再来 | 页脚「回到最初那一版」 |

## 本地跑起来（零基础三步）

1. 装 Node.js（18 或以上）：<https://nodejs.org> 下 LTS 版，一路下一步。
2. 在这个文件夹里打开终端，装依赖：
   ```bash
   npm install
   ```
3. 启动本地预览：
   ```bash
   npm run dev
   ```
   终端里会出现一行 `http://localhost:5173`，按住 Ctrl 点它就能在浏览器打开。

改完想看最终效果：`npm run build`，产物在 `dist/`。

## 想换掉示例内容？

两个办法，随便挑一个：

- **直接在网页上改**（推荐）：所有文字都点得动，改完自动存在浏览器里。
- **改初始模板**：编辑 `src/lib/defaultPlan.js`，那是第一次打开时看到的内容。

## 上线是怎么做到的

页面是纯静态的，托管在 GitHub Pages。仓库里 `main` 分支放源码，`gh-pages` 分支放构建好的成品，Pages 从 `gh-pages` 取页面。

改完内容，一条命令就够了：

```bash
npm run deploy
```

它会自动构建，然后把成品推到 `gh-pages`。等十几秒，刷新线上地址就是新版本。

> 第一次换到自己的机器上时，需要确认这个文件夹的 `origin` 已经指向你自己的仓库：`git remote -v`。没有的话先 `git remote add origin <你的仓库地址>`。

## 目录

```
index.html              页面外壳（标题、字体、图标）
src/main.jsx            应用入口
src/App.jsx             整体结构：顶栏 / 首屏 / 阶梯 / 规矩 / 页脚
src/components/         Hero、PhaseCard、Ring、Editable
src/lib/defaultPlan.js  初始内容（想改模板就改这里）
src/lib/store.js        本地存储、进度统计、日期换算
src/styles.css          全部样式（深色 + 浅色两套变量）
scripts/deploy.mjs      一键发布到 gh-pages
docs/preview.png        页面截图
```

## 说明

个人自用的小站，没有后端、没有统计、没有追踪。字体走 Noto Serif SC / Noto Sans SC，加载不到就退回系统字体，页面依然完整。

—— 每一步都算数。
