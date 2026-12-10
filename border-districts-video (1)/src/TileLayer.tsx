import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {H, W} from './config';
import {Cam, PLANE, TILE} from './math';

export const TileLayer: React.FC<{cam: Cam}> = ({cam}) => {
  const z = Math.round(cam.zoom);
  const scale = 2 ** (cam.zoom - z);
  const n = 2 ** z;
  const cx = cam.x * n * TILE, cy = cam.y * n * TILE;
  const b = (cam.bearing * Math.PI) / 180;
  const hw = (PLANE.w * Math.abs(Math.cos(b)) + PLANE.h * Math.abs(Math.sin(b))) / 2 / scale;
  const hh = (PLANE.w * Math.abs(Math.sin(b)) + PLANE.h * Math.abs(Math.cos(b))) / 2 / scale;
  const tiles: React.ReactNode[] = [];
  for (let x = Math.floor((cx - hw) / TILE); x <= Math.floor((cx + hw) / TILE); x++) {
    for (let y = Math.floor((cy - hh) / TILE); y <= Math.floor((cy + hh) / TILE); y++) {
      if (y < 0 || y >= n) continue;
      tiles.push(
        <Img
          key={`${z}-${x}-${y}`}
          src={`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${((x % n) + n) % n}`}
          maxRetries={5}
          style={{
            position: 'absolute',
            left: PLANE.w / 2 + (x * TILE - cx) * scale,
            top: PLANE.h / 2 + (y * TILE - cy) * scale,
            width: TILE * scale + 1,
            height: TILE * scale + 1,
          }}
        />,
      );
    }
  }
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute', width: PLANE.w, height: PLANE.h,
          left: (W - PLANE.w) / 2, top: (H - PLANE.h) / 2,
          transform: `perspective(${PLANE.persp}px) rotateX(${cam.pitch}deg) rotateZ(${cam.bearing}deg)`,
          filter: 'brightness(0.85) contrast(1.08) saturate(0.9)',
        }}
      >
        {tiles}
      </div>
    </AbsoluteFill>
  );
};
