import type { FortuneEntry, SimpleCardContent } from '../types/omikuji';

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function wrapJapaneseText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  const noStartChars = '。、！？」』）.,!?)]}';

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const testLine = line + ch;
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      if (noStartChars.includes(ch)) {
        lines.push(testLine);
        line = '';
      } else {
        lines.push(line);
        line = ch;
      }
    } else {
      line = testLine;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  maxWidth: number,
  baseSize: number,
  minSize: number,
  fontFamily: string,
  color: string,
  weight: string = 'bold'
) {
  let size = baseSize;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${fontFamily}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 1;
  }
  ctx.font = `${weight} ${size}px ${fontFamily}`;
  ctx.fillText(text, cx, cy);
}

function drawPlumBlossom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  petalColor: string,
  centerColor: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = petalColor;
  for (let i = 0; i < 5; i += 1) {
    const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * r * 0.62, Math.sin(angle) * r * 0.62, r * 0.46, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.23, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSunRays(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rayCount: number,
  radius: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  const step = (Math.PI * 2) / rayCount;
  for (let i = 0; i < rayCount; i += 1) {
    const a0 = i * step;
    const a1 = a0 + step * 0.44;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawFuji(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  halfW: number,
  height: number,
  bodyColor: string,
  snowColor: string
) {
  ctx.save();
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.moveTo(cx - halfW, baseY);
  ctx.quadraticCurveTo(cx - halfW * 0.34, baseY - height * 0.38, cx - halfW * 0.14, baseY - height);
  ctx.lineTo(cx + halfW * 0.14, baseY - height);
  ctx.quadraticCurveTo(cx + halfW * 0.34, baseY - height * 0.38, cx + halfW, baseY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = snowColor;
  ctx.beginPath();
  ctx.moveTo(cx - halfW * 0.14, baseY - height);
  ctx.lineTo(cx + halfW * 0.14, baseY - height);
  ctx.lineTo(cx + halfW * 0.36, baseY - height * 0.56);
  ctx.lineTo(cx + halfW * 0.18, baseY - height * 0.64);
  ctx.lineTo(cx + halfW * 0.04, baseY - height * 0.5);
  ctx.lineTo(cx - halfW * 0.12, baseY - height * 0.64);
  ctx.lineTo(cx - halfW * 0.34, baseY - height * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCloudPuff(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  fill: string,
  stroke?: string | null
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(-44, 8, 28, 0, Math.PI * 2);
  ctx.arc(-14, -10, 34, 0, Math.PI * 2);
  ctx.arc(22, -4, 30, 0, Math.PI * 2);
  ctx.arc(50, 12, 24, 0, Math.PI * 2);
  ctx.rect(-46, 8, 98, 28);
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-44, 8, 28, Math.PI * 0.75, Math.PI * 1.9);
    ctx.arc(-14, -10, 34, Math.PI * 1.05, Math.PI * 1.92);
    ctx.arc(22, -4, 30, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(50, 12, 24, Math.PI * 1.2, Math.PI * 0.35);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCornerBrackets(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  len: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y + len);
  ctx.lineTo(x, y);
  ctx.lineTo(x + len, y);
  ctx.moveTo(x + w - len, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + len);
  ctx.moveTo(x, y + h - len);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x + len, y + h);
  ctx.moveTo(x + w - len, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w, y + h - len);
  ctx.stroke();
  ctx.restore();
}

interface SheepOpts {
  mood?: 'happy' | 'wink' | 'goofy' | 'serene' | 'smug' | 'normal';
  crown?: boolean;
  glasses?: boolean;
  scarfColor?: string;
  explorerHat?: boolean;
  apron?: boolean;
  woolColor?: string;
  halo?: boolean;
}

function drawArtSheep(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  opts: SheepOpts = {}
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (opts.halo) {
    ctx.save();
    ctx.strokeStyle = '#f2d06b';
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(0, -68, 42, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Legs
  ctx.fillStyle = '#1b2a47';
  const legs = [-50, -24, 24, 50];
  for (const lx of legs) {
    roundRectPath(ctx, lx - 8, 52, 16, 44, 7);
    ctx.fill();
  }

  // Wool puffs
  const woolFill = opts.woolColor ?? '#fffdf8';
  const puffs = [
    [-56, -10, 42],
    [-22, -36, 46],
    [24, -34, 46],
    [58, -6, 42],
    [58, 30, 38],
    [22, 42, 44],
    [-22, 42, 44],
    [-56, 28, 38],
    [0, 8, 54],
  ];
  ctx.fillStyle = '#1b2a47';
  for (const [px, py, r] of puffs) {
    ctx.beginPath();
    ctx.arc(px, py, r + 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = woolFill;
  for (const [px, py, r] of puffs) {
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Merchant apron for profit_story
  if (opts.apron) {
    ctx.fillStyle = '#1b2a47';
    roundRectPath(ctx, -38, 22, 76, 54, 10);
    ctx.fill();
    ctx.strokeStyle = '#d8b04f';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#f5ebd0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 26px "Shippori Mincho", serif';
    ctx.fillText('羊', 0, 50);
  }

  // Scarf
  if (opts.scarfColor) {
    ctx.fillStyle = opts.scarfColor;
    roundRectPath(ctx, -40, 30, 80, 20, 9);
    ctx.fill();
    ctx.strokeStyle = '#1b2a47';
    ctx.lineWidth = 3;
    ctx.stroke();
    roundRectPath(ctx, 18, 42, 20, 34, 6);
    ctx.fill();
    ctx.stroke();
  }

  // Ears
  ctx.fillStyle = '#1b2a47';
  ctx.beginPath();
  ctx.ellipse(-52, -8, 24, 11, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(52, -8, 24, 11, 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Face
  ctx.fillStyle = '#1b2a47';
  ctx.beginPath();
  ctx.ellipse(0, 4, 40, 45, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bangs
  const bangs = [
    [-20, -34, 16],
    [0, -40, 19],
    [20, -34, 16],
  ];
  ctx.fillStyle = woolFill;
  ctx.strokeStyle = '#1b2a47';
  ctx.lineWidth = 3.5;
  for (const [bx, by, r] of bangs) {
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  for (const [bx, by, r] of bangs) {
    ctx.beginPath();
    ctx.arc(bx, by, r - 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cheeks
  ctx.fillStyle = 'rgba(218, 96, 86, 0.62)';
  ctx.beginPath();
  ctx.ellipse(-23, 12, 7.5, 4.5, 0, 0, Math.PI * 2);
  ctx.ellipse(23, 12, 7.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.strokeStyle = '#fffdf8';
  ctx.fillStyle = '#fffdf8';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  const mood = opts.mood ?? 'happy';
  if (mood === 'happy' || mood === 'serene') {
    ctx.beginPath();
    ctx.arc(-14, -1, 6, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(14, -1, 6, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  } else if (mood === 'wink') {
    ctx.beginPath();
    ctx.arc(-14, -2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111c33';
    ctx.beginPath();
    ctx.arc(-14, -2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(14, -1, 6, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  } else if (mood === 'goofy') {
    ctx.beginPath();
    ctx.moveTo(-20, -4);
    ctx.lineTo(-10, 0);
    ctx.lineTo(-20, 4);
    ctx.moveTo(20, -4);
    ctx.lineTo(10, 0);
    ctx.lineTo(20, 4);
    ctx.stroke();
  } else if (mood === 'smug') {
    ctx.beginPath();
    ctx.moveTo(-21, -2);
    ctx.lineTo(-8, 1);
    ctx.moveTo(8, 1);
    ctx.lineTo(21, -2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-14, -2, 5, 0, Math.PI * 2);
    ctx.arc(14, -2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111c33';
    ctx.beginPath();
    ctx.arc(-14, -2, 2.2, 0, Math.PI * 2);
    ctx.arc(14, -2, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mouth
  ctx.strokeStyle = '#f6f0e3';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(0, 19);
  ctx.moveTo(-9, 22);
  ctx.quadraticCurveTo(-3, 28, 0, 19);
  ctx.quadraticCurveTo(3, 28, 9, 22);
  ctx.stroke();

  if (opts.glasses) {
    ctx.strokeStyle = '#d8b04f';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(-14, -2, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(14, -2, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3, -2);
    ctx.lineTo(3, -2);
    ctx.stroke();
  }

  if (opts.crown) {
    ctx.fillStyle = '#e5be57';
    ctx.strokeStyle = '#7b5813';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-26, -54);
    ctx.lineTo(-32, -80);
    ctx.lineTo(-10, -66);
    ctx.lineTo(0, -88);
    ctx.lineTo(10, -66);
    ctx.lineTo(32, -80);
    ctx.lineTo(26, -54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b43427';
    ctx.beginPath();
    ctx.arc(0, -62, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (opts.explorerHat) {
    ctx.fillStyle = '#c9a66b';
    ctx.strokeStyle = '#1b2a47';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -48, 46, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -50, 28, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b43427';
    ctx.fillRect(-26, -55, 52, 7);
  }

  ctx.restore();
}

function drawIllustrationScene(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  pw: number,
  ph: number,
  fortune: FortuneEntry
) {
  const cx = px + pw / 2;
  const bottom = py + ph;

  ctx.save();
  ctx.beginPath();
  ctx.rect(px, py, pw, ph);
  ctx.clip();

  const sky = ctx.createLinearGradient(0, py, 0, bottom);

  switch (fortune.key) {
    case 'singularity': {
      sky.addColorStop(0, '#0f1b33');
      sky.addColorStop(0.65, '#2b3460');
      sky.addColorStop(1, '#5a4526');
      ctx.fillStyle = sky;
      ctx.fillRect(px, py, pw, ph);
      drawSunRays(ctx, cx, py + ph * 0.5, 24, 480, '#f0cc69', 0.28);
      ctx.strokeStyle = '#f0cc69';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, py + ph * 0.52, 248, 86, -0.22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#d7b4f5';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, py + ph * 0.52, 198, 66, 0.22, 0, Math.PI * 2);
      ctx.stroke();
      drawStar(ctx, px + 95, py + 76, 17, 6, '#f6d67a');
      drawStar(ctx, px + 560, py + 92, 15, 5, '#e7c6f0');
      drawStar(ctx, px + 520, py + 290, 12, 4, '#f6d67a');
      drawStar(ctx, px + 142, py + 298, 11, 4, '#fff3cf');
      drawArtSheep(ctx, cx, py + ph * 0.58, 1.05, { mood: 'happy', crown: true, halo: true });
      break;
    }
    case 'golden_cloud': {
      sky.addColorStop(0, '#c6932f');
      sky.addColorStop(0.55, '#f2dfa8');
      sky.addColorStop(1, '#fcf4dc');
      ctx.fillStyle = sky;
      ctx.fillRect(px, py, pw, ph);
      drawSunRays(ctx, cx, py + ph * 0.64, 18, 440, '#fff7dc', 0.36);
      ctx.fillStyle = '#c84b36';
      ctx.beginPath();
      ctx.arc(cx - 125, py + 175, 58, 0, Math.PI * 2);
      ctx.fill();
      drawFuji(ctx, cx + 145, bottom - 28, 185, 175, '#25395b', '#fffdf8');
      drawCloudPuff(ctx, px + 145, bottom - 84, 1.02, '#f4d378', '#9f7521');
      drawCloudPuff(ctx, px + 530, bottom - 70, 0.9, '#f4d378', '#9f7521');
      drawStar(ctx, px + 120, py + 72, 13, 5, '#fffdf8');
      drawStar(ctx, px + 540, py + 68, 16, 6, '#fffdf8');
      drawArtSheep(ctx, cx - 10, py + ph * 0.56, 1.04, { mood: 'happy', halo: true });
      drawCloudPuff(ctx, cx - 10, bottom - 44, 1.5, '#fff5d4', '#a67c22');
      break;
    }
    case 'space_sheep': {
      sky.addColorStop(0, '#0a1428');
      sky.addColorStop(0.55, '#233262');
      sky.addColorStop(1, '#583f72');
      ctx.fillStyle = sky;
      ctx.fillRect(px, py, pw, ph);
      // Rainbow nebula ribbon
      const neb = ctx.createLinearGradient(px, py + ph * 0.25, px + pw, py + ph * 0.72);
      neb.addColorStop(0, 'rgba(130, 195, 255, 0.25)');
      neb.addColorStop(0.5, 'rgba(232, 165, 240, 0.28)');
      neb.addColorStop(1, 'rgba(248, 212, 112, 0.28)');
      ctx.fillStyle = neb;
      ctx.beginPath();
      ctx.ellipse(cx, py + ph * 0.48, 300, 96, -0.18, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 18; i += 1) {
        const sx = px + ((i * 97 + 31) % (pw - 40)) + 20;
        const sy = py + ((i * 61 + 19) % (ph - 40)) + 20;
        drawStar(ctx, sx, sy, i % 3 === 0 ? 10 : 6, i % 3 === 0 ? 4 : 2.5, i % 2 === 0 ? '#fff3cf' : '#9ee5f5');
      }
      // Planet
      ctx.fillStyle = '#d8b04f';
      ctx.beginPath();
      ctx.arc(px + 115, py + 118, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff5d4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(px + 115, py + 118, 60, 14, -0.32, 0, Math.PI * 2);
      ctx.stroke();
      drawArtSheep(ctx, cx, py + ph * 0.56, 1.04, { mood: 'wink', glasses: true, woolColor: '#fff9e6', halo: true });
      break;
    }
    case 'infinite_happiness': {
      sky.addColorStop(0, '#e3be66');
      sky.addColorStop(0.55, '#faedd2');
      sky.addColorStop(1, '#f8e0ea');
      ctx.fillStyle = sky;
      ctx.fillRect(px, py, pw, ph);
      drawSunRays(ctx, cx, py + ph * 0.5, 20, 440, '#fff9e8', 0.42);
      // Multiple smiling sheep silhouettes multiplying in background!
      drawArtSheep(ctx, cx - 180, py + ph * 0.66, 0.54, { mood: 'happy', woolColor: '#fff8ea' });
      drawArtSheep(ctx, cx + 180, py + ph * 0.66, 0.54, { mood: 'happy', woolColor: '#fff8ea' });
      drawArtSheep(ctx, cx - 110, py + ph * 0.46, 0.42, { mood: 'wink', woolColor: '#fff3da' });
      drawArtSheep(ctx, cx + 112, py + ph * 0.46, 0.42, { mood: 'wink', woolColor: '#fff3da' });
      drawPlumBlossom(ctx, px + 88, py + 82, 22, '#c84b3e', '#f4d378');
      drawPlumBlossom(ctx, px + 585, py + 88, 22, '#d16d88', '#f4d378');
      drawPlumBlossom(ctx, px + 495, py + 126, 14, '#c84b3e', '#f4d378');
      drawStar(ctx, cx, py + 62, 16, 6, '#b43427');
      drawArtSheep(ctx, cx, py + ph * 0.62, 1.0, { mood: 'happy', crown: true });
      break;
    }
    case 'revolution': {
      sky.addColorStop(0, '#1b2a47');
      sky.addColorStop(0.7, '#344c75');
      sky.addColorStop(1, '#eee2c8');
      ctx.fillStyle = sky;
      ctx.fillRect(px, py, pw, ph);
      drawSunRays(ctx, px + pw * 0.8, py + ph * 0.25, 20, 500, '#b43427', 0.26);
      drawSunRays(ctx, px + pw * 0.8, py + ph * 0.25, 12, 500, '#e8c463', 0.22);
      ctx.fillStyle = '#e7d7b8';
      ctx.fillRect(px, bottom - 76, pw, 76);
      drawArtSheep(ctx, cx - 26, py + ph * 0.58, 1.02, { mood: 'wink', glasses: true });
      ctx.strokeStyle = '#d8b04f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx + 88, py + 96);
      ctx.lineTo(cx + 72, bottom - 68);
      ctx.stroke();
      ctx.fillStyle = '#b43427';
      ctx.beginPath();
      ctx.moveTo(cx + 88, py + 98);
      ctx.lineTo(cx + 186, py + 128);
      ctx.lineTo(cx + 86, py + 162);
      ctx.closePath();
      ctx.fill();
      drawStar(ctx, cx + 122, py + 130, 10, 4, '#f6d67a');
      break;
    }
    case 'fluffy_revolution': {
      sky.addColorStop(0, '#b6cde3');
      sky.addColorStop(0.58, '#edf1f6');
      sky.addColorStop(1, '#f7f1e6');
      ctx.fillStyle = sky;
      ctx.fillRect(px, py, pw, ph);
      drawSunRays(ctx, px + 145, py + 110, 18, 420, '#ffffff', 0.45);
      // Giant billowing wool-wave
      drawCloudPuff(ctx, px + 120, bottom - 92, 1.35, '#fffdf8', '#1b2a47');
      drawCloudPuff(ctx, px + 340, bottom - 110, 1.45, '#fffdf8', '#1b2a47');
      drawCloudPuff(ctx, px + 560, bottom - 90, 1.3, '#fffdf8', '#1b2a47');
      drawPlumBlossom(ctx, px + 95, py + 84, 20, '#b43427', '#f2cf74');
      drawPlumBlossom(ctx, px + 568, py + 94, 22, '#c84b3e', '#f2cf74');
      drawArtSheep(ctx, cx, py + ph * 0.56, 1.03, { mood: 'happy', scarfColor: '#b43427' });
      break;
    }
    case 'miracle_route': {
      sky.addColorStop(0, '#f3dfc0');
      sky.addColorStop(0.65, '#f9f2e4');
      sky.addColorStop(1, '#d8e2c9');
      ctx.fillStyle = sky;
      ctx.fillRect(px, py, pw, ph);
      // Winding golden shortcut road leading to small torii gate
      ctx.fillStyle = '#385745';
      ctx.fillRect(px, bottom - 140, pw, 140);
      ctx.fillStyle = '#f2dfb0';
      ctx.beginPath();
      ctx.moveTo(cx - 28, bottom - 140);
      ctx.quadraticCurveTo(cx + 120, bottom - 92, cx - 120, bottom);
      ctx.lineTo(cx + 95, bottom);
      ctx.quadraticCurveTo(cx + 210, bottom - 95, cx + 26, bottom - 140);
      ctx.closePath();
      ctx.fill();
      // Distant gold torii
      ctx.fillStyle = '#b43427';
      ctx.fillRect(cx - 56, bottom - 208, 112, 12);
      ctx.fillRect(cx - 42, bottom - 196, 10, 56);
      ctx.fillRect(cx + 32, bottom - 196, 10, 56);
      drawStar(ctx, cx, bottom - 234, 14, 5, '#d8b04f');
      drawArtSheep(ctx, cx - 12, py + ph * 0.58, 0.96, { mood: 'wink', explorerHat: true });
      break;
    }
    case 'oracle': {
      sky.addColorStop(0, '#efe3c6');
      sky.addColorStop(1, '#f9f3e6');
      ctx.fillStyle = sky;
      ctx.fillRect(px, py, pw, ph);
      drawSunRays(ctx, cx, py + ph * 0.45, 22, 420, '#d8b04f', 0.25);
      ctx.fillStyle = '#b43427';
      ctx.fillRect(cx - 170, py + 76, 340, 22);
      ctx.fillRect(cx - 148, py + 118, 296, 14);
      ctx.fillRect(cx - 118, py + 88, 22, bottom - (py + 88) - 46);
      ctx.fillRect(cx + 96, py + 88, 22, bottom - (py + 88) - 46);
      ctx.fillStyle = '#1b2a47';
      ctx.fillRect(cx - 178, py + 70, 356, 10);
      ctx.fillStyle = '#e2d4b7';
      ctx.fillRect(px, bottom - 68, pw, 68);
      drawArtSheep(ctx, cx - 18, py + ph * 0.62, 0.96, { mood: 'serene' });
      // Steaming hojicha teacup
      ctx.fillStyle = '#2d446b';
      roundRectPath(ctx, cx + 104, bottom - 116, 48, 52, 8);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + 118, bottom - 126);
      ctx.quadraticCurveTo(cx + 110, bottom - 148, cx + 124, bottom - 166);
      ctx.moveTo(cx + 136, bottom - 126);
      ctx.quadraticCurveTo(cx + 144, bottom - 148, cx + 132, bottom - 166);
      ctx.stroke();
      drawPlumBlossom(ctx, px + 76, py + 84, 20, '#b43427', '#f2cf74');
      drawPlumBlossom(ctx, px + 590, py + 108, 18, '#b43427', '#f2cf74');
      break;
    }
    case 'profit_story': {
      sky.addColorStop(0, '#f2dfa8');
      sky.addColorStop(1, '#fcf5e3');
      ctx.fillStyle = sky;
      ctx.fillRect(px, py, pw, ph);
      drawSunRays(ctx, cx, py + ph * 0.56, 18, 440, '#c8922b', 0.2);
      // Golden koban coins scattered around
      const coins = [
        [px + 120, bottom - 95],
        [px + 178, bottom - 66],
        [px + 540, bottom - 98],
        [px + 492, bottom - 64],
      ];
      for (const [kx, ky] of coins) {
        ctx.fillStyle = '#e5be57';
        ctx.strokeStyle = '#8b6516';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(kx, ky, 22, 34, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#8b6516';
        ctx.fillRect(kx - 7, ky - 7, 14, 14);
      }
      ctx.fillStyle = '#dfd0b4';
      ctx.fillRect(px, bottom - 54, pw, 54);
      drawArtSheep(ctx, cx, py + ph * 0.57, 1.02, { mood: 'smug', apron: true });
      break;
    }
    case 'kedama': {
      sky.addColorStop(0, '#dcd6ee');
      sky.addColorStop(1, '#f3eff9');
      ctx.fillStyle = sky;
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = '#51487a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let t = 0; t < Math.PI * 5.2; t += 0.14) {
        const rr = 152 + Math.sin(t * 2.8) * 28;
        const lx = cx + Math.cos(t) * rr * 1.45;
        const ly = py + ph * 0.5 + Math.sin(t) * rr * 0.72;
        if (t === 0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      ctx.stroke();
      const drawYarn = (bx: number, by: number, r: number, c: string) => {
        ctx.fillStyle = c;
        ctx.strokeStyle = '#2d274d';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(bx - 4, by, r * 0.85, -0.8, 0.9);
        ctx.stroke();
      };
      drawYarn(px + 128, bottom - 76, 36, '#6e64a3');
      drawYarn(px + 548, bottom - 82, 32, '#877db8');
      drawYarn(px + 558, py + 110, 24, '#51487a');
      ctx.fillStyle = '#d3cce8';
      ctx.fillRect(px, bottom - 56, pw, 56);
      drawArtSheep(ctx, cx, py + ph * 0.58, 1.0, { mood: 'goofy', scarfColor: '#6e64a3' });
      break;
    }
    case 'daikichi': {
      sky.addColorStop(0, '#f3dfbe');
      sky.addColorStop(1, '#fcf4e1');
      ctx.fillStyle = sky;
      ctx.fillRect(px, py, pw, ph);
      drawSunRays(ctx, px + 195, py + 170, 22, 480, '#b43427', 0.25);
      ctx.fillStyle = '#b43427';
      ctx.beginPath();
      ctx.arc(px + 195, py + 170, 60, 0, Math.PI * 2);
      ctx.fill();
      drawFuji(ctx, cx + 125, bottom - 52, 220, 200, '#1b2a47', '#fffdf8');
      ctx.fillStyle = '#1b2a47';
      ctx.fillRect(px, bottom - 52, pw, 52);
      drawPlumBlossom(ctx, px + 84, py + 76, 22, '#b43427', '#f2cf74');
      drawPlumBlossom(ctx, px + 585, py + 84, 24, '#b43427', '#f2cf74');
      drawArtSheep(ctx, cx - 28, py + ph * 0.58, 1.03, { mood: 'happy' });
      ctx.save();
      ctx.translate(cx + 96, py + ph * 0.54);
      ctx.rotate(0.18);
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = '#b43427';
      ctx.lineWidth = 4;
      roundRectPath(ctx, -22, -50, 44, 100, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b43427';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 28px "Shippori Mincho", serif';
      ctx.fillText('吉', 0, 2);
      ctx.restore();
      break;
    }
    case 'kichi': {
      sky.addColorStop(0, '#c8d6e8');
      sky.addColorStop(1, '#f4efe2');
      ctx.fillStyle = sky;
      ctx.fillRect(px, py, pw, ph);
      drawCloudPuff(ctx, px + 150, py + 104, 0.85, '#fffdf8', null);
      drawCloudPuff(ctx, px + 525, py + 90, 0.9, '#fffdf8', null);
      ctx.fillStyle = '#2c4166';
      ctx.beginPath();
      ctx.moveTo(px, bottom);
      ctx.quadraticCurveTo(px + 200, bottom - 150, px + 460, bottom - 84);
      ctx.quadraticCurveTo(px + 560, bottom - 60, px + pw, bottom - 110);
      ctx.lineTo(px + pw, bottom);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1b2a47';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(px, py + 70);
      ctx.quadraticCurveTo(px + 105, py + 45, px + 175, py + 82);
      ctx.stroke();
      drawPlumBlossom(ctx, px + 92, py + 58, 22, '#b43427', '#f2cf74');
      drawPlumBlossom(ctx, px + 152, py + 80, 16, '#c84b3e', '#f2cf74');
      drawArtSheep(ctx, cx - 22, py + ph * 0.59, 1.0, { mood: 'happy' });
      ctx.fillStyle = '#b43427';
      ctx.strokeStyle = '#1b2a47';
      ctx.lineWidth = 3;
      roundRectPath(ctx, cx + 90, bottom - 112, 48, 52, 8);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 140, bottom - 86, 13, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      break;
    }
    case 'chukichi': {
      sky.addColorStop(0, '#ead9b7');
      sky.addColorStop(1, '#f8f3e8');
      ctx.fillStyle = sky;
      ctx.fillRect(px, py, pw, ph);
      drawSunRays(ctx, px + pw * 0.5, py + 185, 16, 440, '#fff7de', 0.42);
      ctx.fillStyle = '#d8b04f';
      ctx.beginPath();
      ctx.arc(px + pw * 0.5, py + 185, 58, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1b2a47';
      ctx.beginPath();
      ctx.moveTo(px, bottom);
      ctx.quadraticCurveTo(px + 220, bottom - 120, px + 400, bottom - 84);
      ctx.quadraticCurveTo(px + 540, bottom - 54, px + pw, bottom - 118);
      ctx.lineTo(px + pw, bottom);
      ctx.closePath();
      ctx.fill();
      drawPlumBlossom(ctx, px + 96, py + 114, 20, '#b43427', '#f2cf74');
      drawPlumBlossom(ctx, px + 575, py + 102, 22, '#b43427', '#f2cf74');
      drawArtSheep(ctx, cx - 22, py + ph * 0.58, 1.0, { mood: 'happy' });
      break;
    }
    case 'suekichi': {
      sky.addColorStop(0, '#eee0c4');
      sky.addColorStop(1, '#f8f2e4');
      ctx.fillStyle = sky;
      ctx.fillRect(px, py, pw, ph);
      drawSunRays(ctx, px + 150, py + 162, 18, 440, '#b43427', 0.22);
      ctx.fillStyle = '#c84b36';
      ctx.beginPath();
      ctx.arc(px + 150, py + 162, 50, 0, Math.PI * 2);
      ctx.fill();
      drawFuji(ctx, px + 245, bottom - 80, 185, 165, '#1b2a47', '#fffdf8');
      ctx.fillStyle = '#25395b';
      ctx.fillRect(px, bottom - 90, pw, 90);
      const drawSprout = (sx: number, sy: number) => {
        ctx.strokeStyle = '#6da155';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy - 22);
        ctx.stroke();
        ctx.fillStyle = '#7bb85e';
        ctx.beginPath();
        ctx.ellipse(sx - 10, sy - 24, 12, 6, -0.4, 0, Math.PI * 2);
        ctx.ellipse(sx + 10, sy - 24, 12, 6, 0.4, 0, Math.PI * 2);
        ctx.fill();
      };
      drawSprout(px + 142, bottom - 40);
      drawSprout(px + 558, bottom - 34);
      drawArtSheep(ctx, cx, py + ph * 0.59, 0.99, { mood: 'happy', explorerHat: true });
      break;
    }
    case 'kyo': {
      sky.addColorStop(0, '#2a3d5f');
      sky.addColorStop(0.55, '#597196');
      sky.addColorStop(1, '#f0e5cc');
      ctx.fillStyle = sky;
      ctx.fillRect(px, py, pw, ph);
      // Warm sunbeam breaking through clouds
      ctx.fillStyle = 'rgba(245, 224, 148, 0.36)';
      ctx.beginPath();
      ctx.moveTo(px + 445, py);
      ctx.lineTo(px + 555, py);
      ctx.lineTo(px + 415, bottom);
      ctx.lineTo(px + 220, bottom);
      ctx.closePath();
      ctx.fill();
      drawCloudPuff(ctx, px + 125, py + 76, 0.95, '#3b4f73', null);
      drawCloudPuff(ctx, px + 545, py + 82, 0.8, '#4a6088', null);
      ctx.fillStyle = '#cfe0f5';
      for (const [dx, dy] of [
        [105, 130],
        [152, 152],
        [92, 178],
        [170, 198],
      ]) {
        ctx.beginPath();
        ctx.ellipse(px + dx, py + dy, 4, 9, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#e2d4b7';
      ctx.fillRect(px, bottom - 62, pw, 62);
      drawArtSheep(ctx, cx - 22, py + ph * 0.59, 0.99, { mood: 'happy', scarfColor: '#b43427' });
      // Sweet kotatsu mikan!
      ctx.fillStyle = '#e07a22';
      ctx.strokeStyle = '#1b2a47';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx + 108, bottom - 68, 30, 25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4e7d3b';
      ctx.beginPath();
      ctx.ellipse(cx + 116, bottom - 95, 11, 5, -0.4, 0, Math.PI * 2);
      ctx.fill();
      drawStar(ctx, cx + 136, bottom - 110, 10, 4, '#f6d67a');
      break;
    }
  }

  // Vermilion Seal Stamp (1 character)
  ctx.fillStyle = '#b43427';
  roundRectPath(ctx, px + 20, bottom - 66, 48, 48, 7);
  ctx.fill();
  ctx.strokeStyle = '#fff5ea';
  ctx.lineWidth = 2;
  roundRectPath(ctx, px + 24, bottom - 62, 40, 40, 4);
  ctx.stroke();
  ctx.fillStyle = '#fffdf8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 28px "Shippori Mincho", "Hiragino Mincho ProN", serif';
  ctx.fillText(fortune.sealChar, px + 44, bottom - 41);

  ctx.restore();

  ctx.strokeStyle = '#1b2a47';
  ctx.lineWidth = 5;
  ctx.strokeRect(px, py, pw, ph);
}

/**
 * 縦長2:3（800×1200）の木版画風おみくじ札をCanvasへ描画する。
 * 簡易おみくじおよびモック画像生成の両方で共通利用できる。
 */
export function renderOmikujiCardToCanvas(
  canvas: HTMLCanvasElement,
  fortune: FortuneEntry,
  content: SimpleCardContent,
  options?: {
    isMock?: boolean;
    greetingLine?: string;
    footerText?: string;
  }
): void {
  const w = 800;
  const h = 1200;
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background washi paper
  ctx.fillStyle = fortune.rarity === 'ultra' ? '#fbf3dd' : '#f6f0e3';
  ctx.fillRect(0, 0, w, h);

  // Subtle washi grain specks
  ctx.fillStyle = fortune.rarity === 'ultra' ? 'rgba(200, 150, 40, 0.16)' : 'rgba(166, 140, 100, 0.13)';
  for (let i = 0; i < 280; i += 1) {
    const x = ((i * 73) % (w - 30)) + 15;
    const y = ((i * 139) % (h - 30)) + 15;
    ctx.fillRect(x, y, i % 9 === 0 ? 3 : 2, i % 9 === 0 ? 3 : 2);
  }

  const accentColor =
    fortune.rarity === 'ultra'
      ? '#a67c22'
      : fortune.rarity === 'special'
      ? '#51487a'
      : fortune.rarity === 'rare'
      ? '#9e2b21'
      : '#1b2a47';

  const fortuneColor =
    fortune.rarity === 'ultra'
      ? '#9c7116'
      : fortune.rarity === 'special'
      ? '#51487a'
      : '#b43427';

  // Outer frame
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = fortune.rarity === 'ultra' ? 10 : 8;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  ctx.strokeStyle = fortune.rarity === 'ultra' ? '#e1bd60' : '#cabca0';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(50, 50, w - 100, h - 100);

  drawCornerBrackets(ctx, 26, 26, w - 52, h - 52, 28, accentColor);

  // Illustration (approx 34% height)
  drawIllustrationScene(ctx, 64, 66, w - 128, 392, fortune);

  // Title & fortune name & probability
  ctx.fillStyle = '#1b2a47';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px "Shippori Mincho", "Hiragino Mincho ProN", serif';
  ctx.fillText('ひつじのおみくじ 2027', w / 2, 498);

  const rarityText =
    fortune.rarity === 'ultra'
      ? '激レア'
      : fortune.rarity === 'rare'
      ? 'レア'
      : fortune.rarity === 'special'
      ? '特殊'
      : '通常';

  drawFittedText(
    ctx,
    fortune.name,
    w / 2,
    562,
    620,
    fortune.name.length >= 9 ? 46 : fortune.name.length >= 7 ? 54 : 66,
    34,
    '"Shippori Mincho", "Hiragino Mincho ProN", serif',
    fortuneColor
  );

  ctx.fillStyle = '#2d3544';
  ctx.font = 'bold 21px "Zen Kaku Gothic New", "Hiragino Kaku Gothic ProN", sans-serif';
  ctx.fillText(`${rarityText}  ·  出現確率 ${fortune.probLabel}`, w / 2, 616);

  // Optional personalized line (for mock preview only)
  const boxTop = options?.greetingLine ? 666 : 642;
  const boxH = options?.greetingLine ? 300 : 324;
  if (options?.greetingLine) {
    drawFittedText(
      ctx,
      options.greetingLine,
      w / 2,
      644,
      630,
      20,
      16,
      '"Zen Kaku Gothic New", "Hiragino Kaku Gothic ProN", sans-serif',
      '#1b2a47',
      'bold'
    );
  }

  // Story box
  const boxX = 68;
  const boxW = w - 136;
  ctx.fillStyle = '#fffdf8';
  roundRectPath(ctx, boxX, boxTop, boxW, boxH, 12);
  ctx.fill();
  ctx.strokeStyle = fortune.rarity === 'ultra' ? '#e1bd60' : '#dfd2b8';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#1e2430';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  let fontSize = 24;
  ctx.font = `500 ${fontSize}px "Zen Kaku Gothic New", "Hiragino Kaku Gothic ProN", sans-serif`;
  let lines = wrapJapaneseText(ctx, content.text, boxW - 58);
  let lineHeight = 39;
  if (lines.length >= 7) {
    fontSize = 21;
    ctx.font = `500 ${fontSize}px "Zen Kaku Gothic New", "Hiragino Kaku Gothic ProN", sans-serif`;
    lines = wrapJapaneseText(ctx, content.text, boxW - 54);
    lineHeight = 34;
  }
  if (lines.length >= 9) {
    fontSize = 19;
    ctx.font = `500 ${fontSize}px "Zen Kaku Gothic New", "Hiragino Kaku Gothic ProN", sans-serif`;
    lines = wrapJapaneseText(ctx, content.text, boxW - 52);
    lineHeight = 30;
  }
  const totalTextH = lines.length * lineHeight;
  let ty = boxTop + Math.max(18, (boxH - totalTextH) / 2);
  for (const line of lines) {
    ctx.fillText(line, boxX + 29, ty);
    ty += lineHeight;
  }

  // Divider
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(82, 994);
  ctx.lineTo(w - 82, 994);
  ctx.stroke();

  // Lucky item & action
  drawFittedText(
    ctx,
    `ラッキーアイテム：${content.item}`,
    w / 2,
    1034,
    620,
    23,
    17,
    '"Zen Kaku Gothic New", "Hiragino Kaku Gothic ProN", sans-serif',
    '#1e2430'
  );

  drawFittedText(
    ctx,
    `ラッキーアクション：${content.action}`,
    w / 2,
    1072,
    620,
    23,
    16,
    '"Zen Kaku Gothic New", "Hiragino Kaku Gothic ProN", sans-serif',
    '#1e2430'
  );

  // Footer line (comfortably inside inner border bottom y=1150)
  ctx.fillStyle = '#6c6558';
  ctx.font = '15px "Zen Kaku Gothic New", "Hiragino Kaku Gothic ProN", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    options?.footerText ?? '令和九年 新春・ひつじのおみくじ',
    w / 2,
    1118
  );

  // Clear unmistakable stamp when rendered as Mock preview
  if (options?.isMock) {
    ctx.save();
    ctx.translate(w - 134, 96);
    ctx.rotate(0.1);
    ctx.fillStyle = 'rgba(27, 42, 71, 0.9)';
    roundRectPath(ctx, -84, -20, 168, 40, 6);
    ctx.fill();
    ctx.strokeStyle = '#f5ebd0';
    ctx.lineWidth = 2;
    roundRectPath(ctx, -80, -16, 160, 32, 4);
    ctx.stroke();
    ctx.fillStyle = '#fcf8ee';
    ctx.font = 'bold 16px "Zen Kaku Gothic New", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('モック試作画像', 0, 1);
    ctx.restore();
  }
}
