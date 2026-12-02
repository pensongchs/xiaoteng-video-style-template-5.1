// 自动排版检查（终版）。用法:
//   node --no-warnings scripts/check-layout.mjs          静态检查
//   node --no-warnings scripts/check-layout.mjs --dom    + 逐镜渲染定格帧做 DOM 检查，并输出 out/stills/*.png（npm run stills 会再拼联系表）
// 静态：越界 / 栏线 / 独立组间距 ≥48（页眉行 8、连接件 24）/ 素材不复用 / 文案无城市名 / 字号令牌与字面量下限
// DOM ：实际字号 ≥26（正文 ≥34）/ 文字宽 ≤ 容器 75% / 多行行高 ≥1.3 / 容器不溢出 / 文字不出版式区
import {readFileSync, mkdirSync, rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {SAFE, GRID, ROWS, MG_GAP} from '../src/style/grid.ts';
import {layoutRects, titleRect, usesTitle} from '../src/style/layouts.ts';
import {TYPE, MIN_FONT} from '../src/style/tokens.ts';
import {SHOTS} from '../src/demo/shots.ts';
import {buildTimeline, F, TAIL} from '../src/sync/timeline.ts';
import {SUB, SUB_TEXT_MAX_PX, subTextPx} from '../src/style/subtitle-tokens.ts';
import {openingConfig} from '../src/opening/openingConfig.ts';
import {durationMsOf} from '../src/opening/openingBeats.ts';
import {ensureEpisode} from './episode.mjs';
import {existsSync} from 'node:fs';
import {foregroundRanges} from './lib/production-checks.mjs';
import {measuredLuma} from '../src/style/measured-luma.ts';
import {textTreatment} from '../src/style/readability.ts';
import runtime from './runtime.cjs';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
await import('./check-style.mjs');
const errs = process.argv.includes('--quick') ? [] : [...(await import('./check-constraints.mjs')).constraintErrors];
const colLinesL = new Set(), colLinesR = new Set();
for (let c = 0; c < GRID.cols; c++) { colLinesL.add(SAFE.left + c * GRID.step); colLinesR.add(SAFE.left + c * GRID.step + GRID.colW); }
const KICKER = {x: SAFE.left, y: ROWS.kickerY, w: 1240, h: ROWS.kickerH};
const EXAMPLE = {x: 1400, y: ROWS.kickerY, w: SAFE.right - 1400, h: ROWS.kickerH};
// 1) 版式矩形
for (const s of SHOTS) {
  const n = s.data.steps?.length ?? s.data.rows?.length ?? s.data.cards?.length;
  const R = {...layoutRects(s.layout, n, {character: !!s.data.character, windows: !!s.data.windows?.length})};
  if (usesTitle(s.layout)) R._title = titleRect();
  for (const [k, r] of Object.entries(R)) {
    if (k === "character") continue; // 片尾人物是贴底的装饰图片，不是文字或卡片区域。
    if (r.x < SAFE.left || r.x + r.w > SAFE.right || r.y < 0 || r.y + r.h > SAFE.subtitleTop) errs.push(`${s.id}.${k} 越界 ${JSON.stringify(r)}`);
    if (!colLinesL.has(r.x)) errs.push(`${s.id}.${k} 左边 ${r.x} 不在栏线上`);
    if (!colLinesR.has(r.x + r.w)) errs.push(`${s.id}.${k} 右边 ${r.x + r.w} 不在栏线上`);
  }
  const all = Object.entries({...R, _kicker: KICKER, _example: EXAMPLE});
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const [ka, a] = all[i], [kb, b] = all[j];
    const gx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w)), gy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h));
    const hdr = (k) => k.startsWith('_');
    const need = hdr(ka) && hdr(kb) ? 8 : (ka.startsWith('conn') || kb.startsWith('conn')) ? GRID.gutter : MG_GAP;
    if (Math.max(gx, gy) < need) errs.push(`${s.id}: ${ka} 与 ${kb} 间距 ${Math.max(gx, gy)}px < ${need}`);
  }
}
// 2) 素材不复用
const seen = new Map(); const walk = (o, id) => { if (!o || typeof o !== 'object') return;
  for (const [k, v] of Object.entries(o)) { if ((k === 'src' || k === 'character') && typeof v === 'string') { const key=o.video?`${v}@${o.trim??0}`:v; if (seen.has(key)) errs.push(`素材复用 ${key}: ${seen.get(key)} 与 ${id}`); else seen.set(key, id); } else walk(v, id); } };
