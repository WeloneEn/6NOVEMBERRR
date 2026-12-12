import { useEffect, useRef, useState } from 'react';
import type { HudSnapshot } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  dialogueActive?: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
  onTouchInput: (control: 'left' | 'right' | 'jump' | 'dash' | 'interact', active: boolean) => void;
}

function HeartSocketIcon({ full }: { full: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-6 sm:h-6" aria-hidden="true">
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
  dialogueActive = false,
  onToggleMute,
  onPause,
  onRestart,
  onTouchInput,
}: GameHudProps) {
  // Automatically enable touch controls on iPhone/iPad (both portrait AND landscape!)
  const [showTouchPad, setShowTouchPad] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const hasTouch = (navigator.maxTouchPoints ?? 0) > 0;
    return coarse || hasTouch || window.innerWidth < 768;
  });

  const [activeDir, setActiveDir] = useState<'none' | 'left' | 'right'>('none');
  const dpadRef = useRef<HTMLDivElement | null>(null);
  const dpadPointerIdRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia?.('(pointer: coarse)');
    if (!mq) return;
    const handler = () => {
      if (mq.matches) setShowTouchPad(true);
    };
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  const updateDpadFromClientX = (clientX: number) => {
    const el = dpadRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = clientX - rect.left;
    const nextDir: 'left' | 'right' = relX < rect.width / 2 ? 'left' : 'right';
    setActiveDir(nextDir);
    onTouchInput('left', nextDir === 'left');
    onTouchInput('right', nextDir === 'right');
  };

  const releaseDpad = () => {
    dpadPointerIdRef.current = null;
    setActiveDir('none');
    onTouchInput('left', false);
    onTouchInput('right', false);
  };

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between safe-top safe-bottom safe-x">
      {/* Top Perimeter Clusters Only */}
      <div className="flex items-start justify-between gap-1.5 sm:gap-4 w-full min-w-0">
        {/* Top-Left: Vitality Hearts + Chapter & Mission */}
        <div
          className="flex flex-col gap-0.5 sm:gap-1 px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-[#181022]/88 border border-[#f2c97d]/28 shadow-[0_6px_18px_rgba(8,5,14,0.45)] flex-1 min-w-0 sm:flex-none"
          aria-label="Состояние героя"
        >
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <div className="flex items-center gap-0.5 shrink-0" aria-label={`Сердца: ${hud.hp} из ${hud.maxHp}`}>
              {Array.from({ length: hud.maxHp }, (_, idx) => (
                <HeartSocketIcon key={idx} full={idx < hud.hp} />
              ))}
            </div>
            <div className="hidden sm:block h-5 w-px bg-[#f2c97d]/25 shrink-0" aria-hidden="true" />
            <div className="leading-tight min-w-0">
              <div className="text-[10px] sm:text-[11px] font-semibold tracking-wider text-[#f2c97d] uppercase truncate">
                {hud.chapterRoman} · {hud.chapterTitle}
              </div>
              <div className="hidden sm:block text-xs text-[#e5d9e8] truncate max-w-[300px]">
                {hud.missionText}
              </div>
            </div>
          </div>

          {!showTouchPad && (
            <div className="hidden sm:flex items-center gap-3 text-[11px] text-[#e7d9e8]">
              <span>Отскок от стен</span>
              {hud.doubleJumpUnlocked && <span>· Двойной прыжок</span>}
              {hud.dashUnlocked && (
                <span className={hud.dashReady ? 'text-[#ff9ebb] font-semibold' : 'text-[#8e7f99]'}>
                  · Рывок [Shift] {hud.dashReady ? '●' : '○'}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Center Alert: Act IV Playful Alisa Chime Tracker */}
        {hud.bossProgress && hud.bossProgress.active && (
          <div className="hidden sm:flex flex-col items-center px-3.5 py-1.5 rounded-xl bg-[#2a1338]/92 border border-[#ff9ebb]/60 shadow-lg shrink-0">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-[#ffd166]">
              {hud.bossProgress.name}
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs font-medium text-[#fff5f8]">Колокольчики:</span>
              <span className="font-mono-num text-sm font-bold text-[#ffd166]">
                {hud.bossProgress.current}/{hud.bossProgress.total}
              </span>
            </div>
          </div>
        )}

        {/* Top-Right: Live Quest Objective + Sparks + Utility Buttons */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3.5 px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-[#181022]/88 border border-[#f2c97d]/32 shadow-[0_6px_18px_rgba(8,5,14,0.45)]">
            {hud.switchesTotal > 0 && (
              <div
                className="flex items-center gap-1"
                aria-label={`${hud.objectiveLabel}: ${hud.switchesActivated} из ${hud.switchesTotal}`}
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true">
                  <circle
                    cx="12"
                    cy="12"
                    r="8"
                    fill={hud.switchesActivated >= hud.switchesTotal ? '#5bd198' : '#ffd166'}
                    stroke="#181022"
                    strokeWidth="2"
                  />
                  <path
                    d="M8.5 12.2l2.4 2.4 4.8-5.2"
                    fill="none"
                    stroke="#181022"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="hidden md:inline text-[11px] uppercase tracking-wider text-[#e5d5e3]">
                  {hud.objectiveLabel}
                </span>
                <span className="font-mono-num text-xs sm:text-base font-bold text-[#fff4d6] hud-text-stroke">
                  {hud.switchesActivated}/{hud.switchesTotal}
                </span>
              </div>
            )}

            <div className="hidden sm:flex items-center gap-1" aria-label={`Искры: ${hud.sparks} из ${hud.totalSparks}`}>
              <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true">
                <path
                  d="M12 2.5L14.8 9.2L21.5 12L14.8 14.8L12 21.5L9.2 14.8L2.5 12L9.2 9.2Z"
                  fill="#ffd166"
                  stroke="#181022"
                  strokeWidth="1.6"
                />
              </svg>
              <span className="font-mono-num text-xs sm:text-base font-semibold text-[#fff4d6] hud-text-stroke">
                {hud.sparks}/{hud.totalSparks}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 pointer-events-auto">
            {/* Toggle iPhone/Touch controls manually anytime */}
            <button
              type="button"
              tabIndex={-1}
              aria-label="Сенсорные кнопки"
              aria-pressed={showTouchPad}
              title="Показать / скрыть сенсорные кнопки"
              onClick={(e) => {
                e.currentTarget.blur();
                setShowTouchPad((prev) => !prev);
              }}
              className={`w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg border text-[#fbf5ec] cursor-pointer transition-colors ${
                showTouchPad
                  ? 'bg-[#39234a]/92 border-[#f2c97d]/55'
                  : 'bg-[#181022]/90 hover:bg-[#2a1d3b] border-[#f2c97d]/28'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="7" width="20" height="10" rx="4" />
                <path d="M6 12h4M8 10v4M16 11h.01M18 13h.01" strokeLinecap="round" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label={muted ? 'Включить звук (M)' : 'Выключить звук (M)'}
              title={muted ? 'Включить звук (M)' : 'Выключить звук (M)'}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg bg-[#181022]/90 hover:bg-[#2a1d3b] border border-[#f2c97d]/28 text-[#fbf5ec] cursor-pointer transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" strokeWidth="2">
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
              aria-label="Заново (R)"
              title="Начать главу заново (R)"
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              className="hidden sm:flex w-10 h-10 items-center justify-center rounded-lg bg-[#181022]/90 hover:bg-[#2a1d3b] border border-[#f2c97d]/28 text-[#fbf5ec] cursor-pointer transition-colors"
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
              className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg bg-[#181022]/90 hover:bg-[#2a1d3b] border border-[#f2c97d]/28 text-[#fbf5ec] cursor-pointer transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Ergonomic Multi-Touch iPhone Arcade Controls (hidden cleanly while dialogue is open!) */}
      {showTouchPad && !dialogueActive && (
        <div className="flex items-end justify-between pb-1 sm:pb-2 pointer-events-none select-none">
          {/* Left Thumb Slide D-Pad (glide seamlessly between Left & Right without lifting thumb!) */}
          <div
            ref={dpadRef}
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              dpadPointerIdRef.current = e.pointerId;
              updateDpadFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (dpadPointerIdRef.current !== e.pointerId) return;
              updateDpadFromClientX(e.clientX);
            }}
            onPointerUp={(e) => {
              if (dpadPointerIdRef.current === e.pointerId) releaseDpad();
            }}
            onPointerCancel={(e) => {
              if (dpadPointerIdRef.current === e.pointerId) releaseDpad();
            }}
            className="pointer-events-auto flex items-center gap-2.5 p-1.5 rounded-full bg-[#150d20]/76 border border-[#f2c97d]/28 touch-none"
          >
            <div
              className={`w-15 h-15 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-2xl font-bold transition-transform ${
                activeDir === 'left'
                  ? 'bg-[#e69a5a] text-[#1a101f] scale-95 shadow-lg'
                  : 'bg-[#221633]/82 text-[#fff6e9] border border-[#f2c97d]/30'
              }`}
              aria-label="Идти влево"
            >
              ←
            </div>
            <div
              className={`w-15 h-15 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-2xl font-bold transition-transform ${
                activeDir === 'right'
                  ? 'bg-[#e69a5a] text-[#1a101f] scale-95 shadow-lg'
                  : 'bg-[#221633]/82 text-[#fff6e9] border border-[#f2c97d]/30'
              }`}
              aria-label="Идти вправо"
            >
              →
            </div>
          </div>

          {/* Right Thumb Cluster: Contextual Talk + Dash + Big Jump */}
          <div className="pointer-events-auto flex flex-col items-end gap-2 touch-none">
            {hud.nearbyNpcName && (
              <button
                type="button"
                aria-label={`Поговорить: ${hud.nearbyNpcName}`}
                onPointerDown={(e) => {
                  e.preventDefault();
                  onTouchInput('interact', true);
                }}
                onPointerUp={() => onTouchInput('interact', false)}
                onPointerCancel={() => onTouchInput('interact', false)}
                className="px-4 h-11 rounded-full bg-[#ffd166] text-[#1a101f] text-xs font-bold shadow-lg active:scale-95"
              >
                Поговорить · {hud.nearbyNpcName}
              </button>
            )}

            <div className="flex items-end gap-3">
              {hud.dashUnlocked && (
                <button
                  type="button"
                  aria-label="Рывок"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onTouchInput('dash', true);
                  }}
                  onPointerUp={() => onTouchInput('dash', false)}
                  onPointerCancel={() => onTouchInput('dash', false)}
                  className={`w-16 h-16 rounded-full border-2 text-xs font-bold shadow-lg active:scale-92 transition-all ${
                    hud.dashReady
                      ? 'bg-[#7d2c5a]/92 border-[#ff9ebb] text-[#fff2f7]'
                      : 'bg-[#291933]/75 border-[#7a6485] text-[#b49ec2]'
                  }`}
                >
                  Рывок
                </button>
              )}

              <button
                type="button"
                aria-label="Прыжок"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onTouchInput('jump', true);
                }}
                onPointerUp={() => onTouchInput('jump', false)}
                onPointerLeave={() => onTouchInput('jump', false)}
                onPointerCancel={() => onTouchInput('jump', false)}
                className="w-20 h-20 rounded-full bg-[#e69a5a]/94 border-2 border-[#fff2d6]/70 text-[#1a101f] text-sm font-bold shadow-[0_6px_22px_rgba(230,154,90,0.45)] active:scale-92"
              >
                Прыжок
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
