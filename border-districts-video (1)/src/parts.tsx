import React from 'react';
import {Easing, spring, useCurrentFrame} from 'remotion';
import {C, FPS, H, W} from './config';
import {ramp} from './math';

export const FONT = "'Hind Siliguri', sans-serif";
export const bn = (s: string) => s.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const graphemes = (s: string) =>
  Array.from(new (Intl as any).Segmenter('bn', {granularity: 'grapheme'}).segment(s), (x: any) => x.segment as string);
export const usePop = (at: number) => {
  const frame = useCurrentFrame();
  return spring({frame: frame - at, fps: FPS, config: {damping: 14, stiffness: 120}});
};
const out = (frame: number, end: number) => 1 - ramp(frame, end - 9, end);

// বড় লেখা: অক্ষর ধরে বা শব্দ ধরে ঢোকে
export const BigText: React.FC<{
  text: string; from: number; to: number; size: number; color?: string; by?: 'char' | 'word';
}> = ({text, from, to, size, color = C.white, by = 'char'}) => {
  const frame = useCurrentFrame();
  if (frame < from || frame > to) return null;
  const parts = by === 'char' ? graphemes(text) : text.split(' ');
  const gone = out(frame, to);
  return (
    <div style={{display: 'flex', justifyContent: 'center', whiteSpace: 'pre', opacity: gone,
      transform: `translateY(${(1 - gone) * -30}px)`, fontFamily: FONT, fontWeight: 700, fontSize: size, color, lineHeight: 1.3}}>
      {parts.map((p, i) => {
        const s = spring({frame: frame - from - i * (by === 'char' ? 1.3 : 3), fps: FPS, config: {damping: 14}});
        const dir = by === 'word' ? [0, 1] : [[0, -1], [0, 1], [-1, 0], [1, 0]][i % 4];
        return (
          <span key={i} style={{display: 'inline-block', opacity: Math.min(1, s),
            transform: `translate(${dir[0] * (1 - s) * 60}px, ${dir[1] * (1 - s) * 60}px) scale(${0.6 + 0.4 * s})`,
            filter: `blur(${Math.max(0, 1 - s) * 8}px)`,
            WebkitTextStroke: `8px ${C.navy}`, paintOrder: 'stroke fill', textShadow: '0 6px 24px #000'}}>
            {p + (by === 'word' && i < parts.length - 1 ? ' ' : '')}
          </span>
        );
      })}
    </div>
  );
};

export const RankBadge: React.FC<{rank: string; color: string; from: number; to: number}> = ({rank, color, from, to}) => {
  const frame = useCurrentFrame();
  const s = usePop(from);
  if (frame < from || frame > to) return null;
  return (
    <div style={{position: 'absolute', top: 170, left: 100, width: 190, height: 190, borderRadius: 95,
      background: C.navy, border: `9px solid ${color}`, boxShadow: `0 0 36px ${color}`, color: C.gold,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700,
      fontSize: 120, transform: `scale(${s})`, opacity: out(frame, to)}}>
      {rank}
    </div>
  );
};

export const Counter: React.FC<{km: number; decimals: number; from: number; to: number}> = ({km, decimals, from, to}) => {
  const frame = useCurrentFrame();
  const s = usePop(from);
  if (frame < from || frame > to) return null;
  const k = ramp(frame, from + 6, from + 48, Easing.out(Easing.exp));
  const pulse = 1 + 0.08 * Math.sin(Math.PI * ramp(frame, from + 48, from + 58));
  return (
    <div style={{position: 'absolute', left: 0, width: W, top: H - 520, textAlign: 'center', fontFamily: FONT,
      fontWeight: 700, color: C.white, opacity: out(frame, to), transform: `scale(${(0.8 + 0.2 * s) * pulse})`,
      textShadow: '0 4px 20px #000, 0 0 12px #000'}}>
      <div style={{fontSize: 48}}>প্রায়</div>
      <div style={{fontSize: 180, lineHeight: 1.15, color: C.gold}}>{bn((km * k).toFixed(decimals))}</div>
      <div style={{fontSize: 52}}>কিলোমিটার সীমান্ত</div>
    </div>
  );
};

export const Questions: React.FC<{from: number}> = ({from}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {[[180, 760], [850, 700], [260, 1330], [820, 1260]].map(([x, y], i) => {
        const t = frame - from - i * 7;
        if (t < 0 || t > 45) return null;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y - t * 2, fontFamily: FONT, fontWeight: 700,
            fontSize: 130, color: C.gold, WebkitTextStroke: `8px ${C.navy}`, paintOrder: 'stroke fill',
            opacity: 1 - ramp(t, 30, 45), transform: `scale(${spring({frame: t, fps: FPS})}) rotate(${i % 2 ? 12 : -12}deg)`}}>
            ?
          </div>
        );
      })}
    </>
  );
};
