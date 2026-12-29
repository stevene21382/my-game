// =====================================================================
//  STRAIGHT & NARROW — Stylized Three.js Toon-Shaded 3D Engine
//  - Real 3-step cel/toon shading (MeshToonMaterial + DataTexture map)
//  - Bold dark inverted-hull outlines (Wind Waker / Battlegrounds style)
//  - Soft PCF shadows + warm campfire/brazier point lights + sunbeams
//  - 3D Weather particles (clear dust/fireflies, rain+splashes, wind leaves)
//  - Modular WWE 2K Battlegrounds-style 3D character layers
// =====================================================================

import * as THREE from 'https://esm.run/three@0.170.0';
import { MAP_W, MAP_H, T } from './world.js';
import { TILE } from './sprites.js';

const UNIT = 1; // 1 tile = 1 Three.js world unit (x: 0..44, z: 0..30)
const INK_COLOR = 0x1a1318;

// Build a crisp 3-step cel shading gradient map
function makeToonGradientMap() {
  const data = new Uint8Array([
    82, 82, 82, 255,
    176, 176, 176, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

const SHARED_GRAD = makeToonGradientMap();

function toonMat(color, opts = {}) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: SHARED_GRAD,
    ...opts,
  });
}

function outlineMat(color = INK_COLOR) {
  return new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
  });
}

function addOutline(mesh, scale = 1.07, color = INK_COLOR) {
  const o = new THREE.Mesh(mesh.geometry, outlineMat(color));
  o.scale.multiplyScalar(scale);
  o.castShadow = false;
  o.receiveShadow = false;
  mesh.add(o);
  return o;
}

function hexToInt(hex, fallback = 0x888888) {
  if (typeof hex !== 'string' || !hex.startsWith('#')) return fallback;
  const n = parseInt(hex.slice(1), 16);
  return Number.isFinite(n) ? n : fallback;
}

function to3D(lx, ly) {
  return { x: lx / TILE, z: ly / TILE };
}

