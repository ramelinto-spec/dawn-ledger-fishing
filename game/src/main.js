// Dawn Ledger — The Glasswater Catch.
// Cast where the tide clock says the fish are, read nibble from true bite,
// then win the tension fight. Every catch is counted in the ledger and sold
// at the shop for gear that changes the next cast.
import { SPECIES, SPOTS, BAITS, GEAR, spotBonus, tideLabel } from './species.js';
import { W, H, WATER_Y, drawSkyAndWater, drawDockAndFisher, drawFish, panel, text } from './render.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
let seed = Number(params.get('seed') || 7);
function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }

const S = {
  phase: 'title', t: 0, hour: 6.4, spot: 0, bait: 0,
  coins: 12, catches: [], totalKg: 0, owned: new Set(),
  aimX: 820, power: 0, charging: false,
  bobber: null, castAnim: 0, waitT: 0, biteAt: 0, nibbleAt: 0, biting: 0, shadow: null,
  fight: null, caught: null, msg: '', msgT: 0, overlay: null, // 'ledger' | 'shop'
  quest: { text: 'Catch 3 fish before noon', done: false },
  particles: [], ripples: [], dayOver: false,
};
const unlockedBaits = () => [true, S.owned.has('grub'), S.owned.has('spoon')];

function say(m) { S.msg = m; S.msgT = 3.4; }
function pickSpecies() {
  const bonus = spotBonus(S.spot, S.hour);
  const pool = SPECIES.map(sp => {
    let w = sp.spot === S.spot ? 3.2 * bonus : 0.35;
    if (sp.value >= 30) w *= 0.35 + BAITS[S.bait].rare * 2.4;
    if (sp.id === 'leviathan') w = S.spot === 1 && S.bait > 0 ? 0.16 : 0.015;
    return [sp, w];
  });
  let sum = pool.reduce((a, p) => a + p[1], 0), r = rnd() * sum;
  for (const [sp, w] of pool) { r -= w; if (r <= 0) return sp; }
  return pool[0][0];
}

function cast() {
  const dist = 0.35 + S.power * 0.65;
  const tx = 430 + dist * 720 + (S.aimX - 820) * 0.25;
  S.bobber = { x: Math.min(1190, Math.max(420, tx)), y: WATER_Y + 14, fromX: 520, fromY: 232, fly: 0 };
  S.phase = 'casting'; S.castAnim = 0; sfx.cast();
}
function landBobber() {
  S.phase = 'waiting'; S.waitT = 0; sfx.plip();
  ripple(S.bobber.x, S.bobber.y, 26);
  const lure = BAITS[S.bait].lure * spotBonus(S.spot, S.hour);
  S.biteAt = 2.2 + rnd() * 4.5 / lure;
  S.nibbleAt = S.biteAt * (0.35 + rnd() * 0.3);
  S.shadow = { sp: pickSpecies(), x: S.bobber.x + 260, y: WATER_Y + 70 + rnd() * 130, dir: -1 };
  say('Watch the bobber… small dips are nibbles. Strike on the splash!');
}
function strike() {
  if (S.phase === 'waiting' && S.biting > 0) {
    const sp = S.shadow.sp;
    const kg = sp.kg[0] + rnd() * (sp.kg[1] - sp.kg[0]);
    S.fight = { sp, kg, dist: 1, tension: 0.35, stamina: 0.55 + sp.fight * 0.6, surge: 0, surgeT: 1.2, dir: 1, x: S.bobber.x, leap: 0 };
    S.phase = 'fight'; S.biting = 0; sfx.bite();
    splash(S.bobber.x, WATER_Y + 10, 26);
    say(`${sp.name} on the line! Hold to reel — keep tension in the green.`);
  } else if (S.phase === 'waiting') {
    S.phase = 'aim'; S.bobber = null; say('Too soon — you scared it off. Cast again.');
  }
}
function landFish() {
  const f = S.fight;
  const value = Math.round(f.sp.value * (0.6 + f.kg / f.sp.kg[1]));
  const entry = { sp: f.sp, kg: f.kg, value, hour: S.hour, spot: SPOTS[S.spot].name };
  S.catches.push(entry); S.totalKg += f.kg;
  S.caught = entry; S.phase = 'caught'; S.fight = null; S.bobber = null;
  sfx.caught(); splash(430, WATER_Y + 8, 34);
  if (!S.quest.done && S.catches.length >= 3 && S.hour < 12) { S.quest.done = true; S.coins += 30; say('Quest done: 3 fish before noon! +30 coins.'); }
}
function ripple(x, y, r) { S.ripples.push({ x, y, r, a: 0.7 }); }
function splash(x, y, n) {
  for (let i = 0; i < n; i++) S.particles.push({ x, y, vx: (rnd() - 0.5) * 260, vy: -60 - rnd() * 230, life: 0.7 + rnd() * 0.5 });
}

