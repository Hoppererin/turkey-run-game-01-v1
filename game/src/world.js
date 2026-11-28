// Turkey Run — world state, spawning, physics and collisions.
// The turkey runs right at a fixed screen x; the world scrolls left.
// Obstacles: fence (jump), oven (jump, wide and hot), hanging carving knife
// (slide under), hay bale (jump). Pickups: corn (+10), golden feather
// (+50, farmer falls back), pumpkin pie (+1 life, farmer falls back).
import {
  GROUND_Y, TURKEY_X, GRAVITY, JUMP_V, DOUBLE_JUMP_V, SLIDE_TIME,
  ESCAPE_DISTANCE, BASE_SPEED, MAX_SPEED, FARMER_CREEP, FARMER_STUMBLE,
  FARMER_FEATHER, FARMER_PIE, FARMER_MILESTONE, mulberry32,
} from './config.js';

export function createWorld(seed) {
  const rng = mulberry32(seed);
  return {
    rng,
    seed,
    time: 0,
    distance: 0, // metres
    scroll: 0, // px scrolled, drives the parallax
    speed: BASE_SPEED,
    score: 0,
    lives: 3,
    farmer: 8, // 0..100, how close the farmer is; 100 = caught
    turkey: {
      y: GROUND_Y, // feet position
      vy: 0,
      jumps: 0, // jumps used since leaving the ground
      sliding: 0, // seconds of slide left
      invincible: 0, // seconds of post-hit grace
      runPhase: 0, // leg animation phase
      stumble: 0, // stumble animation timer
    },
    obstacles: [], // {kind, x, w, h, passed, swing}
    pickups: [], // {kind, x, y, taken, bob}
    particles: [], // {x, y, vx, vy, life, maxLife, size, color, kind}
    decorations: [], // {kind, x, y, s} — barn, tree, haystack, fence post
    decoIn: 500, // px until the next decoration spawn
    lastDeco: '',
    spawnIn: 420, // px until the next obstacle spawn
    milestone: 100, // next 100 m milestone
    events: [], // one-frame event flags drained by main.js: 'jump','pickup',...
    over: null, // null | 'caught' | 'escaped'
    overReason: '',
    shake: 0,
  };
}

function speedFor(distance) {
  const t = Math.min(1, distance / ESCAPE_DISTANCE);
  return BASE_SPEED + (MAX_SPEED - BASE_SPEED) * t;
}

function spawnObstacle(world) {
  const d = world.distance;
  const rng = world.rng;
  const roll = rng();
  let kind = 'fence';
  if (d > 120 && roll < 0.30) kind = 'oven';
  else if (d > 220 && roll < 0.55) kind = 'knife';
  else if (d > 60 && roll < 0.72) kind = 'hay';
  const x = 1280 + 80;
  const ob = { kind, x, passed: false, swing: rng() * Math.PI * 2 };
  if (kind === 'fence') { ob.w = 46; ob.h = 74; }
  if (kind === 'hay') { ob.w = 78; ob.h = 62; }
  if (kind === 'oven') { ob.w = 96; ob.h = 128; }
  if (kind === 'knife') { ob.w = 34; ob.h = 150; } // hangs from a branch
  world.obstacles.push(ob);
  // Corn often arcs over the obstacle so a good jump pays.
  if (rng() < 0.75) {
    const n = 3 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) {
      const cx = x + ob.w / 2 - 70 + i * 42;
      const arc = Math.sin((i / Math.max(1, n - 1)) * Math.PI);
      world.pickups.push({
        kind: 'corn',
        x: cx,
        y: GROUND_Y - 120 - arc * 110,
        taken: false,
        bob: rng() * Math.PI * 2,
      });
    }
  }
  if (rng() < 0.10) {
    world.pickups.push({
      kind: 'feather', x: x + 180 + rng() * 120,
      y: GROUND_Y - 190 - rng() * 90, taken: false, bob: 0,
    });
  }
  if (rng() < 0.07) {
    world.pickups.push({
      kind: 'pie', x: x + 200 + rng() * 100,
      y: GROUND_Y - 90, taken: false, bob: 0,
    });
  }
  // Next spawn gap shrinks as the run gets faster.
  const gap = 430 + rng() * 320 - Math.min(160, d * 0.08);
  world.spawnIn = Math.max(300, gap);
}

