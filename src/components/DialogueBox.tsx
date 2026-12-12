import { useEffect, useState } from 'react';
import { CHARACTER_PORTRAITS, MEMORY_PHOTO_MAP } from '../game/storyData';
import type { DialogueChoice, DialogueLine } from '../game/types';

interface DialogueBoxProps {
  lines: DialogueLine[];
  currentIndex: number;
  onAdvance: () => void;
  onChoose: (choice: DialogueChoice) => void;
}

export function DialogueBox({ lines, currentIndex, onAdvance, onChoose }: DialogueBoxProps) {
  const [imgError, setImgError] = useState(false);
  const [portraitError, setPortraitError] = useState(false);

  const line = lines[currentIndex];
  const portraitSrc = line ? line.portraitSrc || CHARACTER_PORTRAITS[line.appearance] : undefined;
  const photo = line?.photoId ? MEMORY_PHOTO_MAP[line.photoId] : undefined;

  useEffect(() => {
    setImgError(false);
    setPortraitError(false);
  }, [currentIndex, line?.speaker, line?.photoId]);

  if (!line) return null;

  const hasChoices = Boolean(line.choices && line.choices.length > 0);
  const isLast = currentIndex >= lines.length - 1;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 sm:px-4 pb-3 sm:pb-6 safe-bottom safe-x pointer-events-none"
      role="dialog"
      aria-label="Сюжетный диалог"
    >
      <div
        onClick={() => {
          if (!hasChoices) onAdvance();
        }}
        className={`pointer-events-auto w-full max-w-2xl rounded-2xl bg-[#191124]/96 border border-[#f2c97d]/45 shadow-[0_14px_42px_rgba(6,3,12,0.78)] p-3.5 sm:p-5 flex flex-row items-center gap-3.5 sm:gap-4 ${
          hasChoices ? '' : 'cursor-pointer'
        }`}
      >
        {/* Real Photo Portrait OR Unlocked Memory Polaroid */}
        {photo ? (
          <div className="shrink-0 w-24 sm:w-36 bg-[#fffdf8] p-1.5 sm:p-2 pb-2.5 sm:pb-3.5 rounded-md shadow-lg -rotate-2">
            <div className="w-full aspect-square overflow-hidden rounded-sm bg-[#2b1f3b] flex items-center justify-center">
              {!imgError ? (
                <img
                  src={photo.src}
                  alt={photo.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <span className="text-[10px] text-[#e7d6c6] text-center px-1">{photo.title}</span>
              )}
            </div>
            <div className="mt-1 text-[10px] sm:text-[11px] font-semibold text-[#3a2835] text-center leading-tight line-clamp-2">
              {photo.title}
            </div>
          </div>
        ) : (
          portraitSrc &&
          !portraitError && (
            <div className="shrink-0 w-16 h-16 sm:w-22 sm:h-22 rounded-full overflow-hidden border-2 border-[#f2c97d]/70 shadow-lg bg-[#251833]">
              <img
                src={portraitSrc}
                alt={line.speaker}
                referrerPolicy="no-referrer"
                onError={() => setPortraitError(true)}
                className="w-full h-full object-cover object-top"
              />
            </div>
          )
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#f2c97d]">
              {line.speaker}
            </span>
            {lines.length > 1 && (
              <span className="font-mono-num text-xs text-[#b7a5bf]">
                {currentIndex + 1}/{lines.length}
              </span>
            )}
          </div>

          <p className="text-[13.5px] sm:text-[15.5px] text-[#fbf5ec] leading-snug sm:leading-relaxed mb-3">
            {line.text}
          </p>

          {hasChoices ? (
            <div className="flex flex-col sm:flex-row flex-wrap gap-2">
              {line.choices!.map((choice, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.currentTarget.blur();
                    onChoose(choice);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#2b1d3d] hover:bg-[#3e2a57] active:bg-[#e69a5a] active:text-[#1a101f] border border-[#f2c97d]/45 text-[#fff6e9] text-xs sm:text-sm font-medium text-left transition-colors cursor-pointer"
                >
                  {choice.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] sm:text-xs text-[#c7b5ce] truncate">
                {photo ? 'Добавлено в альбом' : 'Нажми, чтобы продолжить'}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onAdvance();
                }}
                className="px-4 py-1.5 sm:py-2 rounded-lg bg-[#e69a5a] hover:bg-[#f0ac70] text-[#1a101f] text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isLast ? 'Погнали' : 'Дальше'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
