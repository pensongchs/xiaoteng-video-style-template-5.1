import {isImageLed, NEW_LAYOUTS} from '../../src/style/layouts.ts';
import {F, ANCHOR_LEAD} from '../../src/sync/timeline.ts';
import {normalizeSeqAnchors} from '../../src/style/sequence.ts';
import {LINK_MODE, requiredSeqKeys} from '../../src/style/sequence-spec.ts';
import {sceneOf} from '../../src/style/scenes.ts';
import {publicFile} from './media-files.mjs';

export const assetFaults = (shots, opening) => {
  const errors = [];
  const paths = new Set();
  const walk = (obj, label) => {
    if (!obj || typeof obj !== 'object') return;
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'string' && (['src','sfxSrc'].includes(key) || value.startsWith('media/'))) {
        if (paths.has(value)) continue;
        paths.add(value);
        if (!publicFile(value)) errors.push(`${label} 素材不存在或路径无效：${value}`);
      } else if (obj[key] && typeof obj[key] === 'object') walk(value, label);
    }
  };
  for (const shot of shots) {
    walk(shot.bg, shot.id);
    walk(shot.visuals, shot.id);
    walk(shot.data, shot.id);
  }
  if (opening.enabled) walk(opening, '片头');
  return errors;
};

export const foregroundRanges = (item) => {
  const segments = [{frame: 0, mode: 'layout'}, ...item.visuals];
  return segments.map((cut, i) => ({from: item.from + cut.frame,
    end: item.from + (segments[i+1]?.frame ?? item.d), mode:cut.mode}))
    .filter((range) => range.mode === 'layout' && range.from < range.end);
};

const actionFrames = (item) => {
  const {s, anchors} = item;
  const sceneCards = NEW_LAYOUTS.includes(s.layout) ? sceneOf(s.layout, s.data).cards.length : 0;
  const keys = new Set(requiredSeqKeys(s.layout, s.data, sceneCards));
  if (sceneCards) for (let i = 0; i < sceneCards; i++) keys.add('r' + i);
  for (const key of Object.keys(anchors)) if (/^(L|R|l[12]|media[LR]?|count|formula|ring|callout|chip\d+|q\d+|w\d+|r\d+|focus\d*|warn)$/.test(key)) keys.add(key);
  if (s.fx) for (const beat of s.beats ?? []) keys.add(beat.k);
  const actual = normalizeSeqAnchors(anchors, LINK_MODE[s.layout]);
  return [...keys].filter((key) => Number.isFinite(actual[key])).map((key) => item.from + Math.max(0, actual[key] - ANCHOR_LEAD));
};

export const foregroundFaults = (items, episode, openingFrames) => {
  const problems = [];
  const speechEnd = F(episode.cues.at(-1)?.endMs ?? 0);
  const body = items.filter(({s, from, d}) => !s.layout.startsWith('outro') && from + d > openingFrames && from < speechEnd);
  const imageCount = body.filter((item) => isImageLed(item.s.layout) &&
    foregroundRanges(item).some(({from,end}) => Math.min(end,speechEnd) - Math.max(from,openingFrames) >= 9)).length;
  if (imageCount < Math.ceil(body.length / 3)) problems.push(`实际看得到图卡的镜头 ${imageCount}/${body.length}，至少三分之一。全屏素材覆盖图卡时按未显示处理。`);
  for (const item of body) {
    const foreground = foregroundRanges(item);
    const start = Math.max(openingFrames, item.from);
    const changes = [...actionFrames(item).filter((frame) => foreground.some(({from,end}) => frame >= from && frame < end)),
      ...item.visuals.filter((cut) => cut.mode === 'footage').map(({frame}) => item.from + frame)];
    const cues = episode.cues.filter((cue) => F(cue.startMs) >= start && F(cue.startMs) < item.from + item.d);
    for (const cue of cues.slice(1)) {
      const from = F(cue.startMs);
      if (changes.some((frame) => frame >= from - 6 && frame < Math.min(F(cue.endMs), item.from+item.d))) continue;
      problems.push(`${item.s.id} 第 ${cue.i} 句「${cue.text}」缺对应画面动作。请绑定实际组件的锚点或单独安排实景。`);
    }
  }
  return problems;
};
