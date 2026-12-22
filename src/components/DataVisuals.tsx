import React from 'react';
import {spring, useVideoConfig} from 'remotion';
import type {
  BrassBalanceScaleScene,
  DivergingBar3DScene,
  EconomistLadder3DScene,
  PolicyCompassOrbitScene,
  RateWaterfallPairScene,
  SwissPressureGaugeScene,
} from '../types/episode';
import {
  FONT_BLACK,
  FONT_SANS,
  MaterialCard,
  PALETTE,
  clamp01,
  easeOutCubic,
  easeOutQuart,
  lerp,
} from './DesignSystem';

/**
 * 旗舰图表 #1：无框 3D 挤出立体正负零轴柱状图（100% 参数化）
 * 负向柱顶面严格齐平香槟金 0% 基准线，零突兀溢边；支持反转柱高亮与右侧暖象牙结论牌。
 */
export const DivergingBarChart3D: React.FC<{
  frame: number;
  startAt: number;
  outAt: number;
  config: DivergingBar3DScene['props'];
}> = ({frame, startAt, outAt, config}) => {
  const {fps} = useVideoConfig();
  if (frame < startAt - 2) return null;
  const outP = 1 - clamp01((frame - outAt) / 12);
  if (outP <= 0) return null;

  const enterP = easeOutQuart(clamp01((frame - startAt) / 14));
  const barsRaw = config.bars.slice(0, 5);
  const maxPos = Math.max(10, ...barsRaw.filter((b) => b.value > 0).map((b) => b.value));
  const maxNeg = Math.max(10, ...barsRaw.filter((b) => b.value < 0).map((b) => Math.abs(b.value)));
  const hasPos = barsRaw.some((b) => b.value > 0);
  const hasNeg = barsRaw.some((b) => b.value < 0);

  const zeroY = hasPos && hasNeg ? 304 : hasPos ? 460 : 160;
  const availUp = Math.max(120, zeroY - 125);
  const availDown = Math.max(140, 540 - zeroY);
  const pxPerUnit = Math.min(availUp / (maxPos * 1.15), availDown / (maxNeg * 1.08));

  const depthX = 20;
  const depthY = 12;

  const firstPosIdx = barsRaw.findIndex((b) => b.value > 0);
  const twistAt = config.twistAt ?? (firstPosIdx >= 0 ? barsRaw[firstPosIdx].at - 10 : undefined);
  const twistDim = firstPosIdx >= 0 ? easeOutCubic(clamp01((frame - barsRaw[firstPosIdx].at) / 18)) : 0;
  const negAlpha = lerp(1, 0.72, twistDim);

  const negPalettes = [
    {frontTop: '#E55A4B', frontBot: '#9B241A', side: '#6B1710', cap: '#F99A8F', glow: 'rgba(229,90,75,0.34)'},
    {frontTop: '#EB7554', frontBot: '#AD381F', side: '#752312', cap: '#FDB19A', glow: 'rgba(235,117,84,0.30)'},
    {frontTop: '#D93B30', frontBot: '#7F1611', side: '#540D0A', cap: '#FCA5A5', glow: 'rgba(217,59,48,0.42)'},
    {frontTop: '#C94438', frontBot: '#741C16', side: '#4F120E', cap: '#F59E96', glow: 'rgba(201,68,56,0.34)'},
  ];
  const posPalette = {frontTop: '#34D399', frontBot: '#0E7C5B', side: '#08533D', cap: '#A7F3D0', glow: 'rgba(52,211,153,0.52)'};

  const count = barsRaw.length;
  const barW = count <= 3 ? 168 : count === 4 ? 148 : 124;
  const leftMargin = 240;
  const rightMargin = 1460;
  const stepX = count > 1 ? (rightMargin - leftMargin) / (count - 1) : 0;

  // Give extra breathing divider gap before a single positive twist bar at the end
  const isTrailingTwist = count === 4 && firstPosIdx === 3;
  const getCx = (idx: number) => (isTrailingTwist ? [265, 625, 985, 1410][idx] : leftMargin + idx * stepX);
  const dividerX = isTrailingTwist ? 1195 : firstPosIdx > 0 ? (getCx(firstPosIdx - 1) + getCx(firstPosIdx)) / 2 : -1;

  const scanP = twistAt !== undefined ? clamp01((frame - twistAt) / 28) : 0;
  const contrastP = config.contrastBadges ? easeOutQuart(clamp01((frame - config.contrastBadges.at) / 16)) : 0;
  const takeawayP = config.takeawayCard ? easeOutQuart(clamp01((frame - config.takeawayCard.at) / 14)) : 0;

  // Dynamic reference ticks
  const refStep = Math.max(5, Math.round(Math.max(maxPos, maxNeg) / 2.5 / 5) * 5);
  const ticks: number[] = [];
  if (hasPos) {
    ticks.push(refStep);
    if (refStep * 1.5 <= maxPos * 1.4) ticks.push(Math.round(refStep * 1.5));
  }
  if (hasNeg) {
    ticks.push(-refStep);
    ticks.push(-refStep * 2);
    if (maxNeg > refStep * 2.1) ticks.push(-Math.round(refStep * 2.5));
  }
  const unit = barsRaw[0]?.unit ?? '%';

  return (
    <div style={{position: 'absolute', left: 90, top: 235, width: 1740, height: 690, opacity: enterP * outP, zIndex: 35}}>
      <div
        style={{
          position: 'absolute',
          left: 30,
          right: 30,
          top: 60,
          bottom: 40,
          borderRadius: 32,
          background: 'radial-gradient(ellipse at 50% 50%, rgba(16,14,12,0.68) 0%, rgba(16,14,12,0.42) 64%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Top floating ivory source pill + right contrast strip */}
      <div style={{position: 'absolute', left: 20, right: 20, top: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            padding: '8px 22px',
            borderRadius: 999,
            background: 'rgba(246, 241, 231, 0.94)',
            border: '1.5px solid rgba(182, 152, 98, 0.65)',
            boxShadow: '0 10px 26px rgba(0,0,0,0.30)',
            fontFamily: FONT_BLACK,
            fontSize: 23,
            color: PALETTE.ink,
          }}
        >
          <span style={{width: 10, height: 10, borderRadius: '50%', background: PALETTE.vermilion}} />
          {config.sourceBadge}
        </div>

        {config.contrastBadges && frame >= config.contrastBadges.at && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              opacity: contrastP,
              transform: contrastP >= 1 ? undefined : `translate3d(0, ${((1 - contrastP) * -12).toFixed(1)}px, 0)`,
            }}
          >
            <span
              style={{
                padding: '8px 22px',
                borderRadius: 999,
                background: 'rgba(130, 26, 20, 0.86)',
                border: '1.5px solid #F26457',
                fontFamily: FONT_BLACK,
                fontSize: 24,
                color: '#FFE4E0',
              }}
            >
              {config.contrastBadges.negLabel}
            </span>
            <span
              style={{
                padding: '8px 22px',
                borderRadius: 999,
                background: 'rgba(13, 66, 51, 0.88)',
                border: '1.5px solid #34D399',
                fontFamily: FONT_BLACK,
                fontSize: 24,
                color: '#C7F9E5',
              }}
            >
              {config.contrastBadges.posLabel}
            </span>
          </div>
        )}
      </div>

      <svg width={1740} height={630} viewBox="0 0 1740 630" style={{position: 'absolute', left: 0, top: 46}}>
        <defs>
          {barsRaw.map((b, idx) => {
            const pal = b.value > 0 ? posPalette : negPalettes[idx % negPalettes.length];
            return (
              <linearGradient key={idx} id={`xt65-bar-${idx}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={pal.frontTop} />
                <stop offset="100%" stopColor={pal.frontBot} />
              </linearGradient>
            );
          })}
          <linearGradient id="xt65-emeraldSpot" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#34D399" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#34D399" stopOpacity={0} />
          </linearGradient>
        </defs>

        {ticks.map((tick) => {
          const y = zeroY - tick * pxPerUnit;
          if (y < 36 || y > 585) return null;
          return (
            <g key={tick}>
              <line x1={88} y1={y} x2={1660} y2={y} stroke="rgba(248,212,134,0.14)" strokeWidth={1.5} strokeDasharray="5 9" />
              <text x={74} y={y + 8} textAnchor="end" fill="rgba(248,238,220,0.62)" fontFamily={FONT_SANS} fontWeight={700} fontSize={21}>
                {tick > 0 ? `+${tick}${unit}` : `${tick}${unit}`}
              </text>
            </g>
          );
        })}

        {dividerX > 0 && (
          <line
            x1={dividerX}
            y1={42}
            x2={dividerX}
            y2={580}
            stroke={twistAt !== undefined && frame >= twistAt ? 'rgba(52,211,153,0.62)' : 'rgba(248,212,134,0.20)'}
            strokeWidth={2}
            strokeDasharray="8 8"
          />
        )}

        {isTrailingTwist && twistAt !== undefined && frame >= twistAt && (
          <rect
            x={1226}
            y={30}
            width={376}
            height={545}
            rx={24}
            fill="url(#xt65-emeraldSpot)"
            opacity={clamp01((frame - twistAt) / 14)}
          />
        )}

        {/* Brushed Champagne Gold 0% Datum Axis */}
        <line x1={88} y1={zeroY} x2={1660} y2={zeroY} stroke={PALETTE.goldBright} strokeWidth={3} />
        <rect x={12} y={zeroY - 19} width={64} height={38} rx={10} fill={PALETTE.ivory} />
        <text x={44} y={zeroY + 8} textAnchor="middle" fill={PALETTE.ink} fontFamily={FONT_BLACK} fontSize={23}>
          0{unit}
        </text>

        {isTrailingTwist && twistAt !== undefined && firstPosIdx >= 0 && frame >= twistAt && frame < barsRaw[firstPosIdx].at + 12 && (
          <line
            x1={1235}
            y1={lerp(520, 70, scanP)}
            x2={1590}
            y2={lerp(520, 70, scanP)}
            stroke="#5EEAD4"
            strokeWidth={4}
            opacity={Math.sin(scanP * Math.PI)}
          />
        )}

        {barsRaw.map((b, idx) => {
          if (frame < b.at) return null;
          const isPos = b.value > 0;
          const pal = isPos ? posPalette : negPalettes[idx % negPalettes.length];
          const grow = isPos
            ? spring({frame: frame - b.at, fps, config: {damping: 12, stiffness: 165, mass: 0.76}})
            : easeOutQuart(clamp01((frame - b.at) / 22));
          const curVal = b.value * Math.min(1, grow);
          const barH = Math.max(8, Math.abs(curVal) * pxPerUnit);
          const cx = getCx(idx);
          const x = cx - barW / 2;
          const y = isPos ? zeroY - barH : zeroY;
          const op = isPos ? 1 : negAlpha;
          const tipY = isPos ? y : y + barH;
          const bUnit = b.unit ?? unit;
          const valStr = `${curVal > 0 ? '+' : ''}${curVal.toFixed(Math.abs(b.value % 1) < 0.01 ? 0 : 1)}${bUnit}`;

          return (
            <g key={idx} opacity={op}>
              <rect x={x - 8} y={y} width={barW + depthX + 16} height={barH} rx={12} fill={pal.glow} opacity={isPos ? 0.52 : 0.28} />

              {/* 3D Right Extrusion Face — flush with zeroY on negative bars so ZERO pixels peek above 0% rail */}
              <polygon
                points={
                  isPos
                    ? `${x + barW},${y} ${x + barW + depthX},${y - depthY} ${x + barW + depthX},${y + barH - depthY} ${x + barW},${y + barH}`
                    : `${x + barW},${y} ${x + barW + depthX},${y} ${x + barW + depthX},${Math.max(y, y + barH - depthY)} ${x + barW},${y + barH}`
                }
                fill={pal.side}
              />

              {isPos && (
                <polygon
                  points={`${x},${y} ${x + depthX},${y - depthY} ${x + barW + depthX},${y - depthY} ${x + barW},${y}`}
                  fill={pal.cap}
                />
              )}

              <rect x={x} y={y} width={barW} height={barH} rx={4} fill={`url(#xt65-bar-${idx})`} stroke="rgba(255,255,255,0.28)" strokeWidth={1.5} />
              <rect x={x + 8} y={y + 6} width={12} height={Math.max(4, barH - 12)} rx={6} fill="rgba(255,255,255,0.18)" />

              <text
                x={cx + (isPos ? 8 : 0)}
                y={isPos ? tipY - 34 : tipY + 54}
                textAnchor="middle"
                fill={isPos ? '#6EE7B7' : '#FFF8F4'}
                fontFamily={FONT_BLACK}
                fontSize={isPos ? 58 : 48}
                style={{filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.68))'}}
              >
                {valStr}
              </text>

              <text
                x={cx}
                y={isPos ? zeroY + 46 : zeroY - 46}
                textAnchor="middle"
                fill={PALETTE.white}
                fontFamily={FONT_BLACK}
                fontSize={29}
              >
                {b.title}
              </text>
              <text
                x={cx}
                y={isPos ? zeroY + 78 : zeroY - 14}
                textAnchor="middle"
                fill={isPos ? '#99F6E4' : PALETTE.goldBright}
                fontFamily={FONT_SANS}
                fontWeight={700}
                fontSize={22}
              >
                {b.sub}
              </text>
            </g>
          );
        })}
      </svg>

      {config.takeawayCard && frame >= config.takeawayCard.at && (
        <div
          style={{
            position: 'absolute',
            right: 142,
            bottom: 102,
            width: 356,
            padding: '18px 24px',
            borderRadius: 18,
            background: 'rgba(246, 241, 231, 0.96)',
            border: '2px solid #D9B05B',
            boxShadow: '0 18px 42px rgba(0,0,0,0.42)',
            textAlign: 'center',
            opacity: takeawayP,
            transform: takeawayP >= 1 ? undefined : `translate3d(0, ${((1 - takeawayP) * 14).toFixed(1)}px, 0)`,
          }}
        >
          <div style={{fontFamily: FONT_BLACK, fontSize: 30, color: PALETTE.ink}}>{config.takeawayCard.title}</div>
          <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 23, color: PALETTE.jade, marginTop: 4}}>
            {config.takeawayCard.sub}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 旗舰组件 #2：烟熏古铜外壳 + 暖象牙 220° 瑞士精密压力仪表盘（全金边无裁切）
 */
export const SwissPressureGaugeWidget: React.FC<{
  frame: number;
  outAt: number;
  config: SwissPressureGaugeScene['props']['gauge'];
}> = ({frame, outAt, config}) => {
  if (frame < config.at) return null;
  const outP = 1 - clamp01((frame - outAt) / 10);
  if (outP <= 0) return null;

  const baseSweep = easeOutCubic(clamp01((frame - config.at - 5) / 36)) * (config.baseRatio ?? 0.66);
  const surgeSweep = easeOutQuart(clamp01((frame - config.peakAt) / 24)) * (config.peakDelta ?? 0.22);
  const wobble = Math.sin(frame * 0.24) * 0.015;
  const needleRatio = clamp01(baseSweep + surgeSweep + wobble);

  const startDeg = -200;
  const sweepDeg = 220;
  const curDeg = startDeg + needleRatio * sweepDeg;
  const rad = (curDeg * Math.PI) / 180;
  const cx = 250;
  const cy = 206;
  const r = 158;

  const arcPath = (aDeg: number, bDeg: number, radius: number) => {
    const a = (aDeg * Math.PI) / 180;
    const b = (bDeg * Math.PI) / 180;
    const x1 = cx + radius * Math.cos(a);
    const y1 = cy + radius * Math.sin(a);
    const x2 = cx + radius * Math.cos(b);
    const y2 = cy + radius * Math.sin(b);
    const large = Math.abs(bDeg - aDeg) > 180 ? 1 : 0;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${radius} ${radius} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };

  return (
    <MaterialCard
      frame={frame}
      at={config.at}
      outAt={outAt}
      surface="bronze"
      style={{
        position: 'absolute',
        right: 110,
        top: 215,
        width: 530,
        height: 515,
        padding: '22px 16px 16px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 36,
      }}
    >
      <div style={{fontFamily: FONT_BLACK, fontSize: 27, color: PALETTE.goldBright, letterSpacing: '0.06em', marginBottom: 4}}>
        {config.header}
      </div>

      <svg width={500} height={415} viewBox="0 0 500 415">
        <circle cx={cx} cy={cy} r={186} fill={PALETTE.ivory} stroke="#C99A44" strokeWidth={4} />
        <circle cx={cx} cy={cy} r={176} fill="none" stroke="rgba(166,121,40,0.32)" strokeWidth={1.5} />

        <path d={arcPath(-200, -125, r - 12)} fill="none" stroke="#1F9D78" strokeWidth={20} strokeLinecap="round" opacity={0.45} />
        <path d={arcPath(-120, -45, r - 12)} fill="none" stroke="#D97706" strokeWidth={20} strokeLinecap="round" opacity={0.55} />
        <path d={arcPath(-40, 20, r - 12)} fill="none" stroke="#D14334" strokeWidth={22} strokeLinecap="round" />

        {Array.from({length: 11}).map((_, idx) => {
          const deg = startDeg + (idx / 10) * sweepDeg;
          const a = (deg * Math.PI) / 180;
          const r1 = r - 30;
          const r2 = r - (idx % 2 === 0 ? 46 : 38);
          return (
            <line
              key={idx}
              x1={cx + r1 * Math.cos(a)}
              y1={cy + r1 * Math.sin(a)}
              x2={cx + r2 * Math.cos(a)}
              y2={cy + r2 * Math.sin(a)}
              stroke={idx >= 8 ? PALETTE.vermilion : '#575148'}
              strokeWidth={idx % 2 === 0 ? 3.5 : 2}
              strokeLinecap="round"
            />
          );
        })}

        <line
          x1={cx}
          y1={cy}
          x2={cx + (r - 36) * Math.cos(rad)}
          y2={cy + (r - 36) * Math.sin(rad)}
          stroke={PALETTE.ink}
          strokeWidth={7}
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r={16} fill={PALETTE.vermilion} stroke="#C99A44" strokeWidth={4} />

        <text x={cx} y={cy + 80} textAnchor="middle" fill={frame >= config.peakAt ? PALETTE.vermilion : PALETTE.amber} fontFamily={FONT_BLACK} fontSize={40}>
          {frame >= config.peakAt ? config.peakStatus : config.earlyStatus}
        </text>
        <text x={cx} y={cy + 116} textAnchor="middle" fill={PALETTE.inkSoft} fontFamily={FONT_SANS} fontWeight={700} fontSize={22}>
          {config.subtext}
        </text>
      </svg>
    </MaterialCard>
  );
};

/**
 * 旗舰组件 #3：暖象牙 + 拉丝黄铜四维罗盘联动拓扑
 */
export const PolicyCompassOrbitWidget: React.FC<{
  frame: number;
  startAt: number;
  outAt: number;
  config: PolicyCompassOrbitScene['props'];
}> = ({frame, startAt, outAt, config}) => {
  if (frame < startAt) return null;
  const inP = easeOutQuart(clamp01((frame - startAt) / 14));
  const outP = 1 - clamp01((frame - outAt) / 10);
  if (outP <= 0) return null;

  const rotDeg = (frame - startAt) * 0.52;
  const connectP = easeOutQuart(clamp01((frame - config.connectAt) / 16));
  const defaultHexes = ['#0E7490', '#1F9D78', '#B45309', '#B83226'];
  const coords = [
    {x: 245, y: 175},
    {x: 1185, y: 175},
    {x: 245, y: 455},
    {x: 1185, y: 455},
  ];

  return (
    <div style={{position: 'absolute', left: 110, top: 275, width: 1700, height: 620, opacity: inP * outP, zIndex: 35}}>
      <svg width={1700} height={620} viewBox="0 0 1700 620" style={{position: 'absolute', inset: 0}}>
        {config.nodes.map((n, idx) => {
          const active = easeOutQuart(clamp01((frame - n.at) / 12));
          if (active <= 0) return null;
          const pos = coords[idx];
          const color = n.accentHex ?? defaultHexes[idx];
          const targetX = idx % 2 === 0 ? pos.x + 275 : pos.x - 10;
          const targetY = pos.y + 42;
          return (
            <g key={n.num} opacity={active}>
              <line
                x1={850}
                y1={310}
                x2={lerp(850, targetX, active)}
                y2={lerp(310, targetY, active)}
                stroke={color}
                strokeWidth={3.5}
                strokeDasharray="10 7"
                opacity={0.92}
              />
              <circle cx={lerp(850, targetX, active)} cy={lerp(310, targetY, active)} r={7} fill={PALETTE.goldBright} />
            </g>
          );
        })}

        <g transform={`translate(850, 310) rotate(${rotDeg.toFixed(1)})`}>
          <circle cx={0} cy={0} r={126} fill="rgba(28, 22, 16, 0.88)" stroke={PALETTE.goldBright} strokeWidth={3} />
          <circle cx={0} cy={0} r={104} fill="none" stroke="rgba(248, 212, 134, 0.42)" strokeWidth={2} strokeDasharray="12 10" />
          {Array.from({length: 12}).map((_, idx) => {
            const a = (idx * 30 * Math.PI) / 180;
            return (
              <rect
                key={idx}
                x={Math.cos(a) * 126 - 7}
                y={Math.sin(a) * 126 - 7}
                width={14}
                height={14}
                rx={3}
                fill={PALETTE.gold}
              />
            );
          })}
        </g>

        {connectP > 0 && (
          <circle
            cx={850}
            cy={310}
            r={lerp(130, 178, connectP)}
            fill="none"
            stroke={PALETTE.goldBright}
            strokeWidth={3}
            opacity={(1 - connectP * 0.4) * 0.85}
          />
        )}

        <text x={850} y={298} textAnchor="middle" fill={PALETTE.goldBright} fontFamily={FONT_SANS} fontWeight={700} fontSize={23}>
          {config.hubTopLabel}
        </text>
        <text x={850} y={340} textAnchor="middle" fill={PALETTE.white} fontFamily={FONT_BLACK} fontSize={40}>
          {config.hubMainLabel}
        </text>
      </svg>

      {config.nodes.map((n, idx) => {
        const pos = coords[idx];
        const color = n.accentHex ?? defaultHexes[idx];
        return (
          <MaterialCard
            key={n.num}
            frame={frame}
            at={n.at}
            outAt={outAt}
            surface="ivory"
            style={{
              position: 'absolute',
              left: idx % 2 === 0 ? 48 : undefined,
              right: idx % 2 === 1 ? 48 : undefined,
              top: pos.y - 52,
              width: 480,
              padding: '22px 28px',
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 14,
                  background: color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT_BLACK,
                  fontSize: 27,
                  color: PALETTE.white,
                  flexShrink: 0,
                }}
              >
                {n.num}
              </div>
              <div>
                <div style={{fontFamily: FONT_BLACK, fontSize: 36, color: PALETTE.ink, lineHeight: 1.12}}>{n.title}</div>
                <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 23, color: PALETTE.inkSoft, marginTop: 4}}>{n.sub}</div>
              </div>
            </div>
          </MaterialCard>
        );
      })}
    </div>
  );
};

/**
 * 旗舰组件 #4：紧致暖象牙曲线瀑布 + 矿物翡翠对比双卡
 */
export const RateWaterfallPairWidget: React.FC<{
  frame: number;
  outAt: number;
  config: RateWaterfallPairScene['props'];
}> = ({frame, outAt, config}) => {
  const startAt = Math.min(config.leftCurve.at, config.rightCompare.at);
  if (frame < startAt) return null;
  const outP = 1 - clamp01((frame - outAt) / 10);
  if (outP <= 0) return null;

  const curveP = easeOutQuart(clamp01((frame - config.leftCurve.at) / 34));
  const reliefP = easeOutQuart(clamp01((frame - config.rightCompare.at) / 24));
  const isUp = config.leftCurve.direction === 'up';
  const beforeH = Math.round((config.rightCompare.beforeRatio ?? 1) * 195);
  const afterH = Math.round((config.rightCompare.afterRatio ?? 0.64) * 195);

  const curvePath = isUp
    ? 'M 40 220 C 170 212, 230 165, 340 135 C 460 105, 560 58, 790 48'
    : 'M 40 48 C 170 48, 220 96, 340 112 C 470 130, 560 198, 790 220';
  const fillPath = `${curvePath} L 790 250 L 40 250 Z`;
  const midY = isUp ? 135 : 112;
  const endY = isUp ? 48 : 220;

  return (
    <div style={{position: 'absolute', left: 110, top: 390, width: 1700, height: 470, display: 'flex', gap: 32, opacity: outP, zIndex: 35}}>
      <MaterialCard frame={frame} at={config.leftCurve.at} outAt={outAt} surface="ivory" style={{width: 966, height: 465, padding: '28px 34px'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 14}}>
            <span style={{fontFamily: FONT_BLACK, fontSize: 34, color: PALETTE.ink}}>{config.leftCurve.title}</span>
            <span style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 23, color: PALETTE.teal}}>{config.leftCurve.subtitle}</span>
          </div>
          <span
            style={{
              padding: '6px 18px',
              borderRadius: 999,
              background: 'rgba(29, 142, 161, 0.14)',
              border: '1px solid rgba(29, 142, 161, 0.42)',
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 22,
              color: PALETTE.teal,
            }}
          >
            {config.leftCurve.badge}
          </span>
        </div>

        <svg width={898} height={330} viewBox="0 0 898 330" style={{marginTop: 14}}>
          <defs>
            <linearGradient id="xt65-curveGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={PALETTE.teal} stopOpacity={0.28} />
              <stop offset="100%" stopColor={PALETTE.teal} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          {[42, 108, 174, 240].map((y) => (
            <line key={y} x1={40} y1={y} x2={840} y2={y} stroke="rgba(24,22,20,0.10)" strokeWidth={1.5} strokeDasharray="5 7" />
          ))}

          <path d={fillPath} fill="url(#xt65-curveGrad)" opacity={curveP} />
          <path
            d={curvePath}
            fill="none"
            stroke={PALETTE.teal}
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={920}
            strokeDashoffset={920 * (1 - curveP)}
          />

          {curveP > 0.36 && (
            <g opacity={clamp01((curveP - 0.36) / 0.25)}>
              <circle cx={340} cy={midY} r={10} fill={PALETTE.teal} stroke="#FFF" strokeWidth={3.5} />
              <text x={356} y={midY - 18} fill={PALETTE.ink} fontFamily={FONT_BLACK} fontSize={25}>
                {config.leftCurve.midLabel}
              </text>
            </g>
          )}

          {curveP > 0.78 && (
            <g opacity={clamp01((curveP - 0.78) / 0.22)}>
              <circle cx={790} cy={endY} r={12} fill={PALETTE.jade} stroke="#FFF" strokeWidth={3.5} />
              <rect x={555} y={isUp ? 72 : 144} width={220} height={46} rx={12} fill={PALETTE.jade} />
              <text x={665} y={isUp ? 104 : 176} textAnchor="middle" fill={PALETTE.white} fontFamily={FONT_BLACK} fontSize={26}>
                {config.leftCurve.endPill}
              </text>
            </g>
          )}
        </svg>
      </MaterialCard>

      <MaterialCard
        frame={frame}
        at={config.rightCompare.at}
        outAt={outAt}
        surface="jade"
        style={{flex: 1, height: 465, padding: '28px 34px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}
      >
        <div>
          <div style={{fontFamily: FONT_BLACK, fontSize: 34, color: PALETTE.white}}>{config.rightCompare.title}</div>
          <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 24, color: PALETTE.jadeSoft, marginTop: 6}}>
            {config.rightCompare.subtitle}
          </div>
        </div>

        <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 52, height: 245, paddingBottom: 14}}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
            <div
              style={{
                width: 118,
                height: Math.round(lerp(40, beforeH, reliefP)),
                borderRadius: 14,
                background: 'linear-gradient(180deg, #E5B454, #9E6E1E)',
                border: '1.5px solid #F8D486',
                boxShadow: '0 10px 24px rgba(0,0,0,0.28)',
              }}
            />
            <span style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 24, color: PALETTE.goldBright}}>
              {config.rightCompare.beforeLabel}
            </span>
          </div>

          <div style={{fontFamily: FONT_BLACK, fontSize: 44, color: PALETTE.goldBright, marginBottom: 95}}>→</div>

          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
            <div
              style={{
                width: 118,
                height: Math.round(lerp(beforeH, afterH, reliefP)),
                borderRadius: 14,
                background: 'linear-gradient(180deg, #5EEAD4, #14B8A6)',
                border: '2px solid #BFF2DF',
                boxShadow: '0 0 24px rgba(52,211,153,0.44)',
              }}
            />
            <span style={{fontFamily: FONT_BLACK, fontSize: 24, color: '#BFF2DF'}}>{config.rightCompare.afterLabel}</span>
          </div>
        </div>
      </MaterialCard>
    </div>
  );
};

