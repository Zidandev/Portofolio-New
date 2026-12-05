import React from 'react';

interface IconProps {
  className?: string;
}

export const RetroGamepadSvg: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="2.5" y="6" width="19" height="12" rx="4" stroke="currentColor" strokeWidth="1.75" />
    <path d="M7.5 9.5V14.5M5 12H10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    <circle cx="15.5" cy="10.75" r="1.15" fill="currentColor" />
    <circle cx="18" cy="13.25" r="1.15" fill="currentColor" />
  </svg>
);

export const PianoKeysSvg: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.65" />
    <path d="M9 4V20M15 4V20" stroke="currentColor" strokeWidth="1.35" />
    <rect x="7.2" y="4" width="3.6" height="9.5" rx="0.6" fill="currentColor" />
    <rect x="13.2" y="4" width="3.6" height="9.5" rx="0.6" fill="currentColor" />
  </svg>
);

export const MangaInkNibSvg: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 2.5L17.5 11.5L14.5 19.5H9.5L6.5 11.5L12 2.5Z"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <path d="M12 2.5V11.5" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="12" cy="12.5" r="1.4" fill="currentColor" />
    <path d="M8.5 21.5H15.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
  </svg>
);

export const DrumAndRecorderSvg: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <ellipse cx="12" cy="9" rx="7.5" ry="3.2" stroke="currentColor" strokeWidth="1.65" />
    <path d="M4.5 9V16.5C4.5 18.27 7.86 19.7 12 19.7C16.14 19.7 19.5 18.27 19.5 16.5V9" stroke="currentColor" strokeWidth="1.65" />
    <path d="M7.5 12.2L9.5 19M16.5 12.2L14.5 19" stroke="currentColor" strokeWidth="1.25" />
    <path d="M5 4.2L10.5 7.5M19 4.2L13.5 7.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const MangaCornerCrestSvg: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path d="M2 12V2H12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
    <path d="M6 6L11 11" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const HorrorEyeSigilSvg: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M2.5 16C5.8 9.8 10.6 7 16 7C21.4 7 26.2 9.8 29.5 16C26.2 22.2 21.4 25 16 25C10.6 25 5.8 22.2 2.5 16Z"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <circle cx="16" cy="16" r="5" stroke="currentColor" strokeWidth="1.6" />
    <ellipse cx="16" cy="16" rx="1.6" ry="3.8" fill="currentColor" />
  </svg>
);

export const InstagramSvg: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.75" />
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.75" />
    <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
  </svg>
);

export const YouTubeSvg: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" stroke="currentColor" strokeWidth="1.75" />
    <path d="M10 9.2L15.8 12L10 14.8V9.2Z" fill="currentColor" />
  </svg>
);

export const TikTokSvg: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M14.5 3.5V14.8C14.5 17.12 12.62 19 10.3 19C7.98 19 6.1 17.12 6.1 14.8C6.1 12.48 7.98 10.6 10.3 10.6C10.9 10.6 11.45 10.72 11.95 10.95V7.35C11.42 7.22 10.87 7.15 10.3 7.15C6.08 7.15 2.65 10.58 2.65 14.8C2.65 19.02 6.08 22.45 10.3 22.45C14.52 22.45 17.95 19.02 17.95 14.8V9.2C19.35 10.22 21.02 10.82 22.8 10.88V7.45C20.02 7.28 17.75 5.65 16.95 3.5H14.5Z"
      fill="currentColor"
    />
  </svg>
);
