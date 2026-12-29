// =====================================================================
//  STRAIGHT & NARROW — 32-Bit Illustrated RPG Character Portrait Engine
//  Rich painted 96×96 bust portraits with atmospheric backdrops & rim light
// =====================================================================

import { shadeColor } from './sprites.js';

function makePortraitCanvas(size = 96) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return { c, ctx };
}

function drawBackdrop(ctx, size, type) {
  if (type === 'jesus') {
    // Warm sunlit golden-hour Galilean olive hillside sky
    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, '#5a88b5');
    g.addColorStop(0.55, '#c9b88a');
    g.addColorStop(1, '#4f6b3c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Soft radiant golden backlight halo
    const h = ctx.createRadialGradient(size * 0.5, size * 0.42, 6, size * 0.5, size * 0.42, 46);
    h.addColorStop(0, 'rgba(255, 246, 198, 0.92)');
    h.addColorStop(0.45, 'rgba(250, 214, 120, 0.45)');
    h.addColorStop(1, 'rgba(250, 214, 120, 0)');
    ctx.fillStyle = h;
    ctx.fillRect(0, 0, size, size);

    // Soft rolling distant hills
    ctx.fillStyle = 'rgba(72, 102, 58, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, 74);
    ctx.quadraticCurveTo(32, 58, 62, 68);
    ctx.quadraticCurveTo(80, 62, 96, 70);
    ctx.lineTo(96, 96);
    ctx.lineTo(0, 96);
    ctx.closePath();
    ctx.fill();
  } else if (type === 'paul') {
    // Roman stone prison arch with warm oil-lamp candlelight glow
    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, '#222838');
    g.addColorStop(0.6, '#383d4f');
    g.addColorStop(1, '#1d1c24');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Faint arched stone window
    ctx.fillStyle = 'rgba(130, 158, 200, 0.22)';
    ctx.beginPath();
    ctx.arc(22, 24, 14, Math.PI, 0);
    ctx.lineTo(36, 46);
    ctx.lineTo(8, 46);
    ctx.closePath();
    ctx.fill();
    // Window bars
    ctx.strokeStyle = 'rgba(20, 24, 34, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, 12); ctx.lineTo(18, 46);
    ctx.moveTo(26, 12); ctx.lineTo(26, 46);
    ctx.moveTo(8, 29); ctx.lineTo(36, 29);
    ctx.stroke();

    // Warm candlelight glow from bottom right
    const l = ctx.createRadialGradient(78, 76, 4, 72, 70, 56);
    l.addColorStop(0, 'rgba(255, 205, 110, 0.72)');
    l.addColorStop(0.5, 'rgba(225, 130, 55, 0.26)');
    l.addColorStop(1, 'rgba(225, 130, 55, 0)');
    ctx.fillStyle = l;
    ctx.fillRect(0, 0, size, size);
  } else if (type === 'john_baptist') {
    // Misty wilderness pine forest & sunlit rushing river
    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, '#3a6e63');
    g.addColorStop(0.5, '#255248');
    g.addColorStop(1, '#1a3833');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Sunbeam slicing through wilderness canopy
    ctx.save();
    const beam = ctx.createLinearGradient(12, 0, 68, size);
    beam.addColorStop(0, 'rgba(235, 245, 195, 0.34)');
    beam.addColorStop(1, 'rgba(235, 245, 195, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(16, 0); ctx.lineTo(44, 0); ctx.lineTo(84, size); ctx.lineTo(42, size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Soft tree silhouettes
    ctx.fillStyle = 'rgba(18, 44, 34, 0.55)';
    for (const [cx, cy, r] of [[12, 54, 18], [84, 50, 20], [72, 30, 14]]) {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
    // River mist gleam
    const mist = ctx.createLinearGradient(0, 66, 0, 96);
    mist.addColorStop(0, 'rgba(130, 215, 232, 0)');
    mist.addColorStop(1, 'rgba(130, 215, 232, 0.32)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 66, size, 30);
  } else if (type === 'apostles') {
    // Cozy twilight lakeside & glowing amber campfire embers
    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, '#1e355e');
    g.addColorStop(0.55, '#2b4d73');
    g.addColorStop(1, '#3b2b22');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Warm campfire up-glow
    const f = ctx.createRadialGradient(48, 92, 4, 48, 84, 62);
    f.addColorStop(0, 'rgba(255, 185, 80, 0.85)');
    f.addColorStop(0.45, 'rgba(225, 108, 42, 0.32)');
    f.addColorStop(1, 'rgba(225, 108, 42, 0)');
    ctx.fillStyle = f;
    ctx.fillRect(0, 0, size, size);

    // Floating ember sparkles
    ctx.fillStyle = 'rgba(255, 232, 148, 0.85)';
    for (const [ex, ey, er] of [[18, 28, 1.5], [76, 22, 1.2], [58, 14, 1.1], [28, 46, 1.3], [80, 52, 1.4]]) {
      ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // Custom player portrait: serene sunlit Galilean meadow sky
    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, '#4470a6');
    g.addColorStop(0.62, '#86b2d4');
    g.addColorStop(1, '#507d4c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    const glow = ctx.createRadialGradient(48, 36, 4, 48, 36, 48);
    glow.addColorStop(0, 'rgba(255, 248, 214, 0.42)');
    glow.addColorStop(1, 'rgba(255, 248, 214, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
  }
}

function drawBust(ctx, opts) {
  const {
    cx = 48,
    scale = 1,
    isKid = false,
    skin = '#d9a477',
    hairColor = '#5c3821',
    hairStyle = 'long',
    sideburns = 'none',
    mustache = 'none',
    beard = false,
    beardStyle = null,
    eyebrowColor = null,
    tunic = '#f2ead7',
    trim = '#b84b3e',
    mantle = null,
    beardColor = null,
    expression = 'warm', // 'warm' | 'thoughtful' | 'bold' | 'joyful'
    rimColor = 'rgba(255, 232, 175, 0.45)',
    halo = false,
    recedingHair = false,
  } = opts;

  ctx.save();
  ctx.translate(cx, isKid ? 12 : 4);
  ctx.scale(scale, scale);

  const skinDark = shadeColor(skin, 0.72);
  const skinMid = shadeColor(skin, 0.88);
  const skinHi = shadeColor(skin, 1.13);
  const hairDark = shadeColor(hairColor, 0.62);
  const hairHi = shadeColor(hairColor, 1.38);
  const browCol = eyebrowColor ? shadeColor(eyebrowColor, 0.85) : hairDark;
  const tunicDark = shadeColor(tunic, 0.68);
  const tunicHi = shadeColor(tunic, 1.18);

  // Subtle painted halo ring for Jesus
  if (halo) {
    const hg = ctx.createRadialGradient(0, 32, 12, 0, 32, 30);
    hg.addColorStop(0, 'rgba(255, 248, 200, 0.65)');
    hg.addColorStop(0.7, 'rgba(248, 212, 110, 0.35)');
    hg.addColorStop(1, 'rgba(248, 212, 110, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(0, 32, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 238, 168, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 33, 25, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Shoulders & Draped Tunic
  const shW = isKid ? 24 : 32;
  const tg = ctx.createLinearGradient(-shW, 56, shW, 92);
  tg.addColorStop(0, tunicHi);
  tg.addColorStop(0.55, tunic);
  tg.addColorStop(1, tunicDark);
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.moveTo(-shW - 2, 94);
  ctx.quadraticCurveTo(-shW, 64, -10, 56);
  ctx.lineTo(10, 56);
  ctx.quadraticCurveTo(shW, 64, shW + 2, 94);
  ctx.closePath();
  ctx.fill();

  // Subtle shoulder rim light
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-shW + 1, 72);
  ctx.quadraticCurveTo(-shW + 4, 61, -9, 57);
  ctx.stroke();

  // Collar / Trim embroidery
  ctx.strokeStyle = trim;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-10, 58);
  ctx.quadraticCurveTo(0, 70, 10, 58);
  ctx.stroke();
  ctx.strokeStyle = shadeColor(trim, 1.25);
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-9, 59);
  ctx.quadraticCurveTo(0, 69, 9, 59);
  ctx.stroke();

  // Draped Mantle / Cloak sash
  if (mantle) {
    const mg = ctx.createLinearGradient(-32, 56, 16, 94);
    mg.addColorStop(0, shadeColor(mantle, 1.18));
    mg.addColorStop(0.6, mantle);
    mg.addColorStop(1, shadeColor(mantle, 0.65));
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.moveTo(-shW - 1, 94);
    ctx.quadraticCurveTo(-shW + 1, 63, -11, 56);
    ctx.quadraticCurveTo(-2, 66, 14, 94);
    ctx.closePath();
    ctx.fill();
    // Fold highlight
    ctx.strokeStyle = 'rgba(255, 240, 210, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, 62);
    ctx.quadraticCurveTo(-8, 76, 1, 92);
    ctx.stroke();
  }

  // Neck with soft jaw cast shadow
  const ng = ctx.createLinearGradient(0, 48, 0, 62);
  ng.addColorStop(0, skinDark);
  ng.addColorStop(0.65, skinMid);
  ng.addColorStop(1, skin);
  ctx.fillStyle = ng;
  ctx.fillRect(-7, 48, 14, 15);

  // Back Hair (long, wavy, headscarf, curly volume)
  if (hairStyle === 'long' || hairStyle === 'wavy') {
    const bg = ctx.createLinearGradient(0, 14, 0, 66);
    bg.addColorStop(0, hairColor);
    bg.addColorStop(1, hairDark);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-22, 34);
    ctx.quadraticCurveTo(-25, 52, -19, 66);
    ctx.lineTo(19, 66);
    ctx.quadraticCurveTo(25, 52, 22, 34);
    ctx.arc(0, 30, 21, 0, Math.PI, true);
    ctx.fill();
  } else if (hairStyle === 'curly') {
    ctx.fillStyle = hairDark;
    for (const [hx, hy, r] of [[-18, 28, 9], [18, 28, 9], [-16, 38, 8], [16, 38, 8], [-11, 16, 10], [11, 16, 10], [0, 13, 11]]) {
      ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (hairStyle === 'headscarf') {
    ctx.fillStyle = shadeColor(trim, 0.78);
    ctx.beginPath();
    ctx.moveTo(-22, 28);
    ctx.quadraticCurveTo(-24, 58, -17, 68);
    ctx.lineTo(17, 68);
    ctx.quadraticCurveTo(24, 58, 22, 28);
    ctx.arc(0, 28, 22, 0, Math.PI, true);
    ctx.fill();
  }

  // Ears
  ctx.fillStyle = skinMid;
  ctx.beginPath(); ctx.ellipse(-16.5, 36, 3.2, 5.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(16.5, 36, 3.2, 5.2, 0, 0, Math.PI * 2); ctx.fill();

  // Head / Face (smooth painterly oval + sculpted jaw)
  const fg = ctx.createRadialGradient(-5, 28, 4, 2, 36, 24);
  fg.addColorStop(0, skinHi);
  fg.addColorStop(0.58, skin);
  fg.addColorStop(1, skinDark);
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(-16, 28);
  ctx.quadraticCurveTo(-16, 14, 0, 14);
  ctx.quadraticCurveTo(16, 14, 16, 28);
  ctx.quadraticCurveTo(16, 49, 0, 54);
  ctx.quadraticCurveTo(-16, 49, -16, 28);
  ctx.closePath();
  ctx.fill();

  // Warm cheeks
  ctx.fillStyle = 'rgba(215, 110, 96, 0.19)';
  ctx.beginPath(); ctx.ellipse(-9, 39, 4.5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(9, 39, 4.5, 2.8, 0, 0, Math.PI * 2); ctx.fill();

  // Subtle nose bridge & tip shadow
  ctx.fillStyle = 'rgba(110, 62, 38, 0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 31);
  ctx.lineTo(2.4, 40);
  ctx.quadraticCurveTo(0, 42, -2.2, 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 242, 224, 0.28)';
  ctx.beginPath();
  ctx.ellipse(-0.8, 35, 1.1, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Independent Sideburns Layer
  if (sideburns === 'short' || sideburns === 'full') {
    const sbH = sideburns === 'full' ? 17 : 10;
    const sbW = sideburns === 'full' ? 4.8 : 3.2;
    ctx.fillStyle = beardColor || hairColor;
    ctx.beginPath();
    ctx.rect(-15.5, 29, sbW, sbH);
    ctx.rect(15.5 - sbW, 29, sbW, sbH);
    ctx.fill();
  }

  // Beard Layer (supports legacy boolean or new independent style!)
  const bStyle = beardStyle || (beard ? 'short_beard' : 'none');
  if (bStyle !== 'none') {
    const bc = beardColor || hairColor;
    const bd = shadeColor(bc, 0.65);
    if (bStyle === 'stubble') {
      ctx.fillStyle = 'rgba(42, 32, 26, 0.24)';
      ctx.beginPath();
      ctx.moveTo(-14, 41); ctx.quadraticCurveTo(0, 56, 14, 41); ctx.closePath(); ctx.fill();
    } else if (bStyle === 'goatee') {
      ctx.fillStyle = bc;
      ctx.beginPath();
      ctx.moveTo(-6, 46); ctx.quadraticCurveTo(0, 57, 6, 46); ctx.closePath(); ctx.fill();
    } else {
      const drop = bStyle === 'full_beard' ? 61 : 56;
      const bgrad = ctx.createLinearGradient(0, 39, 0, drop);
      bgrad.addColorStop(0, bc);
      bgrad.addColorStop(1, bd);
      ctx.fillStyle = bgrad;
      ctx.beginPath();
      ctx.moveTo(-15.5, 38);
      ctx.quadraticCurveTo(-15, drop - 3, 0, drop);
      ctx.quadraticCurveTo(15, drop - 3, 15.5, 38);
      ctx.quadraticCurveTo(10, 44, 0, 43);
      ctx.quadraticCurveTo(-10, 44, -15.5, 38);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Independent Mustache Layer
  if (mustache !== 'none') {
    const mc = beardColor || hairColor;
    ctx.fillStyle = mc;
    if (mustache === 'trim') {
      ctx.beginPath(); ctx.moveTo(-6.5, 44.5); ctx.quadraticCurveTo(0, 42, 6.5, 44.5); ctx.quadraticCurveTo(0, 46, -6.5, 44.5); ctx.fill();
    } else if (mustache === 'handlebar') {
      ctx.strokeStyle = mc; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 43.2); ctx.quadraticCurveTo(-7, 42.5, -10.5, 47.5);
      ctx.moveTo(0, 43.2); ctx.quadraticCurveTo(7, 42.5, 10.5, 47.5);
      ctx.stroke();
    } else if (mustache === 'thick') {
      ctx.beginPath(); ctx.moveTo(-9, 45.2); ctx.quadraticCurveTo(0, 40.5, 9, 45.2); ctx.quadraticCurveTo(0, 48.2, -9, 45.2); ctx.fill();
    }
  } else if (bStyle === 'short_beard' || bStyle === 'full_beard') {
    ctx.fillStyle = beardColor || hairColor;
    ctx.beginPath();
    ctx.moveTo(-7, 44);
    ctx.quadraticCurveTo(0, 41, 7, 44);
    ctx.quadraticCurveTo(0, 46, -7, 44);
    ctx.fill();
  }

  // Mouth expression
  ctx.strokeStyle = beard ? shadeColor(skin, 0.62) : '#874c3e';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (expression === 'joyful') {
    ctx.moveTo(-5.5, 45.5);
    ctx.quadraticCurveTo(0, 49.5, 5.5, 45.5);
  } else if (expression === 'bold') {
    ctx.moveTo(-5, 46.5);
    ctx.quadraticCurveTo(0, 45, 5, 46.5);
  } else if (expression === 'thoughtful') {
    ctx.moveTo(-4.5, 46.2);
    ctx.quadraticCurveTo(0, 47.4, 4.5, 46);
  } else {
    ctx.moveTo(-4.5, 45.8);
    ctx.quadraticCurveTo(0, 48.2, 4.5, 45.8);
  }
  ctx.stroke();

  // Expressive Painted Eyes
  for (const side of [-1, 1]) {
    const ex = side * 6.8;
    const ey = 32.5;
    // Sclera
    ctx.fillStyle = '#fff9f0';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 3.6, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Iris
    ctx.fillStyle = '#4a3321';
    ctx.beginPath();
    ctx.arc(ex, ey + 0.2, 2.0, 0, Math.PI * 2);
    ctx.fill();
    // Pupil
    ctx.fillStyle = '#171112';
    ctx.beginPath();
    ctx.arc(ex, ey + 0.2, 1.0, 0, Math.PI * 2);
    ctx.fill();
    // Specular catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 0.8, ey - 0.6, 0.75, 0, Math.PI * 2);
    ctx.fill();
    // Upper lash line
    ctx.strokeStyle = '#241812';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(ex - 3.8, ey - 0.5);
    ctx.quadraticCurveTo(ex, ey - 3.2, ex + 3.8, ey - 0.3);
    ctx.stroke();

    // Eyebrows tailored to personality expression!
    ctx.strokeStyle = browCol;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    if (expression === 'bold') {
      ctx.moveTo(ex - side * 4, ey - 4.4);
      ctx.lineTo(ex + side * 4.2, ey - 6.6);
    } else if (expression === 'thoughtful') {
      ctx.moveTo(ex - side * 3.8, ey - 5.4);
      ctx.quadraticCurveTo(ex, ey - 6.8, ex + side * 3.8, ey - 5.0);
    } else {
      ctx.moveTo(ex - 4, ey - 5.2);
      ctx.quadraticCurveTo(ex, ey - 7.0, ex + 4, ey - 5.4);
    }
    ctx.stroke();
  }

  // Front Hair / Headscarf framing (supports bald & shaved!)
  if (hairStyle === 'bald') {
    ctx.fillStyle = 'rgba(255, 248, 232, 0.34)';
    ctx.beginPath(); ctx.ellipse(-5, 19, 6, 3.2, -0.35, 0, Math.PI * 2); ctx.fill();
  } else if (hairStyle === 'shaved') {
    ctx.fillStyle = 'rgba(48, 38, 32, 0.22)';
    ctx.beginPath();
    ctx.moveTo(-16, 26); ctx.quadraticCurveTo(-16, 14, 0, 14); ctx.quadraticCurveTo(16, 14, 16, 26);
    ctx.quadraticCurveTo(0, 18, -16, 26); ctx.closePath(); ctx.fill();
  } else if (hairStyle === 'headscarf') {
    const sg = ctx.createLinearGradient(0, 10, 0, 28);
    sg.addColorStop(0, shadeColor(trim, 1.25));
    sg.addColorStop(1, trim);
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(-18, 29);
    ctx.quadraticCurveTo(-18, 12, 0, 11);
    ctx.quadraticCurveTo(18, 12, 18, 29);
    ctx.quadraticCurveTo(10, 19, 0, 18);
    ctx.quadraticCurveTo(-10, 19, -18, 29);
    ctx.closePath();
    ctx.fill();
    // Tiny peek of hair band
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(-12, 22);
    ctx.quadraticCurveTo(0, 18, 12, 22);
    ctx.quadraticCurveTo(0, 22, -12, 22);
    ctx.fill();
  } else {
    const hg = ctx.createLinearGradient(0, 10, 0, 30);
    hg.addColorStop(0, hairHi);
    hg.addColorStop(0.55, hairColor);
    hg.addColorStop(1, hairDark);
    ctx.fillStyle = hg;
    if (recedingHair) {
      // Thoughtful scholar hairline (Paul)
      ctx.beginPath();
      ctx.moveTo(-17, 29);
      ctx.quadraticCurveTo(-18, 14, -7, 13);
      ctx.quadraticCurveTo(0, 17, 7, 13);
      ctx.quadraticCurveTo(18, 14, 17, 29);
      ctx.quadraticCurveTo(14, 21, 8, 20);
      ctx.quadraticCurveTo(0, 14, -8, 20);
      ctx.quadraticCurveTo(-14, 21, -17, 29);
      ctx.closePath();
      ctx.fill();
    } else if (hairStyle === 'curly') {
      for (const [hx, hy, r] of [[-12, 20, 6.5], [-5, 16, 7], [3, 15.5, 7], [11, 19, 6.5], [-15, 25, 5], [15, 25, 5]]) {
        ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(-18, 30);
      ctx.quadraticCurveTo(-19, 12, 0, 11);
      ctx.quadraticCurveTo(19, 12, 18, 30);
      ctx.quadraticCurveTo(12, 20, 3, 21);
      ctx.quadraticCurveTo(-2, 18, -8, 22);
      ctx.quadraticCurveTo(-14, 21, -18, 30);
      ctx.closePath();
      ctx.fill();
    }
    // Hair braid drape
    if (hairStyle === 'braid') {
      ctx.fillStyle = hairColor;
      ctx.beginPath();
      ctx.moveTo(13, 38);
      ctx.quadraticCurveTo(18, 52, 15, 68);
      ctx.lineTo(10, 67);
      ctx.quadraticCurveTo(12, 52, 9, 39);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = trim;
      ctx.fillRect(10, 63, 6, 3);
    }
    // Soft glossy hair sheen arc
    ctx.strokeStyle = 'rgba(255, 248, 225, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, 16);
    ctx.quadraticCurveTo(0, 13, 9, 16);
    ctx.stroke();
  }

  // Subtle rim light around face contour
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-15.5, 34);
  ctx.quadraticCurveTo(-16, 20, -4, 15);
  ctx.stroke();

  ctx.restore();
}

export function bakeDialoguePortraits() {
  const portraits = {};

  // 1) Jesus
  {
    const { c, ctx } = makePortraitCanvas(96);
    drawBackdrop(ctx, 96, 'jesus');
    drawBust(ctx, {
      skin: '#d9a477',
      hairColor: '#5c3821',
      hairStyle: 'long',
      tunic: '#f2ead7',
      trim: '#b84b3e',
      mantle: '#9e3832',
      beard: true,
      beardColor: '#4f2e1a',
      expression: 'warm',
      halo: true,
      rimColor: 'rgba(255, 244, 190, 0.72)',
    });
    portraits.jesus = c;
  }

  // 2) Paul (in Roman Prison)
  {
    const { c, ctx } = makePortraitCanvas(96);
    drawBackdrop(ctx, 96, 'paul');
    drawBust(ctx, {
      skin: '#cf9b72',
      hairColor: '#524944',
      hairStyle: 'short',
      recedingHair: true,
      tunic: '#7d684c',
      trim: '#c9a86b',
      mantle: '#6b2c3b',
      beard: true,
      beardColor: '#665e59',
      expression: 'thoughtful',
      rimColor: 'rgba(255, 202, 128, 0.55)',
    });
    portraits.paul = c;
  }

  // 3) John the Baptist (Wilderness Forest & River)
  {
    const { c, ctx } = makePortraitCanvas(96);
    drawBackdrop(ctx, 96, 'john_baptist');
    drawBust(ctx, {
      skin: '#bc8458',
      hairColor: '#2e2017',
      hairStyle: 'curly',
      tunic: '#8a6239',
      trim: '#4a2e17',
      mantle: '#6e4b28',
      beard: true,
      beardColor: '#261a13',
      expression: 'bold',
      rimColor: 'rgba(218, 246, 215, 0.52)',
    });
    portraits.john_baptist = c;
  }

  // 4) Peter & John (Duo Bust Portrait beside Campfire!)
  {
    const { c, ctx } = makePortraitCanvas(96);
    drawBackdrop(ctx, 96, 'apostles');
    // John slightly right & warmer
    drawBust(ctx, {
      cx: 66,
      scale: 0.78,
      skin: '#dbab84',
      hairColor: '#5c3a24',
      hairStyle: 'wavy',
      tunic: '#3a7a69',
      trim: '#e0bc67',
      mantle: '#b58843',
      beard: false,
      expression: 'joyful',
      rimColor: 'rgba(255, 204, 125, 0.55)',
    });
    // Peter foreground left
    drawBust(ctx, {
      cx: 34,
      scale: 0.86,
      skin: '#c99267',
      hairColor: '#5e5652',
      hairStyle: 'short',
      tunic: '#356896',
      trim: '#c7a465',
      mantle: '#9c7849',
      beard: true,
      beardColor: '#736a64',
      expression: 'joyful',
      rimColor: 'rgba(255, 198, 118, 0.65)',
    });
    portraits.apostles = c;
  }

  // 5) Mary, Mother of Jesus (warm golden doorway & olive garden)
  {
    const { c, ctx } = makeCanvas(96, 96);
    drawBackdrop(ctx, 96, 'jesus');
    drawBust(ctx, {
      skin: '#e0b08a',
      hairColor: '#5c3c26',
      hairStyle: 'headscarf',
      tunic: '#e8dfc8',
      trim: '#4a6e9c',
      mantle: '#3f5f8c',
      beard: false,
      expression: 'warm',
      rimColor: 'rgba(255, 240, 188, 0.65)',
    });
    portraits.mary = c;
  }

  return portraits;
}

export function drawCustomPlayerPortrait(targetCtx, playerCfg, size) {
  const { c, ctx } = makePortraitCanvas(96);
  drawBackdrop(ctx, 96, 'player');
  const build = playerCfg.build || (playerCfg.age === 'kid' ? 'kid' : 'adult');
  const scaleMap = { kid: 0.90, slim: 0.94, adult: 0.98, broad: 1.04, heavy: 1.08 };
  drawBust(ctx, {
    cx: 48,
    scale: scaleMap[build] || 0.98,
    isKid: build === 'kid',
    skin: playerCfg.skin,
    hairColor: playerCfg.hairColor,
    eyebrowColor: playerCfg.matchBrows === false ? playerCfg.eyebrowColor : playerCfg.hairColor,
    hairStyle: playerCfg.hairStyle,
    sideburns: playerCfg.sideburns || 'none',
    mustache: playerCfg.mustache || 'none',
    beardStyle: playerCfg.beard || 'none',
    tunic: playerCfg.tunic,
    trim: playerCfg.trim,
    beard: false,
    expression: 'warm',
    rimColor: 'rgba(255, 244, 210, 0.45)',
  });
  targetCtx.clearRect(0, 0, size, size);
  targetCtx.imageSmoothingEnabled = true;
  targetCtx.imageSmoothingQuality = 'high';
  targetCtx.drawImage(c, 0, 0, size, size);
}
