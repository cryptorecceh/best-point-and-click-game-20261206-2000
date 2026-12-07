// Every tuning number, colour and piece of writing in one place. The scene is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends
// on the screen size. "The Clockmaker's Attic": restore the grandfather clock by
// finding three chimes — a gear, oil, and the moon crank the cat knocks loose.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** How many chimes restore the clock and win the game. */
export const CHIMES_TO_WIN = 3;

export const PALETTE = {
  wallDark: '#3a2a1c',
  wall: '#54402a',
  wallLight: '#6b5136',
  floorDark: '#2e2013',
  floor: '#4a3421',
  floorLight: '#5d4229',
  woodDark: '#2c1e10',
  wood: '#6e4f2c',
  woodLight: '#8a6539',
  brass: '#d9a441',
  brassBright: '#f2c94c',
  brassDark: '#8a6420',
  clockFace: '#f4e8c8',
  clockFaceDark: '#d9c89a',
  glass: '#1d2f4a',
  night: '#0e1a2e',
  moon: '#f5efc9',
  star: '#fff8d0',
  rug: '#7a2e2e',
  rugTrim: '#c9a227',
  rugInner: '#93392f',
  anselmCoat: '#3f5a44',
  anselmApron: '#cfc3a8',
  anselmBeard: '#e8e4d8',
  anselmSkin: '#e0b48f',
  anselmCap: '#5d3a1e',
  cat: '#d98a3d',
  catDark: '#a86428',
  catBelly: '#f2d3a0',
  panel: '#1d140c',
  panelEdge: '#8a6420',
  text: '#f4ead2',
  muted: '#c9b48a',
  gold: '#f2c94c',
  glow: 'rgba(242, 201, 76, 0.55)',
  dialogueBg: 'rgba(24, 16, 8, 0.92)',
  winGold: '#ffe9a8',
};

/** Where the best (fewest-clicks) win is kept between visits (this browser only). */
export const BEST_KEY = 'clockmakers-attic.best-clicks';

/** Inventory items, in the order they appear in the strip. */
export const ITEMS = {
  'brass-key': { name: 'Brass Key', blurb: 'Small, warm, and cut for one lock.' },
  'brass-gear': { name: 'Brass Gear', blurb: 'Twelve teeth, still bright.' },
  'oil-can': { name: 'Oil Can', blurb: 'Smells of machine oil and rain.' },
  'moon-crank': { name: 'Moon Crank', blurb: 'Shaped like a crescent moon.' },
};

/**
 * Hotspots: id, rect in logical pixels, label shown on hover, and whether the
 * hotspot stays visible on the title screen (none do — the title covers the scene).
 * The crank spot only appears after the cat knocks it off the shelf.
 */
export const HOTSPOTS = [
  { id: 'clock', x: 296, y: 148, w: 140, h: 496, label: 'Grandfather clock' },
  { id: 'anselm', x: 468, y: 296, w: 148, h: 348, label: 'Master Anselm' },
  { id: 'cat', x: 596, y: 566, w: 180, h: 96, label: 'Momo the cat' },
  { id: 'key-hook', x: 742, y: 186, w: 62, h: 92, label: 'Brass key' },
  { id: 'drawer', x: 846, y: 462, w: 168, h: 86, label: 'Workbench drawer' },
  { id: 'oil-can', x: 896, y: 118, w: 66, h: 84, label: 'Oil can' },
  { id: 'telescope', x: 128, y: 316, w: 148, h: 212, label: 'Telescope' },
  { id: 'crank-floor', x: 812, y: 596, w: 92, h: 64, label: 'Moon crank' },
];

