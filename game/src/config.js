// Turkey Run — Great Escape. Shared tuning constants.
// A turkey flees the Thanksgiving table: outrun the farmer, dodge the oven
// and the carving knife, grab corn on the way to the farm gate at 1500 m.
export const W = 1280;
export const H = 720;
export const GROUND_Y = 612; // y of the ground line
export const TURKEY_X = 230; // turkey's fixed screen x while running
export const GRAVITY = 2600; // px/s^2
export const JUMP_V = 980; // first jump impulse
export const DOUBLE_JUMP_V = 880; // second jump impulse
export const SLIDE_TIME = 0.55; // seconds of sliding
export const ESCAPE_DISTANCE = 1500; // metres to freedom
export const BASE_SPEED = 340; // px/s at the start
export const MAX_SPEED = 760; // px/s at full tilt
export const FARMER_CREEP = 0.55; // farmer closes in, per second
export const FARMER_STUMBLE = 22; // farmer gains on a stumble
export const FARMER_FEATHER = -12; // golden feather buys distance
export const FARMER_PIE = -8; // pumpkin pie buys distance
export const FARMER_MILESTONE = -2; // every 100 m the turkey pulls ahead

// Deterministic RNG (mulberry32) so screenshots reproduce exactly.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const COLORS = {
  skyDawn: ['#ffd9a0', '#ff9e7d', '#7ec8e3'],
  skyNoon: ['#8fd3ff', '#cfeeff', '#e8f7ff'],
  skyDusk: ['#ff9e64', '#c96f9b', '#5a4a8a'],
  skyNight: ['#1d2b53', '#2c4a7a', '#3b5b8f'],
  hillFar: '#7fae62',
  hillNear: '#5d9448',
  ground: '#b98a4e',
  groundTop: '#8a6a35',
  barn: '#a63a2e',
  barnRoof: '#6e2a22',
  fence: '#8a6a35',
  corn: '#ffcf3d',
  feather: '#ffd94d',
  turkeyBody: '#8a5a2b',
  turkeyBelly: '#c98d4e',
  turkeyHead: '#d94f30',
  turkeyWattle: '#e33e2b',
  turkeyBeak: '#ffb400',
  turkeyWing: '#6e4520',
  farmerShirt: '#3f6fb5',
  farmerOveralls: '#2e4a7a',
  farmerSkin: '#f0c08a',
  farmerHat: '#e8c85a',
  oven: '#3a3f4a',
  ovenGlow: '#ff7a2a',
  knife: '#dfe6ee',
  knifeHandle: '#5a2e1a',
  hudBg: 'rgba(20, 16, 10, 0.55)',
  hudText: '#fff6e0',
  accent: '#ffb400',
};
