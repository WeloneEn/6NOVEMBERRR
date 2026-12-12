import { useCallback, useEffect, useRef, useState } from 'react';
import { DialogueBox } from './components/DialogueBox';
import { GameHud } from './components/GameHud';
import { StatusModals } from './components/StatusModals';
import { TitleOverlay } from './components/TitleOverlay';
import { GameAudio } from './game/audio';
import { CHAPTERS } from './game/levels';
import { buildHudSnapshot, createWorld, stepWorld } from './game/physics';
import { GameRenderer } from './game/renderer';
import { MEMORY_PHOTO_MAP, MEMORY_PHOTOS } from './game/storyData';
import type {
  DialogueChoice,
  DialogueLine,
  GamePhase,
  HudSnapshot,
  InputState,
  OutcomeKind,
  SaveProgress,
  WorldState,
} from './game/types';

const STORAGE_KEY = 'shest-noyabrey-save-v2';

function loadProgress(): SaveProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SaveProgress>;
      return {
        highestUnlockedChapter: Math.max(0, Math.min(CHAPTERS.length - 1, parsed.highestUnlockedChapter ?? 0)),
        unlockedPhotoIds: Array.isArray(parsed.unlockedPhotoIds) ? parsed.unlockedPhotoIds : [],
        bestChapterTimes: parsed.bestChapterTimes ?? {},
        totalSparksCollected: parsed.totalSparksCollected ?? {},
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    highestUnlockedChapter: 0,
    unlockedPhotoIds: [],
    bestChapterTimes: {},
    totalSparksCollected: {},
  };
}

function saveProgress(progress: SaveProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}

interface ActiveDialogue {
  lines: DialogueLine[];
  index: number;
  onComplete?: () => void;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<GameRenderer>(new GameRenderer());
  const audioRef = useRef<GameAudio>(new GameAudio());

  const [phase, setPhase] = useState<GamePhase>('title');
  const [outcome, setOutcome] = useState<OutcomeKind>('none');
  const [chapterIndex, setChapterIndex] = useState<number>(0);
  const [albumOpen, setAlbumOpen] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [progress, setProgress] = useState<SaveProgress>(() => loadProgress());
  const [dialogue, setDialogue] = useState<ActiveDialogue | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [secretPhotoToast, setSecretPhotoToast] = useState<{ src: string; title: string } | null>(null);
  const secretToastTimeoutRef = useRef<number | null>(null);

  const worldRef = useRef<WorldState>(createWorld(CHAPTERS[0]));
  const [hud, setHud] = useState<HudSnapshot>(() => buildHudSnapshot(worldRef.current));

  const phaseRef = useRef<GamePhase>(phase);
  const albumOpenRef = useRef<boolean>(albumOpen);
  const dialogueActiveRef = useRef<boolean>(false);
  const dialogueHasChoicesRef = useRef<boolean>(false);
  const chapterIndexRef = useRef<number>(chapterIndex);

  phaseRef.current = phase;
  albumOpenRef.current = albumOpen;
  dialogueActiveRef.current = dialogue !== null;
  dialogueHasChoicesRef.current = Boolean(dialogue?.lines[dialogue.index]?.choices?.length);
  chapterIndexRef.current = chapterIndex;

