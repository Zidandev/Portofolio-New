import React, { useState } from 'react';
import { MangaInkNibSvg } from './CustomIcons';

interface MangaImageFrameProps {
  src: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  imgClassName?: string;
  isHorror?: boolean;
}

export const MangaImageFrame: React.FC<MangaImageFrameProps> = ({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  className = '',
  imgClassName = 'object-cover',
  isHorror = false,
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-[#0E0D11] ${aspectClass} ${className}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full ${imgClassName} transition-transform duration-500 ${
            isHorror ? 'contrast-125 brightness-75 saturate-75 sepia-[.35] hue-rotate-[-25deg]' : ''
          }`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center manga-halftone">
          <MangaInkNibSvg className={`w-8 h-8 ${isHorror ? 'text-red-500' : 'text-[#F5C451]'}`} />
          <span className="text-xs text-[#B8B1A2] max-w-[20ch]">{alt}</span>
        </div>
      )}

      {isHorror && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {/* Crimson dark vignette & scanlines over photo */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at center, transparent 42%, rgba(69, 10, 10, 0.72) 100%)',
            }}
          />
          {/* Cracked glass + blood drip + crossed restraint overlay */}
          <svg
            className="absolute inset-0 w-full h-full opacity-85"
            viewBox="0 0 300 400"
            preserveAspectRatio="none"
          >
            {/* Top dripping blood on frame */}
            <path
              d="M0,0 L300,0 L300,14 C282,14 278,44 272,44 C266,44 264,10 230,10 C205,10 202,64 194,64 C186,64 184,12 145,12 C110,12 106,38 98,38 C90,38 88,8 48,8 C28,8 22,52 14,52 C6,52 0,24 0,16 Z"
              fill="rgba(153, 27, 27, 0.85)"
            />
            {/* Frame fracture crack */}
            <path
              d="M300,65 L235,108 L195,94 L148,142 M235,108 L260,165 M0,310 L62,272 L95,295 L138,255"
              stroke="rgba(248, 113, 113, 0.55)"
              strokeWidth="1.4"
              fill="none"
            />
            {/* Corner iron chain restraint bars */}
            <line
              x1="-8"
              y1="56"
              x2="64"
              y2="-8"
              stroke="rgba(68, 64, 60, 0.85)"
              strokeWidth="6"
              strokeDasharray="10 5"
            />
            <line
              x1="236"
              y1="408"
              x2="308"
              y2="344"
              stroke="rgba(68, 64, 60, 0.85)"
              strokeWidth="6"
              strokeDasharray="10 5"
            />
          </svg>
        </div>
      )}
    </div>
  );
};
