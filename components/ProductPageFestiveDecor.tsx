import React from 'react';

/** Small code-drawn festive detail for the existing product gallery. */
export const ProductPageFestiveDecor: React.FC = () => (
  <div className="product-festive-gallery-decor" aria-hidden="true">
    <svg viewBox="0 0 150 160" className="product-festive-gallery-art" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="product-festive-gold" x1="14" y1="8" x2="82" y2="90" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff1bd" /><stop offset=".38" stopColor="#d4aa59" /><stop offset=".72" stopColor="#98702c" /><stop offset="1" stopColor="#f5d98a" />
        </linearGradient>
        <radialGradient id="product-festive-bauble" cx="0" cy="0" r="1" gradientTransform="matrix(16 19 -18 15 49 51)" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff1c5" /><stop offset=".3" stopColor="#d9ae57" /><stop offset=".72" stopColor="#a46c22" /><stop offset="1" stopColor="#684313" />
        </radialGradient>
        <filter id="product-festive-soft-shadow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="blur" /><feOffset dy="2" result="offset" /><feComponentTransfer><feFuncA type="linear" slope=".2" /></feComponentTransfer><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path d="M4 7c24 7 35 21 49 39 13 17 25 29 45 34" fill="none" stroke="url(#product-festive-gold)" strokeWidth="5" strokeLinecap="round" />
      <path d="M7 3c22 7 32 19 47 38 12 15 26 27 43 32" fill="none" stroke="#fff3cf" strokeOpacity=".72" strokeWidth="1.2" />
      <g fill="none" stroke="#174d3c" strokeLinecap="round" strokeWidth="3">
        <path d="M4 11c21 8 30 20 45 39" /><path d="m16 17-1-8m9 15 7-7m-4 14-10-2m18 13 8-8m-3 17-12-1m22 10 7-8m-2 16-10-1" />
      </g>
      <g filter="url(#product-festive-soft-shadow)">
        <path d="M50 39v-8c0-4 3-7 7-7h5c4 0 7 3 7 7v8" fill="url(#product-festive-gold)" stroke="#8b6428" strokeWidth="1.5" />
        <circle cx="60" cy="59" r="19" fill="url(#product-festive-bauble)" stroke="#f5d98a" strokeWidth="1.5" />
        <path d="M49 51c4-7 11-10 18-7" fill="none" stroke="#fff6d4" strokeOpacity=".8" strokeWidth="3" strokeLinecap="round" />
        <path d="M60 78v11" stroke="#c39a4b" strokeWidth="1.5" />
        <path d="M119 24v33" stroke="#d4ae64" strokeWidth="1.2" />
        <path d="m119 61 3.4 7 7.7 1.1-5.6 5.4 1.3 7.6-6.8-3.6-6.8 3.6 1.3-7.6-5.6-5.4 7.7-1.1Z" fill="url(#product-festive-gold)" />
      </g>
      <g className="product-festive-gallery-sparkles" fill="#c49b4d">
        <path d="m97 19 1.6 4.1 4.1 1.6-4.1 1.6-1.6 4.1-1.6-4.1-4.1-1.6 4.1-1.6Z" />
        <circle cx="30" cy="78" r="2" /><circle cx="137" cy="105" r="1.7" /><circle cx="82" cy="97" r="1.4" />
      </g>
    </svg>
  </div>
);