/** Dialogue lines. Anselm remembers what you have done: the line he gives depends on progress. */
export const LINES = {
  intro: {
    speaker: 'Master Anselm',
    text: 'The clock stopped at five to twelve, and time with it. Three chimes will wake it — a gear, oil, and one last crank. Start by looking around, friend.',
  },
  keyTaken: {
    speaker: 'You',
    text: 'A small brass key, warm from the lantern light. It must fit the workbench drawer.',
  },
  drawerLocked: {
    speaker: 'Master Anselm',
    text: 'That drawer has been locked since my father’s day. The key hangs by the hook — I forget things, but never where I put my keys.',
  },
  drawerUnlocked: {
    speaker: 'You',
    text: 'The drawer sighs open. Inside, wrapped in cloth: a brass gear, twelve teeth, still bright.',
  },
  gearTaken: {
    speaker: 'You',
    text: 'The gear fits my palm like it was made for it. The clock is missing exactly this.',
  },
  gearInstalled: {
    speaker: 'Master Anselm',
    text: 'CLANG — the first chime! The heart beats again. But listen… the gears grind dry. It needs oil.',
  },
  clockNoGear: {
    speaker: 'Master Anselm',
    text: 'Open the clock’s chest and you’ll see: the heart is missing a gear. Check the workbench drawer.',
  },
  oilTaken: {
    speaker: 'You',
    text: 'The oil can, up on the shelf. One careful drop at a time — too much and the clock drowns.',
  },
  oiled: {
    speaker: 'Master Anselm',
    text: 'Ahh, hear that? Smooth as a river. Now wind it — give the pendulum a push and let it swing.',
  },
  clockNeedsOil: {
    speaker: 'Master Anselm',
    text: 'Don’t force it — the gears grind dry. Oil first. The can is up on the shelf.',
  },
  wound: {
    speaker: 'Master Anselm',
    text: 'The pendulum swings! Second chime! One more push and time itself will turn — but the winding crank is missing. Ask Momo. Cats know where things fall.',
  },
  catFirst: {
    speaker: 'Momo',
    text: 'Mrrp! The cat stretches, yawns — and with one lazy paw knocks something brass off the shelf. It clatters to the floor: a crank shaped like a crescent moon!',
  },
  catAgain: {
    speaker: 'Momo',
    text: 'Purrrr. Momo curls tighter and pretends she never touched the shelf.',
  },
  crankTaken: {
    speaker: 'You',
    text: 'The moon crank! Cold, heavy, and made for the clock’s side. This is the last piece.',
  },
  crankUsed: {
    speaker: 'Master Anselm',
    text: 'Turn it… turn it… YES! The third chime! Listen — every clock in the house is answering!',
  },
  clockNeedsCrank: {
    speaker: 'Master Anselm',
    text: 'One last push is all it needs — the moon crank. Momo has been staring at the shelf all evening…',
  },
  telescopeMoon: {
    speaker: 'You',
    text: 'Through the telescope: the moon is full tonight, and every star is exactly where it should be. Time is waiting to be wound.',
  },
  telescopeAfter: {
    speaker: 'You',
    text: 'The moon hasn’t moved a hair. Of course it hasn’t — time here is still stopped.',
  },
  hookEmpty: {
    speaker: 'You',
    text: 'The hook is empty now. The key is in my pocket, where it belongs.',
  },
  drawerEmpty: {
    speaker: 'You',
    text: 'The drawer holds only dust and a folded cloth now.',
  },
  shelfEmpty: {
    speaker: 'You',
    text: 'The shelf holds jars and books now — the oil can is with me.',
  },
  win: {
    speaker: 'Master Anselm',
    text: 'Time restored! The clocks are chiming, the cat is purring, and the attic is warm again. Thank you, friend — you may come back any evening.',
  },
  hintKey: {
    speaker: 'Master Anselm',
    text: 'Hint: the brass key hangs on the hook by the workbench. It opens the drawer.',
  },
  hintGear: {
    speaker: 'Master Anselm',
    text: 'Hint: the drawer holds a brass gear. Select the gear, then click the clock.',
  },
  hintOil: {
    speaker: 'Master Anselm',
    text: 'Hint: the oil can sits on the shelf above the workbench. Oil the clock, then wind it.',
  },
  hintCrank: {
    speaker: 'Master Anselm',
    text: 'Hint: pet Momo the cat. She has been eyeing the shelf all evening.',
  },
  hintDone: {
    speaker: 'Master Anselm',
    text: 'Hint: select the moon crank, then click the clock — and listen.',
  },
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
