import {Easing, interpolate} from 'remotion';
import geo from './geo.json';
import {CAMERA, FPS, H, LEAD, Target, W, WORLD} from './config';

export type Pt = [number, number];
export type Geo = {bd: Pt[][]; india: Pt[][]; districts: Record<string, {rings: Pt[][]; border: Pt[][]}>};
export const GEO = geo as unknown as Geo;

export const PLANE = {w: 2000, h: 3000, persp: 2600};
export const TILE = 256;
export const f = (sec: number) => Math.round((sec - LEAD) * FPS);
export const ramp = (frame: number, a: number, b: number, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(frame, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});

// lng/lat -> ০..১ Web Mercator
export const merc = ([lng, lat]: Pt): Pt => {
  const s = Math.sin((lat * Math.PI) / 180);
  return [(lng + 180) / 360, 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)];
};

type View = {x: number; y: number; zoom: number};
const fit = (t: Target): View => {
  if (t === 'world') {
    const [x, y] = merc([WORLD.lng, WORLD.lat]);
    return {x, y, zoom: WORLD.zoom};
  }
  const pts = (t === 'bd' ? GEO.bd : t === 'india' ? GEO.india : GEO.districts[t].rings).flat().map(merc);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const zoom = Math.log2(Math.min((W * (t === 'india' ? 0.85 : 0.7)) / ((x1 - x0) * TILE), (H * 0.42) / ((y1 - y0) * TILE)));
  return {x: (x0 + x1) / 2, y: (y0 + y1) / 2, zoom};
};

export type Cam = View & {pitch: number; bearing: number};
export const camera = (frame: number): Cam => {
  const t = frame / FPS;
  let i = 0;
  while (i < CAMERA.length - 2 && t > CAMERA[i + 1][0]) i++;
  const [t0, a, dz0, p0, b0] = CAMERA[i];
  const [t1, b, dz1, p1, b1] = CAMERA[i + 1];
  const k = ramp(t, t0, t1);
  const A = fit(a), B = fit(b);
  const mix = (m: number, n: number) => m + (n - m) * k;
  // দূরে যেতে হলে মাঝপথে একটু জুম-আউট
  const dist = Math.hypot(B.x - A.x, B.y - A.y) * TILE * 2 ** Math.min(A.zoom, B.zoom);
  const dip = a === b ? 0 : Math.min(1, dist / 1200);
  return {
    x: mix(A.x, B.x),
    y: mix(A.y, B.y),
    zoom: mix(A.zoom + dz0, B.zoom + dz1) - dip * Math.sin(Math.PI * k),
    pitch: mix(p0, p1),
    bearing: mix(b0, b1),
  };
};

// CSS: perspective() rotateX() rotateZ() এর হুবহু গণিত
export const makeProjector = (c: Cam) => {
  const size = TILE * 2 ** c.zoom;
  const p = (c.pitch * Math.PI) / 180, b = (c.bearing * Math.PI) / 180;
  return (ll: Pt): Pt => {
    const [mx, my] = merc(ll);
    const dx = (mx - c.x) * size, dy = (my - c.y) * size;
    const rx = dx * Math.cos(b) - dy * Math.sin(b);
    const ry = dx * Math.sin(b) + dy * Math.cos(b);
    const s = PLANE.persp / (PLANE.persp - ry * Math.sin(p));
    return [W / 2 + rx * s, H / 2 + ry * Math.cos(p) * s];
  };
};
export const toPath = (lines: Pt[][], pr: (p: Pt) => Pt, close = true) =>
  lines.map((l) => 'M' + l.map((q) => pr(q).map((v) => v.toFixed(1)).join(',')).join('L') + (close ? 'Z' : '')).join('');
export const bounds = (lines: Pt[][], pr: (p: Pt) => Pt) => {
  const pts = lines.flat().map(pr);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return {x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys)};
};
