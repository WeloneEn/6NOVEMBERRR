import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS } from './levels';
import { createWorld, PHYSICS, stepWorld } from './physics';
import type { InputState } from './types';

function emptyInput(): InputState {
  return {
    left: false,
    right: false,
    jumpHeld: false,
    jumpJustPressed: false,
    jumpJustReleased: false,
    dashJustPressed: false,
    interactJustPressed: false,
  };
}

test('player survives safely at spawn without input for 3 seconds', () => {
  const world = createWorld(CHAPTERS[0]);
  for (let i = 0; i < 180; i++) {
    stepWorld(world, emptyInput(), 1 / 60);
  }
  assert.equal(world.defeated, false);
  assert.equal(world.player.hp, 5);
  assert.equal(world.player.grounded, true);
});

test('coyote time allows jumping briefly after walking off a ledge', () => {
  const world = createWorld(CHAPTERS[0]);
  const ledge = world.chapter.platforms.find((p) => p.id === 'c1_step0');
  assert.ok(ledge);
  world.player.x = ledge.x + 10;
  world.player.y = ledge.y - world.player.h;
  for (let i = 0; i < 10; i++) stepWorld(world, emptyInput(), 1 / 60);
  assert.equal(world.player.grounded, true);

  // Move player just past right edge of raised ledge into open air
  world.player.x = ledge.x + ledge.w + 4;
  stepWorld(world, emptyInput(), 0.04); // airborne, within coyote window
  assert.equal(world.player.grounded, false);
  assert.ok(world.player.coyoteTimer > 0);

  const jumpInput = { ...emptyInput(), jumpHeld: true, jumpJustPressed: true };
  const events = stepWorld(world, jumpInput, 1 / 60);
  assert.ok(events.some((ev) => ev.type === 'jump'));
  assert.ok(world.player.vy < -400);
});

test('jump buffering triggers jump immediately upon landing', () => {
  const world = createWorld(CHAPTERS[0]);
  world.player.x = 120;
  world.player.y = 550; // ~16px above ground (y=620 - h=54 = 566)
  world.player.vy = 200;
  world.player.grounded = false;

  // Press jump slightly before touching ground
  stepWorld(world, { ...emptyInput(), jumpHeld: true, jumpJustPressed: true }, 0.02);
  let jumped = false;
  for (let i = 0; i < 10; i++) {
    const events = stepWorld(world, { ...emptyInput(), jumpHeld: true }, 0.02);
    if (events.some((ev) => ev.type === 'jump')) {
      jumped = true;
      break;
    }
  }
  assert.equal(jumped, true);
});

test('variable jump height cuts upward velocity when released early', () => {
  const world = createWorld(CHAPTERS[0]);
  for (let i = 0; i < 30; i++) stepWorld(world, emptyInput(), 1 / 60);

  stepWorld(world, { ...emptyInput(), jumpHeld: true, jumpJustPressed: true }, 1 / 60);
  const vyAfterTakeoff = world.player.vy;
  stepWorld(world, { ...emptyInput(), jumpHeld: false, jumpJustReleased: true }, 1 / 60);
  assert.ok(world.player.vy > vyAfterTakeoff * 0.7);
});

test('heart dash propels horizontally with zero gravity and knocks out enemies', () => {
  const world = createWorld(CHAPTERS[2]); // Chapter 3 starts with dash unlocked
  for (let i = 0; i < 30; i++) stepWorld(world, emptyInput(), 1 / 60);

  // Place enemy directly ahead of player
  const enemy = world.enemies[0];
  enemy.kind = 'chaser';
  enemy.x = world.player.x + 48;
  enemy.y = world.player.y + 10;
  enemy.minX = world.player.x - 20;
  enemy.maxX = world.player.x + 200;

  const dashEvents = stepWorld(world, { ...emptyInput(), right: true, dashJustPressed: true }, 1 / 60);
  assert.ok(dashEvents.some((ev) => ev.type === 'dash'));
  assert.equal(world.player.vy, 0);

  // Advance past hitstop and into enemy
  let stomped = false;
  for (let i = 0; i < 12; i++) {
    const evs = stepWorld(world, { ...emptyInput(), right: true }, 1 / 60);
    if (evs.some((ev) => ev.type === 'stomp')) {
      stomped = true;
      break;
    }
  }
  assert.equal(stomped, true);
  assert.equal(enemy.state, 'ko');
});

test('defeat triggers cleanly when hp reaches zero without hidden floor', () => {
  const world = createWorld(CHAPTERS[0]);
  world.player.hp = 1;
  world.player.y = world.chapter.height + 90; // fall into pit
  const events = stepWorld(world, emptyInput(), 1 / 60);
  assert.equal(world.player.hp, 0);
  assert.equal(world.defeated, true);
  assert.ok(events.some((ev) => ev.type === 'defeat'));
});

