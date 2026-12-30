import React, { createContext, useContext, useState } from 'react';
import { Wearable, WearableContext, type WearableModel } from './Wearable';

const ink = '#314253';
const blue = '#4096e2';
const mint = '#21af95';
const coral = '#f06c78';
const gold = '#e9a33d';
const violet = '#9173cf';
const ProductImageContext = createContext<string | undefined>(undefined);

function Spark({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path className="fx-pulse" fill="currentColor" stroke="none" d="M0-12Q1-1 11 0Q1 1 0 12Q-1 1-11 0Q-1-1 0-12Z"/>
  </g>;
}

function Device({ ring, color }: { ring: boolean; color?: string }) {
  const model = useContext(WearableContext) || (ring ? 'ring-pro' : 'standard');
  const productImage = useContext(ProductImageContext);
  return <g transform="translate(0 2) scale(.98)">{productImage && ring
    ? <image href={productImage} x="8" y="7" width="224" height="126" preserveAspectRatio="xMidYMid meet"/>
    : <WearableContext.Provider value={model}><Wearable color={color}/></WearableContext.Provider>}</g>;
}

const finishes: Record<string, string> = {
  black: '#2a303b', silver: '#b7c4d1', pink: '#efabba', blue: '#739cce',
  white: '#fff', gold: '#ddba78', 'rose gold': '#d99e87',
};

function Finishes({ description, ring }: { description: string; ring: boolean }) {
  const colors = [...new Set(description.toLowerCase().match(/\b(?:rose gold|black|silver|pink|blue|white|gold)\b/g))];
  const [selected, setSelected] = useState(colors[0]);
  return <div className="fx-finishes">
    <svg viewBox="28 0 184 140" aria-hidden="true"><Device ring={ring} color={finishes[selected]}/></svg>
    <div role="group" aria-label="Illustration colour">
      {colors.map(color => <button key={color} type="button" aria-label={color} title={color}
        aria-pressed={selected === color} onClick={() => setSelected(color)}>
        <span style={{ backgroundColor: finishes[color] }}/>
      </button>)}
    </div>
  </div>;
}

function Route() {
  const path = 'M30 104H65Q78 104 78 91V67Q78 54 91 54H110Q123 54 123 67V79Q123 91 135 91H159Q174 91 174 76V57';
  return <>
    <g stroke="currentColor" opacity=".24" strokeWidth="1.5">
      <path d="M8 37 94 15l56 20 74-17M8 72l52-13 66 53 101-25M9 111l67 16 78-14 68 13M47 27l6 34-20 55M109 20l-4 76-6 27M151 35l-9 77M202 24l-6 97"/>
      <path d="M12 85Q65 42 122 72T225 46" strokeWidth="8"/>
    </g>
    <path d={path} stroke={mint} strokeWidth="6"/>
    <path className="fx-route" d={path} pathLength="100" stroke="#a0ffe2" strokeWidth="4"/>
    <circle cx="30" cy="104" r="6" fill="white" stroke={mint} strokeWidth="4"/>
    <g className="fx-float"><path d="M174 60Q155 39 155 28a19 19 0 0 1 38 0q0 11-19 32" stroke="none" fill={coral}/><circle cx="174" cy="28" r="7" fill="white" stroke="none"/></g>
  </>;
}

function Sports() {
  return <>
    <g stroke={ink} strokeWidth="5">
      <g transform="rotate(-32 40 70)"><path d="M17 70h46M22 59v22M29 54v32M51 54v32M58 59v22"/></g>
      <g stroke={blue} className="fx-float">
        <circle cx="134" cy="33" r="8" fill={blue}/>
        <path d="M96 62l13-15 20 6 13 17 15-10M128 55l-15 23 22 10-7 21m-15-31-17 17-21-9" strokeWidth="8"/>
      </g>
      <g strokeWidth="3"><circle cx="181" cy="87" r="14"/><circle cx="221" cy="87" r="14"/>
        <path d="M181 87l13-23 9 23h-22m22 0 12-20h-23m29 20-10-32h-7m-16 6h12"/></g>
    </g>
    <path d="M63 114h65m-48 8h29M78 47h17m-29 9h19" stroke={blue} opacity=".45"/>
  </>;
}

function Phone({ ai }: { ai: boolean }) {
  return <>
    <rect x="80" y="5" width="76" height="130" rx="16" fill="white" stroke={ink} strokeWidth="4"/>
    <path d="M108 13h20m-22 114h24" stroke={ink} strokeWidth="3"/>
    <circle cx="118" cy="48" r="19" stroke="#ebedf5" strokeWidth="7"/>
    <circle className="fx-progress" cx="118" cy="48" r="19" stroke={mint} strokeWidth="7" pathLength="100" strokeDasharray="68 32"/>
    <g className="fx-float">
      <rect x="100" y="75" width="96" height="37" rx="10" fill={ai ? violet : blue} stroke="none"/>
      <path d="M113 96l15-10 16 12 16-10 10 4 13-10" stroke="white" strokeWidth="3"/>
    </g>
    {ai ? <g color={violet}><Spark x={61} y={53} size={1.6}/><Spark x={42} y={34} size={.8}/><Spark x={177} y={34}/></g> :
      <path d="M61 59q-10 10 0 20m-9-28q-18 18 0 36" stroke={blue} className="fx-pulse" strokeWidth="4"/>}
  </>;
}

function Heart({ oxygen }: { oxygen: boolean }) {
  const trace = 'M9 72h63l12-17 14 38 18-60 17 74 11-35h87';
  return <>
    <rect x="20" y="20" width="200" height="100" rx="18" fill="#f8fbfd" stroke="#cbd8e2"/>
    <circle cx="58" cy="70" r="27" fill="#eaf5fb" stroke={oxygen ? blue : coral} strokeWidth="3"/>
    <circle cx="58" cy="70" r="9" fill={oxygen ? blue : coral} stroke="none" className="fx-beat"/>
    <path d="M48 70h20m-10-10v20" stroke="white" strokeWidth="2"/>
    <path d={trace} stroke="#9db0bf" opacity=".42" strokeWidth="5"/>
    <path d={trace} pathLength="100" className="fx-route" stroke={oxygen ? blue : coral} strokeWidth="3"/>
    <path d="M91 38h72M91 47h42" stroke="#b4c4d0" strokeWidth="2"/>
    {oxygen && <path d="M188 83q-10 14-10 21a10 10 0 0 0 20 0q0-7-10-21Z" fill={blue} stroke="white"/>}
  </>;
}

function SleepChart() {
  return <>
    <rect x="18" y="18" width="204" height="104" rx="18" fill="#20273a" stroke="#53617d"/>
    <path d="M52 42a25 25 0 1 0 28 33Q50 71 52 42Z" fill="#c7b2ff" stroke="none"/>
    <path d="M106 38h86M106 54h86M106 70h86M106 86h86" stroke="#53617d" strokeWidth="1" strokeDasharray="2 5"/>
    {[0,1,2,3,4,5,6,7].map(i => <rect key={i} x={106+i*11} y={58 + (i%3)*12} width="9" height={8 + (i%2)*5} rx="2" fill={i%3===0 ? '#8ed8ff' : '#9d83e8'} stroke="none" className="fx-column" style={{ animationDelay: `-${i * .2}s` }}/>) }
    <path d="M29 101Q57 83 82 93T136 88T211 94" stroke="#8ed8ff" strokeWidth="2.5" className="fx-route"/>
    <circle cx="30" cy="101" r="3" fill="#8ed8ff" stroke="none"/>
  </>;
}

function Activity({ recovery }: { recovery: boolean }) {
  return <>
    {(recovery ? [mint] : [coral, mint, blue]).map((color,i) => <g key={color} transform="rotate(-90 120 70)" stroke={color} strokeWidth="10">
      <circle cx="120" cy="70" r={55-i*15} opacity=".14"/>
      <circle className="fx-progress" cx="120" cy="70" r={55-i*15} pathLength="100" strokeDasharray={`${84-i*17} 100`} style={{ animationDelay: `-${i}s` }}/>
    </g>)}
    {recovery ? <g strokeWidth="3">
      <path d="M119 95Q80 92 89 50Q128 55 119 95" stroke="none" fill="#91d8c7"/>
      <path d="M119 95Q106 54 152 39Q163 87 119 95" stroke="none" fill={mint}/>
      <path d="M119 97l-17-27m17 27 20-35" stroke="white"/>
      <path d="M127 51 113 68h9l-5 13 16-19h-10Z" stroke={gold} fill={gold}/>
    </g> :
      <path d="M115 70h10m-5-5 5 5-5 5" stroke={ink} strokeWidth="3"/>}
  </>;
}

function Meal() {
  return <>
    <circle cx="120" cy="70" r="53" fill="white" stroke="#ced9dd" strokeWidth="4"/>
    <circle cx="120" cy="70" r="42" stroke="#e4ecf1"/>
    <g stroke="none"><path d="M114 33a38 38 0 0 0 0 74Z" fill="#7cc7a8"/><path d="M122 32a38 38 0 0 1 36 34h-36Z" fill="#f4c36e"/>
      {[133,149,136].map((x,i)=><circle key={i} cx={x} cy={79+i*8} r="8" fill={coral}/>)}</g>
    <path d="M42 39V15h24m108 0h24v24m0 62v24h-24m-108 0H42v-24" stroke={ink} strokeWidth="4"/>
    <path className="fx-scan" d="M50 70h140" stroke={blue} strokeWidth="3"/>
  </>;
}

function Wellness() {
  return <g stroke="none">
    {Array.from({length: 9}, (_,i) => <ellipse key={i} transform={`rotate(${40*i} 120 70)`} cx="120" cy="41" rx="14" ry="31" fill={i%2 ? '#bf90e3' : '#f59eb5'} opacity=".78"/>)}
    <circle cx="120" cy="70" r="20" fill="white"/>
    <path className="fx-beat" d="M120 81l-10-10c-9-12 5-17 10-9 5-8 19-3 10 9Z" fill={coral}/>
  </g>;
}

function Power({ dock, ring }: { dock: boolean; ring: boolean }) {
  return dock ? <>
    <ellipse cx="120" cy="115" rx="70" ry="15" fill="#c4cdd6" stroke="none"/>
    <ellipse cx="120" cy="109" rx="70" ry="15" fill="white" stroke="#a8b7c4"/>
    <ellipse cx="120" cy="108" rx="39" ry="7" fill="#e9f9f3" stroke={mint} className="fx-pulse"/>
    <g className="fx-float"><g transform="translate(51 7) scale(.58)"><Device ring={ring}/></g></g>
    <path d="M176 37l-14 21h11l-4 17 17-25h-11Z" stroke={mint} fill={mint}/>
  </> : <>
    <rect x="39" y="33" width="153" height="74" rx="17" stroke={ink} strokeWidth="4"/>
    <path d="M202 60v20" stroke={ink} strokeWidth="8"/>
    {Array.from({length:5},(_,i)=><rect key={i} className="fx-cell" x={49+27*i} y="43" width="24" height="54" rx="6" fill={mint} stroke="none" style={{animationDelay: `-${(5-i)*.4}s`}}/>)}
    <path d="M122 46 101 75h14l-6 19 22-29h-14Z" fill="white" stroke="white"/>
  </>;
}

function Water({ oxygen }: { oxygen: boolean }) {
  if (!oxygen) return <>
    <path d="M120 31c-34 0-61 17-61 39s27 39 61 39 61-17 61-39-27-39-61-39Z" fill="#f8fcfe" stroke="#6d9cb5" strokeWidth="2"/>
    <path d="M86 55v31q34 17 68 0V55" fill="#e8f5fb" stroke="#4d9aca" strokeWidth="2"/>
    <path d="M86 55q34 17 68 0" fill="none" stroke="#4d9aca" strokeWidth="2"/>
    <path d="M106 70q14 8 28 0v14q-14 8-28 0Z" fill="#d4edf9" stroke="#65afd0" strokeWidth="1.5"/>
    <path className="fx-float" d="M43 48q-10 12 0 24m154-24q10 12 0 24M64 29q-7 8 0 16m112-16q7 8 0 16" stroke="#8fc9e3" strokeWidth="2"/>
    <circle cx="120" cy="77" r="4" fill="#4d9aca" stroke="none"/>
  </>;
  return <>
    <path d="M120 12Q83 60 83 77a37 37 0 1 0 74 0Q157 60 120 12Z" stroke="none" fill={coral}/>
    <path d="M95 78q1 16 16 22" stroke="white" strokeWidth="5"/>
    {<g className="fx-float" fill="white" stroke={blue} strokeWidth="3">
      <circle cx="156" cy="53" r="16"/><circle cx="179" cy="26" r="9"/><circle cx="180" cy="76" r="6"/>
    </g>}
  </>;
}

function Touch({ ring, title, productImage }: { ring: boolean; title: string; productImage?: string }) {
  if (ring && /navigation|display/i.test(title)) {
    return <RingDisplay productImage={productImage}/>;
  }
  return <>
    {ring ? (productImage
      ? <image href={productImage} x="0" y="5" width="153" height="128" preserveAspectRatio="xMidYMid slice"/>
      : <g transform="translate(-11 -3)"><Device ring/></g>) :
      <rect x="46" y="22" width="148" height="96" rx="19" stroke={ink} fill="white" strokeWidth="4"/>}
    <g transform="translate(35 22) scale(.7)">
      <g stroke={blue} strokeWidth="3">
        <circle cx="136" cy="44" r="10" fill="white"/>
        <circle cx="136" cy="44" r="21" className="fx-pulse"/>
        {/double/i.test(title) && <circle cx="136" cy="44" r="31" className="fx-pulse"/>}
      </g>
      <path className={/long press/i.test(title) ? '' : 'fx-float'} d="M127 92V46a9 9 0 0 1 18 0v27l25 6q13 3 11 19l-6 29h-47l-27-33q-5-14 10-12Z" fill="white" stroke={ink} strokeWidth="3"/>
    </g>
  </>;
}

function FanDetail({ kind }: { kind: string }) {
  if (kind === 'filter') return <>
    {[0,1,2].map(i=><g transform={`translate(0 ${i*29})`} key={i}>
      <path d="M49 40l71-27 71 27-71 28Z" stroke={i===2 ? mint : blue} fill="white"/>
      <path d="M73 40l47-18 47 18-47 18Z" fill={i===2 ? '#97e4d1':'#abd7fd'} stroke="none"/>
    </g>)}
    <path className="fx-route" pathLength="100" d="M120 1v138" stroke={ink} strokeWidth="5"/>
  </>;
  if (kind === 'motor') return <>
    <circle cx="120" cy="70" r="56" stroke={ink} strokeWidth="8"/>
    <circle className="fx-spin" cx="120" cy="70" r="38" stroke={gold} strokeWidth="19" strokeDasharray="6 14"/>
    <circle cx="120" cy="70" r="16" fill="white" stroke={ink} strokeWidth="7"/>
  </>;
  if (kind === 'quiet') return <>
    {Array.from({length:25},(_,i)=>{
      const h = 4 + Math.sin(i * 2) ** 2 * (24-i) * 1.7;
      return <path key={i} className="fx-pulse" style={{animationDelay: `-${i*.13}s`}} d={`M${24+8*i} ${70-h}v${2*h}`} stroke={blue} strokeWidth="4"/>;
    })}
  </>;
  if (kind === 'sliders') return <>
    {[74,157,108].map((x,i)=><g key={i} transform={`translate(0 ${34+i*36})`}>
      <path d="M40 0h160" stroke="#cedae5" strokeWidth="8"/><path d={`M40 0H${x}`} stroke={blue} strokeWidth="8"/>
      <circle cx={x} r="11" stroke={ink} fill="white" strokeWidth="3"/>
    </g>)}
  </>;
  return <>
    <ellipse cx="120" cy="125" rx="56" ry="8" fill="#ccd6df" stroke="none"/>
    <rect x="100" y="9" width="40" height="79" rx="20" stroke={ink} strokeWidth="8"/>
    <rect x="98" y="90" width="44" height="32" rx="6" fill="white" stroke={ink}/>
    <path d="M111 100h18m-18 6h18m-18 6h18" stroke="#c2cdd9"/>
    <g color={blue}><Spark x={165} y={30}/><Spark x={78} y={83} size={.7}/></g>
  </>;
}

export type SceneKind = 'gps' | 'sports' | 'phone' | 'heart' | 'trend' | 'sleep' | 'recovery' | 'activity'
  | 'camera' | 'wellness' | 'battery' | 'charge' | 'water' | 'oxygen' | 'touch' | 'colors' | 'design'
  | 'ring' | 'temperature' | 'connected' | 'mood' | 'filter' | 'motor' | 'quiet' | 'sliders' | 'tower'
  | 'clean' | 'home' | 'safety' | 'display' | 'default'

  | 'screen' | 'gesture' | 'hold' | 'pair' | 'plasma' | 'tilt' | 'lock' | 'wall' | 'material'
  | 'trio' | 'feather' | 'circulate' | 'enclosed' | 'interior' | 'panel';

function RingDisplay({ productImage }: { productImage?: string }) {
  if (productImage) return <image href={productImage} x="0" y="0" width="240" height="140" preserveAspectRatio="xMidYMid slice"/>;
  return <>
    <g transform="rotate(-14 120 70)">
      <ellipse cx="120" cy="68" rx="76" ry="42" stroke="#738699" strokeWidth="21"/>
      <path d="M44 65a76 42 0 0 0 152 0" stroke="#152033" strokeWidth="34"/>
      <path d="M44 78a76 42 0 0 0 152 0" stroke="#8699ae" strokeWidth="2"/>
      <path d="M99 101q-9-10-14 0-3 6 14 13 16-9 14-15-5-8-14 2" stroke="none" fill={coral} className="fx-beat"/>
      <path d="M123 108h7l5-9 8 13 5-10 8-2" stroke="#91f5e5" strokeWidth="3"/>
    </g>
    <g color={blue}><Spark x={32} y={41}/><Spark x={196} y={19} size={.65}/></g>
  </>;
}

function Gesture({ hold }: { hold: boolean }) {
  return <>
    <g transform="translate(-30 13) scale(.83)"><Device ring/></g>
    {hold ? <g transform="translate(179 65)">
      <circle r="34" stroke={blue} opacity=".2" strokeWidth="6"/>
      <circle r="34" className="fx-progress" stroke={blue} pathLength="100" strokeDasharray="78 22" strokeWidth="6"/>
      <path d="M0-18V0l11 9" stroke={ink} strokeWidth="4"/>
    </g> : <g className="fx-float" stroke={blue} strokeWidth="5">
      <path d="M147 44l23 24-23 24m32-48 23 24-23 24"/>
    </g>}
  </>;
}

function Construction({ kind }: { kind: SceneKind }) {
  switch (kind) {
    case 'material': return <g transform="translate(120 70) rotate(-15)">
      {['#33465c', '#95a8ba', '#dae4ed'].map((fill,i) => <g key={fill} transform={`translate(0 ${25-i*22})`}>
        <path d="M-78-12 27-26 77-3V8L-24 26-78 1Z" fill={ink}/>
        <path d="M-78-12 27-26 77-3-24 15Z" fill={fill} stroke="#f8fbff" strokeWidth="1"/>
      </g>)}
      <g color={blue}><Spark x={51} y={-47}/></g>
    </g>;
    case 'feather': return <g transform="rotate(32 120 70)">
      <path d="M119 121C69 100 88 27 133 7Q162 48 150 72L132 87l14-4q-4 23-27 38" fill="#accacb"/>
      <path d="M116 132l14-100m-9 65-16-31m20 7 16-25" stroke="#35787c" strokeWidth="3"/>
    </g>;
    case 'pair': return <>
      <g stroke={ink} strokeWidth="3" fill="white">
        <rect x="32" y="22" width="56" height="96" rx="11"/>
        <rect x="152" y="22" width="56" height="96" rx="11"/>
        <path d="M50 108h20m100-77h20"/>
      </g>
      <path d="M83 61h73l-9-9m9 27H83l9 9" stroke={mint} strokeWidth="4" className="fx-pulse"/>
    </>;
    case 'tilt': return <>
      <g transform="rotate(31 120 98)">
        <rect x="100" y="11" width="40" height="88" rx="20" stroke={ink} strokeWidth="9"/>
        <rect x="100" y="11" width="40" height="88" rx="20" stroke="white" strokeWidth="2"/>
      </g>
      <path d="M102 97q18 10 36 0v26h-36Z" fill="#a1afb9"/>
      <path d="M88 125h64" stroke={ink} strokeWidth="8"/>
      <path d="M36 101a84 84 0 0 1 168 0" stroke={blue} strokeDasharray="1 7" strokeWidth="4"/>
      <path d="M27 91l9 11 10-11m148 0 10 11 9-11" stroke={blue} strokeWidth="3"/>
    </>;
    case 'lock': return <>
      <ellipse cx="120" cy="105" rx="84" ry="20" stroke="#9cb0c0" strokeWidth="8"/>
      <path d="M99 53V36a21 21 0 0 1 42 0v17" stroke={ink} strokeWidth="8"/>
      <rect x="84" y="49" width="72" height="53" rx="12" fill={mint}/>
      <path d="M120 70v13" stroke="white" strokeWidth="7"/>
    </>;
    case 'plasma': return <>
      {Array.from({length: 16}, (_,i) => {
        const x = 120 + Math.cos(i * 2.4) * (18+5*i);
        const y = 70 + Math.sin(i * 2.4) * (16+2.9*i);
        return <g key={i} transform={`translate(${x} ${y})`}>
          <circle className="fx-pulse" style={{animationDelay: `-${i*.26}s`}} r={i%3+8} fill={i%2 ? blue : violet}/>
          <path d={i%2 ? 'M-4 0h8M0-4v8' : 'M-4 0h8'} stroke="white"/>
        </g>;
      })}
    </>;
    case 'trio': return <>
      <g strokeWidth="7">
        <circle cx="90" cy="85" r="42" stroke={mint}/>
        <circle cx="150" cy="85" r="42" stroke={blue}/>
        <circle cx="120" cy="54" r="42" stroke={violet}/>
      </g>
      <path d="M111 59h17l-10 11q18-1 9 12-7 6-17 0" stroke={ink} strokeWidth="4"/>
    </>;
    default: return <g stroke={blue} strokeWidth="6">
      <path d="M45 59Q109-16 194 54l-5-25m5 25-28 3M195 84Q131 159 46 89l5 25m-5-25 28-3"/>
      <path d="M81 70h81" stroke={mint} className="fx-route" pathLength="100"/>
    </g>;
  }
}

type Props = { kind: SceneKind; title: string; description: string; family: string; model?: WearableModel; productImage?: string };

function Scene({ kind, title, family, productImage }: Props) {
  const ring = family === 'ring';
  switch (kind) {
    case 'screen': return <RingDisplay/>;
    case 'gesture': case 'hold': return <Gesture hold={kind === 'hold'}/>;
    case 'pair': case 'plasma': case 'tilt': case 'lock': case 'material':
    case 'trio': case 'feather': case 'circulate': return <Construction kind={kind}/>;
    case 'gps': return <Route/>;
    case 'sports': return <Sports/>;
    case 'phone': return <Phone ai={/\bAI\b/i.test(title)}/>;
    case 'heart': return <Heart oxygen={/spo2/i.test(title)}/>;
    case 'trend':
      if (/sleep/i.test(title)) return <SleepChart/>;
      return <>
        <path d="M32 25v90m64-90v90m102-90v90" stroke="#acbadb" strokeDasharray="3 6"/>
        <path className="fx-trace-line" d="M5 74h13l6-13 8 31 9-56 9 38h26l8-11 6 20 6-44 9 35h66l9-18 9 38 9-66 8 46h29" stroke="#a4e3f7" strokeWidth="3"/>
        <path d="M39 16h50m14 0h88" stroke="#bca2ff" strokeWidth="3"/>
      </>;
    case 'enclosed': return <>
      <path d="M120 8 63 30v33q0 42 57 69 57-27 57-69V30Z" fill="#d6e7f5" stroke={blue} strokeWidth="3"/>
      <rect x="103" y="34" width="34" height="67" stroke={ink} strokeWidth="7" rx="17"/>
      <path d="M111 48v36m18-36v36" stroke={blue} className="fx-pulse"/>
    </>;
    case 'interior': return <>
      <path d="M28 120V15h184v105H28Z" stroke="#b3c4d2"/>
      <rect x="70" y="26" width="100" height="22" rx="7" stroke={ink} fill="white"/>
      <rect x="62" y="78" width="116" height="31" rx="8" fill="#98b2b5"/>
      <path d="M56 96v13h128V96" stroke="#507a7e" strokeWidth="12"/>
    </>;
    case 'panel': return <>
      <rect x="25" y="40" width="190" height="60" rx="30" fill={ink}/>
      <path d="M53 70h20m94 0h20m-10-10v20" stroke="white" strokeWidth="4"/>
      <path className="fx-pulse" d="M120 55v14m-9-9a16 16 0 1 0 18 0" stroke="#8cf0cc" strokeWidth="4"/>
    </>;
    case 'sleep': return <SleepChart/>;
    case 'recovery': return <Activity recovery/>;
    case 'activity': return <Activity recovery={false}/>;
    case 'camera': return <Meal/>;
    case 'wellness': return <Wellness/>;
    case 'charge': case 'battery': return <Power dock={kind==='charge'} ring={ring}/>;
    case 'water': case 'oxygen': return <Water oxygen={kind==='oxygen'}/>;
    case 'touch': return <Touch ring={ring} title={title} productImage={productImage}/>;
    case 'temperature': return <>
      <rect x="30" y="26" width="180" height="88" rx="22" fill="#fbfaf8" stroke="#ded5cc"/>
      <circle cx="81" cy="70" r="31" fill="#fff4ea" stroke="#d9a37e" strokeWidth="2"/>
      <circle cx="81" cy="70" r="22" fill="none" stroke="#efb28b" strokeWidth="2" strokeDasharray="2 5"/>
      <path className="fx-column" d="M81 70V49" stroke="#d66b38" strokeWidth="5"/>
      <circle cx="81" cy="70" r="7" fill="#d66b38" stroke="none"/>
      <path d="M132 50h48M132 70h35M132 90h48" stroke="#cdbbad" strokeWidth="3" strokeLinecap="round"/>
    </>;
    case 'connected': return <>
      <path d="M84 37l65 64-30 25V14l30 25-65 64" stroke={blue} strokeWidth="7"/>
      <path d="M65 43q-21 27 0 54m-17-68q-31 41 0 82m127-68q21 27 0 54m17-68q31 41 0 82" stroke={blue} strokeWidth="4" className="fx-pulse"/>
    </>;
    case 'mood': return <>
      <circle cx="120" cy="70" r="52" stroke="none" fill="#ffdb86"/>
      <path d="M100 58v5m40-5v5m-42 17q22 27 44 0" stroke={ink} strokeWidth="6"/>
      <g color={gold}><Spark x={53} y={38}/><Spark x={190} y={88}/></g>
    </>;
    case 'wall': case 'ring': case 'design':
      if (family !== 'fan') return <><Device ring={ring}/><g color={blue}><Spark x={182} y={25}/><Spark x={57} y={108}/></g></>;
      if (/wall/i.test(title)) return productImage ? <>
        <path d="M27 20h186M27 120h186" stroke="#b9c8d3" strokeWidth="3"/>
        <path d="M46 37h22m-11-11v22m126-11h22m-11-11v22" stroke={blue} strokeWidth="3"/>
        <image href={productImage} x="38" y="4" width="164" height="132" preserveAspectRatio="xMidYMid meet"/>
        <path className="fx-pulse" d="M190 52q22 18 0 36m13-48q31 30 0 60" stroke="#9ed8ff" strokeWidth="2"/>
      </> : <>
        <path d="M24 18h192v104H24Z" fill="#f8fafc" stroke="#c7d4df" strokeWidth="2"/>
        <path d="M108 79V57h24v22m-34 0h44" stroke="#778b9d" strokeWidth="5"/>
        <rect x="78" y="30" width="84" height="68" rx="21" fill="#e9f1f6" stroke="#344a5d" strokeWidth="3"/>
        <rect x="91" y="42" width="58" height="44" rx="16" fill="white" stroke={blue} strokeWidth="3"/>
        <path d="M155 50q27 12 0 27m12-35q38 21 0 43" stroke="#8fd5ff" strokeWidth="2" className="fx-pulse"/>
        <circle cx="120" cy="64" r="4" fill={mint} stroke="none"/>
      </>;
      return <FanDetail kind="tower"/>;
    case 'safety': return <><path d="M120 10 68 31v28q0 46 52 70 52-24 52-70V31Z" fill="#dcf3ee" stroke={mint} strokeWidth="4"/><path d="M97 67l17 17 31-35" stroke={mint} strokeWidth="8"/></>;
    case 'display': return <><rect x="43" y="25" width="154" height="90" rx="16" fill={ink}/><path d="M66 80h20l15-28 21 42 22-40 13 26h16" stroke="#a7dcff" strokeWidth="5" className="fx-pulse"/></>;
    case 'home': return <path d="M55 69 120 14l65 55m-114-9v65h33V85h32v40h33V60" stroke={blue} strokeWidth="6"/>;
    case 'clean': return <g color={blue}><Spark x={120} y={68} size={4}/><Spark x={174} y={34} size={1.6}/><Spark x={60} y={100} size={1.3}/></g>;
    case 'default': return <g color={mint}><Spark x={120} y={70} size={4}/></g>;
    default: return <FanDetail kind={kind}/>;
  }
}

export function FeatureScene(props: Props) {
  return <WearableContext.Provider value={props.model}>
    <ProductImageContext.Provider value={props.kind !== 'colors' ? props.productImage : undefined}>
      {props.kind === 'colors' && <Finishes description={props.description} ring={props.family === 'ring'}/>}
      <svg className="fx-scene" data-symbol={props.kind} viewBox="0 0 240 140" aria-hidden="true">
        {props.kind !== 'colors' && <>
          <g className="fx-tech-grid"><path d="M12 24h24m-12-8v16M204 116h24m-12-8v16M18 108h18m-9-9v18M204 32h18m-9-9v18"/><circle cx="36" cy="24" r="2"/><circle cx="204" cy="116" r="2"/></g>
          <Scene {...props}/>
        </>}
      </svg>
    </ProductImageContext.Provider>
  </WearableContext.Provider>;
}
