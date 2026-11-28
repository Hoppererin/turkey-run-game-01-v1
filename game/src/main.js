// Turkey Run — game loop, state machine and screenshot scenes.
// States: title → play → caught | escaped, with pause. Runs on a fixed
// 60 Hz timestep so play is identical on every machine. The ?shot=
// query param stages a deterministic scene for screenshots:
//   ?shot=cover   title screen
//   ?shot=run     mid-run gameplay with a scripted jump and slide
//   ?shot=caught  the caught end screen
//   ?shot=escaped the escaped end screen
// `seed` picks the run's random stream; the shots freeze after a fixed
// number of frames so the capture is stable.
import { W, H, GROUND_Y, ESCAPE_DISTANCE, mulberry32 } from './config.js';
import { AudioSys } from './audio.js';
import { Input } from './input.js';
import { createWorld, updateWorld } from './world.js';
import {
  drawBackground, drawTurkey, drawFarmer, drawObstacle, drawPickup,
  drawParticles, drawHUD, drawTitle, drawEnd,
} from './draw.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const audio = new AudioSys();

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot') || null;
const SEED = Number(params.get('seed') || 7);

let state = 'title'; // title | play | paused | caught | escaped
let world = createWorld(SEED);
let best = 0;
try { best = Number(localStorage.getItem('turkey-run-best') || 0); } catch { best = 0; }
let pausedFrom = null;
let shotFrame = 0;
let shotFrozen = false;
let playStartedAt = 0;

const input = new Input((action) => {
  audio.ensure();
  if (action === 'mute') {
    audio.toggleMute();
    return;
  }
  if (action === 'pause' && state === 'play') {
    state = 'paused';
    pausedFrom = 'play';
    return;
  }
  if (action === 'pause' && state === 'paused') {
    state = pausedFrom || 'play';
    return;
  }
  if (action === 'start' && state === 'title') startRun();
  if (action === 'restart' && (state === 'caught' || state === 'escaped' || state === 'title')) {
    startRun();
  }
});

canvas.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  audio.ensure();
  if (state === 'title' || state === 'caught' || state === 'escaped') startRun();
});

function startRun() {
  audio.ensure();
  audio.gobble();
  audio.click();
  world = createWorld((SEED + Math.floor(Math.random() * 100000)) >>> 0);
  input.clear();
  state = 'play';
  playStartedAt = performance.now();
  document.getElementById('hint').textContent = '';
}

function endRun(kind) {
  state = kind;
  best = Math.max(best, Math.floor(world.distance));
  try { localStorage.setItem('turkey-run-best', String(best)); } catch { /* private mode */ }
  if (kind === 'escaped') audio.win();
  else audio.lose();
}

function drainEvents() {
  for (const ev of world.events) {
    if (ev === 'jump') audio.jump();
    else if (ev === 'doubleJump') audio.doubleJump();
    else if (ev === 'slide') audio.slide();
    else if (ev === 'pickup') audio.pickup();
    else if (ev === 'feather') audio.feather();
    else if (ev === 'pie') audio.pie();
    else if (ev === 'stumble') audio.stumble();
    else if (ev === 'milestone') audio.milestone();
    else if (ev === 'gobble') audio.gobble();
  }
  world.events.length = 0;
}

