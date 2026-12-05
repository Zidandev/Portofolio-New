import React, { useEffect, useRef, useState } from 'react';

interface ParallaxBackdropProps {
  isHorror: boolean;
}

interface PulseTransmission {
  slot: number;
  kind: 'whisper' | 'morse' | 'binary' | 'rumput';
  tokens: string[];
}

const KANJI_GLYPHS =
  '夢影鬼闇血鎖呪扉星空心音零壱弐参嘘罪罰魂眼夜滅壊鏡迷霧声罠謎鍵';

function drawRumputCell(
  ctx: CanvasRenderingContext2D,
  pattern: string,
  centerX: number,
  topY: number,
  cellSize: number,
  color: string
): void {
  const w = Math.max(22, cellSize * 1.45);
  const base = topY + cellSize * 0.78;
  const shortPeak = topY + cellSize * 0.48;
  const tallPeak = topY + cellSize * 0.14;
  const startX = centerX - w / 2;
  const step = w / Math.max(1, pattern.length);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.45;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(startX, base);

  for (let i = 0; i < pattern.length; i++) {
    const segStart = startX + i * step;
    const mid = segStart + step * 0.5;
    const end = segStart + step;
    const peakY = pattern[i] === 't' ? tallPeak : shortPeak;
    ctx.lineTo(mid, peakY);
    ctx.lineTo(end, base);
  }
  ctx.stroke();
  ctx.restore();
}

