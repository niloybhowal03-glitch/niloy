import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {DURATION, FPS, H, W} from './config';
import {Video} from './Video';

registerRoot(() =>
  React.createElement(Composition, {id: 'Video', component: Video, durationInFrames: DURATION * FPS, fps: FPS, width: W, height: H}),
);
