import React, { useEffect, useRef, useState } from 'react';
import type { FeatureCard } from '../utils/featureCards';
import { FeatureScene, type SceneKind } from './FeatureScene';
import type { WearableModel } from './Wearable';
import './ProductFeatureGrid.css';

type Visual = SceneKind | 'flow' | 'mode' | 'speed' | 'sweep' | 'controls' | 'heat' | 'timer' | 'tower';
type Feature = FeatureCard & { visual?: Visual };

const patterns: [RegExp, Visual][] = [
  [/^bladeless design$/i, 'enclosed'], [/modern wall mount|wall[ -]?mount/i, 'wall'], [/user-friendly controls/i, 'panel'],
  [/oled|smart touch display/i, 'screen'], [/double tap|navigation/i, 'screen'],
  [/long press/i, 'hold'], [/android|compatibility/i, 'pair'],
  [/plasma/i, 'plasma'], [/adjustable head/i, 'tilt'], [/locking base/i, 'lock'],
  [/wall mount/i, 'wall'], [/abs (?:plastic )?body|steel body/i, 'material'],
  [/3-in-1/i, 'trio'], [/lightweight ring|lightweight & comfortable/i, 'feather'],
  [/bladeless|airflow technology/i, 'flow'], [/hot.*cool|heat.*cool/i, 'mode'],
  [/\d+[ -](?:cooling )?speed/i, 'speed'], [/oscillation/i, 'sweep'],
  [/remote/i, 'controls'], [/ceramic heating/i, 'heat'],
  [/\d+[ -]hour timer/i, 'timer'], [/tower design/i, 'tower'],
  [/maintenance/i, 'clean'], [/home.*office/i, 'home'], [/digital control|led digital/i, 'display'],
  [/air circulation/i, 'circulate'], [/mood/i, 'mood'], [/wellness tracking/i, 'wellness'], [/colou?r options/i, 'colors'], [/ring sizes/i, 'ring'],
  [/hrv|stress/i, 'trend'], [/sports?/i, 'sports'], [/recovery/i, 'recovery'],
  [/temperature/i, 'temperature'], [/heart|ecg|hrv/i, 'heart'], [/spo2|oxygen/i, 'oxygen'],
  [/sleep/i, 'sleep'], [/battery/i, 'battery'], [/charg/i, 'charge'], [/gps/i, 'gps'],
  [/camera|meal photo/i, 'camera'], [/water|ip68/i, 'water'], [/bluetooth|sync|\bble\b/i, 'connected'],
  [/\bapp\b|android|ios |compatibility/i, 'phone'], [/touch|tap|press|display/i, 'touch'],
  [/filtration|hepa|purifi|filter/i, 'filter'], [/quiet|noise/i, 'quiet'], [/motor/i, 'motor'],
  [/adjust|settings|speed|controls/i, 'sliders'], [/fire|child|lock|protect|warranty/i, 'safety'],
  [/design|body|steel|lightweight|colour|color|screenless/i, 'design'],
  [/fitness|activity|monitor|steps|calories/i, 'activity'],
];

type FanArt = { fanImage?: string };

function Currents({ fanImage, heat = false, intensity = .5 }: FanArt & { heat?: boolean; intensity?: number }) {
  return <div className={heat ? 'fx-outlet fx-warm' : 'fx-outlet'} aria-hidden="true">
    {fanImage && <img src={fanImage} alt="" loading="lazy" />}
    <svg className="fx-currents" viewBox="0 0 360 150" preserveAspectRatio="none">
      {Array.from({ length: 11 }, (_, i) => {
        const y = 35 + i * 8;
        const d = heat
          ? `M0 ${y} q40 -22 80 -8t80 -8t80 -8t80 -8t80 -8`
          : `M0 ${y} C110 ${y} 155 ${i * 15 - 24} 360 ${i * 16 + 6}`;
        return <g key={i} className={heat ? 'fx-thermal' : ''} style={{ animationDelay: `-${i * .21}s` }}>
          <path d={d} opacity=".24" />
          <path className="fx-stream" d={d} pathLength="100" style={{ animationDuration: (5 - 3.9 * intensity) + 's', animationDelay: `-${i * .36}s` }} />
        </g>;
      })}
    </svg>
  </div>;
}

type Preview = {
  hot: boolean;
  setHot: (hot: boolean) => void;
  speed: number;
  setSpeed: (speed: number) => void;
  max: number;
};

