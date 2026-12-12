import type {
  ChapterDef,
  HudSnapshot,
  InputState,
  PlayerState,
  RuntimeBoss,
  RuntimeEnemy,
  RuntimeGate,
  RuntimePlatform,
  SimEvent,
  WorldState,
} from './types';

export const PHYSICS = {
  gravity: 1320,
  maxFallSpeed: 640,
  moveSpeed: 280,
  groundAccel: 2350,
  groundFriction: 2250,
  iceAccel: 1350,
  iceFriction: 950,
  airAccel: 1750,
  airFriction: 420,
  jumpVelocity: -600,
  doubleJumpVelocity: -560,
  bounceVelocity: -760,
  stompBounceVelocity: -460,
  jumpCutMultiplier: 0.55,
  coyoteDuration: 0.19,
  jumpBufferDuration: 0.19,
  dashSpeed: 640,
  dashDuration: 0.18,
  dashCooldown: 0.28,
  wallSlideMaxFallSpeed: 105,
  wallJumpVx: 345,
  wallJumpVy: -575,
  wallCoyoteDuration: 0.16,
  wallJumpLockDuration: 0.1,
  invulnDuration: 2.1,
  maxAttackTokens: 1,
  playerWidth: 32,
  playerHeight: 54,
};

export function createWorld(chapter: ChapterDef): WorldState {
  const platforms: RuntimePlatform[] = chapter.platforms.map((p) => ({
    ...p,
    baseX: p.x,
    baseY: p.y,
    prevX: p.x,
    prevY: p.y,
    vx: 0,
    vy: 0,
    crumbleState: 'solid',
    crumbleTimer: 0,
  }));

  const gates: RuntimeGate[] = chapter.gates.map((g) => ({
    ...g,
    open: false,
    openProgress: 0,
  }));

  const boss: RuntimeBoss | null = chapter.boss
    ? {
        def: chapter.boss,
        active: false,
        defeated: false,
        perchIndex: 0,
        x: chapter.boss.perches[0]?.x ?? chapter.goal.x - 160,
        y: chapter.boss.perches[0]?.y ?? chapter.goal.y - 120,
        targetX: chapter.boss.perches[0]?.x ?? chapter.goal.x - 160,
        targetY: chapter.boss.perches[0]?.y ?? chapter.goal.y - 120,
        facing: -1,
        attackTimer: 1.5,
        telegraphTimer: 0,
        stunTimer: 0,
      }
    : null;

  const enemies: RuntimeEnemy[] = chapter.enemies.map((e) => ({
    id: e.id,
    kind: e.kind,
    x: e.x,
    y: e.y,
    w: e.kind === 'cloud_kiter' ? 46 : 36,
    h: e.kind === 'cloud_kiter' ? 30 : 34,
    vx: e.kind === 'chaser' ? 75 : e.kind === 'cloud_kiter' ? 62 : 0,
    vy: 0,
    minX: e.minX,
    maxX: e.maxX,
    facing: 1,
    state: 'patrol',
    stateTimer: 0,
    cooldown: e.kind === 'cloud_kiter' ? 1.4 : 1.0,
    hitFlash: 0,
    koTimer: 0,
    baseY: e.y,
  }));

  const player: PlayerState = {
    x: chapter.spawnX,
    y: chapter.spawnY,
    w: PHYSICS.playerWidth,
    h: PHYSICS.playerHeight,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: false,
    onIce: false,
    wallDir: 0,
    wallCoyoteTimer: 0,
    wallCoyoteDir: 0,
    wallJumpLockTimer: 0,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    doubleJumpUnlocked: chapter.startsWithDoubleJump,
    doubleJumpAvailable: chapter.startsWithDoubleJump,
    dashUnlocked: chapter.startsWithDash,
    dashAvailable: chapter.startsWithDash,
    dashTimer: 0,
    dashCooldown: 0,
    dashDirX: 1,
    hp: 5,
    maxHp: 5,
    invulnTimer: 0,
    hitFlash: 0,
    scaleX: 1,
    scaleY: 1,
    walkDistance: 0,
    respawnX: chapter.spawnX,
    respawnY: chapter.spawnY,
    damageTaken: 0,
  };

  return {
    chapter,
    time: 0,
    elapsedPlayTime: 0,
    hitstop: 0,
    trauma: 0,
    windState: 'calm',
    windDir: -1,
    windTimer: 3.4,
    windForce: 0,
    player,
    platforms,
    gates,
    activatedSwitches: new Set<string>(),
    boss,
    enemies,
    projectiles: [],
    collectedSparks: new Set<string>(),
    collectedHearts: new Set<string>(),
    collectedPolaroids: new Set<string>(),
    activatedCheckpoints: new Set<string>(),
    talkedNpcs: new Set<string>(),
    crystalRespawnTimers: new Map<string, number>(),
    completed: false,
    defeated: false,
    defeatDelay: 0,
  };
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export function stepWorld(world: WorldState, input: InputState, rawDt: number): SimEvent[] {
  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  const events: SimEvent[] = [];

  world.time += dt;
  world.trauma = Math.max(0, world.trauma - dt * 1.9);

  const p = world.player;
  p.hitFlash = Math.max(0, p.hitFlash - dt);
  for (const e of world.enemies) {
    e.hitFlash = Math.max(0, e.hitFlash - dt);
  }

  if (world.completed) {
    return events;
  }

  if (world.defeated) {
    world.defeatDelay = Math.max(0, world.defeatDelay - dt);
    return events;
  }

  if (world.hitstop > 0) {
    world.hitstop = Math.max(0, world.hitstop - dt);
    return events;
  }

  world.elapsedPlayTime += dt;

  // 1. Update moving & crumbling platforms
  for (const plat of world.platforms) {
    plat.prevX = plat.x;
    plat.prevY = plat.y;
    if (plat.kind === 'moving' && plat.moveRange && plat.moveSpeed) {
      const offset = Math.sin(world.time * plat.moveSpeed + (plat.phaseOffset ?? 0)) * plat.moveRange;
      if (plat.moveAxis === 'x') {
        plat.x = plat.baseX + offset;
      } else {
        plat.y = plat.baseY + offset;
      }
      plat.vx = dt > 0 ? (plat.x - plat.prevX) / dt : 0;
      plat.vy = dt > 0 ? (plat.y - plat.prevY) / dt : 0;
    } else {
      plat.vx = 0;
      plat.vy = 0;
    }

    if (plat.kind === 'crumble') {
      if (plat.crumbleState === 'shaking') {
        plat.crumbleTimer -= dt;
        if (plat.crumbleTimer <= 0) {
          plat.crumbleState = 'gone';
          plat.crumbleTimer = 1.8;
        }
      } else if (plat.crumbleState === 'gone') {
        plat.crumbleTimer -= dt;
        if (plat.crumbleTimer <= 0) {
          plat.crumbleState = 'solid';
          plat.crumbleTimer = 0;
        }
      }
    }
  }

  // 1b. Animate gates
  for (const gate of world.gates) {
    if (gate.open && gate.openProgress < 1) {
      gate.openProgress = Math.min(1, gate.openProgress + dt * 2.8);
    }
  }

  // 2. Update dash crystal respawn timers
  for (const [id, remaining] of world.crystalRespawnTimers.entries()) {
    const next = remaining - dt;
    if (next <= 0) {
      world.crystalRespawnTimers.delete(id);
    } else {
      world.crystalRespawnTimers.set(id, next);
    }
  }

  // 2b. Dynamic Primorsky blizzard wind gusts (Act II)
  if (world.chapter.windEnabled) {
    world.windTimer -= dt;
    if (world.windTimer <= 0) {
      if (world.windState === 'calm') {
        world.windState = 'telegraph';
        world.windTimer = 1.25;
        world.windForce = 0;
        events.push({ type: 'wind_gust', x: p.x + p.w / 2, y: p.y });
      } else if (world.windState === 'telegraph') {
        world.windState = 'blowing';
        world.windTimer = 3.1;
        world.windForce = world.windDir * 285;
      } else {
        world.windState = 'calm';
        world.windTimer = 3.8;
        world.windForce = 0;
        world.windDir = world.windDir === -1 ? 1 : -1;
      }
    }
  } else {
    world.windState = 'calm';
    world.windForce = 0;
  }

  // 3. Player timers & squash/stretch recovery
  p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  p.wallCoyoteTimer = Math.max(0, p.wallCoyoteTimer - dt);
  p.wallJumpLockTimer = Math.max(0, p.wallJumpLockTimer - dt);
  p.scaleX = damp(p.scaleX, 1, 14, dt);
  p.scaleY = damp(p.scaleY, 1, 14, dt);

  if (p.grounded) {
    p.coyoteTimer = PHYSICS.coyoteDuration;
    p.doubleJumpAvailable = p.doubleJumpUnlocked;
    p.dashAvailable = p.dashUnlocked;
    p.wallDir = 0;
    p.wallCoyoteTimer = 0;
  } else {
    p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
  }

  if (input.jumpJustPressed) {
    p.jumpBufferTimer = PHYSICS.jumpBufferDuration;
  } else {
    p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
  }

  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (moveDir !== 0 && p.dashTimer <= 0 && p.wallJumpLockTimer <= 0) {
    p.facing = moveDir > 0 ? 1 : -1;
  }

  // 4. Dash activation
  if (
    input.dashJustPressed &&
    p.dashUnlocked &&
    p.dashAvailable &&
    p.dashCooldown <= 0 &&
    p.dashTimer <= 0
  ) {
    p.dashTimer = PHYSICS.dashDuration;
    p.dashCooldown = PHYSICS.dashCooldown;
    p.dashAvailable = false;
    p.dashDirX = moveDir !== 0 ? moveDir : p.facing;
    p.facing = p.dashDirX > 0 ? 1 : -1;
    p.vx = p.dashDirX * PHYSICS.dashSpeed;
    p.vy = 0;
    p.scaleX = 1.28;
    p.scaleY = 0.78;
    world.hitstop = 0.025;
    world.trauma = Math.min(1, world.trauma + 0.18);
    events.push({ type: 'dash', x: p.x + p.w / 2, y: p.y + p.h / 2 });
  }

  // 5. Horizontal & vertical velocity update
  if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    p.vx = p.dashDirX * PHYSICS.dashSpeed;
    p.vy = 0;
    if (p.dashTimer === 0) {
      p.vx = p.dashDirX * PHYSICS.moveSpeed * 0.88;
    }
  } else {
    const accel = p.grounded
      ? p.onIce
        ? PHYSICS.iceAccel
        : PHYSICS.groundAccel
      : PHYSICS.airAccel;
    const friction = p.grounded
      ? p.onIce
        ? PHYSICS.iceFriction
        : PHYSICS.groundFriction
      : PHYSICS.airFriction;

    if (p.wallJumpLockTimer <= 0) {
      if (moveDir !== 0) {
        const targetVx = moveDir * PHYSICS.moveSpeed;
        if (p.vx < targetVx) {
          p.vx = Math.min(targetVx, p.vx + accel * dt);
        } else if (p.vx > targetVx) {
          p.vx = Math.max(targetVx, p.vx - accel * dt);
        }
      } else {
        if (Math.abs(p.vx) <= friction * dt) {
          p.vx = 0;
        } else {
          p.vx -= Math.sign(p.vx) * friction * dt;
        }
      }
    }

    // Apply blizzard wind push during blowing window
    if (world.windState === 'blowing' && world.windForce !== 0) {
      const windScale = p.grounded ? (p.onIce ? 0.65 : 0.35) : 1.0;
      p.vx += world.windForce * windScale * dt;
      p.vx = Math.max(-PHYSICS.moveSpeed * 1.45, Math.min(PHYSICS.moveSpeed * 1.45, p.vx));
    }

    // Jump execution (coyote -> wall-jump -> double-jump)
    if (p.jumpBufferTimer > 0) {
      if (p.coyoteTimer > 0) {
        p.vy = PHYSICS.jumpVelocity;
        p.grounded = false;
        p.coyoteTimer = 0;
        p.jumpBufferTimer = 0;
        p.scaleX = 0.84;
        p.scaleY = 1.18;
        events.push({ type: 'jump', x: p.x + p.w / 2, y: p.y + p.h });
      } else if (p.wallCoyoteTimer > 0 && p.wallCoyoteDir !== 0) {
        // Crisp Celeste-style Wall Jump!
        const pushDir = (-p.wallCoyoteDir) as -1 | 1;
        p.vx = pushDir * PHYSICS.wallJumpVx;
        p.vy = PHYSICS.wallJumpVy;
        p.facing = pushDir;
        p.wallCoyoteTimer = 0;
        p.wallDir = 0;
        p.wallJumpLockTimer = PHYSICS.wallJumpLockDuration;
        p.jumpBufferTimer = 0;
        p.scaleX = 0.8;
        p.scaleY = 1.22;
        events.push({
          type: 'wall_jump',
          x: pushDir > 0 ? p.x : p.x + p.w,
          y: p.y + p.h * 0.55,
        });
      } else if (p.doubleJumpUnlocked && p.doubleJumpAvailable) {
        p.vy = PHYSICS.doubleJumpVelocity;
        p.doubleJumpAvailable = false;
        p.jumpBufferTimer = 0;
        p.scaleX = 0.82;
        p.scaleY = 1.2;
        events.push({ type: 'double_jump', x: p.x + p.w / 2, y: p.y + p.h });
      }
    }

    // Variable jump height cut
    if (input.jumpJustReleased && p.vy < -120) {
      p.vy *= PHYSICS.jumpCutMultiplier;
    }

    // Sea/ballroom updrafts
    for (const u of world.chapter.updrafts) {
      if (rectsOverlap(p.x, p.y, p.w, p.h, u.x, u.y, u.w, u.h)) {
        p.vy = Math.max(-420, p.vy - u.liftForce * dt);
      }
    }

    // Gravity (with smooth wall-slide cap!)
    p.vy = Math.min(PHYSICS.maxFallSpeed, p.vy + PHYSICS.gravity * dt);
    if (!p.grounded && p.wallDir !== 0 && p.vy > PHYSICS.wallSlideMaxFallSpeed) {
      const pressingIntoWall = moveDir === p.wallDir;
      const cap = pressingIntoWall ? PHYSICS.wallSlideMaxFallSpeed : PHYSICS.wallSlideMaxFallSpeed * 1.45;
      p.vy = Math.min(p.vy, cap);
    }
  }

  // 6. Axis-separated movement & platform/gate collisions
  const wasGrounded = p.grounded;
  const prevBottom = p.y + p.h;
  const prevVy = p.vy;

  if (wasGrounded) {
    for (const plat of world.platforms) {
      if (plat.crumbleState === 'gone') continue;
      const onPlat =
        p.x + p.w > plat.prevX + 2 &&
        p.x < plat.prevX + plat.w - 2 &&
        Math.abs(prevBottom - plat.prevY) <= 4;
      if (onPlat && (plat.vx !== 0 || plat.vy !== 0)) {
        p.x += plat.x - plat.prevX;
        p.y += plat.y - plat.prevY;
        break;
      }
    }
  }

  // Horizontal pass
  p.x += p.vx * dt;
  p.x = Math.max(8, Math.min(world.chapter.width - p.w - 8, p.x));

  for (const plat of world.platforms) {
    if (plat.crumbleState === 'gone') continue;
    if (plat.h > 40 && rectsOverlap(p.x, p.y, p.w, p.h, plat.x, plat.y, plat.w, plat.h)) {
      if (p.y + p.h > plat.y + 12) {
        if (p.vx > 0) {
          p.x = plat.x - p.w;
          p.vx = 0;
        } else if (p.vx < 0) {
          p.x = plat.x + plat.w;
          p.vx = 0;
        }
      }
    }
  }

  // Gate collisions (locked blocks until switch; breakable shatters on Dash!)
  for (const gate of world.gates) {
    if (gate.open) continue;
    const expandForDash = p.dashTimer > 0 && gate.kind === 'breakable' ? 14 : 0;
    if (
      rectsOverlap(
        p.x - expandForDash,
        p.y,
        p.w + expandForDash * 2,
        p.h,
        gate.x,
        gate.y,
        gate.w,
        gate.h
      )
    ) {
      if (gate.kind === 'breakable' && p.dashTimer > 0) {
        gate.open = true;
        gate.openProgress = 1;
        world.hitstop = 0.05;
        world.trauma = Math.min(1, world.trauma + 0.36);
        events.push({
          type: 'gate_break',
          x: gate.x + gate.w / 2,
          y: gate.y + gate.h / 2,
          toastText: 'Преграда пробита рывком!',
        });
      } else {
        if (p.vx >= 0 && p.x + p.w / 2 < gate.x + gate.w / 2) {
          p.x = gate.x - p.w;
          p.vx = 0;
        } else if (p.vx <= 0) {
          p.x = gate.x + gate.w;
          p.vx = 0;
        }
      }
    }
  }

  // Vertical pass
  p.y += p.vy * dt;
  p.grounded = false;
  p.onIce = false;

  for (const plat of world.platforms) {
    if (plat.crumbleState === 'gone') continue;
    if (!rectsOverlap(p.x, p.y, p.w, p.h, plat.x, plat.y, plat.w, plat.h)) {
      continue;
    }
    const isThinLedge = plat.h <= 40;
    if (p.vy >= 0 && prevBottom <= plat.y + 18) {
      p.y = plat.y - p.h;
      if (plat.kind === 'bouncy') {
        p.vy = PHYSICS.bounceVelocity;
        p.grounded = false;
        p.doubleJumpAvailable = p.doubleJumpUnlocked;
        p.dashAvailable = p.dashUnlocked;
        p.scaleX = 0.78;
        p.scaleY = 1.26;
        world.trauma = Math.min(1, world.trauma + 0.14);
        events.push({ type: 'bounce', x: p.x + p.w / 2, y: plat.y });
      } else {
        p.vy = 0;
        p.grounded = true;
        p.onIce = plat.kind === 'ice';
        if (plat.kind === 'crumble' && plat.crumbleState === 'solid') {
          plat.crumbleState = 'shaking';
          plat.crumbleTimer = 1.15;
        }
        if (!wasGrounded && prevVy > 150) {
          p.scaleX = 1.22;
          p.scaleY = 0.78;
          events.push({ type: 'land', x: p.x + p.w / 2, y: plat.y });
        }
      }
    } else if (!isThinLedge && p.vy < 0 && p.y >= plat.y + plat.h - 20) {
      p.y = plat.y + plat.h;
      p.vy = 0;
    }
  }

  if (p.grounded) {
    p.walkDistance += Math.abs(p.vx) * dt;
    p.wallDir = 0;
  } else {
    // Detect wall adjacency for wall-slide & wall-jump against tall solid platforms (> 40px)
    let detectedWall: -1 | 0 | 1 = 0;
    const probeTop = p.y + 8;
    const probeHeight = p.h - 16;
    for (const plat of world.platforms) {
      if (plat.crumbleState === 'gone' || plat.h <= 40) continue;
      if (probeTop + probeHeight > plat.y + 4 && probeTop < plat.y + plat.h - 4) {
        if (Math.abs(p.x + p.w - plat.x) <= 3.5) {
          detectedWall = 1;
          break;
        }
        if (Math.abs(p.x - (plat.x + plat.w)) <= 3.5) {
          detectedWall = -1;
          break;
        }
      }
    }
    p.wallDir = detectedWall;
    if (detectedWall !== 0) {
      p.wallCoyoteTimer = PHYSICS.wallCoyoteDuration;
      p.wallCoyoteDir = detectedWall;
    }
  }

  // 6b. Environmental Hazards (bramble thorns, icicles, barnacles, rose thorns)
  if (p.invulnTimer <= 0 && p.dashTimer <= 0) {
    for (const hz of world.chapter.hazards) {
      const inset = 4;
      if (
        rectsOverlap(
          p.x + 3,
          p.y + 4,
          p.w - 6,
          p.h - 6,
          hz.x + inset,
          hz.y + inset,
          Math.max(4, hz.w - inset * 2),
          Math.max(4, hz.h - inset * 2)
        )
      ) {
        p.vy = -370;
        p.vx = -p.facing * 210;
        p.grounded = false;
        applyPlayerDamage(world, events, false);
        break;
      }
    }
  }

  // 7. Pit fall check
  if (p.y > world.chapter.height + 70) {
    applyPlayerDamage(world, events, true);
    if (!world.defeated) {
      p.x = p.respawnX;
      p.y = p.respawnY - 24;
      p.vx = 0;
      p.vy = 0;
      p.dashTimer = 0;
    }
    return events;
  }

  const px = p.x + p.w / 2;
  const py = p.y + p.h / 2;

  // 7b. Interactive Switches & Bells
  for (const sw of world.chapter.switches) {
    if (world.activatedSwitches.has(sw.id)) continue;
    const hitDist = sw.kind === 'bell' ? 42 : 34;
    if (Math.hypot(px - sw.x, py - sw.y) < hitDist) {
      world.activatedSwitches.add(sw.id);
      world.hitstop = 0.04;
      world.trauma = Math.min(1, world.trauma + 0.24);
      events.push({
        type: 'switch_hit',
        x: sw.x,
        y: sw.y,
        toastText: sw.label || 'Переключатель сработал!',
      });

      // Check locked gates
      for (const gate of world.gates) {
        if (gate.open || gate.kind !== 'locked' || !gate.requiredSwitchIds?.length) continue;
        const allPressed = gate.requiredSwitchIds.every((id) => world.activatedSwitches.has(id));
        if (allPressed) {
          gate.open = true;
          world.trauma = Math.min(1, world.trauma + 0.3);
          events.push({
            type: 'gate_open',
            x: gate.x + gate.w / 2,
            y: gate.y + gate.h / 2,
            toastText: 'Проход открыт!',
          });
        }
      }

      // If this switch is one of Alisa's Boss bells, advance boss phase!
      if (world.boss && !world.boss.defeated && world.boss.def.bellSwitchIds.includes(sw.id)) {
        const rungCount = world.boss.def.bellSwitchIds.filter((id) =>
          world.activatedSwitches.has(id)
        ).length;
        world.boss.stunTimer = 0.9;
        world.boss.telegraphTimer = 0;
        if (rungCount >= world.boss.def.bellSwitchIds.length) {
          world.boss.defeated = true;
          world.boss.active = false;
          world.projectiles = [];
          const bossGate = world.gates.find((g) => g.id === world.boss?.def.gateId);
          if (bossGate) bossGate.open = true;
          events.push({
            type: 'boss_defeat',
            x: world.boss.x,
            y: world.boss.y,
            dialogue: [world.boss.def.defeatLine],
          });
        } else {
          const nextIdx = rungCount % world.boss.def.perches.length;
          world.boss.perchIndex = nextIdx;
          world.boss.targetX = world.boss.def.perches[nextIdx].x;
          world.boss.targetY = world.boss.def.perches[nextIdx].y;
        }
      }
    }
  }

  // 7c. Escalating 3-Phase Alisa Boss Encounter (Act IV finale)
  if (world.boss && !world.boss.defeated) {
    const b = world.boss;
    const phase = b.def.bellSwitchIds.filter((id) => world.activatedSwitches.has(id)).length;
    if (!b.active && px >= b.def.arenaMinX) {
      b.active = true;
      events.push({
        type: 'boss_start',
        x: b.x,
        y: b.y,
        dialogue: [b.def.introLine],
      });
    } else if (b.active) {
      const moveSpeed = 5.2 + phase * 1.6;
      b.x = damp(b.x, b.targetX, moveSpeed, dt);
      b.y = damp(b.y, b.targetY, moveSpeed, dt);
      b.facing = px < b.x ? -1 : 1;

      if (b.stunTimer > 0) {
        b.stunTimer = Math.max(0, b.stunTimer - dt);
      } else if (b.telegraphTimer > 0) {
        b.telegraphTimer -= dt;
        if (b.telegraphTimer <= 0) {
          const dx = px - b.x;
          const dy = py - (b.y - 20);
          const baseAngle = Math.atan2(dy, dx);
          if (phase === 0) {
            // Phase 1: Gentle playful single yarn toss
            const speed = 175;
            world.projectiles.push({
              x: b.x,
              y: b.y - 22,
              vx: Math.cos(baseAngle) * speed,
              vy: Math.sin(baseAngle) * speed - 35,
              radius: 11,
              life: 3.4,
              kind: 'yarn',
            });
            b.attackTimer = 2.55;
          } else if (phase === 1) {
            // Phase 2: Playful wide 2-yarn arc (easy to jump between or dash through!)
            const speed = 185;
            for (const offset of [-0.26, 0.26]) {
              world.projectiles.push({
                x: b.x,
                y: b.y - 22,
                vx: Math.cos(baseAngle + offset) * speed,
                vy: Math.sin(baseAngle + offset) * speed - 35,
                radius: 11,
                life: 3.4,
                kind: 'yarn',
              });
            }
            b.attackTimer = 2.4;
          } else {
            // Phase 3: Playful 2-yarn toss + cute hop to next perch
            const speed = 195;
            for (const offset of [-0.32, 0.32]) {
              world.projectiles.push({
                x: b.x,
                y: b.y - 22,
                vx: Math.cos(baseAngle + offset) * speed,
                vy: Math.sin(baseAngle + offset) * speed - 38,
                radius: 11,
                life: 3.4,
                kind: 'yarn',
              });
            }
            const nextPerch = (b.perchIndex + 1) % b.def.perches.length;
            b.perchIndex = nextPerch;
            b.targetX = b.def.perches[nextPerch].x;
            b.targetY = b.def.perches[nextPerch].y;
            b.attackTimer = 2.25;
          }
        }
      } else {
        b.attackTimer -= dt;
        if (b.attackTimer <= 0) {
          b.telegraphTimer = 0.72;
          events.push({ type: 'telegraph', x: b.x, y: b.y - 42 });
        }
      }
    }
  }

  // 8. Checkpoints (warm lantern saves progress & restores hearts!)
  for (const cp of world.chapter.checkpoints) {
    if (
      !world.activatedCheckpoints.has(cp.id) &&
      Math.abs(px - cp.x) < 48 &&
      Math.abs(p.y + p.h - cp.y) < 76
    ) {
      world.activatedCheckpoints.add(cp.id);
      p.respawnX = cp.x - p.w / 2;
      p.respawnY = cp.y - p.h;
      p.hp = p.maxHp;
      events.push({ type: 'checkpoint', x: cp.x, y: cp.y - 36 });
    }
  }

  // 9. Collectibles: Sparks, Hearts, Dash Crystals, Polaroids
  for (const spark of world.chapter.sparks) {
    if (world.collectedSparks.has(spark.id)) continue;
    if (Math.hypot(px - spark.x, py - spark.y) < 30) {
      world.collectedSparks.add(spark.id);
      events.push({ type: 'spark', x: spark.x, y: spark.y });
    }
  }

  for (const heart of world.chapter.heartPickups) {
    if (world.collectedHearts.has(heart.id)) continue;
    if (Math.hypot(px - heart.x, py - heart.y) < 32) {
      world.collectedHearts.add(heart.id);
      p.hp = Math.min(p.maxHp, p.hp + 1);
      events.push({ type: 'heart', x: heart.x, y: heart.y });
    }
  }

  for (const crystal of world.chapter.dashCrystals) {
    if (world.crystalRespawnTimers.has(crystal.id)) continue;
    if (Math.hypot(px - crystal.x, py - crystal.y) < 34) {
      world.crystalRespawnTimers.set(crystal.id, 2.2);
      p.dashAvailable = p.dashUnlocked;
      p.doubleJumpAvailable = p.doubleJumpUnlocked;
      p.dashCooldown = 0;
      world.hitstop = 0.025;
      events.push({ type: 'dash_crystal', x: crystal.x, y: crystal.y });
    }
  }

  for (const pol of world.chapter.polaroids) {
    if (world.collectedPolaroids.has(pol.id)) continue;
    if (Math.hypot(px - pol.x, py - pol.y) < 40) {
      world.collectedPolaroids.add(pol.id);
      world.hitstop = 0.04;
      events.push({
        type: 'polaroid',
        x: pol.x,
        y: pol.y,
        photoId: pol.photoId,
        artifactName: pol.artifactName,
        storyLine: pol.storyLine,
      });
    }
  }

  // 10. NPCs
  for (const npc of world.chapter.npcs) {
    const dist = Math.hypot(px - npc.x, p.y + p.h - npc.y);
    const firstMeet = !world.talkedNpcs.has(npc.id) && dist < 58;
    const manualTalk = input.interactJustPressed && dist < 76;
    if (firstMeet || manualTalk) {
      const wasFirst = !world.talkedNpcs.has(npc.id);
      world.talkedNpcs.add(npc.id);
      let granted: 'double_jump' | 'dash' | undefined;
      if (npc.grantsAbility === 'double_jump' && !p.doubleJumpUnlocked) {
        p.doubleJumpUnlocked = true;
        p.doubleJumpAvailable = true;
        granted = 'double_jump';
      } else if (npc.grantsAbility === 'dash' && !p.dashUnlocked) {
        p.dashUnlocked = true;
        p.dashAvailable = true;
        granted = 'dash';
      }
      if (wasFirst && npc.grantsHeart) {
        p.hp = Math.min(p.maxHp, p.hp + 1);
      }
      events.push({
        type: 'npc_dialogue',
        x: npc.x,
        y: npc.y - 44,
        npcId: npc.id,
        photoId: npc.unlocksPhotoId,
        dialogue: npc.dialogue,
        abilityGranted: granted,
      });
    }
  }

  // 11. Enemies
  let activeAttackTokens = world.enemies.filter(
    (e) => e.state === 'telegraph' || e.state === 'attack'
  ).length;

  for (const e of world.enemies) {
    if (e.state === 'ko') {
      e.koTimer = Math.max(0, e.koTimer - dt);
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vy += PHYSICS.gravity * 0.75 * dt;
      continue;
    }

    e.cooldown = Math.max(0, e.cooldown - dt);
    const dx = px - (e.x + e.w / 2);
    const dy = py - (e.y + e.h / 2);

    if (e.kind === 'chaser') {
      if (e.state === 'patrol') {
        e.x += e.vx * dt;
        if (e.x <= e.minX) {
          e.x = e.minX;
          e.vx = Math.abs(e.vx);
        } else if (e.x >= e.maxX) {
          e.x = e.maxX;
          e.vx = -Math.abs(e.vx);
        }
        e.facing = e.vx >= 0 ? 1 : -1;

        if (
          Math.abs(dx) < 210 &&
          Math.abs(dy) < 48 &&
          e.cooldown <= 0 &&
          activeAttackTokens < PHYSICS.maxAttackTokens
        ) {
          e.state = 'telegraph';
          e.stateTimer = 0.38;
          e.facing = dx >= 0 ? 1 : -1;
          activeAttackTokens += 1;
          events.push({ type: 'telegraph', x: e.x + e.w / 2, y: e.y });
        }
      } else if (e.state === 'telegraph') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.state = 'attack';
          e.stateTimer = 0.65;
          e.vx = e.facing * 175;
        }
      } else if (e.state === 'attack') {
        e.stateTimer -= dt;
        e.x = Math.max(e.minX, Math.min(e.maxX, e.x + e.vx * dt));
        if (e.stateTimer <= 0 || e.x <= e.minX || e.x >= e.maxX) {
          e.state = 'patrol';
          e.cooldown = 1.6;
          e.vx = e.facing * 75;
        }
      }
    } else if (e.kind === 'bouncer') {
      if (e.state === 'patrol') {
        e.y = e.baseY;
        e.vy = 0;
        e.facing = dx >= 0 ? 1 : -1;
        if (
          Math.abs(dx) < 340 &&
          e.cooldown <= 0 &&
          activeAttackTokens < PHYSICS.maxAttackTokens
        ) {
          e.state = 'telegraph';
          e.stateTimer = 0.4;
          activeAttackTokens += 1;
          events.push({ type: 'telegraph', x: e.x + e.w / 2, y: e.y });
        }
      } else if (e.state === 'telegraph') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.state = 'attack';
          e.vy = -420;
          e.vx = e.facing * 115;
        }
      } else if (e.state === 'attack') {
        e.x = Math.max(e.minX, Math.min(e.maxX, e.x + e.vx * dt));
        e.y += e.vy * dt;
        e.vy += PHYSICS.gravity * 0.78 * dt;
        if (e.y >= e.baseY) {
          e.y = e.baseY;
          e.vy = 0;
          e.vx = 0;
          e.state = 'patrol';
          e.cooldown = 1.15;
        }
      }
    } else if (e.kind === 'cloud_kiter') {
      e.y = e.baseY + Math.sin(world.time * 2.6 + e.minX * 0.01) * 10;
      if (e.state === 'patrol') {
        e.x += e.vx * dt;
        if (e.x <= e.minX) {
          e.x = e.minX;
          e.vx = Math.abs(e.vx);
        } else if (e.x >= e.maxX) {
          e.x = e.maxX;
          e.vx = -Math.abs(e.vx);
        }
        e.facing = dx >= 0 ? 1 : -1;
        if (
          Math.abs(dx) < 260 &&
          dy > -40 &&
          dy < 280 &&
          e.cooldown <= 0 &&
          activeAttackTokens < PHYSICS.maxAttackTokens
        ) {
          e.state = 'telegraph';
          e.stateTimer = 0.55;
          activeAttackTokens += 1;
          events.push({ type: 'telegraph', x: e.x + e.w / 2, y: e.y + e.h });
        }
      } else if (e.state === 'telegraph') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          world.projectiles.push({
            x: e.x + e.w / 2,
            y: e.y + e.h,
            vx: Math.max(-75, Math.min(75, dx * 0.35)),
            vy: 230,
            radius: 8,
            life: 2.6,
            kind: 'rain',
          });
          e.state = 'patrol';
          e.cooldown = 2.1;
        }
      }
    }

    if (rectsOverlap(p.x + 3, p.y + 4, p.w - 6, p.h - 6, e.x + 3, e.y + 3, e.w - 6, e.h - 6)) {
      const stomping = p.vy > 40 && p.y + p.h - p.vy * dt <= e.y + e.h * 0.6;
      const dashing = p.dashTimer > 0;
      if (stomping || dashing) {
        e.state = 'ko';
        e.koTimer = 0.45;
        e.hitFlash = 0.14;
        e.vx = (p.facing || 1) * 140;
        e.vy = -240;
        world.hitstop = 0.045;
        world.trauma = Math.min(1, world.trauma + 0.28);
        if (stomping) {
          p.vy = PHYSICS.stompBounceVelocity;
          p.doubleJumpAvailable = p.doubleJumpUnlocked;
          p.dashAvailable = p.dashUnlocked;
          p.scaleX = 1.18;
          p.scaleY = 0.82;
        }
        events.push({ type: 'stomp', x: e.x + e.w / 2, y: e.y + e.h / 2 });
      } else if (p.invulnTimer <= 0) {
        const knockDir = px < e.x + e.w / 2 ? -1 : 1;
        p.vx = knockDir * 240;
        p.vy = -290;
        applyPlayerDamage(world, events, false);
      }
    }
  }

  world.enemies = world.enemies.filter((e) => !(e.state === 'ko' && e.koTimer <= 0));

  // 12. Projectiles (raindrops & Alisa's yarn balls)
  for (let i = world.projectiles.length - 1; i >= 0; i--) {
    const proj = world.projectiles[i];
    proj.life -= dt;
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;
    if (proj.kind === 'yarn') {
      proj.vy += 120 * dt;
    }
    if (proj.life <= 0 || proj.y > world.chapter.height) {
      world.projectiles.splice(i, 1);
      continue;
    }
    // Dashing through playful yarn pops it into sparkles!
    if (p.dashTimer > 0 && Math.hypot(px - proj.x, py - proj.y) < proj.radius + 24) {
      world.projectiles.splice(i, 1);
      events.push({ type: 'spark', x: proj.x, y: proj.y });
      continue;
    }
    if (
      p.dashTimer <= 0 &&
      p.invulnTimer <= 0 &&
      Math.hypot(px - proj.x, py - proj.y) < proj.radius + 11
    ) {
      world.projectiles.splice(i, 1);
      p.vy = -210;
      applyPlayerDamage(world, events, false);
    }
  }

  // 13. Chapter Goal check
  const goal = world.chapter.goal;
  if (Math.hypot(px - goal.x, p.y + p.h - goal.y) < 62) {
    world.completed = true;
    events.push({
      type: 'chapter_clear',
      x: goal.x,
      y: goal.y - 40,
      dialogue: goal.outroDialogue,
    });
  }

  return events;
}