test('approaching NPC unlocks ability and reaching goal clears chapter', () => {
  const world = createWorld(CHAPTERS[0]);
  const boyNpc = world.chapter.npcs.find((n) => n.grantsAbility === 'double_jump');
  assert.ok(boyNpc);
  world.player.x = boyNpc.x - 10;
  world.player.y = boyNpc.y - PHYSICS.playerHeight;
  const npcEvents = stepWorld(world, emptyInput(), 1 / 60);
  assert.equal(world.player.doubleJumpUnlocked, true);
  assert.ok(npcEvents.some((ev) => ev.type === 'npc_dialogue' && ev.abilityGranted === 'double_jump'));

  // Move to chapter goal
  world.player.x = world.chapter.goal.x - 10;
  world.player.y = world.chapter.goal.y - PHYSICS.playerHeight;
  const goalEvents = stepWorld(world, emptyInput(), 1 / 60);
  assert.equal(world.completed, true);
  assert.ok(goalEvents.some((ev) => ev.type === 'chapter_clear'));
});

test('all 4 chapters survive safely at spawn and reference valid photos', async () => {
  const { MEMORY_PHOTOS } = await import('./storyData');
  const photoIds = new Set(MEMORY_PHOTOS.map((p) => p.id));
  assert.equal(CHAPTERS.length, 4);
  for (const ch of CHAPTERS) {
    const world = createWorld(ch);
    for (let i = 0; i < 180; i++) {
      stepWorld(world, emptyInput(), 1 / 60);
    }
    assert.equal(world.defeated, false, `Chapter ${ch.title} should survive idle at spawn`);
    assert.equal(world.player.hp, 5);
    assert.equal(ch.hazards.length, 0, `Chapter ${ch.title} should have zero frustrating spikes`);
    assert.equal(Boolean(ch.windEnabled), false, `Chapter ${ch.title} should not push player with blizzard wind`);
    assert.equal(
      ch.props.some((p) => p.kind === 'novoselye_banner'),
      false,
      `Chapter ${ch.title} should not show the developer billboard`
    );
    for (const pol of ch.polaroids) {
      assert.ok(photoIds.has(pol.photoId), `Missing polaroid photo ${pol.photoId}`);
    }
    for (const npc of ch.npcs) {
      for (const line of npc.dialogue) {
        if (line.photoId) {
          assert.ok(photoIds.has(line.photoId), `Missing NPC photo ${line.photoId}`);
        }
      }
    }
  }
});

test('locked gate blocks player until switch is hit, then opens cleanly', () => {
  const world = createWorld(CHAPTERS[0]);
  const lockedGate = world.gates.find((g) => g.kind === 'locked');
  assert.ok(lockedGate && lockedGate.requiredSwitchIds && lockedGate.requiredSwitchIds.length > 0);

  // Walking into locked gate stops the player
  world.player.x = lockedGate.x - world.player.w - 2;
  world.player.y = lockedGate.y + lockedGate.h - world.player.h;
  world.player.grounded = true;
  for (let i = 0; i < 15; i++) {
    stepWorld(world, { ...emptyInput(), right: true }, 1 / 60);
  }
  assert.ok(world.player.x + world.player.w <= lockedGate.x + 1);
  assert.equal(lockedGate.open, false);

  // Trigger all required switches
  let openedEvent = false;
  for (const swId of lockedGate.requiredSwitchIds) {
    const sw = world.chapter.switches.find((s) => s.id === swId);
    assert.ok(sw);
    world.player.x = sw.x - world.player.w / 2;
    world.player.y = sw.y - world.player.h / 2;
    world.hitstop = 0;
    const evs = stepWorld(world, emptyInput(), 1 / 60);
    if (evs.some((e) => e.type === 'gate_open')) openedEvent = true;
  }
  assert.equal(lockedGate.open, true);
  assert.equal(openedEvent, true);
});

test('dash-breakable gate blocks walking player and shatters on Heart Dash', () => {
  const world = createWorld(CHAPTERS[2]); // Chapter 3 has dash unlocked & breakable gate
  const breakGate = world.gates.find((g) => g.kind === 'breakable');
  assert.ok(breakGate);

  // Walking cannot break it
  world.player.x = breakGate.x - world.player.w - 4;
  world.player.y = breakGate.y + breakGate.h - world.player.h;
  world.player.grounded = true;
  for (let i = 0; i < 10; i++) {
    stepWorld(world, { ...emptyInput(), right: true }, 1 / 60);
  }
  assert.equal(breakGate.open, false);

  // Dash shatters it (may happen on the very first dash frame)
  const firstEvs = stepWorld(world, { ...emptyInput(), right: true, dashJustPressed: true }, 1 / 60);
  let broke = firstEvs.some((e) => e.type === 'gate_break');
  for (let i = 0; i < 12 && !broke; i++) {
    const evs = stepWorld(world, { ...emptyInput(), right: true }, 1 / 60);
    if (evs.some((e) => e.type === 'gate_break')) {
      broke = true;
      break;
    }
  }
  assert.equal(broke, true);
  assert.equal(breakGate.open, true);
});

