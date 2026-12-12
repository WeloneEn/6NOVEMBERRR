import { drawCharacterSprite, drawEnemySprite } from './sprites';
import type {
  ChapterTheme,
  HazardDef,
  PolaroidPickupDef,
  RuntimeGate,
  SimEvent,
  SwitchDef,
  WorldPropDef,
  WorldState,
} from './types';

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

  private getMobileZoom(viewW: number, viewH: number): number {
    if (viewW >= 920 && viewH >= 560) return 1;
    return Math.max(0.62, Math.min(1, Math.min(viewW / 920, viewH / 560)));
  }

  public resetCamera(world: WorldState, viewW: number, viewH: number): void {
    const zoom = this.getMobileZoom(viewW, viewH);
    const effW = viewW / zoom;
    const effH = viewH / zoom;
    this.camX = Math.max(0, Math.min(Math.max(0, world.chapter.width - effW), world.player.x - effW * 0.35));
    if (effH > world.chapter.height) {
      // On tall mobile portrait screens, position ground cleanly in the lower third above touch controls
      this.camY = world.chapter.height - effH * 0.84;
    } else {
      this.camY = Math.max(0, Math.min(world.chapter.height - effH, world.player.y - effH * 0.56));
    }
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
          this.spawnParticle(ev.x, ev.y, Math.cos(ang) * 95, Math.sin(ang) * 45, 4.5, 0.42, '#ffd89b', 'petal');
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
        for (let i = 0; i < 12; i++) {
          this.spawnParticle(
            ev.x + (Math.random() - 0.5) * 36,
            ev.y,
            (Math.random() - 0.5) * 140,
            -90 - Math.random() * 140,
            4.5,
            0.55,
            i % 2 === 0 ? '#9be0ff' : '#ffffff',
            'circle'
          );
        }
        break;
      case 'spark':
        for (let i = 0; i < 7; i++) {
          const ang = Math.random() * Math.PI * 2;
          this.spawnParticle(ev.x, ev.y, Math.cos(ang) * 80, Math.sin(ang) * 80, 4, 0.4, '#ffd166', 'heart');
        }
        break;
      case 'switch_hit':
      case 'gate_open':
      case 'gate_break':
      case 'boss_defeat':
      case 'heart':
      case 'polaroid':
      case 'checkpoint':
      case 'chapter_clear':
        for (let i = 0; i < 20; i++) {
          const ang = (i / 20) * Math.PI * 2;
          const spd = 75 + Math.random() * 125;
          this.spawnParticle(
            ev.x,
            ev.y,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd - 40,
            5.5,
            0.75,
            ev.type === 'gate_break' ? '#daf4ff' : i % 2 === 0 ? '#ff8fab' : '#ffd166',
            ev.type === 'gate_break' ? 'circle' : 'heart'
          );
        }
        break;
      case 'stomp':
        for (let i = 0; i < 14; i++) {
          const ang = Math.random() * Math.PI * 2;
          this.spawnParticle(ev.x, ev.y, Math.cos(ang) * 130, Math.sin(ang) * 130, 5, 0.48, '#ffe5ec', 'heart');
        }
        break;
      case 'wall_jump':
        for (let i = 0; i < 10; i++) {
          const ang = Math.random() * Math.PI * 2;
          this.spawnParticle(ev.x, ev.y, Math.cos(ang) * 115, Math.sin(ang) * 115 - 30, 4.2, 0.36, '#fff5e4');
        }
        break;
      case 'hurt':
        for (let i = 0; i < 16; i++) {
          const ang = Math.random() * Math.PI * 2;
          this.spawnParticle(ev.x, ev.y, Math.cos(ang) * 150, Math.sin(ang) * 150, 4.5, 0.45, '#ff6b6b');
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
    this.drawBackdrop(ctx, 'autumn', w, h, time * 10, time, true);

    const groundY = Math.round(h * 0.78);
    const groundGrad = ctx.createLinearGradient(0, groundY, 0, h);
    groundGrad.addColorStop(0, '#36262a');
    groundGrad.addColorStop(0.14, '#24181e');
    groundGrad.addColorStop(1, '#130c14');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, groundY, w, h - groundY);

    ctx.fillStyle = '#cf7246';
    ctx.fillRect(0, groundY, w, 6);

    const compact = w < 720;
    const sceneX = Math.round(w * (compact ? 0.55 : 0.74));
    const scale = compact ? 1.12 : 1.56;
    const petOffset = compact ? 74 : 88;
    this.drawStreetLamp(ctx, sceneX + (compact ? 116 : 76), groundY, time);

    // White Yaris parked gently on the right background for desktop
    if (!compact) {
      ctx.save();
      ctx.globalAlpha = 0.88;
      this.drawWhiteYarisKsp130(ctx, sceneX - 270, groundY, 0.72);
      ctx.restore();
    }

    // Couple + Sonya + Alisa + Нига Мурка + Бубар under the Vladivostok November streetlamp
    drawCharacterSprite(ctx, 'husband_groom', sceneX + 18, groundY, -1, time, 0, scale, scale);
    drawCharacterSprite(ctx, 'wife_bride', sceneX - 24, groundY, 1, time, 0, scale, scale);
    drawCharacterSprite(ctx, 'sonya', sceneX - petOffset, groundY, 1, time, 0, scale * 0.82, scale * 0.82);
    drawCharacterSprite(ctx, 'alisa', sceneX + petOffset, groundY, -1, time, 0, scale * 0.82, scale * 0.82);
    if (!compact) {
      drawCharacterSprite(ctx, 'black_kitten', sceneX - 134, groundY, 1, time, 0, 1.05, 1.05);
      drawCharacterSprite(ctx, 'bubar', sceneX + 134, groundY, -1, time, 0, 0.92, 0.92);
    }

    const heartY = groundY - (compact ? 94 : 126) + Math.sin(time * 2.5) * 5;
    this.drawHeartShape(ctx, sceneX - 4, heartY, 9.5, '#ff9ebb');

    this.drawParticles(ctx, 0, 0);

    const leftScrim = ctx.createLinearGradient(0, 0, w * (compact ? 0.92 : 0.65), 0);
    leftScrim.addColorStop(0, 'rgba(14, 10, 20, 0.82)');
    leftScrim.addColorStop(0.68, 'rgba(14, 10, 20, 0.42)');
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
    const zoom = this.getMobileZoom(w, h);
    const effW = w / zoom;
    const effH = h / zoom;

    const p = world.player;
    const lookAhead = p.facing * 72;
    const targetCamX = Math.max(
      0,
      Math.min(Math.max(0, world.chapter.width - effW), p.x + lookAhead - effW * 0.4)
    );
    const targetCamY =
      effH > world.chapter.height
        ? world.chapter.height - effH * 0.84
        : Math.max(0, Math.min(world.chapter.height - effH, p.y - effH * 0.56));
    const follow = 1 - Math.exp(-7.5 * dt);
    this.camX += (targetCamX - this.camX) * follow;
    this.camY += (targetCamY - this.camY) * follow;

    const shakeMag = world.trauma * world.trauma * 14;
    const shakeX = (Math.random() - 0.5) * 2 * shakeMag;
    const shakeY = (Math.random() - 0.5) * 2 * shakeMag;

    this.tickParticles(dt, world.chapter.theme, this.camX, effW, this.camY);

    // 1. Multi-plane Parallax Backdrop (Village in Act I, Vladivostok in Acts II–IV)
    this.drawBackdrop(ctx, world.chapter.theme, w, h, this.camX, world.time, false);

    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-Math.round(this.camX + shakeX), -Math.round(this.camY + shakeY));

    // 1b. Personalized Environmental Photo Easter Egg Props
    for (const prop of world.chapter.props) {
      this.drawWorldProp(ctx, prop, world.time);
    }

    // 2. Wind Updraft columns
    for (const u of world.chapter.updrafts) {
      const grad = ctx.createLinearGradient(u.x, u.y + u.h, u.x, u.y);
      grad.addColorStop(0, 'rgba(215, 240, 255, 0.24)');
      grad.addColorStop(1, 'rgba(215, 240, 255, 0.02)');
      ctx.fillStyle = grad;
      ctx.fillRect(u.x, u.y, u.w, u.h);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const lx = u.x + 22 + i * ((u.w - 44) / 3);
        const offset = (world.time * 220 + i * 110) % u.h;
        const ly = u.y + u.h - offset;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + Math.sin(world.time * 5 + i) * 5, ly - 38);
        ctx.stroke();
      }
    }

    // 3. Platforms & Environmental Hazards (thorns, icicles, barnacles, roses)
    for (const plat of world.platforms) {
      this.drawPlatform(ctx, plat, world.chapter.theme, world.time);
    }
    for (const hz of world.chapter.hazards) {
      this.drawHazard(ctx, hz, world.time);
    }

    // 3b. Switches & Gates
    for (const sw of world.chapter.switches) {
      const active = world.activatedSwitches.has(sw.id);
      this.drawSwitch(ctx, sw, active, world.time);
    }
    for (const gate of world.gates) {
      this.drawGate(ctx, gate, world.time);
    }

    // 4. Checkpoints
    for (const cp of world.chapter.checkpoints) {
      const lit = world.activatedCheckpoints.has(cp.id);
      this.drawCheckpointLantern(ctx, cp.x, cp.y, lit, world.time);
    }

    // 5. Collectibles & Story Artifacts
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
      this.drawMemoryArtifact(ctx, pol, pol.x, pol.y + bob, world.time);
    }

    // 6. NPCs
    for (const npc of world.chapter.npcs) {
      drawCharacterSprite(ctx, npc.appearance, npc.x, npc.y, npc.facing, world.time);
      const dist = Math.hypot(p.x + p.w / 2 - npc.x, p.y + p.h - npc.y);
      if (!world.talkedNpcs.has(npc.id) || dist < 88) {
        const bubbleY =
          npc.y - (npc.appearance === 'family_group' ? 84 : 68) + Math.sin(world.time * 4) * 3;
        const text = dist < 88 ? `E · ${npc.name}` : npc.name;
        const bw = Math.max(82, text.length * 7.2 + 22);
        ctx.fillStyle = 'rgba(24, 16, 34, 0.90)';
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(npc.x - bw / 2, bubbleY - 14, bw, 22, 11);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff5e4';
        ctx.font = '600 11px Manrope, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(text, npc.x, bubbleY + 1);
      }
    }

    // 6b. Playful Alisa Boss Encounter (Act IV)
    if (world.boss && !world.boss.defeated) {
      const b = world.boss;
      const hover = Math.sin(world.time * 4.5) * 4;
      const flash = b.stunTimer > 0 && Math.floor(world.time * 16) % 2 === 0 ? 0.5 : 0;
      drawCharacterSprite(ctx, b.def.appearance, b.x, b.y + hover, b.facing, world.time, 0, 1.25, 1.25, flash);

      // Little golden crown above Alisa during showdown!
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#633c11';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(b.x - 9, b.y - 52 + hover);
      ctx.lineTo(b.x - 11, b.y - 62 + hover);
      ctx.lineTo(b.x - 4, b.y - 57 + hover);
      ctx.lineTo(b.x, b.y - 64 + hover);
      ctx.lineTo(b.x + 4, b.y - 57 + hover);
      ctx.lineTo(b.x + 11, b.y - 62 + hover);
      ctx.lineTo(b.x + 9, b.y - 52 + hover);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (b.telegraphTimer > 0) {
        ctx.fillStyle = '#ff9ebb';
        ctx.font = 'bold 18px Manrope, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('МЯУ!', b.x, b.y - 72 + hover);
      }
    }

    // 7. Chapter Goal Monument (including exact Vladivostok Белая ротонда in Act III!)
    this.drawChapterGoal(ctx, world);

    // 8. Enemies & Projectiles (Raindrops & Alisa's Yarn Balls)
    for (const e of world.enemies) {
      drawEnemySprite(ctx, e, world.time);
    }
    for (const proj of world.projectiles) {
      if (proj.kind === 'yarn') {
        ctx.save();
        ctx.translate(proj.x, proj.y);
        ctx.rotate(world.time * 7);
        ctx.fillStyle = '#ff8fab';
        ctx.strokeStyle = '#591632';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, proj.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#ffe5ec';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, proj.radius * 0.65, 0.2, 2.3);
        ctx.moveTo(-6, -3);
        ctx.lineTo(6, 4);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.fillStyle = '#8ecae6';
        ctx.strokeStyle = '#023047';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // 9. Player
    const blinkHide = p.invulnTimer > 0 && Math.floor(world.time * 18) % 2 === 0;
    if (!blinkHide) {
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
      // Wall-slide friction sparkle cue
      if (!p.grounded && p.wallDir !== 0 && p.vy > 10 && Math.random() < 0.35) {
        const wx = p.wallDir > 0 ? p.x + p.w : p.x;
        this.spawnParticle(wx, p.y + p.h * 0.4, -p.wallDir * 28, -35, 3, 0.25, '#fff5e4');
      }
    }

    // 10. Foreground particles inside scaled world transform
    this.drawParticles(ctx, 0, 0);
    ctx.restore();

    // 10b. Dynamic Primorsky blizzard wind streaks (Act II)
    if (world.windState !== 'calm') {
      this.drawWindOverlay(ctx, w, h, world.windState, world.windDir, world.time);
    }

    // 11. Subtle filmic vignette & low HP edge cue
    if (p.hp === 1) {
      const pulse = 0.16 + Math.sin(world.time * 5) * 0.06;
      const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.7);
      vig.addColorStop(0, 'rgba(180, 28, 56, 0)');
      vig.addColorStop(1, `rgba(180, 28, 56, ${pulse})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    } else {
      const filmVig = ctx.createRadialGradient(w / 2, h / 2, w * 0.42, w / 2, h / 2, w * 0.8);
      filmVig.addColorStop(0, 'rgba(10, 6, 18, 0)');
      filmVig.addColorStop(1, 'rgba(10, 6, 18, 0.22)');
      ctx.fillStyle = filmVig;
      ctx.fillRect(0, 0, w, h);
    }
  }

  private drawHazard(ctx: CanvasRenderingContext2D, hz: HazardDef, time: number): void {
    ctx.save();
    const count = Math.max(2, Math.round(hz.w / 14));
    const step = hz.w / count;
    const baseY = hz.y + hz.h;

    for (let i = 0; i < count; i++) {
      const sx = hz.x + i * step;
      const midX = sx + step * 0.5;
      const sway = hz.style === 'thorns' || hz.style === 'roses' ? Math.sin(time * 3 + i) * 1.2 : 0;

      if (hz.style === 'icicles') {
        ctx.fillStyle = '#c8f1ff';
        ctx.strokeStyle = '#3b6d96';
      } else if (hz.style === 'barnacles') {
        ctx.fillStyle = '#2d4559';
        ctx.strokeStyle = '#d7effa';
      } else if (hz.style === 'roses') {
        ctx.fillStyle = '#73193b';
        ctx.strokeStyle = '#ff7096';
      } else {
        ctx.fillStyle = '#3d211d';
        ctx.strokeStyle = '#e07a5f';
      }

      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx + 1, baseY);
      ctx.lineTo(midX + sway, hz.y + 1);
      ctx.lineTo(sx + step - 1, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // High-contrast bright tip dot so spikes read cleanly against every backdrop
      ctx.fillStyle =
        hz.style === 'icicles'
          ? '#ffffff'
          : hz.style === 'roses'
          ? '#ffb3c6'
          : hz.style === 'barnacles'
          ? '#a8dadc'
          : '#ffb07c';
      ctx.beginPath();
      ctx.arc(midX + sway, hz.y + 3.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawWindOverlay(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    state: 'telegraph' | 'blowing',
    dir: -1 | 1,
    time: number
  ): void {
    ctx.save();
    const isBlowing = state === 'blowing';
    const count = isBlowing ? 26 : 10;
    const speed = isBlowing ? 880 : 340;
    ctx.strokeStyle = isBlowing ? 'rgba(222, 244, 255, 0.42)' : 'rgba(210, 236, 255, 0.22)';
    ctx.lineWidth = isBlowing ? 2.2 : 1.4;
    ctx.lineCap = 'round';

    for (let i = 0; i < count; i++) {
      const rawX = ((i * 173 + time * speed * dir) % (w + 180) + w + 180) % (w + 180) - 90;
      const y = ((i * 97 + Math.sin(time * 2 + i) * 28) % h + h) % h;
      const len = isBlowing ? 72 + (i % 3) * 26 : 36;
      ctx.beginPath();
      ctx.moveTo(rawX, y);
      ctx.lineTo(rawX + dir * len, y + 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawWorldProp(ctx: CanvasRenderingContext2D, prop: WorldPropDef, time: number): void {
    switch (prop.kind) {
      case 'yaris_2018':
        this.drawWhiteYarisKsp130(ctx, prop.x, prop.y, 1);
        break;
      case 'pumpkins':
        this.drawPumpkinPileProp(ctx, prop.x, prop.y);
        break;
      case 'avocado_shelf':
        this.drawAvocadoShelfProp(ctx, prop.x, prop.y);
        break;
      case 'blue_truck':
        this.drawBlueTruckMiniProp(ctx, prop.x, prop.y);
        break;
      case 'novoselye_banner':
        this.drawNovoselyeProp(ctx, prop.x, prop.y, time);
        break;
      case 'vhs_camera':
        this.drawVhsCameraProp(ctx, prop.x, prop.y, time);
        break;
      case 'beach_jacket':
        this.drawBeachJacketProp(ctx, prop.x, prop.y);
        break;
      case 'rotunda_plaque_1996':
        this.drawRotundaPlaqueProp(ctx, prop.x, prop.y);
        break;
      case 'new_balance_box':
        this.drawNewBalanceProp(ctx, prop.x, prop.y);
        break;
    }
  }

  private drawWhiteYarisKsp130(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    scale = 1
  ): void {
    // Authentic side-profile 2018 White Toyota Yaris / Vitz KSP130 5-door hatchback:
    // Compact rounded-wedge mono-volume silhouette, short sloping hood flowing into steep windshield,
    // arched hatchback roof with tiny rear spoiler & upright hatch, rising beltline with black A-pillar
    // triangle + dark window rain visors + black B-pillar, huge swept-back angular clear/silver headlight,
    // curved black lower bumper grille & triangular fog recess, short overhangs & multi-spoke silver alloys!
    ctx.save();
    ctx.translate(x, groundY);
    ctx.scale(scale, scale);

    // Soft ground contact shadow
    ctx.fillStyle = 'rgba(8, 5, 14, 0.44)';
    ctx.beginPath();
    ctx.ellipse(94, -2, 86, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // 1. Main Pearl-White Hatchback Body Silhouette (true Yaris/Vitz KSP130 wedge profile!)
    const bodyGrad = ctx.createLinearGradient(0, -82, 0, -10);
    bodyGrad.addColorStop(0, '#ffffff');
    bodyGrad.addColorStop(0.55, '#f6f8fb');
    bodyGrad.addColorStop(0.86, '#e4e9f0');
    bodyGrad.addColorStop(1, '#cfd7e3');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#5e6878';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(20, -16); // rear lower bumper corner
    ctx.lineTo(166, -15); // crisp level rocker panel
    ctx.quadraticCurveTo(177, -15, 180, -24); // short rounded front lower bumper
    ctx.quadraticCurveTo(182, -33, 174, -39); // stubby curved Yaris nose
    ctx.quadraticCurveTo(163, -45, 144, -49); // short steeply sloped hood
    ctx.quadraticCurveTo(123, -67, 102, -77); // long steep mono-volume windshield!
    ctx.quadraticCurveTo(72, -84, 34, -76); // smoothly arched hatchback roofline
    ctx.lineTo(25, -75); // tiny integrated roof spoiler lip
    ctx.quadraticCurveTo(17, -60, 14, -42); // steeply angled rear hatch glass & upper tail
    ctx.quadraticCurveTo(11, -24, 15, -17); // compact rounded rear bumper
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Signature KSP130 Curved Glossy-Black Front Lower Bumper Grille (visible at nose!)
    ctx.fillStyle = '#151921';
    ctx.beginPath();
    ctx.moveTo(164, -15);
    ctx.quadraticCurveTo(177, -15, 180, -24);
    ctx.quadraticCurveTo(181, -30, 177, -34);
    ctx.lineTo(169, -31);
    ctx.quadraticCurveTo(168, -22, 164, -15);
    ctx.closePath();
    ctx.fill();

    // Tiny white license plate edge & silver Toyota badge peeking on nose
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(175, -27, 4.5, 6.5);
    ctx.fillStyle = '#d2dae6';
    ctx.strokeStyle = '#48515e';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(177, -35.5, 2.8, 3.6, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Distinctive black curved boomerang fog-light recess right behind nose!
    ctx.fillStyle = '#191e28';
    ctx.beginPath();
    ctx.moveTo(156, -18);
    ctx.quadraticCurveTo(161, -24, 162, -30);
    ctx.quadraticCurveTo(156, -26, 152, -20);
    ctx.closePath();
    ctx.fill();

    // 3. HUGE Swept-Back Angular 2018 Facelift Clear/Silver Headlight (reaches far back up fender!)
    const headGrad = ctx.createLinearGradient(140, -47, 175, -35);
    headGrad.addColorStop(0, '#e5eef7');
    headGrad.addColorStop(0.55, '#c6d4e4');
    headGrad.addColorStop(1, '#ffffff');
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = '#4d5869';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(138, -46); // swept-back top corner toward A-pillar
    ctx.quadraticCurveTo(157, -43, 174, -37); // upper brow to nose
    ctx.quadraticCurveTo(172, -32, 162, -33); // lower angular corner
    ctx.quadraticCurveTo(149, -36, 138, -46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Internal chrome projector detail + gentle warm headlight glow
    ctx.fillStyle = '#8b99ad';
    ctx.beginPath();
    ctx.ellipse(158, -38.5, 5.5, 2.4, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe599';
    ctx.beginPath();
    ctx.arc(166, -36.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    const beam = ctx.createLinearGradient(178, -36, 232, -24);
    beam.addColorStop(0, 'rgba(255, 244, 198, 0.24)');
    beam.addColorStop(1, 'rgba(255, 244, 198, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(176, -37);
    ctx.lineTo(232, -48);
    ctx.lineTo(232, -12);
    ctx.lineTo(176, -31);
    ctx.closePath();
    ctx.fill();

    // 4. Authentic Rising-Wedge Side Glasshouse (with black A-pillar triangle, B-pillar & rain visors!)
    ctx.fillStyle = '#202b3a';
    ctx.beginPath();
    ctx.moveTo(35, -55); // rear bottom corner of rear window (high beltline!)
    ctx.quadraticCurveTo(37, -70, 48, -73); // C-pillar curve
    ctx.quadraticCurveTo(75, -78, 102, -73); // arched upper window line
    ctx.lineTo(134, -49); // front A-pillar glass corner (lower than rear!)
    ctx.quadraticCurveTo(86, -50, 35, -55); // unmistakable rising Yaris beltline!
    ctx.closePath();
    ctx.fill();

    // Subtle glass reflection diagonal
    ctx.fillStyle = 'rgba(210, 232, 255, 0.22)';
    ctx.beginPath();
    ctx.moveTo(86, -74);
    ctx.lineTo(99, -72);
    ctx.lineTo(84, -51);
    ctx.lineTo(73, -52);
    ctx.closePath();
    ctx.fill();

    // Black front A-pillar mirror base triangle + black B-pillar + dark window rain visors!
    ctx.fillStyle = '#141820';
    // Front black mirror triangle
    ctx.beginPath();
    ctx.moveTo(118, -49);
    ctx.lineTo(135, -49);
    ctx.lineTo(123, -58);
    ctx.closePath();
    ctx.fill();
    // Black B-pillar separating front and rear door glass
    ctx.beginPath();
    ctx.moveTo(74, -75);
    ctx.lineTo(80, -75);
    ctx.lineTo(77, -51);
    ctx.lineTo(71, -51);
    ctx.closePath();
    ctx.fill();
    // Dark smoked rain visors arching over top edge of both side windows (just like photo!)
    ctx.strokeStyle = '#11151d';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(41, -72);
    ctx.quadraticCurveTo(75, -79, 106, -71);
    ctx.stroke();

    // Rear hatch glass sliver
    ctx.fillStyle = '#243142';
    ctx.beginPath();
    ctx.moveTo(17, -51);
    ctx.lineTo(25, -72);
    ctx.lineTo(29, -71);
    ctx.lineTo(22, -51);
    ctx.closePath();
    ctx.fill();

    // White aerodynamic side mirror mounted at the black A-pillar base (with black lower trim!)
    ctx.fillStyle = '#1a1f29';
    ctx.beginPath();
    ctx.ellipse(117, -51.5, 6.2, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#6c7787';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(117, -53.5, 6.5, 3.6, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 5. Door seams, rising sculpted character crease & white flush door handles
    ctx.strokeStyle = '#b9c3d1';
    ctx.lineWidth = 1;
    // Front door vertical seam
    ctx.beginPath();
    ctx.moveTo(76, -50);
    ctx.lineTo(78, -20);
    // Rear door seam curving around rear arch
    ctx.moveTo(39, -54);
    ctx.quadraticCurveTo(47, -40, 56, -24);
    ctx.stroke();

    // Rising Yaris lower sculpted door crease
    ctx.strokeStyle = '#c4cdd9';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(60, -25);
    ctx.lineTo(120, -31);
    ctx.stroke();

    // Two pearl-white flush door handles
    ctx.fillStyle = '#e5ebf2';
    ctx.strokeStyle = '#8b95a5';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.roundRect(84, -47, 9, 3, 1.5);
    ctx.roundRect(49, -49, 8.5, 3, 1.5);
    ctx.fill();
    ctx.stroke();

    // 6. High Wrap-Around Red & Clear Rear Tail-Light
    ctx.fillStyle = '#d63b49';
    ctx.strokeStyle = '#73212a';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(15, -49);
    ctx.lineTo(28, -48);
    ctx.lineTo(25, -39);
    ctx.lineTo(14, -41);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#eef4fa';
    ctx.fillRect(19, -44, 6, 2.5);

    // 7. Wheel arches & Silver 8-Spoke Alloy Wheels pushed right to the corners!
    for (const wx of [40, 140]) {
      // Dark inner wheel well
      ctx.fillStyle = '#151921';
      ctx.beginPath();
      ctx.arc(wx, -15, 16.5, Math.PI, Math.PI * 2);
      ctx.fill();
      // Rubber tire
      ctx.fillStyle = '#1c2029';
      ctx.beginPath();
      ctx.arc(wx, -15, 14.2, 0, Math.PI * 2);
      ctx.fill();
      // Silver alloy rim dish
      ctx.fillStyle = '#d8e0ea';
      ctx.strokeStyle = '#6c7787';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(wx, -15, 9.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 8 sculpted spokes & dark brake cutouts
      ctx.strokeStyle = '#4f5a6b';
      ctx.lineWidth = 1.3;
      for (let s = 0; s < 8; s++) {
        const a = (s / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(wx + Math.cos(a) * 2.5, -15 + Math.sin(a) * 2.5);
        ctx.lineTo(wx + Math.cos(a) * 8.4, -15 + Math.sin(a) * 8.4);
        ctx.stroke();
      }
      // Center hub cap
      ctx.fillStyle = '#9aa6b8';
      ctx.beginPath();
      ctx.arc(wx, -15, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawPumpkinPileProp(ctx: CanvasRenderingContext2D, x: number, groundY: number): void {
    ctx.save();
    ctx.translate(x, groundY);
    const items = [
      { ox: 0, oy: -7, rx: 14, ry: 7, c: '#c97a3d' },
      { ox: 18, oy: -6, rx: 12, ry: 6, c: '#4b6b3c' },
      { ox: -14, oy: -5, rx: 11, ry: 5.5, c: '#d89b44' },
      { ox: 8, oy: -13, rx: 11, ry: 6, c: '#b86832' },
    ];
    for (const it of items) {
      ctx.fillStyle = it.c;
      ctx.strokeStyle = '#2d1c16';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(it.ox, it.oy, it.rx, it.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawAvocadoShelfProp(ctx: CanvasRenderingContext2D, x: number, groundY: number): void {
    // Cozy shelf Easter egg with smiling plush avocados & mini shark!
    ctx.save();
    ctx.translate(x, groundY);
    ctx.fillStyle = '#5c4654';
    ctx.fillRect(-34, -42, 4, 42);
    ctx.fillRect(30, -42, 4, 42);
    ctx.fillStyle = '#8c6d75';
    ctx.fillRect(-36, -42, 72, 5);
    ctx.fillRect(-36, -20, 72, 5);

    // Two cute plush green avocados on top shelf!
    for (const ax of [-14, 14]) {
      ctx.fillStyle = '#9cd948';
      ctx.strokeStyle = '#3f631c';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(ax, -53, 9, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#99582a';
      ctx.beginPath();
      ctx.arc(ax, -50, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1b161c';
      ctx.beginPath();
      ctx.arc(ax - 1.5, -51, 0.9, 0, Math.PI * 2);
      ctx.arc(ax + 1.5, -51, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawBlueTruckMiniProp(ctx: CanvasRenderingContext2D, x: number, groundY: number): void {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = '#1f6ec4';
    ctx.strokeStyle = '#0f3666';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(0, -44, 56, 32, 5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(52, -32, 30, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#a8d5f7';
    ctx.fillRect(32, -39, 17, 13);
    ctx.fillStyle = '#1e212b';
    ctx.beginPath();
    ctx.arc(18, -10, 9.5, 0, Math.PI * 2);
    ctx.arc(66, -10, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawNovoselyeProp(ctx: CanvasRenderingContext2D, x: number, groundY: number, time: number): void {
    // «С НОВОСЕЛЬЕМ! Восточный луч» photo Easter egg stand + golden keys!
    ctx.save();
    ctx.translate(x, groundY);
    ctx.fillStyle = '#252a38';
    ctx.fillRect(-46, -86, 4, 86);
    ctx.fillRect(42, -86, 4, 86);
    ctx.fillStyle = '#f8f6f0';
    ctx.strokeStyle = '#b9c2d1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-44, -84, 88, 62, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#262b38';
    ctx.font = '700 8px Manrope, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ВОСТОЧНЫЙ ЛУЧ', 0, -68);
    ctx.fillStyle = '#9e2a42';
    ctx.font = '700 10px Manrope, sans-serif';
    ctx.fillText('С НОВОСЕЛЬЕМ!', 0, -52);

    // Dangling house keychain doodle
    const swing = Math.sin(time * 3) * 2;
    ctx.fillStyle = '#d4a359';
    ctx.beginPath();
    ctx.moveTo(swing, -44);
    ctx.lineTo(swing + 9, -37);
    ctx.lineTo(swing + 6, -37);
    ctx.lineTo(swing + 6, -29);
    ctx.lineTo(swing - 6, -29);
    ctx.lineTo(swing - 6, -37);
    ctx.lineTo(swing - 9, -37);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawVhsCameraProp(ctx: CanvasRenderingContext2D, x: number, groundY: number, time: number): void {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.strokeStyle = '#474c61';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(-14, 0);
    ctx.moveTo(0, -34);
    ctx.lineTo(14, 0);
    ctx.moveTo(0, -34);
    ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.fillStyle = '#242333';
    ctx.strokeStyle = '#8b8ca6';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-14, -50, 28, 18, 3);
    ctx.fill();
    ctx.stroke();
    // Blinking red REC light!
    if (Math.floor(time * 2.4) % 2 === 0) {
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath();
      ctx.arc(8, -44, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawBeachJacketProp(ctx: CanvasRenderingContext2D, x: number, groundY: number): void {
    // Plaid jacket draped on driftwood bench (beach piggyback photo Easter egg!)
    ctx.save();
    ctx.translate(x, groundY);
    ctx.fillStyle = '#755c47';
    ctx.beginPath();
    ctx.roundRect(-26, -14, 52, 12, 4);
    ctx.fill();
    ctx.fillStyle = '#dedbd2';
    ctx.strokeStyle = '#24262e';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-14, -22, 28, 14, 4);
    ctx.fill();
    ctx.fillStyle = '#24262e';
    ctx.fillRect(-13, -17, 26, 3);
    ctx.fillRect(-4, -22, 3, 14);
    ctx.fillRect(5, -22, 3, 14);
    ctx.stroke();
    ctx.restore();
  }

  private drawRotundaPlaqueProp(ctx: CanvasRenderingContext2D, x: number, groundY: number): void {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.fillStyle = '#4e5866';
    ctx.fillRect(-2, -48, 4, 48);
    ctx.fillStyle = '#f8f5ec';
    ctx.strokeStyle = '#8c94a1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-34, -74, 68, 30, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2d3748';
    ctx.font = '700 9px Manrope, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('1996 → 2024', 0, -61);
    ctx.font = '600 8px Manrope, sans-serif';
    ctx.fillStyle = '#5a6575';
    ctx.fillText('ул. Набережная', 0, -50);
    ctx.restore();
  }

  private drawNewBalanceProp(ctx: CanvasRenderingContext2D, x: number, groundY: number): void {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.fillStyle = '#8b6a4e';
    ctx.strokeStyle = '#3b281c';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-18, -16, 36, 16, 2);
    ctx.fill();
    ctx.stroke();
    // Tiny olive sneaker sitting on top!
    ctx.fillStyle = '#6f6c45';
    ctx.beginPath();
    ctx.ellipse(0, -21, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f0eae0';
    ctx.fillRect(-9, -18, 18, 3);
    ctx.restore();
  }

  private drawSwitch(ctx: CanvasRenderingContext2D, sw: SwitchDef, active: boolean, time: number): void {
    ctx.save();
    ctx.translate(sw.x, sw.y);
    if (sw.kind === 'bell') {
      const bob = active ? 0 : Math.sin(time * 5 + sw.x) * 4;
      // Glowing halo if un-rung
      if (!active) {
        const glow = ctx.createRadialGradient(0, bob, 4, 0, bob, 32);
        glow.addColorStop(0, 'rgba(255, 209, 102, 0.55)');
        glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, bob, 32, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = active ? '#66c993' : '#ffd166';
      ctx.strokeStyle = '#3b2410';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -4 + bob, 11, Math.PI, Math.PI * 2);
      ctx.lineTo(13, 8 + bob);
      ctx.lineTo(-13, 8 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(0, 11 + bob, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Glowing intercom / gate button pedestal
      ctx.fillStyle = '#2d2438';
      ctx.fillRect(-16, -6, 32, 8);
      ctx.fillStyle = active ? '#5bd198' : '#ff7096';
      ctx.strokeStyle = '#fff3e2';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-11, active ? -10 : -15, 22, active ? 6 : 11, 4);
      ctx.fill();
      ctx.stroke();
      if (!active) {
        const pulse = 18 + Math.sin(time * 5) * 4;
        ctx.strokeStyle = 'rgba(255, 112, 150, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, -10, pulse, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  private drawGate(ctx: CanvasRenderingContext2D, gate: RuntimeGate, time: number): void {
    if (gate.open && gate.openProgress >= 1) return;
    ctx.save();
    const lift = gate.open ? gate.openProgress * gate.h : 0;
    const gy = gate.y - lift;
    ctx.globalAlpha = 1 - gate.openProgress * 0.85;

    if (gate.kind === 'breakable') {
      // Snowy wooden barricade with pink Dash icon!
      ctx.fillStyle = '#8b5e3c';
      ctx.strokeStyle = '#3d2515';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(gate.x, gy, gate.w, gate.h, 6);
      ctx.fill();
      ctx.stroke();
      // Diagonal planks + cracks
      ctx.strokeStyle = '#ffd6e0';
      ctx.lineWidth = 2.2;
      const cx = gate.x + gate.w / 2;
      const cy = gy + gate.h / 2;
      ctx.beginPath();
      ctx.moveTo(cx - 7, cy - 8);
      ctx.lineTo(cx + 3, cy);
      ctx.lineTo(cx - 7, cy + 8);
      ctx.moveTo(cx + 1, cy - 8);
      ctx.lineTo(cx + 11, cy);
      ctx.lineTo(cx + 1, cy + 8);
      ctx.stroke();
    } else {
      // Shimmering locked barrier gate
      const grad = ctx.createLinearGradient(gate.x, gy, gate.x, gy + gate.h);
      grad.addColorStop(0, '#f2c97d');
      grad.addColorStop(0.5, '#e07a9c');
      grad.addColorStop(1, '#f2c97d');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#fff5e4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(gate.x, gy, gate.w, gate.h, 8);
      ctx.fill();
      ctx.stroke();
    }

    if (gate.hintText && !gate.open) {
      const hy = gy - 16 + Math.sin(time * 3.5) * 3;
      const bw = Math.max(106, gate.hintText.length * 6.5 + 18);
      ctx.fillStyle = 'rgba(20, 13, 30, 0.9)';
      ctx.strokeStyle = gate.kind === 'breakable' ? '#ff9ebb' : '#ffd166';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(gate.x + gate.w / 2 - bw / 2, hy - 14, bw, 21, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff8ee';
      ctx.font = '600 10.5px Manrope, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(gate.hintText, gate.x + gate.w / 2, hy);
    }
    ctx.restore();
  }

  private drawMemoryArtifact(
    ctx: CanvasRenderingContext2D,
    pol: PolaroidPickupDef,
    x: number,
    y: number,
    time: number
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 2.4) * 0.12);

    const aura = ctx.createRadialGradient(0, 0, 5, 0, 0, 34);
    aura.addColorStop(0, 'rgba(255, 224, 152, 0.56)');
    aura.addColorStop(1, 'rgba(255, 224, 152, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();

    if (pol.artifactKind === 'pumpkin') {
      ctx.fillStyle = '#e69b49';
      ctx.strokeStyle = '#4a2914';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 2, 16, 10, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#5f7d41';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(12, -4);
      ctx.lineTo(17, -10);
      ctx.stroke();
    } else if (pol.artifactKind === 'shark') {
      ctx.fillStyle = '#3b739c';
      ctx.strokeStyle = '#18344a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 9, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(2, 4, 11, 4.5, -0.1, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#3b739c';
      ctx.beginPath();
      ctx.moveTo(-2, -7);
      ctx.lineTo(3, -15);
      ctx.lineTo(6, -6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#151c24';
      ctx.beginPath();
      ctx.arc(9, -2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (pol.artifactKind === 'cassette') {
      ctx.fillStyle = '#252130';
      ctx.strokeStyle = '#f2c97d';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-16, -11, 32, 22, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff5e4';
      ctx.fillRect(-11, -7, 22, 7);
      ctx.fillStyle = '#e07a5f';
      ctx.beginPath();
      ctx.arc(-6, 4, 3, 0, Math.PI * 2);
      ctx.arc(6, 4, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (pol.artifactKind === 'keys') {
      ctx.strokeStyle = '#ffd166';
      ctx.fillStyle = '#ffd166';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(-7, 0, 6.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(15, 0);
      ctx.lineTo(15, 5);
      ctx.moveTo(10, 0);
      ctx.lineTo(10, 4.5);
      ctx.stroke();
    } else if (pol.artifactKind === 'rings') {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(-6, 0, 9.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#fff1cc';
      ctx.beginPath();
      ctx.arc(6, 0, 9.5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (pol.artifactKind === 'bouquet') {
      ctx.fillStyle = '#4e7348';
      ctx.beginPath();
      ctx.moveTo(-5, 3);
      ctx.lineTo(5, 3);
      ctx.lineTo(0, 15);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fffaf0';
      ctx.strokeStyle = '#d4be98';
      ctx.lineWidth = 1;
      for (const [rx, ry] of [
        [-6, -2],
        [6, -2],
        [0, -7],
        [0, 1],
      ]) {
        ctx.beginPath();
        ctx.arc(rx, ry, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = '#d4a373';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-14, -17, 28, 34, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#48305a';
      ctx.fillRect(-10.5, -13.5, 21, 19);
      this.drawHeartShape(ctx, 0, -4, 5.5, '#ff9ebb');
    }

    ctx.restore();
  }

  private drawZolotoyBridge(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    deckY: number,
    scale: number,
    lit: boolean
  ): void {
    // Vladivostok Golden Bridge (Золотой мост) — iconic twin V-shaped pylons!
    ctx.save();
    ctx.translate(centerX, deckY);
    ctx.scale(scale, scale);

    const pylonColor = lit ? '#e9d8ba' : 'rgba(68, 42, 62, 0.72)';
    const cableColor = lit ? 'rgba(255, 224, 150, 0.34)' : 'rgba(230, 175, 140, 0.20)';

    // Bridge road deck
    ctx.fillStyle = lit ? '#3d455e' : 'rgba(42, 24, 42, 0.78)';
    ctx.fillRect(-340, 0, 680, 9);

    for (const px of [-135, 135]) {
      // Fan of stay cables
      ctx.strokeStyle = cableColor;
      ctx.lineWidth = 1.1;
      for (let i = 1; i <= 7; i++) {
        const topY = -170 + i * 11;
        const reach = i * 24;
        ctx.beginPath();
        ctx.moveTo(px - 24, topY);
        ctx.lineTo(px - 24 - reach, 0);
        ctx.moveTo(px + 24, topY);
        ctx.lineTo(px + 24 + reach, 0);
        ctx.stroke();
      }

      // Signature V-shaped pylon legs
      ctx.strokeStyle = pylonColor;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, 55);
      ctx.lineTo(px - 28, -175);
      ctx.moveTo(px, 55);
      ctx.lineTo(px + 28, -175);
      ctx.stroke();

      // Crossbars
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(px - 17, -95);
      ctx.lineTo(px + 17, -95);
      ctx.moveTo(px - 23, -142);
      ctx.lineTo(px + 23, -142);
      ctx.stroke();

      if (lit) {
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(px - 28, -177, 3, 0, Math.PI * 2);
        ctx.arc(px + 28, -177, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (lit) {
      // Warm streetlamp dots along Golden Bridge deck
      ctx.fillStyle = '#ffe599';
      for (let lx = -310; lx <= 310; lx += 28) {
        ctx.beginPath();
        ctx.arc(lx, -3, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawRusskyBridge(ctx: CanvasRenderingContext2D, centerX: number, deckY: number, scale: number): void {
    // Vladivostok Russky Bridge (Русский мост) — iconic tall A-shaped cable-stayed pylons!
    ctx.save();
    ctx.translate(centerX, deckY);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(42, 22, 64, 0.78)';
    ctx.fillRect(-380, 0, 760, 8);

    for (const px of [-160, 160]) {
      // Illuminated Russian tricolor / lilac-rose stay cables
      for (let i = 1; i <= 8; i++) {
        ctx.strokeStyle =
          i % 3 === 0
            ? 'rgba(255, 195, 235, 0.34)'
            : i % 3 === 1
            ? 'rgba(182, 212, 255, 0.30)'
            : 'rgba(255, 228, 178, 0.30)';
        ctx.lineWidth = 1.2;
        const topY = -195 + i * 11;
        const reach = i * 24;
        ctx.beginPath();
        ctx.moveTo(px, topY);
        ctx.lineTo(px - reach, 0);
        ctx.moveTo(px, topY);
        ctx.lineTo(px + reach, 0);
        ctx.stroke();
      }

      // Tall A-shaped pylon
      ctx.strokeStyle = 'rgba(240, 224, 252, 0.56)';
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(px - 28, 55);
      ctx.lineTo(px, -205);
      ctx.lineTo(px + 28, 55);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawTokarevskyLighthouse(ctx: CanvasRenderingContext2D, x: number, seaY: number): void {
    // Vladivostok Tokarevsky Lighthouse (Токаревский маяк на косе!)
    ctx.save();
    ctx.translate(x, seaY);
    // Rocky spit jutting into Amursky Bay
    ctx.fillStyle = 'rgba(105, 118, 130, 0.72)';
    ctx.beginPath();
    ctx.moveTo(-75, 4);
    ctx.lineTo(35, 4);
    ctx.lineTo(22, -4);
    ctx.lineTo(-55, -2);
    ctx.closePath();
    ctx.fill();

    // Octagonal stone base + crisp white cylindrical tower
    ctx.fillStyle = '#dde3e8';
    ctx.fillRect(-10, -14, 20, 14);
    ctx.fillStyle = '#f8f9fb';
    ctx.fillRect(-7, -54, 14, 40);
    // Red gallery & dome lantern
    ctx.fillStyle = '#c94a4a';
    ctx.fillRect(-9, -58, 18, 4);
    ctx.beginPath();
    ctx.arc(0, -64, 6.5, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5b8';
    ctx.fillRect(-5, -64, 10, 6);
    ctx.restore();
  }

  private drawBackdrop(
    ctx: CanvasRenderingContext2D,
    theme: ChapterTheme,
    w: number,
    h: number,
    camX: number,
    time: number,
    isTitle = false
  ): void {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (theme === 'autumn') {
      sky.addColorStop(0, '#171126');
      sky.addColorStop(0.46, '#39223b');
      sky.addColorStop(0.82, '#7d4145');
      sky.addColorStop(1, '#c07152');
    } else if (theme === 'winter') {
      sky.addColorStop(0, '#090f20');
      sky.addColorStop(0.55, '#152340');
      sky.addColorStop(1, '#273c61');
    } else if (theme === 'sea') {
      sky.addColorStop(0, '#6a8ba8');
      sky.addColorStop(0.46, '#b7cbd9');
      sky.addColorStop(0.66, '#e7ecee');
      sky.addColorStop(1, '#7593a8');
    } else {
      sky.addColorStop(0, '#180d2e');
      sky.addColorStop(0.45, '#471c6b');
      sky.addColorStop(0.78, '#953ca0');
      sky.addColorStop(1, '#ea8bd9');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    if (theme === 'autumn' || theme === 'winter' || theme === 'waltz') {
      for (let i = 0; i < 40; i++) {
        const sx = ((i * 197 - camX * 0.05) % (w + 40) + w + 40) % (w + 40) - 20;
        const sy = (i * 83) % (h * 0.5);
        const alpha = 0.25 + 0.55 * Math.abs(Math.sin(time * 1.4 + i));
        ctx.fillStyle = `rgba(255, 244, 214, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, i % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (theme === 'autumn') {
      // Crescent moon
      ctx.fillStyle = '#fde6b6';
      ctx.beginPath();
      ctx.arc(w * 0.84, h * 0.17, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241830';
      ctx.beginPath();
      ctx.arc(w * 0.84 - 10, h * 0.17 - 4, 29, 0, Math.PI * 2);
      ctx.fill();

      if (isTitle) {
        // Title Screen: Vladivostok Golden Bridge + terraced sopkas!
        const bridgeX = w * 0.54 - camX * 0.06;
        this.drawZolotoyBridge(ctx, bridgeX, h * 0.64, Math.min(1, w / 1100), false);
        this.drawParallaxHills(ctx, w, h, camX * 0.14, h * 0.72, '#2d1c2e', 44);
        this.drawVladivostokHillsideHouses(ctx, w, h, camX * 0.18, h * 0.72, 'rgba(255, 216, 148, 0.42)');
        this.drawParallaxTrees(ctx, w, h, camX * 0.28, h * 0.8, '#201322', '#8f3f42');
      } else {
        // Act I Gameplay: Authentic Russian Autumn Village (деревня — избы, берёзы, забор!)
        this.drawParallaxHills(ctx, w, h, camX * 0.12, h * 0.69, '#331f33', 38);
        this.drawVillageHousesAndFence(ctx, w, h, camX * 0.2, h * 0.74);
        this.drawParallaxTrees(ctx, w, h, camX * 0.3, h * 0.81, '#d9cfc5', '#c76d3b');
      }
    } else if (theme === 'winter') {
      // Illuminated Golden Bridge at night!
      const bridgeX = w * 0.55 - camX * 0.07;
      this.drawZolotoyBridge(ctx, bridgeX, h * 0.63, Math.min(1, w / 1080), true);

      // Vladivostok sopka city lights + festive square garlands
      this.drawParallaxHills(ctx, w, h, camX * 0.16, h * 0.74, '#16223b', 36);
      this.drawVladivostokHillsideHouses(ctx, w, h, camX * 0.2, h * 0.74, 'rgba(255, 224, 152, 0.55)');

      ctx.strokeStyle = 'rgba(255, 214, 128, 0.48)';
      ctx.lineWidth = 1.6;
      const span = 260;
      const offset = -((camX * 0.28) % span);
      for (let gx = offset - span; gx < w + span; gx += span) {
        ctx.beginPath();
        ctx.moveTo(gx, h * 0.55);
        ctx.quadraticCurveTo(gx + span / 2, h * 0.64, gx + span, h * 0.55);
        ctx.stroke();
        for (let b = 1; b <= 5; b++) {
          const t = b / 6;
          const bx = gx + span * t;
          const by = h * 0.55 + Math.sin(t * Math.PI) * (h * 0.045);
          ctx.fillStyle = 'rgba(255, 224, 140, 0.22)';
          ctx.beginPath();
          ctx.arc(bx, by, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = b % 2 === 0 ? '#ffe08a' : '#fff5d9';
          ctx.beginPath();
          ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (theme === 'sea') {
      // Amursky Bay (Амурский залив) overlooking Peschany Peninsula
      const seaY = Math.round(h * 0.54);
      const seaGrad = ctx.createLinearGradient(0, seaY, 0, h);
      seaGrad.addColorStop(0, '#8ba6b8');
      seaGrad.addColorStop(0.5, '#6a879c');
      seaGrad.addColorStop(1, '#486378');
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, seaY, w, h - seaY);

      // Far shoreline across Amursky Bay
      ctx.fillStyle = 'rgba(128, 150, 168, 0.55)';
      ctx.beginPath();
      ctx.moveTo(0, seaY);
      ctx.quadraticCurveTo(w * 0.35, seaY - 15, w * 0.72, seaY - 6);
      ctx.lineTo(w, seaY);
      ctx.closePath();
      ctx.fill();

      // Tokarevsky Lighthouse on its spit + Sportivnaya Gavan Ferris Wheel!
      this.drawTokarevskyLighthouse(ctx, w * 0.24 - camX * 0.05, seaY + 12);

      // Ferris wheel on Sportivnaya Naberezhnaya
      const fx = w * 0.76 - camX * 0.08;
      const fy = seaY - 46;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(fx, fy, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx - 22, seaY);
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + 22, seaY);
      ctx.stroke();

      // Tiny white sailboats/yachts on Amursky Bay (exact match to 2024 rotunda photo!)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      for (let i = 0; i < 4; i++) {
        const yx = ((i * 310 + 120 - camX * 0.1 + time * 5) % (w + 100) + w + 100) % (w + 100) - 50;
        const yy = seaY + 34 + (i % 3) * 26;
        ctx.beginPath();
        ctx.moveTo(yx, yy);
        ctx.lineTo(yx + 4, yy - 13);
        ctx.lineTo(yx + 9, yy);
        ctx.closePath();
        ctx.fill();
      }

      // Soaring seagulls
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 5; i++) {
        const bx = ((i * 290 - camX * 0.12 + time * 18) % (w + 120) + w + 120) % (w + 120) - 60;
        const by = h * 0.2 + (i % 3) * 44 + Math.sin(time * 2.4 + i) * 6;
        const wing = Math.sin(time * 5 + i) * 4;
        ctx.beginPath();
        ctx.moveTo(bx - 10, by - wing);
        ctx.quadraticCurveTo(bx - 4, by - 6, bx, by);
        ctx.quadraticCurveTo(bx + 4, by - 6, bx + 10, by - wing);
        ctx.stroke();
      }

      // Sea waves
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 16; i++) {
        const rx = ((i * 150 - camX * 0.14 + time * 10) % (w + 160) + w + 160) % (w + 160) - 80;
        const ry = seaY + 18 + (i % 5) * 32;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.quadraticCurveTo(rx + 22, ry - 3, rx + 46, ry);
        ctx.stroke();
      }
    } else {
      // Act IV: Russky Bridge illuminated over night strait + purple dance-floor smoke!
      this.drawRusskyBridge(ctx, w * 0.5 - camX * 0.06, h * 0.65, Math.min(1, w / 1100));

      for (let i = 0; i < 8; i++) {
        const cx = ((i * 250 - camX * 0.18 + time * 12) % (w + 320) + w + 320) % (w + 320) - 160;
        const cy = h * 0.8 + Math.sin(i * 1.4 + time * 0.8) * 24;
        ctx.fillStyle = 'rgba(255, 198, 248, 0.12)';
        ctx.beginPath();
        ctx.arc(cx, cy, 130, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 214, 248, 0.14)';
        ctx.beginPath();
        ctx.arc(cx, cy, 78, 0, Math.PI * 2);
        ctx.fill();
      }
      const beamSpan = 380;
      const beamOff = -((camX * 0.2) % beamSpan);
      ctx.fillStyle = 'rgba(255, 224, 178, 0.09)';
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

  private drawVillageHousesAndFence(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    scroll: number,
    baseY: number
  ): void {
    const span = 340;
    const off = -(scroll % span);
    for (let hx = off - span; hx < w + span; hx += span) {
      // Wooden village izba (деревянный дом с двускатной крышей и печной трубой)
      ctx.fillStyle = '#291924';
      ctx.fillRect(hx + 45, baseY - 62, 86, h - baseY + 62);
      // Pitched gable roof
      ctx.fillStyle = '#3d222b';
      ctx.beginPath();
      ctx.moveTo(hx + 34, baseY - 60);
      ctx.lineTo(hx + 88, baseY - 102);
      ctx.lineTo(hx + 142, baseY - 60);
      ctx.closePath();
      ctx.fill();
      // Brick chimney
      ctx.fillStyle = '#24141f';
      ctx.fillRect(hx + 106, baseY - 106, 12, 26);
      // Warm cozy village windows with cross mullions
      ctx.fillStyle = 'rgba(255, 214, 134, 0.72)';
      ctx.fillRect(hx + 62, baseY - 46, 18, 20);
      ctx.fillRect(hx + 96, baseY - 46, 18, 20);
      ctx.fillRect(hx + 82, baseY - 82, 12, 12);
      ctx.strokeStyle = '#291924';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(hx + 62, baseY - 46, 18, 20);
      ctx.strokeRect(hx + 96, baseY - 46, 18, 20);

      // Wooden picket fence & barn shed silhouette between village yards
      ctx.fillStyle = '#22141e';
      ctx.fillRect(hx + 145, baseY - 18, 195, 4);
      ctx.fillRect(hx + 145, baseY - 6, 195, 4);
      for (let px = 152; px < 336; px += 14) {
        ctx.fillRect(hx + px, baseY - 26, 6, 30);
      }
      // Small wooden garden shed / greenhouse silhouette
      ctx.fillStyle = 'rgba(46, 28, 38, 0.85)';
      ctx.beginPath();
      ctx.moveTo(hx + 215, baseY - 24);
      ctx.quadraticCurveTo(hx + 245, baseY - 58, hx + 275, baseY - 24);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawVladivostokHillsideHouses(
    ctx: CanvasRenderingContext2D,
    w: number,
    _h: number,
    scroll: number,
    baseY: number,
    winColor: string
  ): void {
    const span = 240;
    const off = -(scroll % span);
    for (let hx = off - span; hx < w + span; hx += span) {
      ctx.fillStyle = 'rgba(20, 14, 28, 0.62)';
      ctx.fillRect(hx + 30, baseY - 58, 38, 62);
      ctx.fillRect(hx + 88, baseY - 42, 46, 48);
      ctx.fillStyle = winColor;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 3; c++) {
          if ((r + c) % 2 === 0) {
            ctx.fillRect(hx + 36 + c * 10, baseY - 52 + r * 11, 5, 6);
          }
        }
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

    if (plat.kind === 'crumble') {
      if (plat.crumbleState === 'gone') {
        ctx.strokeStyle = 'rgba(255, 214, 150, 0.35)';
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1.6;
        ctx.strokeRect(plat.x + 2, plat.y + 2, plat.w - 4, plat.h - 4);
        ctx.restore();
        return;
      }
      const jitterX = plat.crumbleState === 'shaking' ? (Math.random() - 0.5) * 6 : 0;
      const jitterY = plat.crumbleState === 'shaking' ? (Math.random() - 0.5) * 3 : 0;
      ctx.fillStyle = plat.crumbleState === 'shaking' ? '#b85b4c' : '#6c5a6b';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(plat.x + jitterX, plat.y + jitterY, plat.w, plat.h, 7);
      ctx.fill();
      ctx.stroke();
      // Crack lines
      ctx.strokeStyle = '#2b1b29';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(plat.x + plat.w * 0.32 + jitterX, plat.y + jitterY);
      ctx.lineTo(plat.x + plat.w * 0.38 + jitterX, plat.y + plat.h * 0.6 + jitterY);
      ctx.moveTo(plat.x + plat.w * 0.68 + jitterX, plat.y + jitterY);
      ctx.lineTo(plat.x + plat.w * 0.62 + jitterX, plat.y + plat.h * 0.7 + jitterY);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (plat.kind === 'bouncy') {
      // Cute Bouncy Plush Blue Shark (Блохэй) Trampoline!
      const cx = plat.x + plat.w / 2;
      const cy = plat.y + plat.h / 2;
      const bob = Math.sin(time * 5) * 1.5;
      ctx.fillStyle = '#3b739c';
      ctx.strokeStyle = '#d9f2ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(plat.x, plat.y + bob, plat.w, plat.h, 13);
      ctx.fill();
      ctx.stroke();
      // White plush belly stripe
      ctx.fillStyle = '#f3f9fc';
      ctx.beginPath();
      ctx.roundRect(plat.x + 14, plat.y + plat.h * 0.52 + bob, plat.w - 28, plat.h * 0.38, 6);
      ctx.fill();
      // Cute shark eye + upward bounce chevron
      ctx.fillStyle = '#15202b';
      ctx.beginPath();
      ctx.arc(plat.x + plat.w - 22, plat.y + 10 + bob, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy + 2 + bob);
      ctx.lineTo(cx, cy - 6 + bob);
      ctx.lineTo(cx + 10, cy + 2 + bob);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (plat.kind === 'ice') {
      const grad = ctx.createLinearGradient(0, plat.y, 0, plat.y + Math.min(plat.h, 60));
      grad.addColorStop(0, '#daf4ff');
      grad.addColorStop(0.22, '#7db7d9');
      grad.addColorStop(1, '#263d5c');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(plat.x, plat.y, plat.w, plat.h, 8);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.fillRect(plat.x + 8, plat.y + 3, plat.w - 16, 4);
      ctx.restore();
      return;
    }

    if (plat.kind === 'marble') {
      const visualH = plat.h >= 120 ? plat.h + 380 : plat.h;
      const grad = ctx.createLinearGradient(0, plat.y, 0, plat.y + Math.min(visualH, 140));
      grad.addColorStop(0, '#f8f6f0');
      grad.addColorStop(0.2, '#dedbd4');
      grad.addColorStop(1, '#7c7e80');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(plat.x, plat.y, plat.w, visualH, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(110, 118, 128, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(plat.x + 4, plat.y + 2, plat.w - 8, 5);
      ctx.restore();
      return;
    }

    if (plat.kind === 'cloud') {
      const grad = ctx.createLinearGradient(0, plat.y, 0, plat.y + Math.min(plat.h, 70));
      grad.addColorStop(0, '#f8def6');
      grad.addColorStop(0.28, '#a069ba');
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

    const visualH = plat.h >= 120 ? plat.h + 380 : plat.h;
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.roundRect(plat.x, plat.y, plat.w, visualH, 8);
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

  private drawVladivostokRotunda(ctx: CanvasRenderingContext2D, gx: number, gy: number): void {
    // Architecturally accurate Белая ротонда на ул. Набережной во Владивостоке (1996 & 2024 photos!)
    ctx.save();
    ctx.translate(gx, gy);

    // Classical low white dome roof above entablature
    ctx.fillStyle = '#e7e5df';
    ctx.strokeStyle = '#a7a59f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -172, 108, 28, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Thick curved white circular entablature / architrave beam
    ctx.fillStyle = '#f5f3ee';
    ctx.beginPath();
    ctx.roundRect(-114, -176, 228, 22, 4);
    ctx.fill();
    ctx.stroke();
    // Molded cornice shadow underside
    ctx.fillStyle = '#d3d0c9';
    ctx.fillRect(-108, -158, 216, 4);

    // 4 Classical smooth white Doric columns with double-ring capitals & molded bases!
    const colXs = [-92, -48, 48, 92];
    for (const cx of colXs) {
      const colGrad = ctx.createLinearGradient(cx - 10, 0, cx + 10, 0);
      colGrad.addColorStop(0, '#dad7cf');
      colGrad.addColorStop(0.42, '#fbfaf7');
      colGrad.addColorStop(1, '#c5c2ba');
      ctx.fillStyle = colGrad;
      ctx.fillRect(cx - 9, -154, 18, 126);
      ctx.strokeStyle = '#a6a49d';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(cx - 9, -154, 18, 126);

      // Double-ring Doric capital (exact match to 1996 & 2024 photos!)
      ctx.fillStyle = '#f3f1eb';
      ctx.beginPath();
      ctx.roundRect(cx - 13, -156, 26, 7, 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx - 11, -149, 22, 4, 1.5);
      ctx.fill();

      // Molded round base ring resting on the parapet
      ctx.beginPath();
      ctx.roundRect(cx - 12, -32, 24, 6, 2);
      ctx.fill();
      ctx.stroke();
    }

    // Solid white plastered parapet wall with flat top coping ledge (the exact ledge you stood on!)
    ctx.fillStyle = '#e5e3dc';
    ctx.strokeStyle = '#a3a19a';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-106, -26, 212, 26);
    ctx.strokeRect(-106, -26, 212, 26);
    // Flat thick top coping stone
    ctx.fillStyle = '#faf9f5';
    ctx.fillRect(-110, -29, 220, 7);
    ctx.strokeRect(-110, -29, 220, 7);

    // Subtle wooden bench beam in front (visible at the bottom of the 2024 photo!)
    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(-16, -6, 32, 6);

    ctx.restore();
  }

  private drawChapterGoal(ctx: CanvasRenderingContext2D, world: WorldState): void {
    const goal = world.chapter.goal;
    const theme = world.chapter.theme;

    if (theme === 'sea') {
      // Exact Vladivostok Белая ротонда на Набережной!
      this.drawVladivostokRotunda(ctx, goal.x, goal.y);
      // Husband stands right on the white parapet ledge in his iconic wide stance!
      drawCharacterSprite(ctx, goal.partnerAppearance, goal.x, goal.y - 28, -1, world.time);
      this.drawHeartShape(ctx, goal.x, goal.y - 116 + Math.sin(world.time * 3.5) * 4, 8.5, '#ff8fab');
      return;
    }

    if (theme === 'waltz') {
      const glow = ctx.createRadialGradient(goal.x, goal.y - 54, 10, goal.x, goal.y - 54, 128);
      glow.addColorStop(0, 'rgba(255, 212, 244, 0.55)');
      glow.addColorStop(1, 'rgba(255, 212, 244, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y - 54, 128, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y - 48, 64, Math.PI, Math.PI * 2);
      ctx.moveTo(goal.x - 64, goal.y - 48);
      ctx.lineTo(goal.x - 64, goal.y);
      ctx.moveTo(goal.x + 64, goal.y - 48);
      ctx.lineTo(goal.x + 64, goal.y);
      ctx.stroke();

      ctx.fillStyle = '#fff9ec';
      for (const [fx, fy] of [
        [-48, -90],
        [-22, -108],
        [0, -113],
        [22, -108],
        [48, -90],
      ]) {
        ctx.beginPath();
        ctx.arc(goal.x + fx, goal.y + fy, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      drawCharacterSprite(ctx, 'sonya', goal.x - 42, goal.y, 1, world.time);
      drawCharacterSprite(ctx, 'alisa', goal.x + 42, goal.y, -1, world.time);
      drawCharacterSprite(ctx, 'black_kitten', goal.x - 78, goal.y, 1, world.time);
      drawCharacterSprite(ctx, 'bubar', goal.x + 78, goal.y, -1, world.time);
    } else {
      this.drawStreetLamp(ctx, goal.x + 48, goal.y, world.time);
    }

    drawCharacterSprite(ctx, goal.partnerAppearance, goal.x, goal.y, -1, world.time);
    this.drawHeartShape(ctx, goal.x, goal.y - 88 + Math.sin(world.time * 3.5) * 4, 8.5, '#ff8fab');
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
