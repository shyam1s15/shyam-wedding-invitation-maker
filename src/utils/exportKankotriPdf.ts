import { jsPDF } from 'jspdf';
import {
  DayScope,
  HostPreferences,
  KANKOTRI_DATA,
  Language,
  PartyScope,
  WeddingFunction,
  buildInvitationParagraph,
  getDaySummaryText,
  getPartyCoverBadge,
} from '../data/kankotriData';

export interface ExportPdfOptions {
  guestName: string;
  honorificPrefix: string;
  partyScope: PartyScope;
  dayScope: DayScope;
  invitedFunctions: WeddingFunction[];
  language: Language;
  personalNote?: string;
  prefs: HostPreferences;
}

type ArtworkMap = Record<string, HTMLImageElement | null>;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function loadKankotriArtwork(): Promise<ArtworkMap> {
  const entries: Array<[string, string]> = [
    ['coverTopFlap', './assets/kankotri/cover-top-flap.png'],
    ['coverBottomFlap', './assets/kankotri/cover-bottom-flap.png'],
    ['coverGanesha', './assets/kankotri/cover-ganesha.png'],
    ['coverCalligraphy', './assets/kankotri/cover-calligraphy.png'],
    ['coverCouple', './assets/kankotri/cover-couple.png'],
    ['insideTopArch', './assets/kankotri/inside-top-arch.png'],
    ['insideDulha', './assets/kankotri/inside-dulha-dulhan.png'],
    ['insidePeacockLeft', './assets/kankotri/inside-peacock-left.png'],
    ['insidePeacockRight', './assets/kankotri/inside-peacock-right.png'],
    ['insideDancersLeft', './assets/kankotri/inside-dancers-left.png'],
    ['insideDancersRight', './assets/kankotri/inside-dancers-right.png'],
    ['insideBottomBand', './assets/kankotri/inside-bottom-band.png'],
  ];

  const loaded = await Promise.all(
    entries.map(async ([key, url]) => [key, await loadImage(url)] as const)
  );
  return Object.fromEntries(loaded);
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawMultiplyImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  x: number,
  y: number,
  w: number,
  h: number
) {
  if (!img) return;
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
}

function drawShubhLagnaSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  isGu: boolean
) {
  ctx.save();
  ctx.fillStyle = 'rgba(176, 36, 60, 0.1)';
  ctx.strokeStyle = '#B0243C';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#B08A3E';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 46, 12, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#7B1E2B';
  ctx.textAlign = 'center';
  ctx.font = isGu
    ? '700 13px "Noto Sans Gujarati", sans-serif'
    : '700 12px "Cormorant Garamond", serif';
  ctx.fillText(isGu ? 'ના શુભ લગ્ન' : 'WEDS', cx, cy + 4.5);
  ctx.restore();
}

/**
 * PAGE 1: Ganpati Ji & Radha-Krishna Front Cover
 */