let holding = false;
function update(dt) {
  S.t += dt; S.msgT = Math.max(0, S.msgT - dt);
  if (!SHOT && S.phase !== 'title' && !S.dayOver) {
    S.hour += dt * (12 / 300); // a full day in five minutes
    if (S.hour >= 18) { S.hour = 18; S.dayOver = true; S.phase = 'ledger-day'; S.overlay = 'ledger'; }
  }
  for (const p of S.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; p.life -= dt; }
  S.particles = S.particles.filter(p => p.life > 0);
  for (const r of S.ripples) { r.r += 42 * dt; r.a -= dt * 0.55; }
  S.ripples = S.ripples.filter(r => r.a > 0);

  if (S.phase === 'aim' && S.charging) S.power = Math.min(1, S.power + dt * 0.85);
  if (S.phase === 'casting' && S.bobber) {
    S.bobber.fly += dt * 1.7;
    if (S.bobber.fly >= 1) landBobber();
  }
  if (S.phase === 'waiting') {
    S.waitT += dt;
    if (S.shadow) { // the fish circles in — its shadow tells you something is coming
      const target = S.bobber.x + Math.sin(S.t * 1.6) * 46;
      S.shadow.x += (target - S.shadow.x) * dt * 0.55;
      S.shadow.y += ((WATER_Y + 44 + S.shadow.sp.depth * 120) - S.shadow.y) * dt * 0.8;
    }
    if (S.nibbleAt > 0 && S.waitT >= S.nibbleAt) {
      S.nibbleAt = -1; sfx.nibble(); ripple(S.bobber.x, S.bobber.y, 12);
      say('…a nibble. Not yet. Wait for the splash.');
    }
    if (S.biting === 0 && S.waitT >= S.biteAt) {
      S.biting = S.owned.has('lantern') ? 1.15 : 0.82; sfx.bite();
      splash(S.bobber.x, S.bobber.y, 20); ripple(S.bobber.x, S.bobber.y, 40);
      say('BITE! Strike now — SPACE or click!');
    } else if (S.biting > 0) {
      S.biting -= dt;
      if (S.biting <= 0) { S.phase = 'aim'; S.bobber = null; say('It stole the bait and vanished. Cast again.'); }
    }
  }
  if (S.phase === 'fight' && S.fight) {
    const f = S.fight;
    f.surgeT -= dt;
    if (f.surgeT <= 0) { f.surge = 0.7 + rnd() * 0.9; f.surgeT = 1 + rnd() * 1.6; f.dir = rnd() < 0.5 ? -1 : 1; f.leap = rnd() < 0.45 ? 1 : 0; }
    f.surge = Math.max(0, f.surge - dt * 0.8); f.leap = Math.max(0, f.leap - dt * 1.4);
    const rodBoost = S.owned.has('rod2') ? 1.25 : 1;
    if (holding) { f.tension += dt * (0.5 + f.surge * 0.55) / rodBoost; if (Math.random() < 0.4) sfx.reel(); }
    else f.tension -= dt * 0.62;
    f.tension = Math.max(0, Math.min(1.15, f.tension));
    const redAt = S.owned.has('line2') ? 0.94 : 0.86;
    if (f.tension >= 1.08) { S.phase = 'aim'; S.fight = null; S.bobber = null; sfx.snap(); say('The line snapped! Ease off when it surges.'); return; }
    if (holding && f.tension > 0.22 && f.tension < redAt) {
      f.dist -= dt * 0.16 * rodBoost * (f.tension > 0.45 ? 1.25 : 0.7);
      f.stamina -= dt * 0.09;
    } else if (!holding && f.surge > 0.3) f.dist += dt * 0.035; // it takes line back
    f.x = 400 + f.dist * (S.bobber ? S.bobber.x - 400 : 420);
    if (f.dist <= 0.02 || f.stamina <= 0 && f.dist < 0.3) landFish();
    if (rnd() < dt * 6) ripple(f.x, WATER_Y + 16, 16);
  }
}

