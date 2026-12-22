import React from 'react';
import {useCurrentFrame} from 'remotion';
import type {
  DivergingBar3DScene,
  FiscalSankeyFlowScene,
  PolicyCompassOrbitScene,
  RateWaterfallPairScene,
  SlashedConsensusScene,
  SplitPhotoDuelScene,
  SwissPressureGaugeScene,
} from '../types/episode';
import {
  DivergingBarChart3D,
  PolicyCompassOrbitWidget,
  RateWaterfallPairWidget,
  SwissPressureGaugeWidget,
} from '../components/DataVisuals';
import {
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
  easeOutQuart,
  resolveToneColor,
} from '../components/DesignSystem';

/** 08. 无框 3D 立体正负零轴柱状图（自带反转前不剧透标题自动切换） */
export const RenderDivergingBar3D: React.FC<{scene: DivergingBar3DScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {startFrame, endFrame, props} = scene;
  const isTwisted = Boolean(props.titleAfterTwist && props.twistAt !== undefined && frame >= props.twistAt);

  return (
    <SceneTransitionRig startFrame={startFrame} endFrame={endFrame} inTransition={scene.inTransition} outTransition={scene.outTransition} impacts={scene.impacts}>
      <FullBleedVisual backdrop={scene.backdrop} startFrame={startFrame} endFrame={endFrame} />
      <EditorialHeadline
        frame={frame}
        at={startFrame + 2}
        outAt={endFrame - 10}
        title={isTwisted ? props.titleAfterTwist! : props.titleBeforeTwist}
        accentWord={isTwisted ? props.accentAfterTwist : props.accentBeforeTwist}
        accentColor={isTwisted ? PALETTE.jadeBright : PALETTE.vermilionBright}
        x={110}
        y={104}
        fontSize={62}
      />
      <DivergingBarChart3D frame={frame} startAt={startFrame + 4} outAt={endFrame - 10} config={props} />
    </SceneTransitionRig>
  );
};

/** 09. 全幅 50/50 写实双屏摄影对决 + 印章与结论胶囊 */
export const RenderSplitPhotoDuel: React.FC<{scene: SplitPhotoDuelScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {startFrame, endFrame, props} = scene;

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
      <div style={{position: 'absolute', left: 96, top: 120, zIndex: 36}}>
        <EditorialPill
          frame={frame}
          at={props.leftHeader.at}
          outAt={endFrame - 10}
          surface={props.leftHeader.surface ?? 'vermilion'}
          label={props.leftHeader.badge}
          accent={PALETTE.vermilionBright}
          fontSize={26}
        />
        <div style={{fontFamily: FONT_SERIF, fontSize: 60, color: PALETTE.white, marginTop: 14, textShadow: '0 4px 16px rgba(0,0,0,0.72)'}}>
          {props.leftHeader.title}
        </div>
      </div>

      {/* Right Top Header */}
      <div style={{position: 'absolute', right: 96, top: 120, textAlign: 'right', zIndex: 36}}>
        <EditorialPill
          frame={frame}
          at={props.rightHeader.at}
          outAt={endFrame - 10}
          surface={props.rightHeader.surface ?? 'jade'}
          label={props.rightHeader.badge}
          accent={PALETTE.jadeBright}
          fontSize={26}
        />
        <div style={{fontFamily: FONT_SERIF, fontSize: 60, color: PALETTE.white, marginTop: 14, textShadow: '0 4px 16px rgba(0,0,0,0.72)'}}>
          {props.rightHeader.title}
        </div>
      </div>

      {props.leftStamp && (
        <EditorialStamp
          frame={frame}
          at={props.leftStamp.at}
          outAt={endFrame - 10}
          x={480}
          y={540}
          text={props.leftStamp.text}
          subtext={props.leftStamp.subtext}
          variant="vermilion"
          icon="warn"
          size="lg"
          tiltDeg={-6}
        />
      )}

      {props.rightPills && props.rightPills.length > 0 && (
        <div style={{position: 'absolute', right: 96, bottom: 165, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 16, zIndex: 38}}>
          {props.rightPills.map((p, i) => (
            <EditorialPill
              key={i}
              frame={frame}
              at={p.at}
              outAt={endFrame - 10}
              surface={p.surface ?? 'ivory'}
              icon={p.icon ?? '✓'}
              label={p.label}
              accent={PALETTE.jade}
              fontSize={30}
            />
          ))}
        </div>
      )}

      {props.centerVerdict && (
        <div style={{position: 'absolute', left: '50%', top: '52%', transform: 'translate(-50%, -50%)', zIndex: 42}}>
          <EditorialPill
            frame={frame}
            at={props.centerVerdict.at}
            outAt={endFrame - 10}
            surface="ivory"
            label={props.centerVerdict.label}
            accent={PALETTE.goldDeep}
            fontSize={34}
          />
        </div>
      )}
    </SceneTransitionRig>
  );
};