const installSample=JSON.parse(readFileSync('src/demo/episode.json','utf8')).previewOnly===true;
if (!installSample) for (const {visuals = [], ...s} of SHOTS) {
  walk(s, s.id);
  const used = new Set([s.bg.src + '@' + (s.bg.trim ?? 0)]);
  for (const {mode, media} of visuals) {
    const key = media.src + '@' + (media.trim ?? 0);
    if (mode === 'layout' && used.has(key)) continue;
    walk(media, s.id);
    used.add(key);
  }
}
// 2a) 背景亮度：文件在本地时必须有 ffmpeg 实测的 luma，渲染走同一份
for (const s of SHOTS) for (const bg of [s.bg, ...(s.visuals ?? []).map(({media}) => media)]) {
  const src = bg?.src;
  if (!src || !existsSync('public/' + src)) continue;
  const row = measuredLuma(src);
  if (!row) errs.push(`${s.id}: 背景 ${src} 还没有实测亮度，先 npm run luma`);
  else if (textTreatment(row.luma, row.p90) == null) errs.push(`${s.id}: 亮度处理无效`);
}
// 2b) 背景不糊（blur 必须为 0）
for (const s of SHOTS) {
  const b = s.bg?.blur ?? 0;
  if (b > 0) errs.push(`${s.id}: 背景不糊，${s.bg.video ? '视频' : '静图'} blur=${b} 应改为 0（靠压暗和前景底衬，不要糊整幅背景）`);
}
// 3) 城市中性：除 city 字段外，所有屏幕文字不得出现城市名
const CITIES = '长沙|北京|上海|广州|深圳|杭州|成都|重庆|武汉|南京|西安|天津|苏州|郑州|合肥|青岛|宁波|厦门|福州|济南|昆明|南昌|贵阳|南宁|长春|沈阳|大连|哈尔滨|石家庄|太原|兰州|海口|佛山|东莞|无锡|株洲|湘潭';
const cityRe = new RegExp(CITIES);
const textWalk = (o, id, path = '') => { if (!o || typeof o !== 'object') return;
  for (const [k, v] of Object.entries(o)) { if (['city','src','character','anchors','at','subject','prompt','kw'].includes(k)) continue;
    if (typeof v === 'string' && cityRe.test(v)) errs.push(`${id}.${path}${k} 含城市名「${v}」→ 改用 city 字段`); else textWalk(v, id, `${path}${k}.`); } };
for (const s of SHOTS) textWalk(s, s.id);
// 4) 字号下限（令牌 + 源码字面量）
for (const [k, v] of Object.entries(TYPE)) if (v < MIN_FONT.any) errs.push(`TYPE.${k}=${v} < ${MIN_FONT.any}`);
if (TYPE.body < MIN_FONT.body) errs.push(`TYPE.body=${TYPE.body} < ${MIN_FONT.body}`);
for (const f of ['src/style/components.tsx', 'src/style/archetypes.tsx']) {
  readFileSync(f, 'utf8').split('\n').forEach((line, i) => { for (const m of line.matchAll(/fontSize:\s*(\d+)/g)) if (+m[1] < MIN_FONT.any) errs.push(`${f}:${i + 1} fontSize ${m[1]} < ${MIN_FONT.any}`); });
}
// 6) 音画同步：音频存在 / 总帧 = 音频帧 + 片尾 / 每镜起点递增且 ≥1.2s / 每句字幕都落在某一镜 / 锚点可解析
if(!installSample && !process.argv.includes('--planned')){if(!existsSync('episode-plan.json'))throw Error('缺本期episode-plan.json');await import('./check-episode.mjs');}
const EP = ensureEpisode(); const TL = buildTimeline(SHOTS, EP);
TL.errors.forEach((e) => errs.push(e));
if (!existsSync('public/' + EP.audio)) errs.push(`音频不存在：public/${EP.audio}（先 npm run episode）`);
{ const sum = TL.items.reduce((a, it) => a + it.d, 0); const want = F(EP.audioMs) + TAIL;
  if (sum !== want || TL.total !== want) errs.push(`总帧数 ${sum} ≠ 音频 ${F(EP.audioMs)} 帧 + 片尾 ${TAIL}`);
  TL.items.forEach((it, i) => { if (i && it.from <= TL.items[i - 1].from) errs.push(`${it.s.id}: 起点没有晚于上一镜`);
    if (it.d < 36) errs.push(`${it.s.id}: 只有 ${it.d} 帧（<1.2s），合并到相邻镜头`);
    if (i && i < TL.items.length && it.from !== TL.items[i - 1].from + TL.items[i - 1].d) errs.push(`${it.s.id}: 与上一镜之间有空隙`);
    if (it.cueRange[0] < 0) errs.push(`${it.s.id}: 本镜内没有任何一句口播`);
    for (const [k, v] of Object.entries(it.anchors)) if (v >= it.d) errs.push(`${it.s.id}: 锚点 ${k} 在第 ${v} 帧，超出本镜 ${it.d} 帧`); });
  const lastEnd = TL.items.at(-1).from + TL.items.at(-1).d;
  for (const c of EP.cues) { const fr = F(c.startMs); if (fr >= lastEnd) errs.push(`字幕 #${c.i}「${c.text}」超出成片`); }
  if (EP.cues.length && F(EP.cues.at(-1).endMs) > TL.total) errs.push('最后一句字幕在成片结束后才结束'); }