function drawPageOneCover(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: ExportPdfOptions,
  art: ArtworkMap
) {
  ctx.fillStyle = '#F5EFE1';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const isGu = opts.language === 'gu';
  const fullGuest = [opts.honorificPrefix.trim(), opts.guestName.trim()]
    .filter(Boolean)
    .join(' ');
  const displayGuest =
    fullGuest || (isGu ? 'સ્નેહીશ્રી આપશ્રી' : 'Esteemed Guest & Family');

  // Top Ganpati Ji + Radha-Krishna Banner (full width, true aspect ratio)
  let topBannerH = 420;
  if (art.coverTopFlap) {
    topBannerH = Math.round((w * art.coverTopFlap.height) / art.coverTopFlap.width);
    ctx.drawImage(art.coverTopFlap, 0, 0, w, topBannerH);
    ctx.strokeStyle = '#B08A3E';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, topBannerH);
    ctx.lineTo(w, topBannerH);
    ctx.stroke();
  }

  // Bottom Magenta Peacocks + Kalash Banner (full width, true aspect ratio)
  let botBannerH = 310;
  if (art.coverBottomFlap) {
    botBannerH = Math.round((w * art.coverBottomFlap.height) / art.coverBottomFlap.width);
    ctx.drawImage(art.coverBottomFlap, 0, h - botBannerH, w, botBannerH);
    ctx.strokeStyle = '#B08A3E';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, h - botBannerH);
    ctx.lineTo(w, h - botBannerH);
    ctx.stroke();
  }

  // Center Area
  const midTop = topBannerH;

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8B6A2A';
  ctx.font = isGu
    ? '600 15px "Noto Sans Gujarati", sans-serif'
    : '600 13px "Cormorant Garamond", serif';
  ctx.fillText(
    isGu ? '॥ શુભ લગ્નોત્સવ ॥' : '॥ SHUBH LAGNOTSAV · WEDDING INVITATION ॥',
    cx,
    midTop + 24
  );

  // Calligraphy Title
  if (isGu && art.coverCalligraphy) {
    const calW = 276;
    const calH = Math.round((calW * art.coverCalligraphy.height) / art.coverCalligraphy.width);
    drawMultiplyImage(ctx, art.coverCalligraphy, cx - calW / 2, midTop + 34, calW, calH);
  } else {
    ctx.fillStyle = '#B0243C';
    ctx.font = '400 62px "Great Vibes", cursive';
    ctx.fillText('Mangal Parinay', cx, midTop + 110);
  }

  // Couple Names + Shubh Lagna Seal (positioned with clean clearance below calligraphy)
  const coupleY = midTop + 196;
  ctx.fillStyle = '#B0243C';
  if (isGu) {
    ctx.font = '700 32px "Rasa", "Noto Serif Gujarati", serif';
    ctx.textAlign = 'right';
    ctx.fillText(KANKOTRI_DATA.couple.groom.name_gu, cx - 64, coupleY + 10);
    ctx.textAlign = 'left';
    ctx.fillText(KANKOTRI_DATA.couple.bride.name_gu, cx + 64, coupleY + 10);
  } else {
    ctx.font = '700 33px "Cormorant Garamond", serif';
    ctx.textAlign = 'right';
    ctx.fillText(KANKOTRI_DATA.couple.groom.name_en, cx - 64, coupleY + 10);
    ctx.textAlign = 'left';
    ctx.fillText(KANKOTRI_DATA.couple.bride.name_en, cx + 64, coupleY + 10);
  }
  drawShubhLagnaSeal(ctx, cx, coupleY, isGu);

  // Wedding Date
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7B1E2B';
  ctx.font = isGu
    ? '600 17px "Noto Sans Gujarati", sans-serif'
    : '600 17px "Cormorant Garamond", serif';
  ctx.fillText(isGu ? opts.prefs.coverDateGu : opts.prefs.coverDateEn, cx, coupleY + 40);

  // Recipient Box on Front Cover (cleanly above bottom banner)
  const boxW = 480;
  const boxH = 88;
  const boxX = cx - boxW / 2;
  const boxY = coupleY + 54;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = 'rgba(176, 138, 62, 0.85)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.fillStyle = '#8B6A2A';
  ctx.font = isGu
    ? '600 12px "Noto Sans Gujarati", sans-serif'
    : '600 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    isGu ? 'સ્નેહભર્યું નિમંત્રણ · પ્રતિ' : 'CORDIALLY INVITING',
    cx,
    boxY + 19
  );

  ctx.fillStyle = '#7B1E2B';
  ctx.font = isGu
    ? '700 21px "Rasa", "Noto Serif Gujarati", serif'
    : '700 21px "Cormorant Garamond", serif';
  ctx.fillText(displayGuest, cx, boxY + 44);

  ctx.fillStyle = '#3F2428';
  ctx.font = isGu
    ? '500 13px "Noto Sans Gujarati", sans-serif'
    : '500 12.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    getPartyCoverBadge(opts.partyScope, opts.language),
    cx,
    boxY + 64
  );

  ctx.fillStyle = '#7B1E2B';
  ctx.font = isGu
    ? '500 12px "Noto Sans Gujarati", sans-serif'
    : '500 11.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    getDaySummaryText(opts.dayScope, opts.invitedFunctions, opts.language),
    cx,
    boxY + 81
  );
}