function applyPlayerDamage(world: WorldState, events: SimEvent[], fromPit: boolean): void {
  const p = world.player;
  if (!fromPit && p.invulnTimer > 0) return;

  p.hp = Math.max(0, p.hp - 1);
  p.damageTaken += 1;
  p.invulnTimer = PHYSICS.invulnDuration;
  p.hitFlash = 0.16;
  world.hitstop = 0.055;
  world.trauma = Math.min(1, world.trauma + 0.45);
  events.push({ type: 'hurt', x: p.x + p.w / 2, y: p.y + p.h / 2 });

  if (p.hp <= 0) {
    world.defeated = true;
    world.defeatDelay = 0.5;
    events.push({ type: 'defeat', x: p.x + p.w / 2, y: p.y + p.h / 2 });
  }
}

export function buildHudSnapshot(world: WorldState): HudSnapshot {
  const p = world.player;
  const px = p.x + p.w / 2;
  let nearbyNpcName: string | null = null;
  for (const npc of world.chapter.npcs) {
    if (Math.hypot(px - npc.x, p.y + p.h - npc.y) < 76) {
      nearbyNpcName = npc.name;
      break;
    }
  }

  let bossProgress: HudSnapshot['bossProgress'] = null;
  if (world.boss && world.boss.active && !world.boss.defeated) {
    const current = world.boss.def.bellSwitchIds.filter((id) =>
      world.activatedSwitches.has(id)
    ).length;
    bossProgress = {
      active: true,
      current,
      total: world.boss.def.bellSwitchIds.length,
      name: world.boss.def.name,
    };
  }

  return {
    chapterIndex: world.chapter.index,
    chapterRoman: world.chapter.roman,
    chapterTitle: world.chapter.title,
    missionText: world.chapter.missionText,
    objectiveLabel: world.chapter.objectiveLabel,
    switchesActivated: world.activatedSwitches.size,
    switchesTotal: world.chapter.switches.length,
    windState: world.windState,
    windDir: world.windDir,
    hp: p.hp,
    maxHp: p.maxHp,
    sparks: world.collectedSparks.size,
    totalSparks: world.chapter.sparks.length,
    polaroidsCollected: world.collectedPolaroids.size,
    polaroidsTotal: world.chapter.polaroids.length,
    doubleJumpUnlocked: p.doubleJumpUnlocked,
    dashUnlocked: p.dashUnlocked,
    dashReady: p.dashAvailable && p.dashCooldown <= 0,
    elapsedSeconds: Math.round(world.elapsedPlayTime),
    damageTaken: p.damageTaken,
    nearbyNpcName,
    bossProgress,
  };
}
