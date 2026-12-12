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
  assert.equal(world.player.hp, 3);
  assert.equal(world.player.grounded, true);
});

test('coyote time allows jumping briefly after walking off a ledge', () => {
  const world = createWorld(CHAPTERS[0]);
  // Land player on platform 0
  for (let i = 0; i < 30; i++) stepWorld(world, emptyInput(), 1 / 60);
  assert.equal(world.player.grounded, true);

  // Move player just past right edge of c1_p0 (x=460)
  world.player.x = 465;
  stepWorld(world, emptyInput(), 0.04); // airborne, within 0.11s coyote window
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