/**
 * PAGE 2: Invitation Details, Nimantrak, "To" Box, Narrative & Family
 */
function drawPageTwoInvitation(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: ExportPdfOptions,
  art: ArtworkMap
) {
  ctx.fillStyle = '#F5EFE1';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const isGu = opts.language === 'gu';
  const fullGuest = [opts.honorificPrefix.trim(), opts.guestName.trim()]
    .filter(Boolean)
    .join(' ');
  const displayGuest =
    fullGuest || (isGu ? 'સ્નેહીશ્રી આપશ્રી' : 'Esteemed Guest & Family');

  if (art.insideTopArch) {
    const archH = Math.round((w * art.insideTopArch.height) / art.insideTopArch.width);
    ctx.drawImage(art.insideTopArch, 0, 0, w, archH);
  }

  // Samvat header
  ctx.fillStyle = '#7B1E2B';
  ctx.textAlign = 'left';
  ctx.font = isGu
    ? '500 13px "Noto Sans Gujarati", sans-serif'
    : '500 13px "Cormorant Garamond", serif';
  ctx.fillText(
    isGu ? KANKOTRI_DATA.meta.samvat_gu : KANKOTRI_DATA.meta.samvat_en,
    40,
    126
  );

  ctx.strokeStyle = '#D4C0A1';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(40, 138);
  ctx.lineTo(w - 40, 138);
  ctx.stroke();

  // Ganesha + Mangal Parinay + Bride-Groom art
  drawMultiplyImage(ctx, art.coverGanesha, 44, 152, 118, 138);
  drawMultiplyImage(ctx, art.coverCouple, w - 196, 158, 154, 136);

  if (isGu && art.coverCalligraphy) {
    drawMultiplyImage(ctx, art.coverCalligraphy, cx - 140, 158, 280, 128);
  } else {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#B0243C';
    ctx.font = '400 58px "Great Vibes", cursive';
    ctx.fillText('Mangal Parinay', cx, 232);
  }

  // Nimantrak (Left) & Scalloped Crimson "To" Box (Right)
  const boxTop = 315;
  const leftX = 44;
  const rightX = 338;
  const rightW = w - 382;

  ctx.strokeStyle = '#B0243C';
  ctx.lineWidth = 1.6;
  ctx.fillStyle = '#FBF5E8';
  ctx.beginPath();
  ctx.moveTo(leftX + 12, boxTop);
  ctx.lineTo(leftX + 168, boxTop);
  ctx.lineTo(leftX + 180, boxTop + 17);
  ctx.lineTo(leftX + 168, boxTop + 34);
  ctx.lineTo(leftX + 12, boxTop + 34);
  ctx.lineTo(leftX, boxTop + 17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7B1E2B';
  ctx.font = isGu
    ? '700 15px "Noto Serif Gujarati", serif'
    : '700 14px "Cormorant Garamond", serif';
  ctx.fillText(
    isGu ? KANKOTRI_DATA.host.inviter_heading_gu : KANKOTRI_DATA.host.inviter_heading_en,
    leftX + 90,
    boxTop + 22
  );

  ctx.textAlign = 'left';
  ctx.fillStyle = '#291C1E';
  ctx.font = isGu
    ? '700 15px "Noto Sans Gujarati", sans-serif'
    : '700 15px "Cormorant Garamond", serif';
  ctx.fillText(
    isGu ? KANKOTRI_DATA.host.name_gu : KANKOTRI_DATA.host.name_en,
    leftX,
    boxTop + 62
  );

  const addrLines = isGu
    ? KANKOTRI_DATA.host.address_gu
    : KANKOTRI_DATA.host.address_en;
  ctx.fillStyle = '#4A2D32';
  ctx.font = isGu
    ? '400 12.5px "Noto Sans Gujarati", sans-serif'
    : '400 12.5px "Plus Jakarta Sans", sans-serif';
  let addrY = boxTop + 86;
  for (const line of addrLines) {
    for (const wl of wrapLines(ctx, line, 270)) {
      ctx.fillText(wl, leftX, addrY);
      addrY += 19;
    }
  }
  ctx.fillStyle = '#7B1E2B';
  ctx.font = isGu
    ? '600 13.5px "Noto Sans Gujarati", sans-serif'
    : '600 13px "Plus Jakarta Sans", sans-serif';
  let phoneY = addrY + 8;
  for (const wl of wrapLines(
    ctx,
    isGu ? KANKOTRI_DATA.host.phone_gu : KANKOTRI_DATA.host.phone,
    270
  )) {
    ctx.fillText(wl, leftX, phoneY);
    phoneY += 18;
  }

  // Scalloped "To" Box
  const toBoxH = 186;
  ctx.fillStyle = '#FBF6EC';
  ctx.fillRect(rightX, boxTop, rightW, toBoxH);
  ctx.strokeStyle = '#B0243C';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(rightX, boxTop, rightW, toBoxH);

  const fringeCount = 16;
  const fringeStep = rightW / fringeCount;
  for (let i = 0; i < fringeCount; i++) {
    const fx = rightX + i * fringeStep;
    ctx.beginPath();
    ctx.moveTo(fx, boxTop + toBoxH);
    ctx.quadraticCurveTo(
      fx + fringeStep / 2,
      boxTop + toBoxH + 10,
      fx + fringeStep,
      boxTop + toBoxH
    );
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(fx + fringeStep / 2, boxTop + toBoxH + 10, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#B0243C';
    ctx.fill();
  }

  ctx.fillStyle = '#7B1E2B';
  ctx.font = isGu
    ? '600 14px "Noto Sans Gujarati", sans-serif'
    : '600 14px "Cormorant Garamond", serif';
  ctx.fillText(isGu ? 'પ્રતિ (To):' : 'To:', rightX + 16, boxTop + 26);

  ctx.strokeStyle = 'rgba(176, 36, 60, 0.3)';
  ctx.lineWidth = 1;
  for (let r = 0; r < 3; r++) {
    const ly = boxTop + 66 + r * 40;
    ctx.beginPath();
    ctx.moveTo(rightX + 16, ly);
    ctx.lineTo(rightX + rightW - 16, ly);
    ctx.stroke();
  }

  ctx.fillStyle = '#7B1E2B';
  ctx.font = isGu
    ? '700 20px "Rasa", "Noto Serif Gujarati", serif'
    : '700 20px "Cormorant Garamond", serif';
  const gLines = wrapLines(ctx, displayGuest, rightW - 32);
  ctx.fillText(gLines[0] || displayGuest, rightX + 16, boxTop + 59);

  ctx.fillStyle = '#3F2428';
  ctx.font = isGu
    ? '500 13px "Noto Sans Gujarati", sans-serif'
    : '500 12.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    getPartyCoverBadge(opts.partyScope, opts.language),
    rightX + 16,
    boxTop + 99
  );

  ctx.fillStyle = '#7B1E2B';
  ctx.font = isGu
    ? '500 12px "Noto Sans Gujarati", sans-serif'
    : '500 11.5px "Plus Jakarta Sans", sans-serif';
  const dLines = wrapLines(
    ctx,
    getDaySummaryText(opts.dayScope, opts.invitedFunctions, opts.language),
    rightW - 32
  );
  ctx.fillText(dLines[0] || '', rightX + 16, boxTop + 139);

  // Dotted Divider
  ctx.save();
  ctx.setLineDash([3, 5]);
  ctx.strokeStyle = 'rgba(176, 36, 60, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(44, 540);
  ctx.lineTo(w - 44, 540);
  ctx.stroke();
  ctx.restore();

  // Standing Dulha illustration on the right + Invitation Paragraph
  drawMultiplyImage(ctx, art.insideDulha, w - 152, 558, 110, 212);

  const textCX = (w - 130) / 2 + 16;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#B0243C';
  if (isGu) {
    ctx.font = '700 28px "Rasa", "Noto Serif Gujarati", serif';
    ctx.textAlign = 'right';
    ctx.fillText(KANKOTRI_DATA.couple.groom.name_gu, textCX - 62, 588);
    ctx.textAlign = 'left';
    ctx.fillText(KANKOTRI_DATA.couple.bride.name_gu, textCX + 62, 588);
  } else {
    ctx.font = '700 28px "Cormorant Garamond", serif';
    ctx.textAlign = 'right';
    ctx.fillText(KANKOTRI_DATA.couple.groom.name_en, textCX - 62, 588);
    ctx.textAlign = 'left';
    ctx.fillText(KANKOTRI_DATA.couple.bride.name_en, textCX + 62, 588);
  }
  drawShubhLagnaSeal(ctx, textCX, 580, isGu);

  let cursorY = 616;
  const para = buildInvitationParagraph(
    opts.guestName,
    opts.honorificPrefix,
    opts.partyScope,
    opts.dayScope,
    opts.invitedFunctions,
    opts.language,
    opts.prefs
  );
  ctx.textAlign = 'center';
  ctx.fillStyle = '#381B20';
  ctx.font = isGu
    ? '400 12.5px "Noto Sans Gujarati", sans-serif'
    : '400 12.2px "Plus Jakarta Sans", sans-serif';
  const pLines = wrapLines(ctx, para, w - 210);
  for (const line of pLines.slice(0, 9)) {
    ctx.fillText(line, textCX, cursorY);
    cursorY += 18.5;
  }

  if (opts.personalNote?.trim()) {
    cursorY += 4;
    ctx.fillStyle = '#7B1E2B';
    ctx.font = isGu
      ? 'italic 600 12.5px "Noto Sans Gujarati", sans-serif'
      : 'italic 600 13.5px "Cormorant Garamond", serif';
    ctx.fillText(`“${opts.personalNote.trim()}”`, textCX, cursorY);
  }

  // Family Section Flanked by Peacocks
  const famTop = h - 306;
  ctx.strokeStyle = '#D4C0A1';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(44, famTop - 18);
  ctx.lineTo(w - 44, famTop - 18);
  ctx.stroke();

  drawMultiplyImage(ctx, art.insidePeacockLeft, 50, famTop, 108, 224);
  drawMultiplyImage(ctx, art.insidePeacockRight, w - 158, famTop, 108, 224);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#B0243C';
  ctx.font = isGu
    ? '700 16px "Noto Serif Gujarati", serif'
    : '700 14px "Cormorant Garamond", serif';
  ctx.fillText(
    isGu ? KANKOTRI_DATA.family.snehadhin_heading_gu : 'YOURS AFFECTIONATELY',
    cx,
    famTop + 26
  );
  ctx.fillStyle = '#291C1E';
  ctx.font = isGu
    ? '400 13.5px "Noto Sans Gujarati", sans-serif'
    : '400 13.5px "Plus Jakarta Sans", sans-serif';
  KANKOTRI_DATA.family.snehadhin.forEach((m, i) => {
    ctx.fillText(isGu ? m.gu : m.en, cx, famTop + 50 + i * 21);
  });

  ctx.fillStyle = '#B0243C';
  ctx.font = isGu
    ? '700 16px "Noto Serif Gujarati", serif'
    : '700 14px "Cormorant Garamond", serif';
  ctx.fillText(
    isGu ? KANKOTRI_DATA.family.mosal_heading_gu : 'MATERNAL FAMILY',
    cx,
    famTop + 136
  );
  ctx.fillStyle = '#291C1E';
  ctx.font = isGu
    ? '400 13.5px "Noto Sans Gujarati", sans-serif'
    : '400 13.5px "Plus Jakarta Sans", sans-serif';
  KANKOTRI_DATA.family.mosal_paksha.forEach((m, i) => {
    ctx.fillText(isGu ? m.gu : m.en, cx, famTop + 160 + i * 21);
  });

  if (art.insideBottomBand) {
    const bandH = Math.round((w * art.insideBottomBand.height) / art.insideBottomBand.width);
    ctx.drawImage(art.insideBottomBand, 0, h - bandH, w, bandH);
  }
}

/**
 * PAGE 3: Haldi, Wedding Ceremonies & Venue Details
 */
function drawPageThreeCeremonies(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: ExportPdfOptions,
  art: ArtworkMap
) {
  ctx.fillStyle = '#F5EFE1';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const isGu = opts.language === 'gu';

  if (art.insideTopArch) {
    const archH = Math.round((w * art.insideTopArch.height) / art.insideTopArch.width);
    ctx.drawImage(art.insideTopArch, 0, 0, w, archH);
  }

  // Three Invocations
  ctx.fillStyle = '#7B1E2B';
  ctx.font = isGu
    ? '600 13px "Noto Sans Gujarati", sans-serif'
    : '600 12.5px "Cormorant Garamond", serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    isGu ? KANKOTRI_DATA.invocations[0].gu : KANKOTRI_DATA.invocations[0].en,
    40,
    134
  );
  ctx.textAlign = 'center';
  ctx.fillText(
    isGu ? KANKOTRI_DATA.invocations[1].gu : KANKOTRI_DATA.invocations[1].en,
    cx,
    134
  );
  ctx.textAlign = 'right';
  ctx.fillText(
    isGu ? KANKOTRI_DATA.invocations[2].gu : KANKOTRI_DATA.invocations[2].en,
    w - 40,
    134
  );

  // Sacred Couplets
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5E2831';
  ctx.font = isGu
    ? '400 11.5px "Noto Sans Gujarati", sans-serif'
    : 'italic 500 12px "Cormorant Garamond", serif';
  const c1 = wrapLines(
    ctx,
    isGu ? KANKOTRI_DATA.blessings[0].gu : KANKOTRI_DATA.blessings[0].en,
    w / 2 - 56
  );
  const c2 = wrapLines(
    ctx,
    isGu ? KANKOTRI_DATA.blessings[1].gu : KANKOTRI_DATA.blessings[1].en,
    w / 2 - 56
  );
  c1.slice(0, 3).forEach((l, i) => ctx.fillText(l, w * 0.27, 162 + i * 16));
  c2.slice(0, 3).forEach((l, i) => ctx.fillText(l, w * 0.73, 162 + i * 16));

  // Mangalik Prasango Heading
  ctx.fillStyle = '#7B1E2B';
  ctx.font = isGu
    ? '700 34px "Rasa", "Noto Serif Gujarati", serif'
    : '700 30px "Cormorant Garamond", serif';
  const heading = isGu
    ? opts.prefs.useStandardMangalikSpelling
      ? KANKOTRI_DATA.functionsHeading.gu_standard
      : KANKOTRI_DATA.functionsHeading.gu_printed
    : KANKOTRI_DATA.functionsHeading.en.toUpperCase();
  ctx.fillText(heading, cx, 240);

  // Ceremonies Grid (with Sagai featured line when 4+ ceremonies)
  const allInvited = opts.invitedFunctions;
  const sagaiFn = allInvited.find((f) => f.key === 'sagai');
  const gridFns =
    sagaiFn && allInvited.length >= 4
      ? allInvited.filter((f) => f.key !== 'sagai')
      : allInvited;

  let cursorY = 278;
  if (sagaiFn && allInvited.length >= 4) {
    ctx.fillStyle = '#7B1E2B';
    ctx.font = isGu
      ? '600 15px "Noto Sans Gujarati", sans-serif'
      : '600 14.5px "Plus Jakarta Sans", sans-serif';
    const sagaiLine = isGu
      ? `• ${sagaiFn.gu} :- ${sagaiFn.date_gu}, ${sagaiFn.weekday_gu}, ${sagaiFn.time_gu}`
      : `• ${sagaiFn.en} (${sagaiFn.subtitle_en}) :- ${sagaiFn.date_en}, ${sagaiFn.weekday_en}, ${sagaiFn.time_en}`;
    ctx.fillText(sagaiLine, cx, cursorY);
    cursorY += 34;
  }

  const cols = Math.min(3, Math.max(1, gridFns.length));
  const areaW = w - 84;
  const cardW = (areaW - (cols - 1) * 18) / cols;

  gridFns.forEach((fn, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const fx = 42 + col * (cardW + 18);
    const fy = cursorY + row * 124;

    // Crimson curly side brackets
    ctx.strokeStyle = '#B0243C';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(fx + 10, fy + 8);
    ctx.lineTo(fx + 10, fy + 102);
    ctx.moveTo(fx + cardW - 10, fy + 8);
    ctx.lineTo(fx + cardW - 10, fy + 102);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#B0243C';
    ctx.font = isGu
      ? '700 19px "Noto Serif Gujarati", serif'
      : '700 18px "Cormorant Garamond", serif';
    ctx.fillText(isGu ? `: ${fn.gu} :` : fn.en, fx + cardW / 2, fy + 30);

    if (!isGu) {
      ctx.fillStyle = '#8B6A2A';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(fn.subtitle_en.toUpperCase(), fx + cardW / 2, fy + 48);
    }

    ctx.fillStyle = '#291C1E';
    ctx.font = isGu
      ? '500 14px "Noto Sans Gujarati", sans-serif'
      : '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(isGu ? fn.date_gu : fn.date_en, fx + cardW / 2, fy + (isGu ? 56 : 68));
    ctx.fillText(
      isGu ? fn.weekday_gu : fn.weekday_en,
      fx + cardW / 2,
      fy + (isGu ? 76 : 86)
    );

    ctx.fillStyle = '#7B1E2B';
    ctx.font = isGu
      ? '600 14.5px "Noto Sans Gujarati", sans-serif'
      : '600 13.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(isGu ? fn.time_gu : fn.time_en, fx + cardW / 2, fy + (isGu ? 98 : 106));
  });

  // Dotted Divider
  const dividerY = h - 410;
  ctx.save();
  ctx.setLineDash([3, 5]);
  ctx.strokeStyle = 'rgba(176, 36, 60, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(44, dividerY);
  ctx.lineTo(w - 44, dividerY);
  ctx.stroke();
  ctx.restore();

  // Venue & Host Address Flanked by Dancing Garba Couples
  drawMultiplyImage(ctx, art.insideDancersLeft, 44, h - 300, 138, 152);
  drawMultiplyImage(ctx, art.insideDancersRight, w - 182, h - 300, 138, 152);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#B0243C';
  ctx.font = isGu
    ? '700 18px "Noto Serif Gujarati", serif'
    : '700 15px "Cormorant Garamond", serif';
  ctx.fillText(
    isGu ? KANKOTRI_DATA.venue.heading_gu : 'THE WEDDING VENUE',
    cx,
    dividerY + 48
  );

  const vLines = isGu ? KANKOTRI_DATA.venue.lines_gu : KANKOTRI_DATA.venue.lines_en;
  ctx.fillStyle = '#291C1E';
  ctx.font = isGu
    ? '700 17px "Noto Sans Gujarati", sans-serif'
    : '700 18px "Cormorant Garamond", serif';
  ctx.fillText(vLines[0] || KANKOTRI_DATA.venue.name_gu, cx, dividerY + 78);

  ctx.fillStyle = '#4A2D32';
  ctx.font = isGu
    ? '500 14.5px "Noto Sans Gujarati", sans-serif'
    : '500 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(vLines[1] || KANKOTRI_DATA.venue.area_gu, cx, dividerY + 102);

  // Host Address
  ctx.fillStyle = '#B0243C';
  ctx.font = isGu
    ? '700 17px "Noto Serif Gujarati", serif'
    : '700 14px "Cormorant Garamond", serif';
  ctx.fillText(
    isGu ? KANKOTRI_DATA.host.heading_gu : 'THE HOST ADDRESS',
    cx,
    dividerY + 158
  );

  ctx.fillStyle = '#291C1E';
  ctx.font = isGu
    ? '700 15px "Noto Sans Gujarati", sans-serif'
    : '700 14.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    isGu ? KANKOTRI_DATA.host.name_gu : KANKOTRI_DATA.host.name_en,
    cx,
    dividerY + 186
  );

  ctx.fillStyle = '#4A2D32';
  ctx.font = isGu
    ? '400 13.5px "Noto Sans Gujarati", sans-serif'
    : '400 13px "Plus Jakarta Sans", sans-serif';
  const hAddr = isGu ? KANKOTRI_DATA.host.address_gu : KANKOTRI_DATA.host.address_en;
  ctx.fillText(hAddr[0] || '', cx, dividerY + 210);
  ctx.fillText(hAddr[1] || '', cx, dividerY + 232);

  ctx.fillStyle = '#7B1E2B';
  ctx.font = isGu
    ? '700 15px "Noto Sans Gujarati", sans-serif'
    : '700 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    isGu ? KANKOTRI_DATA.host.phone_gu : KANKOTRI_DATA.host.phone,
    cx,
    dividerY + 260
  );

  if (art.insideBottomBand) {
    const bandH = Math.round((w * art.insideBottomBand.height) / art.insideBottomBand.width);
    ctx.drawImage(art.insideBottomBand, 0, h - bandH, w, bandH);
  }
}

