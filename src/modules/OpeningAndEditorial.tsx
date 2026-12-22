import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {
  ArchiveDiffScene,
  BrandProfile,
  HostMagazineCardScene,
  KineticStatementScene,
  MaterialBannersScene,
  NewsprintCommuniqueScene,
  OpeningHookScene,
  OpeningTitleBeat,
  PrismForkRibbonsScene,
} from '../types/episode';
import {
  ArchPlate,
  CurtainTitle,
  EditorialEyebrow,
  EditorialHeadline,
  EditorialPill,
  EditorialStamp,
  FONT_BLACK,
  FONT_SANS,
  FONT_SERIF,
  FullBleedVisual,
  MATERIAL_STYLES,
  MaterialCard,
  PALETTE,
  SceneTransitionRig,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  lerp,
  resolveToneColor,
} from '../components/DesignSystem';

const measureVisualChars = (text: string) => {
  let w = 0;
  for (const ch of text) {
    w += /[\x00-\x7F]/.test(ch) ? 0.58 : 1;
  }
  return w;
};

const resolveOpeningFontSize = (title: string, explicitSize?: number) => {
  if (explicitSize) return explicitSize;
  const w = measureVisualChars(title);
  if (w <= 7) return 120;
  if (w <= 10) return 110;
  if (w <= 13) return 96;
  if (w <= 16) return 84;
  return 72;
};

