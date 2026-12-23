import React from 'react';

const snowDots = Array.from({ length: 46 }, (_, index) => ({
  left: `${(index * 37 + 11) % 100}%`,
  size: `${1.5 + ((index * 13) % 34) / 10}px`,
  delay: `${-((index * 17) % 23)}s`,
  duration: `${10 + ((index * 7) % 13)}s`,
  opacity: 0.28 + ((index * 11) % 55) / 100,
  drift: `${((index * 19) % 50) - 25}px`,
}));

const snowflakes = [
  { left: '7%', top: '18%', size: 17, delay: '-4s', duration: '18s' },
  { left: '21%', top: '62%', size: 12, delay: '-11s', duration: '22s' },
  { left: '39%', top: '31%', size: 21, delay: '-8s', duration: '19s' },
  { left: '58%', top: '75%', size: 14, delay: '-15s', duration: '24s' },
  { left: '72%', top: '16%', size: 18, delay: '-2s', duration: '20s' },
  { left: '89%', top: '48%', size: 24, delay: '-13s', duration: '23s' },
  { left: '94%', top: '83%', size: 13, delay: '-6s', duration: '17s' },
];

export const ChristmasSnowfall: React.FC = () => (
  <div className="christmas-global-snow" aria-hidden="true">
    {snowDots.map((dot, index) => (
      <i key={`dot-${index}`} className="christmas-global-snow-dot" style={{
        left: dot.left,
        width: dot.size,
        height: dot.size,
        opacity: dot.opacity,
        animationDelay: dot.delay,
        animationDuration: dot.duration,
        '--snow-drift': dot.drift,
      } as React.CSSProperties} />
    ))}
    {snowflakes.map((flake, index) => (
      <svg key={`flake-${index}`} className="christmas-global-snowflake" viewBox="0 0 48 48" fill="none" aria-hidden="true" style={{
        left: flake.left,
        top: flake.top,
        width: flake.size,
        height: flake.size,
        animationDelay: flake.delay,
        animationDuration: flake.duration,
      }}>
        <path d="M24 3v42M5.8 13.5l36.4 21M5.8 34.5l36.4-21M15 6l18 36M33 6 15 42" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="24" cy="24" r="3" fill="currentColor" />
      </svg>
    ))}
  </div>
);
