import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/hind-siliguri/700.css';
import {C, CREDIT, DISTRICTS, DURATION, H, INTRO, OUTRO, SFX_TRIM_FRAMES, SFX_VOLUME, W} from './config';
import {GEO, Pt, bounds, camera, f, makeProjector, ramp, toPath} from './math';
import {TileLayer} from './TileLayer';
import {BigText, Counter, FONT, Questions, RankBadge, bn} from './parts';

type Pr = (p: Pt) => Pt;

// দেশের সীমানার ভেতরে পতাকা (মাস্ক), ২-৩ সেকেন্ড থেকে মিলিয়ে যায়
const Flag: React.FC<{id: 'bd' | 'india'; pr: Pr; from: number; to: number}> = ({id, pr, from, to}) => {
  const frame = useCurrentFrame();
  if (frame < from || frame > to) return null;
  const lines = GEO[id];
  const d = toPath(lines, pr);
  const color = id === 'bd' ? C.teal : C.amber;
  const draw = ramp(frame, from, from + 27);
  const fill = ramp(frame, from + 18, from + 33) * (1 - ramp(frame, to - 15, to));
  const {x0, x1, y0, y1} = bounds(lines, pr);
  const w = x1 - x0, h = y1 - y0;
  const cx = x0 + w * (id === 'bd' ? 0.47 : 0.38), cy = y0 + h * 0.5;
  return (
    <g opacity={1 - ramp(frame, to - 9, to)}>
      <clipPath id={`clip-${id}`}><path d={d} /></clipPath>
      <g clipPath={`url(#clip-${id})`} opacity={0.85 * fill}>
        {id === 'bd' ? (
          <>
            <rect x={x0} y={y0} width={w} height={h} fill="#006A4E" />
            <circle cx={cx} cy={cy} r={w * 0.2} fill="#F42A41" />
          </>
        ) : (
          <>
            {['#FF9933', '#FFFFFF', '#138808'].map((c, i) => (
              <rect key={c} x={x0} y={y0 + (h * i) / 3} width={w} height={h / 3 + 1} fill={c} />
            ))}
            <g stroke="#000080" fill="none" transform={`translate(${cx} ${cy})`}>
              <circle r={h * 0.13} strokeWidth={7} />
              {Array.from({length: 24}, (_, i) => (
                <line key={i} y2={h * 0.13} strokeWidth={3} transform={`rotate(${i * 15})`} />
              ))}
            </g>
          </>
        )}
      </g>
      <path d={d} fill="none" stroke={color} strokeWidth={5} pathLength={1} strokeDasharray="1"
        strokeDashoffset={1 - draw} style={{filter: `drop-shadow(0 0 10px ${color})`}} />
    </g>
  );
};

const District: React.FC<{d: (typeof DISTRICTS)[number]; pr: Pr}> = ({d, pr}) => {
  const frame = useCurrentFrame();
  const from = f(d.rankAt) + 45, to = f(d.end);
  const inOutro = frame >= f(OUTRO.at);
  if (!inOutro && (frame < from || frame > to)) return null;
  const g = GEO.districts[d.key];
  const path = toPath(g.rings, pr);
  const draw = inOutro ? 1 : ramp(frame, from, from + 30);
  const fill = inOutro ? ramp(frame, f(OUTRO.at), f(OUTRO.at) + 15) : ramp(frame, f(d.nameAt), f(d.nameAt) + 12);
  const line = ramp(frame, f(d.borderAt), f(d.borderAt) + 45);
  const fade = inOutro ? 1 : 1 - ramp(frame, to - 9, to);
  return (
    <g opacity={fade}>
      {!inOutro && (
        <path d={`M0,0H${W}V${H}H0Z${path}`} fillRule="evenodd" fill="#000" opacity={0.45 * ramp(frame, from, from + 12)} />
      )}
      <path d={path} fill={d.color} fillOpacity={0.55 * fill} stroke={d.color} strokeWidth={5} pathLength={1}
        strokeDasharray="1" strokeDashoffset={1 - draw} style={{filter: `drop-shadow(0 0 12px ${d.color})`}} />
      {!inOutro && line > 0 && g.border.map((l, i) => (
        <path key={i} d={toPath([l], pr, false)} fill="none" stroke={C.white} strokeWidth={10} strokeLinecap="round"
          pathLength={1} strokeDasharray="1" strokeDashoffset={1 - line} style={{filter: 'drop-shadow(0 0 10px #E5252A)'}} />
      ))}
    </g>
  );
};

