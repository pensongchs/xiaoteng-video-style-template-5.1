import React from 'react';
import {AbsoluteFill} from 'remotion';

/** 固定版式坐标。各组件各自完成景深入场，已落位的文字保持原位。 */
export const SpatialMotion: React.FC<{children: React.ReactNode}> = ({children}) =>
  <AbsoluteFill style={{perspective: 2400, perspectiveOrigin: '46% 52%'}}>
    <AbsoluteFill style={{transformStyle: 'preserve-3d'}}>{children}</AbsoluteFill>
  </AbsoluteFill>;
