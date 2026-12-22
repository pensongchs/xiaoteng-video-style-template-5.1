import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {AccentTone, ImpactCue, MaterialSurface, MediaBackdrop, TransitionKind} from '../types/episode';

export const TRANS_OVERLAP = 12;

export const FONT_SANS = '"AlibabaHealth", -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
export const FONT_BLACK = '"PHBlack", "AlibabaHealth", "PingFang SC", sans-serif';
export const FONT_SERIF = '"JCSong", "PHBlack", "Songti SC", serif';

/**
 * 小滕风格模板 6.5 · 五材质杂志美学调色板
 * 彻底告别千篇一律的灰蓝暗框，在暖象牙纸、烟熏古铜、矿物孔雀绿、暖炭黑曜石与朱砂漆红间交替呼吸。
 */
export const PALETTE = {
  bgCharcoal: '#141312',
  ivory: '#F6F1E7',
  ivoryDeep: '#EAE1D0',
  ink: '#171615',
  inkSoft: '#4B463F',
  gold: '#E5B454',
  goldBright: '#F8D486',
  goldDeep: '#A67928',
  vermilion: '#D14334',
  vermilionBright: '#F26457',
  vermilionSoft: '#FCD5D0',
  jade: '#1F9D78',
  jadeBright: '#34D399',
  jadeSoft: '#BFF2DF',
  teal: '#1D8EA1',
  tealBright: '#47C9D6',
  amber: '#D97706',
  amberBright: '#F59E0B',
  white: '#FCFBF8',
  muted: '#8F897F',
};

export function resolveToneColor(tone: AccentTone = 'gold', bright = true): string {
  switch (tone) {
    case 'jade':
      return bright ? PALETTE.jadeBright : PALETTE.jade;
    case 'vermilion':
      return bright ? PALETTE.vermilionBright : PALETTE.vermilion;
    case 'teal':
      return bright ? PALETTE.tealBright : PALETTE.teal;
    case 'amber':
      return bright ? PALETTE.amberBright : PALETTE.amber;
    case 'gold':
    default:
      return bright ? PALETTE.goldBright : PALETTE.gold;
  }
}

export const MATERIAL_STYLES: Record<
  MaterialSurface,
  {bg: string; border: string; shadow: string; topRim: string; textMain: string; textSub: string; isLight: boolean}
> = {
  ivory: {
    bg: 'linear-gradient(155deg, rgba(248, 244, 236, 0.96), rgba(238, 230, 215, 0.94))',
    border: '1.5px solid rgba(182, 152, 98, 0.55)',
    shadow: '0 24px 58px rgba(10, 8, 5, 0.36), inset 0 1.5px 0 rgba(255, 255, 255, 0.95)',
    topRim: 'linear-gradient(90deg, transparent, #C99A44, transparent)',
    textMain: '#181614',
    textSub: '#575148',
    isLight: true,
  },
  bronze: {
    bg: 'linear-gradient(152deg, rgba(44, 33, 24, 0.88), rgba(24, 18, 14, 0.92))',
    border: '1.5px solid rgba(229, 180, 84, 0.48)',
    shadow: '0 24px 60px rgba(8, 5, 2, 0.52), inset 0 1.5px 0 rgba(248, 212, 134, 0.34)',
    topRim: 'linear-gradient(90deg, transparent, #F8D486, transparent)',
    textMain: '#FCFBF8',
    textSub: '#E5CFA3',
    isLight: false,
  },
  jade: {
    bg: 'linear-gradient(152deg, rgba(16, 46, 39, 0.88), rgba(10, 29, 25, 0.92))',
    border: '1.5px solid rgba(52, 211, 153, 0.48)',
    shadow: '0 24px 60px rgba(4, 18, 14, 0.50), inset 0 1.5px 0 rgba(191, 242, 223, 0.32)',
    topRim: 'linear-gradient(90deg, transparent, #34D399, transparent)',
    textMain: '#FCFBF8',
    textSub: '#AEEBD5',
    isLight: false,
  },
  obsidian: {
    bg: 'linear-gradient(154deg, rgba(28, 26, 25, 0.84), rgba(16, 15, 14, 0.90))',
    border: '1.5px solid rgba(248, 212, 134, 0.30)',
    shadow: '0 24px 62px rgba(0, 0, 0, 0.52), inset 0 1.5px 0 rgba(255, 245, 225, 0.22)',
    topRim: 'linear-gradient(90deg, transparent, #E5B454, transparent)',
    textMain: '#FCFBF8',
    textSub: '#CFC7BA',
    isLight: false,
  },
  vermilion: {
    bg: 'linear-gradient(152deg, rgba(58, 20, 18, 0.88), rgba(32, 11, 10, 0.92))',
    border: '1.5px solid rgba(242, 100, 87, 0.55)',
    shadow: '0 24px 60px rgba(18, 4, 4, 0.52), inset 0 1.5px 0 rgba(252, 213, 208, 0.28)',
    topRim: 'linear-gradient(90deg, transparent, #F26457, transparent)',
    textMain: '#FCFBF8',
    textSub: '#F8C6BF',
    isLight: false,
  },
};

