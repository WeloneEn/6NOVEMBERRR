import { drawCharacterSprite, drawEnemySprite } from './sprites';
import type { ChapterTheme, SimEvent, WorldState } from './types';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'circle' | 'heart' | 'leaf' | 'snow' | 'petal';
  rot: number;
  vrot: number;
}

const POOL_SIZE = 240;

export class GameRenderer {
  private particles: Particle[];
  private cursor = 0;
  private camX = 0;
  private camY = 0;
  private ambientTimer = 0;

  constructor() {
    this.particles = Array.from({ length: POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4,
      life: 0,
      maxLife: 1,
      color: '#ffffff',
      kind: 'circle',
      rot: 0,
      vrot: 0,
    }));
  }

  public resetCamera(world: WorldState, viewW: number, viewH: number): void {
    this.camX = Math.max(0, Math.min(world.chapter.width - viewW, world.player.x - viewW * 0.35));
    this.camY = Math.max(0, Math.min(world.chapter.height - viewH, world.player.y - viewH * 0.55));
  }

  private spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    life: number,
    color: string,
    kind: Particle['kind'] = 'circle'
  ): void {
    const p = this.particles[this.cursor];
    this.cursor = (this.cursor + 1) % POOL_SIZE;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.size = size;
    p.life = life;
    p.maxLife = life;
    p.color = color;
    p.kind = kind;
    p.rot = Math.random() * Math.PI * 2;
    p.vrot = (Math.random() - 0.5) * 4;
  }

  public handleEvent(ev: SimEvent): void {
    switch (ev.type) {
      case 'jump':
        for (let i = 0; i < 6; i++) {
          this.spawnParticle(
            ev.x + (Math.random() - 0.5) * 16,
            ev.y,
            (Math.random() - 0.5) * 90,
            -20 - Math.random() * 50,
            3.5 + Math.random() * 2.5,
            0.35,
            '#f4e2c6'
          );
        }
        break;
      case 'double_jump':
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2;
          this.spawnParticle(
            ev.x,
            ev.y,
            Math.cos(ang) * 95,
            Math.sin(ang) * 45,
            4.5,
            0.42,
            '#ffd89b',
            'petal'
          );
        }
        break;
      case 'dash':
        for (let i = 0; i < 14; i++) {
          this.spawnParticle(
            ev.x + (Math.random() - 0.5) * 14,
            ev.y + (Math.random() - 0.5) * 24,
            (Math.random() - 0.5) * 140,
            (Math.random() - 0.5) * 90,
            5 + Math.random() * 3,
            0.48,
            i % 2 === 0 ? '#f9a8c9' : '#ffe5a3',
            'heart'
          );
        }
        break;
      case 'land':
        for (let i = 0; i < 5; i++) {
          this.spawnParticle(
            ev.x + (Math.random() - 0.5) * 18,
            ev.y - 2,
            (Math.random() - 0.5) * 110,
            -15 - Math.random() * 30,
            3,
            0.28,
            '#e7d9c4'
          );
        }
        break;
      case 'bounce':
        for (let i = 0; i < 10; i++) {
          this.spawnParticle(
            ev.x + (Math.random() - 0.5) * 32,
            ev.y,
            (Math.random() - 0.5) * 130,
            -80 - Math.random() * 140,
            5,
            0.55,
            '#f2a65a',
            'leaf'
          );
        }
        break;
      case 'spark':
        for (let i = 0; i < 7; i++) {
          const ang = Math.random() * Math.PI * 2;
          this.spawnParticle(
            ev.x,
            ev.y,
            Math.cos(ang) * 80,
            Math.sin(ang) * 80,
            4,
            0.4,
            '#ffd166',
            'heart'
          );
        }
        break;
      case 'heart':
      case 'polaroid':
      case 'checkpoint':
      case 'chapter_clear':
        for (let i = 0; i < 20; i++) {
          const ang = (i / 20) * Math.PI * 2;
          const spd = 70 + Math.random() * 110;
          this.spawnParticle(
            ev.x,
            ev.y,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd - 40,
            5.5,
            0.75,
            i % 2 === 0 ? '#ff8fab' : '#ffd166',
            'heart'
          );
        }
        break;
      case 'stomp':
        for (let i = 0; i < 14; i++) {
          const ang = Math.random() * Math.PI * 2;
          this.spawnParticle(
            ev.x,
            ev.y,
            Math.cos(ang) * 130,
            Math.sin(ang) * 130,
            5,
            0.48,
            '#ffe5ec',
            'heart'
          );
        }
        break;
      case 'hurt':
        for (let i = 0; i < 16; i++) {
          const ang = Math.random() * Math.PI * 2;
          this.spawnParticle(
            ev.x,
            ev.y,
            Math.cos(ang) * 150,
            Math.sin(ang) * 150,
            4.5,
            0.45,
            '#ff6b6b'
          );
        }
        break;
      default:
        break;
    }
  }

  public tickParticles(dt: number, theme: ChapterTheme, camX: number, viewW: number, camY: number): void {
    this.ambientTimer += dt;
    const spawnInterval = theme === 'winter' ? 0.08 : 0.14;
    if (this.ambientTimer >= spawnInterval) {
      this.ambientTimer = 0;
      const sx = camX + Math.random() * (viewW + 180) - 40;
      const sy = camY - 12;
      if (theme === 'autumn') {
        const colors = ['#e07a5f', '#f2a65a', '#d95d39', '#e9c46a'];
        this.spawnParticle(
          sx,
          sy,
          -28 - Math.random() * 25,
          42 + Math.random() * 30,
          6,
          6.5,
          colors[Math.floor(Math.random() * colors.length)],
          'leaf'
        );
      } else if (theme === 'winter') {
        this.spawnParticle(
          sx,
          sy,
          -18 + Math.random() * 14,
          45 + Math.random() * 35,
          3 + Math.random() * 2.5,
          6.5,
          'rgba(244, 248, 255, 0.85)',
          'snow'
        );
      } else if (theme === 'sea') {
        this.spawnParticle(
          sx,
          sy + Math.random() * 300,
          -35,
          12,
          3.2,
          4.5,
          'rgba(255, 255, 255, 0.55)',
          'circle'
        );
      } else {
        this.spawnParticle(
          sx,
          sy,
          -15 + Math.random() * 20,
          32 + Math.random() * 25,
          5.5,
          6.5,
          Math.random() > 0.5 ? '#f6b8d8' : '#ffe6a7',
          'petal'
        );
      }
    }

    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      if (p.kind === 'leaf' || p.kind === 'petal') {
        p.x += Math.sin(p.life * 3.5 + p.rot) * 18 * dt;
      }
    }
  }

  public renderTitleScene(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    dt: number
  ): void {
    this.tickParticles(dt, 'autumn', 0, w, 0);
    this.drawBackdrop(ctx, 'autumn', w, h, time * 14, time);

    // Calm foreground park ground terrace on right-lower side
    const groundY = Math.round(h * 0.77);
    const groundGrad = ctx.createLinearGradient(0, groundY, 0, h);
    groundGrad.addColorStop(0, '#36262a');
    groundGrad.addColorStop(0.14, '#24181e');
    groundGrad.addColorStop(1, '#130c14');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, groundY, w, h - groundY);

    // Golden autumn carpet strip
    ctx.fillStyle = '#c46a42';
    ctx.fillRect(0, groundY, w, 6);

    // Warm antique streetlamp on right third framing the couple & two cats
    const sceneX = Math.round(w * 0.74);
    this.drawStreetLamp(ctx, sceneX + 68, groundY, time);

    // Couple + Two Cats resting under the November streetlamp
    drawCharacterSprite(ctx, 'husband_groom', sceneX + 20, groundY, -1, time, 0, 1.72, 1.72);
    drawCharacterSprite(ctx, 'wife_casual', sceneX - 28, groundY, 1, time, 0, 1.72, 1.72);
    drawCharacterSprite(ctx, 'kitten', sceneX - 92, groundY, 1, time, 0, 1.42, 1.42);
    drawCharacterSprite(ctx, 'calico', sceneX + 98, groundY, -1, time, 0, 1.42, 1.42);

    // Floating heart spark between the couple
    const heartY = groundY - 122 + Math.sin(time * 2.5) * 5;
    this.drawHeartShape(ctx, sceneX - 4, heartY, 10, '#ff9ebb');

    // Ambient falling autumn leaves
    this.drawParticles(ctx, 0, 0);

    // Subtle warm vignette darkening left negative space slightly for crisp title legibility
    const leftScrim = ctx.createLinearGradient(0, 0, w * 0.65, 0);
    leftScrim.addColorStop(0, 'rgba(14, 10, 20, 0.74)');
    leftScrim.addColorStop(0.68, 'rgba(14, 10, 20, 0.36)');
    leftScrim.addColorStop(1, 'rgba(14, 10, 20, 0)');
    ctx.fillStyle = leftScrim;
    ctx.fillRect(0, 0, w, h);
  }

  public renderWorld(
    ctx: CanvasRenderingContext2D,
    world: WorldState,
    w: number,
    h: number,
    dt: number
  ): void {
    const p = world.player;
    const lookAhead = p.facing * 75;
    const targetCamX = Math.max(
      0,
      Math.min(Math.max(0, world.chapter.width - w), p.x + lookAhead - w * 0.42)
    );
    const targetCamY = Math.max(
      0,
      Math.min(Math.max(0, world.chapter.height - h), p.y - h * 0.56)
    );
    const follow = 1 - Math.exp(-7.5 * dt);
    this.camX += (targetCamX - this.camX) * follow;
    this.camY += (targetCamY - this.camY) * follow;

    // Trauma-squared screen shake
    const shakeMag = world.trauma * world.trauma * 14;
    const shakeX = (Math.random() - 0.5) * 2 * shakeMag;
    const shakeY = (Math.random() - 0.5) * 2 * shakeMag;

    this.tickParticles(dt, world.chapter.theme, this.camX, w, this.camY);

    // 1. Multi-plane parallax backdrop
    this.drawBackdrop(ctx, world.chapter.theme, w, h, this.camX, world.time);

    ctx.save();
    ctx.translate(-Math.round(this.camX + shakeX), -Math.round(this.camY + shakeY));

    // 2. Wind Updraft columns
    for (const u of world.chapter.updrafts) {
      const grad = ctx.createLinearGradient(u.x, u.y + u.h, u.x, u.y);
      grad.addColorStop(0, 'rgba(215, 240, 255, 0.22)');
      grad.addColorStop(1, 'rgba(215, 240, 255, 0.02)');
      ctx.fillStyle = grad;
      ctx.fillRect(u.x, u.y, u.w, u.h);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const lx = u.x + 22 + i * ((u.w - 44) / 3);
        const offset = ((world.time * 220 + i * 110) % u.h);
        const ly = u.y + u.h - offset;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + Math.sin(world.time * 5 + i) * 5, ly - 38);
        ctx.stroke();
      }
    }

    // 3. Platforms
    for (const plat of world.platforms) {
      this.drawPlatform(ctx, plat, world.chapter.theme, world.time);
    }

    // 4. Checkpoints (warm family lanterns)
    for (const cp of world.chapter.checkpoints) {
      const lit = world.activatedCheckpoints.has(cp.id);
      this.drawCheckpointLantern(ctx, cp.x, cp.y, lit, world.time);
    }

    // 5. Collectibles: Sparks, Heart Pickups, Dash Crystals, Polaroids
    for (const spark of world.chapter.sparks) {
      if (world.collectedSparks.has(spark.id)) continue;
      const bob = Math.sin(world.time * 4 + spark.x * 0.03) * 4;
      this.drawSpark(ctx, spark.x, spark.y + bob, world.time);
    }

    for (const heart of world.chapter.heartPickups) {
      if (world.collectedHearts.has(heart.id)) continue;
      const bob = Math.sin(world.time * 3.2 + heart.x) * 4;
      this.drawHeartShape(ctx, heart.x, heart.y + bob, 11, '#ff7096');
    }

    for (const dc of world.chapter.dashCrystals) {
      const cooling = world.crystalRespawnTimers.has(dc.id);
      const bob = Math.sin(world.time * 3.8 + dc.x * 0.02) * 4;
      this.drawDashCrystal(ctx, dc.x, dc.y + bob, cooling);
    }

    for (const pol of world.chapter.polaroids) {
      if (world.collectedPolaroids.has(pol.id)) continue;
      const bob = Math.sin(world.time * 2.8 + pol.x * 0.02) * 5;
      this.drawPolaroidPickup(ctx, pol.x, pol.y + bob, world.time);
    }

    // 6. NPCs
    for (const npc of world.chapter.npcs) {
      drawCharacterSprite(ctx, npc.appearance, npc.x, npc.y, npc.facing, world.time);
      const dist = Math.hypot(p.x + p.w / 2 - npc.x, p.y + p.h - npc.y);
      if (!world.talkedNpcs.has(npc.id) || dist < 85) {
        const bubbleY = npc.y - (npc.appearance === 'family_group' ? 76 : 64) + Math.sin(world.time * 4) * 3;
        ctx.fillStyle = 'rgba(26, 18, 34, 0.85)';
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(npc.x - 42, bubbleY - 14, 84, 22, 11);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff5e4';
        ctx.font = '600 11px Manrope, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(dist < 85 ? 'E · Поговорить' : npc.name, npc.x, bubbleY + 1);
      }
    }

    // 7. Chapter Goal Monument (Rotunda / Streetlamp / Ballroom Arch + Partner)
    this.drawChapterGoal(ctx, world);

    // 8. Enemies & Raindrop Projectiles
    for (const e of world.enemies) {
      drawEnemySprite(ctx, e, world.time);
    }
    for (const proj of world.projectiles) {
      ctx.fillStyle = '#8ecae6';
      ctx.strokeStyle = '#023047';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 9. Player (Wife protagonist)
    const blinkHide = p.invulnTimer > 0 && Math.floor(world.time * 18) % 2 === 0;
    if (!blinkHide) {
      // Subtle dash aura trail
      if (p.dashTimer > 0) {
        ctx.save();
        ctx.globalAlpha = 0.35;
        drawCharacterSprite(
          ctx,
          world.chapter.wifeOutfit,
          p.x + p.w / 2 - p.dashDirX * 18,
          p.y + p.h,
          p.facing,
          world.time,
          p.walkDistance,
          p.scaleX,
          p.scaleY,
          0.1
        );
        ctx.restore();
      }
      drawCharacterSprite(
        ctx,
        world.chapter.wifeOutfit,
        p.x + p.w / 2,
        p.y + p.h,
        p.facing,
        world.time,
        p.walkDistance,
        p.scaleX,
        p.scaleY,
        p.hitFlash
      );
    }

    ctx.restore();

    // 10. Foreground particles
    this.drawParticles(ctx, this.camX + shakeX, this.camY + shakeY);

    // 11. Critical low HP peripheral warm-crimson vignette
    if (p.hp === 1) {
      const pulse = 0.14 + Math.sin(world.time * 5) * 0.06;
      const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.7);
      vig.addColorStop(0, 'rgba(180, 28, 56, 0)');
      vig.addColorStop(1, `rgba(180, 28, 56, ${pulse})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  }

  private drawBackdrop(
    ctx: CanvasRenderingContext2D,
    theme: ChapterTheme,
    w: number,
    h: number,
    camX: number,
    time: number
  ): void {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (theme === 'autumn') {
      sky.addColorStop(0, '#191428');
      sky.addColorStop(0.5, '#3b243b');
      sky.addColorStop(0.84, '#7c4146');
      sky.addColorStop(1, '#ba6d50');
    } else if (theme === 'winter') {
      sky.addColorStop(0, '#0a1020');
      sky.addColorStop(0.55, '#15223d');
      sky.addColorStop(1, '#26395c');
    } else if (theme === 'sea') {
      sky.addColorStop(0, '#6e8ea8');
      sky.addColorStop(0.45, '#b6cad8');
      sky.addColorStop(0.68, '#e3e8ec');
      sky.addColorStop(1, '#7c99ab');
    } else {
      // Dreamy violet-pink wedding waltz clouds (exact Photo 3 palette!)
      sky.addColorStop(0, '#190f2e');
      sky.addColorStop(0.45, '#461c69');
      sky.addColorStop(0.78, '#933b9f');
      sky.addColorStop(1, '#e686d8');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Stars / twinkling lights in night themes
    if (theme === 'autumn' || theme === 'winter' || theme === 'waltz') {
      for (let i = 0; i < 42; i++) {
        const sx = ((i * 197 - camX * 0.06) % (w + 40) + w + 40) % (w + 40) - 20;
        const sy = (i * 83) % (h * 0.52);
        const alpha = 0.25 + 0.55 * Math.abs(Math.sin(time * 1.4 + i));
        ctx.fillStyle = `rgba(255, 244, 214, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3 === 0 ? 1.8 : 1.1), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (theme === 'autumn') {
      // Warm November crescent moon
      ctx.fillStyle = '#fde6b6';
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.19, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#251a30';
      ctx.beginPath();
      ctx.arc(w * 0.82 - 11, h * 0.19 - 5, 31, 0, Math.PI * 2);
      ctx.fill();

      // Parallax autumn park hills & silhouette trees
      this.drawParallaxHills(ctx, w, h, camX * 0.15, h * 0.72, '#2d1c2e', 38);
      this.drawParallaxTrees(ctx, w, h, camX * 0.3, h * 0.78, '#201322', '#8f3f42');
    } else if (theme === 'winter') {
      // Tall illuminated landmark tower & winter square skyline (matching Photo 5!)
      const towerX = w * 0.56 - ((camX * 0.12) % 360);
      ctx.fillStyle = '#2a344c';
      ctx.fillRect(towerX, h * 0.12, 96, h * 0.72);
      ctx.fillStyle = 'rgba(240, 245, 255, 0.22)';
      ctx.fillRect(towerX + 8, h * 0.14, 18, h * 0.65);
      ctx.fillRect(towerX + 70, h * 0.14, 18, h * 0.65);
      // Illuminated vertical window strip
      ctx.fillStyle = 'rgba(255, 232, 178, 0.55)';
      for (let row = 0; row < 18; row++) {
        ctx.fillRect(towerX + 36, h * 0.16 + row * 22, 24, 9);
      }

      // Festive golden holiday garlands across the night square
      ctx.strokeStyle = 'rgba(255, 214, 128, 0.45)';
      ctx.lineWidth = 1.6;
      const span = 260;
      const offset = -((camX * 0.28) % span);
      for (let gx = offset - span; gx < w + span; gx += span) {
        ctx.beginPath();
        ctx.moveTo(gx, h * 0.58);
        ctx.quadraticCurveTo(gx + span / 2, h * 0.66, gx + span, h * 0.58);
        ctx.stroke();
        for (let b = 1; b <= 5; b++) {
          const t = b / 6;
          const bx = gx + span * t;
          const by = h * 0.58 + Math.sin(t * Math.PI) * (h * 0.04);
          ctx.fillStyle = b % 2 === 0 ? '#ffe08a' : '#fff4d4';
          ctx.beginPath();
          ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      this.drawParallaxHills(ctx, w, h, camX * 0.2, h * 0.78, '#1b2844', 24);
    } else if (theme === 'sea') {
      // Wide calm sea horizon (matching Photo 8!)
      const seaY = Math.round(h * 0.56);
      const seaGrad = ctx.createLinearGradient(0, seaY, 0, h);
      seaGrad.addColorStop(0, '#8ba6b8');
      seaGrad.addColorStop(0.5, '#6a879c');
      seaGrad.addColorStop(1, '#4c677c');
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, seaY, w, h - seaY);

      // Distant coastline
      ctx.fillStyle = 'rgba(130, 152, 168, 0.55)';
      ctx.beginPath();
      ctx.moveTo(0, seaY);
      ctx.quadraticCurveTo(w * 0.35, seaY - 16, w * 0.7, seaY - 6);
      ctx.lineTo(w, seaY);
      ctx.closePath();
      ctx.fill();

      // Gentle sun shimmer lines on water
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 16; i++) {
        const rx = ((i * 150 - camX * 0.14) % (w + 160) + w + 160) % (w + 160) - 80;
        const ry = seaY + 18 + (i % 5) * 28;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + 42 + Math.sin(time * 2 + i) * 10, ry);
        ctx.stroke();
      }

      // Distant white stone rotunda silhouettes on parallax cliff
      const colSpan = 340;
      const colOff = -((camX * 0.22) % colSpan);
      ctx.fillStyle = 'rgba(242, 240, 236, 0.35)';
      for (let cx = colOff - colSpan; cx < w + colSpan; cx += colSpan) {
        ctx.fillRect(cx + 80, seaY - 70, 14, 70);
        ctx.fillRect(cx + 128, seaY - 70, 14, 70);
        ctx.fillRect(cx + 72, seaY - 78, 78, 10);
      }
    } else {
      // Violet-pink wedding smoke clouds drifting gently at bottom (Photo 3!)
      for (let i = 0; i < 8; i++) {
        const cx = ((i * 250 - camX * 0.18 + time * 12) % (w + 320) + w + 320) % (w + 320) - 160;
        const cy = h * 0.79 + Math.sin(i * 1.4 + time * 0.8) * 26;
        ctx.fillStyle = 'rgba(255, 198, 248, 0.12)';
        ctx.beginPath();
        ctx.arc(cx, cy, 130, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 214, 248, 0.14)';
        ctx.beginPath();
        ctx.arc(cx, cy, 78, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle ballroom chandelier glow beams
      const beamSpan = 380;
      const beamOff = -((camX * 0.2) % beamSpan);
      ctx.fillStyle = 'rgba(255, 224, 178, 0.10)';
      for (let bx = beamOff - beamSpan; bx < w + beamSpan; bx += beamSpan) {
        ctx.beginPath();
        ctx.moveTo(bx - 18, 0);
        ctx.lineTo(bx + 18, 0);
        ctx.lineTo(bx + 90, h * 0.72);
        ctx.lineTo(bx - 90, h * 0.72);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  private drawParallaxHills(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    scroll: number,
    baseY: number,
    color: string,
    amp: number
  ): void {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 40; x += 40) {
      const wx = x + scroll;
      const y = baseY + Math.sin(wx * 0.004) * amp + Math.cos(wx * 0.009) * (amp * 0.45);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  private drawParallaxTrees(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    scroll: number,
    baseY: number,
    trunkColor: string,
    canopyColor: string
  ): void {
    const span = 190;
    const offset = -(scroll % span);
    for (let tx = offset - span; tx < w + span; tx += span) {
      ctx.fillStyle = trunkColor;
      ctx.fillRect(tx + 40, baseY - 95, 12, h - baseY + 95);
      ctx.fillStyle = canopyColor;
      ctx.beginPath();
      ctx.arc(tx + 46, baseY - 104, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tx + 21, baseY - 88, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tx + 71, baseY - 88, 24, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawStreetLamp(ctx: CanvasRenderingContext2D, x: number, groundY: number, time: number): void {
    // Silky smooth radial lamp glow
    const pulse = 1 + Math.sin(time * 2.5) * 0.04;
    const r = 148 * pulse;
    const halo = ctx.createRadialGradient(x, groundY - 142, 6, x, groundY - 142, r);
    halo.addColorStop(0, 'rgba(255, 232, 172, 0.52)');
    halo.addColorStop(0.35, 'rgba(246, 182, 108, 0.20)');
    halo.addColorStop(1, 'rgba(246, 182, 108, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, groundY - 142, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#25212a';
    ctx.fillRect(x - 3, groundY - 135, 6, 135);
    ctx.fillRect(x - 10, groundY - 8, 20, 8);
    ctx.fillStyle = '#ffdf91';
    ctx.beginPath();
    ctx.roundRect(x - 9, groundY - 152, 18, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#25212a';
    ctx.beginPath();
    ctx.moveTo(x - 13, groundY - 152);
    ctx.lineTo(x + 13, groundY - 152);
    ctx.lineTo(x, groundY - 164);
    ctx.closePath();
    ctx.fill();
  }

  private drawPlatform(
    ctx: CanvasRenderingContext2D,
    plat: WorldState['platforms'][number],
    theme: ChapterTheme,
    time: number
  ): void {
    ctx.save();
    if (plat.kind === 'bouncy') {
      // Autumn leaf-pile / warm velvet cushion bounce pad
      ctx.fillStyle = '#c85a32';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(plat.x, plat.y, plat.w, plat.h, 12);
      ctx.fill();
      ctx.stroke();

      // Upward chevron affordance
      const bob = Math.sin(time * 5) * 2;
      ctx.strokeStyle = '#fff5d6';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(plat.x + plat.w / 2 - 10, plat.y + 15 + bob);
      ctx.lineTo(plat.x + plat.w / 2, plat.y + 7 + bob);
      ctx.lineTo(plat.x + plat.w / 2 + 10, plat.y + 15 + bob);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (plat.kind === 'ice') {
      const grad = ctx.createLinearGradient(0, plat.y, 0, plat.y + Math.min(plat.h, 60));
      grad.addColorStop(0, '#d8f3ff');
      grad.addColorStop(0.22, '#7db7d9');
      grad.addColorStop(1, '#263d5c');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(plat.x, plat.y, plat.w, plat.h, 8);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(plat.x + 8, plat.y + 3, plat.w - 16, 4);
      ctx.restore();
      return;
    }

    if (plat.kind === 'marble') {
      const grad = ctx.createLinearGradient(0, plat.y, 0, plat.y + Math.min(plat.h, 90));
      grad.addColorStop(0, '#f7f5f0');
      grad.addColorStop(0.2, '#dedbd4');
      grad.addColorStop(1, '#9b9a96');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(plat.x, plat.y, plat.w, plat.h, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(110, 118, 128, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Architectural cornice molding line
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(plat.x + 4, plat.y + 2, plat.w - 8, 5);
      ctx.restore();
      return;
    }

    if (plat.kind === 'cloud') {
      const grad = ctx.createLinearGradient(0, plat.y, 0, plat.y + Math.min(plat.h, 70));
      grad.addColorStop(0, '#f7dcf5');
      grad.addColorStop(0.28, '#9f69ba');
      grad.addColorStop(1, '#311a4a');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(plat.x, plat.y, plat.w, plat.h, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 224, 178, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Solid or moving platform themed by chapter
    const topColor =
      theme === 'autumn'
        ? '#cf6f43'
        : theme === 'winter'
        ? '#eaf4ff'
        : theme === 'sea'
        ? '#f2eee6'
        : '#f2c6de';
    const bodyColor =
      theme === 'autumn'
        ? '#39252c'
        : theme === 'winter'
        ? '#263452'
        : theme === 'sea'
        ? '#8c949c'
        : '#3d1f54';

    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.roundRect(plat.x, plat.y, plat.w, plat.h, 8);
    ctx.fill();

    ctx.fillStyle = topColor;
    ctx.beginPath();
    ctx.roundRect(plat.x, plat.y, plat.w, 10, [8, 8, 3, 3]);
    ctx.fill();

    if (plat.kind === 'moving') {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(plat.x + 4, plat.y + 4, plat.w - 8, plat.h - 8);
    }

    ctx.restore();
  }

  private drawCheckpointLantern(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    lit: boolean,
    time: number
  ): void {
    if (lit) {
      const glow = ctx.createRadialGradient(x, y - 46, 4, x, y - 46, 56);
      glow.addColorStop(0, 'rgba(255, 214, 128, 0.55)');
      glow.addColorStop(1, 'rgba(255, 214, 128, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y - 46, 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#362d3c';
    ctx.fillRect(x - 2.5, y - 50, 5, 50);
    ctx.fillStyle = lit ? '#ffdf87' : '#6c6878';
    ctx.beginPath();
    ctx.roundRect(x - 8, y - 62, 16, 18, 4);
    ctx.fill();
    if (lit) {
      this.drawHeartShape(ctx, x, y - 74 + Math.sin(time * 4) * 3, 5.5, '#ff8fab');
    }
  }

  private drawSpark(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
    const r = 6.5 + Math.sin(time * 6 + x) * 1.1;
    ctx.fillStyle = 'rgba(255, 214, 102, 0.25)';
    ctx.beginPath();
    ctx.arc(x, y, r * 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.42, y - r * 0.42);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x + r * 0.42, y + r * 0.42);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.42, y + r * 0.42);
    ctx.lineTo(x - r, y);
    ctx.lineTo(x - r * 0.42, y - r * 0.42);
    ctx.closePath();
    ctx.fill();
  }

  private drawDashCrystal(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    cooling: boolean
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = cooling ? 0.28 : 1;
    ctx.fillStyle = cooling ? '#9d8ca1' : '#ff8fab';
    ctx.strokeStyle = '#fff5f8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(10, 0);
    ctx.lineTo(0, 13);
    ctx.lineTo(-10, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawPolaroidPickup(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 2.2) * 0.14);

    // Golden aura
    const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, 32);
    aura.addColorStop(0, 'rgba(255, 214, 128, 0.55)');
    aura.addColorStop(1, 'rgba(255, 214, 128, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();

    // Polaroid paper frame
    ctx.fillStyle = '#fffdf9';
    ctx.strokeStyle = '#d4a373';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-14, -17, 28, 34, 3);
    ctx.fill();
    ctx.stroke();

    // Inner photo window with mini heart
    ctx.fillStyle = '#48305a';
    ctx.fillRect(-10.5, -13.5, 21, 19);
    this.drawHeartShape(ctx, 0, -4, 5.5, '#ff9ebb');

    ctx.restore();
  }

  private drawChapterGoal(ctx: CanvasRenderingContext2D, world: WorldState): void {
    const goal = world.chapter.goal;
    const theme = world.chapter.theme;

    if (theme === 'sea') {
      // Iconic white stone classical rotunda arch (Photos 8 & 9!)
      ctx.fillStyle = '#f2efe9';
      ctx.strokeStyle = '#b9b6ae';
      ctx.lineWidth = 2;
      ctx.fillRect(goal.x - 58, goal.y - 132, 16, 132);
      ctx.fillRect(goal.x + 42, goal.y - 132, 16, 132);
      ctx.beginPath();
      ctx.roundRect(goal.x - 68, goal.y - 148, 136, 18, 6);
      ctx.fill();
      ctx.stroke();
    } else if (theme === 'waltz') {
      // Golden illuminated wedding arch with violet mist glow
      const glow = ctx.createRadialGradient(goal.x, goal.y - 54, 10, goal.x, goal.y - 54, 110);
      glow.addColorStop(0, 'rgba(255, 212, 244, 0.52)');
      glow.addColorStop(1, 'rgba(255, 212, 244, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y - 54, 110, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y - 45, 58, Math.PI, Math.PI * 2);
      ctx.moveTo(goal.x - 58, goal.y - 45);
      ctx.lineTo(goal.x - 58, goal.y);
      ctx.moveTo(goal.x + 58, goal.y - 45);
      ctx.lineTo(goal.x + 58, goal.y);
      ctx.stroke();
    } else {
      // Warm streetlamp / glowing archway
      this.drawStreetLamp(ctx, goal.x + 42, goal.y, world.time);
    }

    drawCharacterSprite(ctx, goal.partnerAppearance, goal.x, goal.y, -1, world.time);
    this.drawHeartShape(
      ctx,
      goal.x,
      goal.y - 78 + Math.sin(world.time * 3.5) * 4,
      8.5,
      '#ff8fab'
    );
  }

  private drawHeartShape(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    size: number,
    color: string
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.45);
    ctx.bezierCurveTo(-size, -size * 0.25, -size * 0.85, -size, 0, -size * 0.35);
    ctx.bezierCurveTo(size * 0.85, -size, size, -size * 0.25, 0, size * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      const sx = p.x - camX;
      const sy = p.y - camY;
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(sx, sy);
      ctx.rotate(p.rot);

      if (p.kind === 'heart') {
        this.drawHeartShape(ctx, 0, 0, p.size, p.color);
      } else if (p.kind === 'leaf' || p.kind === 'petal') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
