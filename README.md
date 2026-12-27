# 志阶 · ASCENT

**把一件想做成的事，写成一条走得完的路。**

一个只属于你自己的创意网站：写下志向 → 拆成几阶 → 每一阶里放具体的步骤 → 每一步都写得出「什么算完成」→ 勾掉它。

- 在线访问：<https://maxyu666.github.io/zhijie/>
- 技术栈：React 18 + Vite 5，纯静态，托管在 GitHub Pages
- 字体：HarmonyOS Sans（鸿蒙字体，本地切片自托管）
- 数据只存在浏览器本地（localStorage），没有账号、没有服务器

![志阶 · 首屏](docs/preview.png)

## 这一版改了什么

1. **版式照 apple.com 重做**：一条 48px 的细导航（毛玻璃 + 1px 分隔线）、导航下一条单行横幅、满宽交替的分区、居中的巨大标题（62px）、一句话副标题、**一实一空两个胶囊按钮**（`看这份路线` / `导出这份计划`）、四格规格条、页脚分栏。
2. **字体换成鸿蒙**：正文 400、标题与按钮 500，全部是 HarmonyOS Sans，不再用衬线。
3. **首屏的进度环换成「步道」**：18 步分成 4 组刻度，勾一步就点亮一格，比一个大大的 0% 更说明问题。
4. **新增「用法」分区**：点字改写 / 勾选即完成 / 导出带走，三块小卡。
5. **路线区加了一张主视觉**：整份计划画成一条能走上去的台阶 —— 一阶一段楼梯，一步一格台阶，勾掉一格就亮一格金色，顶上那颗点是你想去的地方。纯 SVG 手算等角投影，跟着主题和进度变，不是一张图片。
6. 交互细节对齐苹果的手感：悬停抬升 2px、`cubic-bezier(.16,1,.3,1)` 缓动、行悬停才露出删除、键盘焦点有金色描边。

![路线分区的主视觉](docs/preview-path.png)

## 页面里能做的事

| 动作 | 怎么做 |
| --- | --- |
| 改写志向、阶段名、步骤、完成标志 | 直接点那段文字，改完点空白处即可（Esc 取消） |
| 标记某一步走完 | 点左边的圆圈，文字划掉，步道刻度点亮，顶栏进度跟着涨 |
| 加一步 / 加一阶 / 删掉 | 每张阶段卡底部与最后一阶下面 |
| 写给自己定的规矩 | 页面下方「THE PACT」 |
| 备份 / 换设备 | 顶栏「导出」存一份 JSON，另一台设备「导入」 |
| 换个心情 | 右上角月亮 / 太阳切换深色、浅色 |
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

## 字体是怎么放进去的

中文网页字体动辄 4 MB。这里把 HarmonyOS Sans 按 Google Fonts 的频率切分方式切成 101 块 × 2 个字重（400 / 500），浏览器只会下载页面真正用到的那几块——整站首屏大约 860 KB 字体，而不是一整个 4 MB 的文件。

想重新生成（比如换成 700 字重）：

```bash
npm run fonts
```

脚本会去 jsDelivr 取官方字重文件，切片后写进 `public/fonts/`，并生成 `harmony.css`。`index.html` 里只引用这一个样式表。

> 字体来自华为 HarmonyOS Sans（可免费商用），切片范围清单取自 Google Fonts 的思源黑体 CSS。

## 想换掉示例内容？

两个办法，随便挑一个：

- **直接在网页上改**（推荐）：所有文字都点得动，改完自动存在浏览器里。
- **改初始模板**：编辑 `src/lib/defaultPlan.js`，那是第一次打开时看到的内容。

## 上线是怎么做到的

页面是纯静态的，托管在 GitHub Pages。`main` 分支放源码，`gh-pages` 分支放构建好的成品，Pages 从 `gh-pages` 取页面。

改完内容，一条命令就够了：

```bash
npm run deploy
```

它会自动构建，然后把成品推到 `gh-pages`。等十几秒，刷新线上地址就是新版本。

> 第一次换到自己的机器上时，需要确认这个文件夹的 `origin` 已经指向你自己的仓库：`git remote -v`。没有的话先 `git remote add origin <你的仓库地址>`。

## 目录

```
index.html                 页面外壳（标题、og 信息、图标、字体表）
src/main.jsx               应用入口
src/App.jsx                整体结构：导航 / 首屏 / 路线 / 用法 / 规矩 / 页脚
src/components/Hero.jsx    首屏：志向、规格条、步道刻度
src/components/StairArt.jsx   路线区主视觉：把计划画成一条台阶
src/components/PhaseCard.jsx  一阶：表头 + 步骤两栏账本
src/components/Editable.jsx   点一下就能改的文字
src/lib/defaultPlan.js     初始内容（想改模板就改这里）
src/lib/store.js           本地存储、进度统计、日期换算
src/lib/useReveal.js       滚动入场
src/styles.css             全部样式（深色 / 浅色两套变量）
public/fonts/              鸿蒙字体切片与 harmony.css
scripts/build-fonts.mjs    生成字体切片
scripts/deploy.mjs         一键发布到 gh-pages
docs/preview.png           页面截图（首屏）
docs/preview-path.png      页面截图（路线区主视觉）
```

## 说明

个人自用的小站，没有后端、没有统计、没有追踪。鸿蒙字体加载不到时会退回系统字体（苹方 / 微软雅黑），页面依然完整。

—— 每一步都算数。