function drawHUD() {
  ctx.fillStyle = 'rgba(8,28,42,0.82)'; ctx.fillRect(0, 0, W, 58);
  text(ctx, 'DAWN LEDGER', 20, 37, 24, '#ffd76a', true);
  const hh = Math.floor(S.hour), mm = Math.floor((S.hour - hh) * 60);
  text(ctx, `🕐 ${hh}:${String(mm).padStart(2, '0')}  ${tideLabel(S.hour)}`, 232, 37, 17, '#cfeaff');
  text(ctx, `🐟 Caught: ${S.catches.length}  (${S.totalKg.toFixed(1)} kg)`, 700, 37, 18, '#fff', true);
  text(ctx, `🪙 ${S.coins}`, 972, 37, 20, '#ffd76a', true);
  text(ctx, '[L] Ledger  [B] Shop', 1052, 37, 16, '#cfeaff');
  // spot tabs + bait
  SPOTS.forEach((sp, i) => {
    const x = 20 + i * 252, active = S.spot === i;
    ctx.fillStyle = active ? 'rgba(255,183,71,0.92)' : 'rgba(8,28,42,0.72)';
    ctx.beginPath(); ctx.roundRect(x, 68, 240, 46, 10); ctx.fill();
    text(ctx, `[${sp.key}] ${sp.name}  ×${spotBonus(i, S.hour).toFixed(1)}`, x + 14, 88, 16, active ? '#2b1c08' : '#eaf6ff', true);
    text(ctx, sp.note, x + 14, 106, 13, active ? '#5a3c14' : '#9fc4d8');
  });
  const bait = BAITS[S.bait];
  ctx.fillStyle = 'rgba(8,28,42,0.72)'; ctx.beginPath(); ctx.roundRect(788, 68, 472, 46, 10); ctx.fill();
  text(ctx, `Bait [Q]: ${bait.name} — ${bait.note}`, 804, 88, 16, '#ffe9a3', true);
  text(ctx, `Quest: ${S.quest.text}${S.quest.done ? ' ✓' : ` (${Math.min(3, S.catches.length)}/3)`}`, 804, 106, 13, '#9fc4d8');
  if (S.msgT > 0) {
    ctx.fillStyle = 'rgba(8,28,42,0.85)'; ctx.beginPath(); ctx.roundRect(290, 636, 700, 44, 12); ctx.fill();
    text(ctx, S.msg, 640, 665, 19, '#fff3c4', true, 'center');
  }
  // mini ledger, always counted in frame
  if (S.catches.length && !S.overlay) {
    panel(ctx, 986, 472, 274, 140, 'Catch log');
    S.catches.slice(-3).forEach((c, i) =>
      text(ctx, `${c.sp.name} ${c.kg.toFixed(1)}kg · ${c.value}c`, 1004, 534 + i * 22, 15, '#eaf6ff'));
    text(ctx, `Day's worth: ${S.catches.reduce((a, c) => a + c.value, 0)} coins`, 1004, 534 + Math.min(3, S.catches.length) * 22, 15, '#ffd76a', true);
  }
}

function drawLedger() {
  panel(ctx, 690, 128, 548, 520, '📖 The Dawn Ledger — what the day was worth');
  if (!S.catches.length) text(ctx, 'No catches yet. The water is waiting.', 716, 200, 18, '#cfeaff');
  S.catches.slice(-9).forEach((c, i) => {
    const y = 196 + i * 40;
    drawFish(ctx, c.sp, 764, y - 7, 46, 0, 1);
    text(ctx, `${c.sp.name}`, 796, y, 17, '#fff', true);
    text(ctx, `${c.kg.toFixed(2)} kg · ${c.spot} · ${Math.floor(c.hour)}:${String(Math.floor((c.hour % 1) * 60)).padStart(2, '0')}`, 796, y + 19, 13, '#9fc4d8');
    text(ctx, `${c.value}c`, 1208, y, 18, '#ffd76a', true, 'right');
  });
  const worth = S.catches.reduce((a, c) => a + c.value, 0);
  text(ctx, `Caught ${S.catches.length} fish · ${S.totalKg.toFixed(1)} kg · worth ${worth} coins`, 716, 586, 19, '#ffd76a', true);
  text(ctx, S.dayOver ? 'Day over — press R for a new dawn.' : 'Press S to sell all · L to close', 716, 618, 15, '#cfeaff');
}
function drawShop() {
  panel(ctx, 690, 128, 548, 520, '🛒 Tackle shop — gear changes the cast');
  text(ctx, `Coins: ${S.coins}   (sell catches in the ledger [L], then S)`, 716, 196, 16, '#ffe9a3');
  GEAR.forEach((g, i) => {
    const y = 238 + i * 72, own = S.owned.has(g.id);
    ctx.fillStyle = own ? 'rgba(46,125,79,0.5)' : 'rgba(255,255,255,0.07)';
    ctx.beginPath(); ctx.roundRect(712, y - 30, 504, 60, 10); ctx.fill();
    text(ctx, `[${i + 1}] ${g.name}`, 730, y - 4, 19, '#fff', true);
    text(ctx, g.note, 730, y + 19, 14, '#9fc4d8');
    text(ctx, own ? 'OWNED' : `${g.cost}c`, 1196, y + 4, 19, own ? '#8ae8a8' : '#ffd76a', true, 'right');
  });
  text(ctx, 'Press 1–5 to buy · B to close', 716, 618, 15, '#cfeaff');
}