// ---------------------------------------------------------------------
//  MODULAR BATTLEGROUNDS-STYLE 3D CHARACTER BUILDER
//  Supports: build (kid/slim/adult/broad/heavy), gender, skin, hairStyle
//  (including bald/shaved), sideburns, mustache, beard, matchBrows/eyebrowColor,
//  tunic, trim, mantle, staff, halo, writing scroll!
// ---------------------------------------------------------------------
export function buildBattlegroundsCharacter(cfg = {}) {
  const build = cfg.build || (cfg.age === 'kid' ? 'kid' : 'adult');
  const gender = cfg.gender || 'male';
  const skin = hexToInt(cfg.skin, 0xe5b892);
  const hairCol = hexToInt(cfg.hairColor, 0x6b3e24);
  const browCol = cfg.matchBrows === false && cfg.eyebrowColor
    ? hexToInt(cfg.eyebrowColor, hairCol)
    : hairCol;
  const fHairCol = hexToInt(cfg.beardColor || cfg.hairColor, hairCol);
  const tunicCol = hexToInt(cfg.tunic, 0x3f8a4e);
  const trimCol = hexToInt(cfg.trim, 0xe0b84c);
  const mantleCol = cfg.mantleColor ? hexToInt(cfg.mantleColor, null) : null;
  const hairStyle = cfg.hairStyle || 'short';
  const sideburns = cfg.sideburns || 'none';
  const mustache = cfg.mustache || 'none';
  const beardStyle = cfg.beard || (cfg.hasBeard ? 'short_beard' : 'none');

  const spec = {
    kid:   { scale: 0.78, torsoW: 0.62, torsoD: 0.44, torsoH: 0.66, headR: 0.36, legH: 0.30, armW: 0.17 },
    slim:  { scale: 0.96, torsoW: 0.60, torsoD: 0.40, torsoH: 0.80, headR: 0.31, legH: 0.40, armW: 0.16 },
    adult: { scale: 1.00, torsoW: 0.70, torsoD: 0.48, torsoH: 0.82, headR: 0.32, legH: 0.40, armW: 0.19 },
    broad: { scale: 1.06, torsoW: 0.88, torsoD: 0.56, torsoH: 0.86, headR: 0.33, legH: 0.42, armW: 0.24 },
    heavy: { scale: 1.12, torsoW: 1.02, torsoD: 0.70, torsoH: 0.90, headR: 0.34, legH: 0.38, armW: 0.26 },
  }[build] || { scale: 1.0, torsoW: 0.7, torsoD: 0.48, torsoH: 0.82, headR: 0.32, legH: 0.4, armW: 0.19 };

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = toonMat(skin);
  const hairMat = toonMat(hairCol);
  const browMat = toonMat(browCol);
  const fHairMat = toonMat(fHairCol);
  const tunicMat = toonMat(tunicCol);
  const trimMat = toonMat(trimCol);
  const bootMat = toonMat(0x5a3920);

  // Legs / Chunky Boots
  const legGeo = new THREE.CapsuleGeometry(0.11, spec.legH * 0.5, 4, 8);
  const footSpread = spec.torsoW * 0.24;
  const leftLeg = new THREE.Mesh(legGeo, bootMat);
  leftLeg.position.set(-footSpread, spec.legH * 0.52, 0);
  leftLeg.castShadow = true;
  addOutline(leftLeg, 1.11);
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, bootMat);
  rightLeg.position.set(footSpread, spec.legH * 0.52, 0);
  rightLeg.castShadow = true;
  addOutline(rightLeg, 1.11);
  bodyPivot.add(rightLeg);

  // Chunky Heroic Torso / Tunic
  const torsoY = spec.legH + spec.torsoH * 0.48;
  const torsoGeo = gender === 'female'
    ? new THREE.CylinderGeometry(spec.torsoW * 0.42, spec.torsoW * 0.62, spec.torsoH, 10)
    : new THREE.BoxGeometry(spec.torsoW, spec.torsoH, spec.torsoD);
  const torso = new THREE.Mesh(torsoGeo, tunicMat);
  torso.position.set(0, torsoY, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  addOutline(torso, 1.07);
  bodyPivot.add(torso);

  // Sash / Belt + Gold Buckle
  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(spec.torsoW * 1.04, 0.14, spec.torsoD * 1.06),
    trimMat
  );
  belt.position.set(0, torsoY - spec.torsoH * 0.08, 0);
  addOutline(belt, 1.05);
  bodyPivot.add(belt);

  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.16, 0.06),
    toonMat(0xffe178)
  );
  buckle.position.set(0, torsoY - spec.torsoH * 0.08, spec.torsoD * 0.55);
  bodyPivot.add(buckle);

  // Optional Draped Mantle Cloak
  if (mantleCol !== null) {
    const mantle = new THREE.Mesh(
      new THREE.BoxGeometry(spec.torsoW * 0.58, spec.torsoH * 0.94, spec.torsoD * 1.10),
      toonMat(mantleCol)
    );
    mantle.position.set(-spec.torsoW * 0.16, torsoY + 0.04, 0.02);
    mantle.rotation.z = -0.14;
    mantle.castShadow = true;
    addOutline(mantle, 1.06);
    bodyPivot.add(mantle);
  }

  // Chunky Arms (pivoted at shoulder!)
  const shoulderY = torsoY + spec.torsoH * 0.32;
  const shoulderX = spec.torsoW * 0.56 + spec.armW * 0.3;
  const makeArm = (side) => {
    const piv = new THREE.Group();
    piv.position.set(side * shoulderX, shoulderY, 0);
    const sleeve = new THREE.Mesh(
      new THREE.CapsuleGeometry(spec.armW * 0.55, 0.36, 4, 8),
      tunicMat
    );
    sleeve.position.set(0, -0.22, 0);
    sleeve.castShadow = true;
    addOutline(sleeve, 1.10);
    piv.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(spec.armW * 0.52, 8, 6), skinMat);
    hand.position.set(0, -0.44, 0.02);
    addOutline(hand, 1.12);
    piv.add(hand);
    return piv;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  bodyPivot.add(leftArm, rightArm);

  // Shepherd Staff (John the Baptist)
  if (cfg.hasStaff) {
    const staff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.048, 2.25, 7),
      toonMat(0x7d512a)
    );
    staff.position.set(0.06, -0.05, 0.14);
    staff.castShadow = true;
    addOutline(staff, 1.18);
    rightArm.add(staff);
  }

  // Scroll & Quill (Paul)
  if (cfg.isSittingWrite) {
    const scroll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.34, 8),
      toonMat(0xf5e8c2)
    );
    scroll.rotation.z = Math.PI / 2;
    scroll.position.set(-0.08, -0.44, 0.18);
    rightArm.add(scroll);
  }

  // Head Group
  const headGroup = new THREE.Group();
  const headY = torsoY + spec.torsoH * 0.5 + spec.headR * 0.92;
  headGroup.position.set(0, headY, 0.02);
  bodyPivot.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(spec.headR, 14, 12), skinMat);
  head.scale.set(1.04, 1.0, 0.96);
  head.castShadow = true;
  addOutline(head, 1.07);
  headGroup.add(head);

  // Subtle Radiant Halo (Jesus)
  if (cfg.hasHalo) {
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(spec.headR * 1.15, 0.045, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xffe680, transparent: true, opacity: 0.85 })
    );
    halo.position.set(0, spec.headR * 0.55, -0.14);
    headGroup.add(halo);
  }

  // Big Expressive Eyes + Bold Battlegrounds Eyebrows
  const eyeZ = spec.headR * 0.86;
  const eyeX = spec.headR * 0.34;
  for (const s of [-1, 1]) {
    const sclera = new THREE.Mesh(
      new THREE.SphereGeometry(spec.headR * 0.21, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    sclera.position.set(s * eyeX, 0.03, eyeZ);
    sclera.scale.set(0.95, 1.05, 0.45);
    headGroup.add(sclera);

    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(spec.headR * 0.115, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x18131d })
    );
    pupil.position.set(s * eyeX, 0.02, eyeZ + 0.045);
    pupil.scale.set(1, 1, 0.4);
    headGroup.add(pupil);

    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(spec.headR * 0.042, 6, 4),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    glint.position.set(s * eyeX - 0.025, 0.055, eyeZ + 0.068);
    headGroup.add(glint);

    const brow = new THREE.Mesh(
      new THREE.BoxGeometry(spec.headR * 0.42, 0.065, 0.06),
      browMat
    );
    brow.position.set(s * eyeX, spec.headR * 0.34, eyeZ + 0.01);
    brow.rotation.z = s * -0.12;
    addOutline(brow, 1.15);
    headGroup.add(brow);
  }

  // ---- Modular Layered 3D Hair Volumes (NO tight swim-cap/bandana shells!) ----
  const r = spec.headR;
  const hiHairMat = toonMat(new THREE.Color(hairCol).offsetHSL(0, -0.05, 0.14).getHex());

  const addLock = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, outScale = 1.07) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.scale.set(sx, sy, sz);
    m.castShadow = true;
    if (outScale > 0) addOutline(m, outScale);
    headGroup.add(m);
    return m;
  };

  if (hairStyle === 'bald') {
    // Completely capless smooth sunlit crown with a tiny subtle specular sheen
    const sheen = new THREE.Mesh(
      new THREE.SphereGeometry(r * 0.24, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22 })
    );
    sheen.position.set(-r * 0.26, r * 0.78, r * 0.26);
    sheen.scale.set(1.2, 0.45, 0.85);
    headGroup.add(sheen);
  } else if (hairStyle === 'shaved') {
    // Soft low-contrast buzzed top tint (flush, outline-free so it never reads as a cap)
    const buzzGeo = new THREE.SphereGeometry(r * 1.008, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.44);
    const buzz = new THREE.Mesh(
      buzzGeo,
      toonMat(hairCol, { transparent: true, opacity: 0.38, depthWrite: false })
    );
    buzz.position.set(0, r * 0.03, -r * 0.04);
    buzz.rotation.x = -0.18;
    headGroup.add(buzz);
    // Subtle tapered buzz hairline specks on sides & nape
    for (const s of [-1, 1]) {
      const sideFade = new THREE.Mesh(
        new THREE.BoxGeometry(r * 0.16, r * 0.42, r * 0.72),
        toonMat(hairCol, { transparent: true, opacity: 0.26, depthWrite: false })
      );
      sideFade.position.set(s * r * 0.86, r * 0.14, -r * 0.12);
      headGroup.add(sideFade);
    }
  } else if (hairStyle === 'headscarf') {
    // Draped cloth head wrap with distinct folded front band & tiny front hair peek
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(r * 1.11, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
      trimMat
    );
    crown.position.set(0, r * 0.08, -r * 0.08);
    crown.rotation.x = -0.26;
    addOutline(crown, 1.055);
    headGroup.add(crown);
    // Folded front brow band
    const band = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * 0.13, 8, 18, Math.PI * 1.1), trimMat);
    band.position.set(0, r * 0.42, r * 0.12);
    band.rotation.x = Math.PI * 0.56;
    band.rotation.z = -Math.PI * 0.05;
    addOutline(band, 1.08);
    headGroup.add(band);
    // Subtle front hair peek under the folded cloth edge
    for (const ox of [-0.14, 0.08]) {
      addLock(new THREE.SphereGeometry(r * 0.22, 8, 6), hairMat, ox * r * 3, r * 0.46, r * 0.68, 0.2, 0, 0, 1.15, 0.65, 0.6, 1.08);
    }
    // Draped cloth back tail
    addLock(new THREE.BoxGeometry(r * 1.72, r * 1.35, r * 0.56), trimMat, 0, -r * 0.36, -r * 0.72, 0.16, 0, 0, 1, 1, 1, 1.05);
  } else {
    // ===== LAYERED 3D HAIR VOLUMES: Crown + Highlight + Front Bangs + Sides + Back/Nape =====
    const isLong = hairStyle === 'long';
    const isWavy = hairStyle === 'wavy';
    const isCurly = hairStyle === 'curly';
    const isBraid = hairStyle === 'braid';

    // 1) Separate Lifted Crown Volume (3 sculpted overlapping pillows sitting naturally above skull!)
    if (isCurly) {
      for (const [cx, cy, cz, cr] of [
        [0, r * 0.86, -r * 0.08, r * 0.54],
        [-r * 0.52, r * 0.68, -r * 0.04, r * 0.44],
        [r * 0.52, r * 0.68, -r * 0.04, r * 0.44],
        [-r * 0.26, r * 0.82, r * 0.26, r * 0.40],
        [r * 0.28, r * 0.80, r * 0.22, r * 0.38],
      ]) {
        addLock(new THREE.DodecahedronGeometry(cr, 1), hairMat, cx, cy, cz, 0, 0, 0, 1.05, 0.92, 1.0, 1.07);
      }
      // Crown curl highlight
      addLock(new THREE.SphereGeometry(r * 0.28, 8, 6), hiHairMat, -r * 0.18, r * 1.18, r * 0.12, 0, 0, 0.2, 1.3, 0.48, 0.9, 0);
    } else {
      // Main lifted crown loft (left & right offset part!)
      addLock(new THREE.SphereGeometry(r * 0.72, 12, 10), hairMat, -r * 0.24, r * 0.66, -r * 0.06, -0.1, 0, 0.12, 1.14, 0.72, 1.06, 1.06);
      addLock(new THREE.SphereGeometry(r * 0.68, 12, 10), hairMat, r * 0.28, r * 0.62, -r * 0.08, -0.08, 0, -0.14, 1.10, 0.68, 1.04, 1.06);
      // Soft glossy crown highlight strip sitting atop the loft
      addLock(new THREE.BoxGeometry(r * 0.92, r * 0.11, r * 0.42), hiHairMat, -r * 0.12, r * 1.07, r * 0.06, -0.18, 0.1, 0.08, 1, 1, 1, 0);
    }

    // 2) Separate Front Bangs / Soft Asymmetric Hairline Locks (NO horizontal bandana mask!)
    if (!isCurly) {
      addLock(new THREE.BoxGeometry(r * 0.56, r * 0.34, r * 0.30), hairMat, -r * 0.34, r * 0.58, r * 0.72, -0.35, -0.22, 0.24, 1, 1, 1, 1.07);
      addLock(new THREE.BoxGeometry(r * 0.48, r * 0.28, r * 0.28), hairMat, r * 0.26, r * 0.60, r * 0.74, -0.32, 0.24, -0.20, 1, 1, 1, 1.07);
      addLock(new THREE.SphereGeometry(r * 0.24, 8, 6), hiHairMat, -r * 0.26, r * 0.74, r * 0.76, -0.2, 0, 0.18, 1.25, 0.52, 0.55, 0);
    } else {
      for (const [bx, by] of [[-r * 0.36, r * 0.58], [0.02, r * 0.64], [r * 0.38, r * 0.56]]) {
        addLock(new THREE.SphereGeometry(r * 0.26, 8, 8), hairMat, bx, by, r * 0.68, 0, 0, 0, 1, 0.85, 0.78, 1.08);
      }
    }

    // 3) Separate Left & Right Side / Temple Tapers (blends into independent sideburns!)
    const sideLen = isLong ? r * 1.48 : isWavy ? r * 1.08 : isBraid ? r * 0.82 : r * 0.68;
    for (const s of [-1, 1]) {
      addLock(
        new THREE.CapsuleGeometry(r * 0.22, sideLen * 0.55, 4, 8),
        hairMat,
        s * r * 0.86,
        r * 0.28 - sideLen * 0.24,
        -r * 0.10,
        0.12,
        0,
        s * -0.10,
        0.88,
        1.0,
        1.08,
        1.07
      );
      // Soft upper temple sweep
      addLock(
        new THREE.SphereGeometry(r * 0.32, 8, 8),
        hairMat,
        s * r * 0.78,
        r * 0.44,
        r * 0.22,
        0,
        0,
        s * -0.25,
        0.78,
        0.9,
        1.0,
        1.06
      );
    }

    // 4) Separate Back / Nape Volume (tailored cleanly by hair length!)
    if (isLong || isWavy) {
      const backH = isLong ? r * 1.72 : r * 1.24;
      addLock(new THREE.BoxGeometry(r * 1.68, backH, r * 0.76), hairMat, 0, r * 0.16 - backH * 0.34, -r * 0.64, 0.14, 0, 0, 1, 1, 1, 1.06);
      // Soft curled bottom locks
      for (const ox of [-r * 0.56, 0, r * 0.56]) {
        addLock(new THREE.SphereGeometry(r * 0.34, 8, 8), hairMat, ox, r * 0.16 - backH * 0.8, -r * 0.72, 0, 0, 0, 1, 0.85, 0.82, 1.07);
      }
    } else if (isCurly) {
      for (const [cx, cy, cz, cr] of [
        [0, r * 0.24, -r * 0.82, r * 0.52],
        [-r * 0.46, r * 0.16, -r * 0.72, r * 0.42],
        [r * 0.46, r * 0.16, -r * 0.72, r * 0.42],
        [0, -r * 0.22, -r * 0.76, r * 0.40],
      ]) {
        addLock(new THREE.DodecahedronGeometry(cr, 1), hairMat, cx, cy, cz, 0, 0, 0, 1, 1, 0.9, 1.07);
      }
    } else {
      // Clean tapered short back & nape
      addLock(new THREE.SphereGeometry(r * 0.76, 10, 8), hairMat, 0, r * 0.24, -r * 0.44, 0.22, 0, 0, 1.12, 0.96, 0.86, 1.06);
      addLock(new THREE.BoxGeometry(r * 1.18, r * 0.52, r * 0.52), hairMat, 0, -r * 0.22, -r * 0.62, 0.28, 0, 0, 1, 1, 1, 1.06);
    }

    // 5) Optional Braid Tail
    if (isBraid) {
      addLock(new THREE.CapsuleGeometry(r * 0.22, r * 1.55, 4, 8), hairMat, 0, -r * 0.92, -r * 0.88, 0.12, 0, 0, 1, 1, 1, 1.1);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(r * 0.24, r * 0.06, 6, 12), trimMat);
      tie.position.set(0, -r * 1.62, -r * 0.98);
      tie.rotation.x = Math.PI / 2;
      headGroup.add(tie);
    }
  }

  // ---- Independent Sideburns Layer ----
  if (sideburns === 'short' || sideburns === 'full') {
    const sbH = sideburns === 'full' ? 0.28 : 0.16;
    const sbW = sideburns === 'full' ? 0.12 : 0.08;
    for (const s of [-1, 1]) {
      const sb = new THREE.Mesh(new THREE.BoxGeometry(sbW, sbH, 0.16), fHairMat);
      sb.position.set(s * spec.headR * 0.90, -0.05, spec.headR * 0.36);
      addOutline(sb, 1.08);
      headGroup.add(sb);
    }
  }

  // ---- Independent Beard Layer ----
  if (beardStyle === 'stubble') {
    const stub = new THREE.Mesh(
      new THREE.SphereGeometry(spec.headR * 0.94, 10, 8, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.32),
      toonMat(fHairCol, { transparent: true, opacity: 0.36 })
    );
    stub.position.set(0, -0.02, 0.06);
    headGroup.add(stub);
  } else if (beardStyle === 'goatee') {
    const g = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.20, 8), fHairMat);
    g.rotation.x = Math.PI;
    g.position.set(0, -spec.headR * 0.72, spec.headR * 0.72);
    addOutline(g, 1.12);
    headGroup.add(g);
  } else if (beardStyle === 'short_beard' || beardStyle === 'full_beard') {
    const bh = beardStyle === 'full_beard' ? 0.36 : 0.22;
    const bMesh = new THREE.Mesh(
      new THREE.SphereGeometry(spec.headR * 0.88, 10, 8),
      fHairMat
    );
    bMesh.scale.set(0.95, beardStyle === 'full_beard' ? 0.95 : 0.62, 0.72);
    bMesh.position.set(0, -spec.headR * (0.48 + bh * 0.22), spec.headR * 0.44);
    addOutline(bMesh, 1.07);
    headGroup.add(bMesh);
  }

  // ---- Independent Mustache Layer ----
  if (mustache !== 'none') {
    const mw = mustache === 'trim' ? 0.24 : mustache === 'thick' ? 0.32 : 0.36;
    const mh = mustache === 'thick' ? 0.11 : 0.065;
    const mus = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, 0.10), fHairMat);
    mus.position.set(0, -spec.headR * 0.26, spec.headR * 0.88);
    addOutline(mus, 1.12);
    headGroup.add(mus);

    if (mustache === 'handlebar') {
      for (const s of [-1, 1]) {
        const curl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.09), fHairMat);
        curl.position.set(s * 0.18, -spec.headR * 0.38, spec.headR * 0.86);
        curl.rotation.z = s * 0.22;
        addOutline(curl, 1.12);
        headGroup.add(curl);
      }
    }
  }

  root.scale.setScalar(spec.scale);
  root.userData = { bodyPivot, leftLeg, rightLeg, leftArm, rightArm, headGroup, baseHeadY: headY, height: (headY + spec.headR * 1.4) * spec.scale };
  return root;
}

