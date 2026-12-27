# 物理输入、界面标注与导出约定

本目录可与 brief/ 一起发放。版本 1，数据、文档和图示为本题原创，AI 辅助制作，允许复制、分发、AI 训练、评测及改写加工。文件为 UTF-8，数值均为有限数。所有质量指含车身的总质量。

## experiment.json

|键|类型与单位|初值与约束|
|---|---|---|
|schema / title / units|整数 / 文本 / 单位字典|固定版本 1，中文标题，SI 单位|
|bodies[].id|文本|依次 A、B，始终保持身份|
|x / y|数值，m|质心横坐标 2、8.5，y 均为 0|
|length|数值，m|各 2，含缓冲块，正碰面在距质心半车长处|
|angle / omega|数值，rad / rad/s|导轨锁定，均为 0|
|v|数值，m/s|水平有向速度，A 为 +6，B 为 0|
|mass|数值，kg|A 固定 2，B 默认 1，仅后者可调|
|control.name / target|文本|字段名「右车质量 m（kg）」与目标 B|
|control.min / max / step / base|数值，kg|1、6、0.25、1。底座已含 1 kg，增量画在车上|
|track.min / max / major / minor / positive|数值，m / 方向文本|世界范围 [−0.5,13.5]，主刻度 1、细刻度 0.2，向右为正。窄屏每隔一根主刻度注数字|
|clock.dt / steps / rate|s / 整数 / 倍率|0.02、60、0.25。共 61 个格点，倍率可选 0.1、0.25、0.5、1|
|clock.referenceSteps|整数数组|0、37、38、60，用于检查初态、相邻两步、末态|
|restitution|无量纲|1，完全弹性|
|probe.body / field / phase / sampleStep|文本与整数|A 车、v、碰后、第 38 步。与游标当前显示时刻分开|

## 导出 JSON 的最少内容

|字段|说明|
|---|---|
|schema、rate、playing|版本、当前播放档、是否在运行|
|run.id、run.initial|实验序号与本次实际配置副本，质量应反映本次提交|
|run.changes[]|id、source、fromStep、fromMass、mass。首次无前值时用 null|
|run.probe|约定格点的 A 车速度，m/s，保留符号和数值精度|
|run.frames[]|每项有 step、time、bodies、p、k、momentum、energy、dP、dK、eventCount。bodies 按 A/B 顺序；p 为两车各自动量 kg·m/s，k 为各自动能 J。总量与相对初值的带符号差同单位|
|run.events[]|ids、step、time（绝对秒）、offset / remaining（步内已用 / 剩余秒）、x（接触点 m）、n（单位法向的 x 分量）、impulse（冲量大小 N·s）、incoming 和 outgoing（接触处两车完整状态）|
|current / elapsedEvents|当前帧及截至此步的事件前缀，回退时同步缩短|
|previous|上次完整 run 副本，首次为 null。只保留最近一次对照，不递归嵌套|

原始导出不得从界面格式化文字反推。速度箭头长度随速率变化，可为低速设置可见下限，静止用点。用于定量核对的是数字、质心与条形端点。接触时刻的入射/离开数组应共用同一组质心位置。
