import { useState } from 'react';
import { CHAPTERS } from '../game/levels';
import { ANNIVERSARY_LETTER, assetUrl, MEMORY_PHOTOS } from '../game/storyData';
import type { GamePhase, HudSnapshot, MemoryPhoto, OutcomeKind, SaveProgress } from '../game/types';

interface StatusModalsProps {
  phase: GamePhase;
  outcome: OutcomeKind;
  snapshot: HudSnapshot;
  albumOpen: boolean;
  progress: SaveProgress;
  onResume: () => void;
  onRestart: () => void;
  onNextChapter: () => void;
  onReturnTitle: () => void;
  onOpenAlbum: () => void;
  onCloseAlbum: () => void;
  onUnlockAllAlbum: () => void;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function PolaroidCard({
  photo,
  unlocked,
  onSelect,
}: {
  photo: MemoryPhoto;
  unlocked: boolean;
  onSelect: (p: MemoryPhoto) => void;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <button
      type="button"
      disabled={!unlocked}
      onClick={() => unlocked && onSelect(photo)}
      className={`text-left rounded-lg p-2.5 pb-3.5 transition-transform ${
        unlocked
          ? 'bg-[#fffdf9] text-[#281c2b] shadow-md hover:-translate-y-1 cursor-pointer'
          : 'bg-[#221830] text-[#9b8ba6] border border-[#f2c97d]/15 cursor-not-allowed'
      }`}
    >
      <div className="w-full aspect-square rounded-sm overflow-hidden bg-[#171022] flex items-center justify-center mb-2">
        {unlocked && !failed ? (
          <img
            src={photo.src}
            alt={photo.title}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="px-3 text-center">
            <div className="font-display text-lg text-[#f2c97d]/70 mb-1">
              {CHAPTERS[photo.chapterIndex]?.roman ?? 'Глава'}
            </div>
            <div className="text-[11px] text-[#9b8ba6]">
              {unlocked ? photo.title : 'Откроется в ходе истории'}
            </div>
          </div>
        )}
      </div>
      <div className="text-xs font-semibold leading-snug truncate">
        {unlocked ? photo.title : 'Скрытый кадр'}
      </div>
      <div className={`text-[11px] mt-0.5 truncate ${unlocked ? 'text-[#6e5a6f]' : 'text-[#7c6e89]'}`}>
        {unlocked ? photo.dateLabel : CHAPTERS[photo.chapterIndex]?.title}
      </div>
    </button>
  );
}

export function StatusModals({
  phase,
  outcome,
  snapshot,
  albumOpen,
  progress,
  onResume,
  onRestart,
  onNextChapter,
  onReturnTitle,
  onOpenAlbum,
  onCloseAlbum,
  onUnlockAllAlbum,
}: StatusModalsProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<MemoryPhoto | null>(null);

  // Memory Album Modal (accessible from Title, Chapter Clear, or Finale)
  if (albumOpen) {
    const allUnlocked = progress.unlockedPhotoIds.length >= MEMORY_PHOTOS.length;
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-[#0d0814]/88 p-4 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label="Альбом воспоминаний"
      >
        <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-[#181023] border border-[#f2c97d]/35 shadow-2xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#f2c97d]/20">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#fff8ee]">
                Альбом воспоминаний
              </h2>
              <p className="text-xs sm:text-sm text-[#d9c7bc]">
                6 ноября · 6 лет вместе · Свадьба 17 августа 2024 · Открыто: {progress.unlockedPhotoIds.length} из {MEMORY_PHOTOS.length}
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              {!allUnlocked && (
                <button
                  type="button"
                  onClick={onUnlockAllAlbum}
                  className="px-3.5 py-2 rounded-lg bg-[#2a1e3c] hover:bg-[#38294f] text-[#f2c97d] border border-[#f2c97d]/30 text-xs font-medium cursor-pointer whitespace-nowrap"
                >
                  Показать все фото
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedPhoto(null);
                  onCloseAlbum();
                }}
                className="px-4 py-2 rounded-lg bg-[#e69a5a] hover:bg-[#f0ac70] text-[#1a101f] text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                Закрыть
              </button>
            </div>
          </div>

          <div className="p-5 sm:p-6 overflow-y-auto">
            {selectedPhoto ? (
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="w-full max-w-sm bg-[#fffdf9] p-3 pb-5 rounded-lg shadow-xl shrink-0">
                  <img
                    src={selectedPhoto.src}
                    alt={selectedPhoto.title}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[52vh] object-contain rounded-sm bg-[#160f20]"
                  />
                  <div className="mt-2.5 text-center font-display text-xl font-bold text-[#281c2b]">
                    {selectedPhoto.title}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#f2c97d] mb-2">
                    {selectedPhoto.dateLabel} · {selectedPhoto.speaker}
                  </div>
                  <p className="text-base text-[#fbf5ec] leading-relaxed mb-6">
                    {selectedPhoto.caption}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedPhoto(null)}
                    className="px-4 py-2 rounded-lg bg-[#2a1e3c] hover:bg-[#38294f] text-[#fbf5ec] border border-[#f2c97d]/30 text-sm font-medium cursor-pointer"
                  >
                    Назад ко всем кадрам
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {MEMORY_PHOTOS.map((photo) => (
                  <PolaroidCard
                    key={photo.id}
                    photo={photo}
                    unlocked={progress.unlockedPhotoIds.includes(photo.id)}
                    onSelect={setSelectedPhoto}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Pause Modal
  if (phase === 'paused') {
    return (
      <div
        className="fixed inset-0 z-30 flex items-center justify-center bg-[#0d0814]/80 p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Пауза"
      >
        <div className="w-full max-w-sm rounded-2xl bg-[#191124] border border-[#f2c97d]/35 shadow-2xl p-6 text-center">
          <h2 className="font-display text-3xl font-bold text-[#fff8ee] mb-1">Пауза</h2>
          <p className="text-sm text-[#d4c1ce] mb-6">
            {snapshot.chapterRoman} · {snapshot.chapterTitle}
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onResume();
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-[#e69a5a] hover:bg-[#f0ac70] text-[#1a101f] font-semibold text-sm cursor-pointer"
            >
              Продолжить
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-[#261b36] hover:bg-[#332548] text-[#fbf5ec] border border-[#f2c97d]/25 font-medium text-sm cursor-pointer"
            >
              Начать главу заново
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="w-full py-2.5 px-4 rounded-lg bg-transparent hover:bg-[#261b36] text-[#d9c7d4] font-medium text-sm cursor-pointer"
            >
              В главное меню
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase !== 'gameover') return null;

  // Defeat Modal
  if (outcome === 'defeat') {
    return (
      <div
        className="fixed inset-0 z-30 flex items-center justify-center bg-[#0d0814]/85 p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Попробовать снова"
      >
        <div className="w-full max-w-md rounded-2xl bg-[#191124] border border-[#f6a9bf]/40 shadow-2xl p-6 text-center">
          <h2 className="font-display text-3xl font-bold text-[#fff8ee] mb-1">
            Ой, зацепилась!
          </h2>
          <p className="text-sm text-[#decad6] mb-5">
            Соня и Алиса уже хихикают — ничего страшного, давай ещё разок!
          </p>

          <div className="grid grid-cols-3 gap-2.5 mb-6">
            <div className="p-3 rounded-xl bg-[#221731] border border-[#f2c97d]/20">
              <div className="text-[11px] uppercase tracking-wider text-[#b7a5bf]">Глава</div>
              <div className="font-mono-num text-lg font-semibold text-[#fff5e4]">
                {snapshot.chapterIndex + 1}/4
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#221731] border border-[#f2c97d]/20">
              <div className="text-[11px] uppercase tracking-wider text-[#b7a5bf]">Искры</div>
              <div className="font-mono-num text-lg font-semibold text-[#ffd166]">
                {snapshot.sparks}/{snapshot.totalSparks}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#221731] border border-[#f2c97d]/20">
              <div className="text-[11px] uppercase tracking-wider text-[#b7a5bf]">Время</div>
              <div className="font-mono-num text-lg font-semibold text-[#fff5e4]">
                {formatTime(snapshot.elapsedSeconds)}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              className="px-5 py-2.5 rounded-lg bg-[#e69a5a] hover:bg-[#f0ac70] text-[#1a101f] font-semibold text-sm cursor-pointer whitespace-nowrap"
            >
              Попробовать снова
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="px-4 py-2.5 rounded-lg bg-[#261b36] hover:bg-[#332548] text-[#fbf5ec] border border-[#f2c97d]/25 font-medium text-sm cursor-pointer whitespace-nowrap"
            >
              В меню
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Chapter Clear Modal (Chapters 1-3)
  if (outcome === 'chapter_clear') {
    return (
      <div
        className="fixed inset-0 z-30 flex items-center justify-center bg-[#0d0814]/84 p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Глава пройдена"
      >
        <div className="w-full max-w-md rounded-2xl bg-[#191124] border border-[#f2c97d]/45 shadow-2xl p-6 text-center">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#f2c97d] mb-1">
            {snapshot.chapterRoman} пройдена
          </div>
          <h2 className="font-display text-3xl font-bold text-[#fff8ee] mb-5">
            {snapshot.chapterTitle}
          </h2>

          <div className="grid grid-cols-3 gap-2.5 mb-6">
            <div className="p-3 rounded-xl bg-[#221731] border border-[#f2c97d]/20">
              <div className="text-[11px] uppercase tracking-wider text-[#b7a5bf]">Время</div>
              <div className="font-mono-num text-lg font-semibold text-[#fff5e4]">
                {formatTime(snapshot.elapsedSeconds)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#221731] border border-[#f2c97d]/20">
              <div className="text-[11px] uppercase tracking-wider text-[#b7a5bf]">Искры</div>
              <div className="font-mono-num text-lg font-semibold text-[#ffd166]">
                {snapshot.sparks}/{snapshot.totalSparks}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#221731] border border-[#f2c97d]/20">
              <div className="text-[11px] uppercase tracking-wider text-[#b7a5bf]">Фото</div>
              <div className="font-mono-num text-lg font-semibold text-[#ff9ebb]">
                {snapshot.polaroidsCollected}/{snapshot.polaroidsTotal}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onNextChapter();
              }}
              className="px-5 py-2.5 rounded-lg bg-[#e69a5a] hover:bg-[#f0ac70] text-[#1a101f] font-semibold text-sm cursor-pointer whitespace-nowrap"
            >
              Следующая глава
            </button>
            <button
              type="button"
              onClick={onOpenAlbum}
              className="px-4 py-2.5 rounded-lg bg-[#261b36] hover:bg-[#332548] text-[#f9d5e1] border border-[#f6a9bf]/30 font-medium text-sm cursor-pointer whitespace-nowrap"
            >
              Альбом
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Grand 6th Anniversary Finale Modal (after Chapter 4)
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#0d0814]/88 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="С 6-й годовщиной"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#1a1126] border border-[#f2c97d]/50 shadow-2xl p-6 sm:p-8 my-auto">
        <div className="text-center mb-5">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f2c97d] mb-1">
            {ANNIVERSARY_LETTER.subheading}
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#fff8ee]">
            {ANNIVERSARY_LETTER.heading}
          </h2>
        </div>

        {/* Featured real couple Polaroid pair */}
        <div className="flex items-center justify-center gap-4 mb-5">
          <div className="w-28 sm:w-36 bg-[#fffdf9] p-1.5 pb-3 rounded shadow-lg -rotate-3">
            <img
              src={assetUrl('image_83675f11.png')}
              alt="Наши кольца в день свадьбы"
              referrerPolicy="no-referrer"
              className="w-full aspect-square object-cover rounded-sm"
            />
          </div>
          <div className="w-28 sm:w-36 bg-[#fffdf9] p-1.5 pb-3 rounded shadow-lg rotate-2">
            <img
              src={assetUrl('image_ebf84444.png')}
              alt="Наш первый свадебный танец"
              referrerPolicy="no-referrer"
              className="w-full aspect-square object-cover rounded-sm"
            />
          </div>
        </div>

        <div className="space-y-3 text-sm sm:text-[15px] text-[#f3e8ee] leading-relaxed mb-5">
          {ANNIVERSARY_LETTER.paragraphs.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
        </div>

        <p className="font-display italic text-xl text-[#fce6c3] text-right mb-6">
          — {ANNIVERSARY_LETTER.signature}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenAlbum}
            className="px-5 py-2.5 rounded-lg bg-[#e69a5a] hover:bg-[#f0ac70] text-[#1a101f] font-semibold text-sm cursor-pointer whitespace-nowrap"
          >
            Открыть весь альбом ({MEMORY_PHOTOS.length} фото)
          </button>
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onNextChapter();
            }}
            className="px-4 py-2.5 rounded-lg bg-[#261b36] hover:bg-[#332548] text-[#fbf5ec] border border-[#f2c97d]/30 font-medium text-sm cursor-pointer whitespace-nowrap"
          >
            Пройти заново
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="px-4 py-2.5 rounded-lg bg-transparent hover:bg-[#261b36] text-[#d9c7d4] font-medium text-sm cursor-pointer whitespace-nowrap"
          >
            В главное меню
          </button>
        </div>
      </div>
    </div>
  );
}
