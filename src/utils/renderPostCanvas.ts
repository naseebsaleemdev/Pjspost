import { CarPostData, PostTemplateId } from '../types/post';

const CANVAS_SIZE = 1600;

const COLORS = {
  navy: '#0F2348',
  footerNavy: '#091A38',
  royalBlue: '#1B66C3',
  gold: '#F5A623',
  white: '#FFFFFF',
  darkText: '#1E2430',
  lightBg: '#EEF2F7',
  lightBorder: '#CBD5E1',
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
  zoom = 1,
  radius = 0
) {
  ctx.save();
  if (radius > 0) {
    roundedRectPath(ctx, dx, dy, dw, dh, radius);
  } else {
    ctx.beginPath();
    ctx.rect(dx, dy, dw, dh);
  }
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
  label: string,
  radius = 0
) {
  ctx.save();
  if (radius > 0) {
    roundedRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
  }
  ctx.fillStyle = COLORS.placeholderBg;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = COLORS.placeholderLine;
  ctx.lineWidth = 2;
  if (radius > 0) {
    roundedRectPath(ctx, x + 1, y + 1, w - 2, h - 2, Math.max(0, radius - 1));
    ctx.stroke();
  } else {
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  }

  const cx = x + w / 2;
  const cy = y + h / 2 - (label ? 14 : 0);
  ctx.strokeStyle = COLORS.placeholderText;
  ctx.lineWidth = 3;
  roundedRectPath(ctx, cx - 24, cy - 15, 48, 34, 6);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy + 2, 9, 0, Math.PI * 2);
  ctx.stroke();

  if (label) {
    ctx.fillStyle = COLORS.placeholderText;
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy + 44);
  }
  ctx.restore();
}

function drawLightEmptyPhotoSlot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  radius = 0
) {
  ctx.save();
  if (radius > 0) {
    roundedRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
  }
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  if (radius > 0) {
    roundedRectPath(ctx, x + 1, y + 1, w - 2, h - 2, Math.max(0, radius - 1));
    ctx.stroke();
  } else {
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  }

  const cx = x + w / 2;
  const cy = y + h / 2 - (label ? 14 : 0);
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 3;
  roundedRectPath(ctx, cx - 24, cy - 15, 48, 34, 6);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy + 2, 9, 0, Math.PI * 2);
  ctx.stroke();

  if (label) {
    ctx.fillStyle = '#475569';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy + 44);
  }
  ctx.restore();
}

function drawFacebookIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fgColor = COLORS.white,
  letterColor = COLORS.footerNavy
) {
  ctx.save();
  const r = size / 2;
  ctx.fillStyle = fgColor;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = letterColor;
  ctx.font = `800 ${Math.round(size * 0.92)}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('f', cx + 1, cy + r * 0.68);
  ctx.restore();
}

function drawInstagramIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fgColor = COLORS.white
) {
  ctx.save();
  const half = size / 2;
  ctx.strokeStyle = fgColor;
  ctx.lineWidth = 2.6;
  roundedRectPath(ctx, cx - half, cy - half, size, size, size * 0.28);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.23, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = fgColor;
  ctx.beginPath();
  ctx.arc(cx + size * 0.28, cy - size * 0.28, size * 0.065, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMailIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fgColor = COLORS.white
) {
  ctx.save();
  const w = size * 1.12;
  const h = size * 0.82;
  const x = cx - w / 2;
  const y = cy - h / 2;
  ctx.strokeStyle = fgColor;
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

function drawGlobeIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fgColor = COLORS.white
) {
  ctx.save();
  const r = size * 0.48;
  ctx.strokeStyle = fgColor;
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

function drawLogoBadge(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  hasLogoSetting: boolean,
  x: number,
  y: number,
  size: number,
  radius = 16
) {
  if (!logoImg && !hasLogoSetting) return;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = COLORS.white;
  roundedRectPath(ctx, x, y, size, size, radius);
  ctx.fill();
  ctx.restore();

  if (logoImg) {
    ctx.save();
    roundedRectPath(ctx, x, y, size, size, radius);
    ctx.clip();
    const pad = Math.round(size * 0.034);
    ctx.drawImage(logoImg, x + pad, y + pad, size - pad * 2, size - pad * 2);
    ctx.restore();
  }
}

function drawDealBadge(
  ctx: CanvasRenderingContext2D,
  dealBadge: string,
  rightEdge: number,
  y: number,
  height = 96,
  minW = 460
) {
  const badgeText = dealBadge.trim().toUpperCase();
  if (!badgeText) return;

  ctx.save();
  let badgeFontSize = Math.round(height * 0.58);
  ctx.font = `700 ${badgeFontSize}px "Barlow Condensed", sans-serif`;
  let badgeTextWidth = ctx.measureText(badgeText).width;
  while (badgeTextWidth > 680 && badgeFontSize > 32) {
    badgeFontSize -= 2;
    ctx.font = `700 ${badgeFontSize}px "Barlow Condensed", sans-serif`;
    badgeTextWidth = ctx.measureText(badgeText).width;
  }
  const badgeW = Math.max(minW, Math.min(780, badgeTextWidth + 68));
  const badgeX = rightEdge - badgeW;

  ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = COLORS.gold;
  roundedRectPath(ctx, badgeX, y, badgeW, height, 6);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.fillStyle = COLORS.navy;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, badgeX + badgeW / 2, y + height / 2 + 2);
  ctx.restore();
}

function drawSpecColumns(
  ctx: CanvasRenderingContext2D,
  data: CarPostData,
  tabY: number,
  tabH = 36,
  valH = 62
) {
  const specs = [
    { label: data.spec1Label, value: data.spec1Value },
    { label: data.spec2Label, value: data.spec2Value },
    { label: data.spec3Label, value: data.spec3Value },
    { label: data.spec4Label, value: data.spec4Value },
  ];

  const specXPositions = [60, 436, 812, 1188];
  const specColW = 351;
  const valY = tabY + tabH;

  specs.forEach((spec, idx) => {
    const colX = specXPositions[idx];
    const labelText = spec.label.trim();
    const valText = spec.value.trim() || '—';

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
}

function drawFooterAndWatermark(
  ctx: CanvasRenderingContext2D,
  data: CarPostData,
  logoImg: HTMLImageElement | null
) {
  ctx.fillStyle = COLORS.footerNavy;
  ctx.fillRect(0, 1488, CANVAS_SIZE, 112);

  ctx.save();
  ctx.font = `600 26px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = COLORS.white;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  if (data.socialFb.trim()) {
    drawFacebookIcon(ctx, 76, 1522, 30);
    ctx.fillText(data.socialFb, 108, 1523);
  }
  if (data.socialIg.trim()) {
    drawInstagramIcon(ctx, 76, 1567, 29);
    ctx.fillText(data.socialIg, 108, 1568);
  }

  const emailW = data.email.trim() ? ctx.measureText(data.email).width : 0;
  const webW = data.website.trim() ? ctx.measureText(data.website).width : 0;
  const maxRightTextW = Math.max(emailW, webW);
  const contactRightEdge = data.showBottomWatermark ? 1296 : 1540;

  if (maxRightTextW > 0) {
    const rightTextX = contactRightEdge - maxRightTextW;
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

  if (data.showBottomWatermark) {
    ctx.save();
    const wmW = 224;
    const wmH = 80;
    const wmX = CANVAS_SIZE - 44 - wmW;
    const wmY = 1504;

    ctx.globalAlpha = 0.9;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.5;
    roundedRectPath(ctx, wmX, wmY, wmW, wmH, 10);
    ctx.fill();
    ctx.stroke();

    const iconSize = 64;
    const iconX = wmX + 8;
    const iconY = wmY + 8;
    ctx.fillStyle = COLORS.white;
    roundedRectPath(ctx, iconX, iconY, iconSize, iconSize, 8);
    ctx.fill();

    if (logoImg) {
      ctx.save();
      roundedRectPath(ctx, iconX, iconY, iconSize, iconSize, 8);
      ctx.clip();
      ctx.drawImage(logoImg, iconX + 2, iconY + 2, iconSize - 4, iconSize - 4);
      ctx.restore();
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('PJS Venture', iconX + iconSize + 12, wmY + wmH / 2 + 1);
    ctx.restore();
  }
}

function drawTagline(ctx: CanvasRenderingContext2D, tagline: string, y: number, color: string) {
  if (!tagline.trim()) return;
  ctx.save();
  let tagFontSize = 31;
  ctx.font = `700 ${tagFontSize}px "Plus Jakarta Sans", sans-serif`;
  while (ctx.measureText(tagline).width > 1480 && tagFontSize > 20) {
    tagFontSize -= 1;
    ctx.font = `700 ${tagFontSize}px "Plus Jakarta Sans", sans-serif`;
  }
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tagline, CANVAS_SIZE / 2, y);
  ctx.restore();
}

function renderClassicTemplate(
  ctx: CanvasRenderingContext2D,
  data: CarPostData,
  heroImg: HTMLImageElement | null,
  logoImg: HTMLImageElement | null,
  detailImgs: (HTMLImageElement | null)[],
  showEmptyLabels: boolean
) {
  ctx.fillStyle = COLORS.navy;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // Hero photo (y: 0..896)
  if (heroImg) {
    drawCoverImage(ctx, heroImg, 0, 0, CANVAS_SIZE, 896, data.heroPositionY, data.heroZoom);
  } else {
    drawEmptyPhotoSlot(ctx, 0, 0, CANVAS_SIZE, 896, showEmptyLabels ? 'Upload Main Car Photo' : '');
  }

  drawLogoBadge(ctx, logoImg, Boolean(data.logoImage), 45, 45, 176, 16);
  drawDealBadge(ctx, data.dealBadge, CANVAS_SIZE - 46, 52, 96, 460);

  // Title banner (y: 751..896)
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

  // 5-thumb strip (y: 896..1134)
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
      drawEmptyPhotoSlot(ctx, slot.x, 900, slot.w, 232, showEmptyLabels ? `Photo ${idx + 1}` : '');
    }
  });

  // Price & Arrival
  const priceText = `${data.pricePrefix}${data.priceAmount.trim() || '0'}`;
  const sub1 = data.priceSubLine1.trim().toUpperCase();
  const sub2 = data.priceSubLine2.trim().toUpperCase();
  const hasSub = sub1.length > 0 || sub2.length > 0;

  ctx.save();
  let priceFontSize = 84;
  ctx.font = `700 ${priceFontSize}px "Barlow Condensed", sans-serif`;
  let priceW = ctx.measureText(priceText).width;
  ctx.font = `700 24px "Plus Jakarta Sans", sans-serif`;
  const subW = hasSub ? Math.max(ctx.measureText(sub1).width, ctx.measureText(sub2).width) : 0;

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
    if (sub1 && sub2) {
      ctx.fillText(sub1, subX, priceBoxY + priceBoxH / 2 - 14);
      ctx.fillText(sub2, subX, priceBoxY + priceBoxH / 2 + 16);
    } else {
      ctx.fillText(sub1 || sub2, subX, priceBoxY + priceBoxH / 2 + 1);
    }
  }
  ctx.restore();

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

  drawSpecColumns(ctx, data, 1294, 36, 62);
  drawTagline(ctx, data.tagline, 1442, COLORS.gold);
  drawFooterAndWatermark(ctx, data, logoImg);
}

