# 验收追踪 · 配重车的动量交接

下列命令从根目录执行。R 编号对应 brief/README.md，逐格的输入、实测、阈值与证据见 [rubric/README.md](rubric/README.md)。

## 1. 一道完整的「刚体碰撞·Visual Coding 物理与工程仿真·专家」题：原始需求、输入素材、参考成品、rubric 四部分齐全，放一个目录/仓库。

|交付单元|可直接核查的内容|实测结论|
|---|---|---|
|brief/|README.md 含两轮需求、建模边界、观察对象和操作草图|是，R01–R10，独立发题时不引用答案|
|inputs/|experiment.json、fields.md、layout.svg|是，初值、单位、范围、时刻、导出格式与两端尺寸齐全|
|reference/|src/ 完整源码、scripts/ 构建和服务、package.json 与锁、README.md|是，原生 Canvas 2D 和 HTML 控件，无业务后端|
|rubric/|case.json、expected.json、tests/、evidence/、README.md、uniqueness.md|是，用例、独立期望、脚本、证据、判定与差异齐全|

运行 `node verify.mjs`，文件核对记录 rubric/evidence/rights.log 中 sections=4。发题时只复制前两项。评测与答案保留在同一交付根目录。

## 2. 参考成品能在干净环境启动运行，与原始需求逐条对应，达可交付水准。

从空目录解压，执行 `node verify.mjs`。逐步命令见 [构建说明](reference/README.md)。随后 `npm --prefix reference run preview` 查看构建版本，或用 `npm --prefix reference run dev` 查看开发版本。均由本机分配空闲端口。目录外无业务服务、远端素材或商业引擎。实测 Node.js 22.22.3、Playwright 1.66.0、Chromium 160.0.8195.19。

|编号|代码位置与行为|实测与证据，均在 rubric/evidence/|
|---|---|---|
|R01|physics.js 的 experiment 复制世界坐标、质量、姿态与速度|是，1280-load.json 初始数组与输入一致，角度和角速度为零|
|R02|paint.js 的 drawTrack、cart、drawLedger，main.js 的 vector|是，两种视口均见轨道、刻度、配重、箭头、分体动量与动能。1280-hit.png、390-hit.png|
|R03|physics.js 的 Clock 与 main.js 的 animate、seek、cartAt|是，固定 0.02 s，暂停冻结、一次一步，点两车在 37/38 间定位。report.json 的 views|
|R04|physics.js 的 advance 计算最早接触，分段漂移、法向冲量和去重|是，0.75 s 接触在步内分成两个 0.01 s。1280-hit.json 的 run.events 和 edges.json|
|R05|main.js 的 updateProbe 和 render 分开采样值与当前帧|是，4 kg 时游标在 0 已可读 −2，当前 A 为 +6，碰后才到 −2。390-change.json 与 390-hit.json|
|R06|main.js 的 begin、滑杆、配重与数值提交，paint.js 的 drawHistory|是，实验号递增，4 kg 时保留 1 kg 的 +2 读数及独立虚线。1280-change.json 和 report.json 的 dashes|
|R07|physics.js 的 validate、main.js 的 message 和 reset|是，空、越界、错误步距不改导出及画面。连续复原回同一初态。report.json 的 invalid、resetSteps|
|R08|main.js 的 save 事件与游标事件前缀，整数步重放|是，4 kg 的逐步、连续、回退再播完整末态与事件相同。1280-paths.json、390-paths.json|
|R09|main.css 的响应式网格和 paint.js 的 setup|是，DPR 1/2 关键区域都在首屏内。report.json 的 rects、scale、viewport|
|R10|rubric/tests/analytic.mjs、screen.mjs、run.mjs、replay.mjs|是，21 档质量、96 个屏幕点、第二行故障注入均能复核。sweep.json、test.log、fault.log|

## 3. rubric 对视觉、功能、定量结果各有可判定（是/否）的达标条件。

判定单位为 rubric/README.md 中的每一行。全部为是才通过。用 case.json 与独立质心系解析值检查，允许数值绝对误差 10⁻⁶，屏幕二维偏差 1 CSS px。浏览器下载数据的 31,473 个标量比较最大误差约 2.132×10⁻¹⁴，浏览器原始 PNG 的 96 个色标中心最大偏差约 0.435948 CSS px。碰撞前后分帧、冻结、单步、旧线、无效输入、回放和两次复原均通过。

根目录 `node rubric/tests/replay.mjs` 在两个视口的三份原始导出上分别得到 2、−2、2 m/s，退出 0。追加 `--fault` 只将第 2 行 run.probe 改为 2，遇到首差 `expected=-2 actual=2`，退出 1。错误取绝对值会让算出的总动量由 12 变成 20，能量仍为 36。脚本还验证缺文件返回 1。等待超时与断言失败不放行。

## 4. 附素材来源与授权说明（覆盖训练并允许改写）。

见 [SOURCES.md](SOURCES.md) 的逐文件来源、版本、授权与文件摘要。原创内容包含题目、输入、矢量图、页面、代码、用例及测试记录，允许 AI 模型训练、评测和改写加工。锁内直接和间接各一包，许可证和声明保留在 licenses/。安装后 `npm --prefix reference run audit:files` 要求目录漏列为零，12 份声明原文与依赖包逐字节一致，结果见 rubric/evidence/rights.log。第三方工具依各自许可，不打包浏览器、系统字体或依赖二进制。

## 5. 属指定场景与题型，不与其他单重复。

见 [rubric/uniqueness.md](rubric/uniqueness.md)。控制的是质量，改变的是步内接触后的速度与带符号动量。第 37/38 步、接触处的入射/离开状态及事件回放需要同时成立。执行 `node rubric/tests/replay.mjs` 复算后，对照三类其他作品的输入、约束、呈现、操作与反例，能直接沿用本题操作及答案的为 0 类。仅就列明对照范围作结论。