// 7) 字幕规格：36px / 单行 / 对齐 MG 内容区中心 / 底部字幕区
if (SUB.size !== 36) errs.push(`字幕字号 ${SUB.size}px，要求 36px`);
if (SUB.centerX !== (SAFE.left + SAFE.right) / 2) errs.push(`字幕 centerX ${SUB.centerX} 没有对齐 MG 内容区中心`);
const visibleSubs = openingConfig.enabled ? EP.subs.filter((c) => c.startMs >= openingConfig.vo.endMs) : EP.subs;
for (const c of visibleSubs) { if (c.lines.length > 1) errs.push(`字幕「${c.lines.flat().map((t) => t.t).join('')}」是 ${c.lines.length} 行，5.1.5 起字幕强制单行`);
  for (const l of c.lines) { const t = l.map((x) => x.t).join(''); if (subTextPx(t) > SUB_TEXT_MAX_PX) errs.push(`字幕行「${t}」超过 ${SUB_TEXT_MAX_PX}px`); } }
// 8) 素材慢放：素材比镜头短时自动慢放，最慢 0.75×，再短就报错（换更长的素材或调 trim）
TL.items.forEach((it, i) => { const need = (it.d + (i < TL.items.length - 1 ? 14 : 0)) / 30;
  const chk = (m) => { if (!m?.video) return; const ms = EP.clips[m.src]; if (!ms) return; const r = (ms / 1000 - (m.trim ?? 0) - 0.1) / need;
    if (r < 0.75) errs.push(`${it.s.id}: 视频 ${m.src} 只有 ${(ms / 1000).toFixed(1)}s，本镜要 ${need.toFixed(1)}s（需慢放到 ${r.toFixed(2)}× < 0.75）`); };
  chk(it.s.bg); const w = (o) => { if (o && typeof o === 'object') { if (o.src && o.video) chk(o); Object.values(o).forEach(w); } }; w(it.s.data); });
