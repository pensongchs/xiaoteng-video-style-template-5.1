import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Chip, GoldText, ReadabilityCtx, TextVeil, useOutsideText} from './components';
import {Tile, Title} from '../cards51/SmallCards';
import {CARD_TYPE, FONT, glassEnter} from './tokens';
import type {Rect} from './grid';
import type {OutroData} from './types';
import {estWidth} from './content-guard.ts';

type OutroProps = {
  data: OutroData;
  text: Rect;
  lineAt: number;
  pointAt: number[];
  noteAt: number;
};

const Summary: React.FC<OutroProps> = ({data, text, lineAt, pointAt, noteAt}) => {
  const frame = useCurrentFrame();
  const outside = useOutsideText();
  const titleProgress = glassEnter(frame, lineAt, 'soft');
  const noteProgress = glassEnter(frame, noteAt, 'enter');
  const points = data.points ?? [];
  const rowHeight = 92;
  const cardType = CARD_TYPE.S;
  const pointWidth = Math.max(0, ...points.map((point) => estWidth(point, cardType.title)));
  const cardWidth = Math.min(text.w, Math.max(440, Math.ceil((cardType.padX * 2 + 48 + 20 + pointWidth) / 0.65 / 4) * 4));

  return <div style={{position: 'absolute', left: text.x, top: text.y, width: text.w, height: text.h,
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, textAlign: 'center'}}>
    {data.eyebrow && <div><Chip start={Math.max(0, lineAt - 8)}>{data.eyebrow}</Chip></div>}
    {data.line && <div style={{position: 'relative', width: '100%', opacity: titleProgress, transform: `translateY(${(1 - titleProgress) * 24}px)`}}>
      <TextVeil r={{x: 0, y: 0, w: text.w, h: 124}} />
      <div style={{fontFamily: FONT.title, fontSize: 84, lineHeight: 1.25, whiteSpace: 'pre-line', ...outside}}><GoldText text={data.line} /></div>
    </div>}
    {points.map((point, index) => <div key={index} style={{position: 'relative', width: cardWidth, height: rowHeight, flexShrink: 0}}>
      <Tile x={0} y={0} w={cardWidth} h={rowHeight} tone={index === points.length - 1 ? 'champ' : 'navy'} at={pointAt[index]} size="S" from="right">
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
          <span data-deco style={{width: 48, height: 48, borderRadius: 14, flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'color-mix(in srgb, var(--acc-raw) 24%, transparent)', border: '1.5px solid var(--acc-raw)'}}>
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" style={{stroke: 'var(--acc-hi)'}}><path d="M5 13.5l5.5 5.5L21 7.5" /></svg>
          </span>
          <Title style={{textAlign: 'left', whiteSpace: 'normal', overflowWrap: 'anywhere'}}>{point}</Title>
        </div>
      </Tile>
    </div>)}
    {data.note && <div style={{fontFamily: FONT.body, fontWeight: 700, fontSize: cardType.caption,
      lineHeight: cardType.lh, opacity: noteProgress, transform: `translateY(${(1 - noteProgress) * 14}px)`, ...outside}}>
      {data.note}
    </div>}
  </div>;
};

export const OutroScene: React.FC<OutroProps> = (props) => (
  <ReadabilityCtx.Provider value={{bright: true}}><Summary {...props} /></ReadabilityCtx.Provider>
);