/** 10. 烟熏古铜外壳 + 暖象牙 220° 瑞士精密压力仪表盘 */
export const RenderSwissPressureGauge: React.FC<{scene: SwissPressureGaugeScene}> = ({scene}) => {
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
        accentColor={PALETTE.vermilionBright}
        x={110}
        y={114}
      />

      <div style={{position: 'absolute', left: 110, top: 345, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 22, zIndex: 36}}>
        {props.bullets.map((b, i) => (
          <EditorialPill
            key={i}
            frame={frame}
            at={b.at}
            outAt={endFrame - 10}
            surface={b.surface}
            icon={b.icon}
            label={b.label}
            accent={b.surface === 'vermilion' ? PALETTE.vermilionBright : PALETTE.gold}
            fontSize={31}
          />
        ))}
      </div>

      <SwissPressureGaugeWidget frame={frame} outAt={endFrame - 10} config={props.gauge} />
    </SceneTransitionRig>
  );
};

/** 11. 暖象牙 + 拉丝黄铜四维罗盘联动拓扑 */
export const RenderPolicyCompassOrbit: React.FC<{scene: PolicyCompassOrbitScene}> = ({scene}) => {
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
      <PolicyCompassOrbitWidget frame={frame} startAt={startFrame + 4} outAt={endFrame - 10} config={props} />
    </SceneTransitionRig>
  );
};

/** 12. 紧致暖象牙曲线瀑布 + 矿物翡翠对比减压双卡 */
export const RenderRateWaterfallPair: React.FC<{scene: RateWaterfallPairScene}> = ({scene}) => {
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
        accentColor={PALETTE.jadeBright}
        x={110}
        y={104}
      />
      {props.topPills && props.topPills.length > 0 && (
        <div style={{position: 'absolute', left: 110, top: 290, display: 'flex', gap: 18, zIndex: 36}}>
          {props.topPills.map((p, i) => (
            <EditorialPill
              key={i}
              frame={frame}
              at={p.at}
              outAt={endFrame - 10}
              surface={p.surface}
              icon={p.icon}
              label={p.label}
              accent={p.surface === 'ivory' ? PALETTE.teal : PALETTE.jadeBright}
              fontSize={30}
            />
          ))}
        </div>
      )}
      <RateWaterfallPairWidget frame={frame} outAt={endFrame - 10} config={props} />
    </SceneTransitionRig>
  );
};

/** 13. 烟熏古铜建筑感资金流向桑基图（右侧留 38% 展示高清实景建筑） */
export const RenderFiscalSankeyFlow: React.FC<{scene: FiscalSankeyFlowScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {startFrame, endFrame, props} = scene;
  const flow1 = easeOutQuart(clamp01((frame - props.targets[0].at) / 20));
  const flow2 = easeOutQuart(clamp01((frame - props.targets[1].at) / 20));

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

      <MaterialCard
        frame={frame}
        at={props.sourceCard.at}
        outAt={endFrame - 10}
        surface="bronze"
        style={{position: 'absolute', left: 110, top: 316, width: 1100, height: 545, padding: '38px 42px', zIndex: 35}}
      >
        <svg width={1016} height={360} viewBox="0 0 1016 360" style={{position: 'absolute', left: 42, top: 36, pointerEvents: 'none'}}>
          <defs>
            <linearGradient id="xt65-sankey1" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={PALETTE.goldBright} />
              <stop offset="100%" stopColor="#34D399" />
            </linearGradient>
          </defs>
          <path
            d="M 308 168 C 420 168, 450 96, 568 96"
            fill="none"
            stroke="url(#xt65-sankey1)"
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={360}
            strokeDashoffset={360 * (1 - flow1)}
          />
          <path
            d="M 308 212 C 420 212, 450 278, 568 278"
            fill="none"
            stroke="url(#xt65-sankey1)"
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={360}
            strokeDashoffset={360 * (1 - flow2)}
          />
        </svg>

        {/* Source Warm Ivory Card */}
        <MaterialCard
          frame={frame}
          at={props.sourceCard.at}
          outAt={endFrame - 10}
          surface="ivory"
          style={{position: 'absolute', left: 46, top: 144, width: 300, padding: '26px 22px', textAlign: 'center'}}
        >
          <div style={{fontFamily: FONT_BLACK, fontSize: 22, color: PALETTE.goldDeep}}>{props.sourceCard.eyebrow}</div>
          <div style={{fontFamily: FONT_SERIF, fontSize: 44, color: PALETTE.ink, marginTop: 8}}>{props.sourceCard.title}</div>
          <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, color: PALETTE.vermilion, marginTop: 8}}>{props.sourceCard.sub}</div>
        </MaterialCard>

        {/* Two Destination Cards */}
        {props.targets.map((t, idx) => {
          const mat = MATERIAL_STYLES[t.surface];
          return (
            <MaterialCard
              key={idx}
              frame={frame}
              at={t.at}
              outAt={endFrame - 10}
              surface={t.surface}
              style={{position: 'absolute', right: 54, top: idx === 0 ? 72 : 254, width: 420, padding: '24px 28px', textAlign: 'center'}}
            >
              <div style={{fontFamily: FONT_BLACK, fontSize: 40, color: mat.textMain}}>{t.title}</div>
              <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 23, color: mat.isLight ? PALETTE.teal : mat.textSub, marginTop: 8}}>
                {t.sub}
              </div>
            </MaterialCard>
          );
        })}

        {/* Bottom Champagne Brass Footer Strip */}
        {frame >= props.footerBanner.at && (
          <div
            style={{
              position: 'absolute',
              left: 46,
              right: 54,
              bottom: 36,
              padding: '18px 28px',
              borderRadius: 16,
              background: 'rgba(229, 180, 84, 0.16)',
              border: '1.5px solid #E5B454',
              textAlign: 'center',
              fontFamily: FONT_BLACK,
              fontSize: 30,
              color: PALETTE.goldBright,
              opacity: easeOutQuart(clamp01((frame - props.footerBanner.at) / 14)),
            }}
          >
            ▲ {props.footerBanner.label}
          </div>
        )}
      </MaterialCard>
    </SceneTransitionRig>
  );
};