function draw() {
  const spot = SPOTS[S.spot];
  drawSkyAndWater(ctx, S.t, spot, S.hour);
  const bend = S.phase === 'fight' && S.fight ? 0.35 + S.fight.tension * 0.6 : S.charging ? S.power * 0.4 : 0.08;
  const tip = drawDockAndFisher(ctx, S.t, bend, S.owned.has('lantern') || SHOT === 'ledger');
  // aim guide
  if (S.phase === 'aim' && !S.overlay) {
    ctx.strokeStyle = 'rgba(255,243,196,0.75)'; ctx.setLineDash([6, 8]); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + S.aimX) / 2, 120 - S.power * 60, S.aimX, WATER_Y + 16); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#ffd76a'; ctx.beginPath(); ctx.ellipse(S.aimX, WATER_Y + 18, 34, 9, 0, 0, 7); ctx.stroke();
    if (S.charging || S.power > 0) {
      panel(ctx, 470, 560, 340, 62);
      text(ctx, 'CAST POWER', 640, 586, 15, '#cfeaff', true, 'center');
      ctx.fillStyle = '#23404f'; ctx.fillRect(492, 596, 296, 14);
      ctx.fillStyle = S.power > 0.85 ? '#ff7a5a' : '#ffd76a'; ctx.fillRect(492, 596, 296 * S.power, 14);
    } else text(ctx, 'Hold SPACE / mouse to charge the cast, release to throw', 640, 600, 20, '#fff3c4', true, 'center');
  }
  // shadow fish while waiting
  if ((S.phase === 'waiting') && S.shadow) {
    drawFish(ctx, S.shadow.sp, S.shadow.x, S.shadow.y, 92 + S.shadow.sp.fight * 40, 0, S.shadow.x > S.bobber.x ? -1 : 1, 0.4);
  }
  // bobber + line
  if (S.bobber && S.phase !== 'fight') {
    let bx = S.bobber.x, by = S.bobber.y + Math.sin(S.t * 3) * 3;
    if (S.phase === 'casting') {
      const k = S.bobber.fly;
      bx = S.bobber.fromX + (S.bobber.x - S.bobber.fromX) * k;
      by = S.bobber.fromY + (S.bobber.y - S.bobber.fromY) * k - Math.sin(k * Math.PI) * 190;
    }
    if (S.biting > 0) by += 12;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.quadraticCurveTo((tip.x + bx) / 2, Math.min(tip.y, by) + 46, bx, by); ctx.stroke();
    ctx.fillStyle = '#e8452e'; ctx.beginPath(); ctx.arc(bx, by, 9, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI); ctx.fill();
    if (S.biting > 0) {
      text(ctx, '!', bx, by - 44 + Math.sin(S.t * 18) * 5, 64, '#ffd76a', true, 'center');
      text(ctx, 'STRIKE!', bx, by - 92, 26, '#fff', true, 'center');
    }
  }
  // the fight: fish on the line, tension meter with a readable green zone
  if (S.phase === 'fight' && S.fight) {
    const f = S.fight;
    const fy = WATER_Y + 30 - f.leap * 118 + Math.sin(S.t * 7) * 6;
    const fx = f.x + Math.sin(S.t * 2.4) * 22 * f.dir;
    ctx.strokeStyle = f.tension > 0.86 ? '#ff7a5a' : 'rgba(255,255,255,0.92)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(fx - 30, fy - 8); ctx.stroke();
    drawFish(ctx, f.sp, fx, fy, Math.min(168, 104 + f.kg * 6), f.leap > 0.1 ? -0.38 * f.dir : Math.sin(S.t * 9) * 0.14, f.dir > 0 ? -1 : 1);
    if (f.surge > 0.35) text(ctx, '⚠ IT SURGES — ease off!', fx, fy - 96, 24, '#ffb35a', true, 'center');
    panel(ctx, 380, 128, 520, 104);
    text(ctx, `${f.sp.name} · ${f.kg.toFixed(1)} kg — ${f.dist > 0.6 ? 'far out' : f.dist > 0.25 ? 'coming in' : 'nearly landed!'}`, 640, 160, 20, '#fff', true, 'center');
    text(ctx, 'TENSION — hold to reel, stay in the green', 640, 186, 14, '#cfeaff', false, 'center');
    const mx = 412, mw = 456;
    ctx.fillStyle = '#5a2e2e'; ctx.fillRect(mx, 196, mw, 18);
    ctx.fillStyle = '#2e7d4f'; ctx.fillRect(mx + mw * 0.22, 196, mw * (0.86 - 0.22), 18);
    ctx.fillStyle = '#ffd76a'; ctx.fillRect(mx + mw * Math.min(1, f.tension) - 4, 190, 8, 30);
    text(ctx, `fish stamina ${Math.max(0, Math.round(f.stamina * 100))}% — tire it, then land it`, 640, 228, 15, '#ffe9a3', false, 'center');
  }
  for (const r of S.ripples) {
    ctx.strokeStyle = `rgba(210,245,255,${Math.max(0, r.a)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = '#eaf9ff';
  for (const p of S.particles) { ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, 7); ctx.fill(); }

  drawHUD();
  if (S.phase === 'caught' && S.caught) {
    const c = S.caught;
    panel(ctx, 350, 168, 580, 330, '🎣 Caught and counted!');
    drawFish(ctx, c.sp, 640, 300, 230, -0.08, 1);
    text(ctx, c.sp.name, 640, 398, 34, '#fff', true, 'center');
    text(ctx, `${c.kg.toFixed(2)} kg · worth ${c.value} coins · catch #${S.catches.length}`, 640, 432, 20, '#ffd76a', true, 'center');
    text(ctx, 'SPACE to cast again · L ledger · B shop', 640, 470, 16, '#cfeaff', false, 'center');
  }
  if (S.overlay === 'ledger') drawLedger();
  if (S.overlay === 'shop') drawShop();
  if (S.phase === 'title') {
    ctx.fillStyle = 'rgba(6,22,36,0.45)'; ctx.fillRect(0, 0, W, H);
    text(ctx, 'DAWN LEDGER', 640, 210, 84, '#ffd76a', true, 'center');
    text(ctx, 'The Glasswater Catch', 640, 262, 34, '#eaf6ff', false, 'center');
    text(ctx, 'Cast where the tide clock says the fish are. Read the nibble from the bite.', 640, 330, 21, '#fff3c4', false, 'center');
    text(ctx, 'Win the tension fight. Count every catch in the ledger, sell it, gear up.', 640, 362, 21, '#fff3c4', false, 'center');
    text(ctx, 'SPACE / click — cast & strike · hold — reel · 1/2/3 spots · Q bait · L ledger · B shop', 640, 420, 18, '#cfeaff', false, 'center');
    text(ctx, 'Press SPACE to start the day', 640, 486, 26, '#fff', true, 'center');
  }
}

