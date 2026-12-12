import type { CharacterAppearance, RuntimeEnemy } from './types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function drawCharacterSprite(
  ctx: CanvasRenderingContext2D,
  appearance: CharacterAppearance,
  cx: number,
  bottomY: number,
  facing: -1 | 1,
  time: number,
  walkPhase = 0,
  scaleX = 1,
  scaleY = 1,
  hitFlash = 0
): void {
  ctx.save();
  ctx.translate(cx, bottomY);
  ctx.scale(facing * scaleX, scaleY);

  // Ground contact shadow
  ctx.fillStyle = 'rgba(10, 6, 18, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, -1, appearance === 'family_group' ? 42 : 16, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const stride = Math.sin(walkPhase * 0.14) * 5.5;
  const bob = Math.abs(Math.sin(walkPhase * 0.14)) * 2.2;

  if (appearance === 'wife_casual' || appearance === 'wife_winter' || appearance === 'wife_bride') {
    drawWife(ctx, appearance, time, stride, bob);
  } else if (
    appearance === 'husband_casual' ||
    appearance === 'husband_rotunda' ||
    appearance === 'husband_groom'
  ) {
    drawHusband(ctx, appearance, time, stride, bob);
  } else if (appearance === 'kitten') {
    drawKitten(ctx, time);
  } else if (appearance === 'calico') {
    drawCalicoCat(ctx, time);
  } else if (appearance === 'boy_bear') {
    drawBearBoy(ctx, time);
  } else if (appearance === 'family_group') {
    drawFamilyGroup(ctx, time);
  }

  if (hitFlash > 0) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fillRect(-36, -78, 72, 82);
  }

  ctx.restore();
}