/**
 * 旗舰图表 #5：《经济学人》风暖象牙纸卡 3D 阶梯柱状图（3–4 柱自适应）
 */
export const EconomistLadderChart3D: React.FC<{
  frame: number;
  startAt: number;
  outAt: number;
  config: EconomistLadder3DScene['props'];
}> = ({frame, startAt, outAt, config}) => {
  if (frame < startAt) return null;
  const outP = 1 - clamp01((frame - outAt) / 10);
  if (outP <= 0) return null;

  const toneMap = {
    jade: {frontTop: '#1F9D78', frontBot: '#0F694E', side: '#094634', cap: '#6EE7B7', text: '#0F694E'},
    amber: {frontTop: '#E59B20', frontBot: '#A86209', side: '#754204', cap: '#FCD34D', text: '#B45309'},
    vermilion: {frontTop: '#D94336', frontBot: '#941E15', side: '#66130D', cap: '#FCA5A5', text: '#B83226'},
    teal: {frontTop: '#1D8EA1', frontBot: '#115E6B', side: '#0A3E47', cap: '#67E8F9', text: '#0E7490'},
  };

  const bars = config.bars.slice(0, 4);
  const maxVal = Math.max(1, ...bars.map((b) => Math.abs(b.value)));
  const tickStep = maxVal <= 6 ? 2 : maxVal <= 15 ? 5 : maxVal <= 30 ? 10 : Math.ceil(maxVal / 3 / 5) * 5;
  const niceMax = tickStep * 3;
  const hasPct = bars[0]?.displayValue?.includes('%');
  const unitSuffix = hasPct ? '%' : '';
  const baseY = 472;
  const pxPerUnit = 315 / niceMax;
  const barW = bars.length <= 3 ? 170 : 142;
  const dx = 18;
  const dy = 11;

  const xs = bars.length === 3 ? [350, 825, 1300] : bars.length === 2 ? [520, 1130] : [260, 635, 1010, 1385];

  return (
    <MaterialCard
      frame={frame}
      at={startAt}
      outAt={outAt}
      surface="ivory"
      style={{position: 'absolute', left: 110, top: 230, width: 1700, height: 675, padding: '26px 42px', zIndex: 35}}
    >
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid rgba(24,22,20,0.14)', paddingBottom: 14}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          <span style={{width: 14, height: 14, borderRadius: 4, background: PALETTE.vermilion}} />
          <span style={{fontFamily: FONT_BLACK, fontSize: 30, color: PALETTE.ink}}>{config.sheetHeader}</span>
        </div>
        {config.illustrative && (
          <span style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, color: PALETTE.inkSoft}}>示意参考</span>
        )}
      </div>

      <svg width={1616} height={560} viewBox="0 0 1616 560" style={{marginTop: 6}}>
        <defs>
          {bars.map((b, idx) => {
            const c = toneMap[b.tone];
            return (
              <linearGradient key={idx} id={`xt65-lad-${idx}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={c.frontTop} />
                <stop offset="100%" stopColor={c.frontBot} />
              </linearGradient>
            );
          })}
        </defs>

        {[0, 1, 2, 3].map((step) => {
          const v = Number((step * tickStep).toFixed(1));
          const y = baseY - v * pxPerUnit;
          return (
            <g key={step}>
              <line x1={88} y1={y} x2={1540} y2={y} stroke={step === 0 ? PALETTE.ink : 'rgba(24,22,20,0.12)'} strokeWidth={step === 0 ? 3 : 1.5} strokeDasharray={step === 0 ? undefined : '5 7'} />
              <text x={74} y={y + 8} textAnchor="end" fill={PALETTE.inkSoft} fontFamily={FONT_SANS} fontWeight={700} fontSize={22}>
                {step === 0 ? `0${unitSuffix}` : `${hasPct ? '+' : ''}${v}${unitSuffix}`}
              </text>
            </g>
          );
        })}

        {bars.map((b, idx) => {
          if (frame < b.at) return null;
          const p = easeOutQuart(clamp01((frame - b.at) / 22));
          const h = Math.max(12, Math.abs(b.value) * p * pxPerUnit);
          const cx = xs[idx];
          const x = cx - barW / 2;
          const y = baseY - h;
          const c = toneMap[b.tone];

          const next = bars[idx + 1];
          const showConn = Boolean(next && b.connectorToNext && frame >= next.at + 6);
          const connP = next ? easeOutQuart(clamp01((frame - next.at - 6) / 14)) : 0;
          const nextY = next ? baseY - Math.max(12, Math.abs(next.value) * pxPerUnit) : y;

          return (
            <g key={idx}>
              <polygon points={`${x + barW},${y} ${x + barW + dx},${y - dy} ${x + barW + dx},${baseY - dy} ${x + barW},${baseY}`} fill={c.side} />
              <polygon points={`${x},${y} ${x + dx},${y - dy} ${x + barW + dx},${y - dy} ${x + barW},${y}`} fill={c.cap} />
              <rect x={x} y={y} width={barW} height={h} rx={3} fill={`url(#xt65-lad-${idx})`} />
              <rect x={x + 8} y={y + 6} width={11} height={Math.max(4, h - 12)} rx={5} fill="rgba(255,255,255,0.22)" />

              <text x={cx + 8} y={y - 30} textAnchor="middle" fill={c.text} fontFamily={FONT_BLACK} fontSize={58}>
                {b.displayValue}
              </text>
              <text x={cx} y={baseY + 46} textAnchor="middle" fill={PALETTE.ink} fontFamily={FONT_BLACK} fontSize={32}>
                {b.label}
              </text>
              <text x={cx} y={baseY + 80} textAnchor="middle" fill={PALETTE.inkSoft} fontFamily={FONT_SANS} fontWeight={700} fontSize={23}>
                {b.sub}
              </text>

              {showConn && next && (
                <g opacity={connP}>
                  <path
                    d={`M ${x + barW + 28} ${y + 18} Q ${(cx + xs[idx + 1]) / 2} ${(y + nextY) / 2 - 22} ${xs[idx + 1] - barW / 2 - 14} ${nextY - 4}`}
                    fill="none"
                    stroke={toneMap[next.tone].text}
                    strokeWidth={3.5}
                    strokeDasharray="8 7"
                  />
                  <rect
                    x={(cx + xs[idx + 1]) / 2 - 80}
                    y={(y + nextY) / 2 - 36}
                    width={160}
                    height={42}
                    rx={12}
                    fill={PALETTE.ivory}
                    stroke={toneMap[next.tone].frontTop}
                    strokeWidth={2}
                  />
                  <text x={(cx + xs[idx + 1]) / 2} y={(y + nextY) / 2 - 7} textAnchor="middle" fill={toneMap[next.tone].text} fontFamily={FONT_BLACK} fontSize={22}>
                    {b.connectorToNext}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </MaterialCard>
  );
};

/**
 * 旗舰组件 #6：无框拉丝黄铜物理倾斜平衡天平（2–5 块漆金砝码压低左臂）
 */
export const BrassBalanceScaleWidget: React.FC<{
  frame: number;
  startAt: number;
  outAt: number;
  config: BrassBalanceScaleScene['props'];
}> = ({frame, startAt, outAt, config}) => {
  const {fps} = useVideoConfig();
  if (frame < startAt) return null;
  const inP = easeOutQuart(clamp01((frame - startAt) / 14));
  const outP = 1 - clamp01((frame - outAt) / 10);
  if (outP <= 0) return null;

  const weights = config.weights.slice(0, 5);
  let targetTilt = 0;
  weights.forEach((w, idx) => {
    if (frame >= w.at) {
      const p = spring({frame: frame - w.at, fps, config: {damping: 11, stiffness: 155, mass: 0.9}});
      targetTilt -= (14.8 / weights.length) * Math.min(1.06, p);
      if (idx === weights.length - 1 && p > 0.95) targetTilt = Math.max(-16.5, targetTilt);
    }
  });

  const toneBg = {
    vermilion: ['#D94336', '#941E15'],
    amber: ['#D97706', '#92400E'],
    bronze: ['#B45309', '#78350F'],
  };

  const count = weights.length;
  const blockW = count <= 4 ? 136 : 114;
  const gap = count <= 4 ? 14 : 10;
  const totalBlockSpan = count * blockW + (count - 1) * gap;
  const startLeft = -690 + Math.max(0, (600 - totalBlockSpan) / 2);

  return (
    <div style={{position: 'absolute', left: 110, top: 340, width: 1700, height: 590, opacity: inP * outP, zIndex: 35}}>
      <svg width={1700} height={580} viewBox="0 0 1700 580">
        <defs>
          <linearGradient id="xt65-brassBeam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#B88735" />
            <stop offset="50%" stopColor="#F8D486" />
            <stop offset="100%" stopColor="#B88735" />
          </linearGradient>
        </defs>

        <polygon points="850,335 776,496 924,496" fill="rgba(26,21,16,0.92)" stroke="#E5B454" strokeWidth={3} />
        <rect x={696} y={494} width={308} height={20} rx={10} fill="url(#xt65-brassBeam)" />

        <g transform={`translate(850, 342) rotate(${targetTilt.toFixed(2)})`}>
          <rect x={-740} y={-12} width={1480} height={24} rx={12} fill="url(#xt65-brassBeam)" stroke="#FFF3D1" strokeWidth={1.5} />
          <circle cx={0} cy={0} r={20} fill={PALETTE.ink} stroke="#F8D486" strokeWidth={5} />

          {weights.map((w, idx) => {
            if (frame < w.at) return null;
            const drop = spring({frame: frame - w.at, fps, config: {damping: 12, stiffness: 195, mass: 0.8}});
            const yOff = lerp(-150, 0, Math.min(1, drop));
            const xPos = startLeft + idx * (blockW + gap);
            const colors = toneBg[w.tone ?? (idx % 2 === 0 ? 'vermilion' : 'amber')];
            return (
              <g key={idx} transform={`translate(${xPos}, ${-124 + yOff})`} opacity={Math.min(1, drop * 1.4)}>
                <rect width={blockW} height={106} rx={16} fill={colors[0]} stroke="#FDE68A" strokeWidth={2.5} />
                <rect x={4} y={6} width={blockW - 8} height={22} rx={10} fill="rgba(255,255,255,0.22)" />
                <text x={blockW / 2} y={66} textAnchor="middle" fill={PALETTE.white} fontFamily={FONT_BLACK} fontSize={count <= 4 ? 42 : 34}>
                  {w.label}
                </text>
              </g>
            );
          })}

          <g transform="translate(230, -124)">
            <rect width={430} height={108} rx={18} fill={PALETTE.ivory} stroke="#C99A44" strokeWidth={3} />
            <text x={215} y={50} textAnchor="middle" fill={PALETTE.ink} fontFamily={FONT_BLACK} fontSize={34}>
              {config.rightPlaque.title}
            </text>
            <text x={215} y={88} textAnchor="middle" fill={PALETTE.vermilion} fontFamily={FONT_SANS} fontWeight={700} fontSize={24}>
              {config.rightPlaque.sub}
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
};
