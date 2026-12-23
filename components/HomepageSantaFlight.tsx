import React, { RefObject, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

interface HomepageSantaFlightProps {
  containerRef: RefObject<HTMLDivElement | null>;
  enabled: boolean;
}

const snowSpecs = Array.from({ length: 30 }, (_, index) => ({
  left: `${(index * 43 + 5) % 100}%`,
  size: 2 + ((index * 17) % 22) / 10,
  delay: `${-((index * 11) % 57)}s`,
  duration: 48 + ((index * 13) % 34),
  opacity: 0.2 + ((index * 7) % 42) / 100,
}));

const trailSpecs = Array.from({ length: 13 }, (_, index) => ({
  behind: 0.005 + index * 0.008,
  size: 3 + ((index * 7) % 10),
  opacity: 0.35 + ((index * 11) % 50) / 100,
}));

export const HomepageSantaFlight: React.FC<HomepageSantaFlightProps> = ({ containerRef, enabled }) => {
  const pathRef = useRef<SVGPathElement>(null);
  const santaRef = useRef<HTMLImageElement>(null);
  const trailRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const progressRef = useRef(0);
  const directionRef = useRef(1);
  const [pageSize, setPageSize] = useState({ width: 0, height: 0 });
  const [tabVisible, setTabVisible] = useState(() => typeof document === 'undefined' || document.visibilityState === 'visible');
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useLayoutEffect(() => {
    const element = containerRef.current;
    if (!element || !enabled) return;

    const measure = () => {
      const rect = element.getBoundingClientRect();
      const next = { width: Math.max(1, Math.round(rect.width)), height: Math.max(1, Math.round(rect.height)) };
      setPageSize((previous) => previous.width === next.width && previous.height === next.height ? previous : next);
    };

    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure);
      observer.observe(element);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, [containerRef, enabled]);

  useEffect(() => {
    const onVisibilityChange = () => setTabVisible(document.visibilityState === 'visible');
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => setReducedMotion(media.matches);
    document.addEventListener('visibilitychange', onVisibilityChange);
    media.addEventListener?.('change', onMotionChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      media.removeEventListener?.('change', onMotionChange);
    };
  }, []);

  const flight = useMemo(() => {
    const { width, height } = pageSize;
    if (!width || !height) return null;
    const mobile = width < 640;
    const santaWidth = mobile ? Math.min(118, Math.max(76, width * 0.26)) : Math.min(190, Math.max(132, width * 0.135));
    const santaHeight = santaWidth * (1024 / 1536);
    const side = Math.max(santaWidth * 0.56, width * 0.12);
    const left = side;
    const right = width - side;
    const top = Math.max(72, Math.min(110, height * 0.022));
    const bottom = Math.max(top + 500, height - santaHeight - 28);
    const at = (ratio: number) => top + (bottom - top) * ratio;
    const path = [
      `M ${left} ${top}`,
      `Q ${width * 0.88} ${top + 10} ${right} ${at(0.22)}`,
      `T ${left} ${at(0.43)}`,
      `T ${right} ${at(0.65)}`,
      `T ${left} ${bottom}`,
      `C ${width * 0.025} ${at(0.72)}, ${width * 0.025} ${at(0.22)}, ${left} ${top}`,
    ].join(' ');
    const duration = Math.min(90, Math.max(60, 60 + height / 400));
    return { width, height, santaWidth, santaHeight, path, duration, drop: Math.round(height + 60) };
  }, [pageSize]);

  useEffect(() => {
    const path = pathRef.current;
    const santa = santaRef.current;
    if (!enabled || !flight || reducedMotion || !tabVisible || !path || !santa) return;

    const pathLength = path.getTotalLength();
    const durationMs = flight.duration * 1000;
    let elapsed = progressRef.current * durationMs;
    let lastPaintTime = 0;
    let rafId = 0;

    const paint = (now: number) => {
      if (!lastPaintTime || now - lastPaintTime >= 32) {
        if (lastPaintTime) elapsed += Math.min(now - lastPaintTime, 250);
        progressRef.current = (elapsed % durationMs) / durationMs;
        const distance = progressRef.current * pathLength;
        const point = path.getPointAtLength(distance);
        const before = path.getPointAtLength(Math.max(0, distance - 5));
        const after = path.getPointAtLength(Math.min(pathLength, distance + 5));
        const horizontalDirection = after.x - before.x;
        if (Math.abs(horizontalDirection) > 0.25) directionRef.current = horizontalDirection < 0 ? -1 : 1;

        santa.style.left = `${point.x}px`;
        santa.style.top = `${point.y}px`;
        santa.style.transform = `translate(-50%, -50%) scaleX(${directionRef.current})`;

        trailRefs.current.forEach((particle, index) => {
          if (!particle) return;
          const spec = trailSpecs[index];
          const trailProgress = (progressRef.current - spec.behind + 1) % 1;
          const trailPoint = path.getPointAtLength(trailProgress * pathLength);
          const fade = Math.max(0, 1 - (spec.behind / 0.11));
          particle.style.left = `${trailPoint.x}px`;
          particle.style.top = `${trailPoint.y}px`;
          particle.style.opacity = String(spec.opacity * fade * (0.72 + Math.sin(now / 260 + index) * 0.28));
          particle.style.transform = `translate(-50%, -50%) scale(${0.7 + Math.sin(now / 340 + index) * 0.35})`;
        });
        lastPaintTime = now;
      }
      rafId = window.requestAnimationFrame(paint);
    };

    rafId = window.requestAnimationFrame(paint);
    return () => window.cancelAnimationFrame(rafId);
  }, [enabled, flight, reducedMotion, tabVisible]);

  if (!enabled || !flight) return null;

  const staticX = Math.max(flight.width * 0.84 - flight.santaWidth / 2, flight.santaWidth / 2);
  const staticY = Math.max(116, Math.min(150, flight.height * 0.04));

  return (
    <div className={`homepage-santa-flight${tabVisible ? '' : ' homepage-santa-flight--paused'}${reducedMotion ? ' homepage-santa-flight--static' : ''}`} aria-hidden="true">
      <svg className="homepage-santa-flight__geometry" viewBox={`0 0 ${flight.width} ${flight.height}`} preserveAspectRatio="none">
        <path ref={pathRef} d={flight.path} fill="none" />
      </svg>
      {trailSpecs.map((spec, index) => (
        <span
          key={`gold-trail-${index}`}
          ref={(element) => { trailRefs.current[index] = element; }}
          className="homepage-santa-flight__sparkle"
          style={{ width: spec.size, height: spec.size, opacity: reducedMotion ? 0 : spec.opacity }}
        />
      ))}
      <img
        ref={santaRef}
        className="homepage-santa-flight__sleigh"
        src="/premium-santa-sleigh.svg"
        width={Math.round(flight.santaWidth)}
        height={Math.round(flight.santaHeight)}
        alt=""
        draggable={false}
        decoding="async"
        style={reducedMotion ? { left: staticX, top: staticY, transform: 'translate(-50%, -50%)' } : undefined}
      />
      {!reducedMotion && (
        <div className="homepage-santa-flight__snow" style={{ '--page-snow-drop': `${flight.drop}px` } as React.CSSProperties}>
          {snowSpecs.map((snow, index) => (
            <span key={`page-snow-${index}`} style={{
              left: snow.left,
              width: snow.size,
              height: snow.size,
              opacity: snow.opacity,
              animationDelay: snow.delay,
              animationDuration: `${snow.duration}s`,
            }} />
          ))}
        </div>
      )}
    </div>
  );
};