function AirflowPreview({ fanImage, hot, speed, max }: FanArt & Preview) {
  const intensity = speed / max;
  return <div className="fx-preview" aria-hidden="true">
    <div className="fx-readout">{hot ? 'Hot' : 'Cool'} &middot; Speed {speed}</div>
    <div className="fx-stage">
      <img src={fanImage} alt="" loading="lazy" />
      <svg viewBox="0 0 420 230" preserveAspectRatio="none" style={{ opacity: .55 + intensity * .45 }}>
        {Array.from({ length: 16 }, (_, i) => {
          const y = 48 + i * 7;
          const end = 105 + (i - 7.5) * (8 + intensity * 9);
          const d = `M0 ${y} C130 ${y} 196 ${end - 42} 420 ${end + 20}`;
          return <g key={i}>
            <path d={d} opacity=".22" />
            <path className="fx-stream" pathLength="100" d={d} style={{
              animationDuration: `${5 - intensity * 3.9}s`,
              animationDelay: `-${i * .38}s`,
            }} />
          </g>;
        })}
      </svg>
    </div>
  </div>;
}

function Modes({ hot, setHot }: Preview) {
  return <div className={hot ? 'fx-mode hot' : 'fx-mode'}>
    <Currents />
    <div role="group" aria-label="Airflow preview">
      {['Cool', 'Hot'].map((label, i) => <button key={label} type="button" aria-pressed={hot === Boolean(i)} onClick={() => setHot(Boolean(i))}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{i ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></> :
          <path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-2-1-4M21 13l-4 2 1 4"/>}</svg>{label}
      </button>)}
    </div>
  </div>;
}

function Speed({ max, speed: value, setSpeed: setValue }: Preview) {
  return <div className="fx-speed">
    <svg viewBox="0 0 200 70" aria-hidden="true">
      <g transform="translate(0 5)">
      {Array.from({ length: max }, (_, i) => <rect key={i} x={(i + .14) * 200 / max} y={44 - i * 43 / max}
        width={144 / max} height={15 + i * 43 / max} rx="4" className={i < value ? 'lit' : ''} style={{ animationDelay: `-${i * .15}s` }} />)}
      </g>
    </svg>
    <label><input aria-label="Speed preview" type="range" min="1" max={max} value={value} onChange={event => setValue(event.target.valueAsNumber)} />
      <span aria-hidden="true">{value} / {max}</span></label>
  </div>;
}

const visualFor = ({ title, visual }: Feature) =>
  visual ?? patterns.find(([pattern]) => pattern.test(title))?.[1] ?? 'default';

function Illustration({ feature, fanImage, preview, family, model, productImage }: FanArt & { feature: Feature; preview: Preview; family: string; model?: WearableModel; productImage?: string }) {
  const kind = visualFor(feature);
  const count = Number(feature.title.match(/(\d+)[ -]hour/i)?.[1]);
  if (kind === 'mode') return <Modes {...preview} />;
  if (kind === 'speed' && preview.max) return <Speed {...preview} />;
  if (kind === 'flow' && fanImage && preview.max) return <AirflowPreview {...preview} fanImage={fanImage} />;
  if (kind === 'flow' && !fanImage) {
    const intensity = preview.max ? preview.speed / preview.max : 1;
    return <div className="fx-air-demo" style={{ opacity: .55 + .45 * intensity }}>
      <Currents intensity={intensity} />
    </div>;
  }
  if (kind === 'flow' || kind === 'heat') return <Currents fanImage={fanImage} heat={kind === 'heat'} />;
  if (kind === 'timer' && count) return <div className="fx-clock" aria-hidden="true">
    <svg viewBox="0 0 150 150">
      <circle cx="75" cy="75" r="68" stroke="#d1d9df" strokeDasharray="1 6.12" strokeWidth="5"/>
      <circle className="fx-dial" cx="75" cy="75" r="68" pathLength="100" stroke="#317abc" strokeDasharray="61 39" strokeWidth="4"/>
      <path d="M75 25v6m-5-8h10m-5 17 5-5"/><circle cx="75" cy="40" r="10"/>
    </svg>
    {String(count).padStart(2,'0')}<span className="fx-pulse">:</span>00
  </div>;

  if (kind !== 'sweep' && kind !== 'controls' && !(kind === 'tower' && fanImage)) {
    const scene = kind === 'speed' || kind === 'timer' ? 'default' : kind;
    return <FeatureScene kind={scene} title={feature.title} description={feature.description} family={family} model={model} productImage={productImage}/>;
  }
  return <svg viewBox="0 0 200 110" aria-hidden="true">
    {kind === 'sweep' ? <>
      <path d="M9 76a91 28 0 0 0 182 0" strokeDasharray="1 5" strokeWidth="3" stroke="#8595a6"/>
      <path d="M3 83l5-9 9 5m166 0 9-5 5 9" stroke="#59728b"/>
      <path className="fx-orbit" d="M9 76a91 28 0 0 0 182 0" pathLength="100" stroke="#337ac0" strokeWidth="5"/>
      {fanImage ? <image href={fanImage} x="89" y="0" width="22" height="82"/> :
        <path d="M100 76V18m-9 9 9-10 9 10M60 65 27 32m0 13V32h13m100 33 33-33m-13 0h13v13" stroke="#397ab8"/>}
    </> : kind === 'controls' ? <>
      <g transform={fanImage ? "rotate(-12 32 55)" : "translate(54 0) rotate(-12 32 55)"} strokeWidth="1.25">
        <rect x="14" y="10" width="36" height="90" rx="15" fill="white" stroke="#9aa7b1"/>
        <circle cx="32" cy="27" r="8" fill="#e5edf4" stroke="none"/>
        <path d="M32 22v5m-3-3a4 4 0 1 0 6 0M27 48h10m-5-5v10m-5 13h10"/>
        <circle cx="32" cy="84" r="5"/><path d="M32 81v3l2 1"/>
        <path className="fx-pulse" stroke="#397ab8" d="M59 27q6 5 2 12m4-17q10 8 5 20"/>
      </g>
      <g transform="translate(130 25)" strokeWidth="1.5">
        <rect x="0" y="0" width="48" height="68" rx="9" fill="white" stroke="#9aa7b1"/>
        <rect x="8" y="9" width="32" height="28" rx="5" fill="#edf7fc" stroke="#397ab8"/>
        <circle className="fx-pulse" cx="24" cy="23" r="6" stroke="#397ab8"/>
        <path d="M24 43v12m-6-6h12" stroke="#536573"/>
        <path className="fx-pulse" d="M49 14q10 8 0 16m5-22q16 14 0 28" stroke="#397ab8"/>
      </g>
      {fanImage && <image href={fanImage} x="84" y="-334" width="118" height="440"/>}
      {fanImage && <g className="fx-pulse" stroke="#397ab8" strokeWidth="1.5">
        <circle cx="143" cy="95" r="9"/><circle cx="143" cy="95" r="14" opacity=".5"/>
      </g>}
    </> : kind === 'tower' && fanImage ? <>
      {[32, 60, 90].map(r => <ellipse key={r} cx="100" cy="97" rx={r} ry={r / 8} stroke="#c3ccd5" strokeWidth=".8"/>)}
      <image href={fanImage} x="86" width="28" height="102"/>
    </> : null}
  </svg>;
}

function ProductPreview({ images, family, children }: React.PropsWithChildren<{ images: string[]; family: string }>) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  if (failed || !images.length) return <>{children}</>;
  return <div className={`fx-product-preview${family === 'ring' ? ' fx-product-preview--ring' : ''}`}>
    <div className="fx-photo">
      <img src={images[index] || images[0]} loading="lazy" alt="" onError={() => setFailed(true)} />
      {images.length > 1 && <button type="button" aria-label={`Next product photo, currently ${index + 1} of ${images.length}`} onClick={() => setIndex((index + 1) % images.length)}>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>
      </button>}
    </div>
    <div className="fx-diagram">{children}</div>
  </div>;
}

