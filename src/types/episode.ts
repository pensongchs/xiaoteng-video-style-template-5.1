/**
 * 小滕风格模板 6.5 · 声明式单期工程蓝图 Schema (src/episode.json)
 * -----------------------------------------------------------------
 * 学员或 AI（Codex / Antigravity）只需编写 src/episode.json，即可完整调用
 * 五材质杂志美学体系、20 款数据与实景编辑模块、17 类抓耳实录音效与 5 阶录音室配乐。
 */

export type MaterialSurface = 'ivory' | 'bronze' | 'jade' | 'obsidian' | 'vermilion';

export type TransitionKind = 'none' | 'opticalZoomIn' | 'opticalZoomOut' | 'slideLeft' | 'slideUp';

export type ScrimKind =
  | 'none'
  | 'subtleBottom'
  | 'leftWarm'
  | 'balancedCenter'
  | 'topBottomSoft'
  | 'warmDarkStage'
  | 'lightOutro';

export type AccentTone = 'gold' | 'jade' | 'vermilion' | 'teal' | 'amber';

export type SfxCategory =
  | 'impact_slam'
  | 'bass_drop'
  | 'drum_stamp'
  | 'water_splash'
  | 'paper_flip'
  | 'coin_sparkle'
  | 'magic_sweep'
  | 'gear_lock'
  | 'type_tick'
  | 'mouse_click'
  | 'fast_swoosh'
  | 'whoosh_air'
  | 'glass_tick'
  | 'shutter_snap'
  | 'chime_ok'
  | 'alert_buzz'
  | 'pop_bubble';

export interface MediaBackdrop {
  /** 相对 public/ 的路径，例如 "video/v_01_skyline.mp4" 或 "images/img_renewal.jpg" */
  src: string;
  kind: 'video' | 'image';
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  brightness?: number;
  contrast?: number;
  saturate?: number;
  scrim?: ScrimKind;
  /** 视频起播偏移帧（全正放，严禁倒放） */
  startFromVideoFrame?: number;
}

export interface ImpactCue {
  /** 全局帧号 */
  at: number;
  power?: number;
  dur?: number;
}

export interface SfxEvent {
  /** 全局帧号（峰值对齐 ±1 帧） */
  frame: number;
  cat: SfxCategory;
  /** 建议 0.40 - 1.10 */
  gain?: number;
  note?: string;
}

export interface BgmStage {
  startSec: number;
  endSec: number;
  /** 3 首内置免费商用真实录音室配乐：silent_descent | driving_ambition | dreaming_big */
  track: 'silent_descent' | 'driving_ambition' | 'dreaming_big';
  /** 曲内起播偏移秒 */
  offsetSec?: number;
  /** 底床响度基准增益，建议 0.14 - 0.24 */
  gain?: number;
  label?: string;
}

export interface CaptionEntry {
  id: number;
  startFrame: number;
  endFrame: number;
  /** 单行无标点，自然停顿用单空格隔开，≤24 字 */
  text: string;
  /** 每句 1-2 个重点词（必须是 text 中的原词） */
  hl: string[];
}

export interface ChapterNavItem {
  id: string;
  /** 如 "01 罕见变动"（4-6 字，空串表示片头/片尾不进顶部导航） */
  navLabel: string;
  startFrame: number;
  endFrame: number;
  accentTone?: AccentTone;
}

export interface BrandProfile {
  /** 可选栏目/专题名称（默认留空，不强制展示任何个人 ID） */
  name?: string;
  /** 一句话定位口号 / 片尾收尾金句 */
  tagline?: string;
  /** 顶部片头主题角标文字，例如 "深度拆解 · 2027 楼市信号" */
  openingBadge?: string;
}

