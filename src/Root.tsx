import React from 'react';
import {Composition} from 'remotion';
import {MainComposition, episode} from './MainComposition';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideo"
        component={MainComposition}
        durationInFrames={episode.totalFrames}
        fps={episode.fps}
        width={1920}
        height={1080}
      />
    </>
  );
};
