import type { CSSProperties } from 'react';
import { useEffect, useState } from 'react';

const PETALS = [
  { left: '4%', size: 15, duration: '34s', delay: '-3s', sway: '18px', tilt: '24deg', shape: 0, tone: 'rose' },
  { left: '11%', size: 19, duration: '41s', delay: '-11s', sway: '-22px', tilt: '-28deg', shape: 1, tone: 'blush' },
  { left: '19%', size: 13, duration: '32s', delay: '-7s', sway: '15px', tilt: '30deg', shape: 2, tone: 'deepRose' },
  { left: '27%', size: 17, duration: '44s', delay: '-15s', sway: '-18px', tilt: '-22deg', shape: 0, tone: 'peach' },
  { left: '35%', size: 14, duration: '36s', delay: '-2s', sway: '20px', tilt: '26deg', shape: 1, tone: 'rose' },
  { left: '43%', size: 20, duration: '46s', delay: '-9.5s', sway: '-24px', tilt: '-30deg', shape: 2, tone: 'blush' },
  { left: '51%', size: 15, duration: '35s', delay: '-14s', sway: '16px', tilt: '22deg', shape: 0, tone: 'deepRose' },
  { left: '59%', size: 18, duration: '40s', delay: '-5.5s', sway: '-20px', tilt: '-26deg', shape: 1, tone: 'rose' },
  { left: '67%', size: 13, duration: '31s', delay: '-12.5s', sway: '14px', tilt: '28deg', shape: 2, tone: 'peach' },
  { left: '74%', size: 19, duration: '43s', delay: '-8s', sway: '-22px', tilt: '-24deg', shape: 0, tone: 'blush' },
  { left: '81%', size: 16, duration: '37s', delay: '-4s', sway: '18px', tilt: '25deg', shape: 1, tone: 'deepRose' },
  { left: '88%', size: 14, duration: '32s', delay: '-13.5s', sway: '-15px', tilt: '-28deg', shape: 2, tone: 'rose' },
  { left: '94%', size: 17, duration: '42s', delay: '-6.5s', sway: '18px', tilt: '23deg', shape: 0, tone: 'blush' },
  { left: '97%', size: 13, duration: '34s', delay: '-16s', sway: '-14px', tilt: '-20deg', shape: 1, tone: 'peach' },
] as const;

const FALLING_ITEMS = [
  ...PETALS.map((item) => ({ ...item, kind: 'petal' as const })),
  { left: '15%', size: 19, duration: '38s', delay: '-5s', sway: '-16px', tilt: '-16deg', shape: 0, tone: 'rose', kind: 'heart' as const },
  { left: '39%', size: 17, duration: '36s', delay: '-16s', sway: '17px', tilt: '14deg', shape: 0, tone: 'blush', kind: 'heart' as const },
  { left: '63%', size: 21, duration: '42s', delay: '-9s', sway: '-18px', tilt: '-13deg', shape: 0, tone: 'deepRose', kind: 'heart' as const },
  { left: '91%', size: 17, duration: '34s', delay: '-12s', sway: '15px', tilt: '17deg', shape: 0, tone: 'peach', kind: 'heart' as const },
  { left: '31%', size: 20, duration: '39s', delay: '-20s', sway: '15px', tilt: '18deg', shape: 0, tone: 'blush', kind: 'snowflake' as const },
  { left: '72%', size: 16, duration: '35s', delay: '-7s', sway: '-13px', tilt: '-20deg', shape: 0, tone: 'rose', kind: 'snowflake' as const },
  { left: '96%', size: 22, duration: '43s', delay: '-27s', sway: '17px', tilt: '16deg', shape: 0, tone: 'peach', kind: 'snowflake' as const },
] as const;

const ITEM_IMAGES = {
  petal: '/assets/Cánh hoa đào hồng phấn.png',
  heart: '/assets/Trái tim cánh hoa đào hồng pastel.png',
  snowflake: '/assets/Bông tuyết pha lê lấp lánh.png',
} as const;

export function FallingPetals() {
  return (
    <div className="falling-petals" aria-hidden="true">
      {FALLING_ITEMS.map((petal, index) => {
        const imageSize = petal.kind === 'petal' ? petal.size * 1.65 : petal.kind === 'heart' ? petal.size * 0.9 : petal.size * 1.1;
        // Stable per item, so server rendering and hydration use the same scattered positions.
        const variation = (salt: number) => {
          const value = Math.sin((index + 1) * 127.1 + salt * 311.7) * 43758.5453;
          return value - Math.floor(value);
        };
        const baseLeft = Number.parseFloat(petal.left);
        const left = Math.max(1, Math.min(97, baseLeft + (variation(1) - 0.5) * 7));
        const sway = Number.parseFloat(petal.sway) * (0.65 + variation(2) * 0.7);
        const tilt = Number.parseFloat(petal.tilt) * (0.65 + variation(3) * 0.7);
        return (
          <span
            key={index}
            className={`falling-petal${petal.kind === 'snowflake' ? ' falling-snowflake' : ''}`}
            style={{
              left: `${left}%`,
              width: `${imageSize}px`,
              height: `${imageSize}px`,
              '--petal-duration': petal.duration,
              '--petal-delay': petal.delay,
              '--petal-sway': `${sway}px`,
              '--petal-tilt': `${tilt}deg`,
            } as CSSProperties}
          >
            <img className="falling-petal-image" src={ITEM_IMAGES[petal.kind]} alt="" draggable="false" />
          </span>
        );
      })}
    </div>
  );
}

const BURST_COUNT = 38;

export function PetalBurst() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timeout = window.setTimeout(() => setVisible(false), 3200);
    return () => window.clearTimeout(timeout);
  }, []);

  if (!visible) return null;

  return (
    <div className="petal-burst" aria-hidden="true">
      {Array.from({ length: BURST_COUNT }, (_, index) => {
        const seed = (salt: number) => {
          const value = Math.sin((index + 1) * 127.1 + salt * 311.7) * 43758.5453;
          return value - Math.floor(value);
        };
        const angle = Math.PI + (index / (BURST_COUNT - 1)) * Math.PI;
        const distance = 25 + seed(1) * 52;
        const driftX = Math.cos(angle) * distance * 0.72;
        const driftY = Math.sin(angle) * distance - 8 - seed(2) * 22;
        const spin = Math.round((seed(3) - 0.5) * 900);
        const size = 22 + seed(4) * 20;
        const delay = seed(5) * 0.32;

        return (
          <span
            className="petal-burst-piece"
            key={index}
            style={{
              width: `${size}px`,
              height: `${size}px`,
              '--burst-x': `${driftX}vw`,
              '--burst-y': `${driftY}vh`,
              '--burst-spin': `${spin}deg`,
              '--burst-delay': `${delay}s`,
              '--burst-duration': `${1.8 + seed(6) * 0.9}s`,
            } as CSSProperties}
          >
            <img src={ITEM_IMAGES.petal} alt="" draggable="false" />
          </span>
        );
      })}
    </div>
  );
}
