import { useState } from 'react';
import { MEMORY_PHOTO_MAP } from '../game/storyData';
import type { DialogueLine } from '../game/types';

interface DialogueBoxProps {
  lines: DialogueLine[];
  currentIndex: number;
  onAdvance: () => void;
}

export function DialogueBox({ lines, currentIndex, onAdvance }: DialogueBoxProps) {
  const [imgError, setImgError] = useState(false);
  const line = lines[currentIndex];
  if (!line) return null;

  const photo = line.photoId ? MEMORY_PHOTO_MAP[line.photoId] : undefined;
  const isLast = currentIndex >= lines.length - 1;

  return (
    <div
      className="fixed inset-x-0 bottom-4 sm:bottom-7 z-30 flex justify-center px-4 pointer-events-none"
      role="dialog"
      aria-label="Сюжетный диалог"
    >
      <div className="pointer-events-auto w-full max-w-2xl rounded-2xl bg-[#191124]/95 border border-[#f2c97d]/40 shadow-[0_14px_42px_rgba(6,3,12,0.72)] p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4">
        {/* Real Attached Polaroid Photo when story reveals a memory */}
        {photo && (
          <div className="shrink-0 w-36 sm:w-40 bg-[#fffdf8] p-2 pb-4 rounded-md shadow-lg -rotate-2">
            <div className="w-full aspect-square overflow-hidden rounded-sm bg-[#2b1f3b] flex items-center justify-center">
              {!imgError ? (
                <img
                  src={photo.src}
                  alt={photo.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs text-[#e7d6c6] text-center px-2">{photo.title}</span>
              )}
            </div>
            <div className="mt-1.5 text-[11px] font-semibold text-[#3a2835] text-center leading-tight">
              {photo.title}
            </div>
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#f2c97d]">
              {line.speaker}
            </span>
            {lines.length > 1 && (
              <span className="font-mono-num text-xs text-[#b7a5bf]">
                {currentIndex + 1}/{lines.length}
              </span>
            )}
          </div>

          <p className="text-[15px] sm:text-base text-[#fbf5ec] leading-relaxed mb-4">
            {line.text}
          </p>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[#c7b5ce]">
              {photo ? 'Кадр добавлен в Альбом воспоминаний' : 'Нажми Enter или Пробел'}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onAdvance();
              }}
              className="px-4 py-2 rounded-lg bg-[#e69a5a] hover:bg-[#f0ac70] text-[#1a101f] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isLast ? 'Продолжить' : 'Далее'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
