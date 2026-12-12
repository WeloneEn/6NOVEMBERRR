import type { HudSnapshot } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
  onTouchInput: (control: 'left' | 'right' | 'jump' | 'dash' | 'interact', active: boolean) => void;
}

function HeartSocketIcon({ full }: { full: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" aria-hidden="true">
      <path
        d="M12 20.6C12 20.6 3.5 15.1 3.5 8.8C3.5 5.9 5.8 3.8 8.4 3.8C10.1 3.8 11.4 4.7 12 5.9C12.6 4.7 13.9 3.8 15.6 3.8C18.2 3.8 20.5 5.9 20.5 8.8C20.5 15.1 12 20.6 12 20.6Z"
        fill={full ? '#f26b8a' : '#23172d'}
        stroke="#130b1c"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {full ? (
        <path
          d="M7.4 7.5C7.9 6.5 8.8 6 9.8 6.1"
          fill="none"
          stroke="#ffd4df"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M9.5 8.5L12 12L10.8 15.2"
          fill="none"
          stroke="#6b5678"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function GameHud({
  hud,
  muted,
  onToggleMute,
  onPause,
  onRestart,
  onTouchInput,
}: GameHudProps) {
  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3.5 sm:p-5">
      {/* Top Perimeter Clusters Only (>= 85% playfield completely unobstructed) */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left: Vitality Sockets + Chapter Label + Live Ability State */}
        <div
          className="flex flex-col gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#181022]/86 border border-[#f2c97d]/28 shadow-[0_6px_18px_rgba(8,5,14,0.45)]"
          aria-label="Состояние героя"
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1" aria-label={`Сердца: ${hud.hp} из ${hud.maxHp}`}>
              {Array.from({ length: hud.maxHp }, (_, idx) => (
                <HeartSocketIcon key={idx} full={idx < hud.hp} />
              ))}
            </div>
            <div className="h-5 w-px bg-[#f2c97d]/25" aria-hidden="true" />
            <div className="leading-tight">
              <div className="text-[11px] font-semibold tracking-wider text-[#f2c97d] uppercase">
                {hud.chapterRoman}
              </div>
              <div className="text-sm font-semibold text-[#fbf5ec] whitespace-nowrap">
                {hud.chapterTitle}
              </div>
            </div>
          </div>

          {(hud.doubleJumpUnlocked || hud.dashUnlocked) && (
            <div className="flex items-center gap-3 text-[11px] text-[#e7d9e8]">
              {hud.doubleJumpUnlocked && <span>Двойной прыжок · Пробел ×2</span>}
              {hud.dashUnlocked && (
                <span className={hud.dashReady ? 'text-[#ff9ebb] font-semibold' : 'text-[#8e7f99]'}>
                  Рывок сердца [Shift] · {hud.dashReady ? 'Готов' : 'Заряд'}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Top-Right: Tabular Sparks & Polaroids Counters + Compact Utility Buttons */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-4 px-3.5 py-2.5 rounded-xl bg-[#181022]/86 border border-[#f2c97d]/28 shadow-[0_6px_18px_rgba(8,5,14,0.45)]">
            {/* Golden Sparks Counter */}
            <div className="flex items-center gap-1.5" aria-label={`Искры: ${hud.sparks} из ${hud.totalSparks}`}>
              <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                <path
                  d="M12 2.5L14.8 9.2L21.5 12L14.8 14.8L12 21.5L9.2 14.8L2.5 12L9.2 9.2Z"
                  fill="#ffd166"
                  stroke="#181022"
                  strokeWidth="1.6"
                />
              </svg>
              <span className="font-mono-num text-base font-semibold text-[#fff4d6] hud-text-stroke">
                {hud.sparks}/{hud.totalSparks}
              </span>
            </div>

            {/* Polaroids Counter */}
            <div className="flex items-center gap-1.5" aria-label={`Фотографии: ${hud.polaroidsCollected} из ${hud.polaroidsTotal}`}>
              <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                <rect
                  x="4"
                  y="3"
                  width="16"
                  height="18"
                  rx="2"
                  fill="#fffaf0"
                  stroke="#181022"
                  strokeWidth="1.8"
                />
                <rect x="6.5" y="5.5" width="11" height="9.5" fill="#5e3a73" />
                <circle cx="12" cy="10.2" r="2.2" fill="#ff9ebb" />
              </svg>
              <span className="font-mono-num text-base font-semibold text-[#fce2ec] hud-text-stroke">
                {hud.polaroidsCollected}/{hud.polaroidsTotal}
              </span>
            </div>
          </div>

          {/* Utility Icon Buttons: Mute [M], Restart [R], Pause [P] */}
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              tabIndex={-1}
              aria-label={muted ? 'Включить звук (M)' : 'Выключить звук (M)'}
              title={muted ? 'Включить звук (M)' : 'Выключить звук (M)'}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#181022]/90 hover:bg-[#2a1d3b] border border-[#f2c97d]/28 text-[#fbf5ec] cursor-pointer transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                {muted ? (
                  <path d="M22 9l-6 6M16 9l6 6" />
                ) : (
                  <path d="M15.5 8.5a5 5 0 010 7M19 5a9 9 0 010 14" />
                )}
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label="Начать главу заново (R)"
              title="Начать главу заново (R)"
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#181022]/90 hover:bg-[#2a1d3b] border border-[#f2c97d]/28 text-[#fbf5ec] cursor-pointer transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label="Пауза (P)"
              title="Пауза (P)"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#181022]/90 hover:bg-[#2a1d3b] border border-[#f2c97d]/28 text-[#fbf5ec] cursor-pointer transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Touch Controls on Mobile / Narrow Screens */}
      <div className="flex md:hidden items-end justify-between pb-2 pointer-events-auto">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Идти влево"
            onPointerDown={() => onTouchInput('left', true)}
            onPointerUp={() => onTouchInput('left', false)}
            onPointerLeave={() => onTouchInput('left', false)}
            onPointerCancel={() => onTouchInput('left', false)}
            className="w-14 h-14 rounded-full bg-[#1a1226]/85 border border-[#f2c97d]/35 text-[#fff6e9] text-xl font-bold active:bg-[#e69a5a] active:text-[#1a101f]"
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Идти вправо"
            onPointerDown={() => onTouchInput('right', true)}
            onPointerUp={() => onTouchInput('right', false)}
            onPointerLeave={() => onTouchInput('right', false)}
            onPointerCancel={() => onTouchInput('right', false)}
            className="w-14 h-14 rounded-full bg-[#1a1226]/85 border border-[#f2c97d]/35 text-[#fff6e9] text-xl font-bold active:bg-[#e69a5a] active:text-[#1a101f]"
          >
            →
          </button>
        </div>

        <div className="flex items-center gap-3">
          {hud.nearbyNpcName && (
            <button
              type="button"
              aria-label={`Поговорить: ${hud.nearbyNpcName}`}
              onPointerDown={() => onTouchInput('interact', true)}
              onPointerUp={() => onTouchInput('interact', false)}
              className="px-3.5 h-12 rounded-full bg-[#ffd166] text-[#1a101f] text-xs font-bold"
            >
              Поговорить
            </button>
          )}
          {hud.dashUnlocked && (
            <button
              type="button"
              aria-label="Рывок сердца"
              onPointerDown={() => onTouchInput('dash', true)}
              onPointerUp={() => onTouchInput('dash', false)}
              className="w-14 h-14 rounded-full bg-[#5c2648]/90 border border-[#ff9ebb]/50 text-[#fff0f6] text-xs font-bold active:bg-[#ff8fab] active:text-[#1a101f]"
            >
              Рывок
            </button>
          )}
          <button
            type="button"
            aria-label="Прыжок"
            onPointerDown={() => onTouchInput('jump', true)}
            onPointerUp={() => onTouchInput('jump', false)}
            onPointerLeave={() => onTouchInput('jump', false)}
            onPointerCancel={() => onTouchInput('jump', false)}
            className="w-16 h-16 rounded-full bg-[#e69a5a]/92 border border-[#fff2d6]/50 text-[#1a101f] text-xs font-bold active:scale-95"
          >
            Прыжок
          </button>
        </div>
      </div>
    </div>
  );
}