export interface SceneBase {
  id: string;
  /** 全局起始帧（含） */
  startFrame: number;
  /** 全局结束帧（不含） */
  endFrame: number;
  inTransition?: TransitionKind;
  outTransition?: TransitionKind;
  /** 场景主材质（用于 plan:check 五材质交替多样性校验） */
  primarySurface: MaterialSurface;
  /** 是否开启暖象牙浅色字幕样式（片尾等亮底段设为 true） */
  lightSubtitle?: boolean;
  /** 字幕高亮色语义 */
  subtitleTone?: AccentTone;
  impacts?: ImpactCue[];
  /** 主实景背景（双屏模块可省略，改用模块自带 leftBackdrop/rightBackdrop） */
  backdrop?: MediaBackdrop;
  /** 审片抽帧偏移（相对 startFrame 的帧数，默认自动取 68% 稳态帧） */
  previewAtFrame?: number;
}

/* ================= 20 款声明式编辑与数据可视化模块 ================= */

/** 单个片头电影级大标题拍（按口播顺序在画面中央依次轮换呈现，彻底告别小药丸文本框） */
export interface OpeningTitleBeat {
  /** 该拍大标题入场帧（全局帧号） */
  at: number;
  /** 可选显式退场帧（默认自动在下一拍或 heroSlam 前 8 帧平滑淡出） */
  outAt?: number;
  /** 顶部无框拉丝金线菱形眉标（如 "深度观察 · 房企周期"），首拍未填时自动回退至 topBadge / brand.openingBadge */
  eyebrow?: string;
  /** 可选引导上行大字（适合两行反差标题，如 "等拆迁的时代" + 下一行超大 "彻底翻篇了"） */
  leadLine?: string;
  /** 主片头大字（江城律动宋 / 普惠体 Black 无框居中电影大字） */
  title: string;
  /** 主标题内高亮关键词 */
  accentWord?: string;
  /** 眉标、高亮词与展开金线的语义强调色（默认 gold） */
  tone?: AccentTone;
  /** 主标题字体风格：默认 serif（江城律动宋），也可选 black（普惠体 Black） */
  fontStyle?: 'serif' | 'black';
  /** 主标题字号覆盖（默认按字数在 72–120px 间自动适配，严守安全区） */
  fontSize?: number;
  /** 是否显示标题下方居中展开的香槟金细线（默认 true） */
  showRule?: boolean;
  /** 可选标题下方 4px 建筑竖棱铭牌副标（替代旧椭圆药丸，支持朱砂划除动画 strikeAt） */
  subPlate?: {
    at?: number;
    text: string;
    surface?: MaterialSurface;
    tone?: AccentTone;
    /** 可选朱砂划除横杠触发帧（适合"不是……"反常识破题） */
    strikeAt?: number;
  };
  /** 可选标题下方同步砸落的实体漆红/暗金印章（如 "一开始根本不是开发商" / "不是降门槛"） */
  stamp?: {
    at: number;
    text: string;
    variant?: 'vermilion' | 'gold' | 'jade' | 'ice';
    icon?: 'cross' | 'check' | 'warn' | 'bolt' | 'seal' | 'none';
    tiltDeg?: number;
  };
}

/** 01. 电影级片头分拍大标题（无框衬线大字 + 拉丝金线眉标 + 4px 建筑铭牌/印章砸落，彻底告别小药丸文本框；推荐 0–10 秒） */
export interface OpeningHookScene extends SceneBase {
  module: 'openingHook';
  props: {
    /** 可选首拍默认无框眉标文字（未填时回退至 brand.openingBadge） */
    topBadge?: string;
    /**
     * 【推荐主用】按口播顺序依次居中轮换的电影级片头大标题拍（2–4 拍）。
     * 典型节奏：Beat 1 专题主标题 → Beat 2 核心悬念反问 → Beat 3 反转/印章破题（或交接给 heroSlam）。
     */
    titleBeats?: OpeningTitleBeat[];
    /**
     * 可选压轴主标题砸落（带弹性冲击＋香槟金光束横扫）。
     * 若 titleBeats 已完整承载片头 2–3 拍标题，可省略 heroSlam；也可在 1–2 拍铺垫标题后用 heroSlam 收束压轴。
     */
    heroSlam?: {
      at: number;
      kicker?: string;
      title: string;
      accentWord?: string;
      tone?: AccentTone;
      fontSize?: number;
      /** 标题下方 4px 建筑竖棱铭牌副标（推荐） */
      subTag?: string;
      /** 兼容旧字段别名，渲染时同样升级为 4px 建筑铭牌（零椭圆药丸） */
      subPill?: string;
      subSurface?: MaterialSurface;
      /** 可选压轴印章 */
      stamp?: {
        at: number;
        text: string;
        variant?: 'vermilion' | 'gold' | 'jade' | 'ice';
        icon?: 'cross' | 'check' | 'warn' | 'bolt' | 'seal' | 'none';
        tiltDeg?: number;
      };
    };
    /**
     * @deprecated 兼容旧版 6.5.0 蓝图：渲染器自动升级为居中顺序电影大标题拍，不再渲染小药丸文本框。
     */
    beats?: Array<{
      at: number;
      label: string;
      surface?: MaterialSurface;
      tone?: AccentTone;
    }>;
    /**
     * @deprecated 兼容旧版 6.5.0 蓝图：渲染器自动升级为 4px 建筑铭牌副标，不再渲染椭圆药丸。
     */
    pulsePill?: {
      at: number;
      outAt?: number;
      label: string;
      surface?: MaterialSurface;
    };
  };
}