export const ParallaxBackdrop: React.FC<ParallaxBackdropProps> = ({ isHorror }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pendingPulseRef = useRef<PulseTransmission | null>(null);
  const lastInjectedSlotRef = useRef<number>(-1);

  const [scrollY, setScrollY] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [shipPose, setShipPose] = useState({
    x: 78,
    y: 22,
    rotate: -28,
    scale: 1,
  });
  const [morseLedOn, setMorseLedOn] = useState(false);

  // Parallax mouse & scroll tracking
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setScrollY(window.scrollY);
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setPointer({ x: nx, y: ny });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  // Poll server-paced cryptic stream and pass into Matrix queue (zero hints stored in DOM or client source!)
  useEffect(() => {
    let active = true;
    let blinkTimer = 0;

    async function fetchPulse() {
      try {
        const res = await fetch(`/api/abyss/pulse?mode=${isHorror ? 'horror' : 'normal'}`, {
          cache: 'no-store',
        });
        if (!res.ok || !active) return;
        const data = (await res.json()) as PulseTransmission;
        if (!active || !Array.isArray(data?.tokens) || data.tokens.length === 0) return;
        pendingPulseRef.current = data;

        window.clearInterval(blinkTimer);
        if (data.kind === 'morse') {
          let i = 0;
          const flat = data.tokens.join('');
          blinkTimer = window.setInterval(() => {
            const ch = flat[i % Math.max(1, flat.length)];
            setMorseLedOn(ch === '-' || (ch === '.' && i % 2 === 0));
            i += 1;
          }, 220);
        } else {
          setMorseLedOn(false);
        }
      } catch {
        // ignore transient network errors
      }
    }

    void fetchPulse();
    const interval = window.setInterval(() => {
      void fetchPulse();
    }, 7500);

    return () => {
      active = false;
      window.clearInterval(blinkTimer);
      window.clearInterval(interval);
    };
  }, [isHorror]);

  // Crisp discrete-row Kanji Matrix rain with smooth fading trails + disguised in-stream puzzle carriers
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastFrameTime = 0;

    const CELL_H = 22;
    const TRAIL_LEN = 15;

    interface CellEntry {
      row: number;
      token: string;
      kind: 'kanji' | 'whisper' | 'morse' | 'binary' | 'rumput';
    }

    interface ColumnState {
      yFloat: number;
      lastRow: number;
      speed: number;
      active: boolean;
      cooldown: number;
      trail: CellEntry[];
      carrier: {
        kind: 'whisper' | 'morse' | 'binary' | 'rumput';
        tokens: string[];
        index: number;
      } | null;
    }

    let columns: ColumnState[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(10, Math.floor(w / 34));
      columns = Array.from({ length: count }, (_, idx) => ({
        yFloat: -Math.random() * 18,
        lastRow: -999,
        speed: 0.13 + Math.random() * 0.22,
        active: idx % 2 === 0 || Math.random() > 0.35,
        cooldown: Math.floor(Math.random() * 35),
        trail: [],
        carrier: null,
      }));
    };

    resize();
    window.addEventListener('resize', resize);

    const drawFrame = (time: number) => {
      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
      if (time - lastFrameTime < 45) return;
      lastFrameTime = time;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const maxRows = Math.ceil(h / CELL_H) + 2;
      const stepX = w / Math.max(1, columns.length);

      ctx.clearRect(0, 0, w, h);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Inject a new server cryptic stream cleanly into a dormant/resetting column so it blends naturally
      const queued = pendingPulseRef.current;
      if (queued && queued.slot !== lastInjectedSlotRef.current && columns.length > 0) {
        const candidates = columns.filter((c) => !c.carrier && (!c.active || c.yFloat < 2));
        const pool = candidates.length > 0 ? candidates : columns.filter((c) => !c.carrier);
        if (pool.length > 0) {
          const picked = pool[Math.floor(Math.random() * pool.length)];
          picked.active = true;
          picked.yFloat = -1;
          picked.lastRow = -2;
          picked.speed = queued.kind === 'whisper' ? 0.11 : 0.125; // Slow enough to decipher by a keen eye, fast enough to feel natural
          picked.trail = [];
          picked.carrier = {
            kind: queued.kind,
            tokens: queued.tokens,
            index: 0,
          };
          lastInjectedSlotRef.current = queued.slot;
        }
      }

      for (let i = 0; i < columns.length; i++) {
        const col = columns[i];
        if (!col.active) {
          col.cooldown -= 1;
          if (col.cooldown <= 0) {
            col.active = true;
            col.yFloat = -1;
            col.lastRow = -2;
            col.speed = 0.13 + Math.random() * 0.22;
            col.trail = [];
          }
          continue;
        }

        const currentRow = Math.floor(col.yFloat);
        if (currentRow > col.lastRow) {
          col.lastRow = currentRow;

          let nextEntry: CellEntry;
          if (col.carrier && col.carrier.index < col.carrier.tokens.length) {
            const tok = col.carrier.tokens[col.carrier.index];
            col.carrier.index += 1;
            const isCipherToken =
              col.carrier.kind === 'rumput' && /^[st]+$/.test(tok)
                ? 'rumput'
                : col.carrier.kind === 'morse' && /^[.-]+$/.test(tok)
                  ? 'morse'
                  : col.carrier.kind === 'binary' && /^[01]+$/.test(tok)
                    ? 'binary'
                    : col.carrier.kind === 'whisper'
                      ? 'whisper'
                      : 'kanji';
            nextEntry = {
              row: currentRow,
              token: tok,
              kind: isCipherToken,
            };
          } else {
            if (col.carrier && col.carrier.index >= col.carrier.tokens.length) {
              col.carrier = null;
            }
            nextEntry = {
              row: currentRow,
              token: KANJI_GLYPHS[Math.floor(Math.random() * KANJI_GLYPHS.length)],
              kind: 'kanji',
            };
          }

          col.trail.unshift(nextEntry);
          const hasCipherInTrail = col.carrier !== null || col.trail.some((c) => c.kind !== 'kanji');
          const maxKeep = hasCipherInTrail ? 34 : TRAIL_LEN;
          if (col.trail.length > maxKeep) {
            col.trail.pop();
          }
        }

        const centerX = i * stepX + stepX * 0.5;
        const limit =
          col.carrier !== null || col.trail.some((c) => c.kind !== 'kanji') ? 34 : TRAIL_LEN;

        // Draw crisp trail cells with zero character overlap
        for (let t = 0; t < col.trail.length; t++) {
          const cell = col.trail[t];
          const py = cell.row * CELL_H;
          if (py < -CELL_H || py > h + CELL_H) continue;

          const fade = Math.max(0, 1 - t / limit);
          const isHead = t === 0;

          // Disguised cryptic cells match the exact palette with subtle head prominence
          const alpha = isHead
            ? cell.kind === 'kanji'
              ? 0.72
              : 0.86
            : Math.pow(fade, 1.35) * (cell.kind === 'kanji' ? 0.44 : 0.64);

          const color = isHorror
            ? isHead
              ? `rgba(254, 202, 202, ${alpha})`
              : `rgba(220, 38, 38, ${alpha})`
            : isHead
              ? `rgba(255, 236, 179, ${alpha})`
              : `rgba(245, 196, 81, ${alpha})`;

          if (cell.kind === 'rumput') {
            drawRumputCell(ctx, cell.token, centerX, py, CELL_H, color);
          } else if (cell.kind === 'morse' || cell.kind === 'binary') {
            ctx.font = `600 9.5px "JetBrains Mono", monospace`;
            ctx.fillStyle = color;
            ctx.fillText(cell.token, centerX, py + CELL_H * 0.5);
          } else if (cell.kind === 'whisper') {
            ctx.font = `600 13px "JetBrains Mono", "Noto Serif JP", monospace`;
            ctx.fillStyle = color;
            ctx.fillText(cell.token, centerX, py + CELL_H * 0.5);
          } else {
            ctx.font = `500 15px "Noto Serif JP", monospace`;
            ctx.fillStyle = color;
            ctx.fillText(cell.token, centerX, py + CELL_H * 0.5);
          }
        }

        col.yFloat += col.speed;
        const oldestRow = col.trail.length > 0 ? col.trail[col.trail.length - 1].row : currentRow;
        if (oldestRow > maxRows && !col.carrier) {
          col.active = false;
          col.cooldown = 14 + Math.floor(Math.random() * 48);
          col.trail = [];
        }
      }
    };

    if (reducedMotion) {
      drawFrame(100);
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isHorror]);

  // Autonomous Spaceship SVG curved wandering flight
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let prevX = 78;
    let prevY = 22;

    const timer = window.setInterval(() => {
      const nextX = 10 + Math.random() * 80;
      const nextY = 12 + Math.random() * 72;
      const dx = nextX - prevX;
      const dy = nextY - prevY;
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      prevX = nextX;
      prevY = nextY;

      setShipPose({
        x: nextX,
        y: nextY,
        rotate: angleDeg,
        scale: 0.88 + Math.random() * 0.28,
      });
    }, 6400);

    return () => window.clearInterval(timer);
  }, []);

  const layer1Transform = `translate3d(${pointer.x * -14}px, ${scrollY * -0.08 + pointer.y * -10}px, 0)`;
  const layer2Transform = `translate3d(${pointer.x * 20}px, ${scrollY * -0.14 + pointer.y * 14}px, 0)`;
  const layer3Transform = `translate3d(${pointer.x * -8}px, ${scrollY * -0.04}px, 0)`;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Crisp grid-snapped Kanji Matrix Rain with camouflaged falling puzzle streams */}
      <canvas ref={canvasRef} className="absolute inset-0 opacity-75" />

      {/* Manga halftone dot matrix layer */}
      <div
        className="absolute inset-0 manga-halftone opacity-35 transition-opacity duration-500"
        style={{ transform: layer3Transform }}
      />

      {/* Primary liquid refraction glow (blonde amber gold vs blood crimson) */}
      <div
        className="absolute -top-32 -left-24 h-[520px] w-[520px] rounded-full blur-[120px] transition-colors duration-700"
        style={{
          transform: layer1Transform,
          background: isHorror
            ? 'radial-gradient(circle, rgba(185, 28, 28, 0.36) 0%, rgba(80, 10, 12, 0.08) 65%, transparent 100%)'
            : 'radial-gradient(circle, rgba(245, 196, 81, 0.18) 0%, rgba(217, 155, 38, 0.05) 65%, transparent 100%)',
        }}
      />

      {/* Secondary parallax liquid refraction orb */}
      <div
        className="absolute top-[38%] -right-28 h-[460px] w-[460px] rounded-full blur-[130px] transition-colors duration-700"
        style={{
          transform: layer2Transform,
          background: isHorror
            ? 'radial-gradient(circle, rgba(127, 29, 29, 0.4) 0%, rgba(20, 4, 6, 0.05) 70%, transparent 100%)'
            : 'radial-gradient(circle, rgba(255, 226, 138, 0.13) 0%, rgba(245, 196, 81, 0.04) 70%, transparent 100%)',
        }}
      />

      {/* Subtle diagonal manga speed-line framing */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.045]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
      >
        <line x1="0" y1="180" x2="1440" y2="80" stroke={isHorror ? '#dc2626' : '#f5c451'} strokeWidth="1" />
        <line x1="0" y1="680" x2="1440" y2="540" stroke={isHorror ? '#dc2626' : '#f5c451'} strokeWidth="1" />
        <line x1="220" y1="0" x2="160" y2="900" stroke={isHorror ? '#dc2626' : '#ffffff'} strokeWidth="0.75" />
        <line x1="1220" y1="0" x2="1280" y2="900" stroke={isHorror ? '#dc2626' : '#ffffff'} strokeWidth="0.75" />
      </svg>

      {/* Flying Retro Spaceship SVG (nodding to Nexus Space Invader) */}
      <div
        className="absolute top-0 left-0 will-change-transform"
        style={{
          transform: `translate3d(${shipPose.x}vw, ${shipPose.y}vh, 0) rotate(${shipPose.rotate}deg) scale(${shipPose.scale})`,
          transition: 'transform 6.4s cubic-bezier(0.35, 0.05, 0.25, 1)',
        }}
      >
        <svg
          width="54"
          height="64"
          viewBox="0 0 54 64"
          fill="none"
          className={`drop-shadow-[0_0_12px_rgba(245,196,81,0.35)] ${
            isHorror ? 'opacity-70 drop-shadow-[0_0_14px_rgba(220,38,38,0.65)]' : 'opacity-65'
          }`}
        >
          {/* Twin thruster exhaust trails */}
          <path
            d="M21 44 L23 62 L25 44 Z"
            fill={isHorror ? '#ef4444' : '#ffe28a'}
            opacity="0.75"
          />
          <path
            d="M29 44 L31 62 L33 44 Z"
            fill={isHorror ? '#ef4444' : '#ffe28a'}
            opacity="0.75"
          />
          {/* Wing cannons */}
          <rect x="8" y="28" width="3" height="12" rx="1" fill={isHorror ? '#b91c1c' : '#f5c451'} />
          <rect x="43" y="28" width="3" height="12" rx="1" fill={isHorror ? '#b91c1c' : '#f5c451'} />
          {/* Main Delta Fuselage */}
          <path
            d="M27 4 L35 20 L48 36 L44 43 L34 39 L32 45 L22 45 L20 39 L10 43 L6 36 L19 20 Z"
            fill={isHorror ? '#1f0709' : '#151419'}
            stroke={isHorror ? '#f87171' : '#f5c451'}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Cockpit visor */}
          <path
            d="M27 14 L31 24 L27 28 L23 24 Z"
            fill={isHorror ? '#dc2626' : '#ffe28a'}
            opacity="0.88"
          />
          {/* Nose Beacon LED */}
          <circle
            cx="27"
            cy="5"
            r={morseLedOn ? '3.4' : '1.8'}
            fill={morseLedOn ? '#ffffff' : isHorror ? '#ef4444' : '#f5c451'}
            opacity={morseLedOn ? '1' : '0.65'}
          />
        </svg>
      </div>

      {/* Horror blood vignette & scanlines */}
      {isHorror && (
        <>
          <div className="horror-scanlines absolute inset-0 opacity-85" />
          <div className="horror-vignette absolute inset-0" />
        </>
      )}
    </div>
  );
};
