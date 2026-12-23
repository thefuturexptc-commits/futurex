import React from 'react';

export const FestiveOfferSanta: React.FC = () => (
  <div className="festive-offer-santa" aria-hidden="true">
    <svg viewBox="0 0 176 208" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="offer-santa-coat" x1="41" y1="71" x2="132" y2="174" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ff6869" /><stop offset=".36" stopColor="#d72c3d" /><stop offset=".76" stopColor="#9d1c31" /><stop offset="1" stopColor="#521829" />
        </linearGradient>
        <linearGradient id="offer-santa-hat" x1="52" y1="6" x2="126" y2="55" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f24e5b" /><stop offset=".52" stopColor="#c21f35" /><stop offset="1" stopColor="#7b172d" />
        </linearGradient>
        <linearGradient id="offer-santa-fur" x1="35" y1="30" x2="120" y2="89" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" /><stop offset=".46" stopColor="#edf1f3" /><stop offset="1" stopColor="#abb8c0" />
        </linearGradient>
        <linearGradient id="offer-santa-gold" x1="69" y1="104" x2="118" y2="158" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff0b0" /><stop offset=".32" stopColor="#dfb952" /><stop offset=".68" stopColor="#93632b" /><stop offset="1" stopColor="#ffe49b" />
        </linearGradient>
        <radialGradient id="offer-santa-face" cx="0" cy="0" r="1" gradientTransform="matrix(25 28 -27 24 75 49)" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffe3c2" /><stop offset=".65" stopColor="#e3ae83" /><stop offset="1" stopColor="#9e614c" />
        </radialGradient>
        <linearGradient id="offer-santa-glass" x1="45" y1="43" x2="108" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#13283a" /><stop offset=".5" stopColor="#030a12" /><stop offset=".8" stopColor="#1b3245" /><stop offset="1" stopColor="#03070c" />
        </linearGradient>
        <linearGradient id="offer-gift" x1="106" y1="78" x2="157" y2="131" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ff6663" /><stop offset=".5" stopColor="#bf2035" /><stop offset="1" stopColor="#68172b" />
        </linearGradient>
        <filter id="offer-santa-shadow" x="-25%" y="-20%" width="150%" height="155%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="blur" /><feOffset dy="3" result="offset" />
          <feComponentTransfer><feFuncA type="linear" slope=".28" /></feComponentTransfer>
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="offer-sparkle-glow" x="-120%" y="-120%" width="340%" height="340%">
          <feGaussianBlur stdDeviation="2" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <g filter="url(#offer-santa-shadow)">
        {/* Coat and shoulders */}
        <path d="M42 108c2-21 16-34 38-36 25-2 42 12 48 35l10 48c2 12-5 21-17 23-23 5-53 4-75-2-12-3-17-12-14-24Z" fill="url(#offer-santa-coat)" />
        <path d="M48 104c17 9 43 11 64 0l5 12c-18 14-49 15-69 1Z" fill="url(#offer-santa-fur)" />
        <path d="M36 153c25 9 68 11 101 0l4 13c-28 16-80 16-108 0Z" fill="url(#offer-santa-fur)" />
        <path d="M49 133c21 7 52 8 75 0" fill="none" stroke="#ffaaa0" strokeOpacity=".6" strokeWidth="2" />
        <path d="M46 140c22 8 59 9 82 1" stroke="#171b20" strokeWidth="8" />
        <rect x="78" y="135" width="19" height="19" rx="3" fill="url(#offer-santa-gold)" stroke="#fff0b5" strokeWidth="1.5" />
        <rect x="83" y="140" width="9" height="9" rx="1" fill="#442b18" />
        <path d="M57 171 51 190h18l8-17m34-1 8 18h18l-10-22" fill="#7e1b2b" />
        <path d="M49 187h22l3 9H47Zm65 0h22l5 9h-23Z" fill="#121b23" />

        {/* Face, shaped beard and cap */}
        <path d="M53 48c0-21 12-33 31-33 20 0 33 15 32 35l-5 25c-7 15-20 23-32 20-16-4-25-18-26-47Z" fill="url(#offer-santa-face)" />
        <path d="M54 48c6-12 20-17 33-14 12 3 22 9 28 18-2-17-14-30-31-31-17-1-29 10-30 27Z" fill="#ece9e4" />
        <path d="M47 47c1-27 17-42 39-40 18 2 31 12 35 28-18-9-40-9-61 1Z" fill="url(#offer-santa-hat)" />
        <path d="M47 43c20-10 49-13 72-4" fill="none" stroke="url(#offer-santa-fur)" strokeWidth="10" strokeLinecap="round" />
        <path d="M116 31c11-2 17 5 14 14-2 6-9 9-15 5-6-4-6-13 1-19Z" fill="url(#offer-santa-fur)" />
        <path d="M55 59c9 5 21 5 29 0 5-4 10-4 15 0 6 5 14 4 20-1 0 24-11 40-29 42-19 1-34-15-35-41Z" fill="url(#offer-santa-fur)" />
        <path d="M58 61c8-5 20-5 27 0m14 0c7-5 17-5 23 0" fill="none" stroke="#c4cbd0" strokeWidth="1.4" />
        <path d="M52 51c7-7 19-8 28-3l-1 14c-8 6-18 5-26-1Zm35-3c9-6 21-5 28 2l-2 11c-8 6-18 6-26 0Z" fill="url(#offer-santa-glass)" stroke="#172632" strokeWidth="2" />
        <path d="M57 51 72 49m35 1 7 3" stroke="#6fd7f6" strokeOpacity=".8" strokeWidth="1.8" />
        <path d="M80 55h7" stroke="#16232d" strokeWidth="3" />
        <path d="M81 67c3 3 7 3 10 0" fill="none" stroke="#a15d4b" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M69 76c8 7 22 8 32 1" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="4" strokeLinecap="round" />

        {/* Waving arm */}
        <g className="festive-offer-santa-wave">
          <path d="M42 99c-13-4-22-13-26-26" fill="none" stroke="url(#offer-santa-coat)" strokeWidth="13" strokeLinecap="round" />
          <path d="M12 75c-6-5-7-12-3-16 4-4 9-2 11 3l5 10c2 5-2 10-7 11Z" fill="url(#offer-santa-fur)" />
          <path d="m7 65 7-5m-3 13 8-5" stroke="#bec7cc" strokeWidth="1.4" strokeLinecap="round" />
        </g>

        {/* Gift presentation arm */}
        <path d="M116 99c12-4 18-1 24 7" fill="none" stroke="url(#offer-santa-coat)" strokeWidth="12" strokeLinecap="round" />
        <path d="M136 103c5-4 11-1 12 4-1 6-6 9-11 7l-7-4Z" fill="url(#offer-santa-fur)" />
        <path d="M104 82h37v34h-37Z" fill="url(#offer-gift)" stroke="url(#offer-santa-gold)" strokeWidth="2" />
        <path d="M119 82v34m-15-18h37" stroke="url(#offer-santa-gold)" strokeWidth="4" />
        <path d="M122 81c-11-8-7-15 1-11 4 2 5 7 4 11m-3 0c4-11 13-11 12-4-1 4-6 6-12 6" fill="none" stroke="#f2d27b" strokeWidth="2.4" />
        <path d="M110 87h8" stroke="#ffb3a8" strokeOpacity=".65" strokeWidth="1.5" />
      </g>

      <g className="festive-offer-sparkles" fill="#d6aa4e" filter="url(#offer-sparkle-glow)">
        <path d="m25 110 2.3 5.7 5.7 2.3-5.7 2.3-2.3 5.7-2.3-5.7-5.7-2.3 5.7-2.3Z" />
        <path d="m151 60 1.7 4.1 4.1 1.7-4.1 1.7-1.7 4.1-1.7-4.1-4.1-1.7 4.1-1.7Z" />
        <circle cx="30" cy="44" r="1.8" /><circle cx="153" cy="137" r="1.6" />
      </g>
    </svg>
  </div>
);