/** 02. 暖象牙报刊通稿卡 + 朱砂印章重击 */
export interface NewsprintCommuniqueScene extends SceneBase {
  module: 'newsprintCommunique';
  props: {
    kicker: string;
    title: string;
    accentWord?: string;
    cardAt: number;
    headerTag: string;
    headline: string;
    bodyLines: string[];
    stamp: {
      at: number;
      text: string;
      subtext?: string;
      variant?: 'vermilion' | 'gold' | 'jade' | 'ice';
      icon?: 'cross' | 'check' | 'warn' | 'bolt' | 'seal' | 'none';
    };
  };
}

/** 03. 双页暖象牙档案逐字激光对照 + 倾斜蜡印 */
export interface ArchiveDiffScene extends SceneBase {
  module: 'archiveDiff';
  props: {
    kicker: string;
    title: string;
    accentWord?: string;
    scanAt: number;
    leftSheet: {
      at: number;
      dateLabel: string;
      tag: string;
      highlightText: string;
      footnote: string;
    };
    rightSheet: {
      at: number;
      dateLabel: string;
      tag: string;
      subLabel: string;
      highlightText: string;
      footnote: string;
    };
    centerBadge: string;
    seal?: {
      at: number;
      text: string;
      subtext?: string;
      variant?: 'vermilion' | 'gold' | 'jade';
    };
  };
}

/** 04. 无框动感大字爆点快切（2–4 秒转折桥接，零方框） */
export interface KineticStatementScene extends SceneBase {
  module: 'kineticStatement';
  props: {
    eyebrow?: string;
    bigLine1: string;
    bigLine2?: string;
    accentTone?: AccentTone;
    subPills?: Array<{at: number; label: string; surface: MaterialSurface; icon?: string}>;
  };
}

/** 05. 无框发光棱镜分叉光带（直接贴合实景路网/城市，彻底取代巨型分叉框） */
export interface PrismForkRibbonsScene extends SceneBase {
  module: 'prismForkRibbons';
  props: {
    kicker: string;
    title: string;
    accentWord?: string;
    originLabel: string;
    originSub?: string;
    forkAt: number;
    upperBranch: {
      at: number;
      title: string;
      sub: string;
      tone?: 'jade' | 'gold' | 'teal';
    };
    lowerBranch: {
      at: number;
      title: string;
      sub: string;
      tone?: 'vermilion' | 'amber';
    };
  };
}

/** 06. 暖象牙杂志专题开篇卡（2–3.5 秒轻快衔接，纯杂志排版无卡通头像） */
export interface HostMagazineCardScene extends SceneBase {
  module: 'hostMagazineCard';
  props: {
    /** 专题主标题（可选，未填时回退至 brand.name 或 "本期深度拆解"） */
    name?: string;
    /** 顶部右侧英文/期次眉标，例如 "SPECIAL REPORT · 本期拆解" */
    eyebrow?: string;
    /** 朱砂红定位胶囊，例如 "房产数据科普" */
    rolePill: string;
    /** 副标题说明 */
    subtitle: string;
    surface?: MaterialSurface;
  };
}

