// The attic's state: what you carry, what is fixed, what Anselm remembers, and what
// happens when you click a hotspot. Every click is a small story beat: the right item
// in the right place advances the clock by one chime; the wrong one earns a hint.
import { CHIMES_TO_WIN, HOTSPOTS, ITEMS, LINES } from './config.js';

/** Which hotspots answer clicks right now (the crank spot hides until the cat drops it). */
export function visibleHotspots(state) {
  return HOTSPOTS.filter((h) => {
    if (h.id === 'crank-floor') return state.crankFallen && !state.crankTaken;
    if (h.id === 'key-hook') return !state.keyTaken;
    if (h.id === 'oil-can') return !state.oilTaken;
    return true;
  });
}

/** The hotspot under a point, topmost first (later entries draw above earlier ones). */
export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h;
  }
  return null;
}

export function createWorld(random) {
  const state = {
    random,
    screen: 'title',
    inventory: [],
    selected: null,
    dialogue: null,
    chimes: 0,
    clicks: 0,
    won: false,
    time: 0,
    winTime: 0,
    keyTaken: false,
    drawerUnlocked: false,
    gearTaken: false,
    gearInstalled: false,
    oilTaken: false,
    oiled: false,
    wound: false,
    catPetted: false,
    crankFallen: false,
    crankTaken: false,
    crankUsed: false,
    telescopeSeen: false,
    chimeFlash: 0,
    pendulum: 0,
    dust: [],
    stars: [],
  };

  function reset() {
    state.inventory = [];
    state.selected = null;
    state.dialogue = null;
    state.chimes = 0;
    state.clicks = 0;
    state.won = false;
    state.time = 0;
    state.winTime = 0;
    state.keyTaken = false;
    state.drawerUnlocked = false;
    state.gearTaken = false;
    state.gearInstalled = false;
    state.oilTaken = false;
    state.oiled = false;
    state.wound = false;
    state.catPetted = false;
    state.crankFallen = false;
    state.crankTaken = false;
    state.crankUsed = false;
    state.telescopeSeen = false;
    state.chimeFlash = 0;
    state.pendulum = 0;
    state.dust = [];
    state.stars = [];
    for (let i = 0; i < 40; i += 1) {
      state.dust.push({
        x: random() * 1280,
        y: random() * 560,
        r: 0.8 + random() * 1.8,
        drift: 0.2 + random() * 0.5,
        phase: random() * Math.PI * 2,
      });
    }
    for (let i = 0; i < 26; i += 1) {
      state.stars.push({ x: 96 + random() * 168, y: 66 + random() * 150, r: 0.8 + random() * 1.4 });
    }
  }

  function say(key) {
    state.dialogue = LINES[key];
  }

  function take(item) {
    state.inventory.push(item);
    state.selected = item;
  }

  function chime() {
    state.chimes += 1;
    state.chimeFlash = 1;
  }

  function win() {
    state.won = true;
    state.winTime = state.time;
    say('win');
  }

  /** The hint Anselm gives depends on how far the repair has gone — he remembers. */
  function hint() {
    if (state.won) say('win');
    else if (!state.keyTaken) say('hintKey');
    else if (!state.gearInstalled) say('hintGear');
    else if (!state.oiled || !state.wound) say('hintOil');
    else if (!state.crankTaken) say('hintCrank');
    else say('hintDone');
  }

  /** Anselm's idle line also remembers: a different greeting at each stage of the repair. */
  function anselmLine() {
    if (state.won) return 'win';
    if (state.crankUsed) return 'win';
    if (state.wound) return 'clockNeedsCrank';
    if (state.oiled) return 'wound';
    if (state.gearInstalled) return 'clockNeedsOil';
    if (state.keyTaken) return 'drawerLocked';
    return 'intro';
  }

  function clickHotspot(id) {
    state.clicks += 1;
    switch (id) {
      case 'key-hook':
        state.keyTaken = true;
        take('brass-key');
        say('keyTaken');
        return;
      case 'drawer':
        if (!state.drawerUnlocked) {
          if (state.selected === 'brass-key') {
            state.drawerUnlocked = true;
            say('drawerUnlocked');
          } else {
            say('drawerLocked');
          }
          return;
        }
        if (!state.gearTaken) {
          state.gearTaken = true;
          take('brass-gear');
          say('gearTaken');
          return;
        }
        say('drawerEmpty');
        return;
      case 'oil-can':
        state.oilTaken = true;
        take('oil-can');
        say('oilTaken');
        return;
      case 'clock':
        if (!state.gearInstalled) {
          if (state.selected === 'brass-gear') {
            state.gearInstalled = true;
            chime();
            say('gearInstalled');
          } else {
            say('clockNoGear');
          }
          return;
        }
        if (!state.oiled) {
          if (state.selected === 'oil-can') {
            state.oiled = true;
            say('oiled');
          } else {
            say('clockNeedsOil');
          }
          return;
        }
        if (!state.wound) {
          state.wound = true;
          chime();
          say('wound');
          return;
        }
        if (!state.crankUsed) {
          if (state.selected === 'moon-crank') {
            state.crankUsed = true;
            chime();
            say('crankUsed');
            win();
          } else {
            say('clockNeedsCrank');
          }
          return;
        }
        say('win');
        return;
      case 'cat':
        if (!state.catPetted) {
          state.catPetted = true;
          state.crankFallen = true;
          say('catFirst');
          return;
        }
        say('catAgain');
        return;
      case 'crank-floor':
        state.crankTaken = true;
        take('moon-crank');
        say('crankTaken');
        return;
      case 'telescope':
        if (!state.telescopeSeen) {
          state.telescopeSeen = true;
          say('telescopeMoon');
          return;
        }
        say('telescopeAfter');
        return;
      case 'anselm':
        say(anselmLine());
        return;
      default:
        return;
    }
  }

  /** A click anywhere: the hint button, the inventory strip, then the hotspot under
   *  the point (a hotspot answers at once, even while a line is showing — the game
   *  never makes you wait through a dismissal first), and finally a click on the
   *  dialogue box itself dismisses the line. */
  function clickAt(x, y) {
    if (state.screen !== 'play') return;
    if (x >= 1206 && x <= 1272 && y >= 8 && y <= 36) {
      hint();
      return;
    }
    if (y >= 664 && y <= 716) {
      const slot = Math.floor((x - 528) / 56);
      const item = state.inventory[slot];
      if (item && slot >= 0 && slot < state.inventory.length) {
        state.selected = state.selected === item ? null : item;
      }
      return;
    }
    const hotspot = hotspotAt(state, x, y);
    if (hotspot) {
      clickHotspot(hotspot.id);
      return;
    }
    if (state.dialogue && y >= 540 && y <= 660) {
      state.dialogue = null;
    }
  }

  /** Advance the little living things: dust drifts, the pendulum swings, the chime fades. */
  function step(dt) {
    state.time += dt;
    if (state.chimeFlash > 0) state.chimeFlash = Math.max(0, state.chimeFlash - dt * 0.7);
    const swing = state.wound || state.won ? 1 : 0.12;
    state.pendulum += dt * (state.wound || state.won ? 2.4 : 0.4) * swing;
    for (const mote of state.dust) {
      mote.phase += dt * mote.drift;
      mote.y -= dt * 1.5;
      if (mote.y < 40) mote.y = 560;
    }
  }

  reset();

  return {
    state,
    reset,
    say,
    hint,
    clickAt,
    clickHotspot,
    step,
    hotspotAt: (x, y) => hotspotAt(state, x, y),
    visibleHotspots: () => visibleHotspots(state),
    itemName: (id) => ITEMS[id].name,
    itemBlurb: (id) => ITEMS[id].blurb,
    chimesToWin: CHIMES_TO_WIN,
  };
}
