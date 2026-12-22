import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {
  BrandProfile,
  BrassBalanceScaleScene,
  DualCitySparkHudScene,
  EconomistLadder3DScene,
  FramelessFloorLaserScene,
  IvoryMagazineOutroScene,
  ThreeMaterialPillarsScene,
} from '../types/episode';
import {BrassBalanceScaleWidget, EconomistLadderChart3D} from '../components/DataVisuals';
import {
  EditorialHeadline,
  EditorialPill,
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
  easeOutQuart,
  lerp,
  resolveToneColor,
} from '../components/DesignSystem';

/** 15. 全幅无遮挡双城/双轨分屏 + 底角紧致宝石感曲线 HUD（仅 248px 高，让 70%+ 实景充分呼吸） */
export const RenderDualCitySparkHud: React.FC<{scene: DualCitySparkHudScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {startFrame, endFrame, props} = scene;
  const leftP = easeOutQuart(clamp01((frame - props.leftHud.at) / 28));
  const rightP = easeOutQuart(clamp01((frame - props.rightHud.at) / 28));
  const upPath = 'M 16 122 C 160 116, 260 90, 390 68 C 495 50, 575 34, 638 22';
  const downPath = 'M 16 26 C 170 36, 275 68, 405 94 C 505 112, 575 124, 638 132';

  const leftLine = props.leftHud.direction === 'up' ? upPath : downPath;
  const rightLine = props.rightHud.direction === 'up' ? upPath : downPath;

  return (
    <SceneTransitionRig startFrame={startFrame} endFrame={endFrame} inTransition={scene.inTransition} outTransition={scene.outTransition} impacts={scene.impacts}>
      <div style={{position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', overflow: 'hidden'}}>
        <div style={{position: 'relative', overflow: 'hidden', borderRight: '3px solid rgba(248,212,134,0.52)'}}>
          <FullBleedVisual backdrop={props.leftBackdrop} startFrame={startFrame} endFrame={endFrame} />
        </div>
        <div style={{position: 'relative', overflow: 'hidden'}}>
          <FullBleedVisual backdrop={props.rightBackdrop} startFrame={startFrame} endFrame={endFrame} />
        </div>
      </div>

      {/* Left Top Header */}
      <div style={{position: 'absolute', left: 96, top: 118, zIndex: 38}}>
        <div style={{fontFamily: FONT_SERIF, fontSize: 60, color: PALETTE.white, textShadow: '0 4px 16px rgba(0,0,0,0.72)'}}>{props.leftTitle}</div>
        <div style={{display: 'flex', gap: 14, marginTop: 14}}>
          {props.leftPills.map((p, i) => (
            <EditorialPill
              key={i}
              frame={frame}
              at={p.at}
              outAt={endFrame - 10}
              surface={p.surface}
              icon={p.icon}
              label={p.label}
              accent={p.surface === 'jade' ? PALETTE.jadeBright : PALETTE.goldBright}
              fontSize={27}
            />
          ))}
        </div>
      </div>

      {/* Right Top Header */}
      {frame >= props.rightAt && (
        <div style={{position: 'absolute', right: 96, top: 118, textAlign: 'right', zIndex: 38}}>
          <div style={{fontFamily: FONT_SERIF, fontSize: 56, color: PALETTE.vermilionSoft, textShadow: '0 4px 16px rgba(0,0,0,0.72)'}}>{props.rightTitle}</div>
          <div style={{display: 'flex', justifyContent: 'flex-end', gap: 14, marginTop: 14}}>
            {props.rightPills.map((p, i) => (
              <EditorialPill
                key={i}
                frame={frame}
                at={p.at}
                outAt={endFrame - 10}
                surface={p.surface}
                icon={p.icon}
                label={p.label}
                accent={PALETTE.vermilionBright}
                fontSize={27}
              />
            ))}
          </div>
        </div>
      )}

      {/* Center Warm Ivory Divider Badge */}
      {frame >= props.centerBadge.at && (
        <div style={{position: 'absolute', left: '50%', top: '52%', transform: 'translate(-50%, -50%)', zIndex: 42}}>
          <MaterialCard frame={frame} at={props.centerBadge.at} outAt={endFrame - 10} surface="ivory" style={{padding: '16px 38px', borderRadius: 999, border: '2.5px solid #D9B05B'}}>
            <span style={{fontFamily: FONT_BLACK, fontSize: 34, color: PALETTE.ink}}>{props.centerBadge.label}</span>
          </MaterialCard>
        </div>
      )}

      {/* Compact Bottom-Left Jade Spark HUD */}
      <MaterialCard
        frame={frame}
        at={props.leftHud.at}
        outAt={endFrame - 10}
        surface="jade"
        style={{position: 'absolute', left: 96, bottom: 122, width: 720, height: 248, padding: '22px 28px', zIndex: 36}}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span style={{fontFamily: FONT_BLACK, fontSize: 30, color: PALETTE.white}}>{props.leftHud.title}</span>
          <span style={{fontFamily: FONT_BLACK, fontSize: 26, color: PALETTE.jadeBright}}>{props.leftHud.trendLabel}</span>
        </div>
        <svg width={664} height={154} viewBox="0 0 664 154" style={{marginTop: 8}}>
          <defs>
            <linearGradient id="xt65-sparkL" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34D399" stopOpacity={0.38} />
              <stop offset="100%" stopColor="#34D399" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <path d={`${leftLine} L 638 144 L 16 144 Z`} fill="url(#xt65-sparkL)" opacity={leftP} />
          <path d={leftLine} fill="none" stroke="#5EEAD4" strokeWidth={6} strokeLinecap="round" strokeDasharray={720} strokeDashoffset={720 * (1 - leftP)} />
          {leftP > 0.7 && <circle cx={638} cy={props.leftHud.direction === 'up' ? 22 : 132} r={9} fill="#5EEAD4" stroke="#FFF" strokeWidth={3} />}
        </svg>
      </MaterialCard>

      {/* Compact Bottom-Right Vermilion Spark HUD */}
      {frame >= props.rightHud.at && (
        <MaterialCard
          frame={frame}
          at={props.rightHud.at}
          outAt={endFrame - 10}
          surface="vermilion"
          style={{position: 'absolute', right: 96, bottom: 122, width: 720, height: 248, padding: '22px 28px', zIndex: 36}}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <span style={{fontFamily: FONT_BLACK, fontSize: 30, color: PALETTE.white}}>{props.rightHud.title}</span>
            <span style={{fontFamily: FONT_BLACK, fontSize: 26, color: PALETTE.vermilionBright}}>{props.rightHud.trendLabel}</span>
          </div>
          <svg width={664} height={154} viewBox="0 0 664 154" style={{marginTop: 8}}>
            <defs>
              <linearGradient id="xt65-sparkR" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F26457" stopOpacity={0.34} />
                <stop offset="100%" stopColor="#F26457" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <path d={`${rightLine} L 638 146 L 16 146 Z`} fill="url(#xt65-sparkR)" opacity={rightP} />
            <path d={rightLine} fill="none" stroke="#F26457" strokeWidth={6} strokeLinecap="round" strokeDasharray={720} strokeDashoffset={720 * (1 - rightP)} />
            {rightP > 0.7 && <circle cx={638} cy={props.rightHud.direction === 'up' ? 22 : 132} r={9} fill="#F26457" stroke="#FFF" strokeWidth={3} />}
          </svg>
        </MaterialCard>
      )}
    </SceneTransitionRig>
  );
};

/** 16. 实景直叠无框金色着陆轨迹 + 全宽翡翠激光底线横梁（矢量盾牌，无模糊 Emoji） */
export const RenderFramelessFloorLaser: React.FC<{scene: FramelessFloorLaserScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {startFrame, endFrame, props} = scene;
  const shieldP = easeOutQuart(clamp01((frame - startFrame) / 14));
  const curveP = easeOutQuart(clamp01((frame - props.curveAt) / 34));
  const ceilP = easeOutQuart(clamp01((frame - props.ceilingAt) / 16));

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
        accentColor={PALETTE.jadeBright}
        x={110}
        y={108}
      />

      {frame >= props.ceilingAt && (
        <div style={{position: 'absolute', right: 110, top: 288, zIndex: 38}}>
          <EditorialPill
            frame={frame}
            at={props.ceilingAt}
            outAt={endFrame - 10}
            surface="vermilion"
            icon="✕"
            label={props.ceilingPill}
            accent={PALETTE.goldBright}
            fontSize={32}
          />
        </div>
      )}

      <svg
        width={1920}
        height={440}
        viewBox="0 0 1920 440"
        style={{position: 'absolute', left: 0, top: 500, opacity: shieldP * (1 - clamp01((frame - (endFrame - 10)) / 10)), zIndex: 36, pointerEvents: 'none'}}
      >
        {ceilP > 0 && (
          <line x1={110} y1={22} x2={1810} y2={22} stroke="rgba(242,100,87,0.72)" strokeWidth={3.5} strokeDasharray="16 12" opacity={ceilP} />
        )}
        <path
          d="M 120 110 C 420 124, 650 264, 980 282 C 1260 294, 1520 282, 1780 280"
          fill="none"
          stroke={PALETTE.goldBright}
          strokeWidth={9}
          strokeLinecap="round"
          strokeDasharray={1800}
          strokeDashoffset={1800 * (1 - curveP)}
        />
        {curveP > 0.65 && (
          <g opacity={clamp01((curveP - 0.65) / 0.35)}>
            <circle cx={1780} cy={280} r={14} fill={PALETTE.goldBright} stroke="#FFF" strokeWidth={4} />
            <rect x={1440} y={198} width={316} height={58} rx={14} fill="rgba(24,20,16,0.86)" stroke={PALETTE.goldBright} strokeWidth={2} />
            <text x={1598} y={238} textAnchor="middle" fill={PALETTE.goldBright} fontFamily={FONT_BLACK} fontSize={30}>
              {props.landingPill}
            </text>
          </g>
        )}

        <rect x={110} y={306} width={1700} height={14} rx={7} fill="#34D399" />
        <rect x={110} y={320} width={1700} height={86} rx={16} fill="rgba(14,44,36,0.90)" stroke="#34D399" strokeWidth={2} />
        <g transform="translate(534, 344)">
          <path
            d="M 18 2 L 34 8 L 34 20 C 34 29 27 36 18 39 C 9 36 2 29 2 20 L 2 8 Z"
            fill="rgba(52,211,153,0.22)"
            stroke="#34D399"
            strokeWidth={2.8}
            strokeLinejoin="round"
          />
          <path d="M 11 20 L 16 25 L 26 14" fill="none" stroke={PALETTE.goldBright} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <text x={984} y={376} textAnchor="middle" fill="#BFF2DF" fontFamily={FONT_BLACK} fontSize={36}>
          {props.floorLabel}
        </text>
      </svg>
    </SceneTransitionRig>
  );
};

/** 17. 《经济学人》风暖象牙纸卡 3D 阶梯柱状图 */
export const RenderEconomistLadder3D: React.FC<{scene: EconomistLadder3DScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {startFrame, endFrame, props} = scene;
  return (
    <SceneTransitionRig startFrame={startFrame} endFrame={endFrame} inTransition={scene.inTransition} outTransition={scene.outTransition} impacts={scene.impacts}>
      <FullBleedVisual backdrop={scene.backdrop} startFrame={startFrame} endFrame={endFrame} />
      <EditorialHeadline
        frame={frame}
        at={startFrame + 2}
        outAt={endFrame - 10}
        title={props.title}
        accentWord={props.accentWord}
        accentColor={resolveToneColor(props.accentTone ?? 'vermilion')}
        x={110}
        y={104}
        fontSize={62}
      />
      <EconomistLadderChart3D frame={frame} startAt={startFrame + 4} outAt={endFrame - 10} config={props} />
    </SceneTransitionRig>
  );
};

/** 18. 无框拉丝黄铜物理倾斜平衡天平 */
export const RenderBrassBalanceScale: React.FC<{scene: BrassBalanceScaleScene}> = ({scene}) => {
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
        y={104}
      />

      {props.topPills && props.topPills.length > 0 && (
        <div style={{position: 'absolute', left: 110, top: 264, display: 'flex', gap: 14, zIndex: 36}}>
          {props.topPills.map((p, i) => (
            <EditorialPill
              key={i}
              frame={frame}
              at={p.at}
              outAt={endFrame - 10}
              surface={p.surface}
              label={p.label}
              accent={p.surface === 'vermilion' ? PALETTE.vermilionBright : PALETTE.goldBright}
              fontSize={28}
            />
          ))}
        </div>
      )}

      {props.warningPill && frame >= props.warningPill.at && (
        <div
          style={{
            position: 'absolute',
            left: 180,
            top: 366,
            padding: '15px 30px',
            borderRadius: 14,
            background: 'rgba(130, 26, 20, 0.90)',
            border: '2px solid #F26457',
            fontFamily: FONT_BLACK,
            fontSize: 32,
            color: '#FFE8E5',
            zIndex: 42,
            opacity: easeOutQuart(clamp01((frame - props.warningPill.at) / 14)),
          }}
        >
          ✕ {props.warningPill.label}
        </div>
      )}

      <BrassBalanceScaleWidget frame={frame} startAt={startFrame + 6} outAt={endFrame - 10} config={props} />
    </SceneTransitionRig>
  );
};