export const GlobalFonts: React.FC = () => (
  <style>{`
    @font-face {
      font-family: 'PHBlack';
      src: url('${staticFile('fonts/PHBlack.woff2')}') format('woff2');
      font-weight: 900;
      font-style: normal;
    }
    @font-face {
      font-family: 'JCSong';
      src: url('${staticFile('fonts/JCSong.ttf')}') format('truetype');
      font-weight: 700;
      font-style: normal;
    }
    @font-face {
      font-family: 'AlibabaHealth';
      src: url('${staticFile('fonts/HealthReg.ttf')}') format('truetype');
      font-weight: 400;
      font-style: normal;
    }
    @font-face {
      font-family: 'AlibabaHealth';
      src: url('${staticFile('fonts/HealthBold.ttf')}') format('truetype');
      font-weight: 700;
      font-style: normal;
    }
    * { box-sizing: border-box; }
  `}</style>
);

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOutCubic = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeOutQuart = (t: number) => 1 - Math.pow(1 - clamp01(t), 4);
export const detRand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export function computeImpactShake(frame: number, impacts: ImpactCue[]) {
  let dx = 0;
  let dy = 0;
  let flash = 0;
  for (const imp of impacts) {
    const dt = frame - imp.at;
    const dur = imp.dur ?? 12;
    if (dt >= 0 && dt < dur) {
      const decay = Math.pow(1 - dt / dur, 1.5);
      const power = imp.power ?? 14;
      dx += (detRand(frame * 1.7 + imp.at) - 0.5) * 2 * power * decay;
      dy += (detRand(frame * 2.3 + imp.at + 9) - 0.5) * 1.4 * power * decay;
      if (dt < 5) flash = Math.max(flash, (1 - dt / 5) * 0.22);
    }
  }
  const active = Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05;
  return {
    dx,
    dy,
    flash,
    transform: active ? `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)` : undefined,
  };
}

/**
 * 触感印章 / 蜡印砸落特效（朱砂 / 暗金 / 翡翠 / 冰蓝）
 */
