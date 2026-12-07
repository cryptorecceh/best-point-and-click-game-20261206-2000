// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps, and the renderer paints what is there. The game moves between three screens:
// title, play and win.
//
// ?seed=N fixes the dust and stars. ?shot=start|play|chime|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, null, { x: -1, y: -1 });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    world.state.screen = 'play';
    screen = SCREEN_PLAY;
    world.say('intro');
    announce('Playing. Restore the clock: three chimes.');
  }

  canvas.addEventListener('click', () => {
    if (screen === SCREEN_TITLE) startGame();
    else if (screen === SCREEN_WIN) {
      world.reset();
      world.state.screen = 'play';
      screen = SCREEN_PLAY;
      world.say('intro');
    }
  });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        world.step(STEP);
        accumulator -= STEP;
      }
      if (world.state.won) {
        world.state.screen = 'win';
        screen = SCREEN_WIN;
        announce(`Time restored! ${world.state.clicks} clicks. Press R to play again.`);
      }
    } else {
      world.step(STEP);
      accumulator = 0;
    }
    renderer.draw(world.state, screen, input.hover, input.mouse);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) accumulator = 0;
  });

  announce('The Clockmaker’s Attic. Click anywhere to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
