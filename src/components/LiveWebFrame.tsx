import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Globe, MousePointerClick, RotateCw } from 'lucide-react';

interface LiveWebFrameProps {
  src: string;
  displayUrl: string;
  title: string;
  posterSrc?: string;
  aspectClass?: string;
  interactiveByDefault?: boolean;
  isHorror?: boolean;
}

const DESKTOP_VIEWPORT_WIDTH = 1200;

export const LiveWebFrame: React.FC<LiveWebFrameProps> = ({
  src,
  displayUrl,
  title,
  posterSrc,
  aspectClass = 'aspect-[4/3]',
  interactiveByDefault = false,
  isHorror = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.45);
  const [containerHeight, setContainerHeight] = useState(320);
  const [isInteractive, setIsInteractive] = useState(interactiveByDefault);
  const [shouldMountFrame, setShouldMountFrame] = useState(interactiveByDefault);
  const [frameLoaded, setFrameLoaded] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Defer mounting heavy 1200px live iframes until the card nears the viewport
  useEffect(() => {
    if (shouldMountFrame) return;
    const el = containerRef.current;
    if (!el) return;

    if (!('IntersectionObserver' in window)) {
      setShouldMountFrame(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMountFrame(true);
          observer.disconnect();
        }
      },
      { rootMargin: '150px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMountFrame]);

  // Throttle ResizeObserver geometry calculations to 1 rAF per layout pass
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let rafId = 0;
    const updateMetrics = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setScale(rect.width / DESKTOP_VIEWPORT_WIDTH);
        setContainerHeight(rect.height);
      }
    };

    const scheduleMetrics = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateMetrics);
      }
    };

    updateMetrics();
    const observer = new ResizeObserver(scheduleMetrics);
    observer.observe(el);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  const scaledHeight = Math.max(600, Math.ceil(containerHeight / Math.max(0.2, scale)));

  return (
    <div className="rounded-xl overflow-hidden border border-white/15 bg-[#0B0A0D] flex flex-col">
      {/* Browser Top Chrome */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-black/60 border-b border-white/10 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <Globe className={`w-3.5 h-3.5 shrink-0 ${isHorror ? 'text-red-400' : 'text-[#F5C451]'}`} />
          <span className="font-mono-tab text-[11px] text-[#B8B1A2] truncate">{displayUrl}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!interactiveByDefault && (
            <button
              type="button"
              onClick={() => {
                setShouldMountFrame(true);
                setIsInteractive((v) => !v);
              }}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                isInteractive
                  ? isHorror
                    ? 'bg-red-700 text-white'
                    : 'bg-[#F5C451] text-[#09090B]'
                  : 'bg-white/5 text-[#B8B1A2] hover:text-[#F6F3EA]'
              }`}
            >
              <MousePointerClick className="w-3 h-3" />
              <span>{isInteractive ? 'Interaktif ON' : 'Jelajahi Frame'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setShouldMountFrame(true);
              setFrameLoaded(false);
              setReloadKey((k) => k + 1);
            }}
            aria-label={`Muat ulang ${title}`}
            className="p-1 rounded-md text-[#B8B1A2] hover:text-[#F6F3EA] hover:bg-white/10 cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <a
            href={displayUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Buka ${title} di tab baru`}
            className="p-1 rounded-md text-[#B8B1A2] hover:text-[#F6F3EA] hover:bg-white/10"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Scaled Real Desktop Web Iframe Viewport with Lightweight Poster Deferral */}
      <div
        ref={containerRef}
        className={`relative w-full overflow-hidden bg-[#0E0D11] ${aspectClass}`}
        style={{ contain: 'layout style size' }}
      >
        {!frameLoaded && (
          <div className="absolute inset-0 z-0 overflow-hidden bg-[#0E0D11] manga-halftone">
            {posterSrc && !posterFailed ? (
              <img
                src={posterSrc}
                alt={title}
                loading="lazy"
                decoding="async"
                onError={() => setPosterFailed(true)}
                className={`w-full h-full object-cover ${
                  isHorror ? 'grayscale contrast-125 brightness-75 sepia-[.35] hue-rotate-[-30deg]' : 'opacity-90'
                }`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-4 text-center">
                <span className="font-mono-tab text-[11px] text-[#B8B1A2]">
                  Memuat pratinjau {title}...
                </span>
              </div>
            )}
          </div>
        )}

        {shouldMountFrame && (
          <iframe
            key={reloadKey}
            src={src}
            title={title}
            loading="lazy"
            onLoad={() => setFrameLoaded(true)}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            style={{
              width: `${DESKTOP_VIEWPORT_WIDTH}px`,
              height: `${scaledHeight}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
              pointerEvents: isInteractive ? 'auto' : 'none',
              willChange: 'transform',
            }}
            className={`relative z-10 border-0 bg-white transition-opacity duration-300 ${
              frameLoaded ? 'opacity-100' : 'opacity-0'
            } ${
              isHorror ? 'grayscale contrast-125 brightness-75 sepia-[.35] hue-rotate-[-30deg]' : ''
            }`}
          />
        )}

        {!isInteractive && (
          <button
            type="button"
            onClick={() => {
              setShouldMountFrame(true);
              setIsInteractive(true);
            }}
            aria-label={`Aktifkan interaksi langsung pada frame ${title}`}
            className="absolute inset-0 z-20 w-full h-full bg-transparent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451]"
          />
        )}
      </div>
    </div>
  );
};