// Choose the lead from the supplied feature list, without adding model claims.
const leadPatterns: Record<string, RegExp[]> = {
  fan: [/adjustable head/i, /wall mount/i, /plasma/i, /hepa/i, /3-in-1/i, /upgraded bldc/i],
  band: [/gps/i, /screenless/i, /heart rate/i],
  ring: [/oled/i, /single tap/i, /24\/7 heart/i],
};

function leadIndex(features: Feature[], family: string) {
  for (const pattern of leadPatterns[family] ?? []) {
    const index = features.findIndex(feature => pattern.test(feature.title));
    if (index >= 0) return index;
  }
  return 0;
}

function wearableModelFor(family: string, features: Feature[]): WearableModel | undefined {
  if (family === 'ring') {
    const text = features.map(feature => feature.title).join(' ');
    if (/single tap|double tap|long press|smart touch display/i.test(text)) return 'touch';
    if (/oled|built.in display/i.test(text)) return 'display-pro';
    if (/touch|tap|gesture/i.test(text)) return 'touch';
    return 'ring-pro';
  }
  if (family === 'band') {
    const text = features.map(feature => feature.title).join(' ');
    return /gps|sports modes|ai guidance|screenless/i.test(text) ? 'tfx5' : 'standard';
  }
  return undefined;
}

