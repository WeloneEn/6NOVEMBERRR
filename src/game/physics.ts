import type {
  ChapterDef,
  HudSnapshot,
  InputState,
  PlayerState,
  RuntimeEnemy,
  RuntimePlatform,
  SimEvent,
  WorldState,
} from './types';

export const PHYSICS = {
  gravity: 1480,
  maxFallSpeed: 760,
  moveSpeed: 280,
  groundAccel: 2200,
  groundFriction: 2100,
  iceAccel: 760,
  iceFriction: 340,
  airAccel: 1550,
  airFriction: 380,
  jumpVelocity: -575,
  doubleJumpVelocity: -525,
  bounceVelocity: -760,
  stompBounceVelocity: -460,
  jumpCutMultiplier: 0.45,
  coyoteDuration: 0.11,
  jumpBufferDuration: 0.12,
  dashSpeed: 640,
  dashDuration: 0.16,
  dashCooldown: 0.35,
  invulnDuration: 1.35,
  maxAttackTokens: 2,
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
  }));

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
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    doubleJumpUnlocked: chapter.startsWithDoubleJump,
    doubleJumpAvailable: chapter.startsWithDoubleJump,
    dashUnlocked: chapter.startsWithDash,
    dashAvailable: chapter.startsWithDash,
    dashTimer: 0,
    dashCooldown: 0,
    dashDirX: 1,
    hp: 3,
    maxHp: 3,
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
    player,
    platforms,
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

  // 1. Update moving platforms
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

  // 3. Player timers & squash/stretch recovery
  p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  p.scaleX = damp(p.scaleX, 1, 14, dt);
  p.scaleY = damp(p.scaleY, 1, 14, dt);

  if (p.grounded) {
    p.coyoteTimer = PHYSICS.coyoteDuration;
    p.doubleJumpAvailable = p.doubleJumpUnlocked;
    p.dashAvailable = p.dashUnlocked;
  } else {
    p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
  }

  if (input.jumpJustPressed) {
    p.jumpBufferTimer = PHYSICS.jumpBufferDuration;
  } else {
    p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
  }

  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (moveDir !== 0 && p.dashTimer <= 0) {
    p.facing = moveDir > 0 ? 1 : -1;
  }

  // 4. Heart Dash activation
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

    // Jump execution (coyote + buffered)
    if (p.jumpBufferTimer > 0) {
      if (p.coyoteTimer > 0) {
        p.vy = PHYSICS.jumpVelocity;
        p.grounded = false;
        p.coyoteTimer = 0;
        p.jumpBufferTimer = 0;
        p.scaleX = 0.84;
        p.scaleY = 1.18;
        events.push({ type: 'jump', x: p.x + p.w / 2, y: p.y + p.h });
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

    // Gravity
    p.vy = Math.min(PHYSICS.maxFallSpeed, p.vy + PHYSICS.gravity * dt);
  }

  // 6. Axis-separated movement & platform collisions
  const wasGrounded = p.grounded;
  const prevBottom = p.y + p.h;
  const prevVy = p.vy;

  // Carry player with moving platform if previously standing on one
  if (wasGrounded) {
    for (const plat of world.platforms) {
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
    if (plat.h > 40 && rectsOverlap(p.x, p.y, p.w, p.h, plat.x, plat.y, plat.w, plat.h)) {
      // Only block horizontally on deep solid terrain blocks, not thin jump-through ledges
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

  // Vertical pass
  p.y += p.vy * dt;
  p.grounded = false;
  p.onIce = false;

  for (const plat of world.platforms) {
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

  // 8. Checkpoints
  for (const cp of world.chapter.checkpoints) {
    if (
      !world.activatedCheckpoints.has(cp.id) &&
      Math.abs(p.x + p.w / 2 - cp.x) < 42 &&
      Math.abs(p.y + p.h - cp.y) < 70
    ) {
      world.activatedCheckpoints.add(cp.id);
      p.respawnX = cp.x - p.w / 2;
      p.respawnY = cp.y - p.h;
      events.push({ type: 'checkpoint', x: cp.x, y: cp.y - 36 });
    }
  }

  // 9. Collectibles: Sparks, Hearts, Dash Crystals, Polaroids
  const px = p.x + p.w / 2;
  const py = p.y + p.h / 2;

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
      world.crystalRespawnTimers.set(crystal.id, 2.4);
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
      });
    }
  }

  // 10. NPCs (auto-greet on first approach so abilities & story never get missed, or E to replay)
  for (const npc of world.chapter.npcs) {
    const dist = Math.hypot(px - npc.x, p.y + p.h - npc.y);
    const firstMeet = !world.talkedNpcs.has(npc.id) && dist < 56;
    const manualTalk = input.interactJustPressed && dist < 74;
    if (firstMeet || manualTalk) {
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

  // 11. Enemies (3 distinct archetypes with telegraphs & concurrent attack token cap)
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
          });
          e.state = 'patrol';
          e.cooldown = 2.1;
        }
      }
    }

    // Player vs Enemy collision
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

  // Prune finished KO enemies
  world.enemies = world.enemies.filter((e) => !(e.state === 'ko' && e.koTimer <= 0));

  // 12. Projectiles (raindrops from cloud_kiter)
  for (let i = world.projectiles.length - 1; i >= 0; i--) {
    const proj = world.projectiles[i];
    proj.life -= dt;
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;
    if (proj.life <= 0 || proj.y > world.chapter.height) {
      world.projectiles.splice(i, 1);
      continue;
    }
    if (
      p.dashTimer <= 0 &&
      p.invulnTimer <= 0 &&
      Math.hypot(px - proj.x, py - proj.y) < proj.radius + 15
    ) {
      world.projectiles.splice(i, 1);
      p.vy = -240;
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
    if (Math.hypot(px - npc.x, p.y + p.h - npc.y) < 74) {
      nearbyNpcName = npc.name;
      break;
    }
  }
  return {
    chapterIndex: world.chapter.index,
    chapterRoman: world.chapter.roman,
    chapterTitle: world.chapter.title,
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
  };
}