/** 07. 多材质编号横幅（暖象牙 + 矿物翡翠 + 烟熏古铜交替，右侧留白呼吸） */
export interface MaterialBannersScene extends SceneBase {
  module: 'materialBanners';
  props: {
    kicker: string;
    title: string;
    accentWord?: string;
    accentTone?: AccentTone;
    items: Array<{
      at: number;
      num: string;
      title: string;
      accentWord?: string;
      sub: string;
      surface: MaterialSurface;
    }>;
  };
}

/** 08. 【旗舰图表 #1】无框 3D 挤出立体正负零轴柱状图（含反转防剧透机制） */
export interface DivergingBar3DScene extends SceneBase {
  module: 'divergingBar3D';
  props: {
    /** 反转前标题（不剧透反转项） */
    titleBeforeTwist: string;
    accentBeforeTwist?: string;
    /** 反转后切换的新标题（可选） */
    titleAfterTwist?: string;
    accentAfterTwist?: string;
    sourceBadge: string;
    /** 反转扫描触发帧（可选，若全为同向柱可省略） */
    twistAt?: number;
    /** 反转后右上角对比双胶囊 */
    contrastBadges?: {
      at: number;
      negLabel: string;
      posLabel: string;
    };
    /** 反转后右下角暖象牙结论卡 */
    takeawayCard?: {
      at: number;
      title: string;
      sub: string;
    };
    bars: Array<{
      at: number;
      title: string;
      sub: string;
      /** 数值（支持正负，例如 -21.6 或 +11.4） */
      value: number;
      unit?: string;
    }>;
    /** 是否为示意数据 */
    illustrative?: boolean;
  };
}

/** 09. 全幅 50/50 写实双屏摄影对决 + 印章与结论胶囊 */
export interface SplitPhotoDuelScene extends SceneBase {
  module: 'splitPhotoDuel';
  props: {
    leftBackdrop: MediaBackdrop;
    rightBackdrop: MediaBackdrop;
    leftHeader: {at: number; title: string; badge: string; surface?: MaterialSurface};
    rightHeader: {at: number; title: string; badge: string; surface?: MaterialSurface};
    leftStamp?: {at: number; text: string; subtext?: string};
    rightPills?: Array<{at: number; label: string; icon?: string; surface?: MaterialSurface}>;
    centerVerdict?: {at: number; label: string};
  };
}

/** 10. 烟熏古铜外壳 + 暖象牙 220° 瑞士精密压力仪表盘 */
export interface SwissPressureGaugeScene extends SceneBase {
  module: 'swissPressureGauge';
  props: {
    kicker: string;
    title: string;
    accentWord?: string;
    bullets: Array<{at: number; label: string; surface: MaterialSurface; icon?: string}>;
    gauge: {
      at: number;
      peakAt: number;
      header: string;
      earlyStatus: string;
      peakStatus: string;
      subtext: string;
      /** 初始指针比例 0-1，默认 0.66 */
      baseRatio?: number;
      /** 峰值指针增量，默认 0.22 */
      peakDelta?: number;
      illustrative?: boolean;
    };
  };
}

/** 11. 暖象牙 + 拉丝黄铜四维罗盘联动拓扑 */
export interface PolicyCompassOrbitScene extends SceneBase {
  module: 'policyCompassOrbit';
  props: {
    kicker: string;
    title: string;
    accentWord?: string;
    hubTopLabel: string;
    hubMainLabel: string;
    connectAt: number;
    nodes: [
      {at: number; num: string; title: string; sub: string; accentHex?: string},
      {at: number; num: string; title: string; sub: string; accentHex?: string},
      {at: number; num: string; title: string; sub: string; accentHex?: string},
      {at: number; num: string; title: string; sub: string; accentHex?: string},
    ];
  };
}

