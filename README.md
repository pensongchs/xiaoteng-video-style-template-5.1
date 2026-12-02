# 小滕视频风格模板5.1

小滕视频风格模板 5.1 包含片头、正片和整片。沿用 42 款正式版式、墨蓝电光玻璃、冰蓝强调及单行字幕。片头用口播首句的主题字、语义抠图和收句红章。

## 用于 Codex 和其他 AI

在 Codex 中加载完整的 `xiaoteng-video-style-template-5-1` Skill，调用“小滕视频风格模板5.1”。DeepSeek Harness 可将完整仓库放到工作区的 `.agents/skills/xiaoteng-video-style-template-5-1/` 后加载同名 Skill。Claude Code 可在工作区读取 `CLAUDE.md` 或加载完整 Skill。其他具备文件和终端能力的工具从仓库 `AGENTS.md` 启动。

统一制作入口将口播时间码、版式候选、背景和图片任务传给当前 AI。所有工具按文案逐段找实景视频。Codex 调用 ImageGen 生成图卡，没有生图能力的工具联网选授权原图。同步分镜后直接渲染，命令自动完成当期预检。详见[跨工具制作](references/跨工具制作.md)。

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

正片背景按主题切换，同一 MG 组连续播放。同源相邻组接着上一帧走。正文逐句设计图卡、连线、对照或短关键词，首帧和过渡段始终有可读信息。图卡按台词生成或从授权原页选取。片头全程无字幕，主题字随转折收起，收句跟词落红章。正片字幕采用 36px 单行，横向对齐 MG 卡片组中心 x=864。细则见 AGENTS.md 与片头制作说明。
