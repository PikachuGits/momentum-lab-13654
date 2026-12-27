# 配重车的动量交接

|买方验收原文|文件位置|根目录复验命令与输入|硬阈值|实测与证据|
|---|---|---|---|---|
|1. 一道完整的「刚体碰撞·Visual Coding 物理与工程仿真·专家」题：原始需求、输入素材、参考成品、rubric 四部分齐全，放一个目录/仓库。|[委托](brief/README.md)、[输入](inputs/experiment.json)、[成品](reference/README.md)、[判定](rubric/README.md)|`node verify.mjs`，输入整包及 experiment.json|单根目录 4/4，文件齐、图可读、题面无答案依赖|是，4/4，R01–R10 与 1 张尺寸图。[清单](SOURCES.md)、[校验](rubric/evidence/rights.log)|
|2. 参考成品能在干净环境启动运行，与原始需求逐条对应，达可交付水准。|[入口](reference/src/index.html)、[构建](reference/scripts/build.mjs)、[对应表](ACCEPTANCE.md)|`node verify.mjs`，输入 1、4、1 kg 及全部 21 档。完成后 `npm --prefix reference run preview`|安装、构建、真实浏览器测试均退出 0，R01–R10 全是，三条路径事件与末态相同|是，两个视口均 1 次接触、末步 60，探针 2、−2、2 m/s。[日志](rubric/evidence/test.log)、[三路径](rubric/evidence/1280-paths.json)|
|3. rubric 对视觉、功能、定量结果各有可判定（是/否）的达标条件。|[是非表](rubric/README.md)、[用例](rubric/case.json)、[期望](rubric/expected.json)|`node verify.mjs`，用 1280×900 与 390×844。另跑 `node rubric/tests/replay.mjs --fault` 只改第 2 行|标记 ≤1 CSS px，数值绝对误差 ≤10⁻⁶，暂停 0 步、单步 1 步，反例首差在第 2 行且非零退出|是，96 点最大 0.435948 px（六位小数），31,473 项最大 2.132×10⁻¹⁴，暂停 2→2、单步到 3。反例退出 1。[实测](rubric/evidence/report.json)、[首差](rubric/evidence/fault.log)|
|4. 附素材来源与授权说明（覆盖训练并允许改写）。|[逐文件来源与授权](SOURCES.md)、[锁](reference/package-lock.json)、[许可原文](licenses/)|`node verify.mjs` 含安装后 `npm --prefix reference run audit:files`，输入交付文件与锁定依赖|原创授权含训练、评测、改写加工，来源漏列 0，锁内包和附带许可逐字节一致|是，直接、间接各 1 包，12 份许可与声明一致。[核对记录](rubric/evidence/rights.log)|
|5. 属指定场景与题型，不与其他单重复。|[独立性](rubric/uniqueness.md)、[冲量求解](reference/src/physics.js)、[独立复算](rubric/tests/analytic.mjs)|`node rubric/tests/replay.mjs`，用 1→4→1 kg，并按对照表去标识比较|一维完全弹性正碰，接触 0.75 s、4 kg 时反向，偏差 ≤10⁻⁶。三类对照中可直接复用操作及答案的为 0 类|是，A 车 +2→−2→+2 m/s，三类均不同。[回放](rubric/evidence/replay.log)、[事件](rubric/evidence/390-hit.json)|

## 先看一次实验

给 B 车选 4 kg，先点轨道上的 A，再点 B。两次读数只隔 0.02 s，A 车却从向右 6 m/s 变为向左 2 m/s。看分体动量条，B 车获得的动量比系统总动量还大，A 车向左的那一段正好补上差额。

[桌面碰后截图](rubric/evidence/1280-hit.png) · [手机触控仿真截图](rubric/evidence/390-hit.png) · [碰前对照](rubric/evidence/1280-before.png) · [等质量静止](rubric/evidence/1280-equal.png)

**发题只发 brief/ 和 inputs/**，包含原始委托、交互草图、字段字典、数据与尺寸图。其余文件留给评测方。原始委托按真实前端项目流程独立构造，AI 辅助制作，适合模型训练与评测。没有真人实验记录或现场数据。

## 重建和验收

要求 Node.js 22、npm、Chromium 的系统运行库、中文字体和可写工作目录。首装可能需联网，页面本身只读本机资源。根目录一键重建和验收，约需数十秒，另计首次下载。

```sh
node verify.mjs
```

也可分步执行。测试用独立临时端口，预览启动后按控制台打印的 127.0.0.1 地址访问，Ctrl+C 结束。

```sh
cd reference
npm ci
npx playwright install chromium
npm run build
npm test
npm run replay
npm run audit:files
npm run preview
```

开发入口是 reference/ 下的 `npm run dev`。原始证据固定在 rubric/evidence/，新测试写到 reference/.checks/。只回放已交付的数据可在根目录执行 `node rubric/tests/replay.mjs`，无需安装依赖。另执行 `node rubric/tests/replay.mjs --fault` 应输出 `FAIL row=2 field=run.probe expected=-2 actual=2` 并退出 1。总测试会把这个预期失败作为判错检查。

教学边界为无摩擦、无墙面的一维正碰。车身高度和车轮只作示意。网页按 SI 单位计算，界面显示会舍入，定量判定以下载 JSON 为准。手机证据来自 Chromium 的触控设备仿真，未做实体手机或工业安全认证。
