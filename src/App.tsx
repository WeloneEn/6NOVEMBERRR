import { useCallback, useEffect, useRef, useState } from 'react';
import { DialogueBox } from './components/DialogueBox';
import { GameHud } from './components/GameHud';
import { StatusModals } from './components/StatusModals';
import { TitleOverlay } from './components/TitleOverlay';
import { GameAudio } from './game/audio';
import { CHAPTERS } from './game/levels';
import { buildHudSnapshot, createWorld, stepWorld } from './game/physics';
import { GameRenderer } from './game/renderer';
import { loadSaveProgress, persistSaveProgress } from './game/storage';
import { MEMORY_PHOTO_MAP, MEMORY_PHOTOS } from './game/storyData';
import type {
  DialogueLine,
  GamePhase,
  HudSnapshot,
  InputState,
  OutcomeKind,
  SaveProgress,
  WorldState,
} from './game/types';

function makeInitialHud(chapterIndex: number): HudSnapshot {
  return buildHudSnapshot(createWorld(CHAPTERS[chapterIndex]));
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<GameRenderer>(new GameRenderer());
  const audioRef = useRef<GameAudio>(new GameAudio());
  const worldRef = useRef<WorldState>(createWorld(CHAPTERS[0]));

  const [phase, setPhase] = useState<GamePhase>('title');
  const [outcome, setOutcome] = useState<OutcomeKind>('none');
  const [albumOpen, setAlbumOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState<SaveProgress>(() => loadSaveProgress());
  const [hud, setHud] = useState<HudSnapshot>(() => makeInitialHud(0));
  const [dialogueQueue, setDialogueQueue] = useState<DialogueLine[] | null>(null);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [toastText, setToastText] = useState<string | null>(null);

  const phaseRef = useRef<GamePhase>('title');
  const outcomeRef = useRef<OutcomeKind>('none');
  const dialogueActiveRef = useRef(false);
  const albumOpenRef = useRef(false);
  const pendingPostDialogueActionRef = useRef<(() => void) | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lastHudSigRef = useRef('');

  // Unified keyboard + touch input hub
  const heldKeysRef = useRef<Set<string>>(new Set());
  const touchHeldRef = useRef({ left: false, right: false, jump: false });
  const prevJumpHeldRef = useRef(false);
  const queuedJumpPressRef = useRef(false);
  const queuedDashPressRef = useRef(false);
  const queuedInteractPressRef = useRef(false);

  const clearInputs = useCallback(() => {
    heldKeysRef.current.clear();
    touchHeldRef.current = { left: false, right: false, jump: false };
    prevJumpHeldRef.current = false;
    queuedJumpPressRef.current = false;
    queuedDashPressRef.current = false;
    queuedInteractPressRef.current = false;
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastText(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  const unlockPhotos = useCallback((photoIds: string[], chapterUnlocked?: number) => {
    setProgress((prev) => {
      const merged = new Set(prev.unlockedPhotoIds);
      for (const id of photoIds) {
        if (MEMORY_PHOTO_MAP[id]) merged.add(id);
      }
      const next: SaveProgress = {
        ...prev,
        highestUnlockedChapter:
          chapterUnlocked !== undefined
            ? Math.max(prev.highestUnlockedChapter, Math.min(CHAPTERS.length - 1, chapterUnlocked))
            : prev.highestUnlockedChapter,
        unlockedPhotoIds: Array.from(merged),
      };
      persistSaveProgress(next);
      return next;
    });
  }, []);

  const setPhaseImmediate = useCallback((nextPhase: GamePhase) => {
    phaseRef.current = nextPhase;
    document.body.dataset.state = nextPhase;
    setPhase(nextPhase);
  }, []);

  const openDialogue = useCallback((lines: DialogueLine[], onComplete?: () => void) => {
    if (!lines.length) {
      onComplete?.();
      return;
    }
    clearInputs();
    dialogueActiveRef.current = true;
    pendingPostDialogueActionRef.current = onComplete ?? null;
    setDialogueQueue(lines);
    setDialogueIndex(0);
  }, [clearInputs]);

  const advanceDialogue = useCallback(() => {
    setDialogueQueue((queue) => {
      if (!queue) return null;
      if (dialogueIndex + 1 < queue.length) {
        setDialogueIndex((i) => i + 1);
        return queue;
      }
      dialogueActiveRef.current = false;
      setDialogueIndex(0);
      const cb = pendingPostDialogueActionRef.current;
      pendingPostDialogueActionRef.current = null;
      if (cb) {
        window.setTimeout(cb, 0);
      }
      return null;
    });
  }, [dialogueIndex]);

  const startChapter = useCallback(
    (chapterIndex: number, skipIntroDialogue = false) => {
      const clampedIdx = Math.max(0, Math.min(CHAPTERS.length - 1, chapterIndex));
      const chapter = CHAPTERS[clampedIdx];
      const world = createWorld(chapter);
      worldRef.current = world;
      clearInputs();
      setAlbumOpen(false);
      albumOpenRef.current = false;
      outcomeRef.current = 'none';
      setOutcome('none');

      const canvas = canvasRef.current;
      const viewW = canvas ? canvas.clientWidth || window.innerWidth : window.innerWidth;
      const viewH = canvas ? canvas.clientHeight || window.innerHeight : window.innerHeight;
      rendererRef.current.resetCamera(world, viewW, viewH);

      const snap = buildHudSnapshot(world);
      setHud(snap);
      lastHudSigRef.current = JSON.stringify(snap);

      setPhaseImmediate('playing');
      audioRef.current.unlock();
      audioRef.current.startMusic(chapter.theme);

      if (!skipIntroDialogue && chapter.introDialogue.length > 0) {
        openDialogue(chapter.introDialogue);
      } else {
        dialogueActiveRef.current = false;
        setDialogueQueue(null);
      }
    },
    [clearInputs, openDialogue, setPhaseImmediate]
  );

  const handlePause = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    clearInputs();
    audioRef.current.stopMusic();
    setPhaseImmediate('paused');
  }, [clearInputs, setPhaseImmediate]);

  const handleResume = useCallback(() => {
    if (phaseRef.current !== 'paused') return;
    clearInputs();
    setPhaseImmediate('playing');
    audioRef.current.startMusic(worldRef.current.chapter.theme);
  }, [clearInputs, setPhaseImmediate]);

  const handleRestart = useCallback(() => {
    startChapter(worldRef.current.chapter.index, true);
  }, [startChapter]);

  const handleNextChapter = useCallback(() => {
    const idx = worldRef.current.chapter.index;
    if (idx + 1 < CHAPTERS.length) {
      startChapter(idx + 1, false);
    } else {
      startChapter(0, false);
    }
  }, [startChapter]);

  const handleReturnTitle = useCallback(() => {
    clearInputs();
    dialogueActiveRef.current = false;
    setDialogueQueue(null);
    outcomeRef.current = 'none';
    setOutcome('none');
    audioRef.current.stopMusic();
    setPhaseImmediate('title');
  }, [clearInputs, setPhaseImmediate]);

  const handleToggleMute = useCallback(() => {
    const nowMuted = audioRef.current.toggleMute();
    setMuted(nowMuted);
  }, []);

  const handleUnlockAllAlbum = useCallback(() => {
    unlockPhotos(
      MEMORY_PHOTOS.map((p) => p.id),
      CHAPTERS.length - 1
    );
  }, [unlockPhotos]);

  const handleTouchInput = useCallback(
    (control: 'left' | 'right' | 'jump' | 'dash' | 'interact', active: boolean) => {
      if (control === 'left') touchHeldRef.current.left = active;
      if (control === 'right') touchHeldRef.current.right = active;
      if (control === 'jump') {
        if (active && !touchHeldRef.current.jump) queuedJumpPressRef.current = true;
        touchHeldRef.current.jump = active;
      }
      if (control === 'dash' && active) queuedDashPressRef.current = true;
      if (control === 'interact' && active) queuedInteractPressRef.current = true;
    },
    []
  );

  // Store latest handlers in refs so main RAF & key listeners never tear down
  const handlersRef = useRef({
    startChapter,
    handlePause,
    handleResume,
    handleRestart,
    handleToggleMute,
    advanceDialogue,
    openDialogue,
    unlockPhotos,
    setPhaseImmediate,
    showToast,
  });
  handlersRef.current = {
    startChapter,
    handlePause,
    handleResume,
    handleRestart,
    handleToggleMute,
    advanceDialogue,
    openDialogue,
    unlockPhotos,
    setPhaseImmediate,
    showToast,
  };

  // Support ?autostart=1 query param on initial mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const chParam = Number(params.get('chapter') ?? '0');
      const startIdx = Number.isFinite(chParam) ? chParam : 0;
      handlersRef.current.startChapter(startIdx, true);
    }
  }, []);

  // Global keyboard & focus-loss hygiene
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;

      if (
        code === 'Space' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight'
      ) {
        e.preventDefault();
      }

      if (albumOpenRef.current) {
        if (code === 'Escape') {
          albumOpenRef.current = false;
          setAlbumOpen(false);
        }
        return;
      }

      if (phaseRef.current === 'title') {
        if (code === 'Enter' || code === 'Space') {
          handlersRef.current.startChapter(0, false);
        }
        return;
      }

      if (dialogueActiveRef.current) {
        if (!e.repeat && (code === 'Enter' || code === 'Space' || code === 'KeyE')) {
          handlersRef.current.advanceDialogue();
        }
        return;
      }

      if (!e.repeat) {
        if (code === 'KeyM') {
          handlersRef.current.handleToggleMute();
          return;
        }
        if (code === 'Escape' || code === 'KeyP') {
          if (phaseRef.current === 'playing') {
            handlersRef.current.handlePause();
          } else if (phaseRef.current === 'paused') {
            handlersRef.current.handleResume();
          }
          return;
        }
        if (code === 'KeyR' && phaseRef.current === 'playing') {
          handlersRef.current.handleRestart();
          return;
        }
      }

      if (phaseRef.current !== 'playing') return;

      if (!e.repeat) {
        if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
          queuedJumpPressRef.current = true;
        }
        if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX' || code === 'KeyK') {
          queuedDashPressRef.current = true;
        }
        if (code === 'KeyE' || code === 'Enter') {
          queuedInteractPressRef.current = true;
        }
      }
      heldKeysRef.current.add(code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      heldKeysRef.current.delete(e.code);
    };

    const onBlurOrHidden = () => {
      clearInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlurOrHidden);
    document.addEventListener('visibilitychange', onBlurOrHidden);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlurOrHidden);
      document.removeEventListener('visibilitychange', onBlurOrHidden);
    };
  }, [clearInputs]);

  // Isolated 60 FPS Simulation & Canvas Render Loop (mounted once)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let rafId = 0;
    let lastTime = performance.now();
    let titleTime = 0;
    let frameCount = 0;
    const isAutomated = typeof navigator !== 'undefined' && navigator.webdriver === true;

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      frameCount += 1;

      // Pause background canvas repaints while fullscreen modal covers the screen
      if (albumOpenRef.current || phaseRef.current === 'paused' || phaseRef.current === 'gameover') {
        rafId = window.requestAnimationFrame(frame);
        return;
      }

      if (isAutomated && frameCount % 3 !== 1 && phaseRef.current === 'title') {
        rafId = window.requestAnimationFrame(frame);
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
              handlersRef.current.showToast('Фонарь зажжён · Контрольная точка сохранена');
            } else if (ev.type === 'polaroid' && ev.photoId) {
              const photo = MEMORY_PHOTO_MAP[ev.photoId];
              handlersRef.current.unlockPhotos([ev.photoId]);
              if (photo) {
                handlersRef.current.openDialogue([
                  {
                    speaker: `Найден кадр · ${photo.dateLabel}`,
                    appearance: world.chapter.wifeOutfit,
                    text: `${photo.title}: ${photo.caption}`,
                    photoId: photo.id,
                  },
                ]);
              }
            } else if (ev.type === 'npc_dialogue' && ev.dialogue) {
              if (ev.photoId) {
                handlersRef.current.unlockPhotos([ev.photoId]);
              }
              if (ev.abilityGranted === 'double_jump') {
                handlersRef.current.showToast('Открыто умение: Двойной прыжок (Пробел ×2)');
              } else if (ev.abilityGranted === 'dash') {
                handlersRef.current.showToast('Открыто умение: Рывок сердца (Shift или X)');
              }
              handlersRef.current.openDialogue(ev.dialogue);
            } else if (ev.type === 'chapter_clear') {
              const ch = world.chapter;
              const isFinale = ch.index >= CHAPTERS.length - 1;
              const unlockIds = isFinale
                ? MEMORY_PHOTOS.map((p) => p.id)
                : ch.goal.unlocksPhotoIds;
              handlersRef.current.unlockPhotos(unlockIds, ch.index + 1);
              audioRef.current.stopMusic();

              const finishChapter = () => {
                const finalSnap = buildHudSnapshot(world);
                setHud(finalSnap);
                outcomeRef.current = isFinale ? 'finale' : 'chapter_clear';
                setOutcome(outcomeRef.current);
                handlersRef.current.setPhaseImmediate('gameover');
              };

              if (ev.dialogue && ev.dialogue.length > 0) {
                handlersRef.current.openDialogue(ev.dialogue, finishChapter);
              } else {
                finishChapter();
              }
            }
          }

          // Check delayed defeat trigger after brief final beat
          if (world.defeated && world.defeatDelay <= 0 && phaseRef.current === 'playing') {
            audioRef.current.stopMusic();
            const defeatSnap = buildHudSnapshot(world);
            setHud(defeatSnap);
            outcomeRef.current = 'defeat';
            setOutcome('defeat');
            handlersRef.current.setPhaseImmediate('gameover');
          }

          // Throttled HUD updates only when discrete values change
          const nextHud = buildHudSnapshot(world);
          const sig = `${nextHud.hp}|${nextHud.sparks}|${nextHud.polaroidsCollected}|${nextHud.doubleJumpUnlocked}|${nextHud.dashUnlocked}|${nextHud.dashReady}|${nextHud.nearbyNpcName}|${nextHud.chapterIndex}`;
          if (sig !== lastHudSigRef.current) {
            lastHudSigRef.current = sig;
            setHud(nextHud);
          }
        }

        rendererRef.current.renderWorld(
          ctx,
          world,
          width,
          height,
          phaseRef.current === 'playing' && !dialogueActiveRef.current ? dt : 0.0001
        );
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      audioRef.current.dispose();
    };
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#120e18]">
      {/* Isolated Full-Bleed Canvas Viewport */}
      <canvas
        ref={canvasRef}
        data-testid="game-canvas"
        className="block w-full h-full"
        aria-label="Игровое поле «Шесть ноябрей»"
      />

      {/* Title Screen Overlay */}
      {phase === 'title' && !albumOpen && (
        <TitleOverlay
          progress={progress}
          onStartChapter={(idx) => startChapter(idx, false)}
          onOpenAlbum={() => {
            albumOpenRef.current = true;
            setAlbumOpen(true);
          }}
        />
      )}

      {/* Active Playing HUD */}
      {phase === 'playing' && (
        <GameHud
          hud={hud}
          muted={muted}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
          onRestart={handleRestart}
          onTouchInput={handleTouchInput}
        />
      )}

      {/* Quiet Ability / Checkpoint Notification */}
      {phase === 'playing' && toastText && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none px-4 py-2 rounded-lg bg-[#191124]/92 border border-[#f2c97d]/45 text-xs sm:text-sm font-medium text-[#fff4db] shadow-lg whitespace-nowrap">
          {toastText}
        </div>
      )}

      {/* Story Dialogue & Real Polaroid Reveal */}
      {phase === 'playing' && dialogueQueue && (
        <DialogueBox
          lines={dialogueQueue}
          currentIndex={dialogueIndex}
          onAdvance={advanceDialogue}
        />
      )}

      {/* Pause, Defeat, Chapter Clear, Finale & Memory Album Modals */}
      <StatusModals
        phase={phase}
        outcome={outcome}
        snapshot={hud}
        albumOpen={albumOpen}
        progress={progress}
        onResume={handleResume}
        onRestart={handleRestart}
        onNextChapter={handleNextChapter}
        onReturnTitle={handleReturnTitle}
        onOpenAlbum={() => {
          albumOpenRef.current = true;
          setAlbumOpen(true);
        }}
        onCloseAlbum={() => {
          albumOpenRef.current = false;
          setAlbumOpen(false);
        }}
        onUnlockAllAlbum={handleUnlockAllAlbum}
      />
    </main>
  );
}
