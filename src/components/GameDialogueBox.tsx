import React, { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { DialogueNode } from '../data/portfolioData';
import { soundManager } from '../audio/SoundManager';
import { MangaCornerCrestSvg, RetroGamepadSvg } from './CustomIcons';

interface GameDialogueBoxProps {
  dialogueMap: Record<string, DialogueNode>;
  initialId?: string;
  isHorror?: boolean;
  onActionTriggered?: (choiceId: string) => void;
}

export const GameDialogueBox: React.FC<GameDialogueBoxProps> = ({
  dialogueMap,
  initialId = 'start',
  isHorror = false,
  onActionTriggered,
}) => {
  const [nodeId, setNodeId] = useState(initialId);
  const [displayedCount, setDisplayedCount] = useState(0);

  const node = dialogueMap[nodeId] ?? Object.values(dialogueMap)[0];
  const fullText = node?.text ?? '';
  const isFinished = displayedCount >= fullText.length;

  useEffect(() => {
    setDisplayedCount(0);
  }, [nodeId, fullText]);

  useEffect(() => {
    if (displayedCount >= fullText.length) return;
    const speed = isHorror ? 32 : 18;
    const timer = window.setTimeout(() => {
      setDisplayedCount((prev) => {
        const next = prev + 1;
        if (next % 4 === 1) {
          soundManager.playTextBlip(isHorror ? 0.72 : 0.95 + (next % 3) * 0.08);
        }
        return next;
      });
    }, speed);
    return () => window.clearTimeout(timer);
  }, [displayedCount, fullText, isHorror]);

  const handleChoice = (nextId: string) => {
    if (nextId === 'music') {
      soundManager.start();
    }
    onActionTriggered?.(nextId);
    setNodeId(nextId);
  };

  const handleAdvance = () => {
    if (!isFinished) {
      setDisplayedCount(fullText.length);
      return;
    }
    if (node.nextId) {
      setNodeId(node.nextId);
    }
  };

  if (!node) return null;

  return (
    <div
      className={`liquid-glass-accent manga-panel vn-dialogue-frame rounded-2xl p-5 sm:p-6 transition-all duration-300 ${
        isHorror ? 'horror-glitch-text' : ''
      }`}
    >
      {/* Top Speaker Header Bar */}
      <div className="flex items-center justify-between gap-4 pb-3 mb-4 border-b border-white/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <RetroGamepadSvg
            className={`w-5 h-5 shrink-0 ${isHorror ? 'text-red-400' : 'text-[#F5C451]'}`}
          />
          <span className="font-display font-bold text-base text-[#F6F3EA] truncate">
            {node.speaker}
          </span>
          <span className="text-xs font-jp text-[#B8B1A2] truncate" aria-hidden="true">
            · {node.jpSpeaker}
          </span>
        </div>

        <MangaCornerCrestSvg
          className={`w-5 h-5 shrink-0 rotate-90 ${isHorror ? 'text-red-500/60' : 'text-[#F5C451]/60'}`}
        />
      </div>

      {/* Typewriter Message Content */}
      <div
        onClick={handleAdvance}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleAdvance();
          }
        }}
        className="min-h-[76px] text-sm sm:text-[15px] leading-relaxed text-[#F6F3EA] cursor-pointer select-none focus-visible:outline-none"
      >
        {fullText.slice(0, displayedCount)}
        {!isFinished && (
          <span
            className={`inline-block w-2 h-4 ml-1 align-middle ${
              isHorror ? 'bg-red-500' : 'bg-[#F5C451]'
            }`}
          />
        )}
      </div>

      {/* Choices or Continue Prompt */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {node.choices && node.choices.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {node.choices.map((choice) => (
              <button
                key={choice.nextId}
                type="button"
                onClick={() => handleChoice(choice.nextId)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium cursor-pointer transition-colors duration-200 text-left sm:whitespace-nowrap max-w-full focus-visible:outline-none focus-visible:ring-2 ${
                  isHorror
                    ? 'bg-red-950/80 border border-red-700/50 text-red-100 hover:bg-red-900/80 focus-visible:ring-red-400'
                    : 'bg-white/5 border border-[#F5C451]/30 text-[#FFE28A] hover:bg-[#F5C451]/15 focus-visible:ring-[#F5C451]'
                }`}
              >
                {choice.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-xs text-[#B8B1A2]">
            {isFinished ? 'Klik kotak dialog untuk kembali' : 'Klik untuk percepat teks'}
          </div>
        )}

        <button
          type="button"
          onClick={handleAdvance}
          className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 ${
            isHorror
              ? 'bg-red-700 text-white hover:bg-red-600 focus-visible:ring-red-400'
              : 'bg-[#F5C451] text-[#09090B] hover:bg-[#FFE28A] focus-visible:ring-[#F5C451]'
          }`}
        >
          <span>{isFinished ? (node.nextId ? 'Kembali' : 'Selesai') : 'Lewati'}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
