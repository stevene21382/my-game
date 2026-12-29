// =====================================================================
//  STRAIGHT & NARROW — Expanded 52×36 Overworld, Landmarks & Pathfinding
//  Features weighted random roaming for Jesus & Olive Grove walk trail
// =====================================================================

export const MAP_W = 52;
export const MAP_H = 36;

// Tile codes
export const T = {
  GRASS: 0,
  HILL: 1,
  FOREST: 2,
  FLOWER: 3,
  DIRT: 4,
  COBBLE: 5,
  SAND: 6,
  FLAGSTONE: 7,
  PRISON_FLOOR: 8,
  WALL_TOP: 9,
  WALL_FRONT: 10,
  ARCH: 11,
  CLIFF: 12,
  RIVER: 13,
  LAKE: 14,
  BRIDGE_H: 15,
  BRIDGE_V: 16,
  PIER_H: 17,
};

const SOLID_TILES = new Set([
  T.WALL_TOP,
  T.WALL_FRONT,
  T.CLIFF,
  T.RIVER,
  T.LAKE,
]);

export function createWorld() {
  const tiles = Array.from({ length: MAP_H }, () => new Array(MAP_W).fill(T.GRASS));
  const blocked = Array.from({ length: MAP_H }, () => new Array(MAP_W).fill(false));
  const props = [];
  const cellBars = [];
  const tallGrass = [];
  const lights = [];
  const sunShafts = [];

  const setRect = (x1, y1, x2, y2, type) => {
    for (let y = Math.max(0, y1); y <= Math.min(MAP_H - 1, y2); y++) {
      for (let x = Math.max(0, x1); x <= Math.min(MAP_W - 1, x2); x++) {
        tiles[y][x] = type;
      }
    }
  };

  const drawPath = (points, type, width = 1) => {
    for (let i = 0; i < points.length - 1; i++) {
      let [x, y] = points[i];
      const [tx, ty] = points[i + 1];
      while (x !== tx || y !== ty) {
        for (let dy = 0; dy < width; dy++) {
          for (let dx = 0; dx < width; dx++) {
            const px = x + dx;
            const py = y + dy;
            if (px >= 0 && px < MAP_W && py >= 0 && py < MAP_H) {
              tiles[py][px] = type;
            }
          }
        }
        if (x !== tx) x += x < tx ? 1 : -1;
        else if (y !== ty) y += y < ty ? 1 : -1;
      }
      for (let dy = 0; dy < width; dy++) {
        for (let dx = 0; dx < width; dx++) {
          if (tx + dx < MAP_W && ty + dy < MAP_H) tiles[ty + dy][tx + dx] = type;
        }
      }
    }
  };

  const blockCell = (tx, ty) => {
    if (tx >= 0 && tx < MAP_W && ty >= 0 && ty < MAP_H) blocked[ty][tx] = true;
  };

  const addProp = (type, tx, ty, opts = {}) => {
    const {
      solidCells = [],
      ox = 0,
      oy = 0,
      sortOffset = 14,
      above = false,
      sway = false,
    } = opts;
    for (const [sx, sy] of solidCells) blockCell(sx, sy);
    props.push({
      type,
      tx,
      ty,
      ox,
      oy,
      sortY: ty * 16 + sortOffset,
      above,
      sway,
      phase: (tx * 1.7 + ty * 2.3) % 6.28,
    });
  };

  // ---- 1) Base Biome Regions ----
  // Expanded Olive Hillsides & Southern Olive Fields
  setRect(1, 14, 24, 34, T.HILL);
  for (let x = 2; x <= 7; x++) tiles[25][x] = T.CLIFF;
  for (let x = 13; x <= 18; x++) tiles[33][x] = T.CLIFF;
  for (let x = 1; x <= 5; x++) tiles[15][x] = T.CLIFF;

  // Expanded Wilderness Forest Floor (Northeast)
  setRect(25, 0, 51, 15, T.FOREST);
  tiles[14][25] = T.GRASS; tiles[15][25] = T.GRASS;

  // Wildflower meadow accents across expanded hills & plains
  const flowerCoords = [
    [6, 13], [7, 13], [14, 12], [15, 13], [22, 11], [23, 12],
    [4, 20], [5, 21], [12, 19], [14, 21], [18, 24], [19, 25],
    [25, 19], [23, 24], [24, 26], [19, 9], [20, 10],
    [8, 29], [10, 30], [15, 28], [18, 30], [22, 31], [4, 28],
    [29, 29], [30, 32], [44, 6], [46, 10], [43, 12],
  ];
  for (const [fx, fy] of flowerCoords) {
    if (fy < MAP_H && fx < MAP_W && (tiles[fy][fx] === T.GRASS || tiles[fy][fx] === T.HILL || tiles[fy][fx] === T.FOREST)) {
      tiles[fy][fx] = T.FLOWER;
    }
  }

  // ---- 2) Rushing Wilderness River & Expanded Sea of Galilee Lake ----
  const riverPath = [
    [35, 0], [36, 0], [37, 0],
    [35, 1], [36, 1], [37, 1],
    [35, 2], [36, 2], [37, 2],
    [36, 3], [37, 3], [38, 3],
    [36, 4], [37, 4], [38, 4],
    [35, 5], [36, 5], [37, 5],
    [35, 6], [36, 6], [37, 6],
    [34, 7], [35, 7], [36, 7],
    [34, 8], [35, 8], [36, 8],
    [34, 9], [35, 9], [36, 9],
    [35, 10], [36, 10], [37, 10],
    [35, 11], [36, 11], [37, 11],
    [35, 12], [36, 12], [37, 12],
    [34, 13], [35, 13], [36, 13], [37, 13],
    [34, 14], [35, 14], [36, 14], [37, 14],
    [34, 15], [35, 15], [36, 15], [37, 15], [38, 15],
    [34, 16], [35, 16], [36, 16], [37, 16], [38, 16], [39, 16],
  ];
  for (const [rx, ry] of riverPath) tiles[ry][rx] = T.RIVER;

  // Sea of Galilee (Expanded Southeast shimmering lake)
  for (let y = 17; y < MAP_H; y++) {
    for (let x = 32; x < MAP_W; x++) {
      const curve = y < 21 ? 34 - Math.floor((y - 17) * 0.5) : y > 29 ? 33 + Math.floor((y - 29) * 0.7) : 33;
      if (x >= curve) tiles[y][x] = T.LAKE;
    }
  }
  for (let y = 19; y <= 25; y++) tiles[y][33] = T.LAKE;

  // Sandy beach ring along lakeside campfire & riverbanks
  for (let y = 1; y < MAP_H; y++) {
    for (let x = 26; x < MAP_W; x++) {
      if (tiles[y][x] === T.LAKE || tiles[y][x] === T.RIVER) continue;
      const nearWater =
        (x + 1 < MAP_W && (tiles[y][x + 1] === T.LAKE || tiles[y][x + 1] === T.RIVER)) ||
        (x - 1 >= 0 && (tiles[y][x - 1] === T.LAKE || tiles[y][x - 1] === T.RIVER)) ||
        (y + 1 < MAP_H && tiles[y + 1][x] === T.LAKE) ||
        (y - 1 >= 0 && tiles[y - 1][x] === T.LAKE);
      if (nearWater) tiles[y][x] = T.SAND;
    }
  }
  // Wide cozy sandy beach clearing for the Campfire & Apostles
  setRect(26, 20, 32, 26, T.SAND);
  tiles[20][26] = T.GRASS; tiles[26][26] = T.GRASS;

  // Wooden footbridge crossing the rushing river near John the Baptist
  for (let x = 33; x <= 37; x++) {
    tiles[8][x] = T.BRIDGE_H;
    tiles[9][x] = T.BRIDGE_H;
  }

  // Wooden fishing pier jutting into the Sea of Galilee
  for (let x = 32; x <= 36; x++) tiles[21][x] = T.PIER_H;

  // ---- 3) Roman Prison (Stone Fortress in Northwest) ----
  setRect(3, 2, 13, 9, T.FLAGSTONE);
  setRect(4, 3, 12, 6, T.PRISON_FLOOR);
  for (let x = 3; x <= 13; x++) {
    tiles[2][x] = T.WALL_TOP;
    tiles[3][x] = T.WALL_FRONT;
  }
  for (let y = 2; y <= 9; y++) {
    tiles[y][3] = T.WALL_TOP;
    tiles[y][13] = T.WALL_TOP;
  }
  for (let x = 3; x <= 13; x++) tiles[9][x] = T.WALL_FRONT;
  tiles[9][8] = T.ARCH;
  tiles[8][3] = T.WALL_FRONT;
  tiles[8][13] = T.WALL_FRONT;

  for (let x = 4; x <= 12; x++) {
    cellBars.push({ tx: x, ty: 6 });
    blockCell(x, 6);
  }
  blockCell(4, 4); blockCell(5, 4);
  blockCell(10, 4); blockCell(11, 4); blockCell(12, 4);
  blockCell(7, 4); blockCell(8, 4);

  // ---- 4) Connected Cobblestone, Country Dirt & Olive Grove Walk Roads ----
  setRect(15, 13, 20, 16, T.COBBLE);
  drawPath([[8, 10], [8, 14], [15, 14]], T.COBBLE, 2);
  drawPath([[15, 16], [15, 22], [9, 22], [9, 15]], T.DIRT, 2);
  drawPath([[20, 14], [25, 14], [25, 8], [32, 8]], T.DIRT, 2);
  drawPath([[19, 16], [19, 22], [26, 22]], T.COBBLE, 2);
  // Expanded Olive Grove Walk scenic south trail!
  drawPath([[15, 23], [15, 28], [21, 28], [21, 31], [9, 31], [9, 27], [15, 27]], T.DIRT, 2);
  // Trail east of river bridge into deep woods (John the Baptist's woodland area!)
  drawPath([[38, 8], [43, 8], [43, 5]], T.DIRT, 1);
  drawPath([[41, 8], [41, 10], [43, 10]], T.DIRT, 1);
  // Southern coastal lane overlooking Sea of Galilee
  drawPath([[26, 23], [26, 29], [31, 29]], T.DIRT, 1);
  // Winding country lane to Mary's Southwest House
  drawPath([[9, 31], [5, 31]], T.DIRT, 2);

  // ---- 5) Decorative Props & Landmarks ----
  addProp('banner', 6, 9, { ox: 2, oy: -4, sortOffset: 16 });
  addProp('banner', 10, 9, { ox: 2, oy: -4, sortOffset: 16 });
  addProp('brazier', 6, 10, { ox: 0, oy: -8, sortOffset: 12, solidCells: [[6, 10]] });
  addProp('brazier', 10, 10, { ox: 0, oy: -8, sortOffset: 12, solidCells: [[10, 10]] });
  addProp('brazier', 4, 8, { ox: 0, oy: -8, sortOffset: 12, solidCells: [[4, 8]] });
  addProp('brazier', 12, 8, { ox: 0, oy: -8, sortOffset: 12, solidCells: [[12, 8]] });
  addProp('scrollDesk', 7, 5, { ox: 4, oy: -2, sortOffset: 11, solidCells: [[7, 5], [8, 5]] });
  addProp('scrollPile', 5, 4, { ox: 0, oy: 0, sortOffset: 8 });
  addProp('scrollPile', 11, 5, { ox: 0, oy: 2, sortOffset: 10 });
  addProp('jar', 12, 7, { ox: 2, oy: 0, sortOffset: 10, solidCells: [[12, 7]] });

  lights.push({ x: 6 * 16 + 8, y: 10 * 16 + 2, radius: 52, color: 'rgba(255, 165, 65, 0.35)', flicker: 1 });
  lights.push({ x: 10 * 16 + 8, y: 10 * 16 + 2, radius: 52, color: 'rgba(255, 165, 65, 0.35)', flicker: 1.2 });
  lights.push({ x: 4 * 16 + 8, y: 8 * 16 + 2, radius: 46, color: 'rgba(255, 160, 55, 0.38)', flicker: 0.9 });
  lights.push({ x: 12 * 16 + 8, y: 8 * 16 + 2, radius: 46, color: 'rgba(255, 160, 55, 0.38)', flicker: 1.1 });
  lights.push({ x: 8 * 16 + 6, y: 5 * 16 + 2, radius: 56, color: 'rgba(255, 200, 95, 0.42)', flicker: 0.7 });

  // Central Crossroads Well & Signpost
  addProp('well', 17, 13, { ox: -4, oy: -10, sortOffset: 14, solidCells: [[17, 13], [18, 13]] });
  addProp('signpost', 14, 12, { ox: 0, oy: -4, sortOffset: 12, solidCells: [[14, 12]] });

  // Galilean Lakeside Village Cottages
  addProp('houseClay', 21, 16, { ox: -8, oy: -38, sortOffset: 14, solidCells: [[21, 15], [22, 15], [23, 15], [21, 16], [22, 16], [23, 16]] });
  addProp('houseBlue', 27, 15, { ox: -8, oy: -38, sortOffset: 14, solidCells: [[27, 14], [28, 14], [29, 14], [27, 15], [28, 15], [29, 15]] });
  lights.push({ x: 23 * 16 + 2, y: 15 * 16 + 10, radius: 42, color: 'rgba(255, 215, 115, 0.34)', flicker: 0.4 });
  lights.push({ x: 29 * 16 + 2, y: 14 * 16 + 10, radius: 42, color: 'rgba(255, 215, 115, 0.34)', flicker: 0.5 });

  // Campfire Scene (Peter & John)
  addProp('jar', 24, 17, { ox: 0, oy: 0, sortOffset: 10, solidCells: [[24, 17]] });
  addProp('jar', 30, 16, { ox: 2, oy: 0, sortOffset: 10, solidCells: [[30, 16]] });
  addProp('campfire', 28, 23, { ox: -4, oy: -6, sortOffset: 12, solidCells: [[28, 23]] });
  addProp('logBench', 27, 24, { ox: -2, oy: 2, sortOffset: 10, solidCells: [[27, 24]] });
  addProp('logBench', 29, 24, { ox: -2, oy: 2, sortOffset: 10, solidCells: [[29, 24]] });
  lights.push({ x: 28 * 16 + 8, y: 23 * 16 + 8, radius: 86, color: 'rgba(255, 155, 50, 0.48)', flicker: 1.4 });

  // Bobbing Boat & Lily Pads
  addProp('boat', 36, 22, { ox: 0, oy: -2, sortOffset: 12 });
  const lilies = [[35, 19], [38, 20], [40, 24], [36, 26], [42, 20], [44, 28], [39, 30], [47, 25]];
  for (const [lx, ly] of lilies) addProp('lilyPad', lx, ly, { sortOffset: -6 });

  // Dense Wilderness Forest Trees (Northeast expanded!)
  const forestTreeCoords = [
    [25, 1], [27, 1], [29, 1], [31, 1], [32, 3], [26, 3], [28, 3], [30, 3],
    [25, 5], [27, 5], [29, 5], [40, 1], [42, 1], [45, 1], [48, 2],
    [39, 3], [41, 3], [44, 3], [47, 4], [49, 6],
    [39, 5], [41, 5], [45, 6], [48, 8],
    [39, 11], [41, 11], [44, 11], [47, 12], [50, 11],
    [27, 11], [29, 11], [31, 12], [32, 14], [41, 13], [39, 13], [46, 14],
    // Northern border behind prison
    [15, 1], [17, 1], [19, 1], [21, 1], [23, 2], [16, 4], [18, 5], [21, 5],
    [23, 6], [1, 1], [1, 4], [1, 7], [1, 10],
  ];
  for (let i = 0; i < forestTreeCoords.length; i++) {
    const [tx, ty] = forestTreeCoords[i];
    if (tx >= MAP_W || ty >= MAP_H) continue;
    const kind = i % 3 === 0 ? 'forestTreeDark' : 'forestTree';
    addProp(kind, tx, ty, { ox: -8, oy: -24, sortOffset: 12, solidCells: [[tx, ty]], sway: true });
  }
  addProp('fallenLog', 28, 7, { ox: -4, oy: 2, sortOffset: 10, solidCells: [[28, 7], [29, 7]] });
  addProp('rock', 32, 6, { sortOffset: 10, solidCells: [[32, 6]] });
  addProp('rock', 33, 11, { sortOffset: 10, solidCells: [[33, 11]] });

  // Southwest House — Home of Mary, Mother of Jesus
  addProp('houseClay', 2, 29, { ox: -8, oy: -38, sortOffset: 14, solidCells: [[2, 28], [3, 28], [4, 28], [2, 29], [3, 29], [4, 29]] });
  lights.push({ x: 4 * 16 + 4, y: 29 * 16 + 8, radius: 52, color: 'rgba(255, 212, 118, 0.42)', flicker: 0.4 });
  addProp('jar', 5, 30, { ox: 0, oy: 0, sortOffset: 10, solidCells: [[5, 30]] });

  // Silvery-Green Olive Groves across expanded Hillsides & Southern Olive Fields!
  const oliveCoords = [
    [2, 16], [4, 18], [6, 16], [3, 21], [5, 23], [2, 27],
    [8, 25], [11, 25], [13, 25], [18, 25], [21, 25], [24, 27],
    [7, 33], [11, 33], [16, 33], [20, 33], [24, 33],
    [12, 18], [23, 29], [20, 9], [16, 8], [28, 32], [25, 31],
  ];
  for (let i = 0; i < oliveCoords.length; i++) {
    const [tx, ty] = oliveCoords[i];
    if (tx >= MAP_W || ty >= MAP_H) continue;
    addProp(i % 2 === 0 ? 'oliveTree' : 'oliveTreeAlt', tx, ty, {
      ox: -6, oy: -20, sortOffset: 12, solidCells: [[tx, ty]], sway: true,
    });
  }

  // Bushes
  const bushes = [
    [12, 12, true], [13, 11, false], [19, 11, true], [23, 10, false],
    [26, 10, true], [30, 10, false], [4, 14, true], [6, 20, true],
    [13, 24, true], [21, 20, true], [25, 25, true], [3, 24, false],
    [11, 16, false], [19, 18, true], [30, 17, false], [29, 27, true],
    [12, 29, true], [18, 29, true], [23, 32, false], [43, 9, true],
  ];
  for (const [bx, by, fl] of bushes) {
    if (bx < MAP_W && by < MAP_H && tiles[by][bx] !== T.RIVER && tiles[by][bx] !== T.LAKE && tiles[by][bx] !== T.COBBLE && tiles[by][bx] !== T.DIRT) {
      addProp(fl ? 'flowerBush' : 'bush', bx, by, { sortOffset: 10, solidCells: [[bx, by]] });
    }
  }

  const grassCoords = [
    [5, 12], [6, 11], [11, 13], [13, 16], [18, 18], [17, 20], [10, 20], [7, 22],
    [12, 23], [21, 23], [22, 25], [27, 19], [30, 6], [28, 12], [22, 8], [19, 6],
    [4, 23], [16, 10], [20, 12], [24, 12], [39, 9], [40, 10], [13, 30], [17, 30],
    [6, 28], [22, 30], [27, 31],
  ];
  for (let i = 0; i < grassCoords.length; i++) {
    const [gx, gy] = grassCoords[i];
    tallGrass.push({ tx: gx, ty: gy, phase: i * 0.9 });
  }

  // Dappled Sunlight Shafts
  sunShafts.push({ x: 27 * 16, y: 2 * 16, w: 60, h: 150, alpha: 0.11 });
  sunShafts.push({ x: 33 * 16, y: 3 * 16, w: 72, h: 165, alpha: 0.13 });
  sunShafts.push({ x: 7 * 16, y: 15 * 16, w: 80, h: 145, alpha: 0.09 });
  sunShafts.push({ x: 15 * 16, y: 14 * 16, w: 92, h: 130, alpha: 0.08 });
  sunShafts.push({ x: 27 * 16, y: 19 * 16, w: 78, h: 120, alpha: 0.09 });
  sunShafts.push({ x: 12 * 16, y: 26 * 16, w: 96, h: 130, alpha: 0.13 }); // warm Olive Grove Walk!

  // Ensure John's east-woods talk spot & Mary's porch stay spacious
  blocked[8][40] = false;
  blocked[8][41] = false;
  blocked[31][5] = false;
  blocked[31][6] = false;

  const landmarks = {
    prison: {
      id: 'prison',
      name: 'Roman Prison',
      sub: 'Stone Fortress',
      tx: 8,
      ty: 7,
      npcId: 'paul',
      labelX: 8.5 * 16,
      labelY: 2.3 * 16,
    },
    forest: {
      id: 'forest',
      name: 'East Woods',
      sub: 'John the Baptist',
      tx: 40,
      ty: 8,
      npcId: 'john_baptist',
      labelX: 41.5 * 16,
      labelY: 6.2 * 16,
    },
    campfire: {
      id: 'campfire',
      name: 'Lakeside Campfire',
      sub: 'Galilee Village',
      tx: 28,
      ty: 21,
      npcId: 'apostles',
      labelX: 28.5 * 16,
      labelY: 19.3 * 16,
    },
    hills: {
      id: 'hills',
      name: 'Olive Fields',
      sub: 'Open Roads',
      tx: 15,
      ty: 28,
      npcId: 'jesus',
      labelX: 15 * 16,
      labelY: 29.5 * 16,
    },
    mary: {
      id: 'mary',
      name: 'Mary’s House',
      sub: 'Southwest Grove',
      tx: 6,
      ty: 31,
      npcId: 'mary',
      labelX: 4.5 * 16,
      labelY: 28.0 * 16,
    },
  };

  // Ambient NPC map-edge routes (spawn off-screen edge -> walk roads -> recycle!)
  const ambientRoutes = [
    [{ tx: 1, ty: 14 }, { tx: 9, ty: 14 }, { tx: 16, ty: 15 }, { tx: 25, ty: 14 }, { tx: 25, ty: 8 }, { tx: 39, ty: 8 }, { tx: 50, ty: 8 }],
    [{ tx: 16, ty: 35 }, { tx: 15, ty: 29 }, { tx: 15, ty: 22 }, { tx: 19, ty: 22 }, { tx: 26, ty: 22 }, { tx: 26, ty: 29 }, { tx: 31, ty: 35 }],
    [{ tx: 8, ty: 12 }, { tx: 8, ty: 14 }, { tx: 15, ty: 14 }, { tx: 19, ty: 15 }, { tx: 19, ty: 22 }, { tx: 26, ty: 22 }, { tx: 26, ty: 16 }],
    [{ tx: 50, ty: 8 }, { tx: 42, ty: 8 }, { tx: 33, ty: 8 }, { tx: 25, ty: 8 }, { tx: 25, ty: 14 }, { tx: 15, ty: 14 }, { tx: 1, ty: 14 }],
  ];

  // Weighted Random Roaming Waypoints for Jesus across roads, meadows & olive fields!
  const jesusWaypoints = [
    { tx: 16, ty: 15, weight: 2.4 }, // central crossroads
    { tx: 19, ty: 15, weight: 2.2 }, // east plaza
    { tx: 13, ty: 14, weight: 2.0 }, // west plaza
    { tx: 9, ty: 14, weight: 1.6 },  // fortress approach road
    { tx: 9, ty: 17, weight: 1.4 },  // upper olive lane
    { tx: 9, ty: 21, weight: 1.6 },  // hillside bend
    { tx: 12, ty: 22, weight: 1.8 }, // olive road
    { tx: 16, ty: 22, weight: 2.0 }, // lower crossroads
    { tx: 19, ty: 21, weight: 1.8 }, // village path
    { tx: 23, ty: 22, weight: 1.5 }, // near lakeside
    { tx: 15, ty: 27, weight: 1.9 }, // olive grove entrance
    { tx: 15, ty: 29, weight: 1.7 }, // central olive field
    { tx: 10, ty: 28, weight: 1.4 }, // west olive grove
    { tx: 10, ty: 31, weight: 1.2 }, // south-west terrace
    { tx: 15, ty: 31, weight: 1.5 }, // south olive trail
    { tx: 21, ty: 30, weight: 1.4 }, // east olive field
    { tx: 25, ty: 14, weight: 1.3 }, // road to river
    { tx: 25, ty: 10, weight: 1.0 }, // forest edge overlook
  ];

  // Scenic trail for the guided Olive Grove Walk!
  const oliveWalkTrail = [
    { tx: 15, ty: 27 },
    { tx: 15, ty: 29 },
    { tx: 19, ty: 30 },
    { tx: 21, ty: 31 },
    { tx: 16, ty: 31 },
    { tx: 10, ty: 31 },
    { tx: 9, ty: 28 },
    { tx: 15, ty: 27 },
  ];

  const npcs = [
    {
      id: 'jesus',
      personaId: 'jesus',
      name: 'Jesus',
      spriteKey: 'jesus',
      x: 16 * 16 + 8,
      y: 16 * 16 + 8,
      dir: 'down',
      speed: 25,
      wanders: true,
      waypoints: jesusWaypoints,
      currentWpIdx: 0,
      targetWpIdx: 1,
      roamPath: [],
      pauseTimer: 0.8,
      talking: false,
      animTime: 0,
    },
    {
      id: 'paul',
      personaId: 'paul',
      name: 'Paul',
      spriteKey: 'paul',
      x: 8 * 16 + 4,
      y: 4 * 16 + 10,
      dir: 'down',
      speed: 0,
      wanders: false,
      talking: false,
      animTime: 0,
      inCell: true,
      talkTile: { tx: 8, ty: 7 },
    },
    {
      id: 'john_baptist',
      personaId: 'john_baptist',
      name: 'John the Baptist',
      spriteKey: 'john_baptist',
      x: 41 * 16 + 8,
      y: 8 * 16 + 8,
      dir: 'left',
      speed: 19,
      wanders: true,
      waypoints: [
        { tx: 40, ty: 8, weight: 2.0 },
        { tx: 42, ty: 8, weight: 1.8 },
        { tx: 43, ty: 6, weight: 1.2 },
        { tx: 41, ty: 10, weight: 1.5 },
        { tx: 43, ty: 10, weight: 1.1 },
      ],
      currentWpIdx: 0,
      targetWpIdx: 1,
      roamPath: [],
      pauseTimer: 2.2,
      talking: false,
      animTime: 0,
      talkTile: { tx: 40, ty: 8 },
    },
    {
      id: 'mary',
      personaId: 'mary',
      name: 'Mary',
      spriteKey: 'mary',
      x: 5 * 16 + 8,
      y: 31 * 16 + 4,
      dir: 'right',
      speed: 0,
      wanders: false,
      talking: false,
      animTime: 0,
      talkTile: { tx: 6, ty: 31 },
    },
    {
      id: 'peter',
      personaId: 'apostles',
      name: 'Peter',
      spriteKey: 'peter',
      x: 27 * 16 + 6,
      y: 22 * 16 + 6,
      dir: 'down',
      speed: 0,
      wanders: false,
      talking: false,
      animTime: 0,
      talkTile: { tx: 28, ty: 21 },
    },
    {
      id: 'apostle_john',
      personaId: 'apostles',
      name: 'John',
      spriteKey: 'apostle_john',
      x: 29 * 16 + 10,
      y: 22 * 16 + 6,
      dir: 'left',
      speed: 0,
      wanders: false,
      talking: false,
      animTime: 0,
      talkTile: { tx: 28, ty: 21 },
    },
  ];

  const isWalkable = (tx, ty) => {
    if (tx < 0 || tx >= MAP_W || ty < 0 || ty >= MAP_H) return false;
    if (SOLID_TILES.has(tiles[ty][tx])) return false;
    if (blocked[ty][tx]) return false;
    return true;
  };

  // Weighted random selector (avoids picking the exact same waypoint consecutively!)
  const pickNextJesusWaypoint = (excludeIdx) => {
    const candidates = jesusWaypoints
      .map((wp, idx) => ({ wp, idx }))
      .filter(({ wp, idx }) => idx !== excludeIdx && isWalkable(wp.tx, wp.ty));
    if (!candidates.length) return 0;
    const total = candidates.reduce((acc, c) => acc + c.wp.weight, 0);
    let r = Math.random() * total;
    for (const c of candidates) {
      r -= c.wp.weight;
      if (r <= 0) return c.idx;
    }
    return candidates[0].idx;
  };

  const getRegionAt = (x, y) => {
    const tx = Math.floor(x / 16);
    const ty = Math.floor(y / 16);
    if (tx <= 14 && ty <= 11) return 'Roman Prison — Stone Fortress';
    if (tx >= 25 && ty <= 15) return 'Wilderness Forest & East Woods';
    if (tx >= 22 && ty >= 16) return 'Lakeside Village & Campfire';
    if (tx <= 8 && ty >= 27) return 'Mary’s Home — Southwest Olive Grove';
    if (ty >= 24) return 'Southern Olive Fields';
    return 'Open Roads & Olive Hillsides';
  };

  return {
    tiles,
    blocked,
    props,
    cellBars,
    tallGrass,
    lights,
    sunShafts,
    landmarks,
    npcs,
    jesusWaypoints,
    oliveWalkTrail,
    ambientRoutes,
    pickNextJesusWaypoint,
    isWalkable,
    getRegionAt,
  };
}

