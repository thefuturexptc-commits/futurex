import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import useEmblaCarousel from 'embla-carousel-react';
import Fade from 'embla-carousel-fade';
import { getYouTubeEmbed } from '../utils/youtube';

interface ProductImageCarouselProps {
  productId: string;
  images: string[];
  videoUrl?: string;
  popupVideoUrl?: string;
  alt: string;
  selectedIndex?: number;
  onSelectIndex?: (index: number) => void;
  onVideoPreviewClose?: () => void;
  bannerMode?: boolean;
  videoFit?: 'contain' | 'cover';
  fallbackImage?: string;
}

type PreviewMedia = { type: 'image' | 'video'; src: string };

const shouldRemoveStudioBackground = (src: string) => /V5-Pink-750\.webp/i.test(src);

const removeStudioBackground = (source: string): Promise<string> => new Promise((resolve) => {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) return resolve(source);

      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      for (let index = 0; index < pixels.data.length; index += 4) {
        const red = pixels.data[index];
        const green = pixels.data[index + 1];
        const blue = pixels.data[index + 2];
        const brightness = (red + green + blue) / 3;
        const chroma = Math.max(red, green, blue) - Math.min(red, green, blue);

        if (brightness > 170 && chroma < 15) pixels.data[index + 3] = 0;
      }
      context.putImageData(pixels, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    } catch {
      resolve(source);
    }
  };
  image.onerror = () => resolve(source);
  image.src = source;
});

