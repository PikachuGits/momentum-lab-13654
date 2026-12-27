# 来源清单与授权

**作品与作者**　《配重车的动量交接》1.0.0。本题创作者按真实教学项目的需求、交互与验收流程独立拟制，AI 辅助开发及撰写。表中“原创”均指本题创作者。委托为合成任务，不指向任何真实机构或学生。初值为理想条件，运行记录来自本地程序，未采集真人数据。无外部素材、照片、音频、生产数据、凭证或外部字体文件。

**原创授权 A**　在创作者享有或有权许可的范围内，授予接收者及其下游使用者全球、永久、免费、非独占的复制、保存、公开展示、分发、修改、改写加工和制作衍生作品的许可，明确包括商业及非商业用途的 AI 模型训练、微调、评测、基准构建与再加工。适用于表中 A 类的题面、数据、图稿、源代码、生成的网页成品、测试、截图和记录。允许单发题面及输入。原始物理定律、数学事实与数值不主张排他权利。买方给定的五项验收文字仅用于 README 和 ACCEPTANCE 追踪对应，原权利归原权利人。

**工具及声明 B**　网页运行无第三方包。浏览器测试的开发依赖由 npm 按锁文件下载，Playwright 与 playwright-core 均为 Microsoft Corporation 发布的 Apache-2.0 项目。第三方材料按各自许可使用，A 不改变其条款。本包保留许可证、NOTICE、ThirdPartyNotices.txt 及六份随库提供的内嵌组件声明原文，含各组件的名称、来源、版本及许可（以原文为准）。这些是许可记录，未再分发依赖实现、浏览器或系统字体。自制 Canvas 图形、内联矢量图标和 SVG 均用代码构造，文字使用系统已有字体。

