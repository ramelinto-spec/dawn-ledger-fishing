// Dawn Ledger rendering: dawn sky over glasswater, three spots that look like
// themselves, and a fish painter that gives every species its own silhouette.
export const W = 1280, H = 720, WATER_Y = 438;

export function drawSkyAndWater(ctx, t, spot, hour) {
  const dawn = Math.max(0, 1 - Math.abs(hour - 6.5) / 6);
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, dawn > 0.5 ? '#2b4a7a' : '#3a7ca8');
  sky.addColorStop(0.55, dawn > 0.5 ? '#e88a5a' : '#a8d4e8');
  sky.addColorStop(1, '#ffd9a0');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, WATER_Y);
  // sun + glow
  const sunX = 180 + (hour - 6) * 72, sunY = 392 - Math.sin((hour - 6) / 12 * Math.PI) * 250;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,236,170,0.95)'); glow.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 7); ctx.fill();
  // far hills, two layers
  hillLayer(ctx, 348, 46, '#4a6b8a', 0.55, 1.7);
  hillLayer(ctx, 392, 34, '#33566e', 0.85, 4.2);
  // birds
  ctx.strokeStyle = 'rgba(30,50,70,0.7)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const bx = ((t * 14 + i * 260) % 1400) - 60, by = 90 + i * 26 + Math.sin(t + i) * 6;
    ctx.beginPath(); ctx.moveTo(bx - 9, by); ctx.quadraticCurveTo(bx - 3, by - 6, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 6, bx + 9, by); ctx.stroke();
  }
  // water
  const water = ctx.createLinearGradient(0, WATER_Y, 0, H);
  water.addColorStop(0, spot.tint); water.addColorStop(0.25, '#1a5a74'); water.addColorStop(1, '#0a2e44');
  ctx.fillStyle = water; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  ctx.fillStyle = 'rgba(255,220,150,0.5)';
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + i * 6, spread = 26 + i * 3.4;
    const x = sunX + Math.sin(i * 12.9898) * spread + Math.sin(t * 2 + i) * 7;
    ctx.fillRect(x, y, 14 + (i % 4) * 7, 2.4);
  }
  // gentle wave lines
  ctx.strokeStyle = 'rgba(200,240,255,0.22)'; ctx.lineWidth = 1.6;
  for (let r = 0; r < 7; r++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const y = WATER_Y + 22 + r * 38 + Math.sin(x / 90 + t * 1.4 + r * 2) * 3;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  drawSpotDressing(ctx, t, spot);
}

function hillLayer(ctx, baseY, amp, color, alpha, seed) {
  ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, baseY - Math.abs(Math.sin(x / 230 + seed)) * amp - Math.sin(x / 61 + seed) * 8);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
}

function drawSpotDressing(ctx, t, spot) {
  if (spot.name.startsWith('Reed')) {
    for (let i = 0; i < 34; i++) {
      const x = 330 + i * 28 + Math.sin(i * 7.3) * 9, h = 66 + (i % 5) * 17;
      reed(ctx, x, WATER_Y + 26, h, Math.sin(t * 1.2 + i) * 5);
    }
  } else if (spot.name.startsWith('Sunken')) {
    // the drowned bell tower, tilted, breaking the surface
    ctx.save(); ctx.translate(880, WATER_Y + 6); ctx.rotate(0.06);
    ctx.fillStyle = '#24384a';
    ctx.fillRect(-42, -150, 84, 156);
    ctx.beginPath(); ctx.moveTo(-56, -150); ctx.lineTo(0, -212); ctx.lineTo(56, -150); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(0, -118, 17, 0, 7); ctx.fill();
    ctx.fillStyle = '#24384a'; ctx.beginPath(); ctx.arc(0, -118, 11, 0, 7); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(190,235,255,0.4)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(880, WATER_Y + 12 + i * 13, 74 + i * 30 + Math.sin(t * 2 + i) * 5, 8 + i * 3, 0, 0, 7); ctx.stroke(); }
  } else {
    for (let i = 0; i < 22; i++) {
      const x = 380 + (i * 173) % 840, y = WATER_Y + 34 + (i * 67) % 210, r = 17 + (i % 4) * 6;
      ctx.fillStyle = i % 3 ? '#2e7d4f' : '#3a9e63';
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.42, 0, 0.35, 6.6); ctx.fill();
      if (i % 5 === 0) { ctx.fillStyle = '#f4a8c8'; ctx.beginPath(); ctx.arc(x, y - 5, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(x, y - 5, 3, 0, 7); ctx.fill(); }
    }
  }
}

