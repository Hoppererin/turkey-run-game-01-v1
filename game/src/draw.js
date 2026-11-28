// Turkey Run — all art is drawn in code on a 2D canvas: no image files.
// A farm at dawn sliding into dusk as the run goes on, a plump turkey with
// a flapping wattle, a farmer in hot pursuit, and the oven and carving
// knife waiting ahead. HUD, title and end screens live here too.
import { W, H, GROUND_Y, TURKEY_X, ESCAPE_DISTANCE, COLORS } from './config.js';

function skyColors(distance) {
  const t = Math.min(1, distance / ESCAPE_DISTANCE);
  if (t < 0.33) return COLORS.skyDawn;
  if (t < 0.66) return COLORS.skyNoon;
  if (t < 0.9) return COLORS.skyDusk;
  return COLORS.skyNight;
}

function lerp(a, b, t) { return a + (b - a) * t; }

export function drawBackground(ctx, world) {
  const sky = skyColors(world.distance);
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, sky[0]);
  grad.addColorStop(0.55, sky[1]);
  grad.addColorStop(1, sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Sun / moon sliding across the sky with distance.
  const sunX = 150 + (world.distance / ESCAPE_DISTANCE) * 980;
  const sunY = 120 - Math.sin((world.distance / ESCAPE_DISTANCE) * Math.PI) * 40;
  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = world.distance / ESCAPE_DISTANCE > 0.9 ? '#f4f1de' : '#fff3b0';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 317 - world.scroll * 0.12) % 1500 + 1500) % 1500 - 110;
    const cy = 70 + i * 42;
    cloud(ctx, cx, cy, 0.7 + (i % 3) * 0.25);
  }

  // Far hills.
  ctx.fillStyle = COLORS.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  for (let x = 0; x <= W; x += 40) {
    const y = 500 + Math.sin((x + world.scroll * 0.2) * 0.006) * 26;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Near hill.
  ctx.fillStyle = COLORS.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 570);
  for (let x = 0; x <= W; x += 40) {
    const y = 556 + Math.sin((x + world.scroll * 0.35) * 0.008 + 2) * 18;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Decorations: barns, trees, haystacks, fence posts (far layer).
  for (const d of world.decorations) {
    if (d.kind === 'barn') drawBarn(ctx, d.x, d.y - 150 * d.s, d.s);
    if (d.kind === 'tree') drawTree(ctx, d.x, d.y, d.s);
    if (d.kind === 'haystack') drawHaystack(ctx, d.x, d.y, d.s);
    if (d.kind === 'fencepost') drawFencePost(ctx, d.x, d.y);
  }

  // Ground.
  ctx.fillStyle = COLORS.groundTop;
  ctx.fillRect(0, GROUND_Y, W, 10);
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, GROUND_Y + 10, W, H - GROUND_Y - 10);
  // Scuffed dirt dashes rushing past.
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 24; i++) {
    const x = ((i * 173 - world.scroll) % 1400 + 1400) % 1400 - 60;
    ctx.fillRect(x, GROUND_Y + 26 + (i % 3) * 26, 34, 5);
  }
  // Cornfield tufts at the ground line.
  ctx.strokeStyle = '#4e7d32';
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const x = ((i * 211 - world.scroll * 0.9) % 1400 + 1400) % 1400 - 60;
    const h = 14 + (i % 4) * 5;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.lineTo(x - 5, GROUND_Y - h);
    ctx.moveTo(x + 6, GROUND_Y);
    ctx.lineTo(x + 11, GROUND_Y - h - 4);
    ctx.stroke();
  }
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.arc(x, y, 26 * s, 0, Math.PI * 2);
  ctx.arc(x + 26 * s, y - 8 * s, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 52 * s, y, 24 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarn(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = COLORS.barn;
  ctx.fillRect(0, 40, 170, 110);
  ctx.fillStyle = COLORS.barnRoof;
  ctx.beginPath();
  ctx.moveTo(-12, 44);
  ctx.lineTo(85, -18);
  ctx.lineTo(182, 44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff6e0';
  ctx.lineWidth = 4;
  ctx.strokeRect(62, 92, 46, 58);
  ctx.beginPath();
  ctx.moveTo(62, 92); ctx.lineTo(108, 150);
  ctx.moveTo(108, 92); ctx.lineTo(62, 150);
  ctx.stroke();
  ctx.restore();
}

function drawTree(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#6e4a26';
  ctx.fillRect(-7, -70, 14, 70);
  ctx.fillStyle = '#3f7d33';
  ctx.beginPath();
  ctx.arc(0, -96, 42, 0, Math.PI * 2);
  ctx.arc(-30, -70, 28, 0, Math.PI * 2);
  ctx.arc(30, -70, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHaystack(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(-46, 0);
  ctx.quadraticCurveTo(0, -84, 46, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,20,0.5)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 16, -66 + Math.abs(i) * 12);
    ctx.lineTo(i * 20, -6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFencePost(ctx, x, y) {
  ctx.fillStyle = COLORS.fence;
  ctx.fillRect(x - 4, y - 44, 8, 44);
  ctx.fillRect(x - 26, y - 36, 52, 6);
  ctx.fillRect(x - 26, y - 22, 52, 6);
}

// ---------- the turkey ----------
export function drawTurkey(ctx, t, time, invincible) {
  ctx.save();
  ctx.translate(TURKEY_X, t.y);
  if (invincible > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.45;
  const airborne = t.y < GROUND_Y - 1;
  const run = Math.sin(t.runPhase * 2.4);
  const sliding = t.sliding > 0;
  const stumble = t.stumble > 0;
  if (sliding) ctx.scale(1.25, 0.62);
  if (stumble) ctx.rotate(-0.18);

  // Tail fan.
  ctx.fillStyle = '#5a3a1a';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-34, -34);
    ctx.rotate(i * 0.32 - 0.5);
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = COLORS.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -42, 34, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.turkeyBelly;
  ctx.beginPath();
  ctx.ellipse(6, -32, 20, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing, flapping when airborne.
  const flap = airborne ? Math.sin(time * 22) * 0.5 - 0.4 : run * 0.12;
  ctx.save();
  ctx.translate(-6, -46);
  ctx.rotate(flap);
  ctx.fillStyle = COLORS.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(-8, 0, 20, 11, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Legs.
  ctx.strokeStyle = '#ffb400';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const legSwing = airborne ? 0.5 : run * 0.7;
  ctx.beginPath();
  ctx.moveTo(-8, -12); ctx.lineTo(-8 + legSwing * 14, 0);
  ctx.moveTo(10, -12); ctx.lineTo(10 - legSwing * 14, 0);
  ctx.stroke();
  // Neck + head.
  ctx.strokeStyle = COLORS.turkeyHead;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(22, -66);
  ctx.quadraticCurveTo(34, -84, 30, -96);
  ctx.stroke();
  ctx.fillStyle = COLORS.turkeyHead;
  ctx.beginPath();
  ctx.arc(30, -100, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = COLORS.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(40, -102);
  ctx.lineTo(54, -97);
  ctx.lineTo(40, -94);
  ctx.closePath();
  ctx.fill();
  // Wattle, wobbling.
  ctx.fillStyle = COLORS.turkeyWattle;
  const wob = Math.sin(time * 9) * 2;
  ctx.beginPath();
  ctx.ellipse(38 + wob, -88, 4, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(33, -104, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(34.5, -104, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---------- the farmer ----------
export function drawFarmer(ctx, world) {
  // The farmer runs in from the left; his x follows his closeness (0..100).
  const closeness = world.farmer / 100;
  const x = lerp(-90, TURKEY_X - 150, closeness);
  const bob = Math.abs(Math.sin(world.time * 11)) * 6;
  ctx.save();
  ctx.translate(x, GROUND_Y - bob);
  ctx.fillStyle = COLORS.farmerOveralls;
  ctx.fillRect(-16, -58, 32, 58);
  ctx.fillStyle = COLORS.farmerShirt;
  ctx.fillRect(-18, -92, 36, 38);
  // Arms pumping.
  ctx.strokeStyle = COLORS.farmerShirt;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const swing = Math.sin(world.time * 11) * 0.6;
  ctx.beginPath();
  ctx.moveTo(12, -84); ctx.lineTo(26 + swing * 10, -58);
  ctx.moveTo(-12, -84); ctx.lineTo(-26 - swing * 10, -58);
  ctx.stroke();
  // Legs.
  ctx.strokeStyle = COLORS.farmerOveralls;
  ctx.beginPath();
  ctx.moveTo(-8, 0); ctx.lineTo(-8 + swing * 16, 0);
  ctx.moveTo(8, 0); ctx.lineTo(8 - swing * 16, 0);
  ctx.stroke();
  // Head + hat.
  ctx.fillStyle = COLORS.farmerSkin;
  ctx.beginPath();
  ctx.arc(0, -108, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -118, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -134, 24, 16);
  // Angry eyes + moustache.
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(4, -112, 4, 3);
  ctx.fillRect(10, -112, 4, 3);
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(2, -102, 14, 4);
  ctx.restore();
}

// ---------- obstacles & pickups ----------
export function drawObstacle(ctx, ob, time) {
  const x = ob.x;
  if (ob.kind === 'fence') {
    ctx.fillStyle = COLORS.fence;
    ctx.fillRect(x, GROUND_Y - 74, 8, 74);
    ctx.fillRect(x + 38, GROUND_Y - 74, 8, 74);
    ctx.fillRect(x - 6, GROUND_Y - 66, 58, 8);
    ctx.fillRect(x - 6, GROUND_Y - 40, 58, 8);
    ctx.fillStyle = '#6e4f24';
    ctx.fillRect(x - 6, GROUND_Y - 66, 58, 3);
  } else if (ob.kind === 'hay') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(x + 39, GROUND_Y - 26, 42, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,20,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x + 39, GROUND_Y - 26, 30, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ob.kind === 'oven') {
    const glow = 0.6 + Math.sin(time * 6 + ob.x * 0.01) * 0.4;
    ctx.fillStyle = COLORS.oven;
    ctx.fillRect(x, GROUND_Y - 128, 96, 128);
    ctx.fillStyle = '#2b2f38';
    ctx.fillRect(x + 10, GROUND_Y - 116, 76, 56);
    ctx.save();
    ctx.globalAlpha = glow;
    ctx.fillStyle = COLORS.ovenGlow;
    ctx.beginPath();
    ctx.moveTo(x + 22, GROUND_Y - 66);
    ctx.quadraticCurveTo(x + 30, GROUND_Y - 104, x + 48, GROUND_Y - 66);
    ctx.quadraticCurveTo(x + 60, GROUND_Y - 88, x + 74, GROUND_Y - 66);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#c8ccd4';
    ctx.fillRect(x + 10, GROUND_Y - 52, 76, 10);
    ctx.fillStyle = '#ff5a2a';
    ctx.beginPath();
    ctx.arc(x + 22, GROUND_Y - 47, 5, 0, Math.PI * 2);
    ctx.fill();
    // Danger sign.
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.moveTo(x + 48, GROUND_Y - 148);
    ctx.lineTo(x + 66, GROUND_Y - 116);
    ctx.lineTo(x + 30, GROUND_Y - 116);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x + 48, GROUND_Y - 122);
  } else if (ob.kind === 'knife') {
    // A branch with a carving knife swinging from a rope.
    const swing = Math.sin(ob.swing) * 0.35;
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x - 20, GROUND_Y - 210);
    ctx.lineTo(x + 90, GROUND_Y - 210);
    ctx.stroke();
    ctx.save();
    ctx.translate(x + 17, GROUND_Y - 210);
    ctx.rotate(swing);
    ctx.strokeStyle = '#8a6a35';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 46);
    ctx.stroke();
    ctx.translate(0, 46);
    ctx.fillStyle = COLORS.knifeHandle;
    ctx.fillRect(-7, 0, 14, 26);
    ctx.fillStyle = COLORS.knife;
    ctx.beginPath();
    ctx.moveTo(-9, 26);
    ctx.lineTo(9, 26);
    ctx.lineTo(9, 96);
    ctx.quadraticCurveTo(0, 116, -9, 96);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(-5, 32, 3, 56);
    ctx.restore();
  }
}

export function drawPickup(ctx, p, time) {
  const y = p.y + Math.sin(p.bob) * 5;
  if (p.kind === 'corn') {
    ctx.save();
    ctx.translate(p.x, y);
    ctx.rotate(Math.sin(time * 3 + p.x) * 0.2);
    ctx.fillStyle = COLORS.corn;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a91c';
    for (let r = -1; r <= 1; r++) {
      ctx.fillRect(r * 5 - 1, -11, 2, 22);
    }
    ctx.fillStyle = '#4e7d32';
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(-7, 26);
    ctx.lineTo(7, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (p.kind === 'feather') {
    ctx.save();
    ctx.translate(p.x, y);
    ctx.rotate(Math.sin(time * 2) * 0.4);
    ctx.fillStyle = COLORS.feather;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 22, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8a91c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, 20);
    ctx.stroke();
    ctx.restore();
  } else if (p.kind === 'pie') {
    ctx.save();
    ctx.translate(p.x, y);
    ctx.fillStyle = '#c96a2e';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 20, -Math.PI * 0.78, Math.PI * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2d8a0';
    ctx.beginPath();
    ctx.arc(0, 0, 14, -Math.PI * 0.72, Math.PI * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a4a1a';
    ctx.beginPath();
    ctx.arc(4, -2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    if (p.kind === 'feather') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.life * 6);
      ctx.beginPath();
      ctx.ellipse(0, 0, 3, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

// ---------- HUD ----------
export function drawHUD(ctx, world, muted) {
  ctx.save();
  ctx.fillStyle = COLORS.hudBg;
  roundRect(ctx, 16, 14, 330, 92, 12);
  ctx.fill();
  ctx.fillStyle = COLORS.hudText;
  ctx.textAlign = 'left';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 32, 48);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${Math.floor(world.distance)} m  /  ${ESCAPE_DISTANCE} m`, 32, 78);
  // Distance progress bar.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 32, 88, 298, 8, 4);
  ctx.fill();
  ctx.fillStyle = COLORS.accent;
  roundRect(ctx, 32, 88, 298 * Math.min(1, world.distance / ESCAPE_DISTANCE), 8, 4);
  ctx.fill();

  // Lives.
  ctx.fillStyle = COLORS.hudBg;
  roundRect(ctx, W - 216, 14, 200, 52, 12);
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, W - 188 + i * 52, 40, i < world.lives);
  }

  // Farmer proximity bar, bottom centre (the HTML #hint sits below it).
  const bw = 420;
  const bx = (W - bw) / 2;
  const by = H - 66;
  ctx.fillStyle = COLORS.hudBg;
  roundRect(ctx, bx - 10, by - 10, bw + 20, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#ff5a4a';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('FARMER', bx - 24, by + 13);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, bx, by - 2, bw, 12, 6);
  ctx.fill();
  const fw = bw * (world.farmer / 100);
  ctx.fillStyle = world.farmer > 70 ? '#ff3b2a' : '#ff8a3d';
  roundRect(ctx, bx, by - 2, fw, 12, 6);
  ctx.fill();
  ctx.fillStyle = COLORS.hudText;
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(world.farmer > 70 ? 'HE IS RIGHT BEHIND YOU!' : 'keep running…', bx + bw + 16, by + 12);

  ctx.restore();
}

function drawHeart(ctx, x, y, alive) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = alive ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-14, -6, -7, -16, 0, -8);
  ctx.bezierCurveTo(7, -16, 14, -6, 0, 8);
  ctx.fill();
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---------- screens ----------
export function drawTitle(ctx, world, best) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 6, 0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 84px sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillText('TURKEY RUN', W / 2, 140);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('— THE GREAT ESCAPE —', W / 2, 190);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', W / 2, 235);
  ctx.fillText('Outrun him to the farm gate, 1500 m away. Dodge the oven,', W / 2, 265);
  ctx.fillText('duck the carving knife, and grab every ear of corn.', W / 2, 295);

  // The hero turkey, big and proud, centre stage.
  ctx.save();
  ctx.translate(W / 2 - 1.7 * TURKEY_X, 545);
  ctx.scale(1.7, 1.7);
  const fake = { y: 0, vy: 0, jumps: 0, sliding: 0, invincible: 0, runPhase: world.time * 2, stumble: 0 };
  drawTurkey(ctx, fake, world.time, 0);
  ctx.restore();

  ctx.fillStyle = '#ffb400';
  roundRect(ctx, W / 2 - 280, 575, 560, 60, 14);
  ctx.fill();
  ctx.fillStyle = '#3a2408';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('▶  PRESS SPACE OR CLICK TO RUN', W / 2, 613);
  ctx.fillStyle = '#fff6e0';
  ctx.font = '18px sans-serif';
  ctx.fillText('SPACE / ↑ jump (twice = double jump)    ↓ slide    P pause    M mute', W / 2, 660);
  if (best > 0) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`Best escape so far: ${Math.floor(best)} m`, W / 2, 690);
  }
  ctx.restore();
}

export function drawEnd(ctx, world) {
  const escaped = world.over === 'escaped';
  ctx.save();
  ctx.fillStyle = escaped ? 'rgba(10, 40, 16, 0.55)' : 'rgba(40, 8, 6, 0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#8dff9e' : '#ff6b5e';
  ctx.font = 'bold 76px sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', W / 2, 170);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#fff6e0';
  ctx.font = '24px sans-serif';
  const words = wrapText(ctx, world.overReason, 760);
  words.forEach((line, i) => ctx.fillText(line, W / 2, 230 + i * 34));
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`Score ${Math.floor(world.score)}    •    Distance ${Math.floor(world.distance)} m`, W / 2, 330);
  if (escaped) {
    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#c9f7cf';
    ctx.fillText('The turkey lives to gobble another day. Thanksgiving is cancelled!', W / 2, 380);
  } else {
    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#ffc9c2';
    ctx.fillText('The oven is already preheating…', W / 2, 380);
  }
  ctx.fillStyle = '#ffb400';
  roundRect(ctx, W / 2 - 270, 440, 540, 60, 14);
  ctx.fill();
  ctx.fillStyle = '#3a2408';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('↻  PRESS R OR CLICK TO RUN AGAIN', W / 2, 478);
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}