/** 12. 紧致暖象牙曲线瀑布 + 矿物翡翠对比减压双卡 */
export interface RateWaterfallPairScene extends SceneBase {
  module: 'rateWaterfallPair';
  props: {
    kicker: string;
    title: string;
    accentWord?: string;
    topPills?: Array<{at: number; label: string; surface: MaterialSurface; icon?: string}>;
    leftCurve: {
      at: number;
      title: string;
      subtitle: string;
      badge: string;
      midLabel: string;
      endPill: string;
      direction?: 'down' | 'up';
      illustrative?: boolean;
    };
    rightCompare: {
      at: number;
      title: string;
      subtitle: string;
      beforeLabel: string;
      afterLabel: string;
      /** 0-1 相对高度 */
      beforeRatio?: number;
      afterRatio?: number;
    };
  };
}

/** 13. 烟熏古铜建筑感财政/资金流向桑基图（右侧留 38% 展示高清实景建筑） */
export interface FiscalSankeyFlowScene extends SceneBase {
  module: 'fiscalSankeyFlow';
  props: {
    kicker: string;
    title: string;
    accentWord?: string;
    sourceCard: {at: number; eyebrow: string; title: string; sub: string};
    targets: [
      {at: number; title: string; sub: string; surface: MaterialSurface},
      {at: number; title: string; sub: string; surface: MaterialSurface},
    ];
    footerBanner: {at: number; label: string};
  };
}

/** 14. 暖象牙旧共识朱砂划除卡（适合反转/泼冷水/破除误区） */
export interface SlashedConsensusScene extends SceneBase {
  module: 'slashedConsensus';
  props: {
    kicker: string;
    title: string;
    accentWord?: string;
    accentTone?: AccentTone;
    introStamp?: {at: number; outAt: number; text: string; variant?: 'ice' | 'vermilion' | 'gold'};
    cardAt: number;
    cardEyebrow: string;
    slashedText: string;
    slashAt: number;
    verdictPill: {at: number; label: string};
  };
}

/** 15. 全幅无遮挡双城/双轨分屏 + 底角紧致宝石感曲线 HUD（仅 248px 高） */
export interface DualCitySparkHudScene extends SceneBase {
  module: 'dualCitySparkHud';
  props: {
    leftBackdrop: MediaBackdrop;
    rightBackdrop: MediaBackdrop;
    leftTitle: string;
    leftPills: Array<{at: number; label: string; surface: MaterialSurface; icon?: string}>;
    leftHud: {at: number; title: string; trendLabel: string; direction: 'up' | 'down'};
    rightAt: number;
    rightTitle: string;
    rightPills: Array<{at: number; label: string; surface: MaterialSurface; icon?: string}>;
    rightHud: {at: number; title: string; trendLabel: string; direction: 'up' | 'down'};
    centerBadge: {at: number; label: string};
  };
}

/** 16. 实景直叠无框金色着陆轨迹 + 全宽翡翠激光底线横梁（自带 crisp 矢量盾牌） */
export interface FramelessFloorLaserScene extends SceneBase {
  module: 'framelessFloorLaser';
  props: {
    kicker: string;
    title: string;
    accentWord?: string;
    curveAt: number;
    ceilingAt: number;
    ceilingPill: string;
    landingPill: string;
    floorLabel: string;
  };
}

/** 17. 【旗舰图表 #2】《经济学人》风暖象牙纸卡 3D 阶梯递减/递增柱状图 */
export interface EconomistLadder3DScene extends SceneBase {
  module: 'economistLadder3D';
  props: {
    title: string;
    accentWord?: string;
    accentTone?: AccentTone;
    sheetHeader: string;
    bars: Array<{
      at: number;
      label: string;
      sub: string;
      value: number;
      displayValue: string;
      tone: 'jade' | 'amber' | 'vermilion' | 'teal';
      /** 与下一根柱之间的虚线提示胶囊 */
      connectorToNext?: string;
    }>;
    illustrative?: boolean;
  };
}