// ছোট লোকেটার: বাংলাদেশের মধ্যে জেলাটি কোথায়
const Locator: React.FC<{d: (typeof DISTRICTS)[number]}> = ({d}) => {
  const frame = useCurrentFrame();
  const from = f(d.rankAt) + 45, to = f(d.end);
  if (frame < from || frame > to) return null;
  const pr: Pr = ([lng, lat]) => [(lng - 87.9) * 48, (26.75 - lat) * 52];
  return (
    <svg width={260} height={320} style={{position: 'absolute', right: 80, top: 160, overflow: 'visible',
      opacity: ramp(frame, from, from + 10) * (1 - ramp(frame, to - 9, to))}}>
      <path d={toPath(GEO.bd, pr)} fill={C.navy} fillOpacity={0.85} stroke={C.teal} strokeWidth={3} />
      <path d={toPath(GEO.districts[d.key].rings, pr)} fill={d.color} stroke={C.white} strokeWidth={2} />
    </svg>
  );
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender('font'));
  useEffect(() => {
    document.fonts.load("700 80px 'Hind Siliguri'", 'বাংলা').then(() => continueRender(handle));
  }, [handle]);

  const cam = camera(frame);
  const pr = makeProjector(cam);
  const introTo = f(INTRO.end);
  const outro = f(OUTRO.at);
  const pops = [f(0.3), f(INTRO.indiaAt), outro, ...DISTRICTS.flatMap((d) => [f(d.rankAt), f(d.nameAt), f(d.kmAt)])];

  return (
    <AbsoluteFill style={{background: C.navy}}>
      <TileLayer cam={cam} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.35))'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <path d={toPath(GEO.bd, pr)} fill="none" stroke={C.teal} strokeWidth={2.5} opacity={0.8 * ramp(frame, 10, 40)} />
        <Flag id="bd" pr={pr} from={f(INTRO.bdAt) + 6} to={f(INTRO.indiaAt) + 6} />
        <Flag id="india" pr={pr} from={f(INTRO.indiaAt)} to={introTo} />
        {DISTRICTS.map((d) => <District key={d.key} d={d} pr={pr} />)}
      </svg>

      {/* হুক শিরোনাম */}
      <div style={{position: 'absolute', top: 220, width: W}}>
        <BigText text={INTRO.hook1} from={4} to={introTo} size={80} by="word" />
        <BigText text={INTRO.hook2} from={f(INTRO.questionAt)} to={introTo} size={124} color={C.gold} by="word" />
      </div>
      <Questions from={f(INTRO.questionAt)} />

      {DISTRICTS.map((d) => {
        const b = bounds(GEO.districts[d.key].rings, pr);
        return (
          <React.Fragment key={d.key}>
            <RankBadge rank={d.rank} color={d.color} from={f(d.rankAt)} to={f(d.end)} />
            <Locator d={d} />
            {/* ম্যাপের সমতলে কাত করা জেলার নাম, জেলার ঠিক নিচে */}
            <div style={{position: 'absolute', left: 0, width: W, top: Math.min(b.y1 + 10, 1230),
              transform: `perspective(1400px) rotateX(${cam.pitch * 0.7}deg) rotateZ(${cam.bearing}deg)`}}>
              <BigText text={d.name} from={f(d.nameAt)} to={f(d.end)} size={116} />
            </div>
            <Counter km={d.km} decimals={d.decimals} from={f(d.kmAt)} to={f(d.end)} />
          </React.Fragment>
        );
      })}

      {/* শেষের রিক্যাপ */}
      <div style={{position: 'absolute', top: 160, width: W}}>
        <BigText text={OUTRO.title} from={outro} to={f(DURATION)} size={100} color={C.gold} by="word" />
      </div>
      {[...DISTRICTS].reverse().map((d, i) => (
        <div key={d.key} style={{position: 'absolute', left: 140, width: W - 280, top: 1250 + i * 100, height: 86,
          borderRadius: 43, background: 'rgba(7,18,31,0.88)', border: `4px solid ${d.color}`, display: 'flex',
          alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', boxSizing: 'border-box',
          fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.white,
          opacity: ramp(frame, outro + 8 + i * 5, outro + 18 + i * 5),
          transform: `translateY(${(1 - ramp(frame, outro + 8 + i * 5, outro + 18 + i * 5)) * 40}px)`}}>
          <span>{bn(String(i + 1))}. {d.name}</span>
          <span style={{color: C.gold}}>{bn(d.km.toFixed(d.decimals))} কিমি</span>
        </div>
      ))}
      <div style={{position: 'absolute', top: 1665, width: W}}>
        <BigText text={OUTRO.cta} from={outro + 45} to={f(DURATION)} size={52} by="word" />
      </div>
      <div style={{position: 'absolute', left: 40, bottom: 40, fontFamily: 'sans-serif', fontSize: 19,
        color: C.white, opacity: 0.7 * ramp(frame, outro, outro + 15)}}>
        {CREDIT}
      </div>

      <AbsoluteFill style={{background: '#000', opacity: ramp(frame, DURATION * 30 - 12, DURATION * 30 - 1)}} />
      <Audio src={staticFile('audio/voice.mp3')} />
      {pops.map((at) => (
        <Sequence key={at} from={at} durationInFrames={20}>
          <Audio src={staticFile('audio/pop.mp3')} volume={SFX_VOLUME} startFrom={SFX_TRIM_FRAMES} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