/** 14. 暖象牙旧共识朱砂划除卡 */
export const RenderSlashedConsensus: React.FC<{scene: SlashedConsensusScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {startFrame, endFrame, props} = scene;
  const slashP = easeOutQuart(clamp01((frame - props.slashAt) / 16));
  const accent = resolveToneColor(props.accentTone ?? 'teal');

  return (
    <SceneTransitionRig startFrame={startFrame} endFrame={endFrame} inTransition={scene.inTransition} outTransition={scene.outTransition} impacts={scene.impacts}>
      <FullBleedVisual backdrop={scene.backdrop} startFrame={startFrame} endFrame={endFrame} />

      {props.introStamp && (
        <EditorialStamp
          frame={frame}
          at={props.introStamp.at}
          outAt={props.introStamp.outAt}
          x={960}
          y={490}
          text={props.introStamp.text}
          variant={props.introStamp.variant ?? 'ice'}
          icon="bolt"
          size="xl"
          tiltDeg={-3}
        />
      )}

      <EditorialHeadline
        frame={frame}
        at={props.cardAt - 4}
        outAt={endFrame - 10}
        kicker={props.kicker}
        title={props.title}
        accentWord={props.accentWord}
        accentColor={accent}
        x={960}
        y={114}
        align="center"
      />

      <MaterialCard
        frame={frame}
        at={props.cardAt}
        outAt={endFrame - 10}
        surface="ivory"
        style={{position: 'absolute', left: 398, top: 342, width: 1124, padding: '44px 54px', textAlign: 'center', zIndex: 36}}
      >
        <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 27, color: PALETTE.inkSoft}}>{props.cardEyebrow}</div>
        <div style={{position: 'relative', display: 'inline-block', marginTop: 20}}>
          <span style={{fontFamily: FONT_SERIF, fontSize: 66, color: slashP > 0.3 ? '#9B9489' : PALETTE.ink, letterSpacing: '0.04em'}}>
            {props.slashedText}
          </span>
          {slashP > 0 && (
            <div
              style={{
                position: 'absolute',
                left: -24,
                top: '50%',
                width: `${(slashP * 106).toFixed(1)}%`,
                height: 8,
                borderRadius: 4,
                background: PALETTE.vermilion,
                transform: 'translateY(-50%)',
                boxShadow: '0 0 14px rgba(209,67,52,0.55)',
              }}
            />
          )}
        </div>

        {frame >= props.verdictPill.at && (
          <div style={{marginTop: 34, display: 'flex', justifyContent: 'center'}}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                padding: '15px 38px',
                borderRadius: 16,
                background: PALETTE.vermilion,
                color: PALETTE.white,
                fontFamily: FONT_BLACK,
                fontSize: 34,
                boxShadow: '0 14px 32px rgba(209,67,52,0.36)',
                opacity: easeOutQuart(clamp01((frame - props.verdictPill.at) / 14)),
              }}
            >
              ✕ {props.verdictPill.label}
            </div>
          </div>
        )}
      </MaterialCard>
    </SceneTransitionRig>
  );
};