/** 居中流式片头印章（在 Flex 列内自然占位防跳动，砸落时伴弹性缩放与冲击波圆环） */
const OpeningInlineStamp: React.FC<{
  frame: number;
  at: number;
  text: string;
  variant?: 'vermilion' | 'gold' | 'jade' | 'ice';
  icon?: 'cross' | 'check' | 'warn' | 'bolt' | 'seal' | 'none';
  tiltDeg?: number;
}> = ({frame, at, text, variant = 'vermilion', icon = 'none', tiltDeg = -2.5}) => {
  const {fps} = useVideoConfig();
  const visible = frame >= at;
  const pop = visible ? spring({frame: frame - at, fps, config: {damping: 11, stiffness: 230, mass: 0.72}}) : 0;
  const ring = visible ? easeOutCubic(clamp01((frame - at) / 20)) : 0;
  const settled = visible && frame - at > 24;

  const scale = settled ? 1 : lerp(1.75, 1, pop);
  const rot = settled ? tiltDeg : lerp(tiltDeg - 8, tiltDeg, pop);

  const themes = {
    vermilion: {border: '#E5483A', bg: 'linear-gradient(148deg, #B82B1E, #781711)', text: '#FFFBF5', glow: '#E5483A'},
    gold: {border: '#F8D486', bg: 'linear-gradient(148deg, #3D2D19, #21170C)', text: '#FFFBF2', glow: '#E5B454'},
    jade: {border: '#5EEAD4', bg: 'linear-gradient(148deg, #10493B, #092B22)', text: '#F7FFFC', glow: '#34D399'},
    ice: {border: '#7DD3FC', bg: 'linear-gradient(148deg, rgba(16,46,64,0.94), rgba(10,28,42,0.96))', text: '#F0F9FF', glow: '#38BDF8'},
  }[variant];

  const fontSize = measureVisualChars(text) > 10 ? 46 : 54;

  return (
    <div style={{position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', visibility: visible ? 'visible' : 'hidden'}}>
      {visible && ring < 1 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 240,
            height: 240,
            borderRadius: '50%',
            border: `3.5px solid ${themes.glow}`,
            transform: `translate(-50%, -50%) scale(${(0.5 + ring * 1.8).toFixed(3)})`,
            opacity: (1 - ring) * 0.78,
            pointerEvents: 'none',
          }}
        />
      )}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 16,
          padding: '13px 36px',
          borderRadius: 10,
          border: `3px solid ${themes.border}`,
          background: themes.bg,
          boxShadow: `0 18px 46px rgba(0,0,0,0.52), 0 0 28px ${themes.glow}44, inset 0 1.5px 0 rgba(255,255,255,0.30)`,
          transform: visible ? `scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)` : undefined,
          opacity: visible ? Math.min(1, pop * 1.6) : 0,
          whiteSpace: 'nowrap',
        }}
      >
        {icon !== 'none' && (
          <div
            style={{
              width: fontSize * 0.84,
              height: fontSize * 0.84,
              borderRadius: icon === 'seal' ? 8 : '50%',
              background: 'rgba(255,255,255,0.16)',
              border: `2px solid ${themes.border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT_BLACK,
              fontSize: fontSize * 0.52,
              color: themes.text,
              lineHeight: 1,
            }}
          >
            {icon === 'cross' ? '✕' : icon === 'check' ? '✓' : icon === 'bolt' ? '⚡' : icon === 'seal' ? '定' : '!'}
          </div>
        )}
        <span
          style={{
            fontFamily: FONT_BLACK,
            fontWeight: 900,
            fontSize,
            color: themes.text,
            letterSpacing: '0.05em',
            lineHeight: 1.08,
            textShadow: '0 4px 12px rgba(0,0,0,0.42)',
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};

/** 01. 电影级片头分拍大标题（无框江城律动宋大字 + 拉丝金线菱形眉标 + 4px 建筑铭牌 / 砸落印章，彻底告别小药丸文本框） */
export const RenderOpeningHook: React.FC<{scene: OpeningHookScene; brand: BrandProfile}> = ({scene, brand}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {startFrame, endFrame, props} = scene;
  const defaultEyebrow = props.topBadge ?? brand.openingBadge;

  // 归一化片头标题拍：优先使用新版 titleBeats；若遇到旧版 beats/pulsePill 蓝图则自动无损升级为顺序电影大标题，绝不渲染小药丸
  const normalizedBeats: OpeningTitleBeat[] = React.useMemo(() => {
    if (props.titleBeats && props.titleBeats.length > 0) {
      return props.titleBeats;
    }
    if (props.beats && props.beats.length > 0) {
      return props.beats.map((b, idx) => ({
        at: b.at,
        title: b.label,
        tone: b.tone ?? 'gold',
        fontStyle: 'serif',
        showRule: true,
        subPlate:
          idx === props.beats!.length - 1 && props.pulsePill
            ? {
                at: props.pulsePill.at,
                text: props.pulsePill.label,
                surface: props.pulsePill.surface ?? 'vermilion',
                tone: 'vermilion',
              }
            : undefined,
      }));
    }
    return [];
  }, [props.titleBeats, props.beats, props.pulsePill]);

  const heroSlam = props.heroSlam;
  const heroAt = heroSlam?.at ?? endFrame + 999;
  const heroIn = Boolean(heroSlam) && frame >= heroAt;
  const heroPop = heroIn ? spring({frame: frame - heroAt, fps, config: {damping: 12, stiffness: 205, mass: 0.72}}) : 0;
  const heroGlow = heroIn ? Math.sin(clamp01((frame - heroAt) / 22) * Math.PI) : 0;

  const renderAccentTitle = (title: string, accentWord: string | undefined, accentHex: string) => {
    if (!accentWord || !title.includes(accentWord)) return title;
    const parts = title.split(accentWord);
    return (
      <>
        {parts[0]}
        <span style={{color: accentHex}}>{accentWord}</span>
        {parts.slice(1).join(accentWord)}
      </>
    );
  };

  const openingBackdrop = scene.backdrop
    ? {scrim: 'balancedCenter' as const, ...scene.backdrop}
    : {src: 'ambient:duskGold', kind: 'image' as const, scrim: 'balancedCenter' as const};

  const heroToneHex = resolveToneColor(heroSlam?.tone ?? 'gold');
  const heroSubText = heroSlam?.subTag ?? heroSlam?.subPill;
  const heroKicker = heroSlam?.kicker ?? (normalizedBeats.length === 0 ? defaultEyebrow : undefined);

  return (
    <SceneTransitionRig
      startFrame={startFrame}
      endFrame={endFrame}
      inTransition={scene.inTransition}
      outTransition={scene.outTransition}
      impacts={scene.impacts}
    >
      <FullBleedVisual backdrop={openingBackdrop} startFrame={startFrame} endFrame={endFrame} />

      {/* Ultra-subtle cinematic viewfinder gold corner ticks (zero top oval pill!) */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 20}}>
        <g stroke="rgba(248,212,134,0.34)" strokeWidth={2} fill="none">
          <path d="M 52 88 L 52 52 L 88 52" />
          <path d="M 1832 52 L 1868 52 L 1868 88" />
          <path d="M 52 992 L 52 1028 L 88 1028" />
          <path d="M 1832 1028 L 1868 1028 L 1868 992" />
        </g>
      </svg>

      {/* Sequential Cinema Title Beats (center-staged frameless headlines, zero oval pill boxes) */}
      {normalizedBeats.map((beat, idx) => {
        const hasNext = idx < normalizedBeats.length - 1 || Boolean(heroSlam);
        const nextAt = idx < normalizedBeats.length - 1 ? normalizedBeats[idx + 1].at : heroAt;
        const fadeStart = beat.outAt ?? (hasNext ? Math.max(beat.at + 10, nextAt - 8) : endFrame + 20);
        const outOp = frame < fadeStart ? 1 : 1 - easeInOutCubic(clamp01((frame - fadeStart) / 7));

        if (frame < beat.at || outOp <= 0.01) return null;

        const accent = resolveToneColor(beat.tone ?? 'gold');
        const beatEyebrow = beat.eyebrow ?? (idx === 0 ? defaultEyebrow : undefined);
        const titleSize = resolveOpeningFontSize(beat.title, beat.fontSize);
        const titleAt = beat.leadLine ? beat.at + 6 : beat.at + 2;
        const visualW = measureVisualChars(beat.title);
        const ruleTargetW = Math.round(Math.max(300, Math.min(600, visualW * titleSize * 0.56)));
        const ruleW = Math.round(easeOutQuart(clamp01((frame - (titleAt + 2)) / 14)) * ruleTargetW);

        return (
          <AbsoluteFill
            key={`${beat.at}-${idx}`}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 110px 88px 110px',
              opacity: outOp,
              zIndex: 36 + idx,
              pointerEvents: 'none',
            }}
          >
            {beatEyebrow && (
              <EditorialEyebrow
                frame={frame}
                at={beat.at}
                text={beatEyebrow}
                accent={accent}
                ruleWidth={72}
                fontSize={23}
                style={{marginBottom: 18}}
              />
            )}

            {beat.leadLine && (
              <CurtainTitle
                frame={frame}
                at={beat.at}
                duration={11}
                style={{
                  fontFamily: FONT_BLACK,
                  fontWeight: 900,
                  fontSize: 60,
                  lineHeight: 1.14,
                  color: '#FAF7F0',
                  letterSpacing: '0.04em',
                  textShadow: '0 6px 22px rgba(6, 5, 4, 0.80)',
                  whiteSpace: 'nowrap',
                  marginBottom: 8,
                }}
              >
                {beat.leadLine}
              </CurtainTitle>
            )}

            <CurtainTitle
              frame={frame}
              at={titleAt}
              duration={12}
              style={{
                fontFamily: beat.fontStyle === 'black' ? FONT_BLACK : FONT_SERIF,
                fontWeight: beat.fontStyle === 'black' ? 900 : 700,
                fontSize: titleSize,
                lineHeight: 1.08,
                color: beat.leadLine && !beat.accentWord ? accent : '#FFFBF2',
                letterSpacing: '0.04em',
                textShadow: '0 8px 28px rgba(6, 5, 4, 0.82)',
                whiteSpace: 'nowrap',
              }}
            >
              {renderAccentTitle(beat.title, beat.accentWord, accent)}
            </CurtainTitle>

            {beat.showRule !== false && (
              <div
                style={{
                  width: ruleW,
                  height: 2.5,
                  marginTop: 22,
                  borderRadius: 2,
                  background: `linear-gradient(90deg, transparent, ${accent}CC 28%, #FFF2D2 50%, ${accent}CC 72%, transparent)`,
                }}
              />
            )}

            {beat.subPlate && (
              <div style={{marginTop: 26}}>
                <ArchPlate
                  frame={frame}
                  at={beat.subPlate.at ?? titleAt + 10}
                  text={beat.subPlate.text}
                  surface={beat.subPlate.surface ?? 'obsidian'}
                  accent={resolveToneColor(beat.subPlate.tone ?? beat.tone ?? 'gold')}
                  fontSize={30}
                  strikeAt={beat.subPlate.strikeAt}
                  reserveSpace
                />
              </div>
            )}

            {beat.stamp && (
              <div style={{marginTop: 26}}>
                <OpeningInlineStamp
                  frame={frame}
                  at={beat.stamp.at}
                  text={beat.stamp.text}
                  variant={beat.stamp.variant ?? 'vermilion'}
                  icon={beat.stamp.icon ?? 'none'}
                  tiltDeg={beat.stamp.tiltDeg ?? -2.5}
                />
              </div>
            )}
          </AbsoluteFill>
        );
      })}

      {/* Climactic Hero Title Slam + Frameless Brushed-Gold Eyebrow + 4px Architectural Sub-Plate */}
      {heroSlam && heroIn && (
        <AbsoluteFill
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 110px 88px 110px',
            zIndex: 44,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              opacity: Math.min(1, heroPop * 1.45),
              transform: frame - heroAt > 24 ? undefined : `scale(${lerp(1.30, 1, heroPop).toFixed(4)})`,
            }}
          >
            {heroKicker && (
              <EditorialEyebrow
                frame={frame}
                at={heroAt}
                text={heroKicker}
                accent={heroToneHex}
                ruleWidth={78}
                fontSize={24}
                style={{marginBottom: 20}}
              />
            )}

            <div
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: resolveOpeningFontSize(heroSlam.title, heroSlam.fontSize),
                color: '#FFFBF2',
                letterSpacing: '0.04em',
                lineHeight: 1.08,
                textShadow: '0 10px 32px rgba(6, 5, 4, 0.84)',
                whiteSpace: 'nowrap',
              }}
            >
              {renderAccentTitle(heroSlam.title, heroSlam.accentWord, heroToneHex)}
            </div>

            <div
              style={{
                marginTop: 22,
                width: Math.round(easeOutQuart(clamp01((frame - heroAt - 2) / 16)) * 560),
                height: 3,
                borderRadius: 2,
                background: `linear-gradient(90deg, transparent, ${heroToneHex}CC 28%, #FFF2D2 50%, ${heroToneHex}CC 72%, transparent)`,
              }}
            />

            {heroSubText && (
              <div style={{marginTop: 26}}>
                <ArchPlate
                  frame={frame}
                  at={heroAt + 8}
                  text={heroSubText}
                  surface={heroSlam.subSurface ?? 'bronze'}
                  accent={heroToneHex}
                  fontSize={29}
                  reserveSpace
                />
              </div>
            )}

            {heroSlam.stamp && (
              <div style={{marginTop: 26}}>
                <OpeningInlineStamp
                  frame={frame}
                  at={heroSlam.stamp.at}
                  text={heroSlam.stamp.text}
                  variant={heroSlam.stamp.variant ?? 'vermilion'}
                  icon={heroSlam.stamp.icon ?? 'none'}
                  tiltDeg={heroSlam.stamp.tiltDeg ?? -2.5}
                />
              </div>
            )}

            {heroGlow > 0.02 && (
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '46%',
                  width: 980,
                  height: 300,
                  transform: 'translate(-50%, -50%)',
                  background: `radial-gradient(ellipse at center, ${heroToneHex}36 0%, rgba(255,244,214,0.10) 42%, transparent 72%)`,
                  opacity: heroGlow * 0.85,
                  pointerEvents: 'none',
                  zIndex: -1,
                }}
              />
            )}
          </div>
        </AbsoluteFill>
      )}
    </SceneTransitionRig>
  );
};