/** 19. 三材质（象牙 + 古铜 + 翡翠）承重柱托起暖象牙横梁 */
export const RenderThreeMaterialPillars: React.FC<{scene: ThreeMaterialPillarsScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {startFrame, endFrame, props} = scene;
  const defaultSurfaces: Array<'ivory' | 'bronze' | 'jade'> = ['ivory', 'bronze', 'jade'];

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
      />

      {props.topRightPills && props.topRightPills.length > 0 && (
        <div style={{position: 'absolute', right: 110, top: 142, display: 'flex', gap: 16, zIndex: 36}}>
          {props.topRightPills.map((p, i) => (
            <EditorialPill
              key={i}
              frame={frame}
              at={p.at}
              outAt={endFrame - 10}
              surface={p.surface}
              icon={p.icon ?? '★'}
              label={p.label}
              accent={p.surface === 'jade' ? PALETTE.jadeBright : PALETTE.goldBright}
              fontSize={29}
            />
          ))}
        </div>
      )}

      {/* Top Warm Champagne Ivory Beam */}
      <MaterialCard
        frame={frame}
        at={props.beamAt}
        outAt={endFrame - 10}
        surface="ivory"
        style={{
          position: 'absolute',
          left: 110,
          top: 438,
          width: 1700,
          height: 118,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '2.5px solid #D9B05B',
          zIndex: 37,
        }}
      >
        <span style={{fontFamily: FONT_SERIF, fontSize: 56, color: PALETTE.ink, letterSpacing: '0.06em'}}>{props.beamTitle}</span>
      </MaterialCard>

      {/* 3 Contrasting Material Load-Bearing Pillars */}
      <div style={{position: 'absolute', left: 110, top: 594, width: 1700, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32, zIndex: 36}}>
        {props.pillars.map((p, idx) => {
          const surface = p.surface ?? defaultSurfaces[idx];
          const mat = MATERIAL_STYLES[surface];
          const numColor = surface === 'jade' ? PALETTE.jadeBright : PALETTE.gold;
          return (
            <MaterialCard key={p.num} frame={frame} at={p.at} outAt={endFrame - 10} surface={surface} style={{height: 304, padding: '40px 28px', textAlign: 'center'}}>
              <div style={{fontFamily: FONT_BLACK, fontSize: 32, color: numColor}}>{p.num}</div>
              <div style={{fontFamily: FONT_BLACK, fontSize: 48, color: mat.textMain, marginTop: 18}}>{p.title}</div>
              <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 25, color: mat.isLight ? PALETTE.teal : mat.textSub, marginTop: 14}}>{p.sub}</div>
            </MaterialCard>
          );
        })}
      </div>
    </SceneTransitionRig>
  );
};