function reed(ctx, x, y, h, sway) {
  ctx.strokeStyle = '#2e6b45'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sway * 0.4, y - h * 0.6, x + sway, y - h); ctx.stroke();
  ctx.fillStyle = '#7a4a28'; ctx.fillRect(x + sway - 3, y - h - 16, 6, 20);
}

export function drawDockAndFisher(ctx, t, rodBend, lantern) {
  // dock planks
  ctx.fillStyle = '#5a4030';
  for (let i = 0; i < 6; i++) ctx.fillRect(0, 452 + i * 17, 308 - i * 6, 13);
  ctx.fillStyle = '#3e2c20'; ctx.fillRect(52, 452, 16, 150); ctx.fillRect(238, 452, 16, 150);
  ctx.fillStyle = 'rgba(255,220,170,0.16)'; ctx.fillRect(0, 452, 308, 4);
  if (lantern) {
    const g = ctx.createRadialGradient(96, 420, 4, 96, 420, 120);
    g.addColorStop(0, 'rgba(255,214,110,0.85)'); g.addColorStop(1, 'rgba(255,214,110,0)');
    ctx.fillStyle = g; ctx.fillRect(-30, 296, 260, 260);
    ctx.fillStyle = '#ffd76a'; ctx.fillRect(88, 404, 16, 24);
    ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 2; ctx.strokeRect(88, 404, 16, 24);
  }
  // fisher: hat, coat, seated on a crate, rod bending with the fight
  const x = 232, y = 452;
  ctx.fillStyle = '#7a5a38'; ctx.fillRect(x - 30, y - 26, 52, 26); // crate
  ctx.fillStyle = '#274b63'; // coat
  ctx.beginPath(); ctx.moveTo(x - 22, y - 22); ctx.quadraticCurveTo(x - 26, y - 86, x - 2, y - 96);
  ctx.quadraticCurveTo(x + 24, y - 88, x + 20, y - 22); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b98a'; ctx.beginPath(); ctx.arc(x + 2, y - 112, 17, 0, 7); ctx.fill(); // head
  ctx.fillStyle = '#c8952e'; // dawn-yellow hat
  ctx.beginPath(); ctx.ellipse(x + 2, y - 124, 30, 8, -0.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 2, y - 126, 17, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#274b63'; ctx.lineWidth = 13; ctx.lineCap = 'round'; // arm to rod
  ctx.beginPath(); ctx.moveTo(x + 8, y - 78); ctx.lineTo(x + 52, y - 62); ctx.stroke();
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 9; // legs
  ctx.beginPath(); ctx.moveTo(x + 6, y - 24); ctx.lineTo(x + 40, y - 18); ctx.lineTo(x + 44, y + 8); ctx.stroke();
  // rod: grip at hands, tip pulled down by rodBend (0 calm .. 1 full fight)
  const grip = { x: x + 52, y: y - 62 };
  const tip = { x: grip.x + 236 - rodBend * 58, y: grip.y - 148 + rodBend * 96 + Math.sin(t * 2.2) * 2 };
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(grip.x - 26, grip.y + 14);
  ctx.quadraticCurveTo(grip.x + 130, grip.y - 108 + rodBend * 66, tip.x, tip.y); ctx.stroke();
  ctx.fillStyle = '#c8c8c8'; ctx.beginPath(); ctx.arc(grip.x + 6, grip.y + 12, 9, 0, 7); ctx.fill(); // reel
  return tip;
}

// One painter, twelve silhouettes: shape, stripe, spots, whiskers, armor, glow.
export function drawFish(ctx, sp, x, y, size, angle = 0, flip = 1, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(flip, 1); ctx.globalAlpha = alpha;
  const L = size, Hh = size * ({ slim: 0.3, deep: 0.52, round: 0.62, long: 0.34, eel: 0.2 }[sp.shape] || 0.4);
  if (sp.glow) {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, L * 0.85);
    g.addColorStop(0, 'rgba(255,215,106,0.55)'); g.addColorStop(1, 'rgba(255,215,106,0)');
    ctx.fillStyle = g; ctx.fillRect(-L, -L * 0.7, L * 2, L * 1.4);
  }
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath(); ctx.moveTo(-L * 0.42, 0); ctx.lineTo(-L * 0.72, -Hh * 0.85);
  ctx.quadraticCurveTo(-L * 0.6, 0, -L * 0.72, Hh * 0.85); ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -Hh, 0, Hh);
  grad.addColorStop(0, sp.body); grad.addColorStop(1, sp.stripe);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-L * 0.48, 0);
  ctx.quadraticCurveTo(-L * 0.1, -Hh, L * 0.34, -Hh * 0.55);
  ctx.quadraticCurveTo(L * 0.58, 0, L * 0.34, Hh * 0.55);
  ctx.quadraticCurveTo(-L * 0.1, Hh, -L * 0.48, 0);
  ctx.fill();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath(); ctx.moveTo(-L * 0.18, -Hh * 0.72); ctx.quadraticCurveTo(L * 0.05, -Hh * 1.35, L * 0.22, -Hh * 0.6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(L * 0.08, Hh * 0.3); ctx.quadraticCurveTo(L * 0.26, Hh * 0.95, L * 0.3, Hh * 0.42); ctx.closePath(); ctx.fill();
  // stripe / spots / armor
  ctx.strokeStyle = sp.stripe; ctx.lineWidth = Math.max(2, size * 0.045); ctx.globalAlpha = alpha * 0.85;
  ctx.beginPath(); ctx.moveTo(-L * 0.4, -Hh * 0.1); ctx.quadraticCurveTo(0, Hh * 0.16, L * 0.42, -Hh * 0.05); ctx.stroke();
  ctx.globalAlpha = alpha;
  if (sp.spots) { ctx.fillStyle = sp.fin; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-L * 0.3 + (i % 5) * L * 0.15, -Hh * 0.35 + Math.floor(i / 5) * Hh * 0.55, size * 0.035, 0, 7); ctx.fill(); } }
  if (sp.armor) { ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-L * 0.28 + i * L * 0.16, 0, Hh * 0.78, -1.1, 1.1); ctx.stroke(); } }
  if (sp.whiskers) { ctx.strokeStyle = sp.stripe; ctx.lineWidth = 2.4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(L * 0.48, Hh * 0.18 * s); ctx.quadraticCurveTo(L * 0.78, Hh * 0.5 * s, L * 0.95, Hh * 0.28 * s); ctx.stroke(); } }
  // eye + mouth
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(L * 0.36, -Hh * 0.22, size * 0.055, 0, 7); ctx.fill();
  ctx.fillStyle = '#14202c'; ctx.beginPath(); ctx.arc(L * 0.38, -Hh * 0.22, size * 0.03, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,32,44,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(L * 0.5, Hh * 0.08, size * 0.06, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

export function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(8,28,42,0.88)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,150,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  if (title) {
    ctx.fillStyle = '#ffd76a'; ctx.font = '700 21px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(title, x + 18, y + 32);
  }
}
export function text(ctx, s, x, y, size = 17, color = '#eaf6ff', bold = false, align = 'left') {
  ctx.fillStyle = color; ctx.font = `${bold ? '700 ' : ''}${size}px Georgia, serif`;
  ctx.textAlign = align; ctx.fillText(s, x, y);
}
