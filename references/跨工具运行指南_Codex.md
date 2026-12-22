# 小滕风格模板 6.5 安装与制作

## 一、安装或更新时由目标电脑的 Codex 执行

按[快速上手](../QUICKSTART.md)从仓库根目录安装或更新一个 Skill，目录名为 `xiaoteng-style-template-6-5`，保留本地配置和可用缓存。字幕 3.0 随模板提供。学员自行从 Codex 插件中心安装 Remotion 插件，不代装插件。下列 Remotion npm 包是模板本地运行依赖，仍须准备。

### 1. 补齐系统工具

先识别系统和处理器类型，复用兼容版本。从官方来源或本机可信包管理器下载缺项并安装，确保当前会话和后续制作均可找到命令。需要系统授权时说明用途，按系统提示完成，不绕过权限。

| 工具 | 要求和用途 |
|---|---|
| Node.js 和 npm | Node.js ≥ 20.18，优先使用兼容的 LTS 版本。用于运行模板和下载所需软件包。 |
| FFmpeg 和 ffprobe | ≥ 5.0，使用包含音视频处理工具的完整发行包。 |
| Whisper.cpp 1.5.5 的构建工具 | 已有兼容引擎时可复用。macOS 缺失时准备 Xcode 命令行工具，Linux 准备 Git、Make 和 C/C++ 编译器。Windows x64 通过 PowerShell 解压预编译程序。 |
| Linux 浏览器系统库 | 在精简 Linux 环境中补齐 Chrome Headless Shell 需要的系统库，参见 [Remotion Linux 依赖说明](https://www.remotion.dev/docs/miscellaneous/linux-dependencies)。 |

例如 macOS 已有 Homebrew 时按缺项安装 `node`、`ffmpeg`，Windows 可用 winget 安装 `OpenJS.NodeJS.LTS`、`Gyan.FFmpeg`。没有包管理器时优先使用官方安装包。Python 3 仅可选的字幕 ZIP 导出需要，日常 SRT + MP4 无需安装。

### 2. 在已安装的 Skill 根目录下载本机依赖

确认当前目录同时有 `SKILL.md` 和 `package.json`，执行以下命令。无需音频、文案或单期工程。

```bash
npm run setup:whisper
```

- 运行包按 `package.json` 固定版本安装，包括 Remotion 及配套包 4.0.484、React 和 React DOM 19.2.7、TypeScript 5.9.3 和类型声明。本机存在 `~/.codex/shared-node-dependencies/ensure.mjs` 时优先使用共享管理器。
- 字体按 `scripts/resources.json` 下载 HealthReg、HealthBold、PHBlack、JCSong 四个文件并核对 SHA256。
- 通过 [Remotion ensureBrowser](https://www.remotion.dev/docs/renderer/ensure-browser) 准备 Chrome Headless Shell，不启动预览。
- 通过 [Whisper.cpp 安装组件](https://www.remotion.dev/docs/install-whisper-cpp/install-whisper-cpp) 准备 1.5.5 引擎及多语言 `ggml-small.bin`（约 488 MB）。已有兼容程序和模型时可通过 `WHISPER_BIN` 和 `WHISPER_MODEL` 指定，制作会话沿用相同路径。
- 缓存根目录为当前用户的 `~/.cache/xiaoteng-template-6-5/`，不同平台、架构、Node 主版本和依赖清单分别复用对应运行包。依赖、字体和模型不上传仓库。实景、图片和声音素材按当期内容获取。

### 3. 报告结果并停止

依据安装命令的返回结果和文件完整性报告已装好、已复用和未完成的项目。下载或权限受阻时说明具体缺项，不将部分安装报成全部完成。不要创建单期工程、运行测试、索要或合成音频、转写、抓取素材、混音、启动预览或渲染样片。

## 二、收到正式口播素材后再制作

选中「小滕风格模板6.5」，上传一份口播音频并发送。无需另发提示词、文案或字幕包。模板自动生成时间码字幕，校对后继续取材、编排和渲染，一次交付同名的 SRT 字幕和带字幕的 1080p MP4 成片。

Codex 将自动依次完成：
1. `node ~/.codex/skills/xiaoteng-style-template-6-5/scripts/create-project.mjs ./episodes/本期主题`
2. `cd ./episodes/本期主题 && npm run setup`（连接本地运行包并复用缓存字体）
3. `npm run captions -- "<你的音频绝对路径>" "当期中文主题"`（自动跑通内置字幕 3.0 对轨、提取 0ms 原声与音浪包络）
4. 自动阅读 `work/captions-draft.json`，校对同音字与合规词，按五材质交替与前 60 秒 2–4 秒微节拍编写 `src/episode.json`
5. 编写 `work/media-plan.json` 并运行 `npm run fetch:media` 现搜现下 100% 正放实景视频（有 ImageGen 时自动生成关键写实配图），目检 `work/media-contact-sheet.jpg`
6. 运行 `npm run build:audio` 合成 17 类抓耳实录音效＋5 阶录音室配乐底床
7. 运行 `npm run typecheck && npm run plan:check && npm run stills`，目检 `preview/` 确认零瑕疵
8. 运行 `npm run render` 输出 `-14 LUFS / ≤ -1.0 dBFS` 广播级 1080p 成片！

---

## 三、在 Antigravity / 其他兼容 Agent 中使用

将仓库放入 `.agents/skills/xiaoteng-style-template-6-5` 或用户 Skills 目录后，收到当期口播时再执行上方 8 步。

---

## 四、常见问题排查

1. **`captions` 提示缺少 Whisper.cpp 或编译慢**：
   - 在 Skill 目录运行 `npm run setup:whisper` 补齐本机依赖。
   - 可以指定已有的兼容引擎和多语言 small 模型。
     ```bash
     export WHISPER_BIN="/你的路径/whisper.cpp/main"
     export WHISPER_MODEL="/你的路径/whisper.cpp/ggml-small.bin"
     ```
2. **Windows 下 Remotion 浏览器报错**：
   - 确保使用 **64 位 Node.js (x64)**；如本机已有 Chrome/Edge，仍需按第 1 节准备模板指定的 Chrome Headless Shell。
3. **字体下载超时（网络受限环境）**：
   - 将 4 款免费商用字体（`HealthReg.ttf`、`HealthBold.ttf`、`PHBlack.woff2`、`JCSong.ttf`）放入 `~/.cache/xiaoteng-template-6-5/fonts/` 或工程 `public/fonts/`，`setup.mjs` 会自动跳过下载直接校验放行。
