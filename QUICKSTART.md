# 小滕视频风格模板 5.1 · 快速上手

先按[制作入口](references/跨工具制作.md)读本期完整文案和字幕。视频逐段匹配具体场景。图卡先确定主体与版式，Codex 用 ImageGen 生成，有生图能力的其他工具用自己的生图能力，没有生图能力就联网找高清授权原图。片头用首句主题大字、语义抠图和红章。

## 首次准备

需要 Node ≥ 22.18、npm、FFmpeg、ffprobe 和 Chromium。把原声和 SRT 或 Remotion Caption JSON 放进当期工程的 `episodes/期名/`。

```bash
node /path/to/xiaoteng-video-style-template-5-1/scripts/create-project.mjs /path/to/本期工程
cd /path/to/本期工程
npm run setup
npm run episode -- prepare 期名
```

## 每期制作

按 `制作任务.json` 的真实时间码、候选版式和取材线索完成 `episode-plan.json`。每镜填口播原文、版式、画面动作和真实触发点。实际媒体放入 `public/media/` 并登记。图片主导镜头至少三分之一，连续纯卡最多两镜。文字只留参与解释的重点，流程连线按 A → 线 → B。

```bash
npm run episode -- storyboard
npm run render -- --out=out/成片.mp4
```

出片命令自带当期预检。成片回看一次，核对片头接缝、实际换图、字卡和原声。遇到具体的排版问题时才额外运行 `npm run episode -- review`。模板源码维护用 `npm run verify`。只做片头时，完成片头配置后运行 `npm run render -- --comp=Opening --out=out/片头.mp4`。

更多版式与取材细节见 [AGENTS.md](AGENTS.md)、[版式目录](正片/references/版式目录.md) 和 [片头制作说明](片头/制作说明.md)。