function spawnDecoration(world) {
  const rng = world.rng;
  let roll = rng();
  // Never two barns in a row — one barn per stretch of farm.
  if (world.lastDeco === 'barn' && roll < 0.16) roll = 0.16 + rng() * 0.3;
  const x = 1280 + 60;
  if (roll < 0.16) { world.decorations.push({ kind: 'barn', x, y: GROUND_Y, s: 0.9 + rng() * 0.3 }); world.lastDeco = 'barn'; }
  else if (roll < 0.45) { world.decorations.push({ kind: 'tree', x, y: GROUND_Y, s: 0.8 + rng() * 0.5 }); world.lastDeco = 'tree'; }
  else if (roll < 0.7) { world.decorations.push({ kind: 'haystack', x, y: GROUND_Y, s: 0.8 + rng() * 0.4 }); world.lastDeco = 'haystack'; }
  else { world.decorations.push({ kind: 'fencepost', x, y: GROUND_Y, s: 1 }); world.lastDeco = 'fencepost'; }
}

function burst(world, x, y, color, n, spread = 160) {
  for (let i = 0; i < n; i++) {
    world.particles.push({
      x, y,
      vx: (world.rng() - 0.5) * spread - 60,
      vy: -world.rng() * 260 - 40,
      life: 0.7 + world.rng() * 0.5,
      maxLife: 1.2,
      size: 3 + world.rng() * 6,
      color,
      kind: world.rng() < 0.5 ? 'feather' : 'dot',
    });
  }
}

function turkeyBox(t) {
  // Tight hitbox: narrower than the drawing, forgiving at the edges.
  if (t.sliding > 0) return { x: TURKEY_X - 34, y: t.y - 34, w: 74, h: 34 };
  return { x: TURKEY_X - 26, y: t.y - 78, w: 56, h: 78 };
}