function render() {
  ctx.save();
  if (world.shake > 0) {
    const s = world.shake * 22;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawBackground(ctx, world);
  for (const ob of world.obstacles) drawObstacle(ctx, ob, world.time);
  for (const p of world.pickups) drawPickup(ctx, p, world.time);
  drawParticles(ctx, world.particles);
  if (state === 'play' || state === 'paused' || state === 'caught' || state === 'escaped') {
    drawFarmer(ctx, world);
    drawTurkey(ctx, world.turkey, world.time, world.turkey.invincible);
  }
  ctx.restore();

  if (state === 'title') {
    drawTitle(ctx, world, best);
  } else if (state === 'paused') {
    drawHUD(ctx, world, audio.muted);
    ctx.save();
    ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff6e0';
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('PAUSED', W / 2, H / 2 - 10);
    ctx.font = '24px sans-serif';
    ctx.fillText('Press P to keep running — the farmer waits for no turkey.', W / 2, H / 2 + 40);
    ctx.restore();
  } else if (state === 'caught' || state === 'escaped') {
    drawHUD(ctx, world, audio.muted);
    drawEnd(ctx, world);
  } else {
    drawHUD(ctx, world, audio.muted);
  }
}

// ---------- deterministic screenshot scenes ----------
function setupShot() {
  if (SHOT === 'cover') {
    state = 'title';
    world = createWorld(SEED);
    world.time = 1.2;
  } else if (SHOT === 'run') {
    state = 'play';
    world = createWorld(SEED);
    // Pre-roll the run so the scene is busy: obstacles, corn, farmer.
    const fakeInput = { consumeJump: () => false, slideHeld: false };
    for (let i = 0; i < 60; i++) updateWorld(world, 1 / 60, fakeInput);
    world.events.length = 0;
  } else if (SHOT === 'caught') {
    state = 'caught';
    world = createWorld(SEED);
    world.distance = 486;
    world.score = 1240;
    world.lives = 0;
    world.farmer = 100;
    world.over = 'caught';
    world.overReason = 'The farmer closed in and grabbed the turkey by the tail feathers.';
    const fakeInput = { consumeJump: () => false, slideHeld: false };
    for (let i = 0; i < 30; i++) updateWorld(world, 1 / 60, fakeInput);
    world.events.length = 0;
    world.over = 'caught';
  } else if (SHOT === 'escaped') {
    state = 'escaped';
    world = createWorld(SEED);
    world.distance = ESCAPE_DISTANCE;
    world.score = 4860;
    world.lives = 2;
    world.farmer = 12;
    world.over = 'escaped';
    world.overReason = 'The turkey reached the farm gate and vanished into the woods — Thanksgiving is cancelled.';
  }
  window.__gameReady = true;
}

// Scripted inputs for the 'run' shot: a jump, a double jump, then freeze
// mid-air so the capture shows the turkey flying over the farm.
function shotInput() {
  if (SHOT !== 'run' || shotFrozen) return { consumeJump: () => false, slideHeld: false };
  const jumps = { 120: 1, 150: 1 };
  return {
    consumeJump: () => {
      if (jumps[shotFrame]) { delete jumps[shotFrame]; return true; }
      return false;
    },
    slideHeld: false,
  };
}

// ---------- main loop ----------
let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.25) dt = 0.25;
  acc += dt;

  if (SHOT) {
    // Deterministic shot mode: fixed steps, then freeze for the capture.
    if (!shotFrozen) {
      while (acc >= STEP) {
        acc -= STEP;
        shotFrame += 1;
        if (SHOT === 'run') {
          const over = updateWorld(world, STEP, shotInput());
          drainEvents();
          if (over) { shotFrozen = true; break; }
          if (shotFrame >= 168) shotFrozen = true;
        } else {
          world.time += STEP;
          if (shotFrame >= 40) shotFrozen = true;
        }
      }
    }
    render();
    return;
  }

  while (acc >= STEP) {
    acc -= STEP;
    if (state === 'play') {
      const over = updateWorld(world, STEP, input);
      drainEvents();
      if (over) endRun(over);
    } else if (state === 'title') {
      world.time += STEP;
      if (input.consumeJump()) startRun();
    } else if (state === 'caught' || state === 'escaped') {
      if (input.consumeJump()) startRun();
    }
  }
  render();
}

if (SHOT) {
  setupShot();
} else {
  window.__gameReady = true;
}
// Small read-only hook for automated play-testing (state + world).
window.__turkeyRun = {
  get state() { return state; },
  get world() { return world; },
  start: () => startRun(),
};
requestAnimationFrame(frame);

// Idle gobble on the title screen so the turkey feels alive.
setInterval(() => {
  if (state === 'title' && !SHOT && Math.random() < 0.3) audio.gobble();
}, 5000);