/** 02. 暖象牙报刊通稿卡 + 朱砂印章重击 */
export const RenderNewsprintCommunique: React.FC<{scene: NewsprintCommuniqueScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {startFrame, endFrame, props} = scene;
  return (
    <SceneTransitionRig startFrame={startFrame} endFrame={endFrame} inTransition={scene.inTransition} outTransition={scene.outTransition} impacts={scene.impacts}>
      <FullBleedVisual backdrop={scene.backdrop} startFrame={startFrame} endFrame={endFrame} />
      <EditorialHeadline
        frame={frame}
        at={startFrame + 2}
        outAt={endFrame - 10}
        kicker={props.kicker}
        title={props.title}
        accentWord={props.accentWord}
        accentColor={PALETTE.goldBright}
        x={110}
        y={112}
      />
      <MaterialCard
        frame={frame}
        at={props.cardAt}
        outAt={endFrame - 10}
        surface="ivory"
        style={{position: 'absolute', left: 310, top: 318, width: 1300, padding: '42px 52px', zIndex: 34}}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid rgba(24,22,20,0.14)', paddingBottom: 16}}>
          <span style={{fontFamily: FONT_BLACK, fontSize: 24, color: PALETTE.vermilion, letterSpacing: '0.10em'}}>{props.headerTag}</span>
          <span style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, color: PALETTE.inkSoft}}>摘要节选</span>
        </div>
        <div style={{fontFamily: FONT_SERIF, fontSize: 52, color: PALETTE.ink, marginTop: 22, lineHeight: 1.24}}>{props.headline}</div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 14, marginTop: 24}}>
          {props.bodyLines.map((line, i) => (
            <div key={i} style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 28, color: PALETTE.inkSoft, lineHeight: 1.4}}>
              • {line}
            </div>
          ))}
        </div>
      </MaterialCard>
      <EditorialStamp
        frame={frame}
        at={props.stamp.at}
        outAt={endFrame - 10}
        x={1360}
        y={565}
        text={props.stamp.text}
        subtext={props.stamp.subtext}
        variant={props.stamp.variant ?? 'vermilion'}
        icon={props.stamp.icon ?? 'warn'}
        size="lg"
        tiltDeg={-6}
      />
    </SceneTransitionRig>
  );
};

