import {Announcement} from '../types/bumsa';

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split(/\n+/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      if (lines.length > 0 && lines[lines.length - 1] !== '') {
        lines.push('');
      }
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawCornerOrnament(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-size / 2, -size / 2, size, size);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-size / 2, -size / 2, size, size);
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawGoldDivider(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  halfSpan: number
): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(200, 164, 100, 0.58)';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(centerX - halfSpan, y);
  ctx.lineTo(centerX - 18, y);
  ctx.moveTo(centerX + 18, y);
  ctx.lineTo(centerX + halfSpan, y);
  ctx.stroke();

  ctx.translate(centerX, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#D4B06A';
  ctx.fillRect(-5, -5, 10, 10);
  ctx.restore();
}

function loadSameOriginImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function renderAnnouncementPosterBlob(
  announcement: Announcement,
  options?: {logoSrc?: string}
): Promise<Blob> {
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await Promise.allSettled([
        document.fonts.load('700 54px "Fraunces"'),
        document.fonts.load('700 34px "Fraunces"'),
        document.fonts.load('700 20px "Plus Jakarta Sans"'),
        document.fonts.load('400 30px "Plus Jakarta Sans"'),
        document.fonts.load('600 22px "Plus Jakarta Sans"'),
      ]);
      await document.fonts.ready;
    } catch {
      // Proceed with available fonts
    }
  }

  const width = 1080;
  const contentMaxWidth = 840;
  const isUrgent = announcement.category === 'Urgent';
  const resolvedLogoSrc = options?.logoSrc || '/bumsa-icon-192.png';

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  if (!mctx) {
    throw new Error('Canvas 2D context unavailable.');
  }

  mctx.font = '700 52px "Fraunces", Georgia, serif';
  const titleLines = wrapTextLines(mctx, announcement.title, contentMaxWidth);

  mctx.font = '400 30px "Plus Jakarta Sans", -apple-system, sans-serif';
  const bodyLines = wrapTextLines(mctx, announcement.body, contentMaxWidth - 72);

  const titleHeight = titleLines.length * 64;
  const bodyLineHeight = 46;
  const bodyHeight = bodyLines.reduce(
    (sum, line) => sum + (line === '' ? 20 : bodyLineHeight),
    0
  );
  const bodyBoxHeight = Math.max(180, bodyHeight + 88);

  const estimatedHeight = 160 + 88 + titleHeight + 66 + bodyBoxHeight + 190;
  const height = Math.max(1220, estimatedHeight);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize announcement poster canvas.');
  }

  // Deep emerald background gradient (subtle warm crimson tint on Urgent border glow)
  const bg = ctx.createLinearGradient(0, 0, width, height);
  if (isUrgent) {
    bg.addColorStop(0, '#0C2B19');
    bg.addColorStop(0.5, '#134227');
    bg.addColorStop(1, '#081F12');
  } else {
    bg.addColorStop(0, '#092615');
    bg.addColorStop(0.48, '#124627');
    bg.addColorStop(1, '#071D10');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient glow behind headline
  const glow = ctx.createRadialGradient(
    width / 2,
    height * 0.28,
    30,
    width / 2,
    height * 0.28,
    500
  );
  glow.addColorStop(0, isUrgent ? 'rgba(217, 119, 6, 0.20)' : 'rgba(200, 164, 100, 0.16)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Corner geometric ornaments
  drawCornerOrnament(ctx, 88, 88, 38, 'rgba(200, 164, 100, 0.30)');
  drawCornerOrnament(ctx, width - 88, 88, 38, 'rgba(200, 164, 100, 0.30)');
  drawCornerOrnament(ctx, 88, height - 88, 38, 'rgba(200, 164, 100, 0.30)');
  drawCornerOrnament(ctx, width - 88, height - 88, 38, 'rgba(200, 164, 100, 0.30)');

  // Double gold frame
  ctx.strokeStyle = isUrgent ? 'rgba(234, 179, 8, 0.65)' : 'rgba(200, 164, 100, 0.58)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 42, 42, width - 84, height - 84, 24);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(200, 164, 100, 0.25)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 16);
  ctx.stroke();

  const footerHeight = 148;
  const innerTop = 104;
  const innerBottom = height - footerHeight - 40;
  const totalBlock = 84 + titleHeight + 58 + bodyBoxHeight;
  let y = innerTop + Math.max(16, (innerBottom - innerTop - totalBlock) * 0.44);

  // Category kicker & date
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = isUrgent ? '#FCD34D' : '#E6C98C';
  ctx.font = '700 22px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText(
    `${announcement.category.toUpperCase()} ANNOUNCEMENT`,
    width / 2,
    y
  );
  y += 38;

  ctx.fillStyle = 'rgba(243, 239, 230, 0.72)';
  ctx.font = '500 19px "JetBrains Mono", monospace';
  ctx.fillText(announcement.publishedAt, width / 2, y);
  y += 50;

  // Headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 52px "Fraunces", Georgia, serif';
  for (const line of titleLines) {
    ctx.fillText(line, width / 2, y);
    y += 64;
  }

  // Divider
  y += 18;
  drawGoldDivider(ctx, width / 2, y, 160);
  y += 38;

  // Announcement body inset card
  const boxX = (width - contentMaxWidth) / 2;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  drawRoundedRect(ctx, boxX, y, contentMaxWidth, bodyBoxHeight, 20);
  ctx.fill();

  ctx.strokeStyle = 'rgba(200, 164, 100, 0.30)';
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, boxX, y, contentMaxWidth, bodyBoxHeight, 20);
  ctx.stroke();

  ctx.fillStyle = '#F3F4F1';
  ctx.font = '400 30px "Plus Jakarta Sans", -apple-system, sans-serif';
  let by = y + 44;
  for (const line of bodyLines) {
    if (line === '') {
      by += 20;
    } else {
      ctx.fillText(line, width / 2, by);
      by += bodyLineHeight;
    }
  }

  // Bottom branded footer with BUMSA Nagongera Campus
  const footerTop = height - footerHeight;
  ctx.strokeStyle = 'rgba(200, 164, 100, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(92, footerTop);
  ctx.lineTo(width - 92, footerTop);
  ctx.stroke();

  const safeLogoUrl =
    resolvedLogoSrc.startsWith('data:') || resolvedLogoSrc.startsWith('/')
      ? resolvedLogoSrc
      : '/bumsa-icon-192.png';
  const logoImg =
    (await loadSameOriginImage(safeLogoUrl)) ??
    (safeLogoUrl !== '/bumsa-icon-192.png'
      ? await loadSameOriginImage('/bumsa-icon-192.png')
      : null);

  const brandTitle = 'BUMSA Nagongera Campus';
  const brandSub = 'Busitema University Muslim Students Association';

  if (logoImg) {
    const iconSize = 46;
    ctx.font = '700 34px "Fraunces", Georgia, serif';
    const textW = ctx.measureText(brandTitle).width;
    const totalW = iconSize + 16 + textW;
    const startX = (width - totalW) / 2;
    const iconY = footerTop + 32;

    ctx.save();
    ctx.beginPath();
    ctx.arc(startX + iconSize / 2, iconY + iconSize / 2, iconSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoImg, startX, iconY, iconSize, iconSize);
    ctx.restore();

    ctx.strokeStyle = 'rgba(200, 164, 100, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(startX + iconSize / 2, iconY + iconSize / 2, iconSize / 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F7E4B5';
    ctx.font = '700 34px "Fraunces", Georgia, serif';
    ctx.fillText(brandTitle, startX + iconSize + 16, iconY + iconSize / 2 + 1);
  } else {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F7E4B5';
    ctx.font = '700 34px "Fraunces", Georgia, serif';
    ctx.fillText(brandTitle, width / 2, footerTop + 56);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(243, 239, 230, 0.68)';
  ctx.font = '500 18px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText(brandSub, width / 2, footerTop + 92);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not generate announcement poster.'));
      },
      'image/png',
      1
    );
  });
}
