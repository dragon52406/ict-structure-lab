# ICT 结构研习社 · ICT Structure Lab

一个独立、非官方的中文 ICT（Inner Circle Trader）学习网站。用中文把 ICT 的概念讲清楚，同时保留英文原词，让学习者既能看懂，也能回到原始英文教学时对得上号。

> 本站仅用于金融教育与学习研究，不构成投资建议、交易推荐或收益承诺。交易有风险，杠杆产品可能导致本金全部损失。

## 在线访问

- 网站地址：<https://dragon52406.github.io/ict-structure-lab/>
- 代码仓库：<https://github.com/dragon52406/ict-structure-lab>
- 托管方式：GitHub Pages（公开仓库，自动 HTTPS）
- 自动部署：推送到 `main` 分支后，GitHub Actions 工作流 `.github/workflows/deploy-pages.yml` 会自动执行 `npm ci && npm run build`，并将 `dist/` 发布到 GitHub Pages；也可以在仓库的 **Actions → Deploy to GitHub Pages → Run workflow** 手动触发。

由于站点使用相对路径（`base: './'`）与 `HashRouter`，部署在 `/ict-structure-lab/` 子路径下无需额外配置。

## 网站包含什么

- **8 大模块 · 40 节系统课程**：认识 ICT → 流动性 → 市场结构 → PD Arrays → 时间与价格 → 交易模型 → 风险管理与执行 → 回测、验证与进阶。
- **19 张原创 SVG 教学示意图**：FVG、OB、Breaker、MSS、CISD、SMT、AMD、Judas Swing、OTE、2022 模型、Silver Bullet 等，全部由本站用代码绘制，不依赖外部图片。
- **4 个主模型速查手册**：2022 模型、银弹（Silver Bullet）、订单块 + FVG 共振、海龟汤 + SMT，附可勾选检查清单与一页纸交易计划模板（支持打印/存为 PDF）。
- **5 个互动工具（交易台）**：
  1. **时段时钟**：纽约 / 本地时间、当前活跃窗口、下一窗口倒计时、24 小时时间轴、类型筛选与“时间旅行”预览；自动处理 EST/EDT 夏令时。
  2. **仓位与风控计算器**：支持 MNQ、MES、NQ、ES、外汇标准手、黄金与自定义合约；输入账户、风险比例、入场、止损、目标后实时输出仓位、实际风险、盈亏比、盈亏平衡胜率与计算过程。
  3. **交易前检查清单**：14 项检查，分“方向与模型”与“风控与纪律”两组；任何风控项未确认会直接否决交易，状态保存在本机浏览器。
  4. **期望值实验室**：输入胜率、平均盈利 R、平均亏损 R、单笔风险与交易笔数，模拟 200 条资金曲线，输出期望值、盈利概率、回撤分位与“权益腰斩概率”。
  5. **OTE 计算器**：输入处理区间高低点，一键得到均衡线、溢价/折价区、做多与做空 OTE 带（0.62–0.79）及 0.705 中轴。
- **术语词典**：97 个核心术语，按英文 A–Z 排列，中英双语、分类、可搜索（中英文混合），并标注易混概念与争议点。
- **自测中心**：80 道单选题，支持随机 10 题 / 20 题 / 全题库挑战与按章节专项练习，立即解析、错题回顾、历史最佳成绩记录。
- **证据与来源**：把 ICT 拆成“可观察事实 / 统计假设 / 不可验证叙事”三层；摘要 4 项公开研究/批判，列出 28 个原始教学、学习笔记与验证来源，附原文链接与核对日期。
- **学习进度与数据持久化**：课程完成状态、检查清单、小测历史均保存在浏览器 `localStorage`，不需要账号或后端。

## 技术栈