function renderSplitShowcaseTemplate(
  ctx: CanvasRenderingContext2D,
  data: CarPostData,
  heroImg: HTMLImageElement | null,
  logoImg: HTMLImageElement | null,
  detailImgs: (HTMLImageElement | null)[],
  showEmptyLabels: boolean
) {
  ctx.fillStyle = COLORS.navy;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // Left main hero (0..1138, height 1036)
  const heroW = 1138;
  const heroH = 1036;
  if (heroImg) {
    drawCoverImage(ctx, heroImg, 0, 0, heroW, heroH, data.heroPositionY, data.heroZoom);
  } else {
    drawEmptyPhotoSlot(ctx, 0, 0, heroW, heroH, showEmptyLabels ? 'Upload Main Car Photo' : '');
  }

  // Scrim for bottom-left title
  const grad = ctx.createLinearGradient(0, 680, 0, heroH);
  grad.addColorStop(0, 'rgba(15, 35, 72, 0)');
  grad.addColorStop(0.65, 'rgba(15, 35, 72, 0.72)');
  grad.addColorStop(1, 'rgba(15, 35, 72, 0.96)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 680, heroW, heroH - 680);

  drawLogoBadge(ctx, logoImg, Boolean(data.logoImage), 40, 40, 162, 16);
  drawDealBadge(ctx, data.dealBadge, heroW - 32, 44, 86, 400);

  // Title on lower-left of hero
  const mainTitle = (data.carTitleMain.trim() || 'VEHICLE MODEL').toUpperCase();
  const highlightTitle = data.carTitleHighlight.trim().toUpperCase();
  const hasHighlight = highlightTitle.length > 0;

  ctx.save();
  let titleFontSize = 86;
  const maxTitleW = heroW - 96;
  const measureTitle = (size: number) => {
    ctx.font = `800 ${size}px "Barlow Condensed", sans-serif`;
    const w1 = ctx.measureText(mainTitle).width;
    const spaceW = hasHighlight ? ctx.measureText(' ').width : 0;
    const w2 = hasHighlight ? ctx.measureText(highlightTitle).width : 0;
    return { w1, spaceW, w2, total: w1 + spaceW + w2 };
  };
  let metrics = measureTitle(titleFontSize);
  while (metrics.total > maxTitleW && titleFontSize > 44) {
    titleFontSize -= 2;
    metrics = measureTitle(titleFontSize);
  }
  ctx.font = `800 ${titleFontSize}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.white;
  ctx.fillText(mainTitle, 48, 966);
  if (hasHighlight) {
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(highlightTitle, 48 + metrics.w1 + metrics.spaceW, 966);
  }
  ctx.restore();

  // Right vertical 5-photo stack (x: 1144..1600, y: 0..1036)
  const stackX = 1144;
  const stackW = CANVAS_SIZE - stackX;
  const slotH = 203;
  const gap = 5;

  for (let i = 0; i < 5; i++) {
    const sy = i * (slotH + gap);
    const img = detailImgs[i];
    if (img) {
      drawCoverImage(ctx, img, stackX, sy, stackW, slotH, 50, 1);
    } else {
      drawEmptyPhotoSlot(ctx, stackX, sy, stackW, slotH, showEmptyLabels ? `Photo ${i + 1}` : '');
    }
  }

  // Price bar + Arrival (y: 1062..1174)
  const priceText = `${data.pricePrefix}${data.priceAmount.trim() || '0'}`;
  const sub1 = data.priceSubLine1.trim().toUpperCase();
  const sub2 = data.priceSubLine2.trim().toUpperCase();
  const hasSub = sub1.length > 0 || sub2.length > 0;

  ctx.save();
  let priceFontSize = 80;
  ctx.font = `700 ${priceFontSize}px "Barlow Condensed", sans-serif`;
  let priceW = ctx.measureText(priceText).width;
  ctx.font = `700 23px "Plus Jakarta Sans", sans-serif`;
  const subW = hasSub ? Math.max(ctx.measureText(sub1).width, ctx.measureText(sub2).width) : 0;

  while (60 + priceW + (hasSub ? 20 + subW : 0) + 46 > 960 && priceFontSize > 48) {
    priceFontSize -= 2;
    ctx.font = `700 ${priceFontSize}px "Barlow Condensed", sans-serif`;
    priceW = ctx.measureText(priceText).width;
  }

  const priceBoxW = Math.max(760, 60 + priceW + (hasSub ? 20 + subW : 0) + 46);
  const priceBoxY = 1064;
  const priceBoxH = 112;

  ctx.fillStyle = COLORS.royalBlue;
  ctx.fillRect(0, priceBoxY, priceBoxW, priceBoxH);

  ctx.fillStyle = COLORS.white;
  ctx.font = `700 ${priceFontSize}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(priceText, 60, priceBoxY + priceBoxH / 2 + 2);

  if (hasSub) {
    const subX = 60 + priceW + 20;
    ctx.font = `700 23px "Plus Jakarta Sans", sans-serif`;
    if (sub1 && sub2) {
      ctx.fillText(sub1, subX, priceBoxY + priceBoxH / 2 - 14);
      ctx.fillText(sub2, subX, priceBoxY + priceBoxH / 2 + 15);
    } else {
      ctx.fillText(sub1 || sub2, subX, priceBoxY + priceBoxH / 2 + 1);
    }
  }
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  let arrivalFontSize = 35;
  ctx.font = `600 ${arrivalFontSize}px "Plus Jakarta Sans", sans-serif`;
  const maxArrivalW = CANVAS_SIZE - 60 - (priceBoxW + 30);
  while (ctx.measureText(data.arrivalLine1).width > maxArrivalW && arrivalFontSize > 22) {
    arrivalFontSize -= 1;
    ctx.font = `600 ${arrivalFontSize}px "Plus Jakarta Sans", sans-serif`;
  }
  ctx.fillStyle = COLORS.white;
  ctx.fillText(data.arrivalLine1, 1540, 1096);
  ctx.fillStyle = COLORS.gold;
  ctx.font = `700 ${arrivalFontSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(data.arrivalDate || 'TBA', 1540, 1146);
  ctx.restore();

  drawSpecColumns(ctx, data, 1222, 36, 62);
  drawTagline(ctx, data.tagline, 1412, COLORS.gold);
  drawFooterAndWatermark(ctx, data, logoImg);
}

function renderMagazineHeroTemplate(
  ctx: CanvasRenderingContext2D,
  data: CarPostData,
  heroImg: HTMLImageElement | null,
  logoImg: HTMLImageElement | null,
  detailImgs: (HTMLImageElement | null)[],
  showEmptyLabels: boolean
) {
  ctx.fillStyle = COLORS.navy;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // Full-width dramatic hero (y: 0..1016)
  const heroH = 1016;
  if (heroImg) {
    drawCoverImage(ctx, heroImg, 0, 0, CANVAS_SIZE, heroH, data.heroPositionY, data.heroZoom);
  } else {
    drawEmptyPhotoSlot(ctx, 0, 0, CANVAS_SIZE, heroH, showEmptyLabels ? 'Upload Main Car Photo' : '');
  }

  // Bottom dark gradient scrim for title + floating price card
  const grad = ctx.createLinearGradient(0, 620, 0, heroH);
  grad.addColorStop(0, 'rgba(15, 35, 72, 0)');
  grad.addColorStop(0.58, 'rgba(15, 35, 72, 0.72)');
  grad.addColorStop(1, 'rgba(15, 35, 72, 0.98)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 620, CANVAS_SIZE, heroH - 620);

  drawLogoBadge(ctx, logoImg, Boolean(data.logoImage), 45, 45, 172, 16);
  drawDealBadge(ctx, data.dealBadge, CANVAS_SIZE - 46, 52, 92, 440);

  // Floating Royal Blue Price Card on bottom-right of hero
  const priceText = `${data.pricePrefix}${data.priceAmount.trim() || '0'}`;
  const subCombined = [data.priceSubLine1.trim(), data.priceSubLine2.trim()]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();

  ctx.save();
  let priceFontSize = 72;
  ctx.font = `700 ${priceFontSize}px "Barlow Condensed", sans-serif`;
  let priceW = ctx.measureText(priceText).width;
  while (priceW > 460 && priceFontSize > 44) {
    priceFontSize -= 2;
    ctx.font = `700 ${priceFontSize}px "Barlow Condensed", sans-serif`;
    priceW = ctx.measureText(priceText).width;
  }

  const cardW = Math.max(360, priceW + 76);
  const cardH = subCombined ? 136 : 104;
  const cardX = CANVAS_SIZE - 48 - cardW;
  const cardY = heroH - cardH - 34;

  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = COLORS.royalBlue;
  roundedRectPath(ctx, cardX, cardY, cardW, cardH, 12);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.fillStyle = COLORS.white;
  ctx.font = `700 ${priceFontSize}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(priceText, cardX + cardW / 2, cardY + (subCombined ? 52 : cardH / 2 + 2));

  if (subCombined) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subCombined, cardX + cardW / 2, cardY + 104);
  }
  ctx.restore();

  // Car Title + Arrival on bottom-left of hero
  const mainTitle = (data.carTitleMain.trim() || 'VEHICLE MODEL').toUpperCase();
  const highlightTitle = data.carTitleHighlight.trim().toUpperCase();
  const hasHighlight = highlightTitle.length > 0;

  ctx.save();
  const maxTitleW = cardX - 88;
  let titleFontSize = 90;
  const measureTitle = (size: number) => {
    ctx.font = `800 ${size}px "Barlow Condensed", sans-serif`;
    const w1 = ctx.measureText(mainTitle).width;
    const spaceW = hasHighlight ? ctx.measureText(' ').width : 0;
    const w2 = hasHighlight ? ctx.measureText(highlightTitle).width : 0;
    return { w1, spaceW, w2, total: w1 + spaceW + w2 };
  };
  let metrics = measureTitle(titleFontSize);
  while (metrics.total > maxTitleW && titleFontSize > 44) {
    titleFontSize -= 2;
    metrics = measureTitle(titleFontSize);
  }

  ctx.font = `800 ${titleFontSize}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.white;
  ctx.fillText(mainTitle, 52, 878);
  if (hasHighlight) {
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(highlightTitle, 52 + metrics.w1 + metrics.spaceW, 878);
  }

  // Arrival line directly below title
  ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
  const portText = data.arrivalLine1.trim();
  const dateText = data.arrivalDate.trim() || 'TBA';
  ctx.fillStyle = COLORS.white;
  const portPart = portText ? `${portText}  ·  ` : '';
  ctx.fillText(portPart, 52, 950);
  const portW = ctx.measureText(portPart).width;
  ctx.fillStyle = COLORS.gold;
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(dateText, 52 + portW, 950);
  ctx.restore();

  // 5-thumb strip (y: 1020..1224)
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
      drawCoverImage(ctx, img, slot.x, 1020, slot.w, 206, 50, 1);
    } else {
      drawEmptyPhotoSlot(ctx, slot.x, 1020, slot.w, 206, showEmptyLabels ? `Photo ${idx + 1}` : '');
    }
  });

  drawSpecColumns(ctx, data, 1266, 36, 62);
  drawTagline(ctx, data.tagline, 1428, COLORS.gold);
  drawFooterAndWatermark(ctx, data, logoImg);
}

function renderCleanCardTemplate(
  ctx: CanvasRenderingContext2D,
  data: CarPostData,
  heroImg: HTMLImageElement | null,
  logoImg: HTMLImageElement | null,
  detailImgs: (HTMLImageElement | null)[],
  showEmptyLabels: boolean
) {
  // Light Showroom canvas
  ctx.fillStyle = COLORS.lightBg;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // Top Navy Header Bar (y: 0..200)
  ctx.fillStyle = COLORS.navy;
  ctx.fillRect(0, 0, CANVAS_SIZE, 200);

  drawLogoBadge(ctx, logoImg, Boolean(data.logoImage), 42, 26, 148, 14);

  // Right Price Card inside header
  const priceText = `${data.pricePrefix}${data.priceAmount.trim() || '0'}`;
  const subCombined = [data.priceSubLine1.trim(), data.priceSubLine2.trim()]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();

  ctx.save();
  let priceFontSize = 68;
  ctx.font = `700 ${priceFontSize}px "Barlow Condensed", sans-serif`;
  let priceW = ctx.measureText(priceText).width;
  while (priceW > 400 && priceFontSize > 42) {
    priceFontSize -= 2;
    ctx.font = `700 ${priceFontSize}px "Barlow Condensed", sans-serif`;
    priceW = ctx.measureText(priceText).width;
  }
  const priceCardW = Math.max(340, priceW + 68);
  const priceCardH = 128;
  const priceCardX = CANVAS_SIZE - 42 - priceCardW;
  const priceCardY = 36;

  ctx.fillStyle = COLORS.royalBlue;
  roundedRectPath(ctx, priceCardX, priceCardY, priceCardW, priceCardH, 10);
  ctx.fill();

  ctx.fillStyle = COLORS.white;
  ctx.font = `700 ${priceFontSize}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(priceText, priceCardX + priceCardW / 2, priceCardY + (subCombined ? 50 : priceCardH / 2));
  if (subCombined) {
    ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText(subCombined, priceCardX + priceCardW / 2, priceCardY + 98);
  }
  ctx.restore();

  // Header Center-Left Title + Deal Kicker + Arrival
  const titleX = 216;
  const maxHeaderTitleW = priceCardX - titleX - 28;
  const badgeText = data.dealBadge.trim().toUpperCase();
  if (badgeText) {
    ctx.save();
    ctx.fillStyle = COLORS.gold;
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, titleX, 46);
    ctx.restore();
  }

  const mainTitle = (data.carTitleMain.trim() || 'VEHICLE MODEL').toUpperCase();
  const highlightTitle = data.carTitleHighlight.trim().toUpperCase();
  const hasHighlight = highlightTitle.length > 0;

  ctx.save();
  let titleFontSize = 68;
  const measureTitle = (size: number) => {
    ctx.font = `800 ${size}px "Barlow Condensed", sans-serif`;
    const w1 = ctx.measureText(mainTitle).width;
    const spaceW = hasHighlight ? ctx.measureText(' ').width : 0;
    const w2 = hasHighlight ? ctx.measureText(highlightTitle).width : 0;
    return { w1, spaceW, w2, total: w1 + spaceW + w2 };
  };
  let metrics = measureTitle(titleFontSize);
  while (metrics.total > maxHeaderTitleW && titleFontSize > 36) {
    titleFontSize -= 2;
    metrics = measureTitle(titleFontSize);
  }
  ctx.font = `800 ${titleFontSize}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.white;
  ctx.fillText(mainTitle, titleX, 102);
  if (hasHighlight) {
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(highlightTitle, titleX + metrics.w1 + metrics.spaceW, 102);
  }

  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  const portPart = data.arrivalLine1.trim() ? `${data.arrivalLine1.trim()}  ·  ` : '';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fillText(portPart, titleX, 156);
  const portW = ctx.measureText(portPart).width;
  ctx.fillStyle = COLORS.gold;
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(data.arrivalDate.trim() || 'TBA', titleX + portW, 156);
  ctx.restore();

  // Framed Main Hero Photo (x: 42, y: 224, w: 1516, h: 794, r: 12)
  if (heroImg) {
    drawCoverImage(ctx, heroImg, 42, 224, 1516, 794, data.heroPositionY, data.heroZoom, 12);
  } else {
    drawEmptyPhotoSlot(
      ctx,
      42,
      224,
      1516,
      794,
      showEmptyLabels ? 'Upload Main Car Photo' : '',
      12
    );
  }

  // 5 Rounded Detail Thumbnails (y: 1038..1234, x: 42..1558)
  const gap = 16;
  const thumbW = (1516 - gap * 4) / 5;
  for (let i = 0; i < 5; i++) {
    const tx = 42 + i * (thumbW + gap);
    const img = detailImgs[i];
    if (img) {
      drawCoverImage(ctx, img, tx, 1038, thumbW, 196, 50, 1, 10);
    } else {
      drawEmptyPhotoSlot(
        ctx,
        tx,
        1038,
        thumbW,
        196,
        showEmptyLabels ? `Photo ${i + 1}` : '',
        10
      );
    }
  }

  // 4 Clean Spec Cards (y: 1260..1384)
  const specs = [
    { label: data.spec1Label, value: data.spec1Value },
    { label: data.spec2Label, value: data.spec2Value },
    { label: data.spec3Label, value: data.spec3Value },
    { label: data.spec4Label, value: data.spec4Value },
  ];
  const cardGap = 24;
  const cardWidth = (1516 - cardGap * 3) / 4;
  const cardY = 1260;
  const cardHeight = 124;

  specs.forEach((spec, idx) => {
    const cx = 42 + idx * (cardWidth + cardGap);
    ctx.save();
    ctx.fillStyle = COLORS.white;
    ctx.strokeStyle = COLORS.lightBorder;
    ctx.lineWidth = 2;
    roundedRectPath(ctx, cx, cardY, cardWidth, cardHeight, 10);
    ctx.fill();
    ctx.stroke();

    // Top Royal Blue strip clipped to card
    roundedRectPath(ctx, cx, cardY, cardWidth, cardHeight, 10);
    ctx.clip();
    ctx.fillStyle = COLORS.royalBlue;
    ctx.fillRect(cx, cardY, cardWidth, 42);

    ctx.fillStyle = COLORS.white;
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.label.trim() || `Spec ${idx + 1}`, cx + cardWidth / 2, cardY + 22);

    const valText = spec.value.trim() || '—';
    let valFontSize = 32;
    ctx.font = `700 ${valFontSize}px "Plus Jakarta Sans", sans-serif`;
    while (ctx.measureText(valText).width > cardWidth - 28 && valFontSize > 18) {
      valFontSize -= 1;
      ctx.font = `700 ${valFontSize}px "Plus Jakarta Sans", sans-serif`;
    }
    ctx.fillStyle = COLORS.navy;
    ctx.fillText(valText, cx + cardWidth / 2, cardY + 83);
    ctx.restore();
  });

  drawTagline(ctx, data.tagline, 1438, COLORS.navy);
  drawFooterAndWatermark(ctx, data, logoImg);
}

function renderMinimalistTemplate(
  ctx: CanvasRenderingContext2D,
  data: CarPostData,
  heroImg: HTMLImageElement | null,
  logoImg: HTMLImageElement | null,
  detailImgs: (HTMLImageElement | null)[],
  showEmptyLabels: boolean
) {
  // Clean pure white background with subtle grey outer border
  ctx.fillStyle = COLORS.white;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, CANVAS_SIZE - 48, CANVAS_SIZE - 48);

  // Top Minimalist Header: Logo (left) + Arrival & Deal Tag (right)
  if (logoImg || data.logoImage) {
    ctx.save();
    ctx.fillStyle = COLORS.white;
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    roundedRectPath(ctx, 64, 52, 118, 118, 12);
    ctx.fill();
    ctx.stroke();

    if (logoImg) {
      roundedRectPath(ctx, 64, 52, 118, 118, 12);
      ctx.clip();
      ctx.drawImage(logoImg, 70, 58, 106, 106);
    }
    ctx.restore();
  }

  // Top-left car title beside logo
  const titleX = logoImg || data.logoImage ? 208 : 64;
  const dealText = data.dealBadge.trim().toUpperCase();
  if (dealText) {
    ctx.save();
    ctx.fillStyle = '#475569';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(dealText, titleX, 74);
    ctx.restore();
  }

  const mainTitle = (data.carTitleMain.trim() || 'VEHICLE MODEL').toUpperCase();
  const highlightTitle = data.carTitleHighlight.trim().toUpperCase();
  const hasHighlight = highlightTitle.length > 0;

  ctx.save();
  const maxHeaderTitleW = 920;
  let titleFontSize = 68;
  const measureTitle = (size: number) => {
    ctx.font = `800 ${size}px "Barlow Condensed", sans-serif`;
    const w1 = ctx.measureText(mainTitle).width;
    const spaceW = hasHighlight ? ctx.measureText(' ').width : 0;
    const w2 = hasHighlight ? ctx.measureText(highlightTitle).width : 0;
    return { w1, spaceW, w2, total: w1 + spaceW + w2 };
  };
  let metrics = measureTitle(titleFontSize);
  while (metrics.total > maxHeaderTitleW && titleFontSize > 38) {
    titleFontSize -= 2;
    metrics = measureTitle(titleFontSize);
  }
  ctx.font = `800 ${titleFontSize}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#09090B';
  ctx.fillText(mainTitle, titleX, 128);
  if (hasHighlight) {
    ctx.fillStyle = COLORS.royalBlue;
    ctx.fillText(highlightTitle, titleX + metrics.w1 + metrics.spaceW, 128);
  }
  ctx.restore();

  // Top-right arrival info
  ctx.save();
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#64748B';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(data.arrivalLine1.trim() || 'Port Arrival', 1536, 86);
  ctx.fillStyle = '#09090B';
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(data.arrivalDate.trim() || 'TBA', 1536, 128);
  ctx.restore();

  // Subtle horizontal divider under header
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 194);
  ctx.lineTo(1536, 194);
  ctx.stroke();

  // Centered Car Image Frame (x: 100, y: 224, w: 1400, h: 720)
  const heroX = 100;
  const heroY = 224;
  const heroW = 1400;
  const heroH = 720;

  if (heroImg) {
    drawCoverImage(ctx, heroImg, heroX, heroY, heroW, heroH, data.heroPositionY, data.heroZoom, 14);
  } else {
    drawLightEmptyPhotoSlot(
      ctx,
      heroX,
      heroY,
      heroW,
      heroH,
      showEmptyLabels ? 'Upload Main Car Photo' : '',
      14
    );
  }

  // Subtle grey border around centered car image
  ctx.save();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  roundedRectPath(ctx, heroX, heroY, heroW, heroH, 14);
  ctx.stroke();
  ctx.restore();

  // Bold Floating Price Badge anchored at bottom-right of centered car image
  const priceText = `${data.pricePrefix}${data.priceAmount.trim() || '0'}`;
  const subCombined = [data.priceSubLine1.trim(), data.priceSubLine2.trim()]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();

  ctx.save();
  let priceFontSize = 72;
  ctx.font = `800 ${priceFontSize}px "Barlow Condensed", sans-serif`;
  let priceW = ctx.measureText(priceText).width;
  while (priceW > 420 && priceFontSize > 44) {
    priceFontSize -= 2;
    ctx.font = `800 ${priceFontSize}px "Barlow Condensed", sans-serif`;
    priceW = ctx.measureText(priceText).width;
  }

  const badgeW = Math.max(340, priceW + 84);
  const badgeH = subCombined ? 132 : 98;
  const badgeX = heroX + heroW - badgeW - 32;
  const badgeY = heroY + heroH - badgeH + 34;

  ctx.shadowColor = 'rgba(15, 23, 42, 0.24)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#09090B';
  roundedRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 14);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = COLORS.white;
  ctx.lineWidth = 4;
  roundedRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 14);
  ctx.stroke();

  ctx.fillStyle = COLORS.white;
  ctx.font = `800 ${priceFontSize}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(priceText, badgeX + badgeW / 2, badgeY + (subCombined ? 50 : badgeH / 2 + 2));

  if (subCombined) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subCombined, badgeX + badgeW / 2, badgeY + 98);
  }
  ctx.restore();

  // Centered 5 Detail Photos Strip (x: 100..1500, y: 1002..1182)
  const thumbGap = 18;
  const thumbW = (1400 - thumbGap * 4) / 5;
  const thumbY = 1002;
  const thumbH = 180;

  for (let i = 0; i < 5; i++) {
    const tx = 100 + i * (thumbW + thumbGap);
    const img = detailImgs[i];
    if (img) {
      drawCoverImage(ctx, img, tx, thumbY, thumbW, thumbH, 50, 1, 10);
    } else {
      drawLightEmptyPhotoSlot(
        ctx,
        tx,
        thumbY,
        thumbW,
        thumbH,
        showEmptyLabels ? `Photo ${i + 1}` : '',
        10
      );
    }
    ctx.save();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    roundedRectPath(ctx, tx, thumbY, thumbW, thumbH, 10);
    ctx.stroke();
    ctx.restore();
  }

  // High-contrast Black Typography Specifications Grid (x: 100..1500, y: 1214..1344)
  const specs = [
    { label: data.spec1Label, value: data.spec1Value },
    { label: data.spec2Label, value: data.spec2Value },
    { label: data.spec3Label, value: data.spec3Value },
    { label: data.spec4Label, value: data.spec4Value },
  ];
  const specGap = 20;
  const specW = (1400 - specGap * 3) / 4;
  const specY = 1214;
  const specH = 130;

  specs.forEach((spec, idx) => {
    const sx = 100 + idx * (specW + specGap);
    ctx.save();
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    roundedRectPath(ctx, sx, specY, specW, specH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((spec.label.trim() || `Spec ${idx + 1}`).toUpperCase(), sx + specW / 2, specY + 38);

    const valText = spec.value.trim() || '—';
    let valFontSize = 34;
    ctx.font = `800 ${valFontSize}px "Plus Jakarta Sans", sans-serif`;
    while (ctx.measureText(valText).width > specW - 28 && valFontSize > 20) {
      valFontSize -= 1;
      ctx.font = `800 ${valFontSize}px "Plus Jakarta Sans", sans-serif`;
    }
    ctx.fillStyle = '#09090B';
    ctx.fillText(valText, sx + specW / 2, specY + 88);
    ctx.restore();
  });

  // Tagline in high-contrast dark text
  drawTagline(ctx, data.tagline, 1404, '#09090B');

  // Minimalist White Footer with subtle grey top border & crisp black text/icons
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 1456);
  ctx.lineTo(1536, 1456);
  ctx.stroke();

  ctx.save();
  ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#09090B';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  if (data.socialFb.trim()) {
    drawFacebookIcon(ctx, 82, 1498, 28, '#09090B', COLORS.white);
    ctx.fillText(data.socialFb, 112, 1499);
  }
  if (data.socialIg.trim()) {
    drawInstagramIcon(ctx, 82, 1542, 27, '#09090B');
    ctx.fillText(data.socialIg, 112, 1543);
  }

  const emailW = data.email.trim() ? ctx.measureText(data.email).width : 0;
  const webW = data.website.trim() ? ctx.measureText(data.website).width : 0;
  const maxRightTextW = Math.max(emailW, webW);
  const contactRightEdge = data.showBottomWatermark ? 1296 : 1536;

  if (maxRightTextW > 0) {
    const rightTextX = contactRightEdge - maxRightTextW;
    const rightIconCX = rightTextX - 28;

    if (data.email.trim()) {
      drawMailIcon(ctx, rightIconCX, 1498, 24, '#09090B');
      ctx.fillText(data.email, rightTextX, 1499);
    }
    if (data.website.trim()) {
      drawGlobeIcon(ctx, rightIconCX, 1542, 26, '#09090B');
      ctx.fillText(data.website, rightTextX, 1543);
    }
  }
  ctx.restore();

  // Optional Bottom-Right PJS Venture Watermark Badge
  if (data.showBottomWatermark) {
    ctx.save();
    const wmW = 220;
    const wmH = 76;
    const wmX = 1536 - wmW;
    const wmY = 1482;

    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    roundedRectPath(ctx, wmX, wmY, wmW, wmH, 10);
    ctx.fill();
    ctx.stroke();

    const iconSize = 60;
    const iconX = wmX + 8;
    const iconY = wmY + 8;
    ctx.fillStyle = COLORS.white;
    roundedRectPath(ctx, iconX, iconY, iconSize, iconSize, 8);
    ctx.fill();

    if (logoImg) {
      ctx.save();
      roundedRectPath(ctx, iconX, iconY, iconSize, iconSize, 8);
      ctx.clip();
      ctx.drawImage(logoImg, iconX + 2, iconY + 2, iconSize - 4, iconSize - 4);
      ctx.restore();
    }

    ctx.fillStyle = '#09090B';
    ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('PJS Venture', iconX + iconSize + 10, wmY + wmH / 2 + 1);
    ctx.restore();
  }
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

  const [heroImg, logoImg, ...detailImgs] = await Promise.all([
    loadCachedImage(data.heroImage),
    loadCachedImage(data.logoImage),
    ...data.detailImages.map((src) => loadCachedImage(src)),
  ]);

  const template: PostTemplateId = data.templateId || 'classic';

  switch (template) {
    case 'split_showcase':
      renderSplitShowcaseTemplate(ctx, data, heroImg, logoImg, detailImgs, showEmptyLabels);
      break;
    case 'magazine_hero':
      renderMagazineHeroTemplate(ctx, data, heroImg, logoImg, detailImgs, showEmptyLabels);
      break;
    case 'clean_card':
      renderCleanCardTemplate(ctx, data, heroImg, logoImg, detailImgs, showEmptyLabels);
      break;
    case 'minimalist':
      renderMinimalistTemplate(ctx, data, heroImg, logoImg, detailImgs, showEmptyLabels);
      break;
    case 'classic':
    default:
      renderClassicTemplate(ctx, data, heroImg, logoImg, detailImgs, showEmptyLabels);
      break;
  }
}