  const heldKeysRef = useRef<Set<string>>(new Set());
  const touchHeldRef = useRef<{ left: boolean; right: boolean; jump: boolean }>({
    left: false,
    right: false,
    jump: false,
  });
  const queuedJumpPressRef = useRef<boolean>(false);
  const queuedDashPressRef = useRef<boolean>(false);
  const queuedInteractPressRef = useRef<boolean>(false);
  const prevJumpHeldRef = useRef<boolean>(false);
  const toastTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    document.body.dataset.state = phase;
  }, [phase]);

  // Unlock iOS Safari WebAudio on first touch interaction
  useEffect(() => {
    const unlockOnTouch = () => {
      audioRef.current.unlock();
      window.removeEventListener('touchstart', unlockOnTouch);
      window.removeEventListener('pointerdown', unlockOnTouch);
    };
    window.addEventListener('touchstart', unlockOnTouch, { passive: true });
    window.addEventListener('pointerdown', unlockOnTouch, { passive: true });
    return () => {
      window.removeEventListener('touchstart', unlockOnTouch);
      window.removeEventListener('pointerdown', unlockOnTouch);
    };
  }, []);

  // Support ?autostart=1 (and optional &chapter=0..3) for clean automated verification
  const autostartHandledRef = useRef(false);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimeoutRef.current !== null) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  const showSecretPhotoToast = useCallback((src: string, title: string) => {
    setSecretPhotoToast({ src, title });
    if (secretToastTimeoutRef.current !== null) {
      window.clearTimeout(secretToastTimeoutRef.current);
    }
    secretToastTimeoutRef.current = window.setTimeout(() => {
      setSecretPhotoToast(null);
    }, 3200);
  }, []);

  const unlockPhotos = useCallback((photoIds: string[]) => {
    if (photoIds.length === 0) return;
    setProgress((prev) => {
      const nextSet = new Set(prev.unlockedPhotoIds);
      let changed = false;
      for (const id of photoIds) {
        if (MEMORY_PHOTO_MAP[id] && !nextSet.has(id)) {
          nextSet.add(id);
          changed = true;
        }
      }
      if (!changed) return prev;
      const updated: SaveProgress = {
        ...prev,
        unlockedPhotoIds: Array.from(nextSet),
      };
      saveProgress(updated);
      return updated;
    });
  }, []);

  const clearInputs = useCallback(() => {
    heldKeysRef.current.clear();
    touchHeldRef.current = { left: false, right: false, jump: false };
    queuedJumpPressRef.current = false;
    queuedDashPressRef.current = false;
    queuedInteractPressRef.current = false;
    prevJumpHeldRef.current = false;
  }, []);

  const startChapter = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, idx));
      const chapter = CHAPTERS[clamped];
      const freshWorld = createWorld(chapter);
      worldRef.current = freshWorld;
      setChapterIndex(clamped);
      chapterIndexRef.current = clamped;
      setOutcome('none');
      setAlbumOpen(false);
      setPhase('playing');
      clearInputs();

      const canvas = canvasRef.current;
      if (canvas) {
        rendererRef.current.resetCamera(
          freshWorld,
          canvas.clientWidth || window.innerWidth,
          canvas.clientHeight || window.innerHeight
        );
      }

      setHud(buildHudSnapshot(freshWorld));
      audioRef.current.unlock();
      audioRef.current.startMusic(chapter.theme);

      if (chapter.introDialogue.length > 0) {
        setDialogue({
          lines: chapter.introDialogue,
          index: 0,
        });
      } else {
        setDialogue(null);
      }
    },
    [clearInputs]
  );

  useEffect(() => {
    if (autostartHandledRef.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      autostartHandledRef.current = true;
      const ch = Number.parseInt(params.get('chapter') ?? '0', 10);
      startChapter(Number.isFinite(ch) ? ch : 0);
    }
  }, [startChapter]);

  const handleChapterCleared = useCallback(
    (world: WorldState) => {
      const ch = world.chapter;
      unlockPhotos(ch.goal.unlocksPhotoIds);

      setProgress((prev) => {
        const nextHighest = Math.min(CHAPTERS.length - 1, Math.max(prev.highestUnlockedChapter, ch.index + 1));
        const elapsed = Math.round(world.elapsedPlayTime);
        const prevBest = prev.bestChapterTimes[ch.index];
        const bestTime = prevBest === undefined ? elapsed : Math.min(prevBest, elapsed);
        const prevSparks = prev.totalSparksCollected[ch.index] ?? 0;
        const bestSparks = Math.max(prevSparks, world.collectedSparks.size);

        const updated: SaveProgress = {
          ...prev,
          highestUnlockedChapter: nextHighest,
          bestChapterTimes: { ...prev.bestChapterTimes, [ch.index]: bestTime },
          totalSparksCollected: { ...prev.totalSparksCollected, [ch.index]: bestSparks },
        };
        saveProgress(updated);
        return updated;
      });

      const isFinale = ch.index >= CHAPTERS.length - 1;
      const finishOutcome = () => {
        setHud(buildHudSnapshot(world));
        setOutcome(isFinale ? 'finale' : 'chapter_clear');
        setPhase('gameover');
        if (isFinale) {
          unlockPhotos(MEMORY_PHOTOS.map((p) => p.id));
        }
      };

      if (ch.goal.outroDialogue.length > 0) {
        setDialogue({
          lines: ch.goal.outroDialogue,
          index: 0,
          onComplete: finishOutcome,
        });
      } else {
        finishOutcome();
      }
    },
    [unlockPhotos]
  );

  const advanceDialogue = useCallback(() => {
    setDialogue((prev) => {
      if (!prev) return null;
      const currentLine = prev.lines[prev.index];
      if (currentLine?.choices && currentLine.choices.length > 0) {
        return prev;
      }
      if (prev.index + 1 < prev.lines.length) {
        return { ...prev, index: prev.index + 1 };
      }
      if (prev.onComplete) {
        window.setTimeout(prev.onComplete, 0);
      }
      return null;
    });
  }, []);

  const chooseDialogueOption = useCallback((choice: DialogueChoice) => {
    setDialogue((prev) => {
      if (!prev) return null;
      const remaining = prev.lines.slice(prev.index + 1);
      const nextLines = [...choice.reply, ...remaining];
      if (nextLines.length === 0) {
        if (prev.onComplete) {
          window.setTimeout(prev.onComplete, 0);
        }
        return null;
      }
      return {
        lines: nextLines,
        index: 0,
        onComplete: prev.onComplete,
      };
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = audioRef.current.toggleMute();
    setMuted(nextMuted);
    showToast(nextMuted ? 'Звук выключен' : 'Звук включён');
  }, [showToast]);

  const handlePauseToggle = useCallback(() => {
    if (albumOpenRef.current) {
      setAlbumOpen(false);
      return;
    }
    if (phaseRef.current === 'playing') {
      clearInputs();
      setPhase('paused');
    } else if (phaseRef.current === 'paused') {
      setPhase('playing');
    }
  }, [clearInputs]);

  const handleRestart = useCallback(() => {
    startChapter(chapterIndexRef.current);
  }, [startChapter]);

  const handleNextChapter = useCallback(() => {
    if (chapterIndexRef.current + 1 < CHAPTERS.length) {
      startChapter(chapterIndexRef.current + 1);
    } else {
      startChapter(0);
    }
  }, [startChapter]);

  const handleReturnTitle = useCallback(() => {
    clearInputs();
    setDialogue(null);
    setAlbumOpen(false);
    setOutcome('none');
    setPhase('title');
    audioRef.current.stopMusic();
  }, [clearInputs]);

  const handleUnlockAllAlbum = useCallback(() => {
    unlockPhotos(MEMORY_PHOTOS.map((p) => p.id));
    showToast(`Открыты все ${MEMORY_PHOTOS.length} фото в альбоме`);
  }, [unlockPhotos, showToast]);

  const handleTouchInput = useCallback(
    (control: 'left' | 'right' | 'jump' | 'dash' | 'interact', active: boolean) => {
      audioRef.current.unlock();
      if (control === 'left' || control === 'right') {
        touchHeldRef.current[control] = active;
      } else if (control === 'jump') {
        if (active && !touchHeldRef.current.jump) {
          queuedJumpPressRef.current = true;
        }
        touchHeldRef.current.jump = active;
      } else if (control === 'dash' && active) {
        queuedDashPressRef.current = true;
      } else if (control === 'interact' && active) {
        queuedInteractPressRef.current = true;
      }
    },
    []
  );

  // Global keyboard controls
  useEffect(() => {
    const gameCodes = new Set([
      'Space',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'KeyA',
      'KeyD',
      'KeyW',
      'ShiftLeft',
      'ShiftRight',
      'KeyX',
      'KeyE',
    ]);

    const onKeyDown = (e: KeyboardEvent) => {
      if (gameCodes.has(e.code)) {
        e.preventDefault();
      }
      if (e.repeat) return;

      if (e.code === 'KeyM') {
        handleToggleMute();
        return;
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (phaseRef.current === 'playing' || phaseRef.current === 'paused') {
          handlePauseToggle();
        }
        return;
      }

      if (e.code === 'KeyR' && (phaseRef.current === 'playing' || phaseRef.current === 'paused')) {
        handleRestart();
        return;
      }

      if (dialogueActiveRef.current) {
        if (
          !dialogueHasChoicesRef.current &&
          (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE')
        ) {
          e.preventDefault();
          advanceDialogue();
        }
        return;
      }

      if (phaseRef.current !== 'playing') return;

      heldKeysRef.current.add(e.code);
      if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
        queuedJumpPressRef.current = true;
      }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyX') {
        queuedDashPressRef.current = true;
      }
      if (e.code === 'KeyE') {
        queuedInteractPressRef.current = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      heldKeysRef.current.delete(e.code);
    };

    const onBlur = () => clearInputs();

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [advanceDialogue, clearInputs, handlePauseToggle, handleRestart, handleToggleMute]);

  const handlersRef = useRef({
    showToast,
    showSecretPhotoToast,
    unlockPhotos,
    handleChapterCleared,
    setDialogue,
    setOutcome,
    setPhase,
    setHud,
  });
  handlersRef.current = {
    showToast,
    showSecretPhotoToast,
    unlockPhotos,
    handleChapterCleared,
    setDialogue,
    setOutcome,
    setPhase,
    setHud,
  };

  // Isolated 60 FPS Simulation & Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isAutomated = typeof navigator !== 'undefined' && navigator.webdriver === true;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = isAutomated ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      dpr = isAutomated ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let rafId = 0;
    let timeoutId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let titleTime = 0;
    let frameCount = 0;

    const scheduleNext = () => {
      if (disposed) return;
      if (isAutomated) {
        const delayMs = dialogueActiveRef.current || phaseRef.current === 'title' ? 220 : 110;
        timeoutId = window.setTimeout(() => {
          if (!disposed) rafId = window.requestAnimationFrame(frame);
        }, delayMs);
      } else {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      frameCount += 1;

      if (albumOpenRef.current || phaseRef.current === 'paused' || phaseRef.current === 'gameover') {
        scheduleNext();
        return;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      if (phaseRef.current === 'title') {
        titleTime += dt;
        rendererRef.current.renderTitleScene(ctx, width, height, titleTime, dt);
      } else {
        const world = worldRef.current;

        if (phaseRef.current === 'playing' && !dialogueActiveRef.current) {
          const keys = heldKeysRef.current;
          const jumpHeld =
            keys.has('Space') ||
            keys.has('KeyW') ||
            keys.has('ArrowUp') ||
            touchHeldRef.current.jump;

          const input: InputState = {
            left: keys.has('KeyA') || keys.has('ArrowLeft') || touchHeldRef.current.left,
            right: keys.has('KeyD') || keys.has('ArrowRight') || touchHeldRef.current.right,
            jumpHeld,
            jumpJustPressed: queuedJumpPressRef.current,
            jumpJustReleased: prevJumpHeldRef.current && !jumpHeld,
            dashJustPressed: queuedDashPressRef.current,
            interactJustPressed: queuedInteractPressRef.current,
          };

          prevJumpHeldRef.current = jumpHeld;
          queuedJumpPressRef.current = false;
          queuedDashPressRef.current = false;
          queuedInteractPressRef.current = false;

          const events = stepWorld(world, input, dt);

          for (const ev of events) {
            rendererRef.current.handleEvent(ev);
            audioRef.current.playEvent(ev);

            if (ev.type === 'checkpoint') {
              handlersRef.current.showToast('Фонарь зажжён · Сохранение');
            } else if (ev.type === 'switch_hit' || ev.type === 'gate_open' || ev.type === 'gate_break') {
              if (ev.toastText) handlersRef.current.showToast(ev.toastText);
            } else if (ev.type === 'boss_start' && ev.dialogue) {
              handlersRef.current.setDialogue({
                lines: ev.dialogue,
                index: 0,
              });
            } else if (ev.type === 'boss_defeat' && ev.dialogue) {
              handlersRef.current.setDialogue({
                lines: ev.dialogue,
                index: 0,
              });
            } else if (ev.type === 'polaroid' && ev.photoId) {
              // Non-blocking secret keepsake unlock (like Celeste Strawberries — never interrupts flow!)
              handlersRef.current.unlockPhotos([ev.photoId]);
              const photo = MEMORY_PHOTO_MAP[ev.photoId];
              if (photo) {
                handlersRef.current.showSecretPhotoToast(photo.src, photo.title);
              }
            } else if (ev.type === 'npc_dialogue' && ev.dialogue) {
              if (ev.photoId) {
                handlersRef.current.unlockPhotos([ev.photoId]);
              }
              if (ev.abilityGranted === 'double_jump') {
                handlersRef.current.showToast('Открыт двойной прыжок!');
              } else if (ev.abilityGranted === 'dash') {
                handlersRef.current.showToast('Открыт рывок! Сноси преграды!');
              }
              handlersRef.current.setDialogue({
                lines: ev.dialogue,
                index: 0,
              });
            } else if (ev.type === 'chapter_clear') {
              handlersRef.current.handleChapterCleared(world);
            }
          }

          if (world.defeated && world.defeatDelay <= 0 && phaseRef.current === 'playing') {
            handlersRef.current.setHud(buildHudSnapshot(world));
            handlersRef.current.setOutcome('defeat');
            handlersRef.current.setPhase('gameover');
          }
        }

        rendererRef.current.renderWorld(ctx, world, width, height, dt);

        if (frameCount % 6 === 0 && phaseRef.current === 'playing') {
          handlersRef.current.setHud(buildHudSnapshot(world));
        }
      }

      ctx.restore();
      scheduleNext();
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio.dispose();
    };
  }, []);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#120e18] select-none">
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        aria-label="Игровое поле «Шесть ноябрей»"
      />

      {phase === 'title' && (
        <TitleOverlay
          progress={progress}
          onStartChapter={startChapter}
          onOpenAlbum={() => setAlbumOpen(true)}
        />
      )}

      {phase === 'playing' && (
        <GameHud
          hud={hud}
          muted={muted}
          dialogueActive={dialogue !== null}
          onToggleMute={handleToggleMute}
          onPause={handlePauseToggle}
          onRestart={handleRestart}
          onTouchInput={handleTouchInput}
        />
      )}

      {phase === 'playing' && dialogue && (
        <DialogueBox
          lines={dialogue.lines}
          currentIndex={dialogue.index}
          onAdvance={advanceDialogue}
          onChoose={chooseDialogueOption}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 sm:top-22 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-[#1b1228]/94 border border-[#f2c97d]/50 text-xs sm:text-sm font-medium text-[#fff4dc] shadow-lg pointer-events-none max-w-[90vw] truncate"
        >
          {toast}
        </div>
      )}

      {secretPhotoToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-3 sm:right-5 z-40 flex items-center gap-2.5 p-2 pr-3.5 rounded-xl bg-[#1a1126]/95 border border-[#f2c97d]/55 shadow-2xl pointer-events-none max-w-[260px]"
        >
          <img
            src={secretPhotoToast.src}
            alt={secretPhotoToast.title}
            referrerPolicy="no-referrer"
            className="w-11 h-11 rounded object-cover border border-[#fffdf9]/80 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-wider font-semibold text-[#ffd166]">
              Секрет в Альбоме
            </div>
            <div className="text-xs font-medium text-[#fff5e4] truncate">{secretPhotoToast.title}</div>
          </div>
        </div>
      )}

      <StatusModals
        phase={phase}
        outcome={outcome}
        snapshot={hud}
        albumOpen={albumOpen}
        progress={progress}
        onResume={handlePauseToggle}
        onRestart={handleRestart}
        onNextChapter={handleNextChapter}
        onReturnTitle={handleReturnTitle}
        onOpenAlbum={() => setAlbumOpen(true)}
        onCloseAlbum={() => setAlbumOpen(false)}
        onUnlockAllAlbum={handleUnlockAllAlbum}
      />
    </main>
  );
}