- [React 19](https://react.dev/) + [Vite 8](https://vite.dev/)
- [React Router 7](https://reactrouter.com/)（`HashRouter`，构建后的静态站点可直接部署到任意子路径或静态托管）
- [lucide-react](https://lucide.dev/) 图标
- 本地打包字体：Inter Variable、Newsreader Variable、IBM Plex Mono（`@fontsource`）；中文使用系统中文字体回退
- 原生 CSS（按模块拆分，无 UI 框架）
- 所有图表、示意图与资金曲线均用 React + SVG 手写，不依赖图表库

## 本地运行

环境要求：Node.js 20+（开发时使用 Node 24）与 npm。

```bash
cd ict-structure-lab
npm install
npm run dev          # 启动开发服务器，默认 http://localhost:5173
npm run build        # 生产构建，输出到 dist/
npm run preview      # 本地预览 dist/
npm run lint         # oxlint 静态检查
```

## 目录结构

```text
ict-structure-lab/
├─ public/
│  └─ favicon.svg
├─ src/
│  ├─ components/
│  │  ├─ HeroChart.jsx          # 首页主视觉示意图
│  │  ├─ KillzoneClock.jsx      # 时段时钟（首页精简版 + 交易台完整版）
│  │  ├─ Layout.jsx             # 顶栏、导航、页脚、路由滚动与标题
│  │  ├─ LessonDiagram.jsx      # 通用蜡烛图渲染器 + 5 个定制 SVG 图
│  │  ├─ Logo.jsx
│  │  ├─ ui.jsx                 # Reveal、SectionHead、ProgressRing 等
│  │  └─ tools/
│  │     ├─ PositionCalculator.jsx
│  │     ├─ ChecklistTool.jsx
│  │     ├─ ExpectancyLab.jsx
│  │     └─ OteCalculator.jsx
│  ├─ data/
│  │  ├─ course/
│  │  │  ├─ chapter1.js … chapter8.js   # 40 节课的正文、表格、公式、小测
│  │  │  └─ index.js                    # 课程聚合与查询函数
│  │  ├─ diagrams.js            # 19 张示意图的数据规格
│  │  ├─ glossary.js            # 97 个术语
│  │  ├─ models.js              # 4 个模型速查卡 + 计划模板
│  │  ├─ checklist.js           # 14 项检查清单
│  │  └─ sources.js             # 28 个参考来源（3 组）
│  ├─ lib/
│  │  ├─ time.js                # 纽约时区换算、夏令时、窗口与状态计算
│  │  └─ progress.jsx           # localStorage 进度、清单、测验历史
│  ├─ pages/
│  │  ├─ Home.jsx               # 首页
│  │  ├─ Learn.jsx              # 课程体系
│  │  ├─ Lesson.jsx             # 课程详情（含侧栏目录、小测、完成按钮）
│  │  ├─ Models.jsx             # 模型手册
│  │  ├─ Tools.jsx              # 交易台
│  │  ├─ Glossary.jsx           # 术语词典
│  │  ├─ Quiz.jsx               # 自测中心（模式选择 / 答题 / 结果回顾）
│  │  ├─ Evidence.jsx           # 证据与来源
│  │  └─ NotFound.jsx
│  ├─ styles/
│  │  ├─ base.css               # 变量、重置、按钮、页头页脚
│  │  ├─ home.css               # 首页
│  │  ├─ learn.css              # 课程列表与课程详情
│  │  ├─ diagrams.css           # 示意图卡片
│  │  ├─ tools.css              # 时段时钟与 5 个工具
│  │  ├─ pages.css              # 模型、词典、自测、证据等页面
│  │  └─ responsive.css         # 响应式断点
│  ├─ App.jsx
│  └─ main.jsx
├─ index.html
├─ package.json
└─ vite.config.js
```

## 路由

使用 Hash 路由，部署到任意静态目录都不需要服务器重写规则：

| 路径 | 页面 |
| --- | --- |
| `#/` | 首页 |
| `#/learn` | 课程体系（支持 `#chapter-models` 等章节锚点） |
| `#/learn/:lessonId` | 课程详情，例如 `#/learn/model-2022`、`#/learn/fvg` |
| `#/models` | 模型手册 |
| `#/tools?tab=clock\|position\|checklist\|expectancy\|ote` | 交易台 |
| `#/glossary`、`#/glossary?q=FVG` | 术语词典（支持 `q` 预筛选） |
| `#/quiz` | 自测中心 |
| `#/evidence`、`#/evidence#sources` | 证据与来源 |

## 如何修改内容

- **增改课程**：编辑 `src/data/course/chapterN.js` 中对应 lesson 的 `sections`、`takeaways`、`pitfalls`、`practice`、`quiz`。支持的 section 类型：`lead`、`text`、`list`、`steps`、`callout`、`table`、`formula`、`diagram`。`diagram.id` 需对应 `src/data/diagrams.js` 或 `LessonDiagram.jsx` 中已实现的示意图。
- **调整示意图**：`src/data/diagrams.js` 中的 `mk(closes, opts)` 根据收盘价序列自动生成蜡烛，可用 `highs` / `lows` / `opens` 覆盖影线与开盘价。`zones` 支持 `labelAtX`、`labelBelow`，`lines` 支持 `labelX`。所有文字位置都经过手工核对，改动后请检查是否与蜡烛或其他标签重叠。
- **增改术语**：在 `src/data/glossary.js` 的 `glossary` 数组中添加对象（`id`、`en`、`zh`、`category`、`definition`），分类需属于 `glossaryCategories`。
- **调整来源**：`src/data/sources.js`；核对日期在 `sourcesVerifiedAt`。
- **工具参数**：仓位品种预设位于 `src/components/tools/PositionCalculator.jsx` 顶部的 `PRESETS`，请务必与实际合约规格核对；时段窗口位于 `src/lib/time.js` 的 `SESSION_WINDOWS`。

## 内容口径与已知差异

- 所有时间窗口以纽约时间 `America/New_York` 为锚，自动处理 EST（UTC-5）与 EDT（UTC-4）。本站时段时钟采用一套固定的“基准口径”：亚洲 20:00–00:00、伦敦 02:00–05:00、纽约早盘 07:00–10:00、伦敦收盘 10:00–12:00、纽约午盘 13:30–16:00；另有 3 个 Silver Bullet 窗口与 8 个 Macro 窗口。不同 ICT 教学来源对亚洲、纽约早盘与午盘窗口的起止时间存在差异，站内课程已明确说明。
- 2022 模型、Silver Bullet 的规则在 ICT 不同年份的教学中有细节演变（例如 Silver Bullet 从 2023-03 的一个窗口扩展到三个窗口；最小空间从 5 handles 到 10 handles / 15 pips 等）。本站采用常见的 2023 年中框架并注明版本差异，回测时请固定你自己的版本。
- “算法交付”“机构猎杀止损”等表述属于 ICT 教学叙事，无法由 OHLC 数据直接验证。本站将其与可观察的价格行为、可回测的统计假设分开呈现，并在「证据与来源」中列出批判性讨论。

## 验证情况

开发过程中使用无头 Chrome（Playwright Core，系统已安装的 Chrome）进行了以下检查：

- 桌面（1440×1000）与移动端（390×844）逐页截图检查与横向溢出检测；
- 19 张示意图逐张截图检查文字与元素重叠；
- 57+ 项交互检查：课程章节锚点、术语搜索/分类/加载更多、课程小测与完成状态持久化、时段时钟时间旅行与筛选、仓位计算器（含预设、错误目标、最小单位不足警告）、检查清单否决与持久化、期望值实验室、OTE 计算器、模型切换与清单、完整 10 题自测流程、证据页滚动与来源计数、移动端菜单等；
- 浏览器控制台无错误。
- 线上部署后再次通过无头 Chrome 验证：首页、课程、示意图、时段时钟、术语搜索、自测流程与移动端均正常，12/12 项线上检查通过，无控制台错误或失败请求。

测试脚本位于临时目录，不属于项目交付物。

## 参考来源（摘要）

主要参考了以下公开资源（完整 28 条见站内「证据与来源」页面）：

- 原始教学：theinnercircletrader.com、The Inner Circle Trader YouTube 频道、2022 Mentorship 与 Market Maker Primer 播放列表、Edge of ICT 课程文字稿
- 学习笔记：ICT Killzone、Smart Money Assistant、DT Academy、Taking Prophets、FundedEnigma 等
- 验证与批判：StatOasis（648 组日线规则回测）、Quant for Free 对 Moon The Train 测试的复核、Build Alpha、Kagels Trading、MPM Research、Synergy Trading、SSRN 工作论文

资料核对日期：2026-12-31。第三方内容可能更新，请以原文为准。

## 声明

本站是独立学习项目，与 Michael J. Huddleston、The Inner Circle Trader 及任何被引用网站均无隶属、合作或背书关系。“ICT”“Inner Circle Trader”等名称仅用于识别与评论原始教学。所有示意图均为原创教学示意，价格数据为虚构；所有工具输出仅用于学习与练习，不构成投资建议。
