# 小滕视频风格模板5.1

小滕视频风格模板5.1，包含片头、正片与整片制作入口。视觉基准：墨蓝·电光玻璃卡、5 款小卡组合、冰蓝标题/字幕强调。标识 `5.1.5-2026-11-23「片头红章、正文字幕与素材节奏」`（片头改为 skill「小滕片头风格模板」做法且只覆盖口播第 1 句；卡面小Lin说式一词/一数 + 至多一行副句并自动适配；按逻辑飞入带轻回弹落位；饰线与卡圆角同心；新增 4 款图片动效组件，每期图片主导镜头 ≥ 1/3）。此前 `5.1.4「视觉精致度」`（在 5.1.3「计划期约束」、5.1.2「卡面内容守卫」与 5.1.1「图卡与可读性」之上：字阶与卡面比例、光影连线、简约饰线、分层入场与轻度透视、墨蓝片头创意字组；时序与播前检查沿用 5.1.3）；5.1.1 基线说明如下：（在 5.1「顺序与连线」之上：大卡放图、自绘户型图、统一字阶、无黑字、图表重做、片尾互动）。

**5.1.3 起镜头表在计划期就要定好口播起点入场、A→线→B 连线、关键词取自口播、片头一句一拍，写完先 `npm run plan:check`（静态、几秒、不渲染）。5.1.4 在此之上把连线改成光影线、卡面加饰线并重校字阶，片头改为墨蓝创意字组。**

**调用本模板前必须阅读并遵守 [AGENTS.md](AGENTS.md)（即《[模板输出约束标准](模板输出约束标准.md)》）。** 风格靠已登记版式、锁定令牌和 `npm run verify` 强制执行，不能重新设计。

## 用于 Codex 和其他 AI

在 Codex 中加载完整的 `xiaoteng-video-style-template-5-1` Skill，调用“小滕视频风格模板5.1”。DeepSeek Harness 可将完整仓库放到工作区的 `.agents/skills/xiaoteng-video-style-template-5-1/` 后加载同名 Skill。Claude Code 可在工作区读取 `CLAUDE.md` 或加载完整 Skill。其他具备文件和终端能力的工具从仓库 `AGENTS.md` 启动。

统一制作入口将口播时间码、版式候选、背景和图片任务传给当前 AI。Codex 优先使用自己的联网和生图工具，其他工具可使用自身能力或内置免密钥素材搜索。所有工具走同一套分镜、画面验收和出片命令。详见[跨工具制作](references/跨工具制作.md)。

![片头](previews/current/01_5.1.5片头_第1句_关键帧.jpg)

![图片动效组件](previews/current/06_5.1.5图片动效组件_4款.jpg)

![卡面特写](previews/current/02_5.1.5卡面特写_去繁与同心饰线.jpg)

![选卡池 42 款总览](previews/current/03_5.1.5_42款选卡池总览.jpg)

![图表](previews/current/08_图表七款.jpg)

![片尾](previews/current/09_片尾_小滕互动.jpg)

![字幕（单行）](previews/current/04_字幕_单行_亮底与夜景.jpg)

- 中文调用名：小滕视频风格模板5.1
- 安装与制作入口：[SKILL.md](SKILL.md)
- 快速上手：见 AGENTS.md 第 12 节，或 [QUICKSTART.md](QUICKSTART.md)
- 出片标准：[references/出片标准.md](references/出片标准.md)
- 安装与运行：[references/安装与运行.md](references/安装与运行.md)
- 版式目录：[正片/references/版式目录.md](正片/references/版式目录.md)
- 素材规则：[正片/references/素材与生图规则.md](正片/references/素材与生图规则.md)
- 预览样张：[previews/current/](previews/current/)

源码与压缩样张随包；不打包完整成片、stock 原片、模型、node_modules、运行缓存和字体。字体按 `正片/template/scripts/resources.json` 的 URL 与 SHA256 在 `npm run setup` 时下载。依赖按锁文件安装，不自动升级。

建议仓库名（由 GitHub 仓库管理员创建，默认私有）：`pensongchs/xiaoteng-video-style-template-5.1`。

## 逐句画面检查

正片背景按主题切换，同一 MG 组连续播放。同源相邻组接着上一帧走。正文逐句设计图卡、连线、对照或短关键词，首帧和过渡段始终有可读信息。图卡使用按台词生成的图片。片头全程无字幕，主题字随转折收起，收句跟词落红章。正片字幕采用 36px 单行，横向对齐 MG 卡片组中心 x=864。细则见 AGENTS.md 与片头制作说明。