/** 18. 【旗舰图表 #3】无框拉丝黄铜物理倾斜平衡天平（2–5 块漆金砝码压低左臂） */
export interface BrassBalanceScaleScene extends SceneBase {
  module: 'brassBalanceScale';
  props: {
    kicker: string;
    title: string;
    accentWord?: string;
    topPills?: Array<{at: number; label: string; surface: MaterialSurface}>;
    warningPill?: {at: number; label: string};
    weights: Array<{
      at: number;
      label: string;
      tone?: 'vermilion' | 'amber' | 'bronze';
    }>;
    rightPlaque: {
      title: string;
      sub: string;
    };
  };
}

/** 19. 三材质（象牙 + 古铜 + 翡翠）承重柱托起暖象牙底座横梁 */
export interface ThreeMaterialPillarsScene extends SceneBase {
  module: 'threeMaterialPillars';
  props: {
    kicker: string;
    title: string;
    accentWord?: string;
    topRightPills?: Array<{at: number; label: string; surface: MaterialSurface; icon?: string}>;
    beamAt: number;
    beamTitle: string;
    pillars: [
      {at: number; num: string; title: string; sub: string; surface?: MaterialSurface},
      {at: number; num: string; title: string; sub: string; surface?: MaterialSurface},
      {at: number; num: string; title: string; sub: string; surface?: MaterialSurface},
    ];
  };
}

/** 20. 暖象牙杂志落版片尾（双栏编辑排版：左栏预告与点击互动 + 右栏烟熏古铜杂志金句卡） */
export interface IvoryMagazineOutroScene extends SceneBase {
  module: 'ivoryMagazineOutro';
  props: {
    kicker: string;
    title: string;
    accentWord?: string;
    previewCard: {
      at: number;
      title: string;
      badge: string;
      items: Array<{label: string; surface: MaterialSurface}>;
    };
    ctaButton: {
      at: number;
      clickAt: number;
      beforeLabel: string;
      afterLabel: string;
      secondaryPill?: string;
    };
    /** 底部收尾金句条（可选，未填时自动沿用 brand.tagline） */
    closingNote?: string;
    /** 右栏烟熏古铜杂志核心结论卡 */
    summaryCard?: {
      eyebrow: string;
      quote: string;
      sub: string;
      points?: string[];
      footerLabel?: string;
    };
    /** 兼容旧字段别名，等价于 summaryCard */
    fallbackRightCard?: {
      eyebrow: string;
      quote: string;
      sub: string;
      points?: string[];
      footerLabel?: string;
    };
  };
}

export type EpisodeScene =
  | OpeningHookScene
  | NewsprintCommuniqueScene
  | ArchiveDiffScene
  | KineticStatementScene
  | PrismForkRibbonsScene
  | HostMagazineCardScene
  | MaterialBannersScene
  | DivergingBar3DScene
  | SplitPhotoDuelScene
  | SwissPressureGaugeScene
  | PolicyCompassOrbitScene
  | RateWaterfallPairScene
  | FiscalSankeyFlowScene
  | SlashedConsensusScene
  | DualCitySparkHudScene
  | FramelessFloorLaserScene
  | EconomistLadder3DScene
  | BrassBalanceScaleScene
  | ThreeMaterialPillarsScene
  | IvoryMagazineOutroScene;

export interface EpisodeBlueprint {
  schemaVersion: '6.5.0';
  episodeId: string;
  title: string;
  fps: number;
  totalFrames: number;
  /** 是否为版式参考（正式成片必须设为 false） */
  isDemo?: boolean;
  brand: BrandProfile;
  audio: {
    /** 0ms 对齐真人人声 WAV，相对 public/ */
    voiceoverSrc?: string;
    /** build-audio.mjs 生成的配乐+抓耳音效混音底床，相对 public/ */
    musicSfxBedSrc?: string;
    bgmStages: BgmStage[];
    sfxEvents: SfxEvent[];
  };
  chapters: ChapterNavItem[];
  scenes: EpisodeScene[];
  captions: CaptionEntry[];
  /** 每帧 0-1 人声响度包络（由 prepare.mjs 自动计算写入，驱动字幕音浪图标） */
  voiceLevels?: number[];
}