function animateCharacterRig(rig, isWalking, time, talking = false) {
  const { bodyPivot, leftLeg, rightLeg, leftArm, rightArm } = rig.userData;
  if (isWalking) {
    const swing = Math.sin(time * 9.5) * 0.58;
    leftLeg.rotation.x = swing;
    rightLeg.rotation.x = -swing;
    leftArm.rotation.x = -swing * 0.82;
    rightArm.rotation.x = swing * 0.82;
    bodyPivot.position.y = Math.abs(Math.sin(time * 9.5)) * 0.08;
  } else {
    leftLeg.rotation.x *= 0.8;
    rightLeg.rotation.x *= 0.8;
    leftArm.rotation.x *= 0.8;
    rightArm.rotation.x *= 0.8;
    bodyPivot.position.y = Math.sin(time * 2.2) * 0.025 + (talking ? Math.abs(Math.sin(time * 12)) * 0.05 : 0);
  }
}

// ---------------------------------------------------------------------
//  LIVE 3D BATTLEGROUNDS CHARACTER CREATOR PREVIEW
// ---------------------------------------------------------------------
export class BattlegroundsPreview3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(canvas.width, canvas.height, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x283a4d);
    this.scene.fog = new THREE.FogExp2(0x3a4d52, 0.065);

    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 40);
    this.previewZoom = 1.0; // Independent from overworld camera!
    this.baseCamY = 2.05;
    this.baseCamZ = 5.75;
    this.camera.position.set(0, this.baseCamY, this.baseCamZ);
    this.camera.lookAt(0, 0.96, 0);

    // Warm golden key sun + cool bounce hemi
    const hemi = new THREE.HemisphereLight(0xffefc7, 0x324738, 0.9);
    this.scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffe19c, 1.55);
    sun.position.set(-3, 6, 4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(512, 512);
    this.scene.add(sun);

    // Diorama dirt path pedestal & mossy grass base
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.95, 0.34, 24),
      toonMat(0x528044)
    );
    base.position.y = -0.18;
    base.receiveShadow = true;
    addOutline(base, 1.02);
    this.scene.add(base);

    const path = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.06, 3.1),
      toonMat(0xcfa569)
    );
    path.position.y = 0.0;
    path.receiveShadow = true;
    this.scene.add(path);

    // Warm diagonal golden sunbeam cone!
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(1.4, 5.2, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffe49e,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beam.position.set(-0.6, 2.2, -0.1);
    beam.rotation.z = -0.32;
    this.scene.add(beam);

    // Floating dust motes
    const moteGeo = new THREE.BufferGeometry();
    const mPos = new Float32Array(24 * 3);
    for (let i = 0; i < 24; i++) {
      mPos[i * 3] = (Math.random() - 0.5) * 2.8;
      mPos[i * 3 + 1] = 0.25 + Math.random() * 2.4;
      mPos[i * 3 + 2] = (Math.random() - 0.5) * 2.2;
    }
    moteGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
    this.motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({ color: 0xfff0a8, size: 0.08, transparent: true, opacity: 0.8 })
    );
    this.scene.add(this.motes);

    this.charRig = null;
    this.targetRotY = 0;
    this.animTime = 0;
  }

  setCharacter(cfg) {
    if (this.charRig) this.scene.remove(this.charRig);
    this.charRig = buildBattlegroundsCharacter(cfg);
    this.scene.add(this.charRig);
  }

  setFacing(dir) {
    const map = { down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2 };
    this.targetRotY = map[dir] ?? 0;
  }

  setZoom(z) {
    // Decoupled clamp range [0.75, 1.85] for character creator preview ONLY
    this.previewZoom = Math.max(0.75, Math.min(1.85, Number(z) || 1.0));
    this.camera.position.set(0, this.baseCamY * (0.88 + this.previewZoom * 0.12), this.baseCamZ * this.previewZoom);
    this.camera.lookAt(0, 0.96, 0);
  }

  getZoom() {
    return this.previewZoom;
  }

  render(dt, walking = true) {
    this.animTime += dt;
    if (this.charRig) {
      this.charRig.rotation.y += (this.targetRotY - this.charRig.rotation.y) * Math.min(1, dt * 8);
      animateCharacterRig(this.charRig, walking, this.animTime);
    }
    this.motes.rotation.y += dt * 0.14;
    this.renderer.render(this.scene, this.camera);
  }
}