function obstacleBox(ob) {
  if (ob.kind === 'knife') {
    // Only the blade below the branch hurts; the branch is high.
    return { x: ob.x + 6, y: GROUND_Y - 150, w: 22, h: 150 };
  }
  return { x: ob.x, y: GROUND_Y - ob.h, w: ob.w, h: ob.h };
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function updateWorld(world, dt, input) {
  const t = world.turkey;
  world.time += dt;
  world.speed = speedFor(world.distance);
  const dx = world.speed * dt;
  world.scroll += dx;
  world.distance += dx / 34; // ~34 px per metre
  world.score += dt * world.speed * 0.02;

  // --- turkey vertical physics ---
  if (input.consumeJump()) {
    if (t.jumps === 0) {
      t.vy = -JUMP_V;
      t.jumps = 1;
      t.sliding = 0;
      world.events.push('jump');
    } else if (t.jumps === 1) {
      t.vy = -DOUBLE_JUMP_V;
      t.jumps = 2;
      world.events.push('doubleJump');
    }
  }
  if (input.slideHeld && t.y >= GROUND_Y - 0.5 && t.sliding <= 0) {
    t.sliding = SLIDE_TIME;
    world.events.push('slide');
  }
  if (t.sliding > 0) t.sliding = Math.max(0, t.sliding - dt);
  if (t.stumble > 0) t.stumble = Math.max(0, t.stumble - dt);
  if (t.invincible > 0) t.invincible = Math.max(0, t.invincible - dt);

  t.vy += GRAVITY * dt;
  t.y += t.vy * dt;
  if (t.y >= GROUND_Y) {
    if (t.vy > 500) {
      // Landing puff.
      for (let i = 0; i < 6; i++) {
        world.particles.push({
          x: TURKEY_X + (world.rng() - 0.5) * 40, y: GROUND_Y,
          vx: (world.rng() - 0.5) * 120, vy: -world.rng() * 60,
          life: 0.4, maxLife: 0.4, size: 4 + world.rng() * 4,
          color: '#d8c49a', kind: 'dot',
        });
      }
    }
    t.y = GROUND_Y;
    t.vy = 0;
    t.jumps = 0;
  }
  t.runPhase += dt * (world.speed / 34);

  // --- farmer pressure ---
  world.farmer = Math.min(100, world.farmer + FARMER_CREEP * dt);
  if (world.distance >= world.milestone) {
    world.milestone += 100;
    world.farmer = Math.max(0, world.farmer + FARMER_MILESTONE);
    world.events.push('milestone');
  }

  // --- spawning ---
  world.spawnIn -= dx;
  if (world.spawnIn <= 0) spawnObstacle(world);
  world.decoIn -= dx;
  if (world.decoIn <= 0) {
    spawnDecoration(world);
    world.decoIn = 520 + world.rng() * 760;
  }

  // --- move everything left ---
  for (const ob of world.obstacles) {
    ob.x -= dx;
    ob.swing += dt * 2.2;
  }
  for (const p of world.pickups) { p.x -= dx; p.bob += dt * 4; }
  for (const d of world.decorations) d.x -= dx * 0.55; // far layer, slower
  for (const pt of world.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 500 * dt;
    pt.life -= dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -120);
  world.pickups = world.pickups.filter((p) => p.x > -60 && !p.taken);
  world.decorations = world.decorations.filter((d) => d.x > -320);

  // --- pickups ---
  const tb = turkeyBox(t);
  for (const p of world.pickups) {
    if (p.taken) continue;
    const bobY = p.y + Math.sin(p.bob) * 5;
    const box = { x: p.x - 18, y: bobY - 18, w: 36, h: 36 };
    if (overlap(tb, box)) {
      p.taken = true;
      if (p.kind === 'corn') {
        world.score += 10;
        world.events.push('pickup');
        burst(world, p.x, bobY, '#ffcf3d', 5, 90);
      } else if (p.kind === 'feather') {
        world.score += 50;
        world.farmer = Math.max(0, world.farmer + FARMER_FEATHER);
        world.events.push('feather');
        burst(world, p.x, bobY, '#ffd94d', 10, 140);
      } else if (p.kind === 'pie') {
        world.lives = Math.min(3, world.lives + 1);
        world.farmer = Math.max(0, world.farmer + FARMER_PIE);
        world.events.push('pie');
        burst(world, p.x, bobY, '#ff9e64', 8, 120);
      }
    }
  }

  // --- obstacles: pass bonus and hits ---
  for (const ob of world.obstacles) {
    if (!ob.passed && ob.x + ob.w < TURKEY_X - 30) {
      ob.passed = true;
      world.score += 5;
    }
    if (t.invincible <= 0 && overlap(tb, obstacleBox(ob))) {
      world.lives -= 1;
      t.invincible = 1.6;
      t.stumble = 0.5;
      world.farmer = Math.min(100, world.farmer + FARMER_STUMBLE);
      world.shake = 0.35;
      world.events.push('stumble');
      burst(world, TURKEY_X, t.y - 50, '#ffffff', 12, 200);
      burst(world, TURKEY_X, t.y - 40, '#8a5a2b', 8, 160);
      // Knock the turkey up a little so the hit reads.
      t.vy = Math.min(t.vy, -320);
      if (t.y >= GROUND_Y) t.jumps = 1;
    }
  }
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt);

  // --- endings ---
  if (world.distance >= ESCAPE_DISTANCE) {
    world.over = 'escaped';
    world.overReason = 'The turkey reached the farm gate and vanished into the woods — Thanksgiving is cancelled.';
    world.events.push('win');
  } else if (world.farmer >= 100) {
    world.over = 'caught';
    world.overReason = 'The farmer closed in and grabbed the turkey by the tail feathers.';
    world.events.push('lose');
  } else if (world.lives <= 0) {
    world.over = 'caught';
    world.overReason = 'Three stumbles too many — the turkey is heading for the oven.';
    world.events.push('lose');
  }
  return world.over;
}
