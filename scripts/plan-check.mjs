#!/usr/bin/env node
/**
 * 小滕风格模板 6.5 · 12 项秒级自动化分镜质检 (npm run plan:check)
 * -----------------------------------------------------------------
 * 渲染前自动拦截节奏拖沓、单调灰蓝框、字幕标点/缺重点词、素材重复、时长不足、违禁词与音效越界问题。
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const args = new Set(process.argv.slice(2));
const forRender = args.has('--render');

const VALID_SURFACES = new Set(['ivory', 'bronze', 'jade', 'obsidian', 'vermilion']);
const VALID_SFX = new Set([
  'impact_slam', 'bass_drop', 'drum_stamp', 'water_splash', 'paper_flip', 'coin_sparkle',
  'magic_sweep', 'gear_lock', 'type_tick', 'mouse_click', 'fast_swoosh', 'whoosh_air',
  'glass_tick', 'shutter_snap', 'chime_ok', 'alert_buzz', 'pop_bubble',
]);
const VALID_MODULES = new Set([
  'openingHook', 'newsprintCommunique', 'archiveDiff', 'kineticStatement', 'prismForkRibbons',
  'hostMagazineCard', 'materialBanners', 'divergingBar3D', 'splitPhotoDuel', 'swissPressureGauge',
  'policyCompassOrbit', 'rateWaterfallPair', 'fiscalSankeyFlow', 'slashedConsensus',
  'dualCitySparkHud', 'framelessFloorLaser', 'economistLadder3D', 'brassBalanceScale',
  'threeMaterialPillars', 'ivoryMagazineOutro',
]);
const BANNED_RE = /(必涨|稳赚|保本|绝对赚钱|零风险|抄底神器|100%涨|加微信|私信领|免费领取资料|国家级最佳|第一品牌)/;

const errors = [];
const warnings = [];
const fail = (code, msg) => errors.push(`[${code}] ${msg}`);
const warn = (code, msg) => warnings.push(`[${code}] ${msg}`);

const episodePath = path.join(rootDir, 'src/episode.json');
if (!fs.existsSync(episodePath)) {
  console.error('✗ 缺少 src/episode.json');
  process.exit(1);
}
const ep = JSON.parse(fs.readFileSync(episodePath, 'utf8'));
const fps = ep.fps || 30;
const total = ep.totalFrames;

// 1. Basic Schema & Demo Guard
if (ep.schemaVersion !== '6.5.0') fail('01-SCHEMA', `schemaVersion 须为 "6.5.0"，当前：${ep.schemaVersion}`);
if (fps !== 30) fail('01-FPS', `固定 30fps，当前：${fps}`);
if (!Number.isInteger(total) || total < 90) fail('01-TOTAL', `totalFrames 不合法：${total}`);
if (forRender && ep.isDemo) {
  fail('01-DEMO', '当前仅有版式参考，请先使用当期口播、字幕和分镜完成正式配置。');
}

// 2. Subtitle 3.0 Alignment Clock Lock
const subDir = path.join(rootDir, 'subtitles');
if (fs.existsSync(subDir)) {
  const alignFile = fs.readdirSync(subDir).find((f) => f.endsWith('视频对齐信息.json'));
  if (alignFile && !ep.isDemo) {
    const align = JSON.parse(fs.readFileSync(path.join(subDir, alignFile), 'utf8'));
    if (align.composition?.durationInFrames && align.composition.durationInFrames !== total) {
      fail('02-CLOCK', `episode.totalFrames (${total}) 与字幕 3.0 对齐信息 (${align.composition.durationInFrames}) 不一致，严禁裁切原声时长！`);
    }
  }
}

// 3. Scene Continuity & Module Validity
const scenes = ep.scenes ?? [];
if (!scenes.length) fail('03-SCENES', 'scenes 不能为空。');
let cursor = 0;
for (let i = 0; i < scenes.length; i++) {
  const s = scenes[i];
  if (!VALID_MODULES.has(s.module)) fail('03-MODULE', `场景 ${s.id} 使用了未注册模块：${s.module}`);
  if (!VALID_SURFACES.has(s.primarySurface)) fail('03-SURFACE', `场景 ${s.id} primarySurface 非法：${s.primarySurface}`);
  if (s.startFrame !== cursor) fail('03-GAP', `场景 ${s.id} startFrame=${s.startFrame} 与上一幕 endFrame=${cursor} 未无缝衔接。`);
  if (s.endFrame <= s.startFrame) fail('03-LEN', `场景 ${s.id} 时长必须 > 0。`);
  if (s.module === 'openingHook') {
    const p = s.props ?? {};
    const hasTitleBeats = Array.isArray(p.titleBeats) && p.titleBeats.length > 0;
    const hasLegacyBeats = Array.isArray(p.beats) && p.beats.length > 0;
    const hasHero = Boolean(p.heroSlam && p.heroSlam.title);
    if (!hasTitleBeats && !hasLegacyBeats && !hasHero) {
      fail('03-OPENING', `片头场景 ${s.id} 必须配置 titleBeats（推荐 2–4 拍电影级大标题）或 heroSlam。`);
    }
    if (!hasTitleBeats && (hasLegacyBeats || p.pulsePill)) {
      warn('03-OPENING-LEGACY', `片头场景 ${s.id} 使用了旧版 beats/pulsePill 字段，建议改用新版 titleBeats 电影级片头大标题结构（渲染器会自动升级为无药丸大标题）。`);
    }
    if (p.heroSlam?.subPill && !p.heroSlam?.subTag) {
      warn('03-OPENING-SUBTAG', `片头场景 ${s.id} 的 heroSlam.subPill 建议改用 subTag 字段（4px 建筑竖棱铭牌，无椭圆药丸）。`);
    }
  }
  cursor = s.endFrame;
}
if (scenes.length && cursor !== total) fail('03-END', `末幕 endFrame=${cursor} 必须等于 totalFrames=${total}。`);

// 4. First-60s Rapid Pacing Rule (Anti "visuals waiting for dialogue")
const first60End = Math.min(total, 60 * fps);
const beatFrames = new Set([0]);
for (const s of scenes) {
  if (s.startFrame < first60End) beatFrames.add(s.startFrame);
  // Collect internal cue frames ("at", "scanAt", "forkAt", "twistAt", "slashAt", "beamAt", "peakAt", "curveAt", "ceilingAt")
  const walk = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) { obj.forEach(walk); return; }
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'number' && (k === 'at' || k.endsWith('At')) && v >= 0 && v < first60End) {
        beatFrames.add(v);
      } else if (typeof v === 'object') {
        walk(v);
      }
    }
  };
  walk(s.props);
}
const sortedBeats = [...beatFrames].sort((a, b) => a - b);
let maxEarlyGap = 0;
let worstGapPair = [0, 0];
for (let i = 1; i < sortedBeats.length; i++) {
  const gap = sortedBeats[i] - sortedBeats[i - 1];
  if (gap > maxEarlyGap) {
    maxEarlyGap = gap;
    worstGapPair = [sortedBeats[i - 1], sortedBeats[i]];
  }
}
if (maxEarlyGap > 165) {
  fail('04-PACE', `前 60 秒存在长达 ${(maxEarlyGap / fps).toFixed(1)}s 的静态空档（帧 ${worstGapPair[0]}→${worstGapPair[1]}），违反“前1分钟每2–4秒微节拍”红线（上限 5.5s）！请拆细模块或加密触发点。`);
} else if (maxEarlyGap > 135) {
  warn('04-PACE', `前 60 秒最大视觉间隔为 ${(maxEarlyGap / fps).toFixed(1)}s（帧 ${worstGapPair[0]}→${worstGapPair[1]}），建议控制在 4.5s 以内更抓人。`);
}

// 5. Five-Material Aesthetic Diversity Check (Forbid monotonous single-color boxes!)
if (scenes.length >= 4) {
  const uniqueSurfaces = new Set(scenes.map((s) => s.primarySurface));
  if (uniqueSurfaces.size < 3) {
    fail('05-MATERIAL', `全片仅使用了 ${uniqueSurfaces.size} 种主材质（${[...uniqueSurfaces].join(',')}），至少需交替使用 3 种以上五材质（ivory/bronze/jade/obsidian/vermilion），杜绝单调千篇一律！`);
  }
  let streak = 1;
  for (let i = 1; i < scenes.length; i++) {
    if (scenes[i].primarySurface === scenes[i - 1].primarySurface) {
      streak++;
      if (streak >= 3 && scenes[i].primarySurface !== 'ivory') {
        fail('05-STREAK', `连续 3 幕使用同一种深色材质 (${scenes[i].primarySurface})，请在幕间交替暖象牙/古铜/翡翠/朱砂拉开质感对比。`);
      }
    } else {
      streak = 1;
    }
  }
}

// 6. Subtitle Hygiene Check (Zero punctuation, single line, 1-2 valid hl keywords)
const captions = ep.captions ?? [];
const forbiddenPunct = /[，。！？、；：“”‘’（）()《》【】\[\],!?;:]/;
for (const c of captions) {
  if (c.endFrame <= c.startFrame || c.startFrame < 0 || c.endFrame > total) {
    fail('06-SUB-TIME', `字幕 #${c.id} 时间范围 [${c.startFrame}, ${c.endFrame}] 越界。`);
  }
  if (forbiddenPunct.test(c.text)) {
    fail('06-SUB-PUNCT', `字幕 #${c.id} 包含禁止标点：“${c.text}”（请改为空格断句，仅保留小数点/百分号/负号）。`);
  }
  const plainLen = c.text.replace(/\s+/g, '').length;
  if (plainLen > 26) {
    warn('06-SUB-LEN', `字幕 #${c.id} 长度为 ${plainLen} 字，建议 ≤24 字避免移动端偏挤：“${c.text}”`);
  }
  if (!Array.isArray(c.hl) || c.hl.length < 1 || c.hl.length > 2) {
    fail('06-SUB-HL', `字幕 #${c.id} 必须标注 1–2 个重点词 hl：“${c.text}”`);
  } else {
    for (const w of c.hl) {
      if (!c.text.includes(w)) fail('06-SUB-HL-MATCH', `字幕 #${c.id} 重点词 “${w}” 未出现在正文 “${c.text}” 中。`);
    }
  }
}

// 7. Media Readiness, Zero-Repeat & Forward-Only Duration Check
const usedMedia = new Map();
function checkMedia(bd, scene) {
  if (!bd || !bd.src || bd.src.startsWith('ambient:')) {
    if (!ep.isDemo && (!bd || bd.src.startsWith('ambient:'))) {
      warn('07-AMBIENT', `正式成片场景 ${scene.id} 使用了占位渐变背景 (${bd?.src ?? 'none'})，建议替换为高清实景视频或定制摄影图。`);
    }
    return;
  }
  const full = path.join(rootDir, 'public', bd.src);
  if (!fs.existsSync(full)) {
    fail('07-MISSING', `场景 ${scene.id} 引用素材不存在：public/${bd.src}`);
    return;
  }
  if (usedMedia.has(bd.src)) {
    fail('07-REPEAT', `素材 public/${bd.src} 在 ${usedMedia.get(bd.src)} 与 ${scene.id} 重复使用！模板 6.5 要求全片实景素材零重复。`);
  } else {
    usedMedia.set(bd.src, scene.id);
  }
  if (bd.kind === 'video') {
    try {
      const dur = Number(
        execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', full], {encoding: 'utf8'}).trim()
      );
      const neededSec = (scene.endFrame - scene.startFrame + 12) / fps + (bd.startFromVideoFrame ?? 0) / fps;
      if (dur + 0.3 < neededSec) {
        fail('07-VID-SHORT', `场景 ${scene.id} 视频 public/${bd.src} 仅 ${dur.toFixed(1)}s，小于所需 ${neededSec.toFixed(1)}s（禁止倒放循环，请换更长正放素材或拆分镜头）。`);
      }
    } catch {
      warn('07-PROBE', `无法用 ffprobe 检查视频时长：public/${bd.src}`);
    }
  }
}
for (const s of scenes) {
  if (s.backdrop) checkMedia(s.backdrop, s);
  if (s.props?.leftBackdrop) checkMedia(s.props.leftBackdrop, s);
  if (s.props?.rightBackdrop) checkMedia(s.props.rightBackdrop, s);
}

// 8. SFX Catalog & Density Check
const sfxEvents = ep.audio?.sfxEvents ?? [];
if (!sfxEvents.length) warn('08-SFX-EMPTY', '尚未配置任何抓耳音效 sfxEvents。');
const sortedSfx = [...sfxEvents].sort((a, b) => a.frame - b.frame);
for (let i = 0; i < sortedSfx.length; i++) {
  const ev = sortedSfx[i];
  if (!VALID_SFX.has(ev.cat)) fail('08-SFX-CAT', `未知音效类别：${ev.cat}`);
  if (ev.frame < 0 || ev.frame >= total) fail('08-SFX-RANGE', `音效帧 ${ev.frame} (${ev.cat}) 超出总时长 ${total}。`);
  let inWin = 1;
  for (let j = i + 1; j < sortedSfx.length && sortedSfx[j].frame - ev.frame < fps; j++) inWin++;
  if (inWin > 4) warn('08-SFX-DENSE', `帧 ${ev.frame} 附近 1 秒内叠加了 ${inWin} 条音效，建议 ≤3 条避免杂乱。`);
}

// 9. BGM Coverage Check
const bgm = ep.audio?.bgmStages ?? [];
if (!bgm.length) warn('09-BGM-EMPTY', '未配置录音室配乐分段 bgmStages。');

// 10. Compliance Check on Visible Copy
const jsonStr = JSON.stringify({title: ep.title, scenes: ep.scenes, captions: ep.captions});
const bannedHit = jsonStr.match(BANNED_RE);
if (bannedHit) {
  fail('10-COMPLIANCE', `检测到疑似高危违禁词 “${bannedHit[0]}”，请按合规规范改写为客观可核验事实。`);
}

// 11. Fonts Ready Check
for (const f of ['HealthReg.ttf', 'HealthBold.ttf', 'PHBlack.woff2', 'JCSong.ttf']) {
  if (!fs.existsSync(path.join(rootDir, 'public/fonts', f))) {
    fail('11-FONT', `缺少字体 public/fonts/${f}，请先运行 npm run setup。`);
  }
}

// 12. Render Audio Ready Check
if (forRender) {
  if (!captions.length) fail('06-SUB', '缺少当期字幕。');
  if (!ep.audio?.voiceoverSrc) {
    fail('12-VO', '请配置当期原声 audio.voiceoverSrc。');
  } else if (!fs.existsSync(path.join(rootDir, 'public', ep.audio.voiceoverSrc))) {
    fail('12-VO', `缺少原声文件 public/${ep.audio.voiceoverSrc}`);
  }
  if (ep.audio?.musicSfxBedSrc && !fs.existsSync(path.join(rootDir, 'public', ep.audio.musicSfxBedSrc))) {
    fail('12-BED', `缺少混音底床 public/${ep.audio.musicSfxBedSrc}，请先运行 npm run build:audio。`);
  }
}

console.log(`=== 小滕风格模板 6.5 分镜质检报告 (${ep.episodeId}) ===`);
console.log(`场景数：${scenes.length} ｜ 总帧数：${total} (${(total / fps).toFixed(2)}s) ｜ 字幕：${captions.length} 句 ｜ 音效：${sfxEvents.length} 处`);
if (warnings.length) {
  console.log('\n提示 (Warnings):');
  warnings.forEach((w) => console.log(`  ⚠ ${w}`));
}
if (errors.length) {
  console.log('\n未通过 (Errors):');
  errors.forEach((e) => console.error(`  ✗ ${e}`));
  process.exit(1);
}
console.log('\n✓ 全部 12 项自动化质检通过！');
