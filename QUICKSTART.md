# 小滕视频风格模板 5.1 · 快速上手

## 用户只需发送音频

在已启用 5.1 模板的 Codex、WorkBuddy 或 DeepSeek Harness 对话中，直接发送配音蜂导出的一个音频文件。无需另发提示词、口播稿、SRT、字幕包或动效时间轴；AI 自动识别口播、命名本期、查找画面、生成分镜并制作成片。

`字幕 3.0 → 实景视频与图卡 → 逐句分镜/字幕 → 成片 → 审片导出`

先检查当前模型实际可用的工具：有生图能力时默认生成所需图卡；没有时按相同主体和构图要求联网查找高清、可使用原图。实景视频仍按台词逐段查找、核对来源和规格。

## 安装或更新 Skill

Codex 同时安装 5.1 和[时间码字幕生成工具 3.0](https://github.com/pensongchs/shijianma-zimu-shengcheng-gongju-3.0)（`generate-timestamped-subtitles`），按[安装与运行](references/安装与运行.md)核对入口文件后即结束。无需提供音频，不建工程、不运行测试、不播放或渲染样片。

## 收到当期音频后准备工程

需要 Node ≥ 22.18、npm、FFmpeg、ffprobe 和 Chromium。若还没有当期工程，用模板的 `scripts/create-project.mjs` 在安装目录之外建立；用户上传的原始音频保持只读，复制到当期 `episodes/期名/`。

```bash
node /path/to/xiaoteng-video-style-template-5-1/scripts/create-project.mjs /path/to/本期工程
cd /path/to/本期工程
npm run setup
```

## 每期制作

AI 将唯一音频只读复制到 `episodes/期名/`。没有 SRT/JSON 时，`prepare` 自动调用项目内或已安装的字幕 3.0 Skill，生成并保存句级字幕、逐词时间轴和完整音频对齐信息；如果当前运行环境无法访问或运行本地 3.0，则由当前 AI 使用可用语音识别能力生成同样的输入资料后继续。用户无须移动文件、执行命令或补交资料。

```bash
npm run episode -- prepare 期名
```

根据自动生成的 `制作任务.json` 完成 `episode-plan.json`：口播文字、触发点、正式版式、视频背景、图卡及其来源。实际媒体放入 `public/media/` 并登记。图片主导镜头至少三分之一，连续纯卡最多两镜。文字只留参与解释的重点，流程连线按 A → 线 → B。

```bash
npm run episode -- storyboard
npm run render -- --out=out/成片.mp4
```

出片命令自带当期预检。成片回看一次，核对片头接缝、实际换图、字幕、字卡和原声。遇到具体的排版问题时才额外运行 `npm run episode -- review`。模板源码维护用 `npm run verify`。只做片头时，完成片头配置后运行 `npm run render -- --comp=Opening --out=out/片头.mp4`。

更多版式与取材细节见 [AGENTS.md](AGENTS.md)、[跨工具制作](references/跨工具制作.md)、[音画同步与字幕](正片/references/音画同步与字幕.md)、[版式目录](正片/references/版式目录.md) 和 [片头制作说明](片头/制作说明.md)。