// --- input ---
function press() {
  if (S.overlay) return;
  if (S.phase === 'title') { S.phase = 'aim'; say('First light. The shallows are waking — hold to cast.'); return; }
  if (S.phase === 'aim' && !S.overlay) { S.charging = true; S.power = 0; }
  else if (S.phase === 'waiting') strike();
  else if (S.phase === 'fight') holding = true;
  else if (S.phase === 'caught') { S.phase = 'aim'; S.caught = null; }
}
function release() {
  holding = false;
  if (S.phase === 'aim' && S.charging) { S.charging = false; cast(); S.power = 0; }
}
addEventListener('keydown', e => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); press(); }
  else if (k === '1' || k === '2' || k === '3') {
    if (S.overlay === 'shop') buy(Number(k) - 1);
    else if (S.phase === 'aim' && !S.overlay) { S.spot = Number(k) - 1; say(`${SPOTS[S.spot].name}: ${SPOTS[S.spot].note}`); }
  }
  else if (k === '4' || k === '5') { if (S.overlay === 'shop') buy(Number(k) - 1); }
  else if (k === 'q' && S.phase === 'aim') {
    do { S.bait = (S.bait + 1) % 3; } while (!unlockedBaits()[S.bait]);
    say(`Bait: ${BAITS[S.bait].name} — ${BAITS[S.bait].note}`);
  }
  else if (k === 'l') S.overlay = S.overlay === 'ledger' ? null : 'ledger';
  else if (k === 'b') S.overlay = S.overlay === 'shop' ? null : 'shop';
  else if (k === 's' && S.overlay === 'ledger' && S.catches.length) {
    const worth = S.catches.reduce((a, c) => a + c.value, 0);
    S.coins += worth; S.catches = []; S.totalKg = 0; sfx.coin();
    say(`Sold the day's catch for ${worth} coins.`);
  }
  else if (k === 'r' && S.dayOver) location.reload();
  else if (k === 'escape') S.overlay = null;
});
addEventListener('keyup', e => { if (e.key === ' ') release(); });
canvas.addEventListener('pointerdown', e => {
  const r = canvas.getBoundingClientRect();
  S.aimX = (e.clientX - r.left) / r.width * W;
  press();
});
canvas.addEventListener('pointermove', e => {
  const r = canvas.getBoundingClientRect();
  S.aimX = Math.max(430, Math.min(1190, (e.clientX - r.left) / r.width * W));
});
addEventListener('pointerup', release);
function buy(i) {
  const g = GEAR[i]; if (!g || S.owned.has(g.id)) return;
  if (S.coins < g.cost) { say(`Need ${g.cost} coins for ${g.name}. Sell catches first [L then S].`); return; }
  S.coins -= g.cost; S.owned.add(g.id); sfx.buy();
  say(`Bought ${g.name}. ${g.note}.`);
}