// ---------------------------------------------------------------------
//  FULL 3D TOON-SHADED OVERWORLD SCENE (Straight & Narrow)
// ---------------------------------------------------------------------
export class StraightNarrow3D {
  constructor(canvas, world) {
    this.canvas = canvas;
    this.world = world;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x527ea3);
    this.scene.fog = new THREE.FogExp2(0x7ca1ab, 0.011);

    this.camera = new THREE.PerspectiveCamera(42, 1.6, 0.5, 210);
    this.camTarget = new THREE.Vector3(16, 0.5, 18);

    // Lighting Rig (shifts cleanly across Clear / Rain / Wind!)
    this.hemiLight = new THREE.HemisphereLight(0xfff1c9, 0x2f4d3b, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffe09c, 1.48);
    this.sunLight.position.set(10, 28, 22);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.left = -36;
    this.sunLight.shadow.camera.right = 40;
    this.sunLight.shadow.camera.top = 30;
    this.sunLight.shadow.camera.bottom = -30;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 90;
    this.sunLight.shadow.bias = -0.0008;
    this.scene.add(this.sunLight);

    this.raycaster = new THREE.Raycaster();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    this.npcRigs = new Map();
    this.playerRig = null;
    this.swayObjects = [];
    this.flames = [];
    this.pointLights = [];
    this.waterMeshes = [];
    this.sunBeams = [];
    this.boatMesh = null;
    this.rippleRing = null;

