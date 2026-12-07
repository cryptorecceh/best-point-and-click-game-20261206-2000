// Mouse and keyboard for the attic: hover tracking (so the cursor can say what
// answers back), clicks in logical coordinates, inventory keys 1-4, H for a hint,
// R to play again after the win.
import { FIELD } from './config.js';

export const ACTION_NONE = 0;

export function createInput(canvas, world) {
  const input = {
    hover: null,
    mouse: { x: -1, y: -1 },
  };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toLogical(event);
    input.mouse = p;
    input.hover = world.hotspotAt(p.x, p.y);
    canvas.style.cursor = input.hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    input.hover = null;
    input.mouse = { x: -1, y: -1 };
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    const p = toLogical(event);
    world.clickAt(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    const state = world.state;
    if (event.key >= '1' && event.key <= '4') {
      const index = Number.parseInt(event.key, 10) - 1;
      const item = state.inventory[index];
      if (item) state.selected = state.selected === item ? null : item;
      return;
    }
    if (event.key === 'h' || event.key === 'H') {
      world.hint();
      return;
    }
    if ((event.key === 'r' || event.key === 'R') && state.won) {
      world.reset();
      state.screen = 'play';
    }
  });

  return input;
}
