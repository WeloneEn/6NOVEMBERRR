import { useState } from 'react';
import { CHAPTERS } from '../game/levels';
import { MEMORY_PHOTOS } from '../game/storyData';
import type { SaveProgress } from '../game/types';

interface TitleOverlayProps {
  progress: SaveProgress;
  onStartChapter: (chapterIndex: number) => void;
  onOpenAlbum: () => void;
}

export function TitleOverlay({ progress, onStartChapter, onOpenAlbum }: TitleOverlayProps) {
  const [showChapters, setShowChapters] = useState(false);

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-6 sm:p-10 md:p-14 pointer-events-none">
      {/* Main Left Negative-Space Composition */}
      <div className="my-auto max-w-xl pointer-events-auto">
        {/* Bespoke inline SVG Anniversary Crest + Title Emblem */}
        <div className="mb-4">
          <svg
            viewBox="0 0 420 132"
            className="w-full max-w-[400px] h-auto overflow-visible"
            role="img"
            aria-label="Шесть ноябрей — 6 лет вместе"
          >
            {/* Ornamental intertwined rings + VI anniversary crest */}
            <g transform="translate(2, 6)">
              <circle cx="22" cy="18" r="11" fill="none" stroke="#f2c97d" strokeWidth="1.8" />
              <circle cx="35" cy="18" r="11" fill="none" stroke="#f6a9bf" strokeWidth="1.8" />
              <path
                d="M28.5 7 L31.2 10.2 L28.5 13.4 L25.8 10.2 Z"
                fill="#fff1cc"
              />
              <line x1="56" y1="18" x2="176" y2="18" stroke="rgba(242, 201, 125, 0.45)" strokeWidth="1" />
              <text
                x="188"
                y="22"
                fill="#f2c97d"
                fontFamily="Manrope, sans-serif"
                fontSize="12"
                fontWeight="600"
                letterSpacing="1.6"
              >
                6 НОЯБРЯ · VI ЛЕТ
              </text>
            </g>

            {/* Primary Display Title */}
            <text
              x="0"
              y="88"
              fill="#fff8ee"
              stroke="#1a1124"
              strokeWidth="4"
              paintOrder="stroke fill"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontSize="64"
              fontWeight="700"
              letterSpacing="-0.5"
            >
              Шесть ноябрей
            </text>

            {/* Delicate gold underline flourish */}
            <path
              d="M2 106 Q110 100 220 106 T382 104"
              fill="none"
              stroke="#f2c97d"
              strokeWidth="1.6"
              strokeOpacity="0.7"
            />
          </svg>
        </div>

        {/* Heartfelt Anniversary Dedication — clean unboxed editorial typography */}
        <p className="font-display italic text-xl sm:text-2xl text-[#fce6c3] leading-snug mb-2">
          Посвящается нашей 6-й годовщине вместе
        </p>
        <p className="text-sm sm:text-[15px] text-[#e8dce8] leading-relaxed mb-7 max-w-md">
          6 ноября · 6 лет рука об руку · Свадьба 2024. Пройди четыре тёплые главы наших воспоминаний вместе с нашими пушистыми и близкими.
        </p>

        {/* Primary Menu Actions (<= 3 concise actions) */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onStartChapter(0);
            }}
            className="px-6 py-3 rounded-lg bg-[#e69a5a] hover:bg-[#f0ac70] active:scale-[0.98] text-[#1a101f] font-semibold text-base tracking-tight shadow-[0_6px_22px_rgba(230,154,90,0.34)] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd166]"
          >
            Начать историю
          </button>

          <button
            type="button"
            aria-expanded={showChapters}
            onClick={() => setShowChapters((prev) => !prev)}
            className="px-5 py-3 rounded-lg bg-[#231930]/90 hover:bg-[#2f2240] text-[#fbf5ec] border border-[#f2c97d]/30 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd166]"
          >
            Выбор главы
          </button>

          <button
            type="button"
            onClick={onOpenAlbum}
            className="px-5 py-3 rounded-lg bg-[#231930]/90 hover:bg-[#2f2240] text-[#f9d5e1] border border-[#f6a9bf]/30 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6a9bf]"
          >
            Альбом ({progress.unlockedPhotoIds.length}/{MEMORY_PHOTOS.length})
          </button>
        </div>

        {/* Inline Chapter Selector Drawer */}
        {showChapters && (
          <div
            className="mt-4 p-3.5 rounded-xl bg-[#191124]/95 border border-[#f2c97d]/25 shadow-xl max-w-md"
            role="region"
            aria-label="Выбор главы"
          >
            <div className="grid grid-cols-1 gap-1.5">
              {CHAPTERS.map((ch) => {
                const locked = ch.index > progress.highestUnlockedChapter;
                return (
                  <button
                    key={ch.index}
                    type="button"
                    disabled={locked}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onStartChapter(ch.index);
                    }}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-left transition-colors ${
                      locked
                        ? 'opacity-45 cursor-not-allowed bg-[#140e1d] text-[#a79bb0]'
                        : 'hover:bg-[#2b1f3b] text-[#fbf5ec] cursor-pointer'
                    }`}
                  >
                    <span className="text-sm font-medium truncate">
                      {ch.roman}. {ch.title}
                    </span>
                    <span className="text-xs text-[#d6be9c] shrink-0 ml-3">
                      {locked ? 'Закрыто' : ch.dateBadge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Flat borderless bottom control hint in safe margin */}
      <div className="pointer-events-none text-xs sm:text-sm text-[#e7d8c9]/80 hud-text-stroke">
        A / D или ← / → Движение · Пробел Прыжок · Shift Рывок · E Поговорить · Esc Пауза
      </div>
    </div>
  );
}