|包与用途|发布来源|版本|许可与随附原文|
|---|---|---|---|
|playwright，直接测试工具|[npm 发布包](https://registry.npmjs.org/playwright/-/playwright-1.66.0.tgz)|1.66.0|Apache-2.0，[声明目录](licenses/playwright/)|
|playwright-core，间接浏览器驱动|[npm 发布包](https://registry.npmjs.org/playwright-core/-/playwright-core-1.66.0.tgz)|1.66.0|Apache-2.0，[声明目录](licenses/playwright-core/)|

实际环境 Node.js 22.22.3、npm 10.9.8、Chromium 160.0.8195.19。环境程序只用于运行，不随包再发布。package-lock.json 为 npm 生成的依赖元数据，包地址与 SHA-512 在锁内。干净安装后运行 `npm --prefix reference run audit:files` 逐包检查锁、版本、许可字段、原文及目录。表中路径相对交付根，SHA-256 校验文件内容，清单自身不做递归摘要。开发产生的 node_modules、dist 与 .checks 不属于分发内容。

## 逐文件索引

|文件|作者 / 来源及生成方式|版本|许可|SHA-256|
|---|---|---|---|---|
|`.gitattributes`|原创 / 工程配置或校验入口|1.0.0|A|705fd4d6451a31d36b3df7de96f83f30ac976c9b4a6d1e51671d8e2f33e2d0da|
|`.gitignore`|原创 / 工程配置或校验入口|1.0.0|A|073cc4d28dd014b612463df6ffabf19f76607c59fa4b4ad66caafe33fe257c5f|
|`ACCEPTANCE.md`|原创 / 需求映射及验收说明，五项原文由需求方提供|1.0.0|A|a217347ce733ed87bd40f913ec28f97d5ea0cd626039977ff841c75f1a55c3ae|
|`README.md`|原创 / 需求映射及验收说明，五项原文由需求方提供|1.0.0|A|865fcda1c8705671df4a302daebf319f5e78a0a70ddbee910d14ca7541644b67|
|`SOURCES.md`|原创 / 设计、数据说明或评测文档|1.0.0|A|清单自身|
|`brief/README.md`|原创 / 拟制的教学需求与草图|1.0.0|A|69431c423483a05c473f41815bef93fa32c1c8ba22849ccbefcc0ddbaf8a9d30|
|`inputs/experiment.json`|原创 / 按题意自拟的数据或工程配置|1.0.0|A|bc886df6db82c78ccdf7cb9e52e5ed8ff210d67e520fb12754e2730b741097aa|
|`inputs/fields.md`|原创 / 设计、数据说明或评测文档|1.0.0|A|37518e15cbeededce8320dbfd96105df3958e46bc5b68cdfa46d98d0ecaf7b0d|
|`inputs/layout.svg`|原创 / 矢量代码绘制的尺寸图|1.0.0|A|36d679a3e318003b00fc5c04e95afccc692e808c3c572acbf2d3f3b980d9ef00|
|`licenses/playwright/LICENSE`|Microsoft / playwright 发布包原文，内含作者见各声明|1.66.0|B|45873d00a0dd243596deb4aa23b2493b3d1f0671921bf2538ea431d7380220eb|
|`licenses/playwright/NOTICE`|Microsoft / playwright 发布包原文，内含作者见各声明|1.66.0|B|6d602191187b35b9b01d2cffa01c8469c2c8d9de8a96f1bf868e0f264f51c81d|
|`licenses/playwright/ThirdPartyNotices.txt`|Microsoft / playwright 发布包原文，内含作者见各声明|1.66.0|B|b17ac0bd6f4b8207e440639cc8e0ba1bf1d9eaf9b12236764ab93b346c7abd8e|
|`licenses/playwright/lib/matchers/expect.js.LICENSE`|Microsoft / playwright 发布包原文，内含作者见各声明|1.66.0|B|1430642774a958cc1734cf56f0b05d3d4c03a17205e83b0f14bf172a1d9767ad|
|`licenses/playwright/lib/transform/babelBundle.js.LICENSE`|Microsoft / playwright 发布包原文，内含作者见各声明|1.66.0|B|2018f402988d0cff56531005b77bce7c2816a34d0c157ecb510043abd41b1ad3|
|`licenses/playwright/lib/transform/esmLoader.js.LICENSE`|Microsoft / playwright 发布包原文，内含作者见各声明|1.66.0|B|474a8373ea4d980c07874bffb7c47b057eb2aa4fe5917cf67e3d3035e7322c38|
|`licenses/playwright-core/LICENSE`|Microsoft / playwright-core 发布包原文，内含作者见各声明|1.66.0|B|45873d00a0dd243596deb4aa23b2493b3d1f0671921bf2538ea431d7380220eb|
|`licenses/playwright-core/NOTICE`|Microsoft / playwright-core 发布包原文，内含作者见各声明|1.66.0|B|6d602191187b35b9b01d2cffa01c8469c2c8d9de8a96f1bf868e0f264f51c81d|
|`licenses/playwright-core/ThirdPartyNotices.txt`|Microsoft / playwright-core 发布包原文，内含作者见各声明|1.66.0|B|a549d329bad8806fe279f0ecae0fc0270dec7e7c2dc8ec10f90e394f7c32b144|
|`licenses/playwright-core/lib/serverRegistry.js.LICENSE`|Microsoft / playwright-core 发布包原文，内含作者见各声明|1.66.0|B|3098a6efcbc11752cbdf6075fa65480f5470f78c8d981fab9c0796dc9a41cefe|
|`licenses/playwright-core/lib/utilsBundle.js.LICENSE`|Microsoft / playwright-core 发布包原文，内含作者见各声明|1.66.0|B|028005f9a80aa21866d959a6feca478bdf4d3563e773641196dcfc84917aef4f|
|`licenses/playwright-core/lib/webp_codec.LICENSE`|Microsoft / playwright-core 发布包原文，内含作者见各声明|1.66.0|B|995c7ee35aceb7666829b7a501ca89c0864e12b493c1174b155774ab1e03d831|
|`reference/README.md`|原创 / 设计、数据说明或评测文档|1.0.0|A|08246f62e0747a433e31fc2163d33ee3add94924c5028d1e201b0fa8d8513cb8|
|`reference/package-lock.json`|原创 / npm 10.9.8 根据本题包定义生成，依赖元数据见上|1.0.0|A|ac53887e44183d2fa11715f352df96b2fda7024431213f63c3aee9b3f407a176|
|`reference/package.json`|原创 / 按题意自拟的数据或工程配置|1.0.0|A|d45aded76c93145666bbc7ad5c1a0a13c2edef86b4644720ac20803561e14b51|
|`reference/scripts/build.mjs`|原创 / Node 构建及静态服务程序|1.0.0|A|128f4a172addcf47c54ed82e4b18a5ad8002c1acec887c63b0dc3fd6c121828a|
|`reference/scripts/serve.mjs`|原创 / Node 构建及静态服务程序|1.0.0|A|095954e30093bc006948acbcd19484320d2413cbac2f9f2fbd72e7c8dab3fcab|
|`reference/src/index.html`|原创 / 前端结构与样式、仿真或绘图程序，AI 辅助|1.0.0|A|9e00c8cf351b1183f46b8f7d083ccdf3654118f51f900720e4d091f7953780b2|
|`reference/src/main.css`|原创 / 前端结构与样式、仿真或绘图程序，AI 辅助|1.0.0|A|6978beb6cb726094f7574bf0bc989c49eb62ac3783508c8c24e8e36589c7d2f8|
|`reference/src/main.js`|原创 / 前端结构与样式、仿真或绘图程序，AI 辅助|1.0.0|A|5eea1e38a847ec13e5b8decf15f920613a92eea2c36f576728f3ac1a86e3d4b1|
|`reference/src/paint.js`|原创 / 前端结构与样式、仿真或绘图程序，AI 辅助|1.0.0|A|27ed00067d442aa8e2a1cb2dfd2ff0530ced0ab31fa84a6dcbf81e4d933b7c7d|
|`reference/src/physics.js`|原创 / 前端结构与样式、仿真或绘图程序，AI 辅助|1.0.0|A|9704a45768670c30a44d33c46244cabcd705f6929985e7a26edd251faec694b8|
|`rubric/README.md`|原创 / 设计、数据说明或评测文档|1.0.0|A|ecb0c38f712c1e89c895fb8f72670ee1d2b10c0bfccbb4d97b4ed35b3ba8a45a|
|`rubric/case.json`|原创 / 按题意自拟的数据或工程配置|1.0.0|A|252bf36e3c7dfcea9615f8872e2bb51502732909e0f61beb25919388c24ba878|
|`rubric/evidence/1280-before.json`|原创 / 网页 JSON 原始下载|1.0.0|A|01644062a49383e4faafa2f20984f18763616de768d8f8e05ff526dfe949c217|
|`rubric/evidence/1280-before.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|8957539740ef4053c4cdbe91c936fff1a56cab4a5c145f43e6277b40296fc872|
|`rubric/evidence/1280-change.json`|原创 / 网页 JSON 原始下载|1.0.0|A|c783efe31bf1f531b850d4f0d7026339c42e56fa9e54cdc9795dcd27ceaefc7b|
|`rubric/evidence/1280-change.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|8859209189d0cc239f7e29bbe75d67a1a185a487ee1a7ca742398d5c2f5e3343|
|`rubric/evidence/1280-end.json`|原创 / 网页 JSON 原始下载|1.0.0|A|6d7f0a6b11492f8839e93e497f088e22ab26dc1cea4d2150ebff8c94703ef6f7|
|`rubric/evidence/1280-end.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|cdd180d24d11ef1639c2794a166d8014ab9248c5beb29ef9d9c2a2bceb394124|
|`rubric/evidence/1280-equal.json`|原创 / 网页 JSON 原始下载|1.0.0|A|57e99b3f3eec0ddd38ebd11a6a6536f4669eee9a3968200fc8fc297955e54980|
|`rubric/evidence/1280-equal.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|03adc25e4e36e3f6e42a037a47b41974ec4c0aee05265b2eb9f2a165f1eb47ee|
|`rubric/evidence/1280-heavy.json`|原创 / 网页 JSON 原始下载|1.0.0|A|4db0224893dd358250b9534c37eb67e95a1b4d5d388e9ade1300f9c629630a38|
|`rubric/evidence/1280-heavy.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|87abbdc51a4741586ea1ab7289ceb981a76341cc10afcfa49eec57725d9b68af|
|`rubric/evidence/1280-hit.json`|原创 / 网页 JSON 原始下载|1.0.0|A|078e1fcd55adf0b480edcd86dda089590ca0a56e2c4f10ea0e7042ba3d9e57b8|
|`rubric/evidence/1280-hit.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|55c4f963357be03c7839bd8a523c3d837eae04fbf5758b1474f54beaa3dcc9f7|
|`rubric/evidence/1280-load.json`|原创 / 网页 JSON 原始下载|1.0.0|A|5a90e71ec2b3b248ccd50f2bf5bbf186c1ae8b7a36898ed1b9d6fa45c37deee0|
|`rubric/evidence/1280-load.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|9e4e16676362c246846edf0a4a0e3333e03b08839a30e8101bbfb32895aa9665|
|`rubric/evidence/1280-paths.json`|原创 / 浏览器逐步、连续、回退记录|1.0.0|A|e8e2afd44af57be1e7a626eeb68fbd8516e29fbed62cae20cfb5bee92964b199|
|`rubric/evidence/1280-reset.json`|原创 / 网页 JSON 原始下载|1.0.0|A|9cebc01fe0df9fda57fc75d32dca15af573e596b9d5cb383d821a79891107733|
|`rubric/evidence/1280-reset.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|ce5decf6f6807713026b6cc6cd3bb36fb39657a7be3495940e03a8e7ab167ca6|
|`rubric/evidence/390-before.json`|原创 / 网页 JSON 原始下载|1.0.0|A|01644062a49383e4faafa2f20984f18763616de768d8f8e05ff526dfe949c217|
|`rubric/evidence/390-before.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|78640938727d45c9789b50635a17059dd786a8e64472c9386abeaa4ffbda69a6|
|`rubric/evidence/390-change.json`|原创 / 网页 JSON 原始下载|1.0.0|A|c783efe31bf1f531b850d4f0d7026339c42e56fa9e54cdc9795dcd27ceaefc7b|
|`rubric/evidence/390-change.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|34afff0279c5d0b9214afbf68e060d576aa2fda86d49069a201f49f416ba7619|
|`rubric/evidence/390-end.json`|原创 / 网页 JSON 原始下载|1.0.0|A|6d7f0a6b11492f8839e93e497f088e22ab26dc1cea4d2150ebff8c94703ef6f7|
|`rubric/evidence/390-end.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|b8d08ddf067af235a4f9af94fc61a87a96493affa5934d662f21b47a13dfe403|
|`rubric/evidence/390-equal.json`|原创 / 网页 JSON 原始下载|1.0.0|A|57e99b3f3eec0ddd38ebd11a6a6536f4669eee9a3968200fc8fc297955e54980|
|`rubric/evidence/390-equal.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|079e43536b4e800fd6d43e044acb96e41e4cfceda2ed907910b5b8b4cf72c8f4|
|`rubric/evidence/390-heavy.json`|原创 / 网页 JSON 原始下载|1.0.0|A|4db0224893dd358250b9534c37eb67e95a1b4d5d388e9ade1300f9c629630a38|
|`rubric/evidence/390-heavy.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|baf5ba6e541b312bd809a36f08344124bb5497852f648c76ecf0169cc9c775ba|
|`rubric/evidence/390-hit.json`|原创 / 网页 JSON 原始下载|1.0.0|A|078e1fcd55adf0b480edcd86dda089590ca0a56e2c4f10ea0e7042ba3d9e57b8|
|`rubric/evidence/390-hit.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|5ad6a0afc8d44e2e99c9e65076a3aa8986034ffd70a1b4d69ff55ba55048c6f8|
|`rubric/evidence/390-load.json`|原创 / 网页 JSON 原始下载|1.0.0|A|5a90e71ec2b3b248ccd50f2bf5bbf186c1ae8b7a36898ed1b9d6fa45c37deee0|
|`rubric/evidence/390-load.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|3ad24c530fd65cf6caa5ba762ac9cdeda3e8bea8656ab988b9fc063a46db37c8|
|`rubric/evidence/390-paths.json`|原创 / 浏览器逐步、连续、回退记录|1.0.0|A|e8e2afd44af57be1e7a626eeb68fbd8516e29fbed62cae20cfb5bee92964b199|
|`rubric/evidence/390-reset.json`|原创 / 网页 JSON 原始下载|1.0.0|A|9cebc01fe0df9fda57fc75d32dca15af573e596b9d5cb383d821a79891107733|
|`rubric/evidence/390-reset.png`|原创 / 本地 Chromium 原始页面截图|1.0.0|A|539eae20a2494eeb62c1bc87864238334f874b7270480f528bbc4f50a66c51a8|
|`rubric/evidence/edges.json`|原创 / 边界与时钟单元测试输出|1.0.0|A|bcb399011db2de62a78e4d8b62092053bf7588bfa5096bc239a230b8dcf27652|
|`rubric/evidence/fault.log`|原创 / 复验脚本控制台输出|1.0.0|A|a4db85f89be60903c22879e2796dccb94d61cc3ef8034a0f48688f18221404c9|
|`rubric/evidence/replay.log`|原创 / 复验脚本控制台输出|1.0.0|A|b4bf498fb317e909813917a9d49f01eb2b9408683efa78cc89567e4337c44fd9|
|`rubric/evidence/report.json`|原创 / 数值、屏幕与交互测试实测汇总|1.0.0|A|93d1f1f70563441400b9914367d3bd84884d6c2bf2915ae191b0d5199f381ad3|
|`rubric/evidence/rights.log`|原创 / 复验脚本控制台输出|1.0.0|A|6725cf20c0a0fa4fadf70c35966d3d1d90660f6cf699fe014b53984b4fd62617|
|`rubric/evidence/sweep.json`|原创 / 浏览器全质量网格采样摘要|1.0.0|A|0454cf3eeff85e1e7d92ea7cbd0966461758aa10c91a2e7a4b3853a54794557f|
|`rubric/evidence/test.log`|原创 / 复验脚本控制台输出|1.0.0|A|55a8ec1afaec0fced1e4940c251cbcc6eed8bf1458c80bd7ee82fd8da11236af|
|`rubric/expected.json`|原创 / tests/expect.mjs 独立解析计算|1.0.0|A|6898dc09e3783afe23ab4e5eaf31cdb6e304e42e10a9c2d9a3fe3718d36d38b7|
|`rubric/tests/analytic.mjs`|原创 / 独立编写的复验程序|1.0.0|A|7df27c91934f8aacb4f065b3a29f7d740cea8ca32624b966a39f6a92fbc3d9d0|
|`rubric/tests/edges.mjs`|原创 / 独立编写的复验程序|1.0.0|A|a854fe066cda962588d31389f1ade5885729148464e29f559d06218acce75d77|
|`rubric/tests/expect.mjs`|原创 / 独立编写的复验程序|1.0.0|A|55c57576a5641dd85310928edb90d5f08160830314a55c250f2362627d183a35|
|`rubric/tests/replay.mjs`|原创 / 独立编写的复验程序|1.0.0|A|2b996fc9f252601090a6e16709cce0ba253432ec71f1e4a1540dc4f9f2b99603|
|`rubric/tests/rights.mjs`|原创 / 独立编写的复验程序|1.0.0|A|c593245e5879b233b070b3b0b6246d0d12c4c39a818ac98e7840e9397804e367|
|`rubric/tests/run.mjs`|原创 / 独立编写的复验程序|1.0.0|A|d8a2bb2d6a86cd22697e8cac2d256314897c324063cd031a665f05aa4c882559|
|`rubric/tests/screen.mjs`|原创 / 独立编写的复验程序|1.0.0|A|9655613cbaee0fa1e9035e1a9c2e29e746baca55f2c481a73a437677b09129cb|
|`rubric/uniqueness.md`|原创 / 设计、数据说明或评测文档|1.0.0|A|1665a15f78d6432a5570979412868e72d281a0ea99b5b978a4e3b6eedf7e5c81|
|`verify.mjs`|原创 / 工程配置或校验入口|1.0.0|A|0f0e2c13b3574480d4b953ac01f3ed2704c838e1d4f6b4df6334cd8c255a6e2a|