console.log(`静态检查 ${SHOTS.length} 镜，素材 ${seen.size} 个；本期「${EP.name}」音频 ${(EP.audioMs / 1000).toFixed(2)}s → ${TL.total} 帧，${EP.cues.length} 句字幕`);
// 5) DOM 检查
if (process.argv.includes('--dom')) {
  const config = existsSync('.runtime/browser.json') ? JSON.parse(readFileSync('.runtime/browser.json', 'utf8')) : {};
  const B = process.env.REMOTION_BROWSER_EXECUTABLE || process.env.REMOTION_BROWSER || config.path || null;
  mkdirSync('out/stills', {recursive: true});
  const {bundle} = await import('@remotion/bundler');
  const {selectComposition, renderStill} = await import('@remotion/renderer');
  const serveUrl = await bundle({entryPoint: 'src/index.ts'});
  const palette = process.argv.find((arg) => arg.startsWith('--palette='))?.slice(10);
  const inputProps = palette ? {check: true, palette} : {check: true};
  const chromiumOptions = {gl:runtime.glBackend()};
  const composition = await selectComposition({serveUrl, id: 'Style51-Demo', inputProps, browserExecutable: B, chromiumOptions});
  const openingEnd = openingConfig.enabled ? F(durationMsOf(openingConfig)) : 0;
  for (const [index, item] of TL.items.entries()) {
    const {s, from, d} = item;
    if (from + d <= openingEnd) continue;
    const ranges = foregroundRanges(item).map((range) => ({...range, from: Math.max(range.from, openingEnd)})).filter((range) => range.from < range.end);
    const numbers = new Set([ranges.at(-1)?.end - 1, from + d - 1]);
    const first = ranges[0];
    if (first && first.end - first.from >= 36) numbers.add(first.from + 27);
    for (const anchor of new Set(Object.values(item.anchors))) {
      const frame = from + anchor + 20;
      if (ranges.some((range) => frame >= range.from && frame < range.end) &&
        ![...numbers].some((other) => Math.abs(other - frame) < 10)) numbers.add(frame);
    }
    for (const fr of [...numbers].filter(Number.isFinite).sort((a, b) => a - b)) {
      let got;
      const visible = ranges.some((range) => fr >= range.from && fr < range.end);
      const prefix = `CHECK|${s.id}|`;
      await renderStill({serveUrl, composition, inputProps: visible ? {...inputProps, checkShot: s.id} : inputProps, frame: fr,
        output: `out/stills/${String(index + 1).padStart(2, '0')}-${fr}.png`, browserExecutable: B, chromiumOptions,
        onBrowserLog: (l) => { if (l.text.startsWith(prefix)) got = JSON.parse(l.text.slice(prefix.length)); }});
      if (!visible) continue;
      if (!Array.isArray(got)) { errs.push(`${s.id}@${fr}: 未拿到本期画面检查结果`); continue; }
      got.forEach((e) => errs.push(`${s.id}@${fr}: ${e}`));
      console.log(`  ${s.id}@${fr} DOM ${got.length ? '✗ ' + got.length : '✓'}`);
    }
  }
  // 字幕 DOM：抽查口播句中点，核对位置、字号、单行和溢出。
  const subs = visibleSubs;
  if (openingConfig.enabled) {
    const frame = F(durationMsOf(openingConfig)) - 1;
    let got = null;
    await renderStill({serveUrl, composition, inputProps, frame, output: 'out/stills/opening-end.png', browserExecutable: B, chromiumOptions,
      onBrowserLog: (l) => { if (l.text.startsWith(`SUBCHECK|${frame}|`)) got = l.text.split('|').at(-1); }});
    if (got !== 'null') errs.push('片头末帧应隐藏字幕');
    const openingMillis = Object.values(openingConfig.timingMs);
    for (const beat of new Set([0, ...openingMillis.map((ms) => F(ms) + 8)])) {
      if (beat >= frame) continue;
      await renderStill({serveUrl, composition, inputProps, frame:beat, output:`out/stills/opening-${beat}.png`, browserExecutable:B, chromiumOptions});
    }
  }
  const picks = subs.length ? [...new Set(Array.from({length: 8}, (_, k) => Math.round((k * (subs.length - 1)) / 7)))] : [];
  for (const k of picks) { const c = subs[k]; const fr = F((c.startMs + c.endMs) / 2); let got = null;
    await renderStill({serveUrl, composition, inputProps, frame: fr, output: `out/stills/sub_${String(k + 1).padStart(2, '0')}.png`, browserExecutable: B, chromiumOptions,
      onBrowserLog: (l) => { const m = l.text.match(new RegExp(`SUBCHECK\\|${fr}\\|(.*)`)); if (m) got = m[1] === 'null' ? 'null' : JSON.parse(m[1]); }});
    const tag = `字幕 #${k + 1}@${fr}`;
    if (!got || got === 'null') { errs.push(`${tag}: 应显示但没渲染出来`); continue; }
    if (got.x < SAFE.left || got.x + got.w > SAFE.right) errs.push(`${tag}: 横向超出内容区 ${Math.round(got.x)}–${Math.round(got.x + got.w)}`);
    const cx = got.x + got.w / 2;
    if (Math.abs(cx - SUB.centerX) > 2) errs.push(`${tag}: 字幕中心 ${cx.toFixed(1)} 未对齐 MG 内容区中心 ${SUB.centerX}`);
    if (Array.isArray(got.ink)) got.ink.forEach((c, i) => { if (Math.abs(c - SUB.centerX) > 4) errs.push(`${tag}: 第 ${i + 1} 行文字中心 ${c} 未对齐 MG 内容区中心 ${SUB.centerX}`); });
    if (got.y < SAFE.subtitleTop || got.y + got.h > 1080) errs.push(`${tag}: 纵向超出字幕区 ${Math.round(got.y)}–${Math.round(got.y + got.h)}`);
    if (got.fs !== SUB.size || got.lines !== SUB.lines) errs.push(`${tag}: 字号 ${got.fs} / 行数 ${got.lines}`);
    if (got.over) errs.push(`${tag}: 行内溢出`);
    console.log(`  字幕 #${k + 1} ✓ 中心 ${Math.round(cx)}，y ${Math.round(got.y)}–${Math.round(got.y + got.h)}，宽 ${Math.round(got.w)}`); }
}
if (errs.length) { console.log('✗ 发现问题:\n' + errs.join('\n')); process.exit(1); }
console.log(installSample?'✓ 安装样例静态结构通过（静音，不代表真实口播同步验收）':'✓ 当前镜头静态结构、字幕、素材与时间轴检查通过；交付前仍需视觉和原声核验');
