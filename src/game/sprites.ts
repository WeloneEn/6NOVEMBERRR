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
  const baseScale = 1.12;
  ctx.scale(facing * scaleX * baseScale, scaleY * baseScale);

  // Soft contact shadow
  ctx.fillStyle = 'rgba(10, 6, 18, 0.30)';
  ctx.beginPath();
  ctx.ellipse(0, -1, appearance === 'family_group' ? 44 : 16, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const stride = Math.sin(walkPhase * 0.14) * 5.8;
  const bob = Math.abs(Math.sin(walkPhase * 0.14)) * 2.2;

  if (appearance === 'wife_casual' || appearance === 'wife_winter' || appearance === 'wife_bride') {
    drawWife(ctx, appearance, time, stride, bob);
  } else if (
    appearance === 'husband_spiky' ||
    appearance === 'husband_casual' ||
    appearance === 'husband_rotunda' ||
    appearance === 'husband_groom'
  ) {
    drawHusband(ctx, appearance, time, stride, bob);
  } else if (appearance === 'sonya') {
    drawSonya(ctx, time);
  } else if (appearance === 'alisa') {
    drawAlisa(ctx, time);
  } else if (appearance === 'black_kitten') {
    drawBlackKitten(ctx, time);
  } else if (appearance === 'bubar') {
    drawBubar(ctx, time);
  } else if (appearance === 'boy_bear') {
    drawBearBoy(ctx, time);
  } else if (appearance === 'family_group') {
    drawFamilyGroup(ctx, time);
  }

  if (hitFlash > 0) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fillRect(-40, -90, 80, 94);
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
  const sway = Math.sin(time * 3.1) * 2.2;

  // Flowing honey-blonde wavy hair (back silhouette)
  ctx.fillStyle = '#bd9058';
  ctx.strokeStyle = '#735331';
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-10, -47 - bob);
  ctx.bezierCurveTo(-19 - sway, -36 - bob, -16 - sway, -24 - bob, -13 - sway * 1.1, -15 - bob);
  ctx.quadraticCurveTo(-4, -12 - bob, 4, -20 - bob);
  ctx.lineTo(6, -46 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden sunlit hair wave highlight
  ctx.strokeStyle = 'rgba(246, 218, 158, 0.58)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-11, -40 - bob);
  ctx.quadraticCurveTo(-15 - sway * 0.8, -30 - bob, -11 - sway, -21 - bob);
  ctx.stroke();

  // Sheer tulle bridal veil in Acts III & IV
  if (outfit === 'wife_bride') {
    ctx.fillStyle = 'rgba(255, 252, 248, 0.45)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-6, -52 - bob);
    ctx.bezierCurveTo(-24 - sway * 1.3, -40 - bob, -30 - sway * 1.7, -24 - bob, -28 - sway * 2, -10 - bob);
    ctx.lineTo(-10 - sway, -11 - bob);
    ctx.quadraticCurveTo(-9, -32 - bob, -2, -48 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Legs & footwear
  ctx.lineWidth = outfit === 'wife_winter' ? 5.2 : 4.6;
  ctx.lineCap = 'round';
  const legColor =
    outfit === 'wife_bride' ? '#f5cdb6' : outfit === 'wife_winter' ? '#3d414a' : '#25293a';
  const shoeColor = outfit === 'wife_bride' ? '#fffaf4' : '#f4f0e8';

  ctx.strokeStyle = legColor;
  ctx.beginPath();
  ctx.moveTo(-4, -18 - bob);
  ctx.lineTo(-4 - stride * 0.72, -3.5);
  ctx.moveTo(4, -18 - bob);
  ctx.lineTo(4 + stride * 0.72, -3.5);
  ctx.stroke();

  ctx.fillStyle = shoeColor;
  ctx.strokeStyle = '#33282e';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(-3 - stride * 0.72, -2.5, 4.8, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(5 + stride * 0.72, -2.5, 4.8, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Outfit
  if (outfit === 'wife_bride') {
    // Ivory midi wedding dress (Aug 17, 2024!)
    ctx.fillStyle = '#fcf8f2';
    ctx.strokeStyle = '#c8bfb3';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-6.5, -37 - bob);
    ctx.lineTo(6.5, -37 - bob);
    ctx.lineTo(15.5, -11 - bob);
    ctx.quadraticCurveTo(0, -7 - bob, -16, -11 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(180, 168, 158, 0.35)';
    ctx.beginPath();
    ctx.moveTo(-2, -30 - bob);
    ctx.lineTo(-5, -10 - bob);
    ctx.moveTo(3, -30 - bob);
    ctx.lineTo(6, -10 - bob);
    ctx.stroke();

    // Two-strand pearl necklace
    ctx.fillStyle = '#fffef9';
    for (let i = -4; i <= 4; i += 2) {
      ctx.beginPath();
      ctx.arc(i, -36.5 - bob + Math.abs(i) * 0.28, 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (outfit === 'wife_winter') {
    // Cream-WHITE quilted winter puffer jacket (exact winter & housewarming photo!)
    ctx.fillStyle = '#f8f3e8';
    ctx.strokeStyle = '#bfb4a0';
    ctx.lineWidth = 1.25;
    drawRoundedRect(ctx, -11, -38 - bob, 22, 22.5, 6.5);
    ctx.fill();
    ctx.stroke();

    // Soft white puffer hood resting behind collar
    ctx.fillStyle = '#f2ebdc';
    ctx.beginPath();
    ctx.ellipse(-6, -37.5 - bob, 5.5, 3.2, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Subtle quilted horizontal seams
    ctx.strokeStyle = 'rgba(176, 164, 145, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-9.5, -31.5 - bob);
    ctx.lineTo(9.5, -31.5 - bob);
    ctx.moveTo(-9.5, -24.5 - bob);
    ctx.lineTo(9.5, -24.5 - bob);
    ctx.stroke();

    // Burgundy top peeking inside collar + center zip line + little brown hem tag
    ctx.fillStyle = '#992b3d';
    ctx.beginPath();
    ctx.moveTo(-3.2, -37.5 - bob);
    ctx.lineTo(3.2, -37.5 - bob);
    ctx.lineTo(0, -30.5 - bob);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#cfc4b0';
    ctx.beginPath();
    ctx.moveTo(0, -30.5 - bob);
    ctx.lineTo(0, -16 - bob);
    ctx.stroke();

    ctx.fillStyle = '#9e6b43';
    ctx.fillRect(5.5, -19 - bob, 3, 2.2);
  } else {
    // Signature burgundy zip hoodie over white tee
    ctx.fillStyle = '#9e2a42';
    ctx.strokeStyle = '#5c1423';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, -9.5, -37 - bob, 19, 21, 5.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#faf7f2';
    ctx.beginPath();
    ctx.moveTo(-3.5, -37 - bob);
    ctx.lineTo(3.5, -37 - bob);
    ctx.lineTo(0, -29 - bob);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#d6d9e0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0.5, -28 - bob, 1.6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f2dfbe';
    ctx.beginPath();
    ctx.moveTo(-7, -34 - bob);
    ctx.quadraticCurveTo(-16 - sway, -29 - bob, -18 - sway * 1.2, -23 - bob);
    ctx.lineTo(-12 - sway, -21 - bob);
    ctx.quadraticCurveTo(-10, -28 - bob, -4, -33 - bob);
    ctx.closePath();
    ctx.fill();
  }

  // Head with clean visible face contour
  ctx.fillStyle = '#f9dac6';
  ctx.strokeStyle = '#ab806b';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(0, -46.5 - bob, 10.6, 11.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Front wavy honey-blonde hair — swept cleanly ABOVE eyes & behind temple so face is 100% open & cute!
  ctx.fillStyle = '#dbb176';
  ctx.strokeStyle = '#8b663d';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(-1.0, -49.2 - bob, 10.8, Math.PI * 0.92, Math.PI * 1.98);
  ctx.quadraticCurveTo(6.2, -54.5 - bob, -0.5, -52.5 - bob);
  ctx.quadraticCurveTo(-6.2, -50.2 - bob, -7.8, -37.5 - bob);
  ctx.quadraticCurveTo(-11.2, -42.5 - bob, -11.4, -49 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cute rosy blush + tiny freckles
  ctx.fillStyle = 'rgba(235, 134, 149, 0.40)';
  ctx.beginPath();
  ctx.ellipse(4.8, -43.6 - bob, 2.6, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(175, 118, 92, 0.45)';
  ctx.fillRect(3.4, -44.2 - bob, 0.9, 0.9);
  ctx.fillRect(5.5, -43.6 - bob, 0.9, 0.9);

  // Expressive blue-grey eyes (front & subtle far eye for unmistakable likeness!)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(4.6, -47.2 - bob, 2.7, 2.15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4c7391';
  ctx.beginPath();
  ctx.arc(5.0, -47.2 - bob, 1.75, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#18212b';
  ctx.beginPath();
  ctx.arc(5.2, -47.2 - bob, 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(5.8, -47.9 - bob, 0.6, 0, Math.PI * 2);
  ctx.fill();

  // Delicate winged eyeliner + warm blonde-brown brow
  ctx.strokeStyle = '#241b22';
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(2.0, -48.4 - bob);
  ctx.quadraticCurveTo(4.8, -49.8 - bob, 8.0, -48.8 - bob);
  ctx.stroke();
  ctx.strokeStyle = '#9c7853';
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(2.0, -51.1 - bob);
  ctx.quadraticCurveTo(4.8, -51.9 - bob, 7.5, -50.9 - bob);
  ctx.stroke();

  // Warm rose-pink lips with cheerful smile
  ctx.fillStyle = '#db8492';
  ctx.beginPath();
  ctx.ellipse(5.0, -41.4 - bob, 2.4, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9e5361';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(3.0, -41.5 - bob);
  ctx.quadraticCurveTo(5.1, -40.5 - bob, 7.2, -41.7 - bob);
  ctx.stroke();

  // Pearl drop earring for bride
  if (outfit === 'wife_bride') {
    ctx.fillStyle = '#fffef9';
    ctx.beginPath();
    ctx.arc(-5.5, -42.5 - bob, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHusband(
  ctx: CanvasRenderingContext2D,
  outfit: 'husband_spiky' | 'husband_casual' | 'husband_rotunda' | 'husband_groom',
  time: number,
  stride: number,
  bob: number
): void {
  const breathe = Math.sin(time * 2.3) * 1.0;

  ctx.lineWidth = 5.2;
  ctx.lineCap = 'round';
  ctx.strokeStyle =
    outfit === 'husband_rotunda'
      ? '#252126'
      : outfit === 'husband_spiky'
      ? '#344154'
      : '#4a3127';
  const stance = outfit === 'husband_rotunda' ? 10 : 4.8;

  ctx.beginPath();
  ctx.moveTo(-4, -24 - bob);
  ctx.lineTo(-stance - stride * 0.5, -4.5);
  ctx.moveTo(4, -24 - bob);
  ctx.lineTo(stance + stride * 0.5, -4.5);
  ctx.stroke();

  // Olive-green New Balance sneakers with cream sole & tiny 'N'
  for (const sx of [-stance - stride * 0.5, stance + stride * 0.5]) {
    ctx.fillStyle = '#6f6c45';
    ctx.strokeStyle = '#33311f';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(sx + 1, -3.8, 6.2, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f0eae0';
    ctx.fillRect(sx - 4.8, -2.2, 11.4, 2.2);
    ctx.fillStyle = '#e8dfc9';
    ctx.fillRect(sx - 0.5, -5.0, 2.2, 2.2);
  }

  if (outfit === 'husband_spiky') {
    ctx.fillStyle = '#20222a';
    ctx.strokeStyle = '#111218';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, -11.5, -47 - bob, 23, 25, 5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#c9ccd4';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-2.5, -45 - bob);
    ctx.lineTo(-3, -36 - bob);
    ctx.moveTo(2.5, -45 - bob);
    ctx.lineTo(3, -36 - bob);
    ctx.stroke();
  } else if (outfit === 'husband_casual') {
    ctx.fillStyle = '#dcd9d0';
    ctx.strokeStyle = '#222429';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, -11.5, -47 - bob, 23, 25, 5);
    ctx.fill();
    ctx.fillStyle = '#22242b';
    ctx.fillRect(-11, -40 - bob, 22, 4);
    ctx.fillRect(-11, -31 - bob, 22, 4);
    ctx.fillRect(-5, -47 - bob, 4, 24);
    ctx.fillRect(4, -47 - bob, 4, 24);
    ctx.stroke();
  } else if (outfit === 'husband_rotunda') {
    ctx.fillStyle = '#fafafd';
    ctx.strokeStyle = '#c8ced8';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, -10.5, -47 - bob - breathe * 0.3, 21, 25, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1a1b22';
    ctx.beginPath();
    ctx.moveTo(0, -45 - bob);
    ctx.lineTo(2.5, -27 - bob);
    ctx.lineTo(0, -24 - bob);
    ctx.lineTo(-2.5, -27 - bob);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#533529';
    ctx.strokeStyle = '#2e1c15';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, -11.5, -47 - bob - breathe * 0.3, 23, 25, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fcfaf6';
    ctx.beginPath();
    ctx.moveTo(-4.2, -47 - bob);
    ctx.lineTo(4.2, -47 - bob);
    ctx.lineTo(0, -34 - bob);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#19181d';
    ctx.beginPath();
    ctx.moveTo(-1.3, -46 - bob);
    ctx.lineTo(1.3, -46 - bob);
    ctx.lineTo(1.5, -36 - bob);
    ctx.lineTo(0, -33 - bob);
    ctx.lineTo(-1.5, -36 - bob);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fbf0d8';
    ctx.beginPath();
    ctx.arc(5.8, -39.5 - bob, 2.7, 0, Math.PI * 2);
    ctx.fill();

    // White rose bouquet
    ctx.fillStyle = '#486a46';
    ctx.fillRect(10.5, -33 - bob, 4.5, 10);
    ctx.fillStyle = '#fff9ec';
    ctx.strokeStyle = '#d4c3a3';
    ctx.lineWidth = 0.7;
    for (const [rx, ry] of [
      [10.5, -36],
      [15, -37],
      [12.5, -40.5],
      [17, -34],
      [13.2, -33.5],
    ]) {
      ctx.beginPath();
      ctx.arc(rx, ry - bob, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Head
  ctx.fillStyle = '#f2cbb5';
  ctx.strokeStyle = '#9c715e';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(0, -56.5 - bob, 10.6, 11.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Signature thick dark straight eyebrows
  ctx.strokeStyle = '#221714';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(1.4, -60.5 - bob);
  ctx.lineTo(7.4, -60.1 - bob);
  ctx.stroke();

  // Warm hazel-brown eye
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(4.6, -57.2 - bob, 2.4, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#63412b';
  ctx.beginPath();
  ctx.arc(4.9, -57.2 - bob, 1.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#18120f';
  ctx.beginPath();
  ctx.arc(5.1, -57.2 - bob, 0.75, 0, Math.PI * 2);
  ctx.fill();

  // Subtle calm smirk
  ctx.strokeStyle = 'rgba(72, 48, 38, 0.35)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(2.8, -53.2 - bob);
  ctx.lineTo(6.8, -53.2 - bob);
  ctx.stroke();

  ctx.strokeStyle = '#945c50';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(2.5, -51.4 - bob);
  ctx.quadraticCurveTo(5.0, -50.6 - bob, 7.2, -52.0 - bob);
  ctx.stroke();

  // Hair
  ctx.fillStyle = '#241916';
  if (outfit === 'husband_spiky') {
    ctx.beginPath();
    ctx.moveTo(-11, -57 - bob);
    ctx.lineTo(-17, -70 - bob);
    ctx.lineTo(-9, -66 - bob);
    ctx.lineTo(-11, -80 - bob);
    ctx.lineTo(-3, -68 - bob);
    ctx.lineTo(0, -83 - bob);
    ctx.lineTo(4, -68 - bob);
    ctx.lineTo(11, -78 - bob);
    ctx.lineTo(9, -66 - bob);
    ctx.lineTo(15, -69 - bob);
    ctx.lineTo(10, -58 - bob);
    ctx.quadraticCurveTo(0, -64 - bob, -11, -57 - bob);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(-0.6, -58.5 - bob, 11.0, Math.PI * 0.9, Math.PI * 2.08);
    ctx.quadraticCurveTo(6.5, -62.5 - bob, -2, -61.5 - bob);
    ctx.quadraticCurveTo(-9.5, -60 - bob, -10.8, -53.5 - bob);
    ctx.closePath();
    ctx.fill();
  }
}

function drawSonya(ctx: CanvasRenderingContext2D, time: number): void {
  const purr = Math.sin(time * 4.4) * 1.4;

  ctx.strokeStyle = '#8b8a90';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-11, -9);
  ctx.quadraticCurveTo(-21, -18 + purr * 2, -16, -27 + purr);
  ctx.stroke();

  ctx.fillStyle = '#fbf9f5';
  ctx.strokeStyle = '#6f6c74';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, -10.5, 13.5, 9.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#8a8990';
  ctx.beginPath();
  ctx.ellipse(-4.5, -13.5, 7.2, 5.2, -0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fcfaf7';
  ctx.beginPath();
  ctx.arc(6.5, -20.5 + purr * 0.4, 9.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#8b8682';
  ctx.beginPath();
  ctx.moveTo(-1, -26.5 + purr * 0.4);
  ctx.lineTo(1, -36 + purr * 0.4);
  ctx.lineTo(6.5, -28.5 + purr * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8.5, -28.5 + purr * 0.4);
  ctx.lineTo(13.5, -36 + purr * 0.4);
  ctx.lineTo(14.5, -25.5 + purr * 0.4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f2b8bd';
  ctx.beginPath();
  ctx.moveTo(1.2, -28.5 + purr * 0.4);
  ctx.lineTo(2.2, -33 + purr * 0.4);
  ctx.lineTo(4.8, -28.5 + purr * 0.4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#181418';
  ctx.beginPath();
  ctx.arc(10.2, -21 + purr * 0.4, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(10.9, -21.8 + purr * 0.4, 0.85, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d98a92';
  ctx.strokeStyle = '#573c3f';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.arc(14.0, -18.3 + purr * 0.4, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(8.5, -3, 3.8, 2.4, 0, 0, Math.PI * 2);
  ctx.ellipse(-4, -3, 3.8, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(14, -17.5 + purr * 0.4);
  ctx.lineTo(21, -18.5 + purr * 0.4);
  ctx.moveTo(14, -16.5 + purr * 0.4);
  ctx.lineTo(20.5, -15.5 + purr * 0.4);
  ctx.stroke();
}

function drawAlisa(ctx: CanvasRenderingContext2D, time: number): void {
  const sway = Math.sin(time * 2.4) * 1.4;

  ctx.strokeStyle = '#de7b31';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-13, -10);
  ctx.quadraticCurveTo(-25, -19 + sway * 2, -20, -30 + sway);
  ctx.stroke();

  ctx.fillStyle = '#e38437';
  ctx.strokeStyle = '#47281a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(-1, -13.5, 14.5, 12.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#201a1e';
  ctx.beginPath();
  ctx.ellipse(-7.5, -14.5, 7.8, 7.2, -0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fffcf7';
  ctx.beginPath();
  ctx.ellipse(6.5, -11.5, 7.8, 9.5, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(9, -3, 4.2, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e78b3e';
  ctx.beginPath();
  ctx.arc(6.5, -26.5, 10.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1f1a1e';
  ctx.beginPath();
  ctx.moveTo(-1, -33.5);
  ctx.lineTo(1, -43);
  ctx.lineTo(7.5, -34.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#dc792e';
  ctx.beginPath();
  ctx.moveTo(9, -34.5);
  ctx.lineTo(15.5, -43);
  ctx.lineTo(15.5, -31.5);
  ctx.closePath();
  ctx.fill();

  // Half-lidded golden-green judging royal squint
  ctx.fillStyle = '#d7cc67';
  ctx.beginPath();
  ctx.ellipse(10.8, -26.8, 2.7, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#171316';
  ctx.fillRect(10.4, -28.2, 1.1, 2.9);
  ctx.strokeStyle = '#6b3719';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(7.8, -28.4);
  ctx.lineTo(13.8, -27.8);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(14, -24.2);
  ctx.lineTo(23.5, -25.4);
  ctx.moveTo(14, -22.8);
  ctx.lineTo(22.5, -21.2);
  ctx.stroke();
}

function drawBlackKitten(ctx: CanvasRenderingContext2D, time: number): void {
  // Нига Мурка — tiny fluffy black kitten with bright curious eyes!
  const wiggle = Math.sin(time * 5.2) * 1.4;
  ctx.fillStyle = '#19171e';
  ctx.strokeStyle = '#3b3648';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, -8.5, 10, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(4.5, -17 + wiggle * 0.4, 8.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1, -22 + wiggle * 0.4);
  ctx.lineTo(0, -30 + wiggle * 0.4);
  ctx.lineTo(4.5, -24 + wiggle * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, -24 + wiggle * 0.4);
  ctx.lineTo(10.5, -30 + wiggle * 0.4);
  ctx.lineTo(11.5, -22 + wiggle * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#cfd993';
  ctx.beginPath();
  ctx.arc(7.5, -17.5 + wiggle * 0.4, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111015';
  ctx.beginPath();
  ctx.arc(7.9, -17.5 + wiggle * 0.4, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(8.4, -18.2 + wiggle * 0.4, 0.7, 0, Math.PI * 2);
  ctx.fill();
}

function drawBubar(ctx: CanvasRenderingContext2D, time: number): void {
  // Бубар — iconic shy chubby golden-cream meme hamster (🥺👉👈)!
  const squish = Math.sin(time * 4.5) * 0.8;

  // Chubby cream-gold hamster body
  ctx.fillStyle = '#e5be8a';
  ctx.strokeStyle = '#7c5938';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(0, -13 + squish * 0.3, 13.5, 13 - squish * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // White round hamster belly & chubby muzzle
  ctx.fillStyle = '#fff9f0';
  ctx.beginPath();
  ctx.ellipse(3.5, -10.5, 8.8, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cute tiny rounded ears
  ctx.fillStyle = '#cfa06b';
  ctx.beginPath();
  ctx.arc(-6, -23.5, 3.8, 0, Math.PI * 2);
  ctx.arc(7, -23.5, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2b8bd';
  ctx.beginPath();
  ctx.arc(-5.8, -23.5, 2.0, 0, Math.PI * 2);
  ctx.arc(6.8, -23.5, 2.0, 0, Math.PI * 2);
  ctx.fill();

  // Huge glossy pleading 🥺 eyes!
  ctx.fillStyle = '#141016';
  ctx.beginPath();
  ctx.arc(2, -16.5, 3.1, 0, Math.PI * 2);
  ctx.arc(9.5, -16.5, 2.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(1.2, -17.6, 1.15, 0, Math.PI * 2);
  ctx.arc(8.8, -17.6, 1.05, 0, Math.PI * 2);
  ctx.fill();

  // Tiny pink nose + rosy blush
  ctx.fillStyle = '#e895a0';
  ctx.beginPath();
  ctx.arc(6.2, -13.2, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Shy touching front paws (👉👈)
  ctx.fillStyle = '#f6c8c0';
  ctx.beginPath();
  ctx.ellipse(3.5, -7.2, 2.8, 1.7, 0.2, 0, Math.PI * 2);
  ctx.ellipse(8.2, -7.2, 2.8, 1.7, -0.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawBearBoy(ctx: CanvasRenderingContext2D, time: number): void {
  // Миша (младший брат жены в капюшоне с ушками!)
  const hop = Math.abs(Math.sin(time * 3.4)) * 2.5;

  ctx.fillStyle = '#334057';
  ctx.beginPath();
  ctx.ellipse(-4, -2.5, 4, 2.4, 0, 0, Math.PI * 2);
  ctx.ellipse(4, -2.5, 4, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3c5a86';
  ctx.strokeStyle = '#243857';
  ctx.lineWidth = 1.2;
  drawRoundedRect(ctx, -10, -26 - hop, 20, 22, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#8b3e42';
  ctx.beginPath();
  ctx.arc(2, -21 - hop, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f3eee4';
  ctx.beginPath();
  ctx.ellipse(-9, -46.5 - hop, 4.2, 6.8, -0.35, 0, Math.PI * 2);
  ctx.ellipse(9, -46.5 - hop, 4.2, 6.8, 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3c5a86';
  ctx.beginPath();
  ctx.arc(0, -35.5 - hop, 12.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#efe8db';
  ctx.beginPath();
  ctx.arc(1, -35.5 - hop, 10.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7cfb5';
  ctx.beginPath();
  ctx.arc(1.5, -35 - hop, 8.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5c4132';
  ctx.beginPath();
  ctx.arc(1.5, -36.5 - hop, 8.2, Math.PI * 1.1, Math.PI * 1.9);
  ctx.fill();

  ctx.fillStyle = 'rgba(235, 118, 128, 0.5)';
  ctx.beginPath();
  ctx.arc(6.5, -33 - hop, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#251c1a';
  ctx.beginPath();
  ctx.arc(5, -36 - hop, 1.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawFamilyGroup(ctx: CanvasRenderingContext2D, time: number): void {
  const sway = Math.sin(time * 2) * 0.8;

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
    ctx.scale(e.facing * telegraphPulse, telegraphPulse);
    ctx.fillStyle = e.state === 'telegraph' ? '#e07a5f' : '#4a4e69';
    ctx.strokeStyle = '#1b1628';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d4a373';
    ctx.beginPath();
    ctx.arc(-11, -13, 5.5, Math.PI * 0.8, Math.PI * 2.1);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(11, -13, 5.5, Math.PI * 0.9, Math.PI * 2.2);
    ctx.fill();
    ctx.stroke();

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

  if (e.state === 'telegraph') {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 16px Manrope, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -23);
  }

  if (e.hitFlash > 0) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(-30, -30, 60, 60);
  }

  ctx.restore();
}
