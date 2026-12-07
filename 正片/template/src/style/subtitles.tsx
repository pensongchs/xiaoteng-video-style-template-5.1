// 字幕：底部 180px 字幕安全区内与 MG 卡片组居中对齐，强制单行（5.1.5，跟台词节奏一句一组，不自动换行）；5.1 墨蓝半透明胶囊 + 冷白字 + 当前词冰蓝（卡拉 OK），无下划线
import React from 'react';
import {useCurrentFrame, interpolate, Easing, getInputProps, delayRender, continueRender, useVideoConfig} from 'remotion';
import {FONT} from './tokens';
import {SAFE} from './grid';
import type {Episode} from '../sync/timeline.ts';

import {SUB as SUB0} from './subtitle-tokens.ts';
export {SUB0 as SUB};
type SUB = typeof SUB0;
export type SubOpts = {show?: boolean; highlight?: boolean; bare?: boolean; opening?: {endFrame: number; endMs: number}};

/** 相邻字幕直接换字。只有一段字幕的开头和结尾才改变透明度与位置。 */
export const subtitleAt = (list: Episode['subs'], frame: number, fps: number, sub = SUB0) => {
  const toFrame = (ms: number) => Math.ceil(ms * fps / 1000);
  const connects = (left: Episode['subs'][number] | undefined, right: Episode['subs'][number] | undefined) =>
    !!left && !!right && right.startMs - left.endMs < sub.holdGapMs;
  let idx = list.length - 1;
  while (idx >= 0 && frame < toFrame(list[idx].startMs)) idx--;
  if (idx < 0) return null;
  const cue = list[idx];
  const next = list[idx + 1];
  const joinedBefore = connects(list[idx - 1], cue);
  const joinedAfter = connects(cue, next);
  const start = toFrame(cue.startMs);
  const end = toFrame(joinedAfter ? next.startMs : cue.endMs + 120);
  if (frame >= end) return null;
  const animateIn = !joinedBefore && end - start > sub.fadeIn + sub.fadeOut;
  const animateOut = !joinedAfter && end - start > sub.fadeOut;
  const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
  const inProgress = animateIn ? interpolate(frame, [start, start + sub.fadeIn], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)}) : 1;
  const outProgress = animateOut ? interpolate(frame, [end - sub.fadeOut, end], [1, 0], clamp) : 1;
  return {cue, opacity: inProgress * outProgress, rise: (1 - inProgress) * sub.rise};
};

export const Subtitles: React.FC<{ep: Episode; opts: SubOpts; tokens?: SUB}> = ({ep, opts, tokens}) => {
  const SUB = tokens ?? SUB0;
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const ms = (f * 1000) / fps; const ref = React.useRef<HTMLDivElement>(null);
  const check = !!(getInputProps() as any)?.check;
  const [h] = React.useState(() => (check ? delayRender('subcheck') : null));
  React.useEffect(() => { if (h == null) return; (async () => {
    await (document as any).fonts.ready; await new Promise((r) => setTimeout(r, 300));
    const el = ref.current;
    if (!el) console.log(`SUBCHECK|${f}|null`);
    else { const r = el.getBoundingClientRect(); const ls = el.querySelectorAll('[data-sub="line"]');
      const fs = parseFloat(getComputedStyle(ls[0] as Element).fontSize);
      const over = [...ls].some((l) => (l as HTMLElement).scrollWidth > (l as HTMLElement).clientWidth + 1);
      const ink = [...ls].map((l) => { const range = document.createRange(); range.selectNodeContents(l); const b = range.getBoundingClientRect(); return Math.round((b.x + b.width / 2) * 10) / 10; });
      console.log(`SUBCHECK|${f}|${JSON.stringify({x: r.x, y: r.y, w: r.width, h: r.height, fs, lines: ls.length, over, ink})}`); }
    continueRender(h); })(); }, [h]);
  const opening = opts.opening;
  if (opts.show === false || (opening && f < opening.endFrame)) return null;
  const list = opening ? ep.subs.filter((cue) => cue.startMs >= opening.endMs) : ep.subs;
  const current = subtitleAt(list, f, fps, SUB);
  if (!current) return null;
  const line = current.cue.lines.flat();
  const highlight = opts.highlight !== false && ep.hasWords;
  let spoken = -1;
  if (highlight) line.forEach((t, index) => { if (t.s != null && ms >= t.s) spoken = index; });
  return <div ref={ref} data-sub="box" style={{position: 'absolute', left: SUB.centerX, bottom: SUB.bottom, transform: `translate(-50%, ${current.rise}px)`,
    opacity: current.opacity, padding: '10px 28px 12px', borderRadius: 16, background: opts.bare ? 'transparent' : SUB.pill, border: `1px solid ${opts.bare ? 'transparent' : SUB.border}`,
    boxShadow: opts.bare ? 'none' : SUB.shadow, backdropFilter: opts.bare ? 'none' : SUB.blur, whiteSpace: 'nowrap', textAlign: 'center'}}>
    <div data-sub="line" style={{whiteSpace: 'nowrap', fontFamily: FONT.body, fontWeight: 700, fontSize: SUB.size, lineHeight: 1.32, letterSpacing: 1.5,
      color: SUB.color, textShadow: opts.bare ? '0 2px 5px #131822, 0 0 12px #131822' : SUB.textShadow}}>
      {line.map((t, k) => {
        if (!highlight || t.s == null || t.e == null) return <span key={k}>{t.t}</span>;
        const now = k === spoken && ms < Math.max(t.e, t.s + 120);
        return <span key={k} style={{color: now ? SUB.hi : SUB.color, opacity: k > spoken ? SUB.dim : 1}}>
          {t.t}
        </span>;
      })}
    </div>
  </div>;
};
export const SUB_TOP = SAFE.subtitleTop;
