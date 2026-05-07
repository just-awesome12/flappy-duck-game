// =============================================
// DOOMDUCK — MAIN GAME LOGIC
// =============================================

// ---- MAP DEFINITIONS -------------------------
// 0 = floor, 1-4 = walls, 9 = exit
const LEVELS = [
  // Level 1 — Tutorial corridor
  [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,0,2,2,0,0,1,1,0,0,0,1],
    [1,0,1,0,0,0,0,2,0,0,0,1,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,3,3,0,0,3,3,0,0,0,0,0,1],
    [1,0,0,0,3,0,0,0,0,3,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1],
    [1,0,2,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,2,0,0,0,0,0,4,4,4,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,4,0,4,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,4,0,0,0,0,0,9,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  ],
  // Level 2 — Maze
  [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,1,0,1,0,1,1,1,0,1,1,1,0,1,1,0,1],
    [1,0,1,0,0,0,0,0,1,0,0,0,0,0,0,1,0,1],
    [1,0,1,1,1,1,0,0,1,1,1,0,1,1,0,1,0,1],
    [1,0,0,0,0,1,0,0,0,0,1,0,0,1,0,0,0,1],
    [1,1,1,0,0,1,1,0,1,0,1,1,0,1,1,0,1,1],
    [1,0,0,0,2,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,0,2,2,2,0,1,0,1,0,1,1,1,0,1,0,2,1],
    [1,0,0,0,0,0,1,0,0,0,0,0,1,0,1,0,0,1],
    [1,1,0,1,1,1,1,0,1,1,0,0,1,0,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1],
    [1,0,1,3,3,0,1,1,0,1,3,3,0,1,1,0,0,1],
    [1,0,0,0,3,0,0,1,0,0,0,3,0,0,1,0,0,1],
    [1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,9,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  ],
  // Level 3 — Boss arena
  [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,4,4,4,4,0,0,0,0,0,0,0,0,4,4,4,4,0,1],
    [1,0,4,0,0,4,0,0,0,0,0,0,0,0,4,0,0,4,0,1],
    [1,0,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,3,3,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,3,0,0,3,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,3,0,0,3,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,3,3,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,0,1],
    [1,0,4,0,0,4,0,0,0,0,0,0,0,0,4,0,0,4,0,1],
    [1,0,4,4,4,4,0,0,0,0,0,0,0,0,4,4,4,4,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  ],
];

const ENEMY_SPAWNS = [
  // Level 1
  [{x:6,y:5},{x:10,y:8},{x:3,y:11},{x:13,y:9},{x:8,y:3}],
  // Level 2
  [{x:5,y:3},{x:9,y:7},{x:15,y:3},{x:4,y:11},{x:12,y:11},{x:7,y:14},{x:2,y:8},{x:10,y:5}],
  // Level 3 — Boss + minions
  [{x:9,y:9,boss:true},{x:3,y:5},{x:16,y:5},{x:3,y:13},{x:16,y:13},{x:9,y:3},{x:9,y:15},{x:5,y:9},{x:14,y:9}],
];

const PLAYER_STARTS = [
  {x:2.5,y:1.5,angle:0},
  {x:1.5,y:1.5,angle:0},
  {x:1.5,y:1.5,angle:0},
];