/** 03. 双页暖象牙档案逐字激光对照 + 倾斜蜡印 */
export const RenderArchiveDiff: React.FC<{scene: ArchiveDiffScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {startFrame, endFrame, props} = scene;
  const scanP = clamp01((frame - props.scanAt) / 28);

  return (
    <SceneTransitionRig startFrame={startFrame} endFrame={endFrame} inTransition={scene.inTransition} outTransition={scene.outTransition} impacts={scene.impacts}>
      <FullBleedVisual backdrop={scene.backdrop} startFrame={startFrame} endFrame={endFrame} />
      <EditorialHeadline
        frame={frame}
        at={startFrame + 2}
        outAt={endFrame - 10}
        kicker={props.kicker}
        title={props.title}
        accentWord={props.accentWord}
        accentColor={PALETTE.goldBright}
        x={110}
        y={104}
        fontSize={62}
      />

      <div style={{position: 'absolute', left: 110, top: 282, width: 1700, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 46, zIndex: 35}}>
        {/* Left Historical Ivory Sheet */}
        <MaterialCard frame={frame} at={props.leftSheet.at} outAt={endFrame - 10} surface="ivory" style={{height: 560, padding: '32px 38px', opacity: 0.90}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid rgba(24,22,20,0.12)', paddingBottom: 14}}>
            <span style={{fontFamily: FONT_BLACK, fontSize: 38, color: '#575148'}}>{props.leftSheet.dateLabel}</span>
            <span style={{padding: '5px 16px', borderRadius: 8, background: 'rgba(24,22,20,0.08)', fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, color: '#575148'}}>
              {props.leftSheet.tag}
            </span>
          </div>
          <div
            style={{
              marginTop: 58,
              height: 230,
              borderRadius: 16,
              background: 'rgba(24,22,20,0.06)',
              border: '2px dashed rgba(24,22,20,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT_BLACK,
              fontSize: 44,
              color: '#8F897F',
            }}
          >
            {props.leftSheet.highlightText}
          </div>
          <div style={{marginTop: 46, fontFamily: FONT_SANS, fontWeight: 700, fontSize: 25, color: '#78716C'}}>{props.leftSheet.footnote}</div>
        </MaterialCard>

        {/* Right Highlighted Ivory Sheet */}
        <MaterialCard frame={frame} at={props.rightSheet.at} outAt={endFrame - 10} surface="ivory" style={{height: 560, padding: '32px 38px', border: '2.5px solid #D14334'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid rgba(209,67,52,0.22)', paddingBottom: 14}}>
            <span style={{fontFamily: FONT_BLACK, fontSize: 38, color: PALETTE.vermilion}}>{props.rightSheet.dateLabel}</span>
            <span style={{padding: '5px 18px', borderRadius: 8, background: PALETTE.vermilion, fontFamily: FONT_BLACK, fontSize: 22, color: PALETTE.white}}>
              {props.rightSheet.tag}
            </span>
          </div>
          <div
            style={{
              marginTop: 44,
              padding: '38px 30px',
              borderRadius: 16,
              background: 'rgba(229, 180, 84, 0.14)',
              border: '2px solid #D9B05B',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 26, color: PALETTE.vermilion}}>{props.rightSheet.subLabel}</div>
            <div style={{fontFamily: FONT_BLACK, fontSize: 54, color: PALETTE.ink, marginTop: 10}}>{props.rightSheet.highlightText}</div>
            {scanP > 0 && scanP < 1 && (
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${(scanP * 100).toFixed(1)}%`,
                  width: 6,
                  background: PALETTE.vermilion,
                  boxShadow: '0 0 22px #D14334',
                }}
              />
            )}
          </div>
          <div style={{marginTop: 46, fontFamily: FONT_SANS, fontWeight: 700, fontSize: 25, color: PALETTE.vermilion}}>★ {props.rightSheet.footnote}</div>
        </MaterialCard>
      </div>

      {/* Center diff connector pill */}
      {frame >= props.scanAt && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 472,
            transform: 'translate(-50%, -50%)',
            padding: '10px 26px',
            borderRadius: 999,
            background: PALETTE.ink,
            border: '2px solid #F8D486',
            fontFamily: FONT_BLACK,
            fontSize: 25,
            color: PALETTE.goldBright,
            boxShadow: '0 14px 32px rgba(0,0,0,0.48)',
            zIndex: 42,
            opacity: easeOutCubic(clamp01((frame - props.scanAt) / 10)),
          }}
        >
          {props.centerBadge}
        </div>
      )}

      {props.seal && (
        <EditorialStamp
          frame={frame}
          at={props.seal.at}
          outAt={endFrame - 10}
          x={1360}
          y={675}
          text={props.seal.text}
          subtext={props.seal.subtext}
          variant={props.seal.variant ?? 'vermilion'}
          icon="seal"
          size="lg"
          tiltDeg={-6}
        />
      )}
    </SceneTransitionRig>
  );
};

/** 04. 无框动感大字爆点快切（2–4 秒转折，零方框） */
export const RenderKineticStatement: React.FC<{scene: KineticStatementScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {startFrame, endFrame, props} = scene;
  const pop = spring({frame: Math.max(0, frame - startFrame), fps, config: {damping: 12, stiffness: 190, mass: 0.72}});
  const accent = resolveToneColor(props.accentTone ?? 'gold');

  return (
    <SceneTransitionRig startFrame={startFrame} endFrame={endFrame} inTransition={scene.inTransition} outTransition={scene.outTransition} impacts={scene.impacts}>
      <FullBleedVisual backdrop={scene.backdrop} startFrame={startFrame} endFrame={endFrame} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 36,
          paddingBottom: 56,
        }}
      >
        {props.eyebrow && (
          <div style={{fontFamily: FONT_BLACK, fontSize: 32, color: accent, letterSpacing: '0.24em', marginBottom: 14, opacity: clamp01((frame - startFrame) / 10)}}>
            {props.eyebrow}
          </div>
        )}
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 102,
            color: PALETTE.white,
            letterSpacing: '0.05em',
            lineHeight: 1.12,
            textAlign: 'center',
            textShadow: '0 8px 30px rgba(0,0,0,0.75)',
            transform: frame - startFrame > 22 ? undefined : `scale(${lerp(1.24, 1, pop).toFixed(4)})`,
          }}
        >
          {props.bigLine1}
        </div>
        {props.bigLine2 && (
          <div
            style={{
              fontFamily: FONT_BLACK,
              fontSize: 78,
              color: accent,
              letterSpacing: '0.04em',
              marginTop: 12,
              textShadow: '0 6px 24px rgba(0,0,0,0.68)',
            }}
          >
            {props.bigLine2}
          </div>
        )}
        {props.subPills && props.subPills.length > 0 && (
          <div style={{display: 'flex', gap: 20, marginTop: 34}}>
            {props.subPills.map((p, i) => (
              <EditorialPill key={i} frame={frame} at={p.at} outAt={endFrame - 10} surface={p.surface} icon={p.icon} label={p.label} accent={accent} fontSize={30} />
            ))}
          </div>
        )}
      </div>
    </SceneTransitionRig>
  );
};

/** 05. 无框发光棱镜分叉光带（直接贴合立交路网/城市实景，告别巨型暗框） */
export const RenderPrismForkRibbons: React.FC<{scene: PrismForkRibbonsScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {startFrame, endFrame, props} = scene;
  const forkP = easeOutQuart(clamp01((frame - props.forkAt) / 26));
  const upColor = resolveToneColor(props.upperBranch.tone ?? 'jade');
  const loColor = resolveToneColor(props.lowerBranch.tone ?? 'vermilion');

  return (
    <SceneTransitionRig startFrame={startFrame} endFrame={endFrame} inTransition={scene.inTransition} outTransition={scene.outTransition} impacts={scene.impacts}>
      <FullBleedVisual backdrop={scene.backdrop} startFrame={startFrame} endFrame={endFrame} />
      <EditorialHeadline
        frame={frame}
        at={startFrame + 2}
        outAt={endFrame - 10}
        kicker={props.kicker}
        title={props.title}
        accentWord={props.accentWord}
        accentColor={PALETTE.goldBright}
        x={110}
        y={108}
      />

      {/* Frameless glowing prism ribbons */}
      <svg width={1920} height={600} viewBox="0 0 1920 600" style={{position: 'absolute', left: 0, top: 270, zIndex: 34, pointerEvents: 'none'}}>
        <defs>
          <linearGradient id="xt65-forkUp" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={PALETTE.goldBright} />
            <stop offset="100%" stopColor={upColor} />
          </linearGradient>
          <linearGradient id="xt65-forkLo" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={PALETTE.goldBright} />
            <stop offset="100%" stopColor={loColor} />
          </linearGradient>
        </defs>
        <path
          d="M 520 300 C 760 300, 860 155, 1140 155"
          fill="none"
          stroke="url(#xt65-forkUp)"
          strokeWidth={11}
          strokeLinecap="round"
          strokeDasharray={760}
          strokeDashoffset={760 * (1 - forkP)}
        />
        <path
          d="M 520 300 C 760 300, 860 445, 1140 445"
          fill="none"
          stroke="url(#xt65-forkLo)"
          strokeWidth={11}
          strokeLinecap="round"
          strokeDasharray={760}
          strokeDashoffset={760 * (1 - forkP)}
        />
        {forkP > 0.7 && (
          <>
            <circle cx={1140} cy={155} r={11} fill={upColor} stroke="#FFF" strokeWidth={3.5} />
            <circle cx={1140} cy={445} r={11} fill={loColor} stroke="#FFF" strokeWidth={3.5} />
          </>
        )}
      </svg>

      {/* Left Origin Warm Ivory Pill */}
      <MaterialCard
        frame={frame}
        at={startFrame + 4}
        outAt={endFrame - 10}
        surface="ivory"
        style={{position: 'absolute', left: 160, top: 486, width: 370, padding: '26px 32px', textAlign: 'center', zIndex: 36}}
      >
        <div style={{fontFamily: FONT_BLACK, fontSize: 66, color: PALETTE.ink, lineHeight: 1.05}}>{props.originLabel}</div>
        {props.originSub && (
          <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 25, color: PALETTE.goldDeep, marginTop: 6}}>{props.originSub}</div>
        )}
      </MaterialCard>

      {/* Upper Jade Branch Card */}
      <MaterialCard
        frame={frame}
        at={props.upperBranch.at}
        outAt={endFrame - 10}
        surface="jade"
        style={{position: 'absolute', left: 1165, top: 348, width: 610, padding: '26px 34px', zIndex: 36}}
      >
        <div style={{fontFamily: FONT_BLACK, fontSize: 42, color: PALETTE.white}}>{props.upperBranch.title}</div>
        <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 25, color: PALETTE.jadeSoft, marginTop: 8}}>{props.upperBranch.sub}</div>
      </MaterialCard>

      {/* Lower Vermilion Branch Card */}
      <MaterialCard
        frame={frame}
        at={props.lowerBranch.at}
        outAt={endFrame - 10}
        surface="vermilion"
        style={{position: 'absolute', left: 1165, top: 636, width: 610, padding: '26px 34px', zIndex: 36}}
      >
        <div style={{fontFamily: FONT_BLACK, fontSize: 42, color: PALETTE.white}}>{props.lowerBranch.title}</div>
        <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 25, color: PALETTE.vermilionSoft, marginTop: 8}}>{props.lowerBranch.sub}</div>
      </MaterialCard>
    </SceneTransitionRig>
  );
};

/** 06. 暖象牙杂志专题开篇卡（无卡通头像纯编辑排版） */
export const RenderHostMagazineCard: React.FC<{scene: HostMagazineCardScene; brand: BrandProfile}> = ({scene, brand}) => {
  const frame = useCurrentFrame();
  const {startFrame, endFrame, props} = scene;
  const surface = props.surface ?? 'ivory';
  const mat = MATERIAL_STYLES[surface];
  const headline = props.name || brand.name || '本期深度拆解';
  const eyebrow = props.eyebrow ?? 'SPECIAL REPORT · 本期专题';

  return (
    <SceneTransitionRig startFrame={startFrame} endFrame={endFrame} inTransition={scene.inTransition} outTransition={scene.outTransition} impacts={scene.impacts}>
      <FullBleedVisual backdrop={scene.backdrop} startFrame={startFrame} endFrame={endFrame} />
      <MaterialCard
        frame={frame}
        at={startFrame + 3}
        outAt={endFrame - 10}
        surface={surface}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -52%)',
          minWidth: 940,
          maxWidth: 1280,
          padding: '44px 58px 44px 52px',
          display: 'flex',
          alignItems: 'stretch',
          gap: 34,
          zIndex: 38,
        }}
      >
        {/* Left Champagne-Gold & Vermilion Editorial Spine */}
        <div
          style={{
            width: 8,
            borderRadius: 999,
            background: 'linear-gradient(180deg, #D14334 0%, #C99A44 62%, rgba(201,154,68,0.28) 100%)',
            flexShrink: 0,
          }}
        />
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 16}}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24}}>
            <span
              style={{
                padding: '7px 20px',
                borderRadius: 999,
                background: PALETTE.vermilion,
                fontFamily: FONT_BLACK,
                fontSize: 22,
                color: PALETTE.white,
                letterSpacing: '0.04em',
                whiteSpace: 'nowrap',
              }}
            >
              {props.rolePill}
            </span>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 21,
                letterSpacing: '0.12em',
                color: mat.isLight ? PALETTE.goldDeep : PALETTE.goldBright,
                whiteSpace: 'nowrap',
              }}
            >
              {eyebrow}
            </span>
          </div>
          <div style={{fontFamily: FONT_SERIF, fontSize: 58, lineHeight: 1.16, color: mat.textMain, letterSpacing: '0.02em'}}>
            {headline}
          </div>
          <div
            style={{
              width: '100%',
              height: 1.5,
              background: mat.isLight
                ? 'linear-gradient(90deg, rgba(196,154,68,0.68), rgba(196,154,68,0.10))'
                : 'linear-gradient(90deg, rgba(248,212,134,0.52), rgba(248,212,134,0.08))',
            }}
          />
          <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 29, lineHeight: 1.36, color: mat.isLight ? PALETTE.inkSoft : mat.textSub}}>
            {props.subtitle}
          </div>
        </div>
      </MaterialCard>
    </SceneTransitionRig>
  );
};

/** 07. 多材质编号横幅（暖象牙 + 矿物翡翠 + 烟熏古铜交替，右侧留白给实景建筑） */
export const RenderMaterialBanners: React.FC<{scene: MaterialBannersScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {startFrame, endFrame, props} = scene;
  const accent = resolveToneColor(props.accentTone ?? 'gold');

  return (
    <SceneTransitionRig startFrame={startFrame} endFrame={endFrame} inTransition={scene.inTransition} outTransition={scene.outTransition} impacts={scene.impacts}>
      <FullBleedVisual backdrop={scene.backdrop} startFrame={startFrame} endFrame={endFrame} />
      <EditorialHeadline
        frame={frame}
        at={startFrame + 2}
        outAt={endFrame - 10}
        kicker={props.kicker}
        title={props.title}
        accentWord={props.accentWord}
        accentColor={accent}
        x={110}
        y={112}
      />

      <div style={{position: 'absolute', left: 110, top: 312, width: 1080, display: 'flex', flexDirection: 'column', gap: 26, zIndex: 36}}>
        {props.items.map((item, idx) => {
          const mat = MATERIAL_STYLES[item.surface];
          const numBg = mat.isLight ? PALETTE.ink : PALETTE.goldBright;
          const numColor = mat.isLight ? PALETTE.goldBright : PALETTE.ink;

          const renderItemTitle = () => {
            if (!item.accentWord || !item.title.includes(item.accentWord)) return item.title;
            const parts = item.title.split(item.accentWord);
            return (
              <>
                {parts[0]}
                <span style={{color: mat.isLight ? PALETTE.vermilion : PALETTE.goldBright}}>{item.accentWord}</span>
                {parts.slice(1).join(item.accentWord)}
              </>
            );
          };

          return (
            <MaterialCard key={idx} frame={frame} at={item.at} outAt={endFrame - 10} surface={item.surface} style={{padding: '30px 38px'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 28}}>
                <div
                  style={{
                    width: 78,
                    height: 78,
                    borderRadius: 18,
                    background: numBg,
                    color: numColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT_BLACK,
                    fontSize: 36,
                    flexShrink: 0,
                  }}
                >
                  {item.num}
                </div>
                <div>
                  <div style={{fontFamily: FONT_BLACK, fontSize: 44, color: mat.textMain, lineHeight: 1.15}}>{renderItemTitle()}</div>
                  <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 26, color: mat.textSub, marginTop: 8}}>{item.sub}</div>
                </div>
              </div>
            </MaterialCard>
          );
        })}
      </div>
    </SceneTransitionRig>
  );
};
