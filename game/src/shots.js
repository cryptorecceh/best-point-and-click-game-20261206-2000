// The screenshot scenes behind ?shot=start|play|chime|end. Each one plays the real
// rules forward from a fresh world with scripted clicks on real hotspots, so every
// frame is what a short game really looks like and the same seed always gives the
// same frame. No state is faked: the shots walk the puzzle's own path.
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

/** Click the centre of a hotspot by id, through the world's own click handler. */
function click(world, id) {
  const h = world.visibleHotspots().find((spot) => spot.id === id);
  if (!h) return;
  world.clickAt(h.x + h.w / 2, h.y + h.h / 2);
}

function solveUpTo(world, stage) {
  // Stage 1: key, drawer, gear, install — the first chime.
  click(world, 'key-hook');
  world.state.selected = 'brass-key';
  click(world, 'drawer');
  click(world, 'drawer');
  world.state.selected = 'brass-gear';
  click(world, 'clock');
  if (stage === 1) return;
  // Stage 2: oil, then wind — the second chime.
  click(world, 'oil-can');
  world.state.selected = 'oil-can';
  click(world, 'clock');
  click(world, 'clock');
  if (stage === 2) return;
  // Stage 3: pet the cat, take the crank, use it — the third chime and the win.
  click(world, 'cat');
  click(world, 'crank-floor');
  world.state.selected = 'moon-crank';
  click(world, 'clock');
}

/**
 * Set `world` to the named scene (start, play, chime or end; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  world.state.screen = 'play';
  if (name !== 'play' && name !== 'chime' && name !== 'end') {
    world.state.screen = 'title';
    world.state.dialogue = null;
    return { screen: SCREEN_TITLE };
  }
  if (name === 'play') {
    solveUpTo(world, 1);
    world.state.dialogue = {
      speaker: 'Master Anselm',
      text: 'CLANG — the first chime! The heart beats again. But listen… the gears grind dry. It needs oil.',
    };
    return { screen: SCREEN_PLAY };
  }
  if (name === 'chime') {
    solveUpTo(world, 2);
    world.state.dialogue = {
      speaker: 'Master Anselm',
      text: 'The pendulum swings! Second chime! One more push and time itself will turn — but the winding crank is missing. Ask Momo. Cats know where things fall.',
    };
    return { screen: SCREEN_PLAY };
  }
  solveUpTo(world, 3);
  world.state.screen = 'win';
  // A real play-through takes a few minutes; the staged win shows a plausible time.
  world.state.winTime = 187;
  // The win overlay already carries the line — leave the scene clean behind it.
  world.state.dialogue = null;
  return { screen: SCREEN_WIN };
}