// ---- ENEMY SPRITE PAINTER --------------------
// Generates 16x16 pixel data for enemies
function makeEnemySprite(isBoss, bodyColor) {
  const data = new Uint8Array(16 * 16 * 4);
  function px(x, y, r, g, b, a) {
    const i = (y * 16 + x) * 4;
    data[i]=r; data[i+1]=g; data[i+2]=b; data[i+3]=a;
  }

  const scale = isBoss ? 1 : 0.8;
  const cr = isBoss ? 200 : 180;
  const cg = isBoss ? 20 : 40;
  const cb = isBoss ? 20 : 20;

  // Body
  for (let y = 4; y < 14; y++)
    for (let x = 3; x < 13; x++)
      px(x, y, cr, cg, cb, 255);

  // Head
  for (let y = 1; y < 5; y++)
    for (let x = 5; x < 11; x++)
      px(x, y, cr+20, cg+20, cb, 255);

  // Eyes
  px(6,2,255,255,0,255); px(7,2,255,255,0,255);
  px(9,2,255,255,0,255); px(10,2,255,255,0,255);

  // Legs
  for (let y = 13; y < 16; y++) { px(4,y,cr,cg,cb,255); px(5,y,cr,cg,cb,255); }
  for (let y = 13; y < 16; y++) { px(10,y,cr,cg,cb,255); px(11,y,cr,cg,cb,255); }

  // Arms
  for (let y = 5; y < 10; y++) { px(1,y,cr,cg,cb,255); px(2,y,cr,cg,cb,255); }
  for (let y = 5; y < 10; y++) { px(13,y,cr,cg,cb,255); px(14,y,cr,cg,cb,255); }

  if (isBoss) {
    // Crown
    px(5,0,255,200,0,255); px(7,0,255,200,0,255); px(9,0,255,200,0,255); px(11,0,255,200,0,255);
    // Bigger eyes
    px(6,2,255,0,0,255); px(7,2,255,0,0,255);
    px(9,2,255,0,0,255); px(10,2,255,0,0,255);
    px(6,3,255,100,0,255); px(9,3,255,100,0,255);
  }

  return {
    getPixel(x, y) {
      const i = (y * 16 + x) * 4;
      return [data[i], data[i+1], data[i+2], data[i+3]];
    }
  };
}

// ---- WEAPON ANIMATIONS -----------------------
const WEAPON_ANIMS = {
  shotgun:  { frames: 4, fireFrame: 1, cooldown: 45 },
  plasma:   { frames: 3, fireFrame: 1, cooldown: 25 },
  chainsaw: { frames: 4, fireFrame: 1, cooldown: 15 },
  rocket:   { frames: 4, fireFrame: 2, cooldown: 60 },
};

const WEAPON_DAMAGE = {
  shotgun: 35, plasma: 20, chainsaw: 15, rocket: 80,
};

const WEAPON_AMMO_USE = {
  shotgun: 1, plasma: 1, chainsaw: 0, rocket: 2,
};