/** 20. 暖象牙杂志落版片尾（双栏编辑排版：左栏预告与模拟点击互动 + 右栏烟熏古铜杂志核心结论卡） */
export const RenderIvoryMagazineOutro: React.FC<{scene: IvoryMagazineOutroScene; brand: BrandProfile}> = ({scene, brand}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {startFrame, endFrame, props} = scene;

  const summary = props.summaryCard ?? props.fallbackRightCard;
  const summaryPoints = summary?.points?.filter(Boolean) ?? [];
  const closingText = props.closingNote ?? brand.tagline ?? '用常识看懂数据 · 帮你做理性判断';
  const optionalBrandName = brand.name?.trim();

  const cursorStart = props.ctaButton.clickAt - 28;
  const cursorP = easeInOutCubic(clamp01((frame - cursorStart) / 28));
  const clicked = frame >= props.ctaButton.clickAt;
  const clickBump = clicked ? spring({frame: frame - props.ctaButton.clickAt, fps, config: {damping: 10, stiffness: 240, mass: 0.6}}) : 0;

  return (
    <SceneTransitionRig startFrame={startFrame} endFrame={endFrame} inTransition={scene.inTransition} outTransition={scene.outTransition} impacts={scene.impacts}>
      <FullBleedVisual
        backdrop={scene.backdrop ?? {src: 'ambient:lightIvory', kind: 'image', scrim: 'lightOutro'}}
        startFrame={startFrame}
        endFrame={endFrame}
      />

      {/* Left Column: Editorial Headline (aligned with Right Card top = 104) */}
      <EditorialHeadline
        frame={frame}
        at={startFrame + 3}
        kicker={props.kicker}
        title={props.title}
        accentWord={props.accentWord}
        accentColor={PALETTE.vermilion}
        x={110}
        y={104}
        fontSize={64}
        serif
        darkInk
      />

      {/* Left Warm Ivory Preview Card */}
      <MaterialCard
        frame={frame}
        at={props.previewCard.at}
        surface="ivory"
        style={{position: 'absolute', left: 110, top: 326, width: 1020, padding: '34px 40px', zIndex: 36}}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 20}}>
          <span style={{fontFamily: FONT_BLACK, fontSize: 34, color: PALETTE.ink}}>{props.previewCard.title}</span>
          <span
            style={{
              padding: '7px 20px',
              borderRadius: 999,
              background: 'rgba(209,67,52,0.12)',
              border: '1px solid rgba(209,67,52,0.38)',
              fontFamily: FONT_BLACK,
              fontSize: 22,
              color: PALETTE.vermilion,
              whiteSpace: 'nowrap',
            }}
          >
            • {props.previewCard.badge}
          </span>
        </div>
        <div
          style={{
            width: '100%',
            height: 1.5,
            background: 'linear-gradient(90deg, rgba(182,152,98,0.42), rgba(182,152,98,0.08))',
            marginTop: 18,
          }}
        />
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 22}}>
          {props.previewCard.items.map((it, idx) => (
            <EditorialPill
              key={idx}
              frame={frame}
              at={props.previewCard.at + 6 + idx * 8}
              surface={it.surface}
              icon="✓"
              label={it.label}
              accent={it.surface === 'jade' ? PALETTE.jadeBright : PALETTE.goldBright}
              fontSize={26}
            />
          ))}
        </div>
      </MaterialCard>

      {/* Interactive CTA Button + Secondary Pill */}
      <div style={{position: 'absolute', left: 110, top: 616, width: 1020, display: 'flex', alignItems: 'center', gap: 22, zIndex: 40}}>
        {frame >= props.ctaButton.at && (
          <div
            style={{
              padding: '19px 44px',
              borderRadius: 999,
              background: clicked ? 'linear-gradient(135deg, #1F9D78, #127457)' : 'linear-gradient(135deg, #D14334, #9E2419)',
              border: '2px solid rgba(255,255,255,0.72)',
              boxShadow: clicked ? '0 14px 36px rgba(31,157,120,0.34)' : '0 14px 36px rgba(209,67,52,0.34)',
              fontFamily: FONT_BLACK,
              fontSize: 33,
              color: PALETTE.white,
              transform: clicked ? `scale(${lerp(0.92, 1.0, clickBump).toFixed(4)})` : undefined,
              whiteSpace: 'nowrap',
            }}
          >
            {clicked ? props.ctaButton.afterLabel : props.ctaButton.beforeLabel}
          </div>
        )}
        {props.ctaButton.secondaryPill && (
          <EditorialPill
            frame={frame}
            at={props.ctaButton.at + 12}
            surface="ivory"
            label={props.ctaButton.secondaryPill}
            accent={PALETTE.amber}
            fontSize={26}
          />
        )}
      </div>

      {/* Simulated Cursor sweeping in to click CTA */}
      {frame >= cursorStart && frame < props.ctaButton.clickAt + 28 && (
        <svg
          width={42}
          height={42}
          viewBox="0 0 42 42"
          style={{
            position: 'absolute',
            left: lerp(540, 312, cursorP),
            top: lerp(756, 658, cursorP),
            zIndex: 52,
            opacity: 1 - clamp01((frame - (props.ctaButton.clickAt + 14)) / 14),
            filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.32))',
            pointerEvents: 'none',
          }}
        >
          <path d="M 6 4 L 34 20 L 20 23 L 15 36 Z" fill="#181614" stroke="#FFFDF8" strokeWidth={2.5} strokeLinejoin="round" />
        </svg>
      )}

      {/* Editorial Closing Baseline (horizontally aligned with Right Card footer colophon) */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 778,
          width: 1020,
          paddingTop: 24,
          borderTop: '1.5px solid rgba(24,22,20,0.16)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
          zIndex: 36,
          opacity: clamp01((frame - startFrame - 10) / 14),
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 18, minWidth: 0}}>
          <div
            style={{
              width: 13,
              height: 13,
              transform: 'rotate(45deg)',
              background: PALETTE.goldDeep,
              borderRadius: 2,
              flexShrink: 0,
            }}
          />
          {optionalBrandName && (
            <>
              <span style={{fontFamily: FONT_SERIF, fontSize: 38, color: PALETTE.ink, whiteSpace: 'nowrap'}}>{optionalBrandName}</span>
              <div style={{width: 1.5, height: 28, background: 'rgba(24,22,20,0.22)', flexShrink: 0}} />
            </>
          )}
          <span
            style={{
              fontFamily: optionalBrandName ? FONT_SANS : FONT_SERIF,
              fontWeight: 700,
              fontSize: optionalBrandName ? 27 : 36,
              color: optionalBrandName ? PALETTE.inkSoft : PALETTE.ink,
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            {closingText}
          </span>
        </div>
        <span
          style={{
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 19,
            color: PALETTE.goldDeep,
            letterSpacing: '0.14em',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          理性研判 · 持续追踪
        </span>
      </div>

      {/* Right Column: Smoked-Bronze Editorial Takeaway Card (top: 104, height: 764 => bottom: 868) */}
      <MaterialCard
        frame={frame}
        at={startFrame + 6}
        surface="bronze"
        style={{
          position: 'absolute',
          right: 110,
          top: 104,
          width: 620,
          height: 764,
          padding: '46px 46px 34px 46px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflow: 'hidden',
          zIndex: 38,
        }}
      >
        {/* Subtle Editorial Architectural Ring Watermark */}
        <svg
          width={280}
          height={280}
          viewBox="0 0 280 280"
          style={{position: 'absolute', right: -64, top: -64, opacity: 0.14, pointerEvents: 'none'}}
        >
          <circle cx={140} cy={140} r={120} fill="none" stroke="#F8D486" strokeWidth={1.5} strokeDasharray="6 6" />
          <circle cx={140} cy={140} r={82} fill="none" stroke="#F8D486" strokeWidth={1.2} />
          <path d="M 140 12 L 140 268 M 12 140 L 268 140" stroke="#F8D486" strokeWidth={1} opacity={0.6} />
        </svg>

        {/* Top Eyebrow */}
        <div>
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <span style={{width: 9, height: 9, borderRadius: 2, transform: 'rotate(45deg)', background: PALETTE.goldBright}} />
            <span style={{fontFamily: FONT_BLACK, fontSize: 22, color: PALETTE.goldBright, letterSpacing: '0.16em'}}>
              {summary?.eyebrow ?? 'KEY TAKEAWAY'}
            </span>
          </div>
          <div style={{width: '100%', height: 1, background: 'rgba(248,212,134,0.24)', marginTop: 20}} />
        </div>

        {/* Center Hero Quote + Subtext */}
        <div style={{display: 'flex', flexDirection: 'column'}}>
          <div style={{display: 'flex', alignItems: 'stretch', gap: 22}}>
            <div
              style={{
                width: 4.5,
                borderRadius: 999,
                background: 'linear-gradient(180deg, #F8D486 0%, #D14334 100%)',
                flexShrink: 0,
              }}
            />
            <div style={{fontFamily: FONT_SERIF, fontSize: 48, color: PALETTE.white, lineHeight: 1.34, letterSpacing: '0.02em', whiteSpace: 'pre-line'}}>
              {summary?.quote ?? '看清真实信号\n做出理性决策'}
            </div>
          </div>
          <div style={{width: 88, height: 3.5, background: PALETTE.goldBright, marginTop: 28, borderRadius: 2}} />
          <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 25, color: '#E5CFA3', marginTop: 20, lineHeight: 1.54}}>
            {summary?.sub ?? '后续关键政策与数据变化 持续为您拆解'}
          </div>
        </div>

        {/* Bottom Structured Points & Colophon */}
        <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
          {summaryPoints.length > 0 && (
            <div style={{display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 8}}>
              {summaryPoints.slice(0, 3).map((pt, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '11px 18px',
                    borderRadius: 12,
                    background: 'rgba(248,212,134,0.09)',
                    border: '1px solid rgba(248,212,134,0.24)',
                  }}
                >
                  <span style={{color: PALETTE.goldBright, fontSize: 18, fontFamily: FONT_BLACK}}>✦</span>
                  <span style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, color: PALETTE.white}}>{pt}</span>
                </div>
              ))}
            </div>
          )}
          <div
            style={{
              paddingTop: 18,
              borderTop: '1px solid rgba(248,212,134,0.22)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 19,
              letterSpacing: '0.12em',
              color: 'rgba(248,212,134,0.78)',
            }}
          >
            <span>{summary?.footerLabel ?? 'EDITORIAL BRIEF'}</span>
            <span>6.5 EDITION</span>
          </div>
        </div>
      </MaterialCard>
    </SceneTransitionRig>
  );
};