export const ProductImageCarousel: React.FC<ProductImageCarouselProps> = React.memo(
  ({ productId, images, videoUrl, popupVideoUrl, alt, selectedIndex: externalIndex, onSelectIndex, onVideoPreviewClose, bannerMode = false, videoFit = 'contain', fallbackImage }) => {
    const fade = useMemo(() => Fade(), []);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [processedImages, setProcessedImages] = useState<Record<string, string>>({});
    const [snapPoints, setSnapPoints] = useState<number[]>([]);
    const [hoverZoomPoint, setHoverZoomPoint] = useState({ x: 50, y: 50 });
    const [previewMedia, setPreviewMedia] = useState<PreviewMedia | null>(null);
    const [previewVideoOrientation, setPreviewVideoOrientation] = useState<'portrait' | 'landscape'>('landscape');
    const hasOpenedVideo = useRef(false);
    const isPreviewOpen = previewMedia !== null;
    const [isPreviewZoomed, setIsPreviewZoomed] = useState(false);
    const [zoomScale, setZoomScale] = useState(1.8);
    const previewImageRef = useRef<HTMLImageElement | null>(null);
    const zoomFrameRef = useRef<number | null>(null);
    const previewPointerMovedRef = useRef(false);
    const mediaItems = useMemo(
      () => [
        ...images.map((image) => ({ type: 'image' as const, src: image })),
        ...(videoUrl ? [{ type: 'video' as const, src: videoUrl }] : []),
      ],
      [images, videoUrl]
    );

    const [emblaRef, emblaApi] = useEmblaCarousel(
      { loop: mediaItems.length > 1, dragFree: false },
      [fade] // ✅ autoplay removed
    );

    const mediaSignature = useMemo(() => mediaItems.map((item) => `${item.type}:${item.src}`).join('|'), [mediaItems]);

    useEffect(() => {
      if (!previewMedia || previewMedia.type !== 'video') return undefined;
      const embed = getYouTubeEmbed(previewMedia.src);
      let cancelled = false;
      if (embed) {
        setPreviewVideoOrientation(embed.isShort ? 'portrait' : 'landscape');
        const metadataUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(previewMedia.src)}&format=json`;
        void fetch(metadataUrl)
          .then((response) => response.ok ? response.json() : null)
          .then((metadata: { width?: number; height?: number } | null) => {
            if (cancelled || !metadata?.width || !metadata?.height) return;
            setPreviewVideoOrientation(metadata.height > metadata.width ? 'portrait' : 'landscape');
          })
          .catch(() => undefined);
      } else {
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = () => {
          if (!cancelled && video.videoWidth && video.videoHeight) {
            setPreviewVideoOrientation(video.videoHeight > video.videoWidth ? 'portrait' : 'landscape');
          }
        };
        video.src = previewMedia.src;
        video.load();
        return () => {
          cancelled = true;
          video.removeAttribute('src');
          video.load();
        };
      }
      return () => { cancelled = true; };
    }, [previewMedia]);

    useEffect(() => {
      const source = mediaItems.find((item) => item.type === 'image' && shouldRemoveStudioBackground(item.src))?.src;
      if (!source || processedImages[source]) return;
      let active = true;
      removeStudioBackground(source).then((cutout) => {
        if (active && cutout !== source) setProcessedImages((current) => ({ ...current, [source]: cutout }));
      });
      return () => { active = false; };
    }, [mediaItems, processedImages]);

    const updatePreviewZoomPosition = (
      event: React.PointerEvent<HTMLElement> | React.MouseEvent<HTMLElement> | React.WheelEvent<HTMLElement>
    ) => {
      if (!previewImageRef.current) return;

      const rect = event.currentTarget.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;

      if (zoomFrameRef.current) {
        cancelAnimationFrame(zoomFrameRef.current);
      }

      zoomFrameRef.current = requestAnimationFrame(() => {
        if (!previewImageRef.current) return;
        previewImageRef.current.style.transformOrigin = `${Math.max(0, Math.min(100, x))}% ${Math.max(0, Math.min(100, y))}%`;
      });
    };

    const updateHoverZoomPosition = (event: React.MouseEvent<HTMLElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      setHoverZoomPoint({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
    };

    const openPreview = (index: number) => {
      setSelectedIndex(index);
      onSelectIndex?.(index);
      setIsPreviewZoomed(false);
      setZoomScale(1.8);
      setPreviewMedia(mediaItems[index]);
    };

    const closePreview = () => {
      if (previewMedia?.type === 'video') onVideoPreviewClose?.();
      setPreviewMedia(null);
      setIsPreviewZoomed(false);
      setZoomScale(1.8);
    };

    const updateZoomScaleFromWheel = (deltaY: number) => {
      const direction = deltaY < 0 ? 0.2 : -0.2;
      setZoomScale((current) => Math.max(1.2, Math.min(2.6, Number((current + direction).toFixed(1)))));
    };

    const updateZoomScale = (value: number) => {
      setZoomScale(Math.max(1.2, Math.min(2.6, value)));
    };

    const handlePreviewZoomWheel = (event: React.WheelEvent<HTMLElement>) => {
      event.preventDefault();
      updatePreviewZoomPosition(event);
      setIsPreviewZoomed(true);
      updateZoomScaleFromWheel(event.deltaY);
    };

    useEffect(() => {
      return () => {
        if (zoomFrameRef.current) {
          cancelAnimationFrame(zoomFrameRef.current);
        }
      };
    }, []);

    useEffect(() => {
      if (!emblaApi || mediaItems.length <= 1 || isPreviewOpen) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const timer = window.setInterval(() => {
        if (document.hidden) return;
        emblaApi.scrollNext();
      }, 40000);

      return () => window.clearInterval(timer);
    }, [emblaApi, mediaItems.length, isPreviewOpen]);

    useEffect(() => {
      if (!popupVideoUrl || hasOpenedVideo.current) return;
      hasOpenedVideo.current = true;
      setPreviewMedia({ type: 'video', src: popupVideoUrl });
    }, [productId, popupVideoUrl]);

    useEffect(() => {
      if (!isPreviewOpen) return;

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          closePreview();
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = previousOverflow;
        document.removeEventListener('keydown', handleKeyDown);
      };
    }, [isPreviewOpen]);

    // Sync with external index (thumbnail click)
    useEffect(() => {
      if (!emblaApi || externalIndex === undefined) return;
      emblaApi.scrollTo(externalIndex);
    }, [externalIndex, emblaApi]);

    useEffect(() => {
      if (!emblaApi) return;
      emblaApi.reInit();
      const nextIndex = Math.min(externalIndex ?? 0, Math.max(0, mediaItems.length - 1));
      emblaApi.scrollTo(nextIndex, true);
      setSelectedIndex(nextIndex);
      setIsPreviewZoomed(false);
    }, [emblaApi, externalIndex, mediaItems.length, mediaSignature]);

    // Handle selection
    useEffect(() => {
      if (!emblaApi) return;

      const onSelect = () => {
        const index = emblaApi.selectedScrollSnap();
        setSelectedIndex(index);
        setIsPreviewZoomed(false);
        onSelectIndex?.(index); // notify parent
      };

      setSnapPoints(emblaApi.scrollSnapList());
      onSelect();

      emblaApi.on('select', onSelect);
      emblaApi.on('reInit', onSelect);

      return () => {
        emblaApi.off('select', onSelect);
        emblaApi.off('reInit', onSelect);
      };
    }, [emblaApi, onSelectIndex]);

    return (
      <div className="relative w-full min-w-0 max-w-full">
        <div className="product-gallery-surface group relative max-w-full overflow-hidden rounded-[1.5rem] border border-[#e8e4dc] bg-[radial-gradient(ellipse_at_50%_38%,#ffffff_0%,#faf9f6_58%,#f1efe9_100%)] shadow-[0_18px_48px_rgba(28,32,38,0.08)] sm:rounded-[2rem]" ref={emblaRef}>
          <div className="flex min-w-0 touch-pan-y">
            {mediaItems.map((item, idx) => (
              <div
                key={`${item.type}_${item.src}_${idx}`}
                role="button"
                tabIndex={0}
                onClick={() => {
                  openPreview(idx);
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return;
                  event.preventDefault();
                  openPreview(idx);
                }}
                onMouseMove={item.type === 'image' ? updateHoverZoomPosition : undefined}
                className={`relative min-w-0 flex-[0_0_100%] cursor-zoom-in overflow-hidden border-0 bg-transparent p-0 ${
                  'aspect-square'
                }`}
                aria-label={`View ${alt} ${item.type} ${idx + 1}`}
              >
                {item.type === 'video' && idx !== selectedIndex ? <span className="grid h-full place-items-center bg-slate-100 text-slate-600">Select to load video</span> : item.type === 'video' ? (() => {
                  const embed = getYouTubeEmbed(item.src);
                  return embed ? (
                    <iframe
                      src={`${embed.url}?rel=0&modestbranding=1&playsinline=1&controls=1&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
                      title={`${alt} video`}
                      className="h-full w-full bg-black"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="strict-origin-when-cross-origin"
                      onClick={(event) => event.stopPropagation()}
                    />
                  ) : (
                  <video
                    onClick={(event) => {
                      event.stopPropagation();
                      if (window.matchMedia('(max-width: 639px)').matches) openPreview(idx);
                    }}
                    onKeyDown={(event) => event.stopPropagation()}
                    src={processedImages[item.src] || item.src}
                      className={`product-gallery-video h-full w-full bg-white object-center ${videoFit === 'cover' ? 'object-cover' : 'object-contain'}`}
                      muted
                      loop
                      playsInline
                    preload="none"
                    controls
                    />
                  );
                })() : (
                  <img
                    src={item.src}
                    alt={alt}
                    className={`product-gallery-image h-full w-full transform-gpu transition-transform duration-200 ease-out will-change-transform group-hover:scale-[2.2] ${
                      bannerMode ? 'object-contain object-center' : 'object-contain'
                    }`}
                    style={{ transformOrigin: `${hoverZoomPoint.x}% ${hoverZoomPoint.y}%` }}
                    draggable={false}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding={idx === 0 ? 'sync' : 'async'}
                    fetchPriority={idx === 0 ? 'high' : 'auto'}
                    onError={(event) => {
                      const image = event.currentTarget;
                      if (!fallbackImage || image.dataset.fallbackApplied) return;
                      image.dataset.fallbackApplied = 'true';
                      image.src = fallbackImage;
                    }}
                    width={900}
                    height={900}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {snapPoints.length > 1 && (
          <div className="mt-3 flex items-center justify-center gap-2 sm:mt-4">
            {snapPoints.map((_, index) => (
              <button
                key={`dot_${index}`}
                type="button"
                aria-label={`Go to image ${index + 1}`}
                onClick={() => emblaApi?.scrollTo(index)}
                className={`rounded-full transition-all duration-300 ease-out ${
                  selectedIndex === index
                    ? 'h-2 w-6 bg-[#0ea5e9]'
                    : 'h-2 w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        )}

        {/* Escape transformed and sticky gallery ancestors so the preview covers the viewport. */}
        {previewMedia && createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 px-4 py-6"
            role="dialog"
            aria-modal="true"
            aria-label={`${alt} ${previewMedia.type} preview`}
            onClick={closePreview}
          >
            <button
              type="button"
              autoFocus
              className="absolute right-4 top-4 z-[140] rounded-lg border border-white/30 bg-black/40 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10"
              onClick={closePreview}
            >
              Close
            </button>
            {previewMedia.type === 'video' ? (
              (() => {
                const embed = getYouTubeEmbed(previewMedia.src);
                return embed ? (
                  previewVideoOrientation === 'portrait' ? (
                    <div
                      className="aspect-[9/16] flex-none overflow-hidden rounded-2xl bg-black shadow-2xl"
                      style={{ width: 'min(380px, calc((100dvh - 5rem) * 9 / 16), calc(100vw - 2rem))' }}
                    >
                      <iframe
                        src={`https://www.youtube.com/embed/${embed.url.split('/').pop()}?autoplay=1&mute=1&controls=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
                        title={`${alt} video preview`}
                        className="block h-full w-full bg-black object-contain"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        loading="eager"
                        referrerPolicy="strict-origin-when-cross-origin"
                      />
                    </div>
                  ) : (
                    <div
                      className="aspect-video flex-none overflow-hidden rounded-2xl bg-black shadow-2xl"
                      style={{ width: 'min(1200px, calc((100dvh - 5rem) * 16 / 9), calc(100vw - 2rem))' }}
                    >
                      <iframe
                        src={`${embed.url}?rel=0&modestbranding=1&playsinline=1&controls=1&autoplay=1&mute=1`}
                        title={`${alt} video preview`}
                        className="block h-full w-full bg-black"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                        onClick={(event) => event.stopPropagation()}
                      />
                    </div>
                  )
                ) : (
                  <video
                    src={previewMedia.src}
                    className={`w-full max-h-[calc(100dvh-5rem)] max-w-[calc(100vw-2rem)] rounded-2xl bg-black/80 object-contain ${previewVideoOrientation === 'portrait' ? 'aspect-[9/16] h-[min(86dvh,calc((100vw-2rem)*16/9))]' : 'aspect-video h-auto'}`}
                    controls
                    autoPlay
                    muted
                    playsInline
                    onClick={(event) => event.stopPropagation()}
                  />
                );
              })()
            ) : (
              <div
                className={`relative flex max-h-[86vh] w-full max-w-[min(100vw-2rem,1200px)] items-center justify-center overflow-hidden rounded-2xl bg-black/80 ${
                  isPreviewZoomed ? 'cursor-zoom-out touch-none' : 'cursor-zoom-in'
                }`}
                onClick={(event) => {
                  event.stopPropagation();
                  if (previewPointerMovedRef.current) {
                    previewPointerMovedRef.current = false;
                    return;
                  }
                  updatePreviewZoomPosition(event);
                  setIsPreviewZoomed((current) => !current);
                }}
                onPointerDown={() => {
                  previewPointerMovedRef.current = false;
                }}
                onPointerMove={(event) => {
                  if (!isPreviewZoomed) return;
                  previewPointerMovedRef.current = true;
                  updatePreviewZoomPosition(event);
                }}
                onWheel={handlePreviewZoomWheel}
              >
                <img
                  ref={previewImageRef}
                  src={previewMedia.src}
                  alt={`${alt} enlarged view`}
                  decoding="async"
                  width={1200}
                  height={1200}
                  draggable={false}
                  className="max-h-[86vh] w-auto max-w-full transform-gpu object-contain p-3 transition-transform duration-75 ease-out will-change-transform"
                  style={isPreviewZoomed ? { transform: `scale(${zoomScale})` } : undefined}
                />
                {!isPreviewZoomed && (
                  <span className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white shadow-lg">
                    Tap image to zoom
                  </span>
                )}
                {isPreviewZoomed && (
                  <div
                    className="absolute bottom-5 left-1/2 z-10 w-[min(82%,340px)] -translate-x-1/2 rounded-2xl border border-white/30 bg-black/70 px-4 py-3 shadow-xl backdrop-blur sm:rounded-full"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={(event) => event.stopPropagation()}
                    onWheel={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      updateZoomScaleFromWheel(event.deltaY);
                    }}
                  >
                    <div className="grid grid-cols-[2.25rem_minmax(0,1fr)_2.25rem] items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateZoomScale(Number((zoomScale - 0.2).toFixed(1)))}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-lg font-bold leading-none text-white"
                        aria-label="Zoom out"
                      >
                        -
                      </button>
                      <input
                        type="range"
                        min="1.2"
                        max="2.6"
                        step="0.1"
                        value={zoomScale}
                        onChange={(event) => updateZoomScale(Number(event.target.value))}
                        aria-label="Product image zoom"
                        className="h-8 w-full cursor-pointer accent-[#0ea5e9]"
                      />
                      <button
                        type="button"
                        onClick={() => updateZoomScale(Number((zoomScale + 0.2).toFixed(1)))}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-lg font-bold leading-none text-white"
                        aria-label="Zoom in"
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>,
          document.body
        )}
      </div>
    );
  }
);

ProductImageCarousel.displayName = 'ProductImageCarousel';