// --- deterministic screenshot scenes: the real game, posed mid-action ---
function setupShot(name) {
  S.t = 12.4;
  const log = [
    { sp: SPECIES[5], kg: 2.4, value: 21, hour: 7.2, spot: 'Lily Mirror' },
    { sp: SPECIES[4], kg: 1.8, value: 17, hour: 8.1, spot: 'Lily Mirror' },
    { sp: SPECIES[1], kg: 0.9, value: 7, hour: 6.8, spot: 'Reed Shallows' },
  ];
  if (name === 'cover') {
    S.phase = 'fight'; S.spot = 1; S.hour = 7.4; S.catches = log; S.totalKg = 5.1; S.coins = 64;
    S.bobber = { x: 980, y: WATER_Y + 14 };
    S.fight = { sp: SPECIES[11], kg: 9.6, dist: 0.52, tension: 0.62, stamina: 0.62, surge: 0, surgeT: 9, dir: 1, x: 760, leap: 0.85 };
    say('Glasswater Leviathan on the line! Hold to reel — keep tension in the green.');
    splash(760, WATER_Y + 6, 30); ripple(760, WATER_Y + 18, 60);
  } else if (name === 'bite') {
    S.phase = 'waiting'; S.spot = 0; S.hour = 6.6; S.catches = log.slice(0, 2); S.totalKg = 3.3; S.coins = 38;
    S.bobber = { x: 860, y: WATER_Y + 14 }; S.biting = 0.7;
    S.shadow = { sp: SPECIES[9], x: 900, y: WATER_Y + 96, dir: -1 };
    say('BITE! Strike now — SPACE or click!');
    splash(860, WATER_Y + 10, 24); ripple(860, WATER_Y + 16, 46);
  } else if (name === 'ledger') {
    S.phase = 'aim'; S.spot = 2; S.hour = 16.8; S.overlay = 'ledger'; S.coins = 92;
    S.catches = [...log,
      { sp: SPECIES[6], kg: 3.4, value: 24, hour: 12.4, spot: 'Sunken Bell Deep' },
      { sp: SPECIES[7], kg: 1.9, value: 31, hour: 13.1, spot: 'Sunken Bell Deep' },
      { sp: SPECIES[8], kg: 7.8, value: 58, hour: 15.6, spot: 'Sunken Bell Deep' }];
    S.totalKg = 17.2; S.quest.done = true; S.owned.add('lantern');
  } else if (name === 'shop') {
    S.phase = 'aim'; S.spot = 2; S.hour = 11.2; S.overlay = 'shop'; S.coins = 118;
    S.catches = log; S.totalKg = 5.1; S.owned.add('grub'); S.bait = 1;
  }
}
if (SHOT) setupShot(SHOT);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!SHOT) update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
