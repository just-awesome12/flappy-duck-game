// =============================================
// RAYCASTER ENGINE
// Based on classic DDA raycasting technique
// =============================================

class RaycastEngine {
  constructor(canvas, map, textures) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.map = map;       // 2D array: 0=empty, 1-4=wall types, 9=exit
    this.mapW = map[0].length;
    this.mapH = map.length;
    this.textures = textures; // { wall1, wall2, wall3, wall4, exit, floor, ceil }

    this.W = canvas.width;
    this.H = canvas.height;
    this.halfH = this.H / 2;

    // Player
    this.px = 2.5; this.py = 2.5;
    this.angle = 0;          // radians, facing right
    this.fov = Math.PI / 3;  // 60 deg
    this.moveSpeed = 0.05;
    this.rotSpeed = 0.04;

    // Precalculate
    this.numRays = this.W;
    this.zBuffer = new Float32Array(this.numRays);

    // Sprites / enemies
    this.sprites = [];

    // Image data for fast pixel drawing
    this.imgData = this.ctx.createImageData(this.W, this.H);
    this.buf = new Uint32Array(this.imgData.data.buffer);
  }

  resize(w, h) {
    this.W = w; this.H = h;
    this.halfH = h / 2;
    this.numRays = w;
    this.zBuffer = new Float32Array(w);
    this.imgData = this.ctx.createImageData(w, h);
    this.buf = new Uint32Array(this.imgData.data.buffer);
  }

  // ------------------------------------------------
  // DDA raycasting — returns array of column hit data
  // ------------------------------------------------
  castRays() {
    const hits = [];
    for (let col = 0; col < this.numRays; col++) {
      // Ray direction
      const rayAngle = this.angle - this.fov / 2 + (col / this.numRays) * this.fov;
      const rdx = Math.cos(rayAngle);
      const rdy = Math.sin(rayAngle);

      let mapX = Math.floor(this.px);
      let mapY = Math.floor(this.py);

      // Delta distances
      const ddx = Math.abs(1 / (rdx || 1e-10));
      const ddy = Math.abs(1 / (rdy || 1e-10));

      let stepX, stepY;
      let sideDistX, sideDistY;

      if (rdx < 0) { stepX = -1; sideDistX = (this.px - mapX) * ddx; }
      else          { stepX =  1; sideDistX = (mapX + 1 - this.px) * ddx; }

      if (rdy < 0) { stepY = -1; sideDistY = (this.py - mapY) * ddy; }
      else          { stepY =  1; sideDistY = (mapY + 1 - this.py) * ddy; }

      let hit = 0, side = 0;
      let dist = 0;
      let maxSteps = 64;

      while (!hit && maxSteps-- > 0) {
        if (sideDistX < sideDistY) { sideDistX += ddx; mapX += stepX; side = 0; }
        else                        { sideDistY += ddy; mapY += stepY; side = 1; }
        if (mapX < 0 || mapY < 0 || mapX >= this.mapW || mapY >= this.mapH) { hit = 1; break; }
        if (this.map[mapY][mapX] > 0) hit = this.map[mapY][mapX];
      }

      // Corrected distance (fish-eye fix)
      if (side === 0) dist = (mapX - this.px + (1 - stepX) / 2) / (rdx || 1e-10);
      else            dist = (mapY - this.py + (1 - stepY) / 2) / (rdy || 1e-10);

      dist = Math.max(0.001, dist);
      this.zBuffer[col] = dist;

      // Wall hit texture X
      let wallX;
      if (side === 0) wallX = this.py + dist * rdy;
      else            wallX = this.px + dist * rdx;
      wallX -= Math.floor(wallX);

      hits.push({ dist, hit, side, wallX, mapX, mapY });
    }
    return hits;
  }

  // ------------------------------------------------
  // Render full frame
  // ------------------------------------------------
  render() {
    const W = this.W, H = this.H;
    const buf = this.buf;

    // Sky gradient (dark purple/grey)
    const skyTop    = 0xFF1A0A00; // ABGR
    const skyBottom = 0xFF2A1500;
    for (let y = 0; y < H / 2; y++) {
      const t = y / (H / 2);
      const r = Math.floor(lerp(0, 26, t));
      const g = Math.floor(lerp(10, 21, t));
      const b = Math.floor(lerp(0, 0, t));
      const c = 0xFF000000 | (b << 16) | (g << 8) | r;
      for (let x = 0; x < W; x++) buf[y * W + x] = c;
    }

    // Floor
    const floorC = 0xFF222222;
    const floorC2 = 0xFF1A1A1A;
    for (let y = Math.floor(H / 2); y < H; y++) {
      const t = (y - H / 2) / (H / 2);
      const r = Math.floor(lerp(34, 20, t));
      const g = Math.floor(lerp(34, 20, t));
      const b = Math.floor(lerp(34, 20, t));
      const c = 0xFF000000 | (b << 16) | (g << 8) | r;
      for (let x = 0; x < W; x++) buf[y * W + x] = c;
    }

    const hits = this.castRays();

    // Draw walls
    for (let col = 0; col < this.numRays; col++) {
      const { dist, hit, side, wallX } = hits[col];
      const lineH = Math.floor(H / dist);
      const drawStart = Math.max(0, Math.floor((H - lineH) / 2));
      const drawEnd   = Math.min(H - 1, Math.floor((H + lineH) / 2));

      // Wall color based on type
      let r, g, b;
      if (hit === 9) { r=0; g=200; b=100; }       // exit
      else if (hit === 2) { r=180; g=80; b=30; }   // wall 2
      else if (hit === 3) { r=100; g=100; b=180; } // wall 3
      else if (hit === 4) { r=160; g=30; b=30; }   // wall 4
      else { r=160; g=120; b=80; }                  // wall 1

      // Shade by distance & side
      const shade = Math.max(0.15, 1 - dist / 16);
      if (side === 1) { r *= 0.7; g *= 0.7; b *= 0.7; }
      r = Math.floor(r * shade); g = Math.floor(g * shade); b = Math.floor(b * shade);

      // Brick-like texture pattern
      const brickLine = Math.abs(Math.sin(wallX * 12)) < 0.05 ||
                        (Math.abs(Math.sin(wallX * 12)) < 0.15 && ((drawStart + col) % 12 < 1));
      if (brickLine) { r = Math.floor(r * 0.5); g = Math.floor(g * 0.5); b = Math.floor(b * 0.5); }

      const pixel = 0xFF000000 | (b << 16) | (g << 8) | r;
      for (let y = drawStart; y <= drawEnd; y++) {
        buf[y * W + col] = pixel;
      }
    }

    // Draw sprites (enemies)
    this._renderSprites();

    this.ctx.putImageData(this.imgData, 0, 0);
  }

  _renderSprites() {
    const W = this.W, H = this.H;

    // Sort sprites by distance (far → near)
    const spritesSorted = this.sprites
      .filter(s => s.alive !== false)
      .map(s => ({
        ...s,
        dist: (s.x - this.px) ** 2 + (s.y - this.py) ** 2
      }))
      .sort((a, b) => b.dist - a.dist);

    for (const sp of spritesSorted) {
      const dx = sp.x - this.px;
      const dy = sp.y - this.py;

      // Transform sprite to camera space
      const invDet = 1 / (Math.cos(this.angle) * Math.sin(this.angle + Math.PI/2) - Math.sin(this.angle) * Math.cos(this.angle + Math.PI/2));
      const transformX = invDet * (Math.cos(this.angle + Math.PI/2) * dx - Math.sin(this.angle + Math.PI/2) * dy);
      const transformY = invDet * (-Math.sin(this.angle) * dx + Math.cos(this.angle) * dy);

      // Simplified: project using angle offset
      const sprAngle = Math.atan2(dy, dx) - this.angle;
      const normAngle = Math.atan2(Math.sin(sprAngle), Math.cos(sprAngle));

      if (Math.abs(normAngle) > this.fov / 1.5) continue; // behind or too far off side

      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 0.3) continue;

      const screenX = Math.floor((normAngle / (this.fov / 2) + 1) * W / 2);
      const sprH = Math.floor(Math.abs(H / dist) * (sp.scale || 1));
      const sprW = sprH;

      const startY = Math.floor((H - sprH) / 2);
      const startX = Math.floor(screenX - sprW / 2);

      const shade = Math.max(0.1, 1 - dist / 14);

      for (let col = Math.max(0, startX); col < Math.min(W, startX + sprW); col++) {
        if (this.zBuffer[col] <= dist) continue; // wall occlusion

        const u = (col - startX) / sprW;

        for (let row = Math.max(0, startY); row < Math.min(H, startY + sprH); row++) {
          const v = (row - startY) / sprH;
          const px = Math.floor(u * 16);
          const py2 = Math.floor(v * 16);
          const color = sp.getPixel ? sp.getPixel(px, py2) : null;
          if (!color || color[3] < 128) continue;

          const r = Math.floor(color[0] * shade);
          const g = Math.floor(color[1] * shade);
          const b = Math.floor(color[2] * shade);
          this.buf[row * W + col] = 0xFF000000 | (b << 16) | (g << 8) | r;
        }
      }
    }
  }

  // ------------------------------------------------
  // Movement helpers
  // ------------------------------------------------
  tryMove(nx, ny) {
    const margin = 0.2;
    const mx = Math.floor(nx), my = Math.floor(ny);
    if (mx < 0 || my < 0 || mx >= this.mapW || my >= this.mapH) return false;
    if (this.map[my][mx] !== 0) return false;
    this.px = nx; this.py = ny;
    return true;
  }

  moveForward(speed) {
    const nx = this.px + Math.cos(this.angle) * speed;
    const ny = this.py + Math.sin(this.angle) * speed;
    if (!this.tryMove(nx, this.py)) {} // try X only
    if (!this.tryMove(this.px, ny)) {} // try Y only
    this.tryMove(nx, ny) || this.tryMove(nx, this.py) || this.tryMove(this.px, ny);
  }

  strafe(speed) {
    const a = this.angle + Math.PI / 2;
    this.tryMove(this.px + Math.cos(a) * speed, this.py) ||
    this.tryMove(this.px, this.py + Math.sin(a) * speed);
    this.tryMove(this.px + Math.cos(a) * speed, this.py + Math.sin(a) * speed);
  }

  rotate(da) {
    this.angle = (this.angle + da) % (Math.PI * 2);
  }

  // ------------------------------------------------
  // Shooting — returns hit enemy index or -1
  // ------------------------------------------------
  shoot() {
    // Cast ray forward and check if it hits a sprite
    const rdx = Math.cos(this.angle);
    const rdy = Math.sin(this.angle);
    for (const sp of this.sprites) {
      if (sp.alive === false) continue;
      const dx = sp.x - this.px, dy = sp.y - this.py;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist > 12) continue;
      // Project onto forward ray
      const dot = dx * rdx + dy * rdy;
      if (dot < 0.5) continue;
      const cross = dx * rdy - dy * rdx;
      if (Math.abs(cross) / dist < 0.5) return sp;
    }
    return null;
  }

  // ------------------------------------------------
  // Check if player is on exit tile
  // ------------------------------------------------
  onExit() {
    return this.map[Math.floor(this.py)][Math.floor(this.px)] === 9;
  }
}

function lerp(a, b, t) { return a + (b - a) * t; }
