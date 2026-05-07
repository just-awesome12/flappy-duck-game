// =============================================
// CHARACTER CUSTOMIZATION
// =============================================
const preview = document.getElementById('heroPreview');
const pctx = preview.getContext('2d');

function drawHeroPreview() {
  const W = preview.width, H = preview.height;
  pctx.clearRect(0, 0, W, H);

  const body = document.getElementById('bodyColor').value;
  const armor = document.getElementById('armorColor').value;
  const eyes = document.getElementById('eyeStyle').value;
  const weapon = document.getElementById('weaponChoice').value;

  // Shadow
  pctx.save();
  pctx.fillStyle = 'rgba(0,0,0,0.3)';
  pctx.ellipse(W/2, H - 10, 24, 8, 0, 0, Math.PI*2);
  pctx.fill();
  pctx.restore();

  // Legs
  pctx.fillStyle = armor;
  pctx.fillRect(W/2 - 18, H - 40, 14, 32);
  pctx.fillRect(W/2 + 4, H - 40, 14, 32);

  // Boots
  pctx.fillStyle = '#222';
  pctx.fillRect(W/2 - 20, H - 14, 16, 10);
  pctx.fillRect(W/2 + 4, H - 14, 16, 10);

  // Body / torso
  pctx.fillStyle = body;
  pctx.fillRect(W/2 - 22, H - 80, 44, 44);

  // Armor chest plate
  pctx.fillStyle = armor;
  pctx.fillRect(W/2 - 18, H - 76, 36, 28);

  // Arms
  pctx.fillStyle = body;
  pctx.fillRect(W/2 - 34, H - 78, 14, 36);
  pctx.fillRect(W/2 + 20, H - 78, 14, 36);

  // Head
  pctx.fillStyle = body;
  roundRect(pctx, W/2 - 18, H - 110, 36, 32, 6);
  pctx.fill();

  // Helmet
  pctx.fillStyle = armor;
  pctx.fillRect(W/2 - 20, H - 118, 40, 16);
  pctx.fillRect(W/2 - 22, H - 112, 6, 20);
  pctx.fillRect(W/2 + 16, H - 112, 6, 20);

  // Eyes
  drawEyes(pctx, W/2, H - 96, eyes);

  // Weapon
  drawWeaponPreview(pctx, W/2 + 18, H - 62, weapon, armor);

  // Glow effect around hero
  pctx.save();
  const grd = pctx.createRadialGradient(W/2, H/2, 10, W/2, H/2, 70);
  grd.addColorStop(0, 'rgba(255,100,0,0)');
  grd.addColorStop(1, 'rgba(255,100,0,0.06)');
  pctx.fillStyle = grd;
  pctx.fillRect(0, 0, W, H);
  pctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawEyes(ctx, cx, cy, style) {
  if (style === 'angry') {
    ctx.fillStyle = '#ff2200';
    ctx.fillRect(cx - 12, cy, 8, 6);
    ctx.fillRect(cx + 4, cy, 8, 6);
    ctx.strokeStyle = '#ff2200';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 14, cy - 4); ctx.lineTo(cx - 4, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 14, cy - 4); ctx.lineTo(cx + 4, cy); ctx.stroke();
  } else if (style === 'cool') {
    ctx.fillStyle = '#000';
    ctx.fillRect(cx - 14, cy - 2, 28, 8);
    ctx.fillStyle = '#00ccff';
    ctx.fillRect(cx - 12, cy, 8, 5);
    ctx.fillRect(cx + 4, cy, 8, 5);
  } else if (style === 'silly') {
    ctx.fillStyle = '#ffcc00';
    ctx.beginPath(); ctx.arc(cx - 8, cy + 3, 5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 8, cy + 3, 5, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.arc(cx - 8, cy + 3, 2, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 8, cy + 3, 2, 0, Math.PI*2); ctx.fill();
  } else if (style === 'laser') {
    ctx.fillStyle = '#00ff44';
    ctx.fillRect(cx - 13, cy, 10, 6);
    ctx.fillRect(cx + 3, cy, 10, 6);
    ctx.shadowColor = '#00ff44';
    ctx.shadowBlur = 8;
    ctx.fillRect(cx - 13, cy, 10, 6);
    ctx.fillRect(cx + 3, cy, 10, 6);
    ctx.shadowBlur = 0;
  }
}

function drawWeaponPreview(ctx, x, y, type, color) {
  ctx.fillStyle = '#555';
  if (type === 'shotgun') {
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(x, y, 28, 8);
    ctx.fillStyle = '#666';
    ctx.fillRect(x - 4, y + 2, 34, 5);
  } else if (type === 'plasma') {
    ctx.fillStyle = '#0066cc';
    ctx.fillRect(x, y, 20, 12);
    ctx.fillStyle = '#00ccff';
    ctx.beginPath(); ctx.arc(x + 24, y + 6, 5, 0, Math.PI*2); ctx.fill();
    ctx.shadowColor = '#00aaff';
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;
  } else if (type === 'chainsaw') {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 24, 10);
    ctx.fillStyle = '#888';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(x + i * 4, y - 3, 3, 4);
      ctx.fillRect(x + i * 4, y + 10, 3, 4);
    }
  } else if (type === 'rocket') {
    ctx.fillStyle = '#888';
    ctx.fillRect(x, y + 3, 30, 8);
    ctx.fillStyle = '#ff4400';
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 7);
    ctx.lineTo(x + 38, y + 7);
    ctx.lineTo(x + 30, y + 4);
    ctx.fill();
    ctx.fillStyle = '#aaa';
    ctx.fillRect(x - 2, y + 1, 4, 12);
  }
}

// Live preview updates
['bodyColor','armorColor','eyeStyle','weaponChoice'].forEach(id => {
  document.getElementById(id).addEventListener('input', drawHeroPreview);
});
drawHeroPreview();
