// Every pixel of the attic, painted in canvas 2D: wood, moonlight, the clock, Anselm,
// Momo the cat, the workbench, and the inventory strip. No images, no network —
// the whole look is drawn from code, so the screenshots are real renders of the game.
import { CHIMES_TO_WIN, FIELD, FONT, FONT_UI, ITEMS, PALETTE } from './config.js';
import { visibleHotspots } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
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

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const scale = Math.min(canvas.clientWidth / FIELD.width, canvas.clientHeight / FIELD.height);
    canvas.width = FIELD.width;
    canvas.height = FIELD.height;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function drawWall() {
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.width, 560);
    ctx.fillStyle = PALETTE.wallDark;
    for (let x = 0; x < FIELD.width; x += 96) {
      ctx.fillRect(x, 0, 3, 560);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = 48; x < FIELD.width; x += 192) {
      ctx.fillRect(x, 40, 2, 120);
      ctx.fillRect(x + 30, 300, 2, 90);
    }
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(0, 556, FIELD.width, 8);
  }

  function drawFloor() {
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, 564, FIELD.width, 156);
    ctx.fillStyle = PALETTE.floorDark;
    for (let y = 596; y < FIELD.height; y += 40) ctx.fillRect(0, y, FIELD.width, 2);
    ctx.fillStyle = 'rgba(255,220,150,0.05)';
    ctx.fillRect(0, 564, FIELD.width, 30);
  }

  function drawWindow(state) {
    const cx = 180;
    const cy = 148;
    const r = 86;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.clip();
    const sky = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    sky.addColorStop(0, '#0a1424');
    sky.addColorStop(1, '#274a72');
    ctx.fillStyle = sky;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.fillStyle = PALETTE.star;
    for (const s of state.stars) {
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(state.time * 1.5 + s.x);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(cx + 34, cy - 26, 26, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#d9d2a8';
    ctx.beginPath();
    ctx.arc(cx + 26, cy - 32, 6, 0, TAU);
    ctx.arc(cx + 42, cy - 16, 4, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();
    const beam = ctx.createLinearGradient(cx, cy, cx + 260, cy + 320);
    beam.addColorStop(0, 'rgba(190, 210, 240, 0.14)');
    beam.addColorStop(1, 'rgba(190, 210, 240, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx - 40, cy + 40);
    ctx.lineTo(cx + 60, cy + 40);
    ctx.lineTo(cx + 330, cy + 380);
    ctx.lineTo(cx + 60, cy + 380);
    ctx.closePath();
    ctx.fill();
  }

  function drawRug() {
    ctx.fillStyle = PALETTE.rug;
    ctx.beginPath();
    ctx.ellipse(686, 622, 264, 40, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = PALETTE.rugTrim;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(686, 622, 240, 32, 0, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = PALETTE.rugInner;
    ctx.beginPath();
    ctx.ellipse(686, 622, 150, 20, 0, 0, TAU);
    ctx.fill();
  }

  function drawShelf(state) {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(838, 200, 372, 14);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(838, 214, 372, 4);
    const jars = [
      { x: 1010, w: 44, h: 58, c: '#5d7a52' },
      { x: 1070, w: 36, h: 44, c: '#7a5d52' },
      { x: 1122, w: 48, h: 62, c: '#52607a' },
    ];
    for (const j of jars) {
      ctx.fillStyle = j.c;
      rr(ctx, j.x, 200 - j.h, j.w, j.h, 6);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(j.x + 6, 200 - j.h + 6, 5, j.h - 12);
    }
    ctx.fillStyle = PALETTE.brassDark;
    for (let i = 0; i < 4; i += 1) {
      ctx.fillRect(1000 + i * 52, 168, 26, 30);
    }
    if (!state.oilTaken) drawOilCan(896, 118);
  }

  function drawOilCan(x, y) {
    ctx.fillStyle = PALETTE.brass;
    rr(ctx, x, y + 22, 52, 46, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x + 18, y + 8, 16, 16);
    ctx.beginPath();
    ctx.moveTo(x + 52, y + 30);
    ctx.lineTo(x + 66, y + 12);
    ctx.lineTo(x + 66, y + 22);
    ctx.lineTo(x + 52, y + 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(x + 8, y + 30, 8, 30);
  }

  function drawTelescope() {
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(202, 528);
    ctx.lineTo(176, 430);
    ctx.moveTo(202, 528);
    ctx.lineTo(228, 430);
    ctx.moveTo(202, 528);
    ctx.lineTo(202, 440);
    ctx.stroke();
    ctx.save();
    ctx.translate(202, 400);
    ctx.rotate(-0.5);
    ctx.fillStyle = PALETTE.brassDark;
    rr(ctx, -78, -16, 156, 32, 14);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    rr(ctx, -78, -16, 60, 32, 14);
    ctx.fill();
    ctx.fillStyle = PALETTE.glass;
    ctx.beginPath();
    ctx.arc(82, 0, 13, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawClock(state) {
    const x = 296;
    const y = 148;
    const w = 140;
    const h = 496;
    ctx.fillStyle = PALETTE.woodDark;
    rr(ctx, x - 8, y - 6, w + 16, h + 12, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.wood;
    rr(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(x + 10, y + 12, w - 20, 6);
    ctx.fillRect(x + 10, y + 150, w - 20, 4);
    const cx = x + w / 2;
    const cy = y + 92;
    ctx.fillStyle = PALETTE.clockFace;
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#3a2a1c';
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * TAU - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44, i % 3 === 0 ? 3.4 : 2, 0, TAU);
      ctx.fill();
    }
    // The hands creep toward midnight as the chimes return: 11:55, then 12:00 at the win.
    const minutes = 55 + (state.chimes * 5) / CHIMES_TO_WIN;
    const minuteAngle = -Math.PI / 2 + (minutes / 60) * TAU;
    const hourAngle = -Math.PI / 2 - 0.26 + state.chimes * 0.02;
    ctx.strokeStyle = '#2c1e10';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(hourAngle) * 26, cy + Math.sin(hourAngle) * 26);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(minuteAngle) * 40, cy + Math.sin(minuteAngle) * 40);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(20,14,8,0.85)';
    rr(ctx, x + 24, y + 176, w - 48, 300, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(244,232,200,0.12)';
    rr(ctx, x + 28, y + 180, w - 56, 292, 4);
    ctx.fill();
    const swing = Math.sin(state.pendulum) * (state.wound || state.won ? 0.5 : 0.08);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx, y + 190);
    ctx.lineTo(cx + Math.sin(swing) * 60, y + 330);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(swing) * 60, y + 340, 22, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(swing) * 60, y + 340, 22, 0, TAU);
    ctx.stroke();
    if (state.gearInstalled) {
      ctx.fillStyle = PALETTE.brassBright;
      ctx.beginPath();
      ctx.arc(x + 34, y + 500, 12, 0, TAU);
      ctx.fill();
      ctx.fillStyle = PALETTE.brassDark;
      ctx.beginPath();
      ctx.arc(x + 34, y + 500, 5, 0, TAU);
      ctx.fill();
    }
    if (state.chimeFlash > 0) {
      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 260);
      glow.addColorStop(0, `rgba(242, 201, 76, ${0.5 * state.chimeFlash})`);
      glow.addColorStop(1, 'rgba(242, 201, 76, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 120, y - 120, w + 240, h + 240);
    }
    if (state.won) {
      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 300);
      glow.addColorStop(0, 'rgba(255, 233, 168, 0.5)');
      glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 140, y - 140, w + 280, h + 280);
    }
  }

  function drawAnselm(state) {
    const bob = Math.sin(state.time * 1.2) * 2;
    const x = 468;
    const feet = 644;
    ctx.fillStyle = PALETTE.anselmCoat;
    ctx.beginPath();
    ctx.moveTo(x + 22, 400 + bob);
    ctx.lineTo(x + 126, 400 + bob);
    ctx.lineTo(x + 138, feet);
    ctx.lineTo(x + 10, feet);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.anselmApron;
    ctx.beginPath();
    ctx.moveTo(x + 52, 420 + bob);
    ctx.lineTo(x + 96, 420 + bob);
    ctx.lineTo(x + 104, feet - 8);
    ctx.lineTo(x + 44, feet - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.anselmCoat;
    ctx.beginPath();
    ctx.arc(x + 30, 470 + bob, 16, 0, TAU);
    ctx.arc(x + 118, 470 + bob, 16, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x + 122, 480 + bob);
    ctx.lineTo(x + 132, feet - 4);
    ctx.stroke();
    ctx.fillStyle = PALETTE.anselmSkin;
    ctx.beginPath();
    ctx.arc(x + 74, 348 + bob, 34, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.anselmBeard;
    ctx.beginPath();
    ctx.moveTo(x + 44, 356 + bob);
    ctx.quadraticCurveTo(x + 74, 430 + bob, x + 104, 356 + bob);
    ctx.quadraticCurveTo(x + 92, 392 + bob, x + 74, 396 + bob);
    ctx.quadraticCurveTo(x + 56, 392 + bob, x + 44, 356 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.anselmCap;
    ctx.beginPath();
    ctx.arc(x + 74, 322 + bob, 36, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x + 36, 316 + bob, 76, 8);
    ctx.strokeStyle = '#2c1e10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 60, 346 + bob, 9, 0, TAU);
    ctx.arc(x + 88, 346 + bob, 9, 0, TAU);
    ctx.moveTo(x + 69, 346 + bob);
    ctx.lineTo(x + 79, 346 + bob);
    ctx.stroke();
    ctx.fillStyle = '#2c1e10';
    ctx.beginPath();
    ctx.arc(x + 60, 346 + bob, 2.4, 0, TAU);
    ctx.arc(x + 88, 346 + bob, 2.4, 0, TAU);
    ctx.fill();
  }

  function drawCat(state) {
    const x = 596;
    const y = 566;
    const tail = Math.sin(state.time * 0.9) * 6;
    ctx.strokeStyle = PALETTE.catDark;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 150, y + 62);
    ctx.quadraticCurveTo(x + 185, y + 50 + tail, x + 168, y + 18 + tail);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cat;
    ctx.beginPath();
    ctx.ellipse(x + 90, y + 58, 82, 34, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.catBelly;
    ctx.beginPath();
    ctx.ellipse(x + 90, y + 68, 56, 20, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.catDark;
    for (let i = 0; i < 4; i += 1) ctx.fillRect(x + 46 + i * 22, y + 30, 6, 26);
    ctx.fillStyle = PALETTE.cat;
    ctx.beginPath();
    ctx.arc(x + 168, y + 40, 30, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 146, y + 22);
    ctx.lineTo(x + 152, y - 2);
    ctx.lineTo(x + 164, y + 16);
    ctx.closePath();
    ctx.moveTo(x + 174, y + 16);
    ctx.lineTo(x + 186, y - 2);
    ctx.lineTo(x + 192, y + 22);
    ctx.closePath();
    ctx.fill();
    if (state.catPetted) {
      ctx.strokeStyle = '#2c1e10';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(x + 158, y + 38, 6, Math.PI * 1.1, Math.PI * 1.9);
      ctx.arc(x + 178, y + 38, 6, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.fillStyle = '#a86428';
      ctx.beginPath();
      ctx.arc(x + 168, y + 52, 4, 0, TAU);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#2c1e10';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x + 152, y + 38);
      ctx.lineTo(x + 164, y + 38);
      ctx.moveTo(x + 172, y + 38);
      ctx.lineTo(x + 184, y + 38);
      ctx.stroke();
    }
  }

  function drawWorkbench(state) {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(820, 440, 392, 200);
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(828, 448, 376, 176);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(820, 432, 392, 14);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(1060, 452, 120, 10);
    ctx.fillStyle = '#5d7a52';
    ctx.fillRect(1080, 462, 14, 26);
    ctx.fillStyle = '#7a5d52';
    ctx.save();
    ctx.translate(1140, 470);
    ctx.rotate(0.6);
    ctx.fillRect(-6, -20, 12, 40);
    ctx.restore();
    const dx = 846;
    const dy = 462;
    ctx.fillStyle = state.drawerUnlocked ? '#1d140c' : PALETTE.woodLight;
    rr(ctx, dx, dy, 168, 86, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    rr(ctx, dx, dy, 168, 86, 6);
    ctx.stroke();
    if (state.drawerUnlocked) {
      ctx.fillStyle = PALETTE.wood;
      rr(ctx, dx + 8, dy + 58, 152, 26, 4);
      ctx.fill();
      if (!state.gearTaken) drawGear(dx + 84, dy + 42, 26);
      ctx.fillStyle = PALETTE.woodLight;
      ctx.fillRect(dx - 6, dy + 84, 180, 8);
    } else {
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(dx + 84, dy + 43, 10, 0, TAU);
      ctx.fill();
      ctx.fillStyle = PALETTE.brassDark;
      ctx.beginPath();
      ctx.arc(dx + 84, dy + 43, 4, 0, TAU);
      ctx.fill();
    }
  }

  function drawGear(cx, cy, r) {
    ctx.fillStyle = PALETTE.brassBright;
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * TAU;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.fillRect(-3, -r - 7, 6, 10);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.36, 0, TAU);
    ctx.fill();
  }

  function drawKeyHook(state) {
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(773, 196, 7, 0, TAU);
    ctx.fill();
    if (!state.keyTaken) drawKey(773, 226);
  }

  function drawKey(x, y) {
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y + 11);
    ctx.lineTo(x, y + 44);
    ctx.moveTo(x, y + 32);
    ctx.lineTo(x + 12, y + 32);
    ctx.moveTo(x, y + 44);
    ctx.lineTo(x + 12, y + 44);
    ctx.stroke();
  }

  function drawCrankFloor(state) {
    if (!state.crankFallen || state.crankTaken) return;
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(858, 628, 16, Math.PI * 0.15, Math.PI * 1.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(842, 628);
    ctx.lineTo(842, 652);
    ctx.stroke();
  }

  function drawLantern() {
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1050, 0);
    ctx.lineTo(1050, 52);
    ctx.stroke();
    const glow = ctx.createRadialGradient(1050, 110, 8, 1050, 110, 240);
    glow.addColorStop(0, 'rgba(255, 214, 120, 0.34)');
    glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(800, -20, 500, 420);
    ctx.fillStyle = PALETTE.brassDark;
    rr(ctx, 1028, 52, 44, 62, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 226, 150, 0.9)';
    rr(ctx, 1034, 60, 32, 46, 6);
    ctx.fill();
  }

  function drawDust(state) {
    ctx.fillStyle = 'rgba(244, 232, 200, 0.5)';
    for (const mote of state.dust) {
      ctx.globalAlpha = 0.25 + 0.25 * Math.sin(mote.phase);
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawObjective(state) {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.78)';
    ctx.fillRect(0, 0, FIELD.width, 44);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 20px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Restore the clock', 16, 23);
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = i < state.chimes ? PALETTE.gold : 'rgba(244, 234, 210, 0.25)';
      ctx.beginPath();
      ctx.arc(196 + i * 30, 22, 9, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(196 + i * 30, 22, 9, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `16px ${FONT_UI}`;
    ctx.fillText(`${state.chimes} / 3 chimes`, 292, 23);
    ctx.fillStyle = PALETTE.muted;
    ctx.textAlign = 'right';
    ctx.fillText(`Clicks: ${state.clicks}`, 1188, 23);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    rr(ctx, 1206, 8, 66, 28, 6);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `600 17px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillText('? Hint', 1239, 23);
    ctx.textAlign = 'left';
  }

  function drawItemIcon(id, x, y, size) {
    const s = size / 48;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (id === 'brass-key') {
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(24, 16, 10, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(24, 26);
      ctx.lineTo(24, 42);
      ctx.moveTo(24, 34);
      ctx.lineTo(34, 34);
      ctx.stroke();
    } else if (id === 'brass-gear') {
      drawGear(24, 24, 13);
    } else if (id === 'oil-can') {
      ctx.save();
      ctx.translate(3, 2);
      ctx.scale(0.66, 0.66);
      drawOilCan(0, 2);
      ctx.restore();
    } else if (id === 'moon-crank') {
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(24, 26, 15, Math.PI * 0.15, Math.PI * 1.2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawInventory(state) {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.88)';
    ctx.fillRect(0, 664, FIELD.width, 56);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(0, 664, FIELD.width, 2);
    for (let i = 0; i < 4; i += 1) {
      const x = 528 + i * 56;
      const item = state.inventory[i];
      ctx.fillStyle = 'rgba(244, 234, 210, 0.08)';
      rr(ctx, x, 670, 48, 48, 8);
      ctx.fill();
      if (item) {
        if (state.selected === item) {
          ctx.strokeStyle = PALETTE.gold;
          ctx.lineWidth = 3;
          rr(ctx, x, 670, 48, 48, 8);
          ctx.stroke();
        }
        drawItemIcon(item, x, 670, 48);
      } else {
        ctx.strokeStyle = 'rgba(244, 234, 210, 0.25)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.5;
        rr(ctx, x, 670, 48, 48, 8);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Inventory — click an item, then click where it belongs (keys 1–4)', 16, 694);
    if (state.selected) {
      ctx.fillStyle = PALETTE.gold;
      ctx.textAlign = 'right';
      ctx.fillText(`${ITEMS[state.selected].name}: ${ITEMS[state.selected].blurb}`, 1264, 694);
      ctx.textAlign = 'left';
    }
  }

  function drawDialogue(state) {
    if (!state.dialogue) return;
    const d = state.dialogue;
    ctx.fillStyle = PALETTE.dialogueBg;
    rr(ctx, 180, 544, 920, 112, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    rr(ctx, 180, 544, 920, 112, 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `600 16px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(d.speaker.toUpperCase(), 204, 572);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `20px ${FONT}`;
    const lines = wrapText(ctx, d.text, 872);
    lines.slice(0, 3).forEach((line, i) => {
      ctx.fillText(line, 204, 600 + i * 24);
    });
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `13px ${FONT_UI}`;
    ctx.textAlign = 'right';
    ctx.fillText('click to continue', 1076, 644);
    ctx.textAlign = 'left';
  }

  function drawHover(state, hover, mouse) {
    if (!hover || state.screen !== 'play') return;
    const pulse = 0.5 + 0.3 * Math.sin(state.time * 4);
    ctx.strokeStyle = `rgba(242, 201, 76, ${pulse})`;
    ctx.lineWidth = 3;
    rr(ctx, hover.x - 4, hover.y - 4, hover.w + 8, hover.h + 8, 10);
    ctx.stroke();
    if (mouse.x < 0) return;
    ctx.font = `600 15px ${FONT_UI}`;
    const w = ctx.measureText(hover.label).width + 20;
    let lx = Math.min(Math.max(mouse.x + 14, 8), FIELD.width - w - 8);
    let ly = Math.max(mouse.y - 34, 48);
    ctx.fillStyle = 'rgba(20, 14, 8, 0.92)';
    rr(ctx, lx, ly, w, 26, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1.5;
    rr(ctx, lx, ly, w, 26, 6);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(hover.label, lx + 10, ly + 14);
    ctx.textBaseline = 'alphabetic';
  }

  /** Small gold glints above the things that answer a click, so the scene reads as
   *  usable at a glance. Only while playing — never over the title or the win. */
  function drawHotspotMarkers(state) {
    if (state.screen !== 'play') return;
    const pulse = 0.45 + 0.3 * Math.sin(state.time * 3);
    for (const h of visibleHotspots(state)) {
      const cx = h.x + h.w / 2;
      const cy = Math.max(h.y - 12, 52);
      ctx.fillStyle = `rgba(242, 201, 76, ${pulse})`;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx + 5, cy);
      ctx.lineTo(cx, cy + 8);
      ctx.lineTo(cx - 5, cy);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawScene(state, hover, mouse) {
    drawWall();
    drawFloor();
    drawWindow(state);
    drawRug();
    drawShelf(state);
    drawTelescope();
    drawClock(state);
    drawAnselm(state);
    drawCat(state);
    drawWorkbench(state);
    drawKeyHook(state);
    drawCrankFloor(state);
    drawDust(state);
    drawLantern();
    drawHotspotMarkers(state);
    drawObjective(state);
    drawInventory(state);
    drawDialogue(state);
    drawHover(state, hover, mouse);
  }

  function drawTitle(state) {
    drawScene(state, null, { x: -1, y: -1 });
    ctx.fillStyle = 'rgba(10, 7, 3, 0.78)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.winGold;
    ctx.font = `64px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('The Clockmaker’s Attic', FIELD.width / 2, 260);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `22px ${FONT}`;
    ctx.fillText('A point-and-click adventure in one lamplit room', FIELD.width / 2, 306);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `19px ${FONT_UI}`;
    ctx.fillText('The grandfather clock stopped at five to twelve — and time with it.', FIELD.width / 2, 380);
    ctx.fillText('Find three chimes: a gear, oil, and the moon crank Momo is hiding.', FIELD.width / 2, 410);
    ctx.fillText('Click what looks usable. Talk to Anselm. Watch the inventory strip.', FIELD.width / 2, 440);
    const pulse = 0.6 + 0.4 * Math.sin(state.time * 3);
    ctx.fillStyle = `rgba(242, 201, 76, ${pulse})`;
    ctx.font = `600 26px ${FONT_UI}`;
    ctx.fillText('Click anywhere to begin', FIELD.width / 2, 520);
    ctx.textAlign = 'left';
  }

  function drawWin(state) {
    drawScene(state, null, { x: -1, y: -1 });
    const gold = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gold.addColorStop(0, 'rgba(255, 233, 168, 0.28)');
    gold.addColorStop(1, 'rgba(20, 14, 8, 0.82)');
    ctx.fillStyle = gold;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.winGold;
    ctx.font = `72px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('TIME RESTORED!', FIELD.width / 2, 280);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `22px ${FONT}`;
    ctx.fillText('Every clock in the house is chiming. The attic is warm again.', FIELD.width / 2, 330);
    ctx.font = `20px ${FONT_UI}`;
    const minutes = Math.floor(state.winTime / 60);
    const seconds = Math.floor(state.winTime % 60);
    ctx.fillText(
      `3 / 3 chimes  ·  ${state.clicks} clicks  ·  ${minutes}:${String(seconds).padStart(2, '0')}`,
      FIELD.width / 2,
      390,
    );
    const pulse = 0.6 + 0.4 * Math.sin(state.time * 3);
    ctx.fillStyle = `rgba(242, 201, 76, ${pulse})`;
    ctx.font = `600 24px ${FONT_UI}`;
    ctx.fillText('Press R to play again', FIELD.width / 2, 470);
    ctx.textAlign = 'left';
  }

  function draw(state, screen, hover, mouse) {
    fit();
    if (screen === SCREEN_TITLE) drawTitle(state);
    else if (screen === SCREEN_WIN) drawWin(state);
    else drawScene(state, hover, mouse);
  }

  return { draw, SCREEN_TITLE, SCREEN_PLAY, SCREEN_WIN };
}
