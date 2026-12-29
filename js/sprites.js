// =====================================================================
//  STRAIGHT & NARROW — 32-Bit Painted RPG Asset & Sprite Engine
//  High-res 2x internal canvases (32px tiles, 48x60 characters) with
//  smooth shading, soft cast shadows, layered foliage, & rim lighting
// =====================================================================

export const TILE = 16; // Logical map grid unit (assets baked at 2x = 32px!)
const S = 2;            // 32-bit resolution multiplier

export const CREATOR_OPTIONS = {
  builds: [
    { id: 'kid', label: 'Kid', age: 'kid' },
    { id: 'slim', label: 'Lean', age: 'adult' },
    { id: 'adult', label: 'Classic', age: 'adult' },
    { id: 'broad', label: 'Broad', age: 'adult' },
    { id: 'heavy', label: 'Heavy', age: 'adult' },
  ],
  skinTones: [
    { name: 'Porcelain', base: '#f5d2b8', shade: '#d4a382', hi: '#ffe7d4' },
    { name: 'Warm Sand', base: '#e5b892', shade: '#be8960', hi: '#f6d2b4' },
    { name: 'Olive', base: '#d19d70', shade: '#a46e45', hi: '#e6ba91' },
    { name: 'Golden Bronze', base: '#b87d50', shade: '#875330', hi: '#cf986b' },
    { name: 'Chestnut', base: '#8c5a3c', shade: '#633a22', hi: '#a97453' },
    { name: 'Deep Umber', base: '#623d28', shade: '#402415', hi: '#7d5239' },
  ],
  hairColors: [
    { name: 'Espresso', base: '#38251a', shade: '#21140d', hi: '#5a3f2d' },
    { name: 'Chestnut', base: '#6b3e24', shade: '#452513', hi: '#8e5a39' },
    { name: 'Auburn', base: '#8f4124', shade: '#5e2511', hi: '#b8623d' },
    { name: 'Raven', base: '#252633', shade: '#13131d', hi: '#42455c' },
    { name: 'Wheat Gold', base: '#c9a24b', shade: '#916e24', hi: '#ebd07e' },
    { name: 'Silver', base: '#aeb5c2', shade: '#767d8c', hi: '#dde3ed' },
  ],
  hairStyles: [
    { id: 'bald', label: 'Bald' },
    { id: 'shaved', label: 'Shaved' },
    { id: 'short', label: 'Short' },
    { id: 'wavy', label: 'Wavy' },
    { id: 'curly', label: 'Curly' },
    { id: 'long', label: 'Long' },
    { id: 'braid', label: 'Braid' },
    { id: 'headscarf', label: 'Headscarf' },
  ],
  sideburns: [
    { id: 'none', label: 'None' },
    { id: 'short', label: 'Short' },
    { id: 'full', label: 'Chops' },
  ],
  mustaches: [
    { id: 'none', label: 'None' },
    { id: 'trim', label: 'Trim' },
    { id: 'handlebar', label: 'Handlebar' },
    { id: 'thick', label: 'Thick' },
  ],
  beards: [
    { id: 'none', label: 'None' },
    { id: 'stubble', label: 'Stubble' },
    { id: 'goatee', label: 'Goatee' },
    { id: 'short_beard', label: 'Short' },
    { id: 'full_beard', label: 'Full' },
  ],
  tunicColors: [
    { name: 'Forest Green', base: '#3f8a4e', shade: '#245930', hi: '#67b56e' },
    { name: 'Galilee Blue', base: '#3b6ea5', shade: '#22446e', hi: '#6498cc' },
    { name: 'Crimson', base: '#a84242', shade: '#6e2323', hi: '#cf6b6b' },
    { name: 'Ochre Gold', base: '#c99738', shade: '#8a621c', hi: '#e8bd63' },
    { name: 'Royal Plum', base: '#7a4b8c', shade: '#4e2c5c', hi: '#a371b5' },
    { name: 'Linen Cream', base: '#dfd5bc', shade: '#a89c80', hi: '#f5efe0' },
    { name: 'Teal Sea', base: '#338582', shade: '#1c5452', hi: '#59b0ac' },
    { name: 'Terracotta', base: '#b8623d', shade: '#7d3b20', hi: '#db8860' },
  ],
  trimColors: [
    { name: 'Gold', base: '#e0b84c', shade: '#9e7a1e', hi: '#fae089' },
    { name: 'Ivory', base: '#eee5cb', shade: '#b5aa8c', hi: '#fffbf0' },
    { name: 'Burgundy', base: '#8c2d3c', shade: '#591823', hi: '#b84f5f' },
    { name: 'Sapphire', base: '#2c5b9e', shade: '#183766', hi: '#5487cc' },
    { name: 'Leather', base: '#784e2e', shade: '#4a2d17', hi: '#a17049' },
    { name: 'Sage', base: '#6e9e75', shade: '#456b4b', hi: '#96c49c' },
  ],
};

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}
export function shadeColor(hex, factor) {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r * factor, g * factor, b * factor);
}

function hash(x, y, s = 13) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function makeCanvas(lw, lh) {
  const c = document.createElement('canvas');
  c.width = lw * S;
  c.height = lh * S;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(S, S);
  return { c, ctx };
}