// ---------------------------------------------------------------------
//  A* PATHFINDING — Finds clean walkable path across expanded tile grid
// ---------------------------------------------------------------------
export function findPath(world, startTx, startTy, goalTx, goalTy) {
  startTx = Math.max(0, Math.min(MAP_W - 1, Math.round(startTx)));
  startTy = Math.max(0, Math.min(MAP_H - 1, Math.round(startTy)));
  goalTx = Math.max(0, Math.min(MAP_W - 1, Math.round(goalTx)));
  goalTy = Math.max(0, Math.min(MAP_H - 1, Math.round(goalTy)));

  if (!world.isWalkable(goalTx, goalTy)) {
    let best = null;
    let bestD = Infinity;
    for (let r = 1; r <= 4 && !best; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const nx = goalTx + dx;
          const ny = goalTy + dy;
          if (world.isWalkable(nx, ny)) {
            const d = Math.hypot(nx - startTx, ny - startTy) + Math.hypot(dx, dy) * 1.4;
            if (d < bestD) {
              bestD = d;
              best = [nx, ny];
            }
          }
        }
      }
    }
    if (!best) return [];
    [goalTx, goalTy] = best;
  }

  if (startTx === goalTx && startTy === goalTy) return [];

  const key = (x, y) => y * MAP_W + x;
  const open = [key(startTx, startTy)];
  const openSet = new Set(open);
  const cameFrom = new Map();
  const gScore = new Map([[key(startTx, startTy), 0]]);
  const h = (x, y) => Math.abs(x - goalTx) + Math.abs(y - goalTy);
  const fScore = new Map([[key(startTx, startTy), h(startTx, startTy)]]);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  let iterations = 0;
  while (open.length > 0 && iterations++ < 2400) {
    let bestIdx = 0;
    let bestF = fScore.get(open[0]) ?? Infinity;
    for (let i = 1; i < open.length; i++) {
      const f = fScore.get(open[i]) ?? Infinity;
      if (f < bestF) {
        bestF = f;
        bestIdx = i;
      }
    }
    const curr = open.splice(bestIdx, 1)[0];
    openSet.delete(curr);
    const cx = curr % MAP_W;
    const cy = Math.floor(curr / MAP_W);

    if (cx === goalTx && cy === goalTy) {
      const path = [];
      let k = curr;
      while (cameFrom.has(k)) {
        const px = k % MAP_W;
        const py = Math.floor(k / MAP_W);
        path.push({ tx: px, ty: py, x: px * 16 + 8, y: py * 16 + 8 });
        k = cameFrom.get(k);
      }
      path.reverse();
      return path;
    }

    const cg = gScore.get(curr) ?? Infinity;
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (!world.isWalkable(nx, ny)) continue;
      const nk = key(nx, ny);
      const t = world.tiles[ny][nx];
      const stepCost = (t === T.COBBLE || t === T.DIRT || t === T.BRIDGE_H) ? 0.85 : 1.0;
      const tentative = cg + stepCost;
      if (tentative < (gScore.get(nk) ?? Infinity)) {
        cameFrom.set(nk, curr);
        gScore.set(nk, tentative);
        fScore.set(nk, tentative + h(nx, ny));
        if (!openSet.has(nk)) {
          open.push(nk);
          openSet.add(nk);
        }
      }
    }
  }
  return [];
}
