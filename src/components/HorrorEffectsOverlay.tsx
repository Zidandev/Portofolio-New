import React from 'react';

interface HorrorEffectsOverlayProps {
  isHorror: boolean;
}

export const HorrorEffectsOverlay: React.FC<HorrorEffectsOverlayProps> = ({ isHorror }) => {
  if (!isHorror) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Dripping blood curtain from top viewport edge */}
      <svg
        className="absolute top-0 inset-x-0 w-full h-28 sm:h-36 opacity-90 drop-shadow-[0_6px_12px_rgba(127,29,29,0.85)]"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="bloodDripGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#450a0a" />
            <stop offset="55%" stopColor="#991b1b" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
        </defs>
        <path
          d="M0,0 L1440,0 L1440,26 C1412,26 1405,88 1395,88 C1385,88 1380,22 1345,22 C1310,22 1300,56 1288,56 C1276,56 1272,18 1228,18 C1184,18 1178,128 1166,128 C1154,128 1150,24 1110,24 C1065,24 1054,68 1044,68 C1034,68 1030,16 975,16 C928,16 922,102 910,102 C898,102 894,20 842,20 C795,20 790,54 780,54 C770,54 764,14 712,14 C670,14 662,142 648,142 C634,142 630,22 578,22 C532,22 526,74 514,74 C502,74 498,18 446,18 C402,18 394,112 382,112 C370,112 366,24 316,24 C268,24 260,64 250,64 C240,64 234,16 184,16 C142,16 134,122 122,122 C110,122 104,22 60,22 C28,22 20,76 10,76 C4,76 0,48 0,32 Z"
          fill="url(#bloodDripGrad)"
        />
        {/* Extra blood droplets */}
        <circle cx="122" cy="138" r="4.5" fill="#dc2626" className="horror-drip-pulse" />
        <circle cx="648" cy="153" r="5" fill="#b91c1c" className="horror-drip-pulse" />
        <circle cx="1166" cy="142" r="4" fill="#dc2626" className="horror-drip-pulse" />
      </svg>

      {/* Blood splatters on screen edges */}
      <svg
        className="absolute bottom-0 left-0 w-44 h-44 sm:w-64 sm:h-64 opacity-45"
        viewBox="0 0 220 220"
      >
        <path
          d="M12,215 C18,175 45,162 66,174 C82,184 96,154 114,168 C132,182 106,204 128,215 Z"
          fill="#7f1d1d"
        />
        <circle cx="38" cy="142" r="7" fill="#991b1b" />
        <circle cx="88" cy="136" r="4.5" fill="#dc2626" />
        <circle cx="144" cy="186" r="6" fill="#7f1d1d" />
        <circle cx="164" cy="202" r="3" fill="#b91c1c" />
      </svg>

      {/* Shattered screen cracks ("retakan") radiating from top-right & bottom-left */}
      <svg
        className="absolute inset-0 w-full h-full opacity-75"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
      >
        {/* Top-left spider crack web */}
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path
            d="M0,45 L95,88 L175,70 L285,155 L350,148 L430,220"
            stroke="#090203"
            strokeWidth="4.2"
          />
          <path
            d="M0,45 L95,88 L175,70 L285,155 L350,148 L430,220"
            stroke="rgba(248,113,113,0.58)"
            strokeWidth="1.5"
          />
          <path
            d="M95,88 L72,175 L125,248 M175,70 L215,15 M285,155 L260,255 L292,315"
            stroke="rgba(220,38,38,0.48)"
            strokeWidth="1.2"
          />

          {/* Top-right deep shatter */}
          <path
            d="M1440,95 L1315,152 L1235,126 L1120,218 L1045,212 L960,290"
            stroke="#090203"
            strokeWidth="4.5"
          />
          <path
            d="M1440,95 L1315,152 L1235,126 L1120,218 L1045,212 L960,290"
            stroke="rgba(248,113,113,0.62)"
            strokeWidth="1.6"
          />
          <path
            d="M1315,152 L1358,245 L1310,335 M1235,126 L1195,28 M1120,218 L1158,318"
            stroke="rgba(220,38,38,0.5)"
            strokeWidth="1.2"
          />

          {/* Bottom-right crack */}
          <path
            d="M1440,810 L1320,760 L1255,792 L1145,710 L1082,735"
            stroke="#090203"
            strokeWidth="3.8"
          />
          <path
            d="M1440,810 L1320,760 L1255,792 L1145,710 L1082,735"
            stroke="rgba(248,113,113,0.52)"
            strokeWidth="1.3"
          />
          <path
            d="M1320,760 L1342,670 M1255,792 L1230,895"
            stroke="rgba(220,38,38,0.42)"
            strokeWidth="1.1"
          />
        </g>
      </svg>

      {/* Heavy iron chains & shackles ("kekangan") binding the screen borders */}
      <svg
        className="hidden sm:block absolute inset-y-0 left-0 w-10 sm:w-14 h-full opacity-55 drop-shadow-[2px_0_8px_rgba(0,0,0,0.95)]"
        viewBox="0 0 60 900"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern id="verticalChainLeft" width="40" height="56" patternUnits="userSpaceOnUse">
            <rect
              x="12"
              y="4"
              width="16"
              height="28"
              rx="8"
              fill="none"
              stroke="#57534e"
              strokeWidth="4.5"
            />
            <rect
              x="12"
              y="4"
              width="16"
              height="28"
              rx="8"
              fill="none"
              stroke="#991b1b"
              strokeWidth="1.2"
            />
            <line x1="20" y1="26" x2="20" y2="54" stroke="#78716c" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="20" y1="26" x2="20" y2="54" stroke="#292524" strokeWidth="1.8" strokeLinecap="round" />
          </pattern>
        </defs>
        <rect x="4" y="0" width="40" height="900" fill="url(#verticalChainLeft)" />
      </svg>

      <svg
        className="hidden sm:block absolute inset-y-0 right-0 w-10 sm:w-14 h-full opacity-55 drop-shadow-[-2px_0_8px_rgba(0,0,0,0.95)]"
        viewBox="0 0 60 900"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern id="verticalChainRight" width="40" height="56" patternUnits="userSpaceOnUse">
            <rect
              x="12"
              y="4"
              width="16"
              height="28"
              rx="8"
              fill="none"
              stroke="#57534e"
              strokeWidth="4.5"
            />
            <rect
              x="12"
              y="4"
              width="16"
              height="28"
              rx="8"
              fill="none"
              stroke="#991b1b"
              strokeWidth="1.2"
            />
            <line x1="20" y1="26" x2="20" y2="54" stroke="#78716c" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="20" y1="26" x2="20" y2="54" stroke="#292524" strokeWidth="1.8" strokeLinecap="round" />
          </pattern>
        </defs>
        <rect x="16" y="0" width="40" height="900" fill="url(#verticalChainRight)" />
      </svg>

      {/* Corner diagonal iron restraint bars ("kekangan") even on mobile */}
      <svg
        className="absolute top-0 left-0 w-28 h-28 sm:w-44 sm:h-44 opacity-60"
        viewBox="0 0 180 180"
      >
        <line x1="-10" y1="95" x2="105" y2="-10" stroke="#44403c" strokeWidth="8" strokeDasharray="16 8" />
        <line x1="-10" y1="95" x2="105" y2="-10" stroke="#991b1b" strokeWidth="2" strokeDasharray="16 8" />
        <line x1="-10" y1="138" x2="148" y2="-10" stroke="#292524" strokeWidth="6" strokeDasharray="12 7" />
      </svg>

      <svg
        className="absolute bottom-0 right-0 w-28 h-28 sm:w-44 sm:h-44 opacity-60"
        viewBox="0 0 180 180"
      >
        <line x1="75" y1="190" x2="190" y2="75" stroke="#44403c" strokeWidth="8" strokeDasharray="16 8" />
        <line x1="75" y1="190" x2="190" y2="75" stroke="#991b1b" strokeWidth="2" strokeDasharray="16 8" />
      </svg>

      {/* Bottom crimson rising mist */}
      <div
        className="absolute inset-x-0 bottom-0 h-32 opacity-70"
        style={{
          background:
            'linear-gradient(to top, rgba(69, 10, 10, 0.58) 0%, rgba(127, 29, 29, 0.18) 45%, transparent 100%)',
        }}
      />
    </div>
  );
};