export const EditorialStamp: React.FC<{
  frame: number;
  at: number;
  outAt?: number;
  x: number;
  y: number;
  text: string;
  subtext?: string;
  icon?: 'cross' | 'check' | 'warn' | 'bolt' | 'seal' | 'none';
  variant?: 'vermilion' | 'gold' | 'jade' | 'ice';
  size?: 'md' | 'lg' | 'xl';
  tiltDeg?: number;
}> = ({
  frame,
  at,
  outAt,
  x,
  y,
  text,
  subtext,
  icon = 'none',
  variant = 'vermilion',
  size = 'lg',
  tiltDeg = -4,
}) => {
  const {fps} = useVideoConfig();
  if (frame < at) return null;
  const fadeOut = outAt !== undefined ? 1 - clamp01((frame - outAt) / 10) : 1;
  if (fadeOut <= 0) return null;

  const pop = spring({frame: frame - at, fps, config: {damping: 10, stiffness: 225, mass: 0.7}});
  const ring = easeOutCubic(clamp01((frame - at) / 22));
  const settled = frame - at > 28;

  const scale = settled ? 1 : lerp(2.15, 1, pop);
  const rot = settled ? tiltDeg : lerp(tiltDeg - 14, tiltDeg, pop);
  const op = Math.min(1, pop * 1.6) * fadeOut;

  const themes = {
    vermilion: {border: '#E5483A', bg: 'linear-gradient(148deg, #B82B1E, #7F1912)', text: '#FFFBF5', sub: '#FFD6CF', glow: '#E5483A'},
    gold: {border: '#F8D486', bg: 'linear-gradient(148deg, #3D2D19, #21170C)', text: '#FFFBF2', sub: '#F8D486', glow: '#E5B454'},
    jade: {border: '#5EEAD4', bg: 'linear-gradient(148deg, #10493B, #092B22)', text: '#F7FFFC', sub: '#99F6E4', glow: '#34D399'},
    ice: {border: '#7DD3FC', bg: 'linear-gradient(148deg, rgba(16,46,64,0.92), rgba(10,28,42,0.94))', text: '#F0F9FF', sub: '#BAE6FD', glow: '#38BDF8'},
  }[variant];

  const fontSize = size === 'xl' ? 74 : size === 'lg' ? 54 : 40;
  const padX = size === 'xl' ? 46 : size === 'lg' ? 36 : 26;
  const padY = size === 'xl' ? 22 : size === 'lg' ? 16 : 11;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        zIndex: 55,
        opacity: fadeOut,
      }}
    >
      {ring < 1 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: size === 'xl' ? 380 : 260,
            height: size === 'xl' ? 380 : 260,
            borderRadius: '50%',
            border: `4px solid ${themes.glow}`,
            transform: `translate(-50%, -50%) scale(${(0.45 + ring * 1.95).toFixed(3)})`,
            opacity: (1 - ring) * 0.85,
          }}
        />
      )}

      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 18,
          padding: `${padY}px ${padX}px`,
          borderRadius: 18,
          border: `3.5px solid ${themes.border}`,
          background: themes.bg,
          boxShadow: `0 22px 54px rgba(0,0,0,0.48), 0 0 32px ${themes.glow}55, inset 0 2px 0 rgba(255,255,255,0.34)`,
          transform: `scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`,
          opacity: op,
          whiteSpace: 'nowrap',
        }}
      >
        {icon !== 'none' && (
          <div
            style={{
              width: fontSize * 0.9,
              height: fontSize * 0.9,
              borderRadius: icon === 'seal' ? 10 : '50%',
              background: 'rgba(255,255,255,0.16)',
              border: `2.5px solid ${themes.border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT_BLACK,
              fontSize: fontSize * 0.54,
              color: themes.text,
              lineHeight: 1,
            }}
          >
            {icon === 'cross' ? '✕' : icon === 'check' ? '✓' : icon === 'bolt' ? '⚡' : icon === 'seal' ? '定' : '!'}
          </div>
        )}
        <div style={{display: 'flex', flexDirection: 'column', gap: 3}}>
          <span
            style={{
              fontFamily: FONT_BLACK,
              fontSize,
              color: themes.text,
              letterSpacing: '0.05em',
              lineHeight: 1.06,
              textShadow: '0 4px 12px rgba(0,0,0,0.42)',
            }}
          >
            {text}
          </span>
          {subtext && (
            <span style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 26, color: themes.sub, letterSpacing: '0.05em'}}>
              {subtext}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * 满幅 1080p 正放实景背景层（严格 <Sequence from={startFrame - 6}> 防止中段/片尾视频冻结）
 * 支持无素材模式（src 为 "ambient:*" 时渲染暖炭建筑光影舞台，供版式参考）。
 */
export const FullBleedVisual: React.FC<{
  backdrop?: MediaBackdrop;
  startFrame: number;
  endFrame: number;
  opacity?: number;
}> = ({backdrop, startFrame, endFrame, opacity = 1}) => {
  const frame = useCurrentFrame();
  const dur = Math.max(1, endFrame - startFrame);
  const p = clamp01((frame - startFrame) / dur);

  const src = backdrop?.src ?? 'ambient:warmCharcoal';
  const kind = backdrop?.kind ?? 'image';
  const zoomFrom = backdrop?.zoomFrom ?? 1.01;
  const zoomTo = backdrop?.zoomTo ?? 1.07;
  const panXFrom = backdrop?.panXFrom ?? 0;
  const panXTo = backdrop?.panXTo ?? 0;
  const panYFrom = backdrop?.panYFrom ?? 0;
  const panYTo = backdrop?.panYTo ?? 0;
  const brightness = backdrop?.brightness ?? 0.96;
  const contrast = backdrop?.contrast ?? 1.05;
  const saturate = backdrop?.saturate ?? 1.06;
  const scrim = backdrop?.scrim ?? 'subtleBottom';
  const startFromVideoFrame = backdrop?.startFromVideoFrame ?? 0;

  const sc = lerp(zoomFrom, zoomTo, p);
  const px = lerp(panXFrom, panXTo, p);
  const py = lerp(panYFrom, panYTo, p);

  const mediaStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transform: `scale(${sc.toFixed(4)}) translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`,
    filter: `brightness(${brightness}) contrast(${contrast}) saturate(${saturate})`,
  };

  const scrimGradient: Record<string, string | undefined> = {
    none: undefined,
    subtleBottom:
      'linear-gradient(180deg, rgba(16,14,12,0.28) 0%, rgba(16,14,12,0.04) 30%, rgba(16,14,12,0.06) 66%, rgba(14,12,10,0.58) 100%)',
    leftWarm:
      'linear-gradient(90deg, rgba(18,15,12,0.72) 0%, rgba(18,15,12,0.34) 45%, rgba(18,15,12,0.06) 78%, rgba(18,15,12,0.14) 100%)',
    balancedCenter:
      'radial-gradient(ellipse at 50% 48%, rgba(18,15,12,0.34) 0%, rgba(18,15,12,0.20) 56%, rgba(14,12,10,0.50) 100%)',
    topBottomSoft:
      'linear-gradient(180deg, rgba(18,15,12,0.46) 0%, rgba(18,15,12,0.10) 28%, rgba(18,15,12,0.12) 70%, rgba(14,12,10,0.60) 100%)',
    warmDarkStage:
      'linear-gradient(180deg, rgba(16,14,12,0.62) 0%, rgba(16,14,12,0.44) 50%, rgba(12,10,9,0.70) 100%)',
    lightOutro:
      'linear-gradient(125deg, rgba(250,247,241,0.92) 0%, rgba(245,241,234,0.86) 52%, rgba(250,244,232,0.90) 100%)',
  };

  // Ambient architectural stage fallback for offline smoke-test / demo verification
  if (src.startsWith('ambient:')) {
    const preset = src.replace('ambient:', '');
    const ambientMap: Record<string, string> = {
      warmCharcoal: 'radial-gradient(ellipse at 72% 32%, #3A2C1D 0%, #1C1815 48%, #100E0C 100%)',
      duskGold: 'linear-gradient(135deg, #2B2118 0%, #17161B 52%, #0F1418 100%)',
      emeraldNight: 'radial-gradient(ellipse at 30% 40%, #13392E 0%, #101A18 54%, #0B0D0C 100%)',
      crimsonRain: 'radial-gradient(ellipse at 50% 45%, #3C1A18 0%, #191314 55%, #0F0D0E 100%)',
      lightIvory: 'linear-gradient(135deg, #F8F4EC 0%, #EFE8D9 52%, #E5DCCB 100%)',
    };
    return (
      <AbsoluteFill style={{overflow: 'hidden', opacity, background: ambientMap[preset] ?? ambientMap.warmCharcoal}}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, opacity: preset === 'lightIvory' ? 0.14 : 0.18}}>
          <g stroke={preset === 'lightIvory' ? '#A67928' : '#F8D486'} strokeWidth={1}>
            {[240, 480, 720, 960, 1200, 1440, 1680].map((x) => (
              <line key={x} x1={x} y1={0} x2={x} y2={1080} strokeDasharray="4 10" />
            ))}
            {[220, 440, 660, 880].map((y) => (
              <line key={y} x1={0} y1={y} x2={1920} y2={y} strokeDasharray="4 10" />
            ))}
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  const seqFrom = Math.max(0, startFrame - 6);

  return (
    <AbsoluteFill style={{overflow: 'hidden', opacity}}>
      {kind === 'video' ? (
        <Sequence from={seqFrom} layout="none">
          <OffthreadVideo src={staticFile(src)} startFrom={startFromVideoFrame} muted style={mediaStyle} />
        </Sequence>
      ) : (
        <Img src={staticFile(src)} style={mediaStyle} />
      )}
      {scrim !== 'none' && scrimGradient[scrim] && (
        <AbsoluteFill style={{background: scrimGradient[scrim], pointerEvents: 'none'}} />
      )}
    </AbsoluteFill>
  );
};

/**
 * 编辑级浮空标题（预留负外边距防阴影裁切，落位后释放 overflow，零残影、零字距抖动）
 */
export const EditorialHeadline: React.FC<{
  frame: number;
  at: number;
  outAt?: number;
  title: string;
  accentWord?: string;
  accentColor?: string;
  kicker?: string;
  x?: number;
  y?: number;
  align?: 'left' | 'center' | 'right';
  fontSize?: number;
  serif?: boolean;
  darkInk?: boolean;
}> = ({
  frame,
  at,
  outAt,
  title,
  accentWord,
  accentColor = PALETTE.gold,
  kicker,
  x = 110,
  y = 120,
  align = 'left',
  fontSize = 66,
  serif = false,
  darkInk = false,
}) => {
  if (frame < at) return null;
  const inP = easeOutQuart(clamp01((frame - at) / 15));
  const outP = outAt !== undefined ? 1 - clamp01((frame - outAt) / 10) : 1;
  if (outP <= 0) return null;

  const lineW = easeOutQuart(clamp01((frame - at - 3) / 18));
  const settled = inP >= 1 && outP >= 1;
  const ty = settled ? 0 : (1 - inP) * 30;

  const renderTitle = () => {
    if (!accentWord || !title.includes(accentWord)) return title;
    const parts = title.split(accentWord);
    return (
      <>
        {parts[0]}
        <span style={{color: accentColor}}>{accentWord}</span>
        {parts.slice(1).join(accentWord)}
      </>
    );
  };

  const anchorTransform = align === 'center' ? 'translateX(-50%)' : align === 'right' ? 'translateX(-100%)' : undefined;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: anchorTransform,
        textAlign: align,
        opacity: outP,
        zIndex: 38,
        pointerEvents: 'none',
      }}
    >
      {kicker && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '7px 20px',
            borderRadius: 999,
            background: darkInk ? 'rgba(24, 22, 20, 0.08)' : 'rgba(26, 22, 18, 0.70)',
            border: `1.5px solid ${accentColor}99`,
            backdropFilter: 'blur(18px) saturate(160%)',
            boxShadow: darkInk ? '0 6px 18px rgba(20,16,10,0.08)' : '0 8px 24px rgba(0,0,0,0.28)',
            marginBottom: 12,
            opacity: easeOutCubic(clamp01((frame - at) / 8)),
            transform: settled ? undefined : `translate3d(0, ${(1 - inP) * 12}px, 0)`,
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: accentColor,
              boxShadow: `0 0 10px ${accentColor}`,
            }}
          />
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 25,
              fontWeight: 700,
              color: darkInk ? PALETTE.ink : PALETTE.white,
              letterSpacing: '0.06em',
            }}
          >
            {kicker}
          </span>
        </div>
      )}

      <div
        style={{
          overflow: settled ? 'visible' : 'hidden',
          padding: '12px 26px',
          margin: '-12px -26px',
        }}
      >
        <div
          style={{
            fontFamily: serif ? FONT_SERIF : FONT_BLACK,
            fontSize,
            lineHeight: 1.14,
            color: darkInk ? PALETTE.ink : PALETTE.white,
            letterSpacing: '0.03em',
            whiteSpace: 'nowrap',
            opacity: easeOutCubic(clamp01((frame - at) / 8)),
            transform: settled ? undefined : `translate3d(0, ${ty.toFixed(1)}px, 0)`,
            textShadow: darkInk ? 'none' : '0 4px 14px rgba(0, 0, 0, 0.62)',
          }}
        >
          {renderTitle()}
        </div>
      </div>

      <div
        style={{
          marginTop: 11,
          height: 3.5,
          width: `${Math.round(lineW * 260)}px`,
          marginLeft: align === 'center' ? 'auto' : align === 'right' ? 'auto' : 0,
          marginRight: align === 'center' ? 'auto' : 0,
          borderRadius: 2,
          background: `linear-gradient(90deg, ${accentColor}, rgba(255,255,255,0.16))`,
        }}
      />
    </div>
  );
};

/**
 * 五材质实体感编辑卡片（ivory | bronze | jade | obsidian | vermilion）
 * 严格零重排：隐藏态维持一致盒模型（visibility: hidden + opacity: 0），纯 GPU 2D 入场无末尾卡顿。
 */
export const MaterialCard: React.FC<{
  frame: number;
  at: number;
  outAt?: number;
  surface?: MaterialSurface;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({frame, at, outAt, surface = 'ivory', style, children}) => {
  const visible = frame >= at;
  const inP = visible ? easeOutQuart(clamp01((frame - at) / 16)) : 0;
  const outP = outAt !== undefined ? 1 - clamp01((frame - outAt) / 10) : 1;
  const op = inP * outP;
  const settled = inP >= 1 && outP >= 1;
  const mat = MATERIAL_STYLES[surface];

  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 22,
        background: mat.bg,
        border: mat.border,
        backdropFilter: mat.isLight ? 'blur(16px)' : 'blur(24px) saturate(165%)',
        boxShadow: mat.shadow,
        opacity: op,
        visibility: op <= 0.001 ? 'hidden' : 'visible',
        transform: settled ? undefined : `translate3d(0, ${((1 - inP) * 18).toFixed(1)}px, 0) scale(${(0.965 + inP * 0.035).toFixed(4)})`,
        overflow: 'hidden',
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: '10%',
          right: '10%',
          height: 2.5,
          background: mat.topRim,
          pointerEvents: 'none',
        }}
      />
      {children}
    </div>
  );
};

/**
 * 五材质悬浮胶囊标签
 */
export const EditorialPill: React.FC<{
  frame: number;
  at: number;
  outAt?: number;
  label: string;
  accent?: string;
  icon?: string;
  surface?: MaterialSurface;
  style?: React.CSSProperties;
  fontSize?: number;
}> = ({frame, at, outAt, label, accent = PALETTE.gold, icon, surface = 'obsidian', style, fontSize = 30}) => {
  if (frame < at) return null;
  const inP = easeOutQuart(clamp01((frame - at) / 14));
  const outP = outAt !== undefined ? 1 - clamp01((frame - outAt) / 10) : 1;
  if (outP <= 0) return null;
  const settled = inP >= 1 && outP >= 1;
  const mat = MATERIAL_STYLES[surface];

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 13,
        padding: '12px 26px',
        borderRadius: 999,
        background: mat.bg,
        border: mat.border,
        backdropFilter: 'blur(20px) saturate(160%)',
        boxShadow: mat.shadow,
        opacity: inP * outP,
        transform: settled ? undefined : `translate3d(0, ${((1 - inP) * 14).toFixed(1)}px, 0) scale(${(0.95 + inP * 0.05).toFixed(4)})`,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {icon ? (
        <span style={{fontSize: fontSize * 0.92, lineHeight: 1, color: accent, fontWeight: 900}}>{icon}</span>
      ) : (
        <span
          style={{
            width: 11,
            height: 11,
            borderRadius: '50%',
            background: accent,
            boxShadow: `0 0 10px ${accent}`,
            flexShrink: 0,
          }}
        />
      )}
      <span
        style={{
          fontFamily: FONT_SANS,
          fontWeight: 700,
          fontSize,
          color: mat.textMain,
          letterSpacing: '0.03em',
          lineHeight: 1.15,
        }}
      >
        {label}
      </span>
    </div>
  );
};

export const SceneTransitionRig: React.FC<{
  startFrame: number;
  endFrame: number;
  inTransition?: TransitionKind;
  outTransition?: TransitionKind;
  impacts?: ImpactCue[];
  children: React.ReactNode;
}> = ({startFrame, endFrame, inTransition = 'none', outTransition = 'none', impacts = [], children}) => {
  const frame = useCurrentFrame();
  const half = TRANS_OVERLAP / 2;

  let op = 1;
  let tx = 0;
  let ty = 0;
  let sc = 1;
  let transitioning = false;

  if (inTransition !== 'none' && frame < startFrame + half) {
    transitioning = true;
    const p = easeInOutCubic(clamp01((frame - (startFrame - half)) / TRANS_OVERLAP));
    op = p;
    if (inTransition === 'opticalZoomIn') sc = lerp(1.06, 1, p);
    else if (inTransition === 'opticalZoomOut') sc = lerp(0.94, 1, p);
    else if (inTransition === 'slideLeft') tx = lerp(90, 0, p);
    else if (inTransition === 'slideUp') ty = lerp(70, 0, p);
  }

  if (outTransition !== 'none' && frame > endFrame - half) {
    transitioning = true;
    const p = easeInOutCubic(clamp01((frame - (endFrame - half)) / TRANS_OVERLAP));
    op = Math.min(op, 1 - p);
    if (outTransition === 'opticalZoomIn') sc = lerp(1, 0.96, p);
    else if (outTransition === 'opticalZoomOut') sc = lerp(1, 1.05, p);
    else if (outTransition === 'slideLeft') tx = lerp(0, -70, p);
    else if (outTransition === 'slideUp') ty = lerp(0, -55, p);
  }

  const shake = computeImpactShake(frame, impacts);

  let transformStr: string | undefined = undefined;
  if (transitioning || shake.transform) {
    transformStr = `translate3d(${(tx + shake.dx).toFixed(1)}px, ${(ty + shake.dy).toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
  }

  return (
    <AbsoluteFill style={{opacity: op, transform: transformStr, overflow: 'hidden'}}>
      {children}
      {shake.flash > 0.01 && (
        <AbsoluteFill style={{background: '#FFF8EB', opacity: shake.flash, pointerEvents: 'none', zIndex: 62}} />
      )}
    </AbsoluteFill>
  );
};

/**
 * 顶部暖炭黑金章节进度轨（固定宽度胶囊，0 像素抖动）
 */
export const SlimChapterRail: React.FC<{
  chapters: Array<{id: string; navLabel: string; startFrame: number; endFrame: number; accent: string}>;
}> = ({chapters}) => {
  const frame = useCurrentFrame();
  const body = chapters.filter((s) => s.navLabel);
  if (!body.length) return null;

  const firstStart = body[0].startFrame;
  const lastEnd = body[body.length - 1].endFrame;
  if (frame < firstStart || frame >= lastEnd) return null;

  const op = Math.min(clamp01((frame - firstStart) / 12), clamp01((lastEnd - frame) / 12));
  const activeIdx = body.findIndex((s) => frame >= s.startFrame && frame < s.endFrame);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 24,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 85,
        opacity: op,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '7px 14px',
          borderRadius: 999,
          background: 'rgba(22, 19, 16, 0.72)',
          border: '1px solid rgba(232, 184, 88, 0.30)',
          backdropFilter: 'blur(22px) saturate(160%)',
          boxShadow: '0 8px 26px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 245, 224, 0.20)',
        }}
      >
        {body.map((sc, idx) => {
          const isActive = idx === activeIdx;
          const isPassed = idx < activeIdx;
          return (
            <div
              key={sc.id}
              style={{
                width: 158,
                height: 36,
                borderRadius: 999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isActive ? `${sc.accent}30` : 'transparent',
                border: isActive ? `1.5px solid ${sc.accent}` : '1.5px solid transparent',
                fontFamily: FONT_SANS,
                fontSize: 22,
                fontWeight: isActive ? 700 : 400,
                color: isActive ? '#FCFBF8' : isPassed ? 'rgba(232,184,88,0.88)' : 'rgba(255,250,242,0.52)',
                whiteSpace: 'nowrap',
              }}
            >
              {sc.navLabel}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * 无框拉丝黄铜菱形双细线眉标（替代片头平庸居中椭圆药丸）
 * 严格零 backdropFilter 闪跳，纯无框建筑杂志级排印。
 */
export const EditorialEyebrow: React.FC<{
  frame: number;
  at: number;
  text: string;
  accent?: string;
  ruleWidth?: number;
  fontSize?: number;
  style?: React.CSSProperties;
}> = ({frame, at, text, accent = PALETTE.goldBright, ruleWidth = 72, fontSize = 24, style}) => {
  if (frame < at) return null;
  const p = easeOutQuart(clamp01((frame - at) / 11));
  const settled = p >= 0.999;
  const w = Math.round(ruleWidth * p);

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 16,
        whiteSpace: 'nowrap',
        opacity: p,
        transform: settled ? undefined : `translate3d(0, ${((1 - p) * 12).toFixed(1)}px, 0)`,
        ...style,
      }}
    >
      <div
        style={{
          width: w,
          height: 1.5,
          background: `linear-gradient(90deg, transparent, ${accent})`,
        }}
      />
      <div
        style={{
          width: 7,
          height: 7,
          background: accent,
          transform: 'rotate(45deg)',
          boxShadow: `0 0 10px ${accent}88`,
          flexShrink: 0,
        }}
      />
      <span
        style={{
          fontFamily: FONT_BLACK,
          fontWeight: 900,
          fontSize,
          color: accent,
          letterSpacing: '0.14em',
          textShadow: '0 3px 14px rgba(0, 0, 0, 0.85)',
        }}
      >
        {text}
      </span>
      <div
        style={{
          width: 7,
          height: 7,
          background: accent,
          transform: 'rotate(45deg)',
          boxShadow: `0 0 10px ${accent}88`,
          flexShrink: 0,
        }}
      />
      <div
        style={{
          width: w,
          height: 1.5,
          background: `linear-gradient(90deg, ${accent}, transparent)`,
        }}
      />
    </div>
  );
};

/**
 * 遮罩基线拉幕升起电影大字（预留负外边距缓冲防阴影裁切，落位后切回 overflow: visible 与 transform: undefined）
 */
export const CurtainTitle: React.FC<{
  frame: number;
  at: number;
  duration?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({frame, at, duration = 13, style, children}) => {
  if (frame < at) return null;
  const p = easeOutQuart(clamp01((frame - at) / duration));
  const settled = p >= 0.999;

  return (
    <div
      style={{
        overflow: settled ? 'visible' : 'hidden',
        padding: '14px 32px',
        margin: '-14px -32px',
      }}
    >
      <div
        style={{
          ...style,
          opacity: easeOutCubic(clamp01((frame - at) / 6)),
          transform: settled ? undefined : `translate3d(0, ${((1 - p) * 44).toFixed(1)}px, 0)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/**
 * 4px 建筑切角竖棱铭牌（替代片头药丸文本框，自包含丝绒物理光影材质，零 backdrop-filter 入场闪跳）
 * 支持可选朱砂红划除横杠（strikeAt），适合“不是……”反常识破题。
 */
export const ArchPlate: React.FC<{
  frame: number;
  at: number;
  text: string;
  surface?: MaterialSurface;
  accent?: string;
  fontSize?: number;
  strikeAt?: number;
  reserveSpace?: boolean;
  style?: React.CSSProperties;
}> = ({frame, at, text, surface = 'obsidian', accent = PALETTE.goldBright, fontSize = 30, strikeAt, reserveSpace = true, style}) => {
  const visible = frame >= at;
  if (!visible && !reserveSpace) return null;
  const p = visible ? easeOutQuart(clamp01((frame - at) / 11)) : 0;
  const settled = p >= 0.999;

  const velvetBg: Record<MaterialSurface, {bg: string; border: string; ink: string; topRim: string}> = {
    obsidian: {
      bg: 'linear-gradient(172deg, rgba(31, 29, 27, 0.94) 0%, rgba(20, 19, 18, 0.93) 55%, rgba(14, 13, 12, 0.95) 100%)',
      border: 'rgba(255, 248, 236, 0.18)',
      ink: '#FAF7F0',
      topRim: 'rgba(255, 250, 242, 0.18)',
    },
    bronze: {
      bg: 'linear-gradient(172deg, rgba(48, 36, 27, 0.94) 0%, rgba(32, 24, 18, 0.93) 55%, rgba(22, 17, 13, 0.95) 100%)',
      border: 'rgba(231, 193, 120, 0.28)',
      ink: '#FDF8EF',
      topRim: 'rgba(255, 238, 204, 0.22)',
    },
    jade: {
      bg: 'linear-gradient(172deg, rgba(22, 46, 39, 0.94) 0%, rgba(14, 31, 26, 0.93) 55%, rgba(10, 22, 19, 0.95) 100%)',
      border: 'rgba(150, 232, 202, 0.26)',
      ink: '#F4FBF8',
      topRim: 'rgba(210, 255, 238, 0.20)',
    },
    vermilion: {
      bg: 'linear-gradient(172deg, rgba(58, 24, 23, 0.94) 0%, rgba(38, 16, 16, 0.93) 55%, rgba(26, 11, 12, 0.95) 100%)',
      border: 'rgba(246, 160, 146, 0.30)',
      ink: '#FFEAE6',
      topRim: 'rgba(255, 214, 206, 0.20)',
    },
    ivory: {
      bg: 'linear-gradient(175deg, rgba(246, 241, 232, 0.97) 0%, rgba(235, 227, 213, 0.96) 100%)',
      border: 'rgba(164, 130, 76, 0.42)',
      ink: '#181614',
      topRim: 'rgba(255, 255, 255, 0.92)',
    },
  };

  const m = velvetBg[surface];
  const strikePct = visible && strikeAt !== undefined ? easeOutQuart(clamp01((frame - strikeAt) / 12)) * 100 : 0;

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        padding: '11px 30px 11px 26px',
        borderRadius: 4,
        background: m.bg,
        border: `1px solid ${m.border}`,
        borderLeft: `3.5px solid ${accent}`,
        boxShadow: `0 4px 14px rgba(0,0,0,0.42), 0 16px 34px rgba(0,0,0,0.36), inset 0 1px 0 ${m.topRim}`,
        whiteSpace: 'nowrap',
        opacity: p,
        visibility: visible ? 'visible' : 'hidden',
        transform: settled || !visible ? undefined : `translate3d(0, ${((1 - p) * 16).toFixed(1)}px, 0) scale(${(0.96 + p * 0.04).toFixed(4)})`,
        ...style,
      }}
    >
      <div style={{position: 'relative', display: 'inline-flex', alignItems: 'center'}}>
        <span
          style={{
            fontFamily: FONT_BLACK,
            fontWeight: 900,
            fontSize,
            color: m.ink,
            letterSpacing: '0.04em',
            lineHeight: 1.15,
          }}
        >
          {text}
        </span>
        {strikePct > 0.5 && (
          <div
            style={{
              position: 'absolute',
              left: -8,
              top: '50%',
              height: 4,
              width: `calc(${strikePct.toFixed(1)}% + 16px)`,
              background: PALETTE.vermilionBright,
              borderRadius: 2,
              boxShadow: '0 0 12px rgba(242, 100, 87, 0.72)',
            }}
          />
        )}
      </div>
    </div>
  );
};
