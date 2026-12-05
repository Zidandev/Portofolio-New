import React, { useEffect, useState } from 'react';
import { AlertTriangle, ChevronRight, X } from 'lucide-react';
import { HORROR_FOURTH_WALL_DIALOGUES, HORROR_TANKA_POEM } from '../data/portfolioData';
import { soundManager } from '../audio/SoundManager';
import { HorrorEyeSigilSvg } from './CustomIcons';

interface HorrorEasterEggModalProps {
  isOpen: boolean;
  echoCode?: string;
  onCloseKeepHorror: () => void;
}

type RitualPhase = 'alert' | 'dialogue' | 'poem';

export const HorrorEasterEggModal: React.FC<HorrorEasterEggModalProps> = ({
  isOpen,
  echoCode,
  onCloseKeepHorror,
}) => {
  const [phase, setPhase] = useState<RitualPhase>('alert');
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setPhase('alert');
      setDialogueIdx(0);
      setCharCount(0);
    }
  }, [isOpen]);

  const currentDialogue = HORROR_FOURTH_WALL_DIALOGUES[dialogueIdx];
  const fullText = currentDialogue?.text ?? '';
  const dialogueFinished = charCount >= fullText.length;

  useEffect(() => {
    if (!isOpen || phase !== 'dialogue') return;
    if (charCount >= fullText.length) return;
    const timer = window.setTimeout(() => {
      setCharCount((prev) => {
        const next = prev + 1;
        if (next % 4 === 1) {
          soundManager.playTextBlip(0.56);
        }
        return next;
      });
    }, 30);
    return () => window.clearTimeout(timer);
  }, [isOpen, phase, charCount, fullText]);

  if (!isOpen) return null;

  const handleNextDialogue = () => {
    if (!dialogueFinished) {
      setCharCount(fullText.length);
      return;
    }
    if (dialogueIdx + 1 < HORROR_FOURTH_WALL_DIALOGUES.length) {
      setDialogueIdx((i) => i + 1);
      setCharCount(0);
    } else {
      soundManager.playUntunedPianoSlam();
      setPhase('poem');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/94 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="horror-modal-title"
    >
      <div className="horror-scanlines pointer-events-none fixed inset-0 opacity-90" aria-hidden="true" />
      <div className="horror-vignette pointer-events-none fixed inset-0" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-3xl liquid-glass-accent manga-panel rounded-2xl p-5 sm:p-8 my-auto border-red-700/70 shadow-[0_0_80px_rgba(185,28,28,0.5)]">
        {phase === 'alert' && (
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-red-800/70 pb-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-red-500 shrink-0" />
                <div>
                  <p className="text-xs font-mono-tab text-red-400">
                    ZIDANE KENA PRANK BALIK · GERBANG TERKUTUK
                  </p>
                  <h2
                    id="horror-modal-title"
                    className="text-lg sm:text-2xl font-bold text-red-100 horror-font-drip horror-glitch-text leading-snug"
                  >
                    Woi Zidane, Kena Mental Gak?
                  </h2>
                </div>
              </div>
              <HorrorEyeSigilSvg className="w-9 h-9 text-red-500 shrink-0 horror-glitch-text" />
            </div>

            <div className="space-y-3.5 text-sm sm:text-base leading-relaxed text-red-100/95">
              <p>
                Tangan jahilmu beneran ngetik urutan terlarang{' '}
                <span className="font-mono-tab text-red-400 font-bold">
                  {echoCode || 'kode terkutuk'}
                </span>{' '}
                di bagian <span className="underline decoration-red-600/80">Mempelajari Bahasa Asing</span>.
                Sok-sokan jadi developer misterius SMKN 46, ujung-ujungnya masuk perangkap sendiri.
              </p>
              <p className="text-red-300/90">
                Selamat! Mulai detik ini semua warna emasmu pecah berdarah, rantai kekangan sudah
                mengunci layar, dan 4 lagu wibu favoritmu resmi dibajak jadi{' '}
                <span className="font-bold text-red-400">PLAYLIST SETAN</span> yang dipelankan.
                Nggak ada tombol keluar, Zaba.
              </p>
            </div>

            <div className="flex items-center justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  soundManager.playTextBlip(0.45);
                  setPhase('dialogue');
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-red-700 text-white hover:bg-red-600 cursor-pointer transition-colors whitespace-nowrap"
              >
                <span>Terima Nasib &amp; Dibully</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {phase === 'dialogue' && currentDialogue && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-red-800/70 pb-4">
              <div className="flex items-center gap-3">
                <HorrorEyeSigilSvg className="w-8 h-8 text-red-500 shrink-0 horror-glitch-text" />
                <div>
                  <h2
                    id="horror-modal-title"
                    className="text-base sm:text-xl font-bold text-red-200 horror-font-drip horror-glitch-text leading-snug"
                  >
                    {currentDialogue.speaker}
                  </h2>
                  <p className="text-xs font-jp text-red-400/90">{currentDialogue.jpSpeaker}</p>
                </div>
              </div>
              <span className="text-xs font-mono-tab text-red-400">
                {dialogueIdx + 1} / {HORROR_FOURTH_WALL_DIALOGUES.length}
              </span>
            </div>

            <div
              onClick={handleNextDialogue}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleNextDialogue();
                }
              }}
              className="min-h-[120px] text-base sm:text-lg leading-relaxed text-red-50 cursor-pointer select-none"
            >
              {fullText.slice(0, charCount)}
              {!dialogueFinished && <span className="inline-block w-2.5 h-5 ml-1 bg-red-500 align-middle" />}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <span className="text-xs text-red-400/85">
                Playlist Setan Diputar · Rantai Terkunci · Edisi Bully Zidane
              </span>
              <button
                type="button"
                onClick={handleNextDialogue}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-red-700 text-white hover:bg-red-600 cursor-pointer transition-colors whitespace-nowrap"
              >
                <span>
                  {!dialogueFinished
                    ? 'Lewati'
                    : dialogueIdx + 1 < HORROR_FOURTH_WALL_DIALOGUES.length
                      ? 'Lanjut Kena Roasting'
                      : 'Baca Tanka Terkutuk'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {phase === 'poem' && (
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-red-800/70 pb-4">
              <div>
                <p className="text-xs font-mono-tab text-red-400 mb-1">
                  KUTUKAN PERMANEN · ZIDANE SOK JAGO KENA KEKANG
                </p>
                <h2
                  id="horror-modal-title"
                  className="text-2xl sm:text-3xl font-bold font-jp text-red-100 horror-glitch-text"
                >
                  {HORROR_TANKA_POEM.title}
                </h2>
                <p className="text-xs text-red-300/85 mt-1">
                  {HORROR_TANKA_POEM.subtitle} — Biar tahu rasa, jangan iseng ngetik kode lagi, Emvepe.
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseKeepHorror}
                aria-label="Tutup puisi dan lanjutkan di dunia terkutuk"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-red-300 hover:bg-red-950/80 cursor-pointer transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {HORROR_TANKA_POEM.stanzas.map((stanza) => (
                <article
                  key={stanza.heading}
                  className="rounded-xl border border-red-800/60 bg-black/75 p-4 sm:p-5 space-y-2.5 shadow-[inset_0_0_25px_rgba(127,29,29,0.34)]"
                >
                  <h3 className="text-base font-bold font-jp text-red-400 border-b border-red-900/50 pb-1.5 horror-glitch-text">
                    {stanza.heading}
                  </h3>
                  <div className="space-y-1 font-jp text-sm sm:text-[15px] leading-relaxed text-red-100">
                    {stanza.lines.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-red-900/60">
              <span className="text-xs font-jp text-red-400/80">
                最後の一行、ジダンが読んでいる。
              </span>
              <button
                type="button"
                onClick={onCloseKeepHorror}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-red-700 text-white hover:bg-red-600 cursor-pointer transition-colors whitespace-nowrap"
              >
                <span>Masuk ke Web Terkutukmu</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
