import { CarPostData } from '../types/post';

const CANVAS_SIZE = 1600;

const COLORS = {
  navy: '#0F2348',
  footerNavy: '#091A38',
  royalBlue: '#1B66C3',
  gold: '#F5A623',
  white: '#FFFFFF',
  darkText: '#1E2430',
  placeholderBg: '#162E5C',
  placeholderLine: '#274782',
  placeholderText: '#7D98C8',
};

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

export function loadCachedImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  const existing = imageCache.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      imageCache.delete(src);
      resolve(null);
    };
    img.src = src;
  });

  imageCache.set(src, promise);
  return promise;
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  posYPercent = 50,
  zoom = 1
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dw, dh);
  ctx.clip();

  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = dw / dh;

  let drawW: number;
  let drawH: number;

  if (imgRatio > boxRatio) {
    drawH = dh * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = dw * zoom;
    drawH = drawW / imgRatio;
  }

  const extraX = drawW - dw;
  const extraY = drawH - dh;

  const offsetX = dx - extraX * 0.5;
  const offsetY = dy - extraY * (posYPercent / 100);

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();
}

function drawEmptyPhotoSlot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string
) {
  ctx.save();
  ctx.fillStyle = COLORS.placeholderBg;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = COLORS.placeholderLine;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

  // Subtle camera icon
  const cx = x + w / 2;
  const cy = y + h / 2 - 14;
  ctx.strokeStyle = COLORS.placeholderText;
  ctx.lineWidth = 3;
  roundedRectPath(ctx, cx - 24, cy - 15, 48, 34, 6);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy + 2, 9, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = COLORS.placeholderText;
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, cy + 44);
  ctx.restore();
}

function drawFacebookIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  const r = size / 2;
  ctx.fillStyle = COLORS.white;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.footerNavy;
  ctx.font = `800 ${Math.round(size * 0.92)}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('f', cx + 1, cy + r * 0.68);
  ctx.restore();
}

function drawInstagramIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  const half = size / 2;
  ctx.strokeStyle = COLORS.white;
  ctx.lineWidth = 2.6;
  roundedRectPath(ctx, cx - half, cy - half, size, size, size * 0.28);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.23, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = COLORS.white;
  ctx.beginPath();
  ctx.arc(cx + size * 0.28, cy - size * 0.28, size * 0.065, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMailIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  const w = size * 1.12;
  const h = size * 0.82;
  const x = cx - w / 2;
  const y = cy - h / 2;
  ctx.strokeStyle = COLORS.white;
  ctx.lineWidth = 2.5;
  roundedRectPath(ctx, x, y, w, h, 3);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x + 2, y + 2);
  ctx.lineTo(cx, cy + 2);
  ctx.lineTo(x + w - 2, y + 2);
  ctx.stroke();
  ctx.restore();
}

function drawGlobeIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  const r = size * 0.48;
  ctx.strokeStyle = COLORS.white;
  ctx.lineWidth = 2.3;

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.48, r, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.stroke();
  ctx.restore();
}

export async function renderCarPostCanvas(
  canvas: HTMLCanvasElement,
  data: CarPostData,
  options: { showEmptyLabels?: boolean } = {}
): Promise<void> {
  const { showEmptyLabels = true } = options;

  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready;
  }

  canvas.width = CANVAS_SIZE;
  canvas.height = CANVAS_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Preload all images in parallel
  const [heroImg, logoImg, ...detailImgs] = await Promise.all([
    loadCachedImage(data.heroImage),
    loadCachedImage(data.logoImage),
    ...data.detailImages.map((src) => loadCachedImage(src)),
  ]);

  // 1. Base Navy Background
  ctx.fillStyle = COLORS.navy;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // 2. Hero Main Car Photo (y: 0..896)
  if (heroImg) {
    drawCoverImage(ctx, heroImg, 0, 0, CANVAS_SIZE, 896, data.heroPositionY, data.heroZoom);
  } else {
    drawEmptyPhotoSlot(
      ctx,
      0,
      0,
      CANVAS_SIZE,
      896,
      showEmptyLabels ? 'Upload Main Car Photo' : ''
    );
  }

  // 3. Top-Left PJS Ventures Logo Card (45, 45, 176x176)
  if (logoImg || data.logoImage) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = COLORS.white;
    roundedRectPath(ctx, 45, 45, 176, 176, 16);
    ctx.fill();
    ctx.restore();

    if (logoImg) {
      ctx.save();
      roundedRectPath(ctx, 45, 45, 176, 176, 16);
      ctx.clip();
      ctx.drawImage(logoImg, 51, 51, 164, 164);
      ctx.restore();
    }
  }

  // 4. Top-Right Deal Badge ("PORT BALANCE DEAL")
  const badgeText = data.dealBadge.trim().toUpperCase();
  if (badgeText) {
    ctx.save();
    let badgeFontSize = 56;
    ctx.font = `700 ${badgeFontSize}px "Barlow Condensed", sans-serif`;
    let badgeTextWidth = ctx.measureText(badgeText).width;
    while (badgeTextWidth > 680 && badgeFontSize > 34) {
      badgeFontSize -= 2;
      ctx.font = `700 ${badgeFontSize}px "Barlow Condensed", sans-serif`;
      badgeTextWidth = ctx.measureText(badgeText).width;
    }
    const badgeW = Math.max(460, Math.min(780, badgeTextWidth + 68));
    const badgeH = 96;
    const badgeX = CANVAS_SIZE - 46 - badgeW;
    const badgeY = 52;

    ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = COLORS.gold;
    roundedRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 6);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.fillStyle = COLORS.navy;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, badgeX + badgeW / 2, badgeY + badgeH / 2 + 2);
    ctx.restore();
  }

  // 5. Title Banner (y: 751..896, flush left)
  const mainTitle = (data.carTitleMain.trim() || 'VEHICLE MODEL').toUpperCase();
  const highlightTitle = data.carTitleHighlight.trim().toUpperCase();
  const hasHighlight = highlightTitle.length > 0;

  ctx.save();
  let titleFontSize = 94;
  const maxTitleTextWidth = 1420;
  const measureTitle = (size: number) => {
    ctx.font = `800 ${size}px "Barlow Condensed", sans-serif`;
    const w1 = ctx.measureText(mainTitle).width;
    const spaceW = hasHighlight ? ctx.measureText(' ').width : 0;
    const w2 = hasHighlight ? ctx.measureText(highlightTitle).width : 0;
    return { w1, spaceW, w2, total: w1 + spaceW + w2 };
  };

  let metrics = measureTitle(titleFontSize);
  while (metrics.total > maxTitleTextWidth && titleFontSize > 48) {
    titleFontSize -= 2;
    metrics = measureTitle(titleFontSize);
  }

  const bannerH = 145;
  const bannerY = 751;
  const bannerW = Math.max(843, Math.min(1540, metrics.total + 116));

  ctx.fillStyle = COLORS.navy;
  ctx.fillRect(0, bannerY, bannerW, bannerH);

  ctx.font = `800 ${titleFontSize}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const textY = bannerY + bannerH / 2 + 3;

  ctx.fillStyle = COLORS.white;
  ctx.fillText(mainTitle, 48, textY);

  if (hasHighlight) {
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(highlightTitle, 48 + metrics.w1 + metrics.spaceW, textY);
  }
  ctx.restore();

  // 6. 5-Thumbnail Strip (y: 896..1134)
  ctx.fillStyle = COLORS.navy;
  ctx.fillRect(0, 896, CANVAS_SIZE, 240);

  const thumbSlots = [
    { x: 0, w: 315 },
    { x: 321, w: 315 },
    { x: 643, w: 314 },
    { x: 964, w: 315 },
    { x: 1285, w: 315 },
  ];

  thumbSlots.forEach((slot, idx) => {
    const img = detailImgs[idx];
    if (img) {
      drawCoverImage(ctx, img, slot.x, 900, slot.w, 232, 50, 1);
    } else {
      drawEmptyPhotoSlot(
        ctx,
        slot.x,
        900,
        slot.w,
        232,
        showEmptyLabels ? `Photo ${idx + 1}` : ''
      );
    }
  });

  // 7. Price & Arrival Section (y: 1134..1294)
  // Left Bright Blue Price Box
  const priceText = `${data.pricePrefix}${data.priceAmount.trim() || '0'}`;
  const sub1 = data.priceSubLine1.trim().toUpperCase();
  const sub2 = data.priceSubLine2.trim().toUpperCase();
  const hasSub = sub1.length > 0 || sub2.length > 0;

  ctx.save();
  let priceFontSize = 84;
  ctx.font = `700 ${priceFontSize}px "Barlow Condensed", sans-serif`;
  let priceW = ctx.measureText(priceText).width;

  ctx.font = `700 24px "Plus Jakarta Sans", sans-serif`;
  const subW = hasSub
    ? Math.max(ctx.measureText(sub1).width, ctx.measureText(sub2).width)
    : 0;

  while (60 + priceW + (hasSub ? 22 + subW : 0) + 46 > 960 && priceFontSize > 48) {
    priceFontSize -= 2;
    ctx.font = `700 ${priceFontSize}px "Barlow Condensed", sans-serif`;
    priceW = ctx.measureText(priceText).width;
  }

  const priceBoxW = Math.max(828, 60 + priceW + (hasSub ? 22 + subW : 0) + 46);
  const priceBoxY = 1158;
  const priceBoxH = 118;

  ctx.fillStyle = COLORS.royalBlue;
  ctx.fillRect(0, priceBoxY, priceBoxW, priceBoxH);

  ctx.fillStyle = COLORS.white;
  ctx.font = `700 ${priceFontSize}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(priceText, 60, priceBoxY + priceBoxH / 2 + 2);

  if (hasSub) {
    const subX = 60 + priceW + 22;
    ctx.font = `700 24px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    if (sub1 && sub2) {
      ctx.fillText(sub1, subX, priceBoxY + priceBoxH / 2 - 14);
      ctx.fillText(sub2, subX, priceBoxY + priceBoxH / 2 + 16);
    } else {
      ctx.fillText(sub1 || sub2, subX, priceBoxY + priceBoxH / 2 + 1);
    }
  }
  ctx.restore();

  // Right Arrival Info
  ctx.save();
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  let arrivalFontSize = 36;
  ctx.font = `600 ${arrivalFontSize}px "Plus Jakarta Sans", sans-serif`;
  const maxArrivalW = CANVAS_SIZE - 60 - (priceBoxW + 30);
  while (ctx.measureText(data.arrivalLine1).width > maxArrivalW && arrivalFontSize > 22) {
    arrivalFontSize -= 1;
    ctx.font = `600 ${arrivalFontSize}px "Plus Jakarta Sans", sans-serif`;
  }

  ctx.fillStyle = COLORS.white;
  ctx.fillText(data.arrivalLine1, 1540, 1192);

  ctx.fillStyle = COLORS.gold;
  ctx.font = `700 ${arrivalFontSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(data.arrivalDate || 'TBA', 1540, 1244);
  ctx.restore();

  // 8. Four Specs Columns (y: 1294..1392)
  const specs = [
    { label: data.spec1Label, value: data.spec1Value },
    { label: data.spec2Label, value: data.spec2Value },
    { label: data.spec3Label, value: data.spec3Value },
    { label: data.spec4Label, value: data.spec4Value },
  ];

  const specXPositions = [60, 436, 812, 1188];
  const specColW = 351;
  const tabY = 1294;
  const tabH = 36;
  const valY = 1330;
  const valH = 62;

  specs.forEach((spec, idx) => {
    const colX = specXPositions[idx];
    const labelText = spec.label.trim();
    const valText = spec.value.trim() || '—';

    // Blue tab
    if (labelText) {
      ctx.save();
      ctx.font = `700 20px "Plus Jakarta Sans", sans-serif`;
      const lblW = ctx.measureText(labelText).width;
      const tabW = Math.min(specColW, Math.max(70, lblW + 32));
      ctx.fillStyle = COLORS.royalBlue;
      ctx.fillRect(colX, tabY, tabW, tabH);

      ctx.fillStyle = COLORS.white;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelText, colX + 14, tabY + tabH / 2 + 1);
      ctx.restore();
    }

    // White value box
    ctx.save();
    ctx.fillStyle = COLORS.white;
    ctx.fillRect(colX, valY, specColW, valH);

    let valFontSize = 31;
    ctx.font = `700 ${valFontSize}px "Plus Jakarta Sans", sans-serif`;
    while (ctx.measureText(valText).width > specColW - 28 && valFontSize > 18) {
      valFontSize -= 1;
      ctx.font = `700 ${valFontSize}px "Plus Jakarta Sans", sans-serif`;
    }

    ctx.fillStyle = COLORS.darkText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(valText, colX + specColW / 2, valY + valH / 2 + 1);
    ctx.restore();
  });

  // 9. Tagline ("Pay the balance. Get the Bill of Lading.")
  if (data.tagline.trim()) {
    ctx.save();
    let tagFontSize = 31;
    ctx.font = `700 ${tagFontSize}px "Plus Jakarta Sans", sans-serif`;
    while (ctx.measureText(data.tagline).width > 1480 && tagFontSize > 20) {
      tagFontSize -= 1;
      ctx.font = `700 ${tagFontSize}px "Plus Jakarta Sans", sans-serif`;
    }
    ctx.fillStyle = COLORS.gold;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(data.tagline, CANVAS_SIZE / 2, 1442);
    ctx.restore();
  }

  // 10. Footer Contact Bar (y: 1488..1600)
  ctx.fillStyle = COLORS.footerNavy;
  ctx.fillRect(0, 1488, CANVAS_SIZE, 112);

  ctx.save();
  ctx.font = `600 26px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = COLORS.white;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  // Left side socials
  if (data.socialFb.trim()) {
    drawFacebookIcon(ctx, 76, 1522, 30);
    ctx.fillText(data.socialFb, 108, 1523);
  }
  if (data.socialIg.trim()) {
    drawInstagramIcon(ctx, 76, 1567, 29);
    ctx.fillText(data.socialIg, 108, 1568);
  }

  // Right side email & website (icons vertically aligned)
  const emailW = data.email.trim() ? ctx.measureText(data.email).width : 0;
  const webW = data.website.trim() ? ctx.measureText(data.website).width : 0;
  const maxRightTextW = Math.max(emailW, webW);

  if (maxRightTextW > 0) {
    const rightTextX = 1540 - maxRightTextW;
    const rightIconCX = rightTextX - 28;

    if (data.email.trim()) {
      drawMailIcon(ctx, rightIconCX, 1522, 26);
      ctx.fillText(data.email, rightTextX, 1523);
    }
    if (data.website.trim()) {
      drawGlobeIcon(ctx, rightIconCX, 1567, 28);
      ctx.fillText(data.website, rightTextX, 1568);
    }
  }
  ctx.restore();
}