// Each line packs into twelve columns. Extra features start a fresh row.
const arrangements: Partial<Record<Visual, number[]>> = {
  gps: [8, 4, 4, 3, 5, 4, 3, 5],
  design: [6, 6, 4, 5, 3, 5, 4, 3],
  heart: [6, 6, 5, 4, 3, 4, 3, 5],
  screen: [7, 5, 6, 6, 3, 3, 3, 3],
  touch: [6, 3, 3, 5, 7, 4, 4, 4],
  tilt: [7, 5, 4, 5, 3, 4, 4, 4],
  wall: [6, 6, 4, 4, 4, 3, 5, 4],
  plasma: [7, 5, 3, 4, 5, 5, 3, 4],
  filter: [6, 3, 3, 4, 4, 4, 6, 6],
  trio: [8, 4, 3, 5, 4, 4, 4, 4],
  motor: [5, 7, 4, 4, 4, 5, 4, 3],
  flow: [7, 5, 5, 3, 4, 4, 4, 4],
};

type GridProps = FanArt & { features: Feature[]; images?: string[]; family?: string };

export function ProductFeatureGrid({ features, fanImage, images = [], family = 'fan' }: GridProps) {
  const [expanded, setExpanded] = useState(false);
  // Surface different capabilities before showing related gestures and settings.
  const seen = new Set<Visual>();
  const highlights: Feature[] = [];
  const remaining: Feature[] = [];
  const candidates = [...features];
  const lead = leadIndex(features, family);
  if (lead) candidates.unshift(...candidates.splice(lead, 1));
  for (const feature of candidates) {
    const kind = visualFor(feature);
    if (seen.has(kind) || highlights.length === 8) remaining.push(feature);
    else highlights.push(feature);
    seen.add(kind);
  }
  const ordered = [...highlights, ...remaining];
  const visible = expanded ? ordered : ordered.slice(0, 8);
  const speedFeature = features.find(feature => visualFor(feature) === 'speed');
  const levels = Number(speedFeature?.title.match(/(\d+)[ -](?:cooling )?speed/i)?.[1]);
  const max = levels > 0 && levels <= 100 ? levels : 0;
  const [hot, setHot] = useState(false);
  const [speed, setSpeed] = useState(Math.ceil(max / 2));
  const preview = { hot, setHot, speed, setSpeed, max };
  const wearableModel = wearableModelFor(family, features);
  const linked = Boolean(fanImage && max) && features.length === 8 &&
    features.slice(0, 3).map(visualFor).join() === 'flow,mode,speed';
  const hero = ordered.length ? visualFor(ordered[0]) : 'default';
  const columns = !linked && visible.length >= 8 ? arrangements[hero] : undefined;
  const grid = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!grid.current || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('in-view', entry.isIntersecting);
        if (entry.isIntersecting) entry.target.classList.add('revealed');
      }
    });
    Array.from(grid.current.children).forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, [expanded, features.length, images[0]]);

  return <div className="fx-showcase">
    <ul ref={grid} className="fx-bento" data-family={family} data-hero={hero} data-arranged={columns ? true : undefined} data-linked={linked || undefined} data-hot={hot}>
      {visible.map((feature, index) => {
        const illustrationFanImage = family === 'fan' ? undefined : (fanImage || (index === 0 ? undefined : images[0]));
        const illustration = <Illustration feature={feature} family={family} fanImage={illustrationFanImage} preview={preview} model={wearableModel} productImage={family === 'fan' ? undefined : images[0]} />;
        const kind = visualFor(feature);
        const width = columns?.[index];
        return <li key={feature.title + index} data-kind={kind} data-span={width}
          style={width ? { '--span': width } as React.CSSProperties : undefined}>
          <div className="fx-art">
            {index === 0 && !fanImage && family !== 'fan'
              ? <ProductPreview key={images[0]} images={images} family={family}>{illustration}</ProductPreview>
              : illustration}
          </div>
          <div className="fx-copy">
            <h3>{feature.title}</h3>
            {feature.description && <p>{feature.description}</p>}
          </div>
        </li>;
      })}
    </ul>
    {features.length > 8 && <div className="fx-expand">
      <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? 'Show fewer features' : `Explore all ${features.length} features`}
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12"/>{!expanded && <path d="M10 4v12"/>}</svg>
      </button>
    </div>}
  </div>;
}

