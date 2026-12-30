import React, { createContext, useContext, useId } from 'react';

export type WearableModel = 'tfx5' | 'standard' | 'ring-pro' | 'display-pro' | 'touch';
export const WearableContext = createContext<WearableModel | undefined>(undefined);

const finishes: Record<string, string[]> = {
  black: ['#07090c', '#30353b', '#767d87', '#15171c'],
  silver: ['#626a73', '#c4cbd1', '#ffffff', '#969ea7'],
  gold: ['#93540c', '#eeb645', '#fff5c3', '#b57012'],
  'rose gold': ['#925e4c', '#e9b9a7', '#fff2de', '#ba8070'],
  white: ['#9ba6af', '#f4f6fa', '#ffffff', '#d6dce1'],
  blue: ['#102956', '#355fa2', '#8abeed', '#1f4586'],
  pink: ['#a95f67', '#f6b8b0', '#ffe3d8', '#c4827b'],
};

// Each instance owns its paint servers, including when both product tabs are mounted.
export function Wearable({ color }: { color?: string }) {
  const id = useId().replace(/:/g, '');
  const model = useContext(WearableContext);
  const band = model === 'tfx5' || model === 'standard';
  const finish = color || (model === 'touch' ? 'black' : model === 'display-pro' ? 'silver' : 'black');
  const [dark, mid, shine, edge] = finishes[finish] || finishes.black;
  const metal = `url(#${id}-metal)`;
  const glass = `url(#${id}-glass)`;
  return <g data-device={model} stroke="none">
    <defs>
      <linearGradient id={id+'-metal'}>
        {[dark, mid, shine, mid, edge, dark, mid, shine, dark].map((tone,i) =>
          <stop key={i} offset={[0,.09,.21,.34,.5,.68,.82,.94,1][i]} stopColor={tone}/>)}
      </linearGradient>
      <linearGradient id={id+'-glass'} x2="1" y2=".28">
        <stop stopColor="#040509"/><stop offset=".25" stopColor="#343840"/>
        <stop offset=".48" stopColor="#0a0b10"/><stop offset=".8" stopColor="#171920"/><stop offset="1" stopColor="#040507"/>
      </linearGradient>
      {band && <>
        <pattern id={id+'-weave'} width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 0h3M1 0v1.5" stroke={shine} strokeWidth=".65" opacity=".6"/>
        </pattern>
        <pattern id={id+'-ribs'} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-41)">
          <rect width="6" height="6" fill={mid}/><rect width="2" height="6" fill={dark}/>
          <path d="M3 0v6" stroke={shine} strokeWidth="1.3"/>
        </pattern>
      </>}
    </defs>
    {band ? <Band id={id} standard={model === 'standard'} metal={metal} dark={dark} mid={mid}
      woven={model === 'standard' || finish === 'black' || finish === 'silver'}/> :
      <Ring model={model} metal={metal} glass={glass} shine={shine}/>}
  </g>;
}

function Band({ id, standard, metal, dark, mid, woven }: {
  id: string; standard: boolean; metal: string; dark: string; mid: string; woven: boolean;
}) {
  const weave = `url(#${id}-weave)`;
  const back = 'M93 12 131 8C172 3 185 126 144 131L106 135C147 128 137 8 93 12Z';
  const strap = 'M144 131C99 134 92 14 131 8L93 12C49 17 62 141 106 135Z';
  return <g transform="rotate(10 120 70)">
    <path d="M93 12C142 7 150 131 106 135L107 128C139 117 130 15 94 19Z" fill={dark}/>
    <path d={back} fill={mid} stroke={dark} strokeWidth="1.5"/>
    {woven ? <path d={back} fill={weave}/> :
      <g fill={dark} transform="rotate(-6 148 70)">
        {[33,46,59,72,85,98,111].map((y,i)=><rect key={y} x={142-Math.pow(i-3,2)} y={y} width="14" height="4" rx="2"/>)}
      </g>}
    <path d="M128 112l36-4-3 9-37 4Z" fill={dark} stroke={mid} strokeWidth="1.3"/>
    <path d={strap} fill={mid} stroke={dark} strokeWidth="1.5"/>
    {woven && <path d={strap} fill={weave}/>}
    {standard ? <>
      <path d="M107 32Q95 70 114 104L107 109Q86 70 101 32Z" fill="#b4bbc6" stroke="#4b505a" strokeWidth="1.5"/>
      <path d="M103 56q-1 13 3 24" stroke="#2b2d32" strokeWidth="4"/>
      <path d="M69 57l32-4 1 19-32 4Z" fill="#cdd4de" stroke="#697481" strokeWidth="1"/>
      <circle cx="104" cy="43" r="2.4" fill="#46ef92"/>
    </> : <>
      <path d="M63 36 104 31 111 35 113 99 106 106 66 110Z" fill={metal} stroke={dark} strokeWidth="1.6"/>
      <path d="M65 37 104 33 106 102 67 106Z" fill={`url(#${id}-ribs)`} stroke={metal} strokeWidth="2"/>
      <path d="M109 57l.5 17" stroke={dark} strokeWidth="2"/>
      <path d="M64 36l40-4 6 3" stroke="#fff" opacity=".65" strokeWidth="1"/>
    </>}
  </g>;
}

function Ring({ model, metal, glass, shine }: {
  model?: WearableModel; metal: string; glass: string; shine: string;
}) {
  return <g transform="rotate(-14 120 70)">
    {/* The back wall and front shell leave a transparent opening between them. */}
    <path d="M43 51a77 35 0 1 1 154 0L188 70C172 41 68 41 52 70Z" fill={glass}/>
    <g fill="#777f88" stroke="#101217" strokeWidth="2">
      <ellipse cx="105" cy="36" rx="9" ry="6"/><ellipse cx="135" cy="36" rx="9" ry="6"/>
    </g>
    <path d="M43 51a77 35 0 0 1 154 0l-7 1a70 29 0 0 0-140 0Z" fill={metal}/>
    <path d="M43 51a77 35 0 0 0 154 0v36a77 35 0 0 1-154 0Z" fill={metal} stroke="#14191f" strokeWidth="1.2"/>
    <path d="M43 51a77 35 0 0 0 154 0l-7 1a70 29 0 0 1-140 0Z" fill={metal} stroke={shine} strokeWidth="1"/>
    <path d="M44 84a76 34 0 0 0 152 0" stroke={shine} opacity=".8" strokeWidth="1.4"/>
    {model === 'display-pro' && <>
      <path d="M45 58a75 31 0 0 0 150 0v25a75 34 0 0 1-150 0Z" fill={glass}/>
      <g stroke="white" strokeWidth="2.2" fill="none">
        {[93,106,124,137].map(x=><path key={x} d={`M${x+1} 96h6m1 2v4m0 4v4m-1 2h-6m-1-2v-4m0-4v-4`}/>)}
        <path d="M119 101v.4m0 5v.4"/>
      </g>
      <circle cx="84" cy="101" r="2.3" fill="#ff605e"/>
    </>}
    {model === 'touch' && <>
      <rect x="88" y="88" width="64" height="29" rx="14" fill={glass}/>
      <rect x="116" y="98" width="8" height="8" rx="1.5" fill="#ffdda1"/>
      <path d="M99 93h36" stroke="white" opacity=".36"/>
    </>}
  </g>;
}
