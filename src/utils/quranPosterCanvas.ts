import {DailyReminder} from '../types/bumsa';

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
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

function loadSameOriginImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawGoldDivider(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  halfSpan: number
): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(200, 164, 100, 0.55)';
  ctx.lineWidth = 1.8;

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

export async function renderQuranReminderPosterBlob(
  reminder: DailyReminder,
  options?: {isIbnKathir?: boolean; logoSrc?: string}
): Promise<Blob> {
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await Promise.allSettled([
        document.fonts.load('400 54px "Amiri Quran"'),
        document.fonts.load('400 54px "Amiri"'),
        document.fonts.load('600 38px "Fraunces"'),
        document.fonts.load('italic 400 31px "Fraunces"'),
        document.fonts.load('700 34px "Fraunces"'),
        document.fonts.load('600 22px "Plus Jakarta Sans"'),
        document.fonts.load('400 24px "Plus Jakarta Sans"'),
      ]);
      await document.fonts.ready;
    } catch {
      // Proceed with available fonts
    }
  }

  const width = 1080;
  const contentMaxWidth = 840;
  const isIbnKathir =
    options?.isIbnKathir ??
    (reminder.id.startsWith('ibn-kathir-') ||
      reminder.source.toLowerCase().includes('ibn kathir'));
  const resolvedLogoSrc = options?.logoSrc || '/bumsa-icon-192.png';

  // Measure heights first using a scratch canvas
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  if (!mctx) {
    throw new Error('Canvas 2D context unavailable.');
  }

  mctx.font = '600 38px "Fraunces", Georgia, serif';
  const titleLines = wrapTextLines(mctx, reminder.title, contentMaxWidth);

  mctx.font = '400 54px "Amiri Quran", "Amiri", "Traditional Arabic", serif';
  const arabicLines = wrapTextLines(mctx, reminder.arabicText, contentMaxWidth - 20);

  mctx.font = 'italic 400 31px "Fraunces", Georgia, serif';
  const translationLines = wrapTextLines(
    mctx,
    `“${reminder.translation}”`,
    contentMaxWidth - 30
  );

  mctx.font = '500 22px "Plus Jakarta Sans", -apple-system, sans-serif';
  const sourceLines = wrapTextLines(mctx, reminder.source, contentMaxWidth - 40);

  const reflectionText = (reminder.reflection || '').trim();
  mctx.font = '400 24px "Plus Jakarta Sans", -apple-system, sans-serif';
  const reflectionLines = reflectionText
    ? wrapTextLines(mctx, reflectionText, contentMaxWidth - 96)
    : [];

  const titleHeight = titleLines.length * 48;
  const arabicHeight = arabicLines.length * 98;
  const translationHeight = translationLines.length * 44;
  const sourceHeight = sourceLines.length * 32;
  const tafsirBoxHeight =
    reflectionLines.length > 0 ? 74 + reflectionLines.length * 36 + 34 : 0;

  const estimatedContentHeight =
    145 + // top frame + header label
    titleHeight +
    46 +
    arabicHeight +
    52 + // divider
    translationHeight +
    28 +
    sourceHeight +
    (tafsirBoxHeight > 0 ? 44 + tafsirBoxHeight : 20) +
    210; // bottom branded footer

  const height = Math.max(1350, estimatedContentHeight);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize poster canvas.');
  }

  // Deep emerald background gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#092615');
  bg.addColorStop(0.45, '#124627');
  bg.addColorStop(1, '#071D10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Soft warm radial glow behind Arabic centerpiece
  const glow = ctx.createRadialGradient(width / 2, height * 0.34, 40, width / 2, height * 0.34, 480);
  glow.addColorStop(0, 'rgba(200, 164, 100, 0.14)');
  glow.addColorStop(0.6, 'rgba(20, 83, 45, 0.06)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Subtle geometric corner accents
  drawCornerOrnament(ctx, 88, 88, 38, 'rgba(200, 164, 100, 0.28)');
  drawCornerOrnament(ctx, width - 88, 88, 38, 'rgba(200, 164, 100, 0.28)');
  drawCornerOrnament(ctx, 88, height - 88, 38, 'rgba(200, 164, 100, 0.28)');
  drawCornerOrnament(ctx, width - 88, height - 88, 38, 'rgba(200, 164, 100, 0.28)');

  // Outer & inner antique gold double border
  ctx.strokeStyle = 'rgba(200, 164, 100, 0.58)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 42, 42, width - 84, height - 84, 24);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(200, 164, 100, 0.26)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 16);
  ctx.stroke();

  // Compute balanced vertical placement
  const footerHeight = 148;
  const innerTop = 104;
  const innerBottom = height - footerHeight - 44;
  const totalBlockHeight =
    66 +
    titleHeight +
    36 +
    arabicHeight +
    46 +
    translationHeight +
    24 +
    sourceHeight +
    (tafsirBoxHeight > 0 ? 40 + tafsirBoxHeight : 0);
  let y = innerTop + Math.max(12, (innerBottom - innerTop - totalBlockHeight) * 0.42);

  // Header kicker
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#E6C98C';
  ctx.font = '600 20px "Plus Jakarta Sans", -apple-system, sans-serif';
  const isRamadanVerse =
    reminder.id.startsWith('ramadan-quran-') ||
    reminder.id.startsWith('ibn-kathir-ramadan-') ||
    reminder.source.toLowerCase().includes('ramadan fasting');
  const kicker = isRamadanVerse
    ? 'RAMADAN FASTING  ·  TAFSIR IBN KATHIR'
    : isIbnKathir
      ? 'DAILY QUR’AN REMINDER  ·  TAFSIR IBN KATHIR'
      : 'DAILY QUR’AN REMINDER';
  ctx.fillText(kicker, width / 2, y);
  y += 38;

  ctx.fillStyle = 'rgba(243, 239, 230, 0.72)';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(reminder.date, width / 2, y);
  y += 42;

  // Surah title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 38px "Fraunces", Georgia, serif';
  for (const line of titleLines) {
    ctx.fillText(line, width / 2, y);
    y += 48;
  }
  y += 32;

  // Arabic Ayah (RTL)
  ctx.save();
  ctx.direction = 'rtl';
  ctx.fillStyle = '#FDF6E3';
  ctx.font = '400 54px "Amiri Quran", "Amiri", "Traditional Arabic", serif';
  for (const line of arabicLines) {
    ctx.fillText(line, width / 2, y);
    y += 98;
  }
  ctx.restore();

  // Divider
  y += 14;
  drawGoldDivider(ctx, width / 2, y, 160);
  y += 34;

  // Translation
  ctx.fillStyle = '#F3EFE6';
  ctx.font = 'italic 400 31px "Fraunces", Georgia, serif';
  for (const line of translationLines) {
    ctx.fillText(line, width / 2, y);
    y += 44;
  }
  y += 22;

  // Source attribution
  ctx.fillStyle = '#D9BC82';
  ctx.font = '600 21px "Plus Jakarta Sans", -apple-system, sans-serif';
  for (const line of sourceLines) {
    ctx.fillText(line, width / 2, y);
    y += 32;
  }

  // Tafsir / Reflection inset box
  if (reflectionLines.length > 0) {
    y += 36;
    const boxX = (width - contentMaxWidth) / 2;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    drawRoundedRect(ctx, boxX, y, contentMaxWidth, tafsirBoxHeight, 18);
    ctx.fill();

    ctx.strokeStyle = 'rgba(200, 164, 100, 0.28)';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, boxX, y, contentMaxWidth, tafsirBoxHeight, 18);
    ctx.stroke();

    ctx.fillStyle = '#E6C98C';
    ctx.font = '700 18px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(isIbnKathir ? 'TAFSIR IBN KATHIR' : 'REFLECTION', width / 2, y + 26);

    ctx.fillStyle = 'rgba(243, 244, 241, 0.92)';
    ctx.font = '400 24px "Plus Jakarta Sans", -apple-system, sans-serif';
    let ry = y + 66;
    for (const line of reflectionLines) {
      ctx.fillText(line, width / 2, ry);
      ry += 36;
    }
  }

  // Bottom Branded Footer Banner with BUMSA Nagongera Campus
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
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Could not generate poster image.'));
        }
      },
      'image/png',
      1
    );
  });
}

export async function downloadQuranReminderPoster(
  reminder: DailyReminder,
  options?: {isIbnKathir?: boolean}
): Promise<void> {
  const blob = await renderQuranReminderPosterBlob(reminder, options);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `BUMSA-Nagongera-Quran-${reminder.date}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
