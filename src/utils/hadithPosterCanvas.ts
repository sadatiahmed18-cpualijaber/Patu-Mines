import type {BookHadithEntry} from '../data/ramadanContent';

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

function loadSameOriginImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function renderHadithPosterBlob(
  hadith: BookHadithEntry,
  options?: {dateLabel?: string; isDaily?: boolean; logoSrc?: string}
): Promise<Blob> {
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await Promise.allSettled([
        document.fonts.load('400 44px "Amiri Quran"'),
        document.fonts.load('400 44px "Amiri"'),
        document.fonts.load('600 38px "Fraunces"'),
        document.fonts.load('italic 400 28px "Fraunces"'),
        document.fonts.load('700 34px "Fraunces"'),
        document.fonts.load('600 22px "Plus Jakarta Sans"'),
        document.fonts.load('400 23px "Plus Jakarta Sans"'),
      ]);
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts
    }
  }

  const width = 1080;
  const contentMaxWidth = 860;
  const isLong = hadith.arabic.length > 650 || hadith.english.length > 850;
  const isVeryLong = hadith.arabic.length > 1100 || hadith.english.length > 1400;

  const arabicFontSize = isVeryLong ? 30 : isLong ? 35 : 42;
  const arabicLineH = isVeryLong ? 58 : isLong ? 68 : 80;
  const latinFontSize = isVeryLong ? 19 : isLong ? 21 : 23;
  const latinLineH = isVeryLong ? 29 : isLong ? 32 : 35;
  const engFontSize = isVeryLong ? 21 : isLong ? 24 : 27;
  const engLineH = isVeryLong ? 31 : isLong ? 35 : 40;

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  if (!mctx) {
    throw new Error('Canvas 2D context unavailable.');
  }

  mctx.font = '600 38px "Fraunces", Georgia, serif';
  const titleLines = wrapTextLines(mctx, hadith.title, contentMaxWidth);

  mctx.font = `400 ${arabicFontSize}px "Amiri Quran", "Amiri", "Traditional Arabic", serif`;
  const arabicLines = wrapTextLines(mctx, hadith.arabic, contentMaxWidth - 16);

  mctx.font = `italic 400 ${latinFontSize}px "Plus Jakarta Sans", -apple-system, sans-serif`;
  const latinLines = wrapTextLines(mctx, hadith.latin, contentMaxWidth - 36);

  mctx.font = `italic 400 ${engFontSize}px "Fraunces", Georgia, serif`;
  const englishLines = wrapTextLines(mctx, `“${hadith.english}”`, contentMaxWidth - 28);

  mctx.font = '600 20px "Plus Jakarta Sans", -apple-system, sans-serif';
  const gradeSuffix = hadith.grade ? `  ·  Grade: ${hadith.grade}` : '';
  const sourceLines = wrapTextLines(
    mctx,
    `Narrated by ${hadith.narrator}  ·  ${hadith.source}${gradeSuffix}`,
    contentMaxWidth - 24
  );

  mctx.font = '400 23px "Plus Jakarta Sans", -apple-system, sans-serif';
  const meaningLines = wrapTextLines(mctx, hadith.meaning, contentMaxWidth - 88);

  mctx.font = '400 22px "Plus Jakarta Sans", -apple-system, sans-serif';
  const hasLessons = Array.isArray(hadith.lessons) && hadith.lessons.length > 0;
  const lessonWrapped: string[][] = hasLessons
    ? hadith.lessons.map((lesson, idx) =>
        wrapTextLines(mctx, `${idx + 1}. ${lesson}`, contentMaxWidth - 88)
      )
    : [];
  const totalLessonLines = lessonWrapped.reduce((sum, l) => sum + l.length, 0);

  const latinBoxHeight = 56 + latinLines.length * latinLineH + 22;
  const meaningLessonsBoxHeight = hasLessons
    ? 66 +
      meaningLines.length * 34 +
      36 +
      34 +
      totalLessonLines * 32 +
      (hadith.lessons.length - 1) * 10 +
      32
    : 66 + meaningLines.length * 34 + 32;

  const estimatedContentHeight =
    112 + // top pad
    76 + // kicker + date
    titleLines.length * 48 +
    28 +
    arabicLines.length * arabicLineH +
    26 +
    latinBoxHeight +
    46 + // divider
    englishLines.length * engLineH +
    22 +
    sourceLines.length * 29 +
    36 +
    meaningLessonsBoxHeight +
    64 +
    148; // footer

  const height = Math.max(1350, estimatedContentHeight);
  // Keep canvas safely inside browser height limits
  const safeHeight = Math.min(height, 4200);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = safeHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize hadith poster canvas.');
  }

  // Deep emerald gradient background
  const bg = ctx.createLinearGradient(0, 0, width, safeHeight);
  bg.addColorStop(0, '#092615');
  bg.addColorStop(0.5, '#124627');
  bg.addColorStop(1, '#071D10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, safeHeight);

  // Subtle gold radial glow behind header & Arabic
  const glow = ctx.createRadialGradient(width / 2, Math.min(460, safeHeight * 0.28), 30, width / 2, Math.min(460, safeHeight * 0.28), 520);
  glow.addColorStop(0, 'rgba(200, 164, 100, 0.14)');
  glow.addColorStop(0.65, 'rgba(20, 83, 45, 0.05)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, safeHeight);

  // Corner star ornaments
  drawCornerOrnament(ctx, 88, 88, 36, 'rgba(200, 164, 100, 0.28)');
  drawCornerOrnament(ctx, width - 88, 88, 36, 'rgba(200, 164, 100, 0.28)');
  drawCornerOrnament(ctx, 88, safeHeight - 88, 36, 'rgba(200, 164, 100, 0.28)');
  drawCornerOrnament(ctx, width - 88, safeHeight - 88, 36, 'rgba(200, 164, 100, 0.28)');

  // Antique gold double frame
  ctx.strokeStyle = 'rgba(200, 164, 100, 0.58)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 42, 42, width - 84, safeHeight - 84, 24);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(200, 164, 100, 0.26)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 56, 56, width - 112, safeHeight - 112, 16);
  ctx.stroke();

  const footerHeight = 148;
  const innerTop = 98;
  const innerBottom = safeHeight - footerHeight - 36;
  const blockH = estimatedContentHeight - 112 - footerHeight - 40;
  let y = innerTop + Math.max(8, (innerBottom - innerTop - blockH) * 0.35);

  // Header kicker
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#E6C98C';
  ctx.font = '700 20px "Plus Jakarta Sans", -apple-system, sans-serif';
  const totalLabel = hadith.totalCount ? ` OF ${hadith.totalCount}` : '';
  const bookHeader = (hadith.bookTitle || 'ARBA‘UN AL-NAWAWI').toUpperCase();
  const kicker = options?.isDaily
    ? `DAILY ${bookHeader}  ·  HADITH ${hadith.number}${totalLabel}`
    : `${bookHeader}  ·  HADITH #${hadith.number}${totalLabel}`;
  ctx.fillText(kicker, width / 2, y);
  y += 34;

  ctx.fillStyle = 'rgba(243, 239, 230, 0.72)';
  ctx.font = '500 17px "JetBrains Mono", monospace';
  const chapterOrPart = hadith.chapterLabel || hadith.collectionPart;
  const subLabel = options?.dateLabel
    ? `${options.dateLabel}  ·  ${chapterOrPart}`
    : chapterOrPart;
  ctx.fillText(subLabel, width / 2, y);
  y += 38;

  // Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 38px "Fraunces", Georgia, serif';
  for (const line of titleLines) {
    ctx.fillText(line, width / 2, y);
    y += 48;
  }
  y += 26;

  // Arabic Hadith text (RTL)
  ctx.save();
  ctx.direction = 'rtl';
  ctx.fillStyle = '#FDF6E3';
  ctx.font = `400 ${arabicFontSize}px "Amiri Quran", "Amiri", "Traditional Arabic", serif`;
  for (const line of arabicLines) {
    ctx.fillText(line, width / 2, y);
    y += arabicLineH;
  }
  ctx.restore();

  y += 20;

  // Latin-Arabic script box
  const boxX = (width - contentMaxWidth) / 2;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  drawRoundedRect(ctx, boxX, y, contentMaxWidth, latinBoxHeight, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200, 164, 100, 0.22)';
  ctx.lineWidth = 1.2;
  drawRoundedRect(ctx, boxX, y, contentMaxWidth, latinBoxHeight, 14);
  ctx.stroke();

  ctx.fillStyle = '#D9BC82';
  ctx.font = '700 15px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText('LATIN-ARABIC SCRIPT (TRANSLITERATION)', width / 2, y + 18);

  ctx.fillStyle = 'rgba(243, 239, 230, 0.88)';
  ctx.font = `italic 400 ${latinFontSize}px "Plus Jakarta Sans", -apple-system, sans-serif`;
  let ly = y + 48;
  for (const line of latinLines) {
    ctx.fillText(line, width / 2, ly);
    ly += latinLineH;
  }
  y += latinBoxHeight + 24;

  // Gold divider
  drawGoldDivider(ctx, width / 2, y, 160);
  y += 26;

  // English translation
  ctx.fillStyle = '#F3EFE6';
  ctx.font = `italic 400 ${engFontSize}px "Fraunces", Georgia, serif`;
  for (const line of englishLines) {
    ctx.fillText(line, width / 2, y);
    y += engLineH;
  }
  y += 18;

  // Narrator & Source
  ctx.fillStyle = '#D9BC82';
  ctx.font = '600 20px "Plus Jakarta Sans", -apple-system, sans-serif';
  for (const line of sourceLines) {
    ctx.fillText(line, width / 2, y);
    y += 29;
  }
  y += 28;

  // Meaning & Lessons Learned inset box
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  drawRoundedRect(ctx, boxX, y, contentMaxWidth, meaningLessonsBoxHeight, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200, 164, 100, 0.34)';
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, boxX, y, contentMaxWidth, meaningLessonsBoxHeight, 18);
  ctx.stroke();

  let my = y + 26;
  ctx.textAlign = 'left';
  const textLeft = boxX + 44;

  ctx.fillStyle = '#E6C98C';
  ctx.font = '700 17px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText('MEANING OF THE HADITH', textLeft, my);
  my += 34;

  ctx.fillStyle = 'rgba(243, 244, 241, 0.94)';
  ctx.font = '400 23px "Plus Jakarta Sans", -apple-system, sans-serif';
  for (const line of meaningLines) {
    ctx.fillText(line, textLeft, my);
    my += 34;
  }

  if (hasLessons) {
    my += 26;
    ctx.fillStyle = '#E6C98C';
    ctx.font = '700 17px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('LESSONS LEARNED', textLeft, my);
    my += 34;

    ctx.fillStyle = 'rgba(243, 244, 241, 0.92)';
    ctx.font = '400 22px "Plus Jakarta Sans", -apple-system, sans-serif';
    for (const lines of lessonWrapped) {
      for (const line of lines) {
        ctx.fillText(line, textLeft, my);
        my += 32;
      }
      my += 10;
    }
  }

  // Branded footer banner
  const footerTop = safeHeight - footerHeight;
  ctx.strokeStyle = 'rgba(200, 164, 100, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(92, footerTop);
  ctx.lineTo(width - 92, footerTop);
  ctx.stroke();

  const resolvedLogoSrc = options?.logoSrc || '/bumsa-icon-192.png';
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
          reject(new Error('Could not generate hadith poster image.'));
        }
      },
      'image/png',
      1
    );
  });
}