function drawWife(
  ctx: CanvasRenderingContext2D,
  outfit: 'wife_casual' | 'wife_winter' | 'wife_bride',
  time: number,
  stride: number,
  bob: number
): void {
  const sway = Math.sin(time * 3.2) * 2.2;

  // Flowing back honey-blonde hair waves (matching user photos)
  ctx.fillStyle = '#c99b62';
  ctx.beginPath();
  ctx.moveTo(-10, -45 - bob);
  ctx.quadraticCurveTo(-18 - sway, -28 - bob, -13 - sway, -18 - bob);
  ctx.quadraticCurveTo(-4, -14 - bob, 4, -22 - bob);
  ctx.lineTo(6, -45 - bob);
  ctx.closePath();
  ctx.fill();

  // Wedding veil flutter for bride outfit
  if (outfit === 'wife_bride') {
    ctx.fillStyle = 'rgba(255, 252, 248, 0.48)';
    ctx.beginPath();
    ctx.moveTo(-6, -50 - bob);
    ctx.quadraticCurveTo(-24 - sway * 1.4, -36 - bob, -28 - sway * 1.8, -14 - bob);
    ctx.lineTo(-10 - sway, -12 - bob);
    ctx.quadraticCurveTo(-8, -32 - bob, -2, -46 - bob);
    ctx.closePath();
    ctx.fill();
  }

  // Legs / shoes
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  const legColor = outfit === 'wife_bride' ? '#f3cbb4' : '#262837';
  const shoeColor = outfit === 'wife_bride' ? '#fff9f2' : '#43332d';

  ctx.strokeStyle = legColor;
  ctx.beginPath();
  ctx.moveTo(-4, -18 - bob);
  ctx.lineTo(-4 - stride * 0.7, -3);
  ctx.moveTo(4, -18 - bob);
  ctx.lineTo(4 + stride * 0.7, -3);
  ctx.stroke();

  ctx.fillStyle = shoeColor;
  ctx.beginPath();
  ctx.ellipse(-3 - stride * 0.7, -2.5, 4.5, 2.5, 0, 0, Math.PI * 2);
  ctx.ellipse(5 + stride * 0.7, -2.5, 4.5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Torso / Outfit
  if (outfit === 'wife_bride') {
    // Ivory midi wedding dress (matching rotunda & dance photos)
    ctx.fillStyle = '#fcf8f2';
    ctx.strokeStyle = '#d9cfc1';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-7, -36 - bob);
    ctx.lineTo(7, -36 - bob);
    ctx.lineTo(14, -12 - bob);
    ctx.quadraticCurveTo(0, -8 - bob, -15, -12 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle pearl necklace
    ctx.fillStyle = '#fffdf8';
    for (let i = -3; i <= 3; i += 2) {
      ctx.beginPath();
      ctx.arc(i, -35 - bob + Math.abs(i) * 0.25, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (outfit === 'wife_winter') {
    // Black puffer jacket (matching snowy square photo!)
    ctx.fillStyle = '#1b1d24';
    ctx.strokeStyle = '#313542';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, -10, -37 - bob, 20, 21, 6);
    ctx.fill();
    ctx.stroke();
    // Puffer horizontal seams
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.moveTo(-9, -30 - bob);
    ctx.lineTo(9, -30 - bob);
    ctx.moveTo(-9, -23 - bob);
    ctx.lineTo(9, -23 - bob);
    ctx.stroke();
  } else {
    // Cozy warm cream sweater + autumn burgundy scarf
    ctx.fillStyle = '#f3e5d0';
    ctx.strokeStyle = '#c5ad8c';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, -9, -36 - bob, 18, 20, 5);
    ctx.fill();
    ctx.stroke();

    // Flowing burgundy autumn scarf
    ctx.fillStyle = '#a83c4b';
    drawRoundedRect(ctx, -9, -37 - bob, 18, 5.5, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-7, -33 - bob);
    ctx.quadraticCurveTo(-17 - sway, -28 - bob, -19 - sway * 1.2, -21 - bob);
    ctx.lineTo(-13 - sway, -19 - bob);
    ctx.quadraticCurveTo(-11, -27 - bob, -4, -32 - bob);
    ctx.closePath();
    ctx.fill();
  }

  // Head
  ctx.fillStyle = '#f7d5be';
  ctx.beginPath();
  ctx.arc(0, -45 - bob, 10.5, 0, Math.PI * 2);
  ctx.fill();

  // Soft rosy cheek & blue-grey eye & warm smile
  ctx.fillStyle = 'rgba(232, 130, 145, 0.45)';
  ctx.beginPath();
  ctx.ellipse(5, -42.5 - bob, 2.6, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2d4658';
  ctx.beginPath();
  ctx.arc(4.2, -45.5 - bob, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(4.8, -46.2 - bob, 0.65, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#b76a6c';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(4.5, -41.5 - bob, 2.3, 0.2, Math.PI * 0.85);
  ctx.stroke();

  // Front wavy honey-blonde hair crown
  ctx.fillStyle = '#d7ad73';
  ctx.beginPath();
  ctx.arc(-1, -47 - bob, 10.5, Math.PI * 0.9, Math.PI * 2.08);
  ctx.quadraticCurveTo(9, -46 - bob, 6, -40 - bob);
  ctx.quadraticCurveTo(2, -48 - bob, -5, -45 - bob);
  ctx.quadraticCurveTo(-10, -42 - bob, -9, -35 - bob);
  ctx.closePath();
  ctx.fill();

  // Cream knit beanie in winter chapter (matching winter family photo!)
  if (outfit === 'wife_winter') {
    ctx.fillStyle = '#efe5d2';
    ctx.strokeStyle = '#c8baa0';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, -48 - bob, 11.2, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, -11.5, -51 - bob, 23, 5, 2.5);
    ctx.fill();
    ctx.stroke();
  }
}

function drawHusband(
  ctx: CanvasRenderingContext2D,
  outfit: 'husband_casual' | 'husband_rotunda' | 'husband_groom',
  time: number,
  stride: number,
  bob: number
): void {
  const breathe = Math.sin(time * 2.4) * 1.1;

  // Tall legs + signature olive-green sneakers (New Balance from wedding photos!)
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.strokeStyle = outfit === 'husband_rotunda' ? '#252124' : '#4a3228';
  const stance = outfit === 'husband_rotunda' ? 9 : 4.5;

  ctx.beginPath();
  ctx.moveTo(-4, -22 - bob);
  ctx.lineTo(-stance - stride * 0.5, -4);
  ctx.moveTo(4, -22 - bob);
  ctx.lineTo(stance + stride * 0.5, -4);
  ctx.stroke();

  // Olive-green sneakers with cream sole
  for (const sx of [-stance - stride * 0.5, stance + stride * 0.5]) {
    ctx.fillStyle = '#6f6c47';
    ctx.beginPath();
    ctx.ellipse(sx + 1, -3.5, 5.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ede7da';
    ctx.fillRect(sx - 4, -2, 10, 2);
  }

  // Torso
  if (outfit === 'husband_rotunda') {
    // Crisp white dress shirt + slim black tie (exact seaside rotunda photo!)
    ctx.fillStyle = '#f8f8fa';
    ctx.strokeStyle = '#cfd5df';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, -10, -44 - bob - breathe * 0.4, 20, 23, 4);
    ctx.fill();
    ctx.stroke();

    // Black tie
    ctx.fillStyle = '#191a20';
    ctx.beginPath();
    ctx.moveTo(0, -42 - bob);
    ctx.lineTo(2.4, -26 - bob);
    ctx.lineTo(0, -23 - bob);
    ctx.lineTo(-2.4, -26 - bob);
    ctx.closePath();
    ctx.fill();
  } else {
    // Chocolate-brown tailored suit jacket (exact car & studio wedding photos!)
    ctx.fillStyle = '#503429';
    ctx.strokeStyle = '#332018';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, -11, -44 - bob - breathe * 0.4, 22, 24, 5);
    ctx.fill();
    ctx.stroke();

    // White shirt V + black tie
    ctx.fillStyle = '#faf8f5';
    ctx.beginPath();
    ctx.moveTo(-4, -44 - bob);
    ctx.lineTo(4, -44 - bob);
    ctx.lineTo(0, -32 - bob);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1a191d';
    ctx.beginPath();
    ctx.moveTo(-1.2, -43 - bob);
    ctx.lineTo(1.2, -43 - bob);
    ctx.lineTo(1.4, -34 - bob);
    ctx.lineTo(0, -31 - bob);
    ctx.lineTo(-1.4, -34 - bob);
    ctx.closePath();
    ctx.fill();

    // Ivory rose boutonniere
    if (outfit === 'husband_groom') {
      ctx.fillStyle = '#fbf0d8';
      ctx.beginPath();
      ctx.arc(5.5, -37 - bob, 2.6, 0, Math.PI * 2);
      ctx.fill();

      // Holding cream white rose bouquet!
      ctx.fillStyle = '#486a46';
      ctx.fillRect(10, -31 - bob, 4, 9);
      ctx.fillStyle = '#fff9eb';
      for (const [rx, ry] of [
        [10, -34],
        [14, -35],
        [12, -38],
        [16, -32],
      ]) {
        ctx.beginPath();
        ctx.arc(rx, ry - bob, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Head
  ctx.fillStyle = '#f2cbb5';
  ctx.beginPath();
  ctx.arc(0, -53 - bob, 10.5, 0, Math.PI * 2);
  ctx.fill();

  // Dark expressive brows & eyes & gentle smile
  ctx.strokeStyle = '#251a17';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(2, -56.5 - bob);
  ctx.lineTo(7, -56 - bob);
  ctx.stroke();

  ctx.fillStyle = '#231916';
  ctx.beginPath();
  ctx.arc(4.5, -53.5 - bob, 1.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#9c6356';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(4.5, -49.5 - bob, 2.3, 0.2, Math.PI * 0.8);
  ctx.stroke();

  // Dark brown hair combed neatly to side
  ctx.fillStyle = '#231815';
  ctx.beginPath();
  ctx.arc(-0.5, -55 - bob, 10.8, Math.PI * 0.92, Math.PI * 2.05);
  ctx.quadraticCurveTo(6, -59 - bob, -2, -58 - bob);
  ctx.quadraticCurveTo(-9, -57 - bob, -10.5, -51 - bob);
  ctx.closePath();
  ctx.fill();
}

function drawKitten(ctx: CanvasRenderingContext2D, time: number): void {
  const purr = Math.sin(time * 4.5) * 1.5;

  // Tail wagging
  ctx.strokeStyle = '#8b8a8f';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-11, -9);
  ctx.quadraticCurveTo(-20, -18 + purr * 2, -16, -26 + purr);
  ctx.stroke();

  // Plump white body with grey tabby back patch (matching photo 2!)
  ctx.fillStyle = '#f8f6f2';
  ctx.beginPath();
  ctx.ellipse(0, -10, 13, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#8d8c92';
  ctx.beginPath();
  ctx.ellipse(-4, -13, 7, 5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = '#fbf9f6';
  ctx.beginPath();
  ctx.arc(6, -20 + purr * 0.4, 9.5, 0, Math.PI * 2);
  ctx.fill();

  // Grey tabby cap + cute ears
  ctx.fillStyle = '#8f8b88';
  ctx.beginPath();
  ctx.moveTo(-1, -26 + purr * 0.4);
  ctx.lineTo(1, -35 + purr * 0.4);
  ctx.lineTo(6, -28 + purr * 0.4);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(8, -28 + purr * 0.4);
  ctx.lineTo(13, -35 + purr * 0.4);
  ctx.lineTo(14, -25 + purr * 0.4);
  ctx.closePath();
  ctx.fill();

  // Inner pink ear
  ctx.fillStyle = '#f2b8bd';
  ctx.beginPath();
  ctx.moveTo(1, -28 + purr * 0.4);
  ctx.lineTo(2, -32 + purr * 0.4);
  ctx.lineTo(4.5, -28 + purr * 0.4);
  ctx.closePath();
  ctx.fill();

  // Big round dark eyes + pink nose
  ctx.fillStyle = '#1b1719';
  ctx.beginPath();
  ctx.arc(9.5, -20.5 + purr * 0.4, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(10.2, -21.2 + purr * 0.4, 0.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e7959e';
  ctx.beginPath();
  ctx.arc(13.5, -18 + purr * 0.4, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Playful white front paws
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(8, -3, 3.6, 2.4, 0, 0, Math.PI * 2);
  ctx.ellipse(-4, -3, 3.6, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCalicoCat(ctx: CanvasRenderingContext2D, time: number): void {
  const sway = Math.sin(time * 2.5) * 1.4;

  // Fluffy calico tail
  ctx.strokeStyle = '#d97a32';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-13, -10);
  ctx.quadraticCurveTo(-24, -18 + sway * 2, -19, -29 + sway);
  ctx.stroke();

  // Regal sitting tricolor body (ginger, black, snowy white chest — matching photo 6!)
  ctx.fillStyle = '#e08438';
  ctx.beginPath();
  ctx.ellipse(-1, -13, 14, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Black calico patch on back
  ctx.fillStyle = '#241e22';
  ctx.beginPath();
  ctx.ellipse(-7, -14, 7.5, 7, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Fluffy snowy white chest & front paws
  ctx.fillStyle = '#fdfaf5';
  ctx.beginPath();
  ctx.ellipse(6, -11, 7.5, 9, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = '#e2883c';
  ctx.beginPath();
  ctx.arc(6, -26, 10.5, 0, Math.PI * 2);
  ctx.fill();

  // Iconic black left-forehead/ear patch from photo 6!
  ctx.fillStyle = '#211c1f';
  ctx.beginPath();
  ctx.moveTo(-1, -33);
  ctx.lineTo(1, -42);
  ctx.lineTo(7, -34);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#d9792f';
  ctx.beginPath();
  ctx.moveTo(9, -34);
  ctx.lineTo(15, -42);
  ctx.lineTo(15, -31);
  ctx.closePath();
  ctx.fill();

  // Intense golden-green eyes
  ctx.fillStyle = '#d6c964';
  ctx.beginPath();
  ctx.ellipse(10.5, -26.5, 2.5, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#181416';
  ctx.fillRect(10.2, -28, 1.1, 3);

  // Whiskers
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(14, -24);
  ctx.lineTo(22, -25);
  ctx.moveTo(14, -22.5);
  ctx.lineTo(21, -21);
  ctx.stroke();
}

function drawBearBoy(ctx: CanvasRenderingContext2D, time: number): void {
  const hop = Math.abs(Math.sin(time * 3.4)) * 2.5;

  // Cute shoes
  ctx.fillStyle = '#334057';
  ctx.beginPath();
  ctx.ellipse(-4, -2.5, 4, 2.4, 0, 0, Math.PI * 2);
  ctx.ellipse(4, -2.5, 4, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Blue fuzzy bear-ears hoodie body (matching photo 4!)
  ctx.fillStyle = '#3b5882';
  ctx.strokeStyle = '#253a59';
  ctx.lineWidth = 1.2;
  drawRoundedRect(ctx, -10, -26 - hop, 20, 22, 6);
  ctx.fill();
  ctx.stroke();

  // Reddish wooden button on collar
  ctx.fillStyle = '#8b3e42';
  ctx.beginPath();
  ctx.arc(2, -21 - hop, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Blue hood with white plush sherpa trim & TWO FUZZY WHITE BEAR EARS!
  ctx.fillStyle = '#f2ede4';
  ctx.beginPath();
  ctx.ellipse(-9, -46 - hop, 4, 6.5, -0.35, 0, Math.PI * 2);
  ctx.ellipse(9, -46 - hop, 4, 6.5, 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3b5882';
  ctx.beginPath();
  ctx.arc(0, -35 - hop, 12.5, 0, Math.PI * 2);
  ctx.fill();

  // Plush white lining
  ctx.fillStyle = '#efe8db';
  ctx.beginPath();
  ctx.arc(1, -35 - hop, 10.2, 0, Math.PI * 2);
  ctx.fill();

  // Cute round face with puffed cheeks
  ctx.fillStyle = '#f7cfb5';
  ctx.beginPath();
  ctx.arc(1.5, -34.5 - hop, 8.6, 0, Math.PI * 2);
  ctx.fill();

  // Brown bangs
  ctx.fillStyle = '#5c4132';
  ctx.beginPath();
  ctx.arc(1.5, -36 - hop, 8.2, Math.PI * 1.1, Math.PI * 1.9);
  ctx.fill();

  // Puffed rosy cheek & cute pout
  ctx.fillStyle = 'rgba(235, 118, 128, 0.5)';
  ctx.beginPath();
  ctx.arc(6.5, -32.5 - hop, 2.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#251c1a';
  ctx.beginPath();
  ctx.arc(5, -35.5 - hop, 1.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawFamilyGroup(ctx: CanvasRenderingContext2D, time: number): void {
  const sway = Math.sin(time * 2) * 0.8;

  // 4 beloved family members from the snowy winter square photo!
  // 1. Sister in cream puffer jacket & grey hood (left)
  ctx.save();
  ctx.translate(-32, 0);
  ctx.fillStyle = '#efe7d4';
  drawRoundedRect(ctx, -9, -36, 18, 22, 5);
  ctx.fill();
  ctx.fillStyle = '#2d3544';
  ctx.fillRect(-6, -15, 5, 13);
  ctx.fillRect(1, -15, 5, 13);
  ctx.fillStyle = '#bfc4cc';
  ctx.beginPath();
  ctx.arc(0, -44, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6d1ba';
  ctx.beginPath();
  ctx.arc(1, -44, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Mom in black winter coat & warm red-patterned scarf (center-left)
  ctx.save();
  ctx.translate(-8, 0);
  ctx.fillStyle = '#1b1d24';
  drawRoundedRect(ctx, -10, -40, 20, 28, 5);
  ctx.fill();
  ctx.fillStyle = '#b9363f';
  drawRoundedRect(ctx, -8, -40, 16, 6, 3);
  ctx.fill();
  ctx.fillStyle = '#f2c8b0';
  ctx.beginPath();
  ctx.arc(0, -48, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6c4938';
  ctx.beginPath();
  ctx.arc(0, -50, 8.8, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Boy in grey fur-hood winter parka & beanie (front-center)
  ctx.save();
  ctx.translate(10, 2 + sway);
  ctx.fillStyle = '#8b929d';
  drawRoundedRect(ctx, -9, -28, 18, 18, 5);
  ctx.fill();
  ctx.fillStyle = '#c49d68';
  ctx.beginPath();
  ctx.arc(0, -33, 9.5, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fill();
  ctx.fillStyle = '#f6ceb6';
  ctx.beginPath();
  ctx.arc(0, -33, 6.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#484d57';
  ctx.beginPath();
  ctx.arc(0, -36, 7.2, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Dad / Uncle in black winter leather coat, white shirt & tie, grey trousers (right)
  ctx.save();
  ctx.translate(32, 0);
  ctx.fillStyle = '#8c9099';
  ctx.fillRect(-6, -18, 5, 16);
  ctx.fillRect(1, -18, 5, 16);
  ctx.fillStyle = '#1c1d22';
  drawRoundedRect(ctx, -11, -44, 22, 27, 5);
  ctx.fill();
  ctx.fillStyle = '#f8f9fc';
  ctx.beginPath();
  ctx.moveTo(-3.5, -44);
  ctx.lineTo(3.5, -44);
  ctx.lineTo(0, -33);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#18181b';
  ctx.fillRect(-1, -43, 2, 10);
  ctx.fillStyle = '#f2c5ad';
  ctx.beginPath();
  ctx.arc(0, -53, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9a8068';
  ctx.beginPath();
  ctx.arc(0, -56, 8.6, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawEnemySprite(
  ctx: CanvasRenderingContext2D,
  e: RuntimeEnemy,
  time: number
): void {
  ctx.save();
  const cx = e.x + e.w / 2;
  const cy = e.y + e.h / 2;
  ctx.translate(cx, cy);

  if (e.state === 'ko') {
    ctx.rotate((0.45 - e.koTimer) * 9 * e.facing);
    ctx.globalAlpha = Math.max(0, e.koTimer / 0.45);
  }

  const telegraphPulse = e.state === 'telegraph' ? 1 + Math.sin(time * 36) * 0.12 : 1;

  if (e.kind === 'chaser') {
    // Серый Хмурик (Grumpy Dusk Spirit)
    ctx.scale(e.facing * telegraphPulse, telegraphPulse);
    ctx.fillStyle = e.state === 'telegraph' ? '#e07a5f' : '#4a4e69';
    ctx.strokeStyle = '#1e1b2c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 16, Math.PI, Math.PI * 2);
    ctx.lineTo(16, 13);
    ctx.lineTo(8, 9);
    ctx.lineTo(0, 14);
    ctx.lineTo(-8, 9);
    ctx.lineTo(-16, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Angry slanted eyes
    ctx.fillStyle = '#fefae0';
    ctx.beginPath();
    ctx.arc(5, -2, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d1a26';
    ctx.beginPath();
    ctx.arc(6.2, -2, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1d1a26';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1, -7);
    ctx.lineTo(9, -4.5);
    ctx.stroke();
  } else if (e.kind === 'bouncer') {
    // Вихрь-Прыгун (Bouncing Gust Spirit)
    const squashX = e.state === 'telegraph' ? 1.24 : 1;
    const squashY = e.state === 'telegraph' ? 0.76 : 1;
    ctx.scale(squashX, squashY);

    ctx.fillStyle = e.state === 'telegraph' ? '#f4a261' : '#5e548e';
    ctx.strokeStyle = '#231942';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Swirling wind ring
    ctx.strokeStyle = '#e0b1cb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 10, time * 5, time * 5 + Math.PI * 1.3);
    ctx.stroke();

    ctx.fillStyle = '#fff5e4';
    ctx.beginPath();
    ctx.arc(-4, -2, 2.5, 0, Math.PI * 2);
    ctx.arc(5, -2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Тучка-Метатель (Cloud Kiter)
    ctx.scale(telegraphPulse, telegraphPulse);
    ctx.fillStyle = e.state === 'telegraph' ? '#f2cc8f' : '#6c7595';
    ctx.strokeStyle = '#23283c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-11, 2, 10, 0, Math.PI * 2);
    ctx.arc(0, -4, 13, 0, Math.PI * 2);
    ctx.arc(12, 2, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1b1d29';
    ctx.beginPath();
    ctx.arc(-4, 0, 2, 0, Math.PI * 2);
    ctx.arc(5, 0, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Clear exclamation telegraph marker above head
  if (e.state === 'telegraph') {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 16px Manrope, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -22);
  }

  if (e.hitFlash > 0) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(-30, -30, 60, 60);
  }

  ctx.restore();
}