// ---- MAIN GAME CLASS -------------------------
class DoomGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.weaponCanvas = document.getElementById('weaponCanvas');
    this.wctx = this.weaponCanvas.getContext('2d');
    this.minimap = document.getElementById('minimap');
    this.mctx = this.minimap.getContext('2d');
    this.flash = document.getElementById('flash');

    this.engine = null;
    this.running = false;
    this.raf = null;

    this.level = 0;
    this.score = 0;
    this.kills = 0;

    // Player stats
    this.hp = 100;
    this.maxHp = 100;
    this.ammo = 50;
    this.maxAmmo = 50;
    this.weapon = 'shotgun';
    this.weaponFrame = 0;
    this.weaponCooldown = 0;
    this.weaponFiring = false;

    // Input
    this.keys = {};
    this.mouseX = 0;
    this.mobileInput = {
      up:false, down:false, left:false, right:false,
      fire:false, lookLeft:false, lookRight:false
    };

    this.lastTime = 0;
    this.enemyMoveTimer = 0;

    // Difficulty multipliers
    this.diffMult = 1;
    this.heroConfig = null;

    this._bindInput();
  }

  // ---- START ----------------------------------
  start(heroConfig) {
    this.heroConfig = heroConfig;
    this.weapon = heroConfig.weapon;
    this.diffMult = { easy:0.5, normal:1, hard:1.5, nightmare:2 }[heroConfig.difficulty] || 1;

    document.getElementById('hudName').textContent = heroConfig.name;
    document.getElementById('hudWeapon').textContent = '⚡ ' + heroConfig.weapon.toUpperCase();

    this.level = 0;
    this.score = 0;
    this.kills = 0;
    this.hp = 100;
    this.ammo = 50;
    this._loadLevel(this.level);
    this.running = true;
    this.lastTime = performance.now();
    this._loop();
  }

  _loadLevel(idx) {
    const map = LEVELS[idx].map(r => [...r]);
    const start = PLAYER_STARTS[idx];

    if (this.engine) {
      this.engine.map = map;
      this.engine.mapW = map[0].length;
      this.engine.mapH = map.length;
      this.engine.px = start.x;
      this.engine.py = start.y;
      this.engine.angle = start.angle;
    } else {
      this._resizeCanvas();
      this.engine = new RaycastEngine(this.canvas, map, null);
      this.engine.px = start.x;
      this.engine.py = start.y;
      this.engine.angle = start.angle;
    }

    // Spawn enemies
    this.engine.sprites = ENEMY_SPAWNS[idx].map(sp => ({
      x: sp.x + 0.5, y: sp.y + 0.5,
      alive: true,
      hp: sp.boss ? Math.floor(200 * this.diffMult) : Math.floor(60 * this.diffMult),
      maxHp: sp.boss ? Math.floor(200 * this.diffMult) : Math.floor(60 * this.diffMult),
      isBoss: !!sp.boss,
      scale: sp.boss ? 1.6 : 1,
      getPixel: makeEnemySprite(!!sp.boss).getPixel,
      moveTimer: Math.random() * 60,
      attackTimer: Math.floor(60 + Math.random() * 120),
    }));

    this.minimap.width = map[0].length * 6;
    this.minimap.height = map.length * 6;
  }

  // ---- MAIN LOOP ------------------------------
  _loop() {
    if (!this.running) return;
    this.raf = requestAnimationFrame(t => {
      const dt = Math.min((t - this.lastTime) / 16.67, 3); // normalized to ~60fps
      this.lastTime = t;
      this._update(dt);
      this._render();
      this._loop();
    });
  }

  _update(dt) {
    const e = this.engine;
    const spd = e.moveSpeed * dt;
    const rotSpd = e.rotSpeed * dt;

    // ---- Movement ----
    if (this.keys['KeyW'] || this.keys['ArrowUp'] || this.mobileInput.up)
      this._movePlayer(spd);
    if (this.keys['KeyS'] || this.keys['ArrowDown'] || this.mobileInput.down)
      this._movePlayer(-spd);
    if (this.keys['KeyA'] || this.mobileInput.left)
      e.rotate(-rotSpd);
    if (this.keys['KeyD'] || this.mobileInput.right)
      e.rotate(rotSpd);
    if (this.keys['ArrowLeft'] || this.mobileInput.lookLeft)
      e.rotate(-rotSpd * 1.2);
    if (this.keys['ArrowRight'] || this.mobileInput.lookRight)
      e.rotate(rotSpd * 1.2);

    // ---- Shooting ----
    if (this.weaponCooldown > 0) this.weaponCooldown -= dt;
    if ((this.keys['Space'] || this.keys['MouseLeft'] || this.mobileInput.fire) && this.weaponCooldown <= 0) {
      this._fire();
    }

    // ---- Weapon animation ----
    this.weaponFrame = Math.max(0, this.weaponFrame - 0.2 * dt);

    // ---- Enemy AI ----
    this.enemyMoveTimer += dt;
    if (this.enemyMoveTimer > 1) {
      this.enemyMoveTimer = 0;
      this._updateEnemies();
    }
    this._tickEnemyAttacks(dt);

    // ---- HP regen (chainsaw heals a tiny bit) ----
    if (this.weapon === 'chainsaw' && this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + 0.05 * dt);
    }

    // ---- Check exit ----
    if (e.onExit()) {
      const remaining = e.sprites.filter(s => s.alive !== false);
      if (remaining.length === 0) {
        this._nextLevel();
      } else {
        // show hint briefly
        this._hint(`Kill all ${remaining.length} enemies first!`);
      }
    }

    // ---- HUD ----
    this._updateHUD();
  }

  _movePlayer(spd) {
    const e = this.engine;
    const nx = e.px + Math.cos(e.angle) * spd;
    const ny = e.py + Math.sin(e.angle) * spd;
    const mx = Math.floor(nx), my = Math.floor(ny);
    if (mx >= 0 && my >= 0 && mx < e.mapW && my < e.mapH) {
      if (e.map[Math.floor(e.py)][mx] === 0) e.px = nx;
      if (e.map[my][Math.floor(e.px)] === 0) e.py = ny;
    }
  }

  _fire() {
    const anim = WEAPON_ANIMS[this.weapon];
    const ammoUse = WEAPON_AMMO_USE[this.weapon];

    if (ammoUse > 0 && this.ammo < ammoUse) {
      this._hint('OUT OF AMMO!');
      return;
    }

    this.ammo -= ammoUse;
    this.weaponFrame = anim.fireFrame;
    this.weaponCooldown = anim.cooldown / 60;
    this.weaponFiring = true;

    const hit = this.engine.shoot();
    if (hit) {
      const dmg = Math.floor(WEAPON_DAMAGE[this.weapon] * (0.8 + Math.random() * 0.4));
      hit.hp -= dmg;
      this.score += dmg;
      if (hit.hp <= 0) {
        hit.alive = false;
        this.kills++;
        this.score += hit.isBoss ? 500 : 100;
        if (hit.isBoss) this._flashScreen('rgba(255,150,0,0.4)');
        // drop ammo
        this.ammo = Math.min(this.maxAmmo, this.ammo + (hit.isBoss ? 20 : 8));
      } else {
        this._flashScreen('rgba(255,0,0,0.15)');
      }
    }
  }

  _updateEnemies() {
    const e = this.engine;
    for (const sp of e.sprites) {
      if (!sp.alive) continue;
      sp.moveTimer--;
      if (sp.moveTimer > 0) continue;
      sp.moveTimer = sp.isBoss ? 20 : 40 + Math.floor(Math.random() * 40);

      // Move toward player
      const dx = e.px - sp.x, dy = e.py - sp.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 1.2) continue; // close enough
      const speed = (sp.isBoss ? 0.25 : 0.15) / this.diffMult * 0.6 + 0.1;
      const nx = sp.x + (dx / dist) * speed;
      const ny = sp.y + (dy / dist) * speed;
      const mx = Math.floor(nx), my = Math.floor(ny);
      if (mx >= 0 && my >= 0 && mx < e.mapW && my < e.mapH && e.map[my][mx] === 0) {
        sp.x = nx; sp.y = ny;
      }
    }
  }

  _tickEnemyAttacks(dt) {
    const e = this.engine;
    for (const sp of e.sprites) {
      if (!sp.alive) continue;
      sp.attackTimer -= dt;
      if (sp.attackTimer > 0) continue;
      sp.attackTimer = Math.floor((sp.isBoss ? 40 : 80) / this.diffMult + Math.random() * 60);

      const dx = e.px - sp.x, dy = e.py - sp.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist > 8) continue;

      const dmg = Math.floor((sp.isBoss ? 25 : 10) * this.diffMult * (0.7 + Math.random() * 0.6));
      this.hp -= dmg;
      this._flashScreen('rgba(200,0,0,0.3)');

      if (this.hp <= 0) {
        this.hp = 0;
        this._gameOver(false);
      }
    }
  }

  _nextLevel() {
    this.level++;
    if (this.level >= LEVELS.length) {
      this._gameOver(true);
      return;
    }
    this._loadLevel(this.level);
    this.hp = Math.min(this.maxHp, this.hp + 30);
    this.ammo = Math.min(this.maxAmmo, this.ammo + 25);
    this._flashScreen('rgba(0,200,100,0.4)');
    this._hint(`LEVEL ${this.level + 1} — Fight!`);
  }

  _gameOver(won) {
    this.running = false;
    cancelAnimationFrame(this.raf);

    const endScreen = document.getElementById('endScreen');
    const title = document.getElementById('endTitle');
    const msg = document.getElementById('endMessage');
    const stats = document.getElementById('endStats');

    title.textContent = won ? 'VICTORY!' : 'GAME OVER';
    title.className = won ? 'win' : 'lose';
    msg.textContent = won
      ? `${this.heroConfig.name} has defeated the darkness!`
      : `${this.heroConfig.name} has fallen in battle...`;

    stats.innerHTML = `
      <span><b>Score</b><b>${this.score}</b></span>
      <span><b>Kills</b><b>${this.kills}</b></span>
      <span><b>Level reached</b><b>${this.level + 1} / ${LEVELS.length}</b></span>
      <span><b>Weapon</b><b>${this.weapon.toUpperCase()}</b></span>
    `;

    document.getElementById('gameScreen').classList.add('hidden');
    endScreen.classList.remove('hidden');
  }

  _flashScreen(color) {
    this.flash.style.background = color;
    this.flash.style.opacity = '1';
    setTimeout(() => { this.flash.style.opacity = '0'; }, 80);
  }

  _hint(text) {
    let el = document.getElementById('hintMsg');
    if (!el) {
      el = document.createElement('div');
      el.id = 'hintMsg';
      el.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,0.7);color:#ff0;padding:8px 20px;border-radius:4px;font-size:1rem;letter-spacing:2px;pointer-events:none;z-index:20;transition:opacity 0.5s';
      document.getElementById('gameArea').appendChild(el);
    }
    el.textContent = text;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = '0'; }, 1800);
  }

  // ---- RENDER ---------------------------------
  _render() {
    this._resizeCanvasIfNeeded();
    this.engine.render();
    this._drawWeapon();
    this._drawMinimap();
  }

  _drawWeapon() {
    const wc = this.weaponCanvas;
    const wctx = this.wctx;
    const W = wc.width, H = wc.height;
    wctx.clearRect(0, 0, W, H);

    const frame = Math.floor(this.weaponFrame);
    const bob = Math.sin(Date.now() / 200) * 3;

    // Bobbing offset while moving
    const isMoving = this.keys['KeyW'] || this.keys['KeyS'] || this.mobileInput.up || this.mobileInput.down;
    const bobY = isMoving ? bob : 0;
    const bobX = isMoving ? Math.cos(Date.now() / 300) * 2 : 0;

    const cx = W / 2 + bobX;
    const cy = H - 10 + bobY + (frame > 0 ? -frame * 8 : 0);

    const armorColor = this.heroConfig ? this.heroConfig.armorColor : '#cc3300';
    const bodyColor = this.heroConfig ? this.heroConfig.bodyColor : '#f5c518';

    wctx.save();
    wctx.translate(cx, cy);

    switch(this.weapon) {
      case 'shotgun':   this._drawShotgun(wctx, armorColor, frame); break;
      case 'plasma':    this._drawPlasma(wctx, armorColor, frame); break;
      case 'chainsaw':  this._drawChainsaw(wctx, armorColor, frame); break;
      case 'rocket':    this._drawRocket(wctx, armorColor, frame); break;
    }

    // Draw hand
    wctx.fillStyle = bodyColor;
    wctx.fillRect(-8, -30, 22, 30);
    wctx.fillStyle = armorColor;
    wctx.fillRect(-10, -38, 26, 14);

    wctx.restore();

    // Muzzle flash
    if (this.weaponFrame > 0.5) {
      wctx.save();
      wctx.globalAlpha = this.weaponFrame / WEAPON_ANIMS[this.weapon].fireFrame * 0.8;
      wctx.fillStyle = '#ffaa00';
      const fx = cx + 40, fy = cy - 50;
      wctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const r = i % 2 === 0 ? 18 : 8;
        i === 0 ? wctx.moveTo(fx + Math.cos(a)*r, fy + Math.sin(a)*r)
                : wctx.lineTo(fx + Math.cos(a)*r, fy + Math.sin(a)*r);
      }
      wctx.closePath();
      wctx.fill();
      wctx.restore();
    }
  }

  _drawShotgun(ctx, color, frame) {
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(-5, -60, 60, 12);
    ctx.fillStyle = '#666';
    ctx.fillRect(-8, -56, 68, 8);
    ctx.fillStyle = '#333';
    ctx.fillRect(55, -62, 6, 18);
    if (frame > 0) {
      ctx.fillStyle = '#999';
      ctx.fillRect(10, -48, 30, 6);
    }
  }

  _drawPlasma(ctx, color, frame) {
    ctx.fillStyle = '#0044aa';
    ctx.fillRect(-4, -55, 45, 18);
    ctx.fillStyle = '#0088ff';
    ctx.fillRect(-4, -58, 18, 8);
    const glowR = 8 + (frame > 0 ? 6 : 0);
    const grd = ctx.createRadialGradient(50, -50, 0, 50, -50, glowR);
    grd.addColorStop(0, '#00ffff');
    grd.addColorStop(1, 'rgba(0,200,255,0)');
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(50, -50, glowR, 0, Math.PI*2); ctx.fill();
  }

  _drawChainsaw(ctx, color, frame) {
    ctx.fillStyle = color;
    ctx.fillRect(-6, -55, 50, 16);
    ctx.fillStyle = '#888';
    const teeth = 10;
    for (let i = 0; i < teeth; i++) {
      const offset = (frame > 0 ? i : 0) % 4;
      ctx.fillRect(-6 + i * 5, -62 + (i % 2 === 0 ? 0 : -3), 4, 8);
    }
    ctx.fillStyle = '#555';
    ctx.fillRect(44, -52, 8, 10);
  }

  _drawRocket(ctx, color, frame) {
    ctx.fillStyle = '#888';
    ctx.fillRect(-8, -52, 55, 20);
    ctx.fillStyle = '#333';
    ctx.fillRect(-12, -48, 10, 12);
    ctx.fillStyle = '#ff4400';
    ctx.beginPath();
    ctx.moveTo(48, -32); ctx.lineTo(62, -42); ctx.lineTo(48, -42);
    ctx.closePath(); ctx.fill();
    if (frame > 0) {
      ctx.fillStyle = '#ffaa00';
      ctx.fillRect(-20, -46, 10, 8);
    }
  }

  _drawMinimap() {
    const e = this.engine;
    const mc = this.minimap;
    const mctx = this.mctx;
    const cs = 6;
    mctx.clearRect(0, 0, mc.width, mc.height);

    for (let y = 0; y < e.mapH; y++) {
      for (let x = 0; x < e.mapW; x++) {
        const cell = e.map[y][x];
        if (cell === 0) mctx.fillStyle = '#222';
        else if (cell === 9) mctx.fillStyle = '#00cc44';
        else mctx.fillStyle = ['#888','#a06030','#5050a0','#a03030','#806040'][cell] || '#888';
        mctx.fillRect(x * cs, y * cs, cs, cs);
      }
    }

    // Player dot
    mctx.fillStyle = '#ffcc00';
    mctx.beginPath();
    mctx.arc(e.px * cs, e.py * cs, cs * 0.6, 0, Math.PI*2);
    mctx.fill();

    // Player direction
    mctx.strokeStyle = '#ffcc00';
    mctx.lineWidth = 1.5;
    mctx.beginPath();
    mctx.moveTo(e.px * cs, e.py * cs);
    mctx.lineTo(e.px * cs + Math.cos(e.angle) * cs * 2, e.py * cs + Math.sin(e.angle) * cs * 2);
    mctx.stroke();

    // Enemy dots
    for (const sp of e.sprites) {
      if (!sp.alive) continue;
      mctx.fillStyle = sp.isBoss ? '#ff6600' : '#ff2200';
      mctx.beginPath();
      mctx.arc(sp.x * cs, sp.y * cs, cs * 0.5, 0, Math.PI*2);
      mctx.fill();
    }
  }

  _updateHUD() {
    document.getElementById('hpBar').style.width = (this.hp / this.maxHp * 100) + '%';
    document.getElementById('ammoBar').style.width =
      (this.weapon === 'chainsaw' ? 100 : (this.ammo / this.maxAmmo * 100)) + '%';
    document.getElementById('hudScore').textContent = 'SCORE: ' + this.score;
    document.getElementById('hudKills').textContent = 'KILLS: ' + this.kills;
  }

  // ---- CANVAS RESIZE --------------------------
  _resizeCanvas() {
    const area = document.getElementById('gameArea');
    const W = area.clientWidth || window.innerWidth;
    const H = area.clientHeight || window.innerHeight - 100;
    const isMobile = window.matchMedia('(pointer: coarse), (max-width: 700px)').matches;
    const mobileBarH = isMobile ? 120 : 0;
    const availH = H - mobileBarH;
    const scale = window.devicePixelRatio || 1;
    this.canvas.width = Math.floor(W);
    this.canvas.height = Math.floor(availH);
    this.weaponCanvas.width = Math.min(400, W);
    this.weaponCanvas.height = Math.min(200, availH / 2);
    if (this.engine) this.engine.resize(this.canvas.width, this.canvas.height);
  }

  _resizeCanvasIfNeeded() {
    const area = document.getElementById('gameArea');
    const W = area.clientWidth || window.innerWidth;
    const H = area.clientHeight || (window.innerHeight - 100);
    if (this.canvas.width !== Math.floor(W) || this.canvas.height !== Math.floor(H)) {
      this._resizeCanvas();
    }
  }

  // ---- INPUT ----------------------------------
  _bindInput() {
    // Keyboard
    document.addEventListener('keydown', e => {
      this.keys[e.code] = true;
      if (e.code === 'Space') e.preventDefault();
    });
    document.addEventListener('keyup', e => { this.keys[e.code] = false; });

    // Mouse click to shoot
    document.addEventListener('mousedown', e => {
      if (e.button === 0) this.keys['MouseLeft'] = true;
    });
    document.addEventListener('mouseup', e => {
      if (e.button === 0) this.keys['MouseLeft'] = false;
    });

    // Mouse look (pointer lock on desktop)
    const gameArea = document.getElementById('gameArea');
    gameArea.addEventListener('click', () => {
      if (this.running && document.pointerLockElement !== gameArea) {
        gameArea.requestPointerLock();
      }
    });
    document.addEventListener('mousemove', e => {
      if (document.pointerLockElement === gameArea && this.engine) {
        this.engine.rotate(e.movementX * 0.002);
      }
    });

    // Touch look (swipe on game area)
    let touchStartX = 0;
    gameArea.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, {passive:true});
    gameArea.addEventListener('touchmove', e => {
      if (!this.engine) return;
      const dx = e.touches[0].clientX - touchStartX;
      touchStartX = e.touches[0].clientX;
      this.engine.rotate(dx * 0.006);
    }, {passive:true});

    // Mobile buttons
    const binds = [
      ['btnUp','up'],['btnLeft','left'],['btnRight','right'],['btnDown2','down'],
      ['btnFire','fire'],['btnLookLeft','lookLeft'],['btnLookRight','lookRight'],
    ];
    binds.forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('touchstart', e => { e.preventDefault(); this.mobileInput[key]=true; }, {passive:false});
      el.addEventListener('touchend',   e => { e.preventDefault(); this.mobileInput[key]=false; }, {passive:false});
      el.addEventListener('mousedown',  () => { this.mobileInput[key]=true; });
      el.addEventListener('mouseup',    () => { this.mobileInput[key]=false; });
    });

    // Back to menu
    document.getElementById('btnBack').addEventListener('click', () => {
      this._gameOver(false);
    });

    window.addEventListener('resize', () => this._resizeCanvas());
  }
}

// =============================================
// INIT — wire up screens
// =============================================
let game = new DoomGame();

document.getElementById('startBtn').addEventListener('click', () => {
  const heroConfig = {
    name:        document.getElementById('heroName').value.trim() || 'DuckSlayer',
    bodyColor:   document.getElementById('bodyColor').value,
    armorColor:  document.getElementById('armorColor').value,
    eyeStyle:    document.getElementById('eyeStyle').value,
    weapon:      document.getElementById('weaponChoice').value,
    difficulty:  document.getElementById('difficulty').value,
  };

  document.getElementById('customizeScreen').classList.add('hidden');
  document.getElementById('gameScreen').classList.remove('hidden');

  game = new DoomGame();
  game.start(heroConfig);
});

document.getElementById('retryBtn').addEventListener('click', () => {
  document.getElementById('endScreen').classList.add('hidden');
  document.getElementById('gameScreen').classList.remove('hidden');
  game.start(game.heroConfig);
});

document.getElementById('menuBtn').addEventListener('click', () => {
  document.getElementById('endScreen').classList.add('hidden');
  document.getElementById('customizeScreen').classList.remove('hidden');
  drawHeroPreview();
});
