# 小滕视频风格模板5.1 · 快速上手

更完整的约束见根目录 `AGENTS.md`（先读第 0、3F、3E、3D、3C、3B、3A、6、7 节）。**镜头表设计步骤（第 3D 节）**：先从每镜口播摘关键词 → 卡面文字只用这些词（不写示意/占位）→ 每张卡绑定「说到它的那句话」→ 相连两卡口播间隔 ≥ 38 帧（A 出现 → 光影线长 → B 出现）→ 片头只做口播第 1 句（≤1.5s 一拍）→ 每卡一个关键词/数字 + 至多一行副句 → 图片主导镜头 ≥ 1/3、纯卡连续 ≤ 2 → `npm run plan:check` 通过后再渲染。下面是最小操作路径。风格靠已登记版式、锁定令牌和 `npm run verify` 强制执行，不能重新设计。

## 安装

需要 Node ≥ 22.18、npm、FFmpeg，以及可渲染的 Chrome / Headless Shell。

```bash
node /path/to/小滕视频风格模板5.1/scripts/create-project.mjs /path/to/outputs/本期名
cd /path/to/outputs/本期名
npm run setup
```

若本机有 `~/.codex/shared-node-dependencies/ensure.mjs`，setup 会复用共享依赖。字体不在仓库里，setup 会按 SHA256 下载。

## 放入期素材

在工程内创建 `episodes/本期名/`，放入：

- 一个口播音频（mp3 / m4a / wav / aac / flac / ogg）
- 字幕：`*.srt`（句级）和 / 或 Remotion Caption `*.json`（逐词，用于卡拉 OK 和精确锚点）。片头全程隐藏字幕，正片字幕用 36px 单行并对齐 MG 卡片组中心 x=864：一句/一个自然停顿一组跟台词节奏显示，每组 ≤ 31 个全角汉字，超长自动在停顿处拆组（`plan:check` 拦超宽）

然后：

```bash
npm run episode -- prepare 本期名
```

## 选版式并填镜头

从 `制作任务.json` 读取自动分句、版式候选和实景／图片关键词。先按主题和真实台词确认每镜构图，再在 `episode-plan.json` 写正式镜头 `id, layout, at, text, anchors, bg, visuals, data`。数据图表登记 `evidence`，流程项逐个绑定真实台词。用户提供的素材优先，缺素材时按[跨工具制作](references/跨工具制作.md)补齐。

内容短时优先：`dataCluster`、`comparePair`、`stepRail`、`riskGroup`、`noteGroup`。有可视化的场景/物件/检查点时用图片组件：`imageFrame3D`、`imageSwap`、`imageGrid`、`imageCutout`（每张图写 `kw` = 本镜口播原词、`prompt` 含 `kw`；`npm run images:plan` 列出要生成的图）。只使用已登记 layout。颜色不要写在镜头数据里。

先按主题确定连续实景背景，再逐句写「原词、前景动作、触发点」。用同一段实景托住组内全部图卡，承接句给短关键词。列举和对比用按台词生成的图片框与文字标题。素材放到 `public/media/` 并登记。

## 检查

```bash
npm run episode -- storyboard # 从 JSON 同步镜头表
npm run luma             # 按实际素材测量背景亮度
npm run images:plan      # 列出按口播关键词要生成的图（kw / prompt / src / 是否已有）
npm run plan:check       # 写完镜头表先跑：纯静态、几秒、不渲染（口播分句起点入场 / 连线 A→线→B / 卡面文字取自口播 / 片头 = 第 1 句 / 卡面 ≤2 层字 / 图 ≥1/3 / 饰线同心）
npm run verify          # 必须通过（含可读性/字阶、卡面内容守卫、大卡放图、退役版式、顺序连线）
npm run episode -- review # 检验本期画面与字幕，代表帧见 out/stills/
```

不要改 `style-lock.json` 或 `color-allowlist.json` 来通过检查。检查失败时修的是镜头配置、文案或素材，不是检查本身。

## 预览与导出

```bash
# 检查片头预览与正片代表帧
npm run render -- --comp=Opening --out=out/片头预览.mp4
npm run stills
npm run render -- --frames=0-89 --out=out/正片审看.mp4

# 检查通过后正式导出
npm run render -- --out=out/成片.mp4
```

`npm run render` 会先跑 verify；检查失败、非法色板 / 字幕 props、或把安装样例导出成「成片」都会被拒绝。

## 逐句画面检查

正片背景按主题切换，同一 MG 组连续播放。同源相邻组接着上一帧走。正文逐句设计图卡、连线、对照或短关键词，首帧和过渡段始终有可读信息。图卡使用按台词生成的图片。片头全程无字幕，收句重点跟词落红章。正片字幕 36px，对齐 MG 卡片组中心 x=864。详见 AGENTS.md 与片头制作说明。