export interface GeneratedPdfResult {
  file: File;
  blob: Blob;
  filename: string;
}

export async function createKankotriPdfFile(
  opts: ExportPdfOptions
): Promise<GeneratedPdfResult> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const art = await loadKankotriArtwork();

  // Render each page at crisp 2x portrait A4 proportion with lossless PNG
  const logicalW = 794;
  const logicalH = 1123;
  const scale = 2;

  const canvas = document.createElement('canvas');
  canvas.width = logicalW * scale;
  canvas.height = logicalH * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
    compress: true,
  });

  const pdfW = doc.internal.pageSize.getWidth();
  const pdfH = doc.internal.pageSize.getHeight();

  // Page 1: Ganpati Ji Front Cover
  drawPageOneCover(ctx, logicalW, logicalH, opts, art);
  doc.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pdfW, pdfH, undefined, 'FAST');

  // Page 2: Personal Invitation Details
  doc.addPage();
  drawPageTwoInvitation(ctx, logicalW, logicalH, opts, art);
  doc.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pdfW, pdfH, undefined, 'FAST');

  // Page 3: Haldi, Wedding Ceremonies & Venue
  doc.addPage();
  drawPageThreeCeremonies(ctx, logicalW, logicalH, opts, art);
  doc.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pdfW, pdfH, undefined, 'FAST');

  const slug = (opts.guestName.trim() || 'guest')
    .toLowerCase()
    .replace(/[^a-z0-9\u0A80-\u0AFF]+/gi, '-')
    .replace(/^-|-$/g, '');

  const filename = `Shyam-Nilakshi-Kankotri-${slug || 'invite'}.pdf`;
  const blob = doc.output('blob');
  const file = new File([blob], filename, { type: 'application/pdf' });
  return { file, blob, filename };
}

export async function exportKankotriPdf(opts: ExportPdfOptions): Promise<string> {
  const { blob, filename } = await createKankotriPdfFile(opts);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return filename;
}
