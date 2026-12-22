import React from 'react';
import {useCurrentFrame} from 'remotion';
import type {CaptionEntry} from '../types/episode';
import {FONT_SANS, PALETTE, clamp01} from './DesignSystem';

/**
 * 底部居中无标点关键词高亮字幕 + 随真实人声 RMS 响度跳动的音频波形图标
 * 自动根据所在幕次的 lightSubtitle 属性在「暖炭黑金」与「暖象牙浅底」间平滑适配。
 */
export const SubtitleOverlay: React.FC<{
  captions: CaptionEntry[];
  voiceLevels: number[];
  accentColor?: string;
  lightTheme?: boolean;
}> = ({captions, voiceLevels, accentColor = PALETTE.gold, lightTheme = false}) => {
  const frame = useCurrentFrame();
  const active = captions.find((c) => frame >= c.startFrame && frame < c.endFrame);
  if (!active) return null;

  const fadeIn = clamp01((frame - active.startFrame) / 4);
  const fadeOut = clamp01((active.endFrame - frame) / 4);
  const opacity = Math.min(fadeIn, fadeOut);
  const yOffset = (1 - fadeIn) * 6;

  const level = voiceLevels[Math.min(voiceLevels.length - 1, Math.max(0, frame))] ?? 0.35;
  const bars = [0, 1, 2, 3].map((i) => {
    const wave = 0.52 + 0.48 * Math.sin(frame * 0.48 + i * 1.5);
    return Math.max(5, Math.min(22, 5 + level * 19 * wave));
  });

  const renderHighlighted = (text: string, hl: string[] = []) => {
    const valid = hl.filter((w) => w && text.includes(w));
    if (!valid.length) return text;
    const escaped = valid.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const regex = new RegExp(`(${escaped})`, 'g');
    const parts = text.split(regex);
    return parts.map((part, idx) => {
      const isHl = valid.includes(part);
      return (
        <span
          key={idx}
          style={
            isHl
              ? {
                  color: lightTheme ? '#B83226' : accentColor,
                  fontWeight: 700,
                  textShadow: lightTheme ? 'none' : `0 0 12px ${accentColor}55`,
                }
              : undefined
          }
        >
          {part}
        </span>
      );
    });
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 30,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 95,
        pointerEvents: 'none',
        opacity,
        transform: `translate3d(0, ${yOffset.toFixed(1)}px, 0)`,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 16,
          padding: '10px 28px 10px 20px',
          borderRadius: 999,
          background: lightTheme
            ? 'linear-gradient(150deg, rgba(250, 247, 241, 0.94), rgba(242, 236, 224, 0.94))'
            : 'linear-gradient(150deg, rgba(24, 21, 18, 0.84), rgba(16, 14, 12, 0.90))',
          border: lightTheme ? '1.5px solid rgba(182, 152, 98, 0.55)' : '1px solid rgba(232, 184, 88, 0.28)',
          boxShadow: lightTheme
            ? '0 10px 30px rgba(24, 18, 10, 0.14), inset 0 1px 0 rgba(255,255,255,0.96)'
            : '0 12px 34px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 245, 224, 0.18)',
          backdropFilter: 'blur(22px) saturate(175%)',
          maxWidth: '88%',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            paddingRight: 10,
            borderRight: lightTheme ? '1px solid rgba(15,23,42,0.14)' : '1px solid rgba(255,255,255,0.16)',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M4 9.5H8.2L13.5 5V19L8.2 14.5H4V9.5Z" fill={lightTheme ? '#B83226' : accentColor} opacity={0.95} />
          </svg>
          <div style={{display: 'flex', alignItems: 'center', gap: 3, height: 22}}>
            {bars.map((h, idx) => (
              <div
                key={idx}
                style={{
                  width: 3,
                  height: h,
                  borderRadius: 2,
                  background: lightTheme ? '#B83226' : accentColor,
                }}
              />
            ))}
          </div>
        </div>

        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 32,
            fontWeight: 700,
            lineHeight: 1.24,
            letterSpacing: '0.03em',
            color: lightTheme ? '#181614' : '#FCFBF8',
            whiteSpace: 'nowrap',
          }}
        >
          {renderHighlighted(active.text, active.hl)}
        </div>
      </div>
    </div>
  );
};