function roundBox(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function softShadow(ctx, cx, cy, rx, ry, alpha = 0.32) {
  const g = ctx.createRadialGradient(cx, cy, rx * 0.15, cx, cy, rx);
  g.addColorStop(0, `rgba(12, 22, 16, ${alpha})`);
  g.addColorStop(0.65, `rgba(12, 22, 16, ${alpha * 0.45})`);
  g.addColorStop(1, 'rgba(12, 22, 16, 0)');
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------
//  32-BIT PAINTED TILE ATLAS (32×32 baked tiles per 16×16 logical unit)
// ---------------------------------------------------------------------
export function bakeTileAtlas() {
  const atlas = {
    grass: [],
    hillGrass: [],
    forestFloor: [],
    flowerGrass: [],
    dirt: [],
    cobble: [],
    sand: [],
    flagstone: [],
    prisonFloor: [],
    prisonWallTop: null,
    prisonWallFront: [],
    prisonArch: null,
    cliff: [],
    river: [],
    lake: [],
    pierH: null,
    bridgeH: null,
    bridgeV: null,
    forestTree: null,
    forestTreeDark: null,
    oliveTree: null,
    oliveTreeAlt: null,
    bush: null,
    flowerBush: null,
    rock: null,
    houseBlue: null,
    houseClay: null,
    campfire: [],
    brazier: [],
    well: null,
    scrollDesk: null,
    scrollPile: null,
    banner: [],
    jar: null,
    logBench: null,
    fallenLog: null,
    boat: null,
    lilyPad: null,
    signpost: null,
    cellBars: null,
    tallGrass: [],
  };

  // Helper to paint lush soft grass terrain variants
  const paintGrass = (base, hi, dark, accent, v, blades = 4) => {
    const { c, ctx } = makeCanvas(TILE, TILE);
    const g = ctx.createLinearGradient(0, 0, TILE, TILE);
    g.addColorStop(0, shadeColor(base, 1.06));
    g.addColorStop(1, shadeColor(base, 0.94));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, TILE, TILE);

    // Soft dappled light & shadow patches (eliminates blocky tile feel)
    for (let i = 0; i < 6; i++) {
      const px = hash(i, v, 11) * TILE;
      const py = hash(v, i, 23) * TILE;
      const r = 3.5 + hash(i, i, v + 5) * 3.5;
      const rg = ctx.createRadialGradient(px, py, 0.5, px, py, r);
      const light = i % 2 === 0;
      rg.addColorStop(0, light ? `${hi}55` : `${dark}45`);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Delicate painted grass blades
    for (let i = 0; i < blades; i++) {
      const bx = 2.5 + hash(i, v, 41) * 11;
      const by = 4 + hash(v, i, 53) * 10;
      ctx.strokeStyle = dark;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx - 1, by - 1.5, bx - 0.5, by - 2.6);
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(bx + 0.6, by);
      ctx.quadraticCurveTo(bx + 1.4, by - 1.4, bx + 1.8, by - 2.4);
      ctx.stroke();
    }
    return c;
  };

  for (let v = 0; v < 4; v++) atlas.grass.push(paintGrass('#4f8f47', '#7ac766', '#336330', '#70ba5f', v, 4));
  for (let v = 0; v < 3; v++) atlas.hillGrass.push(paintGrass('#6f9c4e', '#a9c971', '#4c7034', '#9bc267', v + 10, 4));
  for (let v = 0; v < 3; v++) {
    const c = paintGrass('#33663a', '#4e8a4c', '#1f4526', '#569451', v + 20, 3);
    const ctx = c.getContext('2d');
    ctx.save();
    ctx.scale(S, S);
    if (v === 1) {
      // Soft fern cluster
      ctx.fillStyle = '#5c9e54';
      ctx.beginPath(); ctx.ellipse(5, 7, 2.2, 1, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(8, 7.5, 2.0, 0.9, 0.4, 0, Math.PI * 2); ctx.fill();
    } else if (v === 2) {
      // Fallen forest leaves
      ctx.fillStyle = '#9e7242';
      ctx.beginPath(); ctx.ellipse(11, 11, 1.5, 0.8, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c45848';
      ctx.beginPath(); ctx.arc(4.5, 10.5, 0.9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    atlas.forestFloor.push(c);
  }

  // Wildflower meadow tiles
  const flowerPals = [
    ['#ffe78a', '#e6ad2e'],
    ['#fff8eb', '#dfd3b5'],
    ['#98dcff', '#4b98d1'],
    ['#f7a8b5', '#c95f75'],
  ];
  for (let v = 0; v < 4; v++) {
    const { c, ctx } = makeCanvas(TILE, TILE);
    ctx.drawImage(atlas.grass[v % 4], 0, 0, TILE, TILE);
    const [petal, center] = flowerPals[v];
    for (let f = 0; f < 4; f++) {
      const fx = 2.5 + hash(f, v, 71) * 11;
      const fy = 2.5 + hash(v, f, 83) * 11;
      ctx.fillStyle = '#2d5c2b';
      ctx.beginPath(); ctx.ellipse(fx, fy + 1.2, 1.2, 0.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = petal;
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(ang) * 0.9, fy + Math.sin(ang) * 0.8, 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = center;
      ctx.beginPath(); ctx.arc(fx, fy, 0.65, 0, Math.PI * 2); ctx.fill();
    }
    atlas.flowerGrass.push(c);
  }

  // Warm Painted Dirt Road
  for (let v = 0; v < 3; v++) {
    const { c, ctx } = makeCanvas(TILE, TILE);
    const g = ctx.createLinearGradient(0, 0, TILE, TILE);
    g.addColorStop(0, '#cea970');
    g.addColorStop(0.5, '#c2995f');
    g.addColorStop(1, '#b58b52');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, TILE, TILE);

    for (let i = 0; i < 6; i++) {
      const px = hash(i, v, 17) * TILE;
      const py = hash(v, i, 29) * TILE;
      const rg = ctx.createRadialGradient(px, py, 0.4, px, py, 3.8);
      rg.addColorStop(0, i % 2 === 0 ? 'rgba(232, 200, 145, 0.42)' : 'rgba(138, 100, 56, 0.30)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(px, py, 3.8, 0, Math.PI * 2); ctx.fill();
    }
    // Rounded sunlit pebbles
    for (let p = 0; p < 3; p++) {
      const rx = 2.5 + hash(p, v, 91) * 11;
      const ry = 2.5 + hash(v, p, 97) * 11;
      ctx.fillStyle = 'rgba(110, 78, 42, 0.45)';
      ctx.beginPath(); ctx.ellipse(rx + 0.3, ry + 0.4, 1.2, 0.8, 0, 0, Math.PI * 2); ctx.fill();
      const pg = ctx.createRadialGradient(rx - 0.3, ry - 0.3, 0.1, rx, ry, 1.2);
      pg.addColorStop(0, '#f0dbb0');
      pg.addColorStop(1, '#ab8a58');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.ellipse(rx, ry, 1.1, 0.75, 0, 0, Math.PI * 2); ctx.fill();
    }
    atlas.dirt.push(c);
  }

  // Painted Cobblestone Path (rounded beveled flagstones + mossy seams)
  for (let v = 0; v < 3; v++) {
    const { c, ctx } = makeCanvas(TILE, TILE);
    ctx.fillStyle = '#756854';
    ctx.fillRect(0, 0, TILE, TILE);
    const stones = [
      [0.6, 0.6, 6.8, 4.3], [8.2, 0.6, 7.2, 4.3],
      [0.4, 5.7, 4.1, 4.4], [5.2, 5.7, 6.0, 4.4], [11.9, 5.7, 3.8, 4.4],
      [0.8, 10.9, 6.9, 4.5], [8.5, 10.9, 6.9, 4.5],
    ];
    for (let i = 0; i < stones.length; i++) {
      const [sx, sy, sw, sh] = stones[i];
      const tone = hash(i, v, 44);
      const col = tone < 0.33 ? '#c7ba9e' : tone < 0.66 ? '#b8aa8e' : '#d2c5a9';
      const sg = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
      sg.addColorStop(0, shadeColor(col, 1.12));
      sg.addColorStop(0.65, col);
      sg.addColorStop(1, shadeColor(col, 0.78));
      roundBox(ctx, sx, sy, sw, sh, 1.2);
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(65, 56, 44, 0.35)';
      ctx.lineWidth = 0.4;
      ctx.stroke();
    }
    if (v === 2) {
      ctx.fillStyle = 'rgba(84, 138, 68, 0.65)';
      ctx.beginPath(); ctx.ellipse(7.5, 5.3, 1.5, 0.6, 0, 0, Math.PI * 2); ctx.fill();
    }
    atlas.cobble.push(c);
  }

  // Smooth Sandy Shoreline
  for (let v = 0; v < 2; v++) {
    const { c, ctx } = makeCanvas(TILE, TILE);
    const g = ctx.createLinearGradient(0, 0, TILE, TILE);
    g.addColorStop(0, '#ebd39b');
    g.addColorStop(1, '#cfa968');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, TILE, TILE);
    for (let i = 0; i < 4; i++) {
      const wx = hash(i, v, 31) * TILE;
      const wy = 3 + i * 3.5;
      ctx.strokeStyle = 'rgba(255, 242, 206, 0.36)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(wx - 4, wy);
      ctx.quadraticCurveTo(wx, wy - 1.1, wx + 4, wy);
      ctx.stroke();
    }
    atlas.sand.push(c);
  }

  // Fortress Courtyard Flagstone
  for (let v = 0; v < 2; v++) {
    const { c, ctx } = makeCanvas(TILE, TILE);
    ctx.fillStyle = '#474c57';
    ctx.fillRect(0, 0, TILE, TILE);
    const blocks = [[0.5, 0.5, 7, 7], [8.2, 0.5, 7.2, 7], [0.5, 8.2, 9.6, 7.2], [10.8, 8.2, 4.6, 7.2]];
    for (const [bx, by, bw, bh] of blocks) {
      const bg = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
      bg.addColorStop(0, '#9fa5b3');
      bg.addColorStop(0.55, '#7e8390');
      bg.addColorStop(1, '#616672');
      roundBox(ctx, bx, by, bw, bh, 0.7);
      ctx.fillStyle = bg;
      ctx.fill();
    }
    if (v === 1) {
      ctx.fillStyle = 'rgba(72, 118, 62, 0.55)';
      ctx.beginPath(); ctx.ellipse(7.8, 7.8, 1.8, 0.8, 0, 0, Math.PI * 2); ctx.fill();
    }
    atlas.flagstone.push(c);
  }

  // Prison Interior Floor
  for (let v = 0; v < 2; v++) {
    const { c, ctx } = makeCanvas(TILE, TILE);
    ctx.fillStyle = '#262a34';
    ctx.fillRect(0, 0, TILE, TILE);
    const slabs = [[0.6, 0.6, 14.8, 6.8], [0.6, 8.2, 6.8, 7.2], [8.2, 8.2, 7.2, 7.2]];
    for (const [bx, by, bw, bh] of slabs) {
      const bg = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
      bg.addColorStop(0, '#5a6070');
      bg.addColorStop(1, '#3d424e');
      roundBox(ctx, bx, by, bw, bh, 0.6);
      ctx.fillStyle = bg;
      ctx.fill();
    }
    if (v === 1) {
      ctx.strokeStyle = 'rgba(182, 152, 86, 0.6)';
      ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(3, 11); ctx.lineTo(6, 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, 4); ctx.lineTo(13, 3.4); ctx.stroke();
    }
    atlas.prisonFloor.push(c);
  }

  // Fortress Wall Top (beveled stone parapet)
  {
    const { c, ctx } = makeCanvas(TILE, TILE);
    const g = ctx.createLinearGradient(0, 0, 0, TILE);
    g.addColorStop(0, '#b5bac7');
    g.addColorStop(0.2, '#8b91a0');
    g.addColorStop(0.85, '#696f7d');
    g.addColorStop(1, '#383d4a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, TILE, TILE);
    for (let x = 0.5; x < TILE; x += 8) {
      const bg = ctx.createLinearGradient(x, 0.8, x, 3.5);
      bg.addColorStop(0, '#cfd4e0');
      bg.addColorStop(1, '#858b99');
      roundBox(ctx, x, 0.8, 6.2, 2.8, 0.6);
      ctx.fillStyle = bg;
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(35, 38, 48, 0.35)';
    ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(TILE, 8); ctx.moveTo(8, 3); ctx.lineTo(8, 13); ctx.stroke();
    atlas.prisonWallTop = c;
  }

  // Fortress Wall Front Face
  for (let v = 0; v < 2; v++) {
    const { c, ctx } = makeCanvas(TILE, TILE);
    ctx.fillStyle = '#2d313b';
    ctx.fillRect(0, 0, TILE, TILE);
    const rows = [
      [0.3, 0.4, 7.2, 4.4], [8.1, 0.4, 7.5, 4.4],
      [0.3, 5.4, 3.5, 4.4], [4.4, 5.4, 7.4, 4.4], [12.4, 5.4, 3.3, 4.4],
      [0.3, 10.4, 7.2, 5.1], [8.1, 10.4, 7.5, 5.1],
    ];
    for (const [bx, by, bw, bh] of rows) {
      const bg = ctx.createLinearGradient(bx, by, bx, by + bh);
      bg.addColorStop(0, '#8d93a3');
      bg.addColorStop(0.6, '#696e7d');
      bg.addColorStop(1, '#4c515e');
      roundBox(ctx, bx, by, bw, bh, 0.6);
      ctx.fillStyle = bg;
      ctx.fill();
    }
    if (v === 1) {
      ctx.strokeStyle = '#477a42';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(2.5, 0.5); ctx.quadraticCurveTo(4, 4.5, 2.2, 8.5); ctx.stroke();
      ctx.fillStyle = '#5e9952';
      ctx.beginPath(); ctx.arc(3.2, 3.8, 1.1, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(2.4, 6.8, 0.9, 0, Math.PI * 2); ctx.fill();
    }
    atlas.prisonWallFront.push(c);
  }

  // Arched Stone Gate
  {
    const { c, ctx } = makeCanvas(TILE, TILE);
    ctx.drawImage(atlas.prisonWallFront[0], 0, 0, TILE, TILE);
    const ag = ctx.createLinearGradient(0, 1, 0, TILE);
    ag.addColorStop(0, '#10141c');
    ag.addColorStop(1, '#262b38');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.moveTo(2.2, TILE);
    ctx.lineTo(2.2, 7.2);
    ctx.arc(8, 7.2, 5.8, Math.PI, 0);
    ctx.lineTo(13.8, TILE);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b4bac9';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(8, 7.2, 6.2, Math.PI, 0);
    ctx.stroke();
    atlas.prisonArch = c;
  }

  // Terraced Olive Cliff Edge
  for (let v = 0; v < 2; v++) {
    const { c, ctx } = makeCanvas(TILE, TILE);
    const g = ctx.createLinearGradient(0, 0, 0, TILE);
    g.addColorStop(0, '#a37b4b');
    g.addColorStop(0.75, '#7a5832');
    g.addColorStop(1, '#4c351c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, TILE, TILE);
    // Soft rock ridges
    for (let x = 0; x < TILE; x += 4.5) {
      const rg = ctx.createLinearGradient(x, 2, x + 4, 14);
      rg.addColorStop(0, '#c29963');
      rg.addColorStop(1, '#614426');
      roundBox(ctx, x, 2.2, 4.1, 11.5, 1.0);
      ctx.fillStyle = rg;
      ctx.fill();
    }
    // Overhanging grassy top lip
    ctx.fillStyle = '#507d38';
    ctx.fillRect(0, 0, TILE, 3);
    ctx.fillStyle = '#97bf62';
    ctx.fillRect(0, 0, TILE, 1.8);
    atlas.cliff.push(c);
  }

  // Animated Rushing River (4 smooth painterly frames)
  for (let f = 0; f < 4; f++) {
    const { c, ctx } = makeCanvas(TILE, TILE);
    const g = ctx.createLinearGradient(0, 0, TILE, 0);
    g.addColorStop(0, '#1e6e9c');
    g.addColorStop(0.35, '#2b95c4');
    g.addColorStop(0.7, '#34a9d6');
    g.addColorStop(1, '#1e6e9c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, TILE, TILE);

    // Smooth translucent flow currents
    for (let i = 0; i < 6; i++) {
      const x = 1.5 + i * 2.7;
      const y = (f * 4 + i * 3.1) % TILE;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(135, 226, 252, 0.55)' : 'rgba(20, 82, 122, 0.42)';
      ctx.lineWidth = 1.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y - 3);
      ctx.quadraticCurveTo(x + 0.8, y, x, y + 3.5);
      ctx.stroke();
    }
    // Soft foamy whitewater crests
    ctx.fillStyle = 'rgba(232, 250, 255, 0.72)';
    const cy = (f * 4 + 2) % TILE;
    ctx.beginPath(); ctx.ellipse(5.5, cy, 3.2, 0.9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11, (cy + 8) % TILE, 3.6, 0.95, 0, 0, Math.PI * 2); ctx.fill();
    atlas.river.push(c);
  }

  // Animated Shimmering Lake Water (4 calm sunlit caustics frames)
  for (let f = 0; f < 4; f++) {
    const { c, ctx } = makeCanvas(TILE, TILE);
    const g = ctx.createLinearGradient(0, 0, 0, TILE);
    g.addColorStop(0, '#2272a3');
    g.addColorStop(1, '#195c88');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, TILE, TILE);

    for (let y = 2; y < TILE; y += 4.2) {
      const shift = Math.sin((f * Math.PI) / 2 + y * 0.75) * 2.2;
      ctx.strokeStyle = 'rgba(105, 206, 240, 0.36)';
      ctx.lineWidth = 0.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo((1 + shift + TILE) % TILE, y);
      ctx.quadraticCurveTo((5 + shift + TILE) % TILE, y - 0.8, (9 + shift + TILE) % TILE, y);
      ctx.stroke();
    }
    const sx = (4 + f * 3.8) % 12 + 1;
    const sy = (3 + f * 3.2) % 11 + 1;
    const sp = ctx.createRadialGradient(sx, sy, 0.1, sx, sy, 2.2);
    sp.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    sp.addColorStop(0.5, 'rgba(155, 232, 255, 0.45)');
    sp.addColorStop(1, 'rgba(155, 232, 255, 0)');
    ctx.fillStyle = sp;
    ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, Math.PI * 2); ctx.fill();
    atlas.lake.push(c);
  }

  // Wooden Bridges & Pier
  {
    const { c, ctx } = makeCanvas(TILE, TILE);
    ctx.fillStyle = '#472c16';
    ctx.fillRect(0, 0.5, TILE, 15);
    for (let x = 0.4; x < TILE; x += 3.9) {
      const pg = ctx.createLinearGradient(x, 1.8, x + 3.4, 14.2);
      pg.addColorStop(0, '#c29258');
      pg.addColorStop(0.6, '#9c6e3d');
      pg.addColorStop(1, '#754e27');
      roundBox(ctx, x, 1.8, 3.4, 12.4, 0.5);
      ctx.fillStyle = pg;
      ctx.fill();
    }
    // Handrails
    ctx.fillStyle = '#c99b63';
    ctx.fillRect(0, 0.4, TILE, 1.8);
    ctx.fillStyle = '#5e3c20';
    ctx.fillRect(0, 14.0, TILE, 1.9);
    atlas.bridgeH = c;
  }
  {
    const { c, ctx } = makeCanvas(TILE, TILE);
    ctx.fillStyle = '#52341b';
    ctx.fillRect(0.4, 0, 15.2, TILE);
    for (let y = 0.4; y < TILE; y += 3.9) {
      const pg = ctx.createLinearGradient(1.8, y, 14.2, y + 3.4);
      pg.addColorStop(0, '#c29258');
      pg.addColorStop(1, '#7d542b');
      roundBox(ctx, 1.8, y, 12.4, 3.4, 0.5);
      ctx.fillStyle = pg;
      ctx.fill();
    }
    atlas.bridgeV = c;
  }
  {
    const { c, ctx } = makeCanvas(TILE, TILE);
    // Soft water reflection under pier
    ctx.fillStyle = 'rgba(10, 32, 54, 0.35)';
    ctx.fillRect(0, 12.5, TILE, 3.5);
    for (let x = 0.4; x < TILE; x += 3.9) {
      const pg = ctx.createLinearGradient(x, 2, x + 3.4, 13);
      pg.addColorStop(0, '#cc9d66');
      pg.addColorStop(1, '#855a30');
      roundBox(ctx, x, 2, 3.4, 11, 0.5);
      ctx.fillStyle = pg;
      ctx.fill();
    }
    // Pilings & soft water ripple rings
    for (const px of [1.8, 13.8]) {
      ctx.fillStyle = '#4f3218';
      ctx.fillRect(px - 1, 12, 2.2, 3.6);
      ctx.strokeStyle = 'rgba(208, 245, 255, 0.55)';
      ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.ellipse(px, 15.2, 2.5, 0.8, 0, 0, Math.PI * 2); ctx.stroke();
    }
    atlas.pierH = c;
  }

  // Lush 32-Bit Painted Forest Tree (32×40 logical -> 64×80 px!)
  const bakeForestTree = (p) => {
    const { c, ctx } = makeCanvas(32, 40);
    softShadow(ctx, 17, 36.5, 14, 4.8, 0.38);

    // Gnarled trunk with bark gradient
    const tg = ctx.createLinearGradient(11, 24, 21, 36);
    tg.addColorStop(0, '#805737');
    tg.addColorStop(0.5, '#593a22');
    tg.addColorStop(1, '#362111');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(12, 24);
    ctx.quadraticCurveTo(11, 34, 9, 36.5);
    ctx.lineTo(23, 36.5);
    ctx.quadraticCurveTo(21, 34, 20, 24);
    ctx.closePath();
    ctx.fill();

    // Rich layered painted canopy clusters (soft volumetric shading!)
    const lobes = [
      [16, 17, 13.5], [8.5, 20.5, 8.2], [23.5, 20.5, 8.2],
      [11, 11.5, 7.6], [21, 11.5, 7.4], [16, 8.5, 7.2],
    ];
    for (const [lx, ly, r] of lobes) {
      const cg = ctx.createRadialGradient(lx - r * 0.32, ly - r * 0.38, r * 0.12, lx, ly + r * 0.15, r * 1.15);
      cg.addColorStop(0, p.hi);
      cg.addColorStop(0.35, p.light);
      cg.addColorStop(0.72, p.mid);
      cg.addColorStop(1, p.dark);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Delicate sunlit rim highlights on top-left leaves
    ctx.fillStyle = 'rgba(195, 240, 135, 0.36)';
    for (const [hx, hy, hr] of [[12, 6.5, 3.2], [8.5, 14.5, 2.5], [16.5, 10, 3.0], [20.5, 9, 2.2]]) {
      ctx.beginPath(); ctx.ellipse(hx, hy, hr, hr * 0.65, -0.3, 0, Math.PI * 2); ctx.fill();
    }
    return c;
  };
  atlas.forestTree = bakeForestTree({ dark: '#183d20', mid: '#2a6631', light: '#48993e', hi: '#82cf5f' });
  atlas.forestTreeDark = bakeForestTree({ dark: '#122e19', mid: '#205028', light: '#357834', hi: '#64ad4c' });

  // Silvery-Green Galilean Olive Tree (28×36 logical -> 56×72 px!)
  const bakeOliveTree = (flip = false) => {
    const { c, ctx } = makeCanvas(28, 36);
    softShadow(ctx, 15, 32.5, 12, 4.0, 0.32);

    const tg = ctx.createLinearGradient(9, 18, 19, 32);
    tg.addColorStop(0, '#8e7459');
    tg.addColorStop(0.6, '#644e3a');
    tg.addColorStop(1, '#403022');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(flip ? 11.5 : 10.5, 19);
    ctx.quadraticCurveTo(flip ? 9 : 12, 26, 8.5, 32.5);
    ctx.lineTo(19.5, 32.5);
    ctx.quadraticCurveTo(17, 26, 17.5, 19);
    ctx.closePath();
    ctx.fill();

    const lobes = [[14, 13, 9.8], [7, 16, 6.2], [21, 16, 6.2], [10.5, 9.5, 5.6], [17.5, 9.5, 5.4]];
    for (const [lx, ly, r] of lobes) {
      const og = ctx.createRadialGradient(lx - r * 0.35, ly - r * 0.35, r * 0.1, lx, ly + r * 0.1, r * 1.15);
      og.addColorStop(0, '#bfd9a7');
      og.addColorStop(0.38, '#7ea36b');
      og.addColorStop(0.75, '#4b6e44');
      og.addColorStop(1, '#2f482c');
      ctx.fillStyle = og;
      ctx.beginPath(); ctx.arc(lx, ly, r, 0, Math.PI * 2); ctx.fill();
    }
    // Tiny olives
    ctx.fillStyle = '#382a40';
    for (const [ox, oy] of [[10, 15], [17.5, 14.5], [13.5, 17]]) {
      ctx.beginPath(); ctx.arc(ox, oy, 0.75, 0, Math.PI * 2); ctx.fill();
    }
    return c;
  };
  atlas.oliveTree = bakeOliveTree(false);
  atlas.oliveTreeAlt = bakeOliveTree(true);

  // Soft Painted Bushes
  const bakeBush = (flowers = false) => {
    const { c, ctx } = makeCanvas(16, 16);
    softShadow(ctx, 8.5, 13, 7, 2.8, 0.34);
    for (const [bx, by, r] of [[5, 10, 4.2], [11, 10, 4.2], [8, 8.2, 5.6]]) {
      const bg = ctx.createRadialGradient(bx - r * 0.3, by - r * 0.35, 0.4, bx, by, r * 1.1);
      bg.addColorStop(0, '#85d162');
      bg.addColorStop(0.45, '#3f8c3d');
      bg.addColorStop(1, '#1e4a22');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
    }
    if (flowers) {
      for (const [fx, fy, col] of [[5.5, 7.5, '#ffe788'], [10.8, 8.2, '#fff5e0'], [8, 5.5, '#f7a6b6']]) {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(fx, fy, 1.1, 0, Math.PI * 2); ctx.fill();
      }
    }
    return c;
  };
  atlas.bush = bakeBush(false);
  atlas.flowerBush = bakeBush(true);

  // Smooth Painted Boulder
  {
    const { c, ctx } = makeCanvas(16, 16);
    softShadow(ctx, 8.5, 13, 6.5, 2.5, 0.34);
    const rg = ctx.createRadialGradient(6, 6.5, 1, 8.5, 9.5, 7.5);
    rg.addColorStop(0, '#d8dde6');
    rg.addColorStop(0.45, '#989fa8');
    rg.addColorStop(1, '#4b5059');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(2.5, 11.5);
    ctx.quadraticCurveTo(2.5, 5.5, 8, 4.8);
    ctx.quadraticCurveTo(13.5, 5.5, 13.5, 11.5);
    ctx.quadraticCurveTo(8, 13.2, 2.5, 11.5);
    ctx.closePath();
    ctx.fill();
    atlas.rock = c;
  }

  // Painted Galilean Cottages (64×56 logical -> 128×112 px!)
  const bakeHouse = (roofBase, roofHi, roofDark, doorCol) => {
    const { c, ctx } = makeCanvas(64, 56);
    softShadow(ctx, 33, 51, 30, 7, 0.36);

    // Sunlit limestone plaster wall
    const wg = ctx.createLinearGradient(6, 22, 58, 52);
    wg.addColorStop(0, '#f2e6cc');
    wg.addColorStop(0.65, '#dfd0b0');
    wg.addColorStop(1, '#bfa982');
    ctx.fillStyle = wg;
    roundBox(ctx, 6, 22, 52, 30, 1.5);
    ctx.fill();

    // Soft under-eave ambient occlusion shadow
    const eg = ctx.createLinearGradient(0, 22, 0, 29);
    eg.addColorStop(0, 'rgba(35, 22, 12, 0.42)');
    eg.addColorStop(1, 'rgba(35, 22, 12, 0)');
    ctx.fillStyle = eg;
    ctx.fillRect(6, 22, 52, 7);

    // Stone foundation
    for (let x = 6.5; x < 56; x += 6.4) {
      const sg = ctx.createLinearGradient(x, 45, x, 51.5);
      sg.addColorStop(0, '#c2b6a3');
      sg.addColorStop(1, '#877d6d');
      roundBox(ctx, x, 45.5, 5.8, 6, 0.9);
      ctx.fillStyle = sg;
      ctx.fill();
    }

    // Timber beams
    ctx.fillStyle = '#634124';
    ctx.fillRect(6, 22, 2.8, 24);
    ctx.fillRect(55.2, 22, 2.8, 24);
    ctx.fillRect(6, 37, 52, 2.2);

    // Arched oak door
    ctx.fillStyle = '#382212';
    ctx.beginPath();
    ctx.moveTo(16.5, 52); ctx.lineTo(16.5, 38); ctx.arc(23, 38, 6.5, Math.PI, 0); ctx.lineTo(29.5, 52); ctx.fill();
    const dg = ctx.createLinearGradient(17, 33, 29, 52);
    dg.addColorStop(0, shadeColor(doorCol, 1.18));
    dg.addColorStop(1, shadeColor(doorCol, 0.72));
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.moveTo(17.8, 52); ctx.lineTo(17.8, 38.2); ctx.arc(23, 38.2, 5.2, Math.PI, 0); ctx.lineTo(28.2, 52); ctx.fill();
    ctx.fillStyle = '#ecc862';
    ctx.beginPath(); ctx.arc(25.8, 43.8, 1.1, 0, Math.PI * 2); ctx.fill();

    // Stone doorstep
    roundBox(ctx, 14.5, 50.5, 17, 3.2, 0.8);
    ctx.fillStyle = '#cfc5b0';
    ctx.fill();

    // Warmly glowing cottage window
    const winGlow = ctx.createRadialGradient(43.5, 37, 2, 43.5, 37, 15);
    winGlow.addColorStop(0, 'rgba(255, 215, 110, 0.35)');
    winGlow.addColorStop(1, 'rgba(255, 215, 110, 0)');
    ctx.fillStyle = winGlow;
    ctx.beginPath(); ctx.arc(43.5, 37, 15, 0, Math.PI * 2); ctx.fill();

    roundBox(ctx, 36.5, 31.5, 14, 11.5, 1.2);
    ctx.fillStyle = '#472f1a';
    ctx.fill();
    const wng = ctx.createLinearGradient(37.5, 32.5, 49.5, 42);
    wng.addColorStop(0, '#fff2b0');
    wng.addColorStop(0.6, '#f5c758');
    wng.addColorStop(1, '#d9932e');
    roundBox(ctx, 37.8, 32.8, 11.4, 8.9, 0.8);
    ctx.fillStyle = wng;
    ctx.fill();
    ctx.strokeStyle = '#57391e';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(43.5, 32.8); ctx.lineTo(43.5, 41.7);
    ctx.moveTo(37.8, 37.2); ctx.lineTo(49.2, 37.2);
    ctx.stroke();

    // Chimney
    const chg = ctx.createLinearGradient(44, 0, 52, 10);
    chg.addColorStop(0, '#b5aba0');
    chg.addColorStop(1, '#6f675d');
    roundBox(ctx, 44, 0.5, 8, 10, 0.8);
    ctx.fillStyle = chg;
    ctx.fill();
    roundBox(ctx, 43, 0.2, 10, 2.2, 0.6);
    ctx.fillStyle = '#ccc3b8';
    ctx.fill();

    // Smooth pitched tiled roof
    const rg = ctx.createLinearGradient(0, 2, 0, 26);
    rg.addColorStop(0, roofHi);
    rg.addColorStop(0.55, roofBase);
    rg.addColorStop(1, roofDark);
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(1, 25);
    ctx.lineTo(9.5, 2.5);
    ctx.lineTo(54.5, 2.5);
    ctx.lineTo(63, 25);
    ctx.closePath();
    ctx.fill();

    // Curved scalloped roof tiles
    for (let row = 0; row < 4; row++) {
      const y = 7 + row * 4.7;
      ctx.strokeStyle = 'rgba(38, 16, 8, 0.35)';
      ctx.lineWidth = 0.7;
      for (let x = 7 - row; x < 57 + row; x += 5.2) {
        ctx.beginPath();
        ctx.arc(x + 2.4, y, 2.4, 0, Math.PI);
        ctx.stroke();
      }
    }
    // Sunlit ridge beam
    ctx.strokeStyle = shadeColor(roofHi, 1.15);
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(9.5, 2.8); ctx.lineTo(54.5, 2.8); ctx.stroke();

    return c;
  };
  atlas.houseClay = bakeHouse('#b85535', '#de7a54', '#702c17', '#7a4d28');
  atlas.houseBlue = bakeHouse('#3e6596', '#6694cc', '#1f3859', '#694122');

  // Soft Flickering Campfire (4 frames)
  for (let f = 0; f < 4; f++) {
    const { c, ctx } = makeCanvas(24, 24);
    const gl = ctx.createRadialGradient(12, 14, 2, 12, 14, 12);
    gl.addColorStop(0, 'rgba(255, 175, 65, 0.55)');
    gl.addColorStop(1, 'rgba(255, 120, 30, 0)');
    ctx.fillStyle = gl;
    ctx.beginPath(); ctx.arc(12, 14, 12, 0, Math.PI * 2); ctx.fill();

    // Smooth stone ring
    for (const [rx, ry] of [[6, 15], [9.5, 18], [14.5, 18], [18, 15], [8, 12], [16, 12]]) {
      const sg = ctx.createRadialGradient(rx - 0.6, ry - 0.6, 0.3, rx, ry, 2.5);
      sg.addColorStop(0, '#c2c7d1');
      sg.addColorStop(1, '#555a66');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.ellipse(rx, ry, 2.4, 1.6, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Logs
    ctx.strokeStyle = '#5c371c';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(7, 15.5); ctx.lineTo(17, 12.5);
    ctx.moveTo(7.5, 12.5); ctx.lineTo(16.5, 15.8);
    ctx.stroke();

    const sway = [0, 1.1, -1.0, 0.5][f];
    const tall = [0, 1.8, 0.8, -0.6][f];
    const fg = ctx.createRadialGradient(12, 12.5, 1, 12, 10, 8);
    fg.addColorStop(0, '#fffce0');
    fg.addColorStop(0.32, '#ffd65c');
    fg.addColorStop(0.68, '#f07822');
    fg.addColorStop(1, 'rgba(220, 62, 18, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(7, 14.5);
    ctx.quadraticCurveTo(7.5, 6 - tall, 12 + sway, 1.5 - tall);
    ctx.quadraticCurveTo(16.5, 6 - tall, 17, 14.5);
    ctx.closePath();
    ctx.fill();
    atlas.campfire.push(c);
  }

  // Iron Brazier / Torch (4 frames)
  for (let f = 0; f < 4; f++) {
    const { c, ctx } = makeCanvas(16, 24);
    softShadow(ctx, 8, 21, 5, 2, 0.35);
    const pg = ctx.createLinearGradient(6, 10, 10, 21);
    pg.addColorStop(0, '#6a7080');
    pg.addColorStop(1, '#2b2f38');
    roundBox(ctx, 6.4, 11.5, 3.2, 9.5, 0.6);
    ctx.fillStyle = pg;
    ctx.fill();
    roundBox(ctx, 4.2, 9.8, 7.6, 3.2, 1.0);
    ctx.fillStyle = '#383d4a';
    ctx.fill();

    const sw = [0, 0.9, -0.8, 0.3][f];
    const fg = ctx.createRadialGradient(8, 8, 0.6, 8 + sw * 0.4, 6.5, 6.2);
    fg.addColorStop(0, '#fffad4');
    fg.addColorStop(0.4, '#ffbd3d');
    fg.addColorStop(0.75, '#e85a1c');
    fg.addColorStop(1, 'rgba(232, 90, 28, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(5, 10.5);
    ctx.quadraticCurveTo(5.5, 4.5, 8 + sw, 2 + (f % 2));
    ctx.quadraticCurveTo(10.5, 4.5, 11, 10.5);
    ctx.closePath();
    ctx.fill();
    atlas.brazier.push(c);
  }

  // Stone Village Well
  {
    const { c, ctx } = makeCanvas(24, 26);
    softShadow(ctx, 12.5, 22, 10, 3.8, 0.36);
    ctx.fillStyle = '#5e3d20';
    ctx.fillRect(4.2, 6, 2.0, 12);
    ctx.fillRect(17.8, 6, 2.0, 12);

    // Well ring
    const wg = ctx.createLinearGradient(4, 14, 20, 23);
    wg.addColorStop(0, '#b5bac7');
    wg.addColorStop(1, '#5d6370');
    roundBox(ctx, 4, 14.5, 16, 8.2, 3.2);
    ctx.fillStyle = wg;
    ctx.fill();
    ctx.fillStyle = '#2072a6';
    ctx.beginPath(); ctx.ellipse(12, 15.2, 6.2, 2.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(170, 232, 255, 0.5)';
    ctx.beginPath(); ctx.ellipse(10.5, 14.8, 2.6, 0.8, 0, 0, Math.PI * 2); ctx.fill();

    // Rope
    ctx.strokeStyle = '#d9c18a';
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(12, 7.5); ctx.lineTo(12, 14.5); ctx.stroke();

    // Shingled roof
    const rg = ctx.createLinearGradient(0, 1.5, 0, 9);
    rg.addColorStop(0, '#df8259');
    rg.addColorStop(1, '#7a331d');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(1.5, 8.5); ctx.lineTo(6, 1.5); ctx.lineTo(18, 1.5); ctx.lineTo(22.5, 8.5); ctx.closePath();
    ctx.fill();
    atlas.well = c;
  }

  // Paul's Scroll Writing Desk with glowing oil lamp
  {
    const { c, ctx } = makeCanvas(24, 18);
    softShadow(ctx, 12, 15, 11, 3.2, 0.4);
    ctx.fillStyle = '#472c18';
    ctx.fillRect(3, 9, 2.6, 7);
    ctx.fillRect(18.4, 9, 2.6, 7);
    const dg = ctx.createLinearGradient(1, 3, 23, 10);
    dg.addColorStop(0, '#b57c48');
    dg.addColorStop(1, '#613c1f');
    roundBox(ctx, 1, 3.4, 22, 6.8, 1.0);
    ctx.fillStyle = dg;
    ctx.fill();

    // Unrolled parchment scroll
    roundBox(ctx, 6, 4.1, 9, 5.1, 0.6);
    ctx.fillStyle = '#f5e8c2';
    ctx.fill();
    ctx.strokeStyle = 'rgba(92, 64, 34, 0.65)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(7.3, 5.6); ctx.lineTo(13.6, 5.6);
    ctx.moveTo(7.3, 7.1); ctx.lineTo(12.2, 7.1);
    ctx.stroke();

    // Glowing brass oil lamp
    ctx.fillStyle = '#c99438';
    ctx.beginPath(); ctx.ellipse(19, 6.2, 2.2, 1.3, 0, 0, Math.PI * 2); ctx.fill();
    const lg = ctx.createRadialGradient(19.5, 3.4, 0.2, 19.5, 3.4, 4.2);
    lg.addColorStop(0, '#fffce0');
    lg.addColorStop(0.5, '#ffcb4f');
    lg.addColorStop(1, 'rgba(255, 180, 40, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(19.5, 3.4, 4.2, 0, Math.PI * 2); ctx.fill();
    atlas.scrollDesk = c;
  }

  // Scroll Pile
  {
    const { c, ctx } = makeCanvas(16, 16);
    softShadow(ctx, 8, 12.5, 6, 2.2, 0.35);
    for (const [x, y, rib] of [[2.5, 8.8, '#9e2e2e'], [4.2, 5.8, '#3b5c9e']]) {
      const sg = ctx.createLinearGradient(x, y, x, y + 3.2);
      sg.addColorStop(0, '#fcf2d9');
      sg.addColorStop(1, '#c4ae7d');
      roundBox(ctx, x, y, 10, 3.2, 1.2);
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.fillStyle = rib;
      ctx.fillRect(x + 4.2, y, 1.6, 3.2);
    }
    atlas.scrollPile = c;
  }

  // Roman Crimson Banners (2 sway frames)
  for (let f = 0; f < 2; f++) {
    const { c, ctx } = makeCanvas(12, 22);
    ctx.fillStyle = '#d4aa48';
    roundBox(ctx, 0.8, 0.8, 10.4, 2.0, 0.7);
    ctx.fill();
    const bg = ctx.createLinearGradient(2, 2, 10, 20);
    bg.addColorStop(0, '#c43b3b');
    bg.addColorStop(1, '#781d1d');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(2, 2.5);
    ctx.lineTo(10, 2.5);
    ctx.lineTo(10, 19.5 - f * 0.8);
    ctx.lineTo(6, 16.5);
    ctx.lineTo(2, 19 + f * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f2cb57';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(6, 5.5); ctx.lineTo(6, 12.5); ctx.moveTo(4, 8); ctx.lineTo(8, 8); ctx.stroke();
    atlas.banner.push(c);
  }

  // Wrought-Iron Prison Cell Bars (overlay sorted at y=6!)
  {
    const { c, ctx } = makeCanvas(TILE, TILE);
    // Crossbars with metallic bevel
    for (const cy of [4.2, 12.0]) {
      const hg = ctx.createLinearGradient(0, cy, 0, cy + 1.8);
      hg.addColorStop(0, '#858fa3');
      hg.addColorStop(1, '#262b36');
      ctx.fillStyle = hg;
      ctx.fillRect(0, cy, TILE, 1.8);
    }
    for (let x = 2; x < TILE; x += 4) {
      const vg = ctx.createLinearGradient(x, 0, x + 2, 0);
      vg.addColorStop(0, '#96a1b5');
      vg.addColorStop(0.55, '#3b4252');
      vg.addColorStop(1, '#1d212b');
      ctx.fillStyle = vg;
      ctx.fillRect(x, 0, 1.9, TILE);
    }
    atlas.cellBars = c;
  }

  // Amphora Jar
  {
    const { c, ctx } = makeCanvas(12, 14);
    softShadow(ctx, 6, 12, 4.2, 1.6, 0.32);
    const jg = ctx.createRadialGradient(4.8, 6.8, 0.5, 6.2, 8.2, 4.8);
    jg.addColorStop(0, '#e6986a');
    jg.addColorStop(0.65, '#b56338');
    jg.addColorStop(1, '#6e3518');
    ctx.fillStyle = jg;
    ctx.beginPath(); ctx.ellipse(6, 8.4, 3.2, 3.9, 0, 0, Math.PI * 2); ctx.fill();
    roundBox(ctx, 4.3, 2.5, 3.4, 2.6, 0.6);
    ctx.fill();
    atlas.jar = c;
  }

  // Log Bench & Fallen Mossy Log
  {
    const { c, ctx } = makeCanvas(20, 10);
    softShadow(ctx, 10, 8, 9, 2.4, 0.32);
    const lg = ctx.createLinearGradient(1, 2, 1, 8.5);
    lg.addColorStop(0, '#b8864e');
    lg.addColorStop(0.55, '#784e2a');
    lg.addColorStop(1, '#472b15');
    roundBox(ctx, 1, 2.5, 18, 5.5, 2.2);
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.fillStyle = '#d4aa74';
    ctx.beginPath(); ctx.ellipse(2.2, 5.2, 1.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    atlas.logBench = c;
  }
  {
    const { c, ctx } = makeCanvas(28, 12);
    softShadow(ctx, 14, 9.5, 12, 2.8, 0.32);
    const lg = ctx.createLinearGradient(1, 2, 1, 10);
    lg.addColorStop(0, '#96683c');
    lg.addColorStop(1, '#422915');
    roundBox(ctx, 1.5, 3, 25, 7, 3);
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.fillStyle = 'rgba(104, 178, 76, 0.78)';
    ctx.beginPath(); ctx.ellipse(10, 3.5, 4.5, 1.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(20, 4.2, 3.0, 1.3, 0, 0, Math.PI * 2); ctx.fill();
    atlas.fallenLog = c;
  }

  // Painted Wooden Fishing Boat
  {
    const { c, ctx } = makeCanvas(32, 18);
    ctx.strokeStyle = 'rgba(218, 246, 255, 0.55)';
    ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.ellipse(16, 13.5, 14, 3.2, 0, 0, Math.PI * 2); ctx.stroke();

    const bg = ctx.createLinearGradient(2, 5, 30, 13);
    bg.addColorStop(0, '#b57e4a');
    bg.addColorStop(0.5, '#7a4e28');
    bg.addColorStop(1, '#472b15');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(2, 8.5);
    ctx.quadraticCurveTo(16, 15.8, 30, 8.5);
    ctx.quadraticCurveTo(16, 3.8, 2, 8.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4f3018';
    ctx.beginPath(); ctx.ellipse(16, 8.5, 10.8, 3.0, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#bd8954';
    ctx.fillRect(10, 6.2, 2.5, 4.6);
    ctx.fillRect(19, 6.2, 2.5, 4.6);
    ctx.fillStyle = '#e6dec5';
    ctx.beginPath(); ctx.ellipse(7.5, 8.5, 2.2, 1.6, 0, 0, Math.PI * 2); ctx.fill();
    atlas.boat = c;
  }

  // Soft Lily Pad with lotus blossom
  {
    const { c, ctx } = makeCanvas(12, 10);
    const lg = ctx.createRadialGradient(5, 4, 0.5, 6, 5, 5.2);
    lg.addColorStop(0, '#78c966');
    lg.addColorStop(1, '#2f6e36');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.ellipse(6, 5, 4.8, 3.3, 0, 0.2, Math.PI * 2 - 0.2); ctx.lineTo(6, 5); ctx.fill();
    ctx.fillStyle = '#ffd1df';
    ctx.beginPath(); ctx.arc(7.5, 4.6, 1.3, 0, Math.PI * 2); ctx.fill();
    atlas.lilyPad = c;
  }

  // Wooden Signpost
  {
    const { c, ctx } = makeCanvas(16, 18);
    softShadow(ctx, 8, 15.5, 4.5, 1.8, 0.3);
    ctx.fillStyle = '#5c3b1f';
    roundBox(ctx, 7, 8, 2.1, 8, 0.5); ctx.fill();
    const sg = ctx.createLinearGradient(2, 3, 14, 10);
    sg.addColorStop(0, '#c99659');
    sg.addColorStop(1, '#7d522a');
    roundBox(ctx, 2, 2.8, 12, 6.8, 1.0);
    ctx.fillStyle = sg; ctx.fill();
    atlas.signpost = c;
  }

  // Swaying Tall Grass Tufts (2 frames)
  for (let f = 0; f < 2; f++) {
    const { c, ctx } = makeCanvas(12, 10);
    const sw = f === 0 ? -0.6 : 0.9;
    ctx.lineCap = 'round';
    for (const [bx, h, col] of [[2.5, 5.5, '#468c3e'], [5.4, 7.2, '#73c45c'], [8.4, 5.2, '#3d7d38']]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(bx, 9);
      ctx.quadraticCurveTo(bx + sw * 0.5, 9 - h * 0.5, bx + sw, 9 - h);
      ctx.stroke();
    }
    atlas.tallGrass.push(c);
  }

  return atlas;
}

// ---------------------------------------------------------------------
//  STYLIZED CHUNKY HD-2D PIXEL-ART SPRITE BAKER (28×32 exact pixel grid)
//  WWE 2K Battlegrounds-inspired heroic proportions, bold outlines,
//  expressive brows, & independent layered customization!
// ---------------------------------------------------------------------
function pxRect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

export function bakeCharacterSprites(opts) {
  const {
    age = 'adult',
    build = null,          // 'kid' | 'slim' | 'adult' | 'broad' | 'heavy'
    gender = 'male',
    skin = '#e5b892',
    hairColor = '#6b3e24',
    hairStyle = 'short',   // 'bald'|'shaved'|'short'|'wavy'|'curly'|'long'|'braid'|'headscarf'
    sideburns = 'none',    // 'none'|'short'|'full'
    mustache = 'none',     // 'none'|'trim'|'handlebar'|'thick'
    beard = null,          // 'none'|'stubble'|'goatee'|'short_beard'|'full_beard'
    matchBrows = true,
    eyebrowColor = null,
    tunic = '#3f8a4e',
    trim = '#e0b84c',
    hasBeard = false,      // legacy flag for built-in NPCs
    beardColor = null,
    hasStaff = false,
    hasHalo = false,
    isSittingWrite = false,
    mantleColor = null,
  } = opts;

  const effectiveBuild = build || (age === 'kid' ? 'kid' : 'adult');
  const effectiveBeard = beard || (hasBeard ? 'short_beard' : 'none');
  const browCol = matchBrows ? hairColor : (eyebrowColor || hairColor);
  const fHairCol = beardColor || hairColor;

  const skinDark = shadeColor(skin, 0.74);
  const skinHi = shadeColor(skin, 1.15);
  const hairDark = shadeColor(hairColor, 0.62);
  const hairHi = shadeColor(hairColor, 1.38);
  const fHairDark = shadeColor(fHairCol, 0.64);
  const tunicDark = shadeColor(tunic, 0.68);
  const tunicHi = shadeColor(tunic, 1.28);
  const trimDark = shadeColor(trim, 0.72);
  const outline = '#1b110d'; // Bold Battlegrounds comic outline!

  // Chunky heroic proportions by body size / build
  const buildSpec = {
    kid:   { headY: 9,  hw: 12, hh: 10, bodyY: 19, bw: 10, bh: 7,  armW: 3, footW: 4 },
    slim:  { headY: 4,  hw: 12, hh: 10, bodyY: 14, bw: 10, bh: 11, armW: 3, footW: 4 },
    adult: { headY: 4,  hw: 12, hh: 10, bodyY: 14, bw: 12, bh: 11, armW: 3, footW: 4 },
    broad: { headY: 3,  hw: 12, hh: 10, bodyY: 13, bw: 16, bh: 12, armW: 4, footW: 5 },
    heavy: { headY: 3,  hw: 13, hh: 10, bodyY: 13, bw: 18, bh: 12, armW: 4, footW: 5 },
  }[effectiveBuild] || { headY: 4, hw: 12, hh: 10, bodyY: 14, bw: 12, bh: 11, armW: 3, footW: 4 };

  const W = 28;
  const H = 32;
  const cx = 14;
  const bodyW = gender === 'female' ? Math.max(10, buildSpec.bw - 1) : buildSpec.bw;
  const bodyH = buildSpec.bh;
  const hw = buildSpec.hw;
  const hh = buildSpec.hh;

  const sprites = {};
  for (const dir of ['down', 'up', 'left', 'right']) {
    sprites[dir] = [];
    for (let frame = 0; frame < 4; frame++) {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = false;

      const bob = (frame === 1 || frame === 3) ? -1 : 0;
      const step = frame === 1 ? -1 : frame === 3 ? 1 : 0;
      const hy = buildSpec.headY + bob;
      const by = buildSpec.bodyY + bob;
      const bx = Math.floor(cx - bodyW / 2);
      const hx = Math.floor(cx - hw / 2);

      // Subtle warm golden rim glow behind Jesus (HD-2D aura)
      if (hasHalo) {
        ctx.fillStyle = 'rgba(255, 232, 138, 0.24)';
        ctx.fillRect(cx - 9, hy - 3, 18, 16);
        ctx.fillStyle = 'rgba(255, 245, 182, 0.48)';
        ctx.fillRect(cx - 7, hy - 1, 14, 12);
      }

      // Chunky grounded boots / sandals
      const footY = 27;
      const ly = footY + (step < 0 ? -1 : step > 0 ? 1 : 0);
      const ry = footY + (step > 0 ? -1 : step < 0 ? 1 : 0);
      const footSpread = Math.max(3, Math.floor(bodyW / 2) - 2);
      if (dir === 'down' || dir === 'up') {
        pxRect(ctx, cx - footSpread - 2, ly - 1, buildSpec.footW + 1, 4, outline);
        pxRect(ctx, cx - footSpread - 1, ly, buildSpec.footW - 1, 2, '#694426');
        pxRect(ctx, cx + footSpread - 2, ry - 1, buildSpec.footW + 1, 4, outline);
        pxRect(ctx, cx + footSpread - 1, ry, buildSpec.footW - 1, 2, '#4f3018');
      } else {
        pxRect(ctx, cx - 3 + step * 2, footY - 1, buildSpec.footW + 2, 4, outline);
        pxRect(ctx, cx - 2 + step * 2, footY, buildSpec.footW, 2, '#694426');
        pxRect(ctx, cx - 3 - step * 2, footY - 1, buildSpec.footW + 2, 4, outline);
        pxRect(ctx, cx - 2 - step * 2, footY, buildSpec.footW, 2, '#452814');
      }

      // Chunky Heroic Torso / Tunic with bold comic outline
      const torsoDrawW = (dir === 'left' || dir === 'right') ? Math.max(9, bodyW - 2) : bodyW;
      const torsoX = Math.floor(cx - torsoDrawW / 2);
      pxRect(ctx, torsoX - 1, by - 1, torsoDrawW + 2, bodyH + 2, outline);
      if (gender === 'female') {
        pxRect(ctx, torsoX - 2, by + bodyH - 4, torsoDrawW + 4, 5, outline);
        pxRect(ctx, torsoX - 1, by + bodyH - 4, torsoDrawW + 2, 4, tunic);
        pxRect(ctx, torsoX + torsoDrawW - 2, by + bodyH - 4, 3, 4, tunicDark);
      }
      pxRect(ctx, torsoX, by, torsoDrawW, bodyH, tunic);
      pxRect(ctx, torsoX, by, Math.max(3, Math.floor(torsoDrawW * 0.28)), bodyH - 1, tunicHi);
      pxRect(ctx, torsoX + torsoDrawW - Math.max(3, Math.floor(torsoDrawW * 0.28)), by, Math.max(3, Math.floor(torsoDrawW * 0.28)), bodyH, tunicDark);
      if (effectiveBuild === 'heavy' && dir === 'down') {
        // Big rounded belt belly highlight
        pxRect(ctx, torsoX + 3, by + 2, torsoDrawW - 6, 3, tunicHi);
      }

      // Belt & Sash Trim
      const beltY = by + Math.floor(bodyH * 0.56);
      pxRect(ctx, torsoX, beltY, torsoDrawW, 2, trim);
      pxRect(ctx, torsoX + torsoDrawW - 3, beltY, 3, 2, trimDark);
      pxRect(ctx, cx - 1, beltY, 2, 2, shadeColor(trim, 1.25)); // buckle glint!

      // Draped Mantle Cloak
      if (mantleColor) {
        const mDark = shadeColor(mantleColor, 0.70);
        const mHi = shadeColor(mantleColor, 1.24);
        if (dir === 'down') {
          pxRect(ctx, torsoX, by, 5, bodyH - 1, mantleColor);
          pxRect(ctx, torsoX, by, 2, bodyH - 2, mHi);
          pxRect(ctx, torsoX + 4, by + 2, 2, bodyH - 4, mantleColor);
          pxRect(ctx, torsoX, by + bodyH - 2, 5, 2, mDark);
        } else if (dir === 'up') {
          pxRect(ctx, torsoX + 1, by, torsoDrawW - 2, bodyH - 1, mantleColor);
          pxRect(ctx, torsoX + torsoDrawW - 4, by + 1, 3, bodyH - 2, mDark);
        } else {
          pxRect(ctx, torsoX + 2, by, torsoDrawW - 4, bodyH - 1, mantleColor);
        }
      } else if (dir === 'down') {
        pxRect(ctx, cx - 1, by, 2, 2, trim);
        pxRect(ctx, cx - 1, by + bodyH - 2, 2, 2, trim);
      }

      // Chunky Expressive Arms (swing opposite feet!)
      const aw = buildSpec.armW;
      if (dir === 'down' || dir === 'up') {
        pxRect(ctx, torsoX - aw - 1, by + step, aw + 1, 7, outline);
        pxRect(ctx, torsoX - aw, by + 1 + step, aw - 1, 3, tunicHi);
        pxRect(ctx, torsoX - aw, by + 4 + step, aw - 1, 2, skin);

        pxRect(ctx, torsoX + torsoDrawW, by - step, aw + 1, 7, outline);
        pxRect(ctx, torsoX + torsoDrawW + 1, by + 1 - step, aw - 1, 3, tunicDark);
        pxRect(ctx, torsoX + torsoDrawW + 1, by + 4 - step, aw - 1, 2, skinDark);
      } else {
        const ax = Math.floor(cx - aw / 2) + (dir === 'left' ? step : -step);
        pxRect(ctx, ax - 1, by + 1, aw + 2, 7, outline);
        pxRect(ctx, ax, by + 2, aw, 3, dir === 'left' ? tunicHi : tunicDark);
        pxRect(ctx, ax, by + 5, aw, 2, skin);
      }

      // Shepherd Staff (John the Baptist)
      if (hasStaff) {
        const sx = dir === 'left' ? torsoX - 4 : torsoX + torsoDrawW + 3;
        pxRect(ctx, sx, hy - 1, 2, 27 - bob, '#6b4423');
        pxRect(ctx, sx, hy - 1, 1, 26 - bob, '#a87444');
        pxRect(ctx, sx - 1, hy - 1, 3, 2, '#b8824d');
      }

      // Quill & parchment (Paul)
      if (isSittingWrite) {
        pxRect(ctx, torsoX + torsoDrawW + 1, by + 4, 2, 3, '#f7ebd0');
        pxRect(ctx, torsoX + torsoDrawW + 2, by + 2, 1, 3, '#fffdf5');
      }

      // Back Hair Layer
      if (hairStyle === 'long' || hairStyle === 'wavy' || hairStyle === 'headscarf') {
        const backCol = hairStyle === 'headscarf' ? trim : hairDark;
        pxRect(ctx, hx - 2, hy + 2, hw + 4, hh + 3, outline);
        pxRect(ctx, hx - 1, hy + 2, hw + 2, hh + 2, backCol);
      }

      // Bold Stylized Head
      pxRect(ctx, hx - 1, hy, hw + 2, hh, outline);
      pxRect(ctx, hx, hy - 1, hw, hh + 2, outline);
      pxRect(ctx, hx, hy, hw, hh, skin);
      pxRect(ctx, hx + 1, hy + 1, 5, 3, skinHi); // bold cheek/brow specular
      pxRect(ctx, hx + hw - 2, hy + 2, 2, hh - 2, skinDark);

      // Head / Hair Layer (including bald & shaved!)
      if (dir === 'up') {
        if (hairStyle === 'bald') {
          pxRect(ctx, hx + 2, hy + 1, 4, 2, skinHi); // smooth crown shine!
        } else if (hairStyle === 'shaved') {
          pxRect(ctx, hx, hy, hw, hh - 1, shadeColor(skin, 0.88));
          pxRect(ctx, hx + 1, hy + 1, hw - 2, 3, hairDark);
        } else {
          const topCol = hairStyle === 'headscarf' ? trim : hairColor;
          pxRect(ctx, hx, hy - 1, hw, hh + 1, topCol);
          pxRect(ctx, hx + 1, hy, hw - 4, 3, hairStyle === 'headscarf' ? shadeColor(trim, 1.2) : hairHi);
          pxRect(ctx, hx, hy + hh - 3, hw, 3, hairStyle === 'headscarf' ? trimDark : hairDark);
          if (hairStyle === 'braid') {
            pxRect(ctx, cx - 1, hy + hh - 1, 3, 6, hairColor);
            pxRect(ctx, cx, hy + hh + 3, 2, 1, trim);
          }
        }
      } else if (dir === 'down') {
        if (hairStyle === 'bald') {
          pxRect(ctx, hx + 2, hy + 1, 4, 2, skinHi); // polished scalp highlight!
        } else if (hairStyle === 'shaved') {
          pxRect(ctx, hx + 1, hy, hw - 2, 2, hairDark);
          pxRect(ctx, hx, hy + 1, 1, 3, hairDark);
          pxRect(ctx, hx + hw - 1, hy + 1, 1, 3, hairDark);
        } else if (hairStyle === 'headscarf') {
          pxRect(ctx, hx - 1, hy - 1, hw + 2, 4, outline);
          pxRect(ctx, hx, hy - 1, hw, 3, trim);
          pxRect(ctx, hx + 1, hy - 1, hw - 3, 1, shadeColor(trim, 1.25));
          pxRect(ctx, hx - 1, hy + 2, 2, 8, trimDark);
          pxRect(ctx, hx + hw - 1, hy + 2, 2, 8, trimDark);
        } else {
          pxRect(ctx, hx - 1, hy - 2, hw + 2, 4, outline);
          pxRect(ctx, hx, hy - 1, hw, 4, hairColor);
          pxRect(ctx, hx + 1, hy - 1, 6, 2, hairHi);
          pxRect(ctx, hx, hy + 2, 2, 2, hairDark);
          pxRect(ctx, hx + hw - 2, hy + 2, 2, 2, hairDark);
          if (hairStyle === 'curly') {
            pxRect(ctx, hx - 1, hy - 1, 2, 4, hairColor);
            pxRect(ctx, hx + hw - 1, hy - 1, 2, 4, hairDark);
            pxRect(ctx, hx + 3, hy - 2, 6, 2, hairHi);
          } else if (hairStyle === 'long' || hairStyle === 'wavy') {
            pxRect(ctx, hx - 1, hy + 2, 2, 8, hairColor);
            pxRect(ctx, hx + hw - 1, hy + 2, 2, 8, hairDark);
          } else if (hairStyle === 'braid') {
            pxRect(ctx, hx + hw - 2, hy + 4, 2, 7, hairColor);
            pxRect(ctx, hx + hw - 2, hy + 10, 2, 1, trim);
          }
        }

        // Bold Expressive Eyebrows (matched to hair OR custom color!)
        pxRect(ctx, hx + 2, hy + 3, 3, 1, browCol);
        pxRect(ctx, hx + hw - 5, hy + 3, 3, 1, browCol);

        // Big Expressive Battlegrounds Eyes
        pxRect(ctx, hx + 2, hy + 4, 3, 3, '#ffffff');
        pxRect(ctx, hx + 3, hy + 4, 2, 3, '#17141f');
        pxRect(ctx, hx + 3, hy + 4, 1, 1, '#ffffff');
        pxRect(ctx, hx + hw - 5, hy + 4, 3, 3, '#ffffff');
        pxRect(ctx, hx + hw - 5, hy + 4, 2, 3, '#17141f');
        pxRect(ctx, hx + hw - 5, hy + 4, 1, 1, '#ffffff');

        // Independent Sideburns Layer
        if (sideburns === 'short') {
          pxRect(ctx, hx, hy + 3, 1, 4, fHairCol);
          pxRect(ctx, hx + hw - 1, hy + 3, 1, 4, fHairDark);
        } else if (sideburns === 'full') {
          pxRect(ctx, hx, hy + 3, 2, 5, fHairCol);
          pxRect(ctx, hx + hw - 2, hy + 3, 2, 5, fHairDark);
          pxRect(ctx, hx + 1, hy + 7, 2, 2, fHairCol);
          pxRect(ctx, hx + hw - 3, hy + 7, 2, 2, fHairDark);
        }

        // Independent Beard Layer
        if (effectiveBeard === 'stubble') {
          pxRect(ctx, hx + 1, hy + 8, hw - 2, 2, shadeColor(skin, 0.72));
        } else if (effectiveBeard === 'goatee') {
          pxRect(ctx, cx - 2, hy + 8, 4, 3, fHairCol);
          pxRect(ctx, cx - 1, hy + 9, 2, 2, fHairDark);
        } else if (effectiveBeard === 'short_beard') {
          pxRect(ctx, hx + 1, hy + 7, hw - 2, 3, fHairCol);
          pxRect(ctx, hx + 2, hy + 9, hw - 4, 1, fHairDark);
        } else if (effectiveBeard === 'full_beard') {
          pxRect(ctx, hx, hy + 7, hw, 4, fHairCol);
          pxRect(ctx, hx + 1, hy + 10, hw - 2, 2, fHairDark);
        }

        // Independent Mustache Layer (drawn on top of beard mouth line!)
        if (mustache === 'trim') {
          pxRect(ctx, cx - 2, hy + 7, 4, 1, fHairCol);
        } else if (mustache === 'handlebar') {
          pxRect(ctx, cx - 3, hy + 7, 6, 1, fHairCol);
          pxRect(ctx, cx - 4, hy + 8, 2, 2, fHairCol);
          pxRect(ctx, cx + 2, hy + 8, 2, 2, fHairCol);
        } else if (mustache === 'thick') {
          pxRect(ctx, cx - 3, hy + 7, 6, 2, fHairCol);
          pxRect(ctx, cx - 2, hy + 8, 4, 1, fHairDark);
        }

        // Subtle mouth lip break if no thick mustache/full beard
        if (mustache === 'none' && effectiveBeard !== 'full_beard') {
          pxRect(ctx, cx - 1, hy + 8, 2, 1, skinDark);
        }
      } else {
        // Left / Right profile
        const fl = dir === 'left';
        const eyeX = fl ? hx + 2 : hx + hw - 5;
        if (hairStyle === 'bald') {
          pxRect(ctx, hx + 3, hy + 1, 4, 2, skinHi);
        } else if (hairStyle === 'shaved') {
          pxRect(ctx, fl ? hx + 4 : hx + 1, hy, hw - 5, 3, hairDark);
        } else if (hairStyle === 'headscarf') {
          pxRect(ctx, hx, hy - 1, hw, 4, trim);
          pxRect(ctx, fl ? hx + 5 : hx, hy + 1, 6, 8, trimDark);
        } else {
          pxRect(ctx, hx, hy - 1, hw, 4, hairColor);
          pxRect(ctx, hx + 2, hy - 1, 5, 2, hairHi);
          pxRect(ctx, fl ? hx + 7 : hx, hy + 2, 4, 6, hairColor);
        }
        pxRect(ctx, eyeX, hy + 3, 3, 1, browCol);
        pxRect(ctx, eyeX, hy + 4, 3, 3, '#17141f');
        pxRect(ctx, eyeX + 1, hy + 4, 1, 1, '#ffffff');
        if (sideburns !== 'none') {
          pxRect(ctx, fl ? hx + 5 : hx + hw - 7, hy + 3, 2, sideburns === 'full' ? 5 : 3, fHairCol);
        }
        if (effectiveBeard !== 'none' && effectiveBeard !== 'stubble') {
          pxRect(ctx, fl ? hx : hx + 4, hy + 7, 7, effectiveBeard === 'full_beard' ? 4 : 3, fHairCol);
        }
        if (mustache !== 'none') {
          pxRect(ctx, fl ? hx : hx + hw - 4, hy + 7, 4, mustache === 'thick' ? 2 : 1, fHairCol);
        }
      }

      sprites[dir].push(c);
    }
  }
  return sprites;
}

export function bakeNPCSprites() {
  return {
    jesus: bakeCharacterSprites({
      age: 'adult',
      gender: 'male',
      skin: '#d9a477',
      hairColor: '#5c3821',
      hairStyle: 'long',
      tunic: '#f2ead7',
      trim: '#b84b3e',
      mantleColor: '#9e3832',
      hasBeard: true,
      beardColor: '#4f2e1a',
      hasHalo: true,
    }),
    paul: bakeCharacterSprites({
      age: 'adult',
      gender: 'male',
      skin: '#cf9b72',
      hairColor: '#4a4340',
      hairStyle: 'short',
      tunic: '#7d684c',
      trim: '#c9a86b',
      mantleColor: '#662b38',
      hasBeard: true,
      beardColor: '#59514d',
      isSittingWrite: true,
    }),
    john_baptist: bakeCharacterSprites({
      age: 'adult',
      gender: 'male',
      skin: '#bd8559',
      hairColor: '#2e2118',
      hairStyle: 'curly',
      tunic: '#8a6239',
      trim: '#4a2e17',
      mantleColor: '#6e4b28',
      hasBeard: true,
      beardColor: '#261a13',
      hasStaff: true,
    }),
    peter: bakeCharacterSprites({
      age: 'adult',
      gender: 'male',
      skin: '#c99267',
      hairColor: '#5e5652',
      hairStyle: 'short',
      tunic: '#356896',
      trim: '#c7a465',
      mantleColor: '#9c7849',
      hasBeard: true,
      beardColor: '#6e6661',
    }),
    apostle_john: bakeCharacterSprites({
      age: 'adult',
      gender: 'male',
      skin: '#dbab84',
      hairColor: '#5c3a24',
      hairStyle: 'wavy',
      tunic: '#3a7a69',
      trim: '#e0bc67',
      mantleColor: '#b58843',
      hasBeard: false,
    }),
  };
}