test('crumbling platform shakes on landing, vanishes, and respawns', () => {
  const chWithCrumble = CHAPTERS.find((c) => c.platforms.some((p) => p.kind === 'crumble'));
  assert.ok(chWithCrumble);
  const world = createWorld(chWithCrumble);
  const crumbleIdx = world.platforms.findIndex((p) => p.kind === 'crumble');
  assert.ok(crumbleIdx >= 0);
  const getState = () => world.platforms[crumbleIdx].crumbleState;
  assert.equal(getState(), 'solid');

  // Drop player onto the crumbling platform
  const target = world.platforms[crumbleIdx];
  world.player.x = target.x + 12;
  world.player.y = target.y - world.player.h - 4;
  world.player.vy = 120;
  world.player.grounded = false;
  for (let i = 0; i < 10; i++) {
    stepWorld(world, emptyInput(), 1 / 60);
    if (getState() === 'shaking') break;
  }
  assert.equal(getState(), 'shaking');

  // Advance ~1.3s -> platform disappears (cozy 1.15s shake window)
  for (let i = 0; i < 82; i++) {
    world.player.y = 0;
    world.player.vy = 0;
    stepWorld(world, emptyInput(), 1 / 60);
  }
  assert.equal(getState(), 'gone');

  // Advance ~2.0s -> platform respawns solid
  for (let i = 0; i < 130; i++) {
    world.player.y = 0;
    world.player.vy = 0;
    stepWorld(world, emptyInput(), 1 / 60);
  }
  assert.equal(getState(), 'solid');
});

test('Act IV Alisa boss activates in arena and ringing 3 bells defeats her and opens gate', () => {
  const world = createWorld(CHAPTERS[3]);
  assert.ok(world.boss);
  assert.equal(world.boss.active, false);

  // Enter boss arena
  world.player.x = world.boss.def.arenaMinX + 20;
  world.player.y = 500;
  const startEvs = stepWorld(world, emptyInput(), 1 / 60);
  assert.equal(world.boss.active, true);
  assert.ok(startEvs.some((e) => e.type === 'boss_start'));

  // Ring all 3 golden bells
  let defeatedEvent = false;
  for (const bellId of world.boss.def.bellSwitchIds) {
    const bell = world.chapter.switches.find((s) => s.id === bellId);
    assert.ok(bell);
    world.hitstop = 0;
    world.player.x = bell.x - world.player.w / 2;
    world.player.y = bell.y - world.player.h / 2;
    const evs = stepWorld(world, emptyInput(), 1 / 60);
    if (evs.some((e) => e.type === 'boss_defeat')) defeatedEvent = true;
  }
  assert.equal(world.boss.defeated, true);
  assert.equal(defeatedEvent, true);
  const bossGate = world.gates.find((g) => g.id === world.boss?.def.gateId);
  assert.ok(bossGate && bossGate.open === true);
});

test('wall-slide caps descent speed and wall-jump launches cleanly away from wall', () => {
  const world = createWorld(CHAPTERS[0]);
  const wall = world.platforms.find((p) => p.id === 'c1_wall_l');
  assert.ok(wall);

  // Position player airborne right against left side of wall falling fast
  world.player.x = wall.x - world.player.w;
  world.player.y = wall.y + 40;
  world.player.vy = 260;
  world.player.grounded = false;

  // Step while holding right toward the wall -> detects wallDir = 1 & caps descent
  stepWorld(world, { ...emptyInput(), right: true }, 1 / 60);
  assert.equal(world.player.wallDir, 1);
  assert.ok(world.player.wallCoyoteTimer > 0);

  // Press jump -> executes crisp wall jump pushing left & upward!
  const evs = stepWorld(world, { ...emptyInput(), jumpHeld: true, jumpJustPressed: true }, 1 / 60);
  assert.ok(evs.some((e) => e.type === 'wall_jump'));
  assert.ok(world.player.vx < -200);
  assert.ok(world.player.vy < -450);
});

test('checkpoints restore all 5 hearts to keep gameplay cozy', () => {
  const world = createWorld(CHAPTERS[0]);
  const cp = world.chapter.checkpoints[0];
  assert.ok(cp);
  world.player.hp = 2;
  world.player.x = cp.x - world.player.w / 2;
  world.player.y = cp.y - world.player.h;
  const evs = stepWorld(world, emptyInput(), 1 / 60);
  assert.ok(evs.some((e) => e.type === 'checkpoint'));
  assert.equal(world.player.hp, 5);
});

test('dashing pops playful yarn balls into sparkles with zero damage', () => {
  const world = createWorld(CHAPTERS[3]);
  world.player.x = 200;
  world.player.y = 540;
  world.player.grounded = true;
  world.projectiles.push({
    x: 245,
    y: 565,
    vx: -40,
    vy: 0,
    radius: 11,
    life: 3,
    kind: 'yarn',
  });

  const firstEvs = stepWorld(world, { ...emptyInput(), right: true, dashJustPressed: true }, 1 / 60);
  let popped = firstEvs.some((e) => e.type === 'spark');
  for (let i = 0; i < 8 && !popped; i++) {
    const evs = stepWorld(world, { ...emptyInput(), right: true }, 1 / 60);
    if (evs.some((e) => e.type === 'spark')) popped = true;
  }
  assert.equal(popped, true);
  assert.equal(world.player.hp, 5);
  assert.equal(world.projectiles.length, 0);
});


