// Taman Senja: boot, fixed-step loop, and the ?shot= screenshot scenes.
// The game is a plain 2D canvas game: Mira tends 12 beds through a 14-day spring,
// planting, watering and harvesting five crops to reach 600 coins.
import { FIELD, STEP } from './config.js';
import { createWorld, stepMira } from './world.js';
import { render } from './render.js';
import { handleClick, handleKey, toLogical } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');

const world = createWorld(seed);
let lastStatus = '';

function announce() {
  const line = `Hari ${Math.min(world.day, 14)} dari 14, ${world.coins} koin, `
    + `${world.beds.filter((b) => b.crop && b.progress >= 1).length} bed siap panen.`;
  if (line !== lastStatus) {
    lastStatus = line;
    status.textContent = line;
  }
}

if (shot) {
  // Screenshot scene: stage the real rules forward, then draw one frozen frame.
  stageShot(shot, world);
  const ctx = canvas.getContext('2d');
  render(ctx, world, 2.5);
  announce();
} else {
  const ctx = canvas.getContext('2d');
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    accumulator += dt;
    while (accumulator >= STEP) {
      stepMira(world, STEP);
      accumulator -= STEP;
    }
    render(ctx, world, now / 1000);
    announce();
    requestAnimationFrame(frame);
  }
  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toLogical(canvas, event.clientX, event.clientY);
    const result = handleClick(world, x, y);
    if (result && result.restart) {
      const fresh = createWorld(seed);
      Object.assign(world, fresh);
      world.screen = 'play';
    }
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key.startsWith('Arrow')) event.preventDefault();
    const result = handleKey(world, event.key);
    if (result && result.restart) {
      const fresh = createWorld(seed);
      Object.assign(world, fresh);
      world.screen = 'play';
    }
  });
  requestAnimationFrame(frame);
}

// Test hook: the headless playthrough drives the same world the player sees.
window.__garden = { world, handleClick, handleKey };