    this._buildTerrain();
    this._buildProps();
    this._buildNPCs();
    this._buildWeatherParticles();
  }

  _buildTerrain() {
    // Deep diorama base slab underneath Galilee
    const baseSlab = new THREE.Mesh(
      new THREE.BoxGeometry(MAP_W + 0.6, 2.2, MAP_H + 0.6),
      toonMat(0x4b3826)
    );
    baseSlab.position.set(MAP_W / 2, -1.35, MAP_H / 2);
    baseSlab.receiveShadow = true;
    this.scene.add(baseSlab);

    // Tile material cache
    const matMap = {
      [T.GRASS]: toonMat(0x55964b),
      [T.HILL]: toonMat(0x78a653),
      [T.FOREST]: toonMat(0x3a6f3f),
      [T.FLOWER]: toonMat(0x63a655),
      [T.DIRT]: toonMat(0xcba368),
      [T.COBBLE]: toonMat(0xc0b49a),
      [T.SAND]: toonMat(0xe5cb8e),
      [T.FLAGSTONE]: toonMat(0x888f9e),
      [T.PRISON_FLOOR]: toonMat(0x4a4f5c),
      [T.WALL_TOP]: toonMat(0x8e95a6),
      [T.WALL_FRONT]: toonMat(0x6e7485),
      [T.ARCH]: toonMat(0x5a6070),
      [T.CLIFF]: toonMat(0x8e6b43),
      [T.RIVER]: toonMat(0x2890bd, { transparent: true, opacity: 0.90 }),
      [T.LAKE]: toonMat(0x2172a1, { transparent: true, opacity: 0.90 }),
      [T.BRIDGE_H]: toonMat(0xa87645),
      [T.BRIDGE_V]: toonMat(0xa87645),
      [T.PIER_H]: toonMat(0x9e6e40),
    };

    const flatGeo = new THREE.BoxGeometry(UNIT + 0.01, 0.25, UNIT + 0.01);
    const wallGeo = new THREE.BoxGeometry(UNIT + 0.01, 2.25, UNIT + 0.01);
    const cliffGeo = new THREE.BoxGeometry(UNIT + 0.01, 0.85, UNIT + 0.01);

    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        const code = this.world.tiles[y][x];
        const m = matMap[code] || matMap[T.GRASS];
        let mesh;

        if (code === T.WALL_TOP || code === T.WALL_FRONT) {
          mesh = new THREE.Mesh(wallGeo, m);
          mesh.position.set(x + 0.5, 1.0, y + 0.5);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          addOutline(mesh, 1.025);
        } else if (code === T.ARCH) {
          // Roman Fortress Arched Gate Lintel
          const lintel = new THREE.Mesh(new THREE.BoxGeometry(UNIT + 0.02, 0.8, UNIT + 0.02), matMap[T.WALL_FRONT]);
          lintel.position.set(x + 0.5, 1.75, y + 0.5);
          lintel.castShadow = true;
          addOutline(lintel, 1.03);
          this.scene.add(lintel);

          mesh = new THREE.Mesh(flatGeo, matMap[T.FLAGSTONE]);
          mesh.position.set(x + 0.5, -0.12, y + 0.5);
          mesh.receiveShadow = true;
        } else if (code === T.CLIFF) {
          mesh = new THREE.Mesh(cliffGeo, m);
          mesh.position.set(x + 0.5, 0.22, y + 0.5);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        } else if (code === T.RIVER || code === T.LAKE) {
          mesh = new THREE.Mesh(flatGeo, m);
          mesh.position.set(x + 0.5, -0.22, y + 0.5);
          mesh.receiveShadow = true;
          this.waterMeshes.push(mesh);
        } else if (code === T.BRIDGE_H || code === T.PIER_H) {
          mesh = new THREE.Mesh(new THREE.BoxGeometry(UNIT + 0.02, 0.16, UNIT * 0.92), m);
          mesh.position.set(x + 0.5, 0.08, y + 0.5);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          addOutline(mesh, 1.03);
        } else {
          mesh = new THREE.Mesh(flatGeo, m);
          mesh.position.set(x + 0.5, code === T.COBBLE ? -0.10 : -0.12, y + 0.5);
          mesh.receiveShadow = true;
        }
        this.scene.add(mesh);

        // Scatter colorful wildflowers on FLOWER tiles!
        if (code === T.FLOWER) {
          const fc = [0xffe788, 0xfff8eb, 0x94d9ff, 0xf7a4b5][(x + y) % 4];
          const f = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), toonMat(fc));
          f.position.set(x + 0.35 + ((x * 7) % 3) * 0.15, 0.08, y + 0.4 + ((y * 5) % 3) * 0.12);
          this.scene.add(f);
        }
      }
    }

    // 3D Wrought-Iron Prison Cell Bars separating Paul from courtyard!
    const barMat = toonMat(0x3a404f);
    for (const b of this.world.cellBars) {
      for (const ox of [0.15, 0.4, 0.65, 0.9]) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.8, 6), barMat);
        bar.position.set(b.tx + ox, 0.9, b.ty + 0.5);
        bar.castShadow = true;
        addOutline(bar, 1.15);
        this.scene.add(bar);
      }
      const rail = new THREE.Mesh(new THREE.BoxGeometry(UNIT, 0.09, 0.09), barMat);
      rail.position.set(b.tx + 0.5, 1.55, b.ty + 0.5);
      this.scene.add(rail);
    }

    // Destination ripple ring
    this.rippleRing = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.42, 24),
      new THREE.MeshBasicMaterial({ color: 0xffe680, transparent: true, opacity: 0, side: THREE.DoubleSide })
    );
    this.rippleRing.rotation.x = -Math.PI / 2;
    this.rippleRing.position.y = 0.04;
    this.scene.add(this.rippleRing);

    // Expanding 3D water ripples for Jordan River Baptism cutscene!
    this.baptismRipples = [];
    for (let i = 0; i < 3; i++) {
      const br = new THREE.Mesh(
        new THREE.RingGeometry(0.32, 0.46, 28),
        new THREE.MeshBasicMaterial({ color: 0xd8f6ff, transparent: true, opacity: 0, side: THREE.DoubleSide })
      );
      br.rotation.x = -Math.PI / 2;
      br.position.set(34.5, -0.04, 8.8);
      this.scene.add(br);
      this.baptismRipples.push(br);
    }
  }

  _buildProps() {
    for (const p of this.world.props) {
      const gx = p.tx + 0.5;
      const gz = p.ty + 0.5;

      if (p.type === 'forestTree' || p.type === 'forestTreeDark' || p.type === 'oliveTree' || p.type === 'oliveTreeAlt') {
        const isOlive = p.type.startsWith('olive');
        const g = new THREE.Group();
        g.position.set(gx, 0, gz);

        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.22, isOlive ? 1.1 : 1.35, 7),
          toonMat(isOlive ? 0x735c47 : 0x5c3c24)
        );
        trunk.position.y = isOlive ? 0.55 : 0.65;
        trunk.castShadow = true;
        addOutline(trunk, 1.09);
        g.add(trunk);

        const folCol = isOlive ? 0x6f945e : (p.type === 'forestTreeDark' ? 0x265e30 : 0x3b8a3f);
        const folMat = toonMat(folCol);
        const tiers = isOlive
          ? [[0, 1.45, 0, 0.78], [-0.36, 1.32, 0.16, 0.52], [0.38, 1.35, -0.14, 0.54]]
          : [[0, 1.55, 0, 0.90], [0, 2.25, 0, 0.66], [0, 2.75, 0, 0.42]];
        for (const [ox, oy, oz, r] of tiers) {
          const lobe = new THREE.Mesh(
            isOlive ? new THREE.DodecahedronGeometry(r, 1) : new THREE.ConeGeometry(r, r * 1.45, 9),
            folMat
          );
          lobe.position.set(ox, oy, oz);
          lobe.castShadow = true;
          lobe.receiveShadow = true;
          addOutline(lobe, 1.055);
          g.add(lobe);
        }
        this.scene.add(g);
        this.swayObjects.push({ obj: g, phase: p.phase, strength: isOlive ? 0.035 : 0.025 });
      } else if (p.type === 'houseClay' || p.type === 'houseBlue') {
        const g = new THREE.Group();
        g.position.set(gx + 0.9, 0, gz - 0.5);
        const wall = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.85, 2.3), toonMat(0xe8dac0));
        wall.position.y = 0.92;
        wall.castShadow = true;
        wall.receiveShadow = true;
        addOutline(wall, 1.03);
        g.add(wall);

        const roof = new THREE.Mesh(
          new THREE.ConeGeometry(2.35, 1.35, 4),
          toonMat(p.type === 'houseClay' ? 0xb85535 : 0x3f6799)
        );
        roof.position.y = 2.45;
        roof.rotation.y = Math.PI / 4;
        roof.scale.set(1.18, 1, 0.92);
        roof.castShadow = true;
        addOutline(roof, 1.035);
        g.add(roof);

        const door = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.02, 0.08), toonMat(0x6b4120));
        door.position.set(-0.55, 0.51, 1.16);
        g.add(door);

        const win = new THREE.Mesh(
          new THREE.BoxGeometry(0.58, 0.52, 0.08),
          new THREE.MeshBasicMaterial({ color: 0xffe288 })
        );
        win.position.set(0.65, 1.02, 1.16);
        g.add(win);

        this.scene.add(g);
      } else if (p.type === 'campfire') {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), toonMat(0x7c828f));
          st.position.set(gx + Math.cos(a) * 0.44, 0.08, gz + Math.sin(a) * 0.44);
          addOutline(st, 1.08);
          this.scene.add(st);
        }
        const flame = new THREE.Mesh(
          new THREE.ConeGeometry(0.28, 0.72, 7),
          new THREE.MeshBasicMaterial({ color: 0xff9b2e })
        );
        flame.position.set(gx, 0.36, gz);
        this.scene.add(flame);
        this.flames.push(flame);

        const pl = new THREE.PointLight(0xff9e44, 6.5, 11, 1.5);
        pl.position.set(gx, 1.25, gz);
        this.scene.add(pl);
        this.pointLights.push({ light: pl, base: 6.5, phase: 0.4 });
      } else if (p.type === 'brazier') {
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.9, 6), toonMat(0x3a3f4d));
        stand.position.set(gx, 0.45, gz);
        stand.castShadow = true;
        addOutline(stand, 1.09);
        this.scene.add(stand);

        const flame = new THREE.Mesh(
          new THREE.ConeGeometry(0.18, 0.48, 6),
          new THREE.MeshBasicMaterial({ color: 0xffa638 })
        );
        flame.position.set(gx, 1.1, gz);
        this.scene.add(flame);
        this.flames.push(flame);

        const pl = new THREE.PointLight(0xffa64a, 4.2, 8.5, 1.5);
        pl.position.set(gx, 1.5, gz);
        this.scene.add(pl);
        this.pointLights.push({ light: pl, base: 4.2, phase: gx });
      } else if (p.type === 'well') {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.65, 12), toonMat(0x9096a3));
        ring.position.set(gx + 0.4, 0.32, gz);
        ring.castShadow = true;
        addOutline(ring, 1.05);
        this.scene.add(ring);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.72, 4), toonMat(0xb85836));
        roof.position.set(gx + 0.4, 1.55, gz);
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        addOutline(roof, 1.05);
        this.scene.add(roof);
      } else if (p.type === 'scrollDesk') {
        const desk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.62, 0.72), toonMat(0x82552f));
        desk.position.set(gx + 0.4, 0.31, gz);
        desk.castShadow = true;
        addOutline(desk, 1.06);
        this.scene.add(desk);
        const lamp = new THREE.PointLight(0xffbe5c, 4.6, 8, 1.5);
        lamp.position.set(gx + 0.7, 1.0, gz);
        this.scene.add(lamp);
        this.pointLights.push({ light: lamp, base: 4.6, phase: 2.1 });
      } else if (p.type === 'boat') {
        const boat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.36, 0.78), toonMat(0x8c5a30));
        boat.position.set(gx, 0.04, gz);
        boat.castShadow = true;
        addOutline(boat, 1.05);
        this.scene.add(boat);
        this.boatMesh = boat;
      } else if (p.type === 'bush' || p.type === 'flowerBush') {
        const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), toonMat(p.type === 'flowerBush' ? 0x4b9944 : 0x357d39));
        b.position.set(gx, 0.25, gz);
        b.castShadow = true;
        addOutline(b, 1.07);
        this.scene.add(b);
      } else if (p.type === 'rock') {
        const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), toonMat(0x9096a1));
        r.position.set(gx, 0.2, gz);
        r.castShadow = true;
        addOutline(r, 1.07);
        this.scene.add(r);
      } else if (p.type === 'logBench') {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.15, 7), toonMat(0x7c502b));
        log.rotation.z = Math.PI / 2;
        log.position.set(gx, 0.16, gz);
        log.castShadow = true;
        addOutline(log, 1.07);
        this.scene.add(log);
      } else if (p.type === 'banner') {
        const ban = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.15, 0.06), toonMat(0xb53131));
        ban.position.set(gx, 1.25, gz + 0.56);
        addOutline(ban, 1.05);
        this.scene.add(ban);
        this.swayObjects.push({ obj: ban, phase: gx, strength: 0.06 });
      }
    }

    // Soft Volumetric Golden Sunbeam Cones
    for (const s of this.world.sunShafts) {
      const p = to3D(s.x, s.y);
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(2.6, 12, 16, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xffe49e,
          transparent: true,
          opacity: 0.09,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      beam.position.set(p.x + 1.5, 5.2, p.z + 2.5);
      beam.rotation.z = -0.34;
      this.scene.add(beam);
      this.sunBeams.push(beam);
    }
  }

  _buildNPCs() {
    const npcConfigs = {
      jesus: { build: 'adult', skin: '#d9a477', hairColor: '#5c3821', hairStyle: 'long', tunic: '#f2ead7', trim: '#b84b3e', mantleColor: '#9e3832', beard: 'short_beard', hasHalo: true },
      paul: { build: 'adult', skin: '#cf9b72', hairColor: '#4a4340', hairStyle: 'short', tunic: '#7d684c', trim: '#c9a86b', mantleColor: '#662b38', beard: 'full_beard', isSittingWrite: true },
      john_baptist: { build: 'broad', skin: '#bd8559', hairColor: '#2e2118', hairStyle: 'curly', tunic: '#8a6239', trim: '#4a2e17', mantleColor: '#6e4b28', beard: 'full_beard', hasStaff: true },
      peter: { build: 'broad', skin: '#c99267', hairColor: '#5e5652', hairStyle: 'short', tunic: '#356896', trim: '#c7a465', mantleColor: '#9c7849', beard: 'short_beard' },
      apostle_john: { build: 'slim', skin: '#dbab84', hairColor: '#5c3a24', hairStyle: 'wavy', tunic: '#3a7a69', trim: '#e0bc67', mantleColor: '#b58843', beard: 'none' },
    };
    for (const npc of this.world.npcs) {
      const rig = buildBattlegroundsCharacter(npcConfigs[npc.id] || {});
      const pos = to3D(npc.x, npc.y);
      rig.position.set(pos.x, 0, pos.z);
      this.scene.add(rig);
      this.npcRigs.set(npc.id, rig);
    }
  }

  setPlayerCharacter(cfg) {
    if (this.playerRig) this.scene.remove(this.playerRig);
    this.playerRig = buildBattlegroundsCharacter(cfg);
    this.scene.add(this.playerRig);
  }

  _buildWeatherParticles() {
    // 1) Golden Dust Motes / Fireflies (Clear)
    const fGeo = new THREE.BufferGeometry();
    const fArr = new Float32Array(70 * 3);
    for (let i = 0; i < 70; i++) {
      fArr[i * 3] = Math.random() * MAP_W;
      fArr[i * 3 + 1] = 0.5 + Math.random() * 4.5;
      fArr[i * 3 + 2] = Math.random() * MAP_H;
    }
    fGeo.setAttribute('position', new THREE.BufferAttribute(fArr, 3));
    this.dustPoints = new THREE.Points(
      fGeo,
      new THREE.PointsMaterial({ color: 0xffe89c, size: 0.22, transparent: true, opacity: 0.78 })
    );
    this.scene.add(this.dustPoints);

    // 2) 3D Diagonal Rain Streaks (Rain)
    const rainCount = 320;
    const rPos = new Float32Array(rainCount * 6);
    for (let i = 0; i < rainCount; i++) {
      const rx = Math.random() * MAP_W;
      const ry = Math.random() * 14;
      const rz = Math.random() * MAP_H;
      rPos[i * 6] = rx; rPos[i * 6 + 1] = ry; rPos[i * 6 + 2] = rz;
      rPos[i * 6 + 3] = rx - 0.14; rPos[i * 6 + 4] = ry - 0.72; rPos[i * 6 + 5] = rz;
    }
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
    this.rainLines = new THREE.LineSegments(
      rGeo,
      new THREE.LineBasicMaterial({ color: 0xcce8ff, transparent: true, opacity: 0 })
    );
    this.scene.add(this.rainLines);

    // 3) 3D Tumbling Wind Leaves & Dust (Wind)
    const lGeo = new THREE.BufferGeometry();
    const lArr = new Float32Array(110 * 3);
    for (let i = 0; i < 110; i++) {
      lArr[i * 3] = Math.random() * MAP_W;
      lArr[i * 3 + 1] = 0.4 + Math.random() * 4.2;
      lArr[i * 3 + 2] = Math.random() * MAP_H;
    }
    lGeo.setAttribute('position', new THREE.BufferAttribute(lArr, 3));
    this.windPoints = new THREE.Points(
      lGeo,
      new THREE.PointsMaterial({ color: 0xbcd178, size: 0.28, transparent: true, opacity: 0 })
    );
    this.scene.add(this.windPoints);
  }

  resize(width, height) {
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  screenToWorld2D(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(new THREE.Vector2(nx, ny), this.camera);
    const hit = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(this.groundPlane, hit)) return null;
    return { wx: hit.x * TILE, wy: hit.z * TILE };
  }

  world2DToScreen(lx, ly, height = 2.1) {
    const p = to3D(lx, ly);
    const v = new THREE.Vector3(p.x, height, p.z).project(this.camera);
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    return {
      sx: (v.x * 0.5 + 0.5) * w,
      sy: (-v.y * 0.5 + 0.5) * h,
      visible: v.z <= 1,
    };
  }

  syncAndRender(dt, time, player, world, state, overview, activeNpcId, cutscene = null, userZoom = 1.0) {
    const dirMap = { down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2 };

    // Player rig (supports vertical wading offset during river baptism!)
    if (this.playerRig) {
      const pp = to3D(player.x, player.y);
      const yOff = typeof player.yOffset === 'number' ? player.yOffset : 0;
      this.playerRig.position.set(pp.x, yOff, pp.z);
      const tYaw = dirMap[player.dir] ?? 0;
      this.playerRig.rotation.y = tYaw;
      animateCharacterRig(this.playerRig, player.moving, time);
    }

    // NPC rigs
    for (const npc of world.npcs) {
      const rig = this.npcRigs.get(npc.id);
      if (!rig) continue;
      const np = to3D(npc.x, npc.y);
      const yOff = typeof npc.yOffset === 'number' ? npc.yOffset : 0;
      rig.position.set(np.x, yOff, np.z);
      rig.rotation.y = dirMap[npc.dir] ?? 0;
      const isWalk = npc.wanders && !npc.talking && npc.pauseTimer <= 0 && !cutscene;
      animateCharacterRig(rig, isWalk, time * 0.72, npc.talking && activeNpcId === npc.id);
    }

    // Sway trees & banners
    const wBoost = 1 + state.weatherBlend.wind * 2.8;
    for (const s of this.swayObjects) {
      s.obj.rotation.z = Math.sin(time * (1.4 * wBoost) + s.phase) * s.strength * wBoost;
    }

    // Flicker flames & point lights
    for (let i = 0; i < this.flames.length; i++) {
      this.flames[i].scale.set(1, 0.88 + Math.sin(time * 12 + i) * 0.2, 1);
    }
    const rainPop = 1 + state.weatherBlend.rain * 0.4;
    for (const pl of this.pointLights) {
      pl.light.intensity = pl.base * rainPop * (0.9 + Math.sin(time * 8 + pl.phase) * 0.14);
    }

    // Boat bob
    if (this.boatMesh) {
      this.boatMesh.position.y = 0.04 + Math.sin(time * 2.0) * 0.08;
      this.boatMesh.rotation.z = Math.sin(time * 1.6) * 0.05;
    }

    // Destination ripple
    if (state.clickRipple) {
      const rp = to3D(state.clickRipple.x, state.clickRipple.y);
      const t = 1 - state.clickRipple.life / 0.7;
      this.rippleRing.position.set(rp.x, 0.05, rp.z);
      this.rippleRing.scale.setScalar(0.6 + t * 1.4);
      this.rippleRing.material.opacity = Math.max(0, 1 - t);
    } else {
      this.rippleRing.material.opacity = 0;
    }

    // Weather lighting & particles
    const rb = state.weatherBlend.rain;
    const wb = state.weatherBlend.wind;
    this.sunLight.intensity = 1.48 * (1 - rb * 0.62);
    this.sunLight.color.setHex(rb > 0.4 ? 0xbdd1e8 : 0xffe09c);
    this.scene.background.setHex(rb > 0.5 ? 0x384d61 : wb > 0.5 ? 0x6c8287 : 0x527ea3);
    this.scene.fog.color.setHex(rb > 0.5 ? 0x4b6070 : wb > 0.5 ? 0x9aa48c : 0x7ca1ab);

    for (const b of this.sunBeams) {
      b.material.opacity = 0.095 * Math.max(0.12, 1 - rb * 0.88);
    }

    // Rain motion
    this.rainLines.material.opacity = rb * 0.65;
    if (rb > 0.03) {
      const arr = this.rainLines.geometry.attributes.position.array;
      for (let i = 0; i < arr.length; i += 6) {
        arr[i] -= 3.2 * dt;
        arr[i + 1] -= 15.5 * dt;
        arr[i + 3] = arr[i] - 0.16;
        arr[i + 4] = arr[i + 1] - 0.74;
        if (arr[i + 1] < 0) {
          arr[i] = Math.random() * MAP_W;
          arr[i + 1] = 12 + Math.random() * 4;
          arr[i + 2] = Math.random() * MAP_H;
          arr[i + 3] = arr[i] - 0.16;
          arr[i + 4] = arr[i + 1] - 0.74;
          arr[i + 5] = arr[i + 2];
        }
      }
      this.rainLines.geometry.attributes.position.needsUpdate = true;
    }

    // Wind tumbling leaves motion
    this.windPoints.material.opacity = wb * 0.88;
    if (wb > 0.03) {
      const arr = this.windPoints.geometry.attributes.position.array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i] += 7.5 * dt;
        arr[i + 1] += Math.sin(time * 3 + i) * 0.8 * dt;
        arr[i + 2] += 1.4 * dt;
        if (arr[i] > MAP_W + 2) arr[i] = -1;
        if (arr[i + 2] > MAP_H + 2) arr[i + 2] = 0;
      }
      this.windPoints.geometry.attributes.position.needsUpdate = true;
    }

    // Dust / firefly gentle drift
    this.dustPoints.material.opacity = Math.max(0.2, 0.78 * (1 - rb * 0.6));
    this.dustPoints.position.y = Math.sin(time * 0.6) * 0.18;

    // Smooth Camera Rig — Cinematic Cutscene Choreographies OR Standard Follow/Overview!
    const pp = to3D(player.x, player.y);
    if (cutscene) {
      const p = Math.max(0, Math.min(1, cutscene.progress));
      const ease = p * p * (3 - 2 * p); // smoothstep

      if (cutscene.id === 'jesus') {
        // Walking side-by-side tracking dolly along the sunlit path!
        const jesus = world.npcs.find((n) => n.id === 'jesus');
        const jp = jesus ? to3D(jesus.x, jesus.y) : pp;
        const mx = (jp.x + pp.x) * 0.5;
        const mz = (jp.z + pp.z) * 0.5;
        const panX = mx - 1.6 + ease * 3.2;
        const desiredPos = new THREE.Vector3(panX + 2.8, 3.3 + (1 - ease) * 0.8, mz + 6.8);
        const desiredLook = new THREE.Vector3(mx, 1.05, mz - 0.3);
        this.camera.position.lerp(desiredPos, Math.min(1, dt * 4.2));
        this.camTarget.lerp(desiredLook, Math.min(1, dt * 4.8));
        this.camera.lookAt(this.camTarget);
        this.renderer.toneMappingExposure = 1.15;
        this.sunLight.intensity = 1.72 * (1 - rb * 0.5);
      } else if (cutscene.id === 'paul') {
        // Dramatic Roman Prison Torch Pan pushing toward Paul behind iron bars!
        const startPos = new THREE.Vector3(5.2, 4.6, 12.2);
        const endPos = new THREE.Vector3(8.5, 3.1, 8.8);
        const startLook = new THREE.Vector3(7.2, 1.1, 8.0);
        const endLook = new THREE.Vector3(8.3, 1.05, 4.6);
        const desiredPos = startPos.clone().lerp(endPos, ease);
        const desiredLook = startLook.clone().lerp(endLook, ease);
        this.camera.position.lerp(desiredPos, Math.min(1, dt * 4.0));
        this.camTarget.lerp(desiredLook, Math.min(1, dt * 4.5));
        this.camera.lookAt(this.camTarget);
        this.renderer.toneMappingExposure = 0.96;
        this.sunLight.intensity = 0.92;
      } else if (cutscene.id === 'john_baptist') {
        // Riverbank Reveal sweeping across rushing river & bridge up to John!
        const startPos = new THREE.Vector3(38.2, 5.2, 12.4);
        const endPos = new THREE.Vector3(30.4, 3.6, 12.2);
        const startLook = new THREE.Vector3(35.0, 0.5, 8.6);
        const endLook = new THREE.Vector3(32.3, 1.15, 8.5);
        const desiredPos = startPos.clone().lerp(endPos, ease);
        const desiredLook = startLook.clone().lerp(endLook, ease);
        this.camera.position.lerp(desiredPos, Math.min(1, dt * 3.8));
        this.camTarget.lerp(desiredLook, Math.min(1, dt * 4.2));
        this.camera.lookAt(this.camTarget);
        this.renderer.toneMappingExposure = 1.08;
        this.sunLight.intensity = 1.38 * (1 - rb * 0.45);
      } else if (cutscene.id === 'apostles') {
        // Cozy Lakeside Campfire Orbit around Peter, John, & crackling fire!
        const cx = 28.5;
        const cz = 22.8;
        const angle = -0.95 + ease * 1.9;
        const rad = 7.4 - ease * 0.8;
        const desiredPos = new THREE.Vector3(cx + Math.sin(angle) * rad, 3.8, cz + Math.cos(angle) * rad);
        const desiredLook = new THREE.Vector3(cx, 0.95, cz - 0.5);
        this.camera.position.lerp(desiredPos, Math.min(1, dt * 4.2));
        this.camTarget.lerp(desiredLook, Math.min(1, dt * 4.8));
        this.camera.lookAt(this.camTarget);
        this.renderer.toneMappingExposure = 0.98;
        this.sunLight.intensity = 0.88;
      } else if (cutscene.id === 'baptism') {
        // River-Baptism Cutscene: ripples anchored LIVE to the wading player's coordinates!
        const dip = Math.sin(p * Math.PI);
        const desiredPos = new THREE.Vector3(pp.x - 2.6 + ease * 1.2, 4.4 - dip * 2.1, pp.z + 5.6 - dip * 1.2);
        const desiredLook = new THREE.Vector3(pp.x, 0.25 + (1 - dip) * 0.35, pp.z);
        this.camera.position.lerp(desiredPos, Math.min(1, dt * 4.0));
        this.camTarget.lerp(desiredLook, Math.min(1, dt * 4.4));
        this.camera.lookAt(this.camTarget);
        this.renderer.toneMappingExposure = 1.12;
        this.sunLight.intensity = 1.55 * (1 - rb * 0.3);
        for (let i = 0; i < this.baptismRipples.length; i++) {
          const phase = (time * 1.05 + i * 0.33) % 1;
          const r = this.baptismRipples[i];
          r.position.set(pp.x, -0.04, pp.z);
          r.scale.setScalar(0.55 + phase * 4.2);
          r.material.opacity = (1 - phase) * 0.85;
        }
      } else if (cutscene.id === 'olive_walk') {
        // Guided Side-by-Side Olive Grove Walk: warm golden sunlit tracking shot!
        const jesus = world.npcs.find((n) => n.id === 'jesus');
        const jp = jesus ? to3D(jesus.x, jesus.y) : pp;
        const mx = (jp.x + pp.x) * 0.5;
        const mz = (jp.z + pp.z) * 0.5;
        const desiredPos = new THREE.Vector3(mx + 1.8, 4.6, mz + 9.2);
        const desiredLook = new THREE.Vector3(mx, 0.95, mz - 0.3);
        this.camera.position.lerp(desiredPos, Math.min(1, dt * 4.0));
        this.camTarget.lerp(desiredLook, Math.min(1, dt * 4.4));
        this.camera.lookAt(this.camTarget);
        this.renderer.toneMappingExposure = 1.18;
        this.sunLight.intensity = 1.78 * (1 - rb * 0.45);
        this.sunLight.color.setHex(0xffd785);
      }
    } else {
      for (const r of this.baptismRipples) r.material.opacity = 0;
      this.renderer.toneMappingExposure += (1.06 - this.renderer.toneMappingExposure) * Math.min(1, dt * 4);
      let tx = overview ? MAP_W / 2 : pp.x;
      let tz = overview ? MAP_H / 2 : pp.z;
      if (!overview && activeNpcId) {
        const npc = world.npcs.find((n) => n.id === activeNpcId);
        if (npc) {
          const np = to3D(npc.x, npc.y);
          tx = pp.x * 0.55 + np.x * 0.45;
          tz = pp.z * 0.55 + np.z * 0.45;
        }
      }
      this.camTarget.x += (tx - this.camTarget.x) * Math.min(1, dt * 5);
      this.camTarget.z += (tz - this.camTarget.z) * Math.min(1, dt * 5);

      // Pulled-back overworld zoom (wide FOV + higher default distance + expanded clamp [0.55, 3.20])
      // Dialogue and idle ticks preserve userZoom strictly without snapping back!
      const clampZoom = Math.max(0.55, Math.min(3.20, userZoom || 1.0));
      const baseDist = overview ? 64 : 28.5;
      const baseHeight = overview ? 54 : 23.0;
      const dist = overview ? baseDist * Math.max(0.7, Math.min(1.5, clampZoom)) : baseDist * clampZoom;
      const height = overview ? baseHeight * Math.max(0.7, Math.min(1.5, clampZoom)) : baseHeight * clampZoom;
      const targetPos = new THREE.Vector3(this.camTarget.x, height, this.camTarget.z + dist * 0.82);
      this.camera.position.lerp(targetPos, Math.min(1, dt * 5.2));
      this.camera.lookAt(this.camTarget.x, 0.4, this.camTarget.z - (overview ? 0 : 0.4));
    }

    this.renderer.render(this.scene, this.camera);
  }
}
