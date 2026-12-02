import type { SiteProject } from '../data/studio';
import { professionalInitials, slugify } from './sitePresentation';

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 630;
const FONT_FAMILY = '"Manrope Variable", Manrope, "Segoe UI", Arial, sans-serif';
const PAPER = '#fffdf8';
const PHOTO = { x: 772, y: 76, width: 356, height: 478 };

type TextLayout = {
  lines: string[];
  fontSize: number;
  lineHeight: number;
};

type ConvertibleCanvas = HTMLCanvasElement & {
  convertToBlob?: () => Promise<Blob>;
};

function normalizeText(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

export function shareCardFilename(project: SiteProject): string {
  return `${slugify(project.profile.clinicName || project.profile.doctorName, 100)}-compartilhamento.png`;
}

function withAlpha(hex: string, alpha: number) {
  const value = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(value)) return `rgba(255, 253, 248, ${alpha})`;
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function ellipsize(context: CanvasRenderingContext2D, value: string, maxWidth: number) {
  const ellipsis = '…';
  if (context.measureText(value).width <= maxWidth) return value;
  const characters = Array.from(value);
  while (characters.length > 0) {
    characters.pop();
    const candidate = `${characters.join('')}${ellipsis}`;
    if (context.measureText(candidate).width <= maxWidth) return candidate;
  }
  return ellipsis;
}

function splitLongWord(context: CanvasRenderingContext2D, word: string, maxWidth: number) {
  const chunks: string[] = [];
  let chunk = '';
  for (const character of Array.from(word)) {
    if (chunk && context.measureText(chunk + character).width > maxWidth) {
      chunks.push(chunk);
      chunk = character;
    } else {
      chunk += character;
    }
  }
  if (chunk) chunks.push(chunk);
  return chunks;
}

function wrapText(context: CanvasRenderingContext2D, value: string, maxWidth: number) {
  const lines: string[] = [];
  let line = '';
  const words = normalizeText(value).slice(0, 240).split(' ').filter(Boolean);

  for (const word of words) {
    const chunks = context.measureText(word).width > maxWidth
      ? splitLongWord(context, word, maxWidth)
      : [word];

    for (const chunk of chunks) {
      const candidate = line ? `${line} ${chunk}` : chunk;
      if (line && context.measureText(candidate).width > maxWidth) {
        lines.push(line);
        line = chunk;
      } else {
        line = candidate;
      }
    }
  }

  if (line) lines.push(line);
  return lines;
}

function limitLines(context: CanvasRenderingContext2D, lines: string[], maxWidth: number, maxLines: number) {
  const visible = lines.slice(0, maxLines);
  if (lines.length > maxLines && visible.length > 0) {
    visible[visible.length - 1] = ellipsize(context, `${visible[visible.length - 1]}…`, maxWidth);
  }
  return visible;
}

function layoutHeadline(context: CanvasRenderingContext2D, value: string, maxWidth: number): TextLayout {
  for (let fontSize = 58; fontSize >= 46; fontSize -= 2) {
    context.font = `600 ${fontSize}px ${FONT_FAMILY}`;
    const lines = wrapText(context, value, maxWidth);
    if (lines.length <= 3) {
      return { lines, fontSize, lineHeight: Math.round(fontSize * 1.16) };
    }
  }

  context.font = `600 46px ${FONT_FAMILY}`;
  const lines = limitLines(context, wrapText(context, value, maxWidth), maxWidth, 3);
  return { lines, fontSize: 46, lineHeight: 54 };
}

function fitLine(context: CanvasRenderingContext2D, value: string, maxWidth: number, maxSize: number, minSize: number, weight: number) {
  for (let fontSize = maxSize; fontSize >= minSize; fontSize -= 1) {
    context.font = `${weight} ${fontSize}px ${FONT_FAMILY}`;
    if (context.measureText(value).width <= maxWidth) return { text: value, fontSize };
  }
  context.font = `${weight} ${minSize}px ${FONT_FAMILY}`;
  return { text: ellipsize(context, value, maxWidth), fontSize: minSize };
}

function drawBackground(context: CanvasRenderingContext2D, project: SiteProject) {
  const { deep, soft, accent } = project.theme;
  const base = context.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
  base.addColorStop(0, deep);
  base.addColorStop(0.56, accent);
  base.addColorStop(1, deep);
  context.fillStyle = base;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  const glow = context.createRadialGradient(1050, 70, 10, 1050, 70, 660);
  glow.addColorStop(0, withAlpha(soft, 0.38));
  glow.addColorStop(0.62, withAlpha(soft, 0.08));
  glow.addColorStop(1, withAlpha(soft, 0));
  context.fillStyle = glow;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  const shade = context.createLinearGradient(0, 0, 790, 0);
  shade.addColorStop(0, 'rgba(5, 14, 20, 0.76)');
  shade.addColorStop(0.7, 'rgba(5, 14, 20, 0.34)');
  shade.addColorStop(1, 'rgba(5, 14, 20, 0)');
  context.fillStyle = shade;
  context.fillRect(0, 0, 790, CARD_HEIGHT);

  context.save();
  context.strokeStyle = withAlpha(PAPER, 0.12);
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(1090, 52, 268, 0, Math.PI * 2);
  context.stroke();
  context.strokeStyle = withAlpha(soft, 0.2);
  context.beginPath();
  context.arc(1150, 612, 208, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = withAlpha(soft, 0.07);
  context.translate(1032, 474);
  context.rotate(Math.PI / 7);
  context.fillRect(-98, -98, 196, 196);
  context.restore();

  context.save();
  context.strokeStyle = withAlpha(PAPER, 0.14);
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(714, 76);
  context.lineTo(714, 554);
  context.stroke();
  context.restore();
}

function drawMonogram(context: CanvasRenderingContext2D, initials: string, x: number, y: number, radius: number, fontSize: number) {
  context.save();
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fillStyle = withAlpha(PAPER, 0.12);
  context.fill();
  context.strokeStyle = withAlpha(PAPER, 0.28);
  context.lineWidth = 1.5;
  context.stroke();
  if (initials) {
    context.font = `600 ${fontSize}px ${FONT_FAMILY}`;
    context.fillStyle = PAPER;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(initials, x, y + 1);
  }
  context.restore();
}

function photoPath(context: CanvasRenderingContext2D) {
  const { x, y, width, height } = PHOTO;
  const topLeft = 174;
  const topRight = 48;
  const bottom = 42;
  context.beginPath();
  context.moveTo(x + topLeft, y);
  context.lineTo(x + width - topRight, y);
  context.quadraticCurveTo(x + width, y, x + width, y + topRight);
  context.lineTo(x + width, y + height - bottom);
  context.quadraticCurveTo(x + width, y + height, x + width - bottom, y + height);
  context.lineTo(x + bottom, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - bottom);
  context.lineTo(x, y + topLeft);
  context.quadraticCurveTo(x, y, x + topLeft, y);
  context.closePath();
}

function drawCoverPhoto(context: CanvasRenderingContext2D, image: HTMLImageElement) {
  const scale = Math.max(PHOTO.width / image.naturalWidth, PHOTO.height / image.naturalHeight);
  const sourceWidth = PHOTO.width / scale;
  const sourceHeight = PHOTO.height / scale;
  const sourceX = (image.naturalWidth - sourceWidth) / 2;
  const sourceY = (image.naturalHeight - sourceHeight) * 0.35;
  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height);
}

function drawPhoto(context: CanvasRenderingContext2D, project: SiteProject, image: HTMLImageElement | null) {
  context.save();
  context.shadowColor = 'rgba(4, 12, 18, 0.34)';
  context.shadowBlur = 46;
  context.shadowOffsetY = 22;
  photoPath(context);
  context.fillStyle = project.theme.soft;
  context.fill();
  context.restore();

  context.save();
  photoPath(context);
  context.clip();
  const placeholder = context.createLinearGradient(PHOTO.x, PHOTO.y, PHOTO.x + PHOTO.width, PHOTO.y + PHOTO.height);
  placeholder.addColorStop(0, project.theme.soft);
  placeholder.addColorStop(1, project.theme.accent);
  context.fillStyle = placeholder;
  context.fillRect(PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height);

  let photoDrawn = false;
  if (image) {
    try {
      drawCoverPhoto(context, image);
      photoDrawn = true;
    } catch {
      photoDrawn = false;
    }
  }

  if (!photoDrawn) {
    context.fillStyle = withAlpha(project.theme.deep, 0.12);
    context.beginPath();
    context.arc(PHOTO.x + PHOTO.width / 2, PHOTO.y + PHOTO.height / 2, 142, 0, Math.PI * 2);
    context.fill();
    const initials = professionalInitials(project.profile.doctorName || project.profile.clinicName);
    if (initials) {
      context.font = `500 116px ${FONT_FAMILY}`;
      context.fillStyle = withAlpha(project.theme.deep, 0.72);
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(initials, PHOTO.x + PHOTO.width / 2, PHOTO.y + PHOTO.height / 2 + 4);
    }
  }
  context.restore();

  context.save();
  photoPath(context);
  context.strokeStyle = withAlpha(PAPER, 0.3);
  context.lineWidth = 2;
  context.stroke();
  context.restore();
}

function drawText(context: CanvasRenderingContext2D, project: SiteProject) {
  const { clinicName, doctorName, specialty, role } = project.profile;
  const headlineValue = normalizeText(project.content.heroTitle) || normalizeText(doctorName);
  const brand = normalizeText(clinicName) || normalizeText(doctorName);
  const initials = professionalInitials(doctorName || clinicName);
  const identity = [normalizeText(specialty), normalizeText(role)].filter(Boolean).join(' • ');

  drawMonogram(context, initials, 108, 101, 31, 21);
  const brandLine = fitLine(context, brand, 510, 23, 18, 700);
  context.font = `700 ${brandLine.fontSize}px ${FONT_FAMILY}`;
  context.fillStyle = PAPER;
  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  context.fillText(brandLine.text, 160, 109);

  const headline = layoutHeadline(context, headlineValue, 620);
  const blockHeight = headline.lines.length * headline.lineHeight + 96;
  const top = 188 + Math.max(0, (342 - blockHeight) / 2);
  context.font = `600 ${headline.fontSize}px ${FONT_FAMILY}`;
  context.fillStyle = PAPER;
  let baseline = top + headline.fontSize;
  for (const line of headline.lines) {
    context.fillText(line, 76, baseline);
    baseline += headline.lineHeight;
  }

  baseline += 32;
  const name = fitLine(context, normalizeText(doctorName), 620, 30, 24, 700);
  context.font = `700 ${name.fontSize}px ${FONT_FAMILY}`;
  context.fillText(name.text, 76, baseline);
  baseline += 42;

  if (identity) {
    const roleLine = fitLine(context, identity, 620, 24, 18, 500);
    context.font = `500 ${roleLine.fontSize}px ${FONT_FAMILY}`;
    context.fillStyle = withAlpha(PAPER, 0.76);
    context.fillText(roleLine.text, 76, baseline);
  }

  context.fillStyle = project.theme.accent;
  context.fillRect(76, 550, 42, 2);
  const footer = fitLine(context, brand, 552, 18, 15, 500);
  context.font = `500 ${footer.fontSize}px ${FONT_FAMILY}`;
  context.fillStyle = withAlpha(PAPER, 0.64);
  context.fillText(footer.text, 136, 579);
}

function loadPhoto(source: string): Promise<HTMLImageElement | null> {
  if (!source.trim() || typeof Image === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    let image: HTMLImageElement;
    try {
      image = new Image();
    } catch {
      resolve(null);
      return;
    }
    let settled = false;
    const finish = (value: HTMLImageElement | null) => {
      if (!settled) {
        settled = true;
        resolve(value);
      }
    };
    image.onload = () => finish(image.naturalWidth > 0 && image.naturalHeight > 0 ? image : null);
    image.onerror = () => finish(null);
    if (!/^(data:|blob:)/i.test(source)) image.crossOrigin = 'anonymous';
    try {
      image.src = source;
    } catch {
      finish(null);
    }
  });
}

function toPngWithCallback(canvas: HTMLCanvasElement, resolve: (blob: Blob) => void, reject: (error: Error) => void) {
  if (typeof canvas.toBlob !== 'function') {
    reject(new Error('A geração de PNG não está disponível neste navegador.'));
    return;
  }
  try {
    canvas.toBlob((blob) => {
      if (blob?.type === 'image/png') resolve(blob);
      else reject(new Error('Não foi possível gerar o PNG do cartão.'));
    }, 'image/png');
  } catch {
    reject(new Error('Não foi possível gerar o PNG do cartão.'));
  }
}

function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob> {
  const convertibleCanvas = canvas as ConvertibleCanvas;
  return new Promise((resolve, reject) => {
    if (typeof convertibleCanvas.convertToBlob === 'function') {
      try {
        void convertibleCanvas.convertToBlob().then((blob) => {
          if (blob?.type === 'image/png') resolve(blob);
          else toPngWithCallback(canvas, resolve, reject);
        }, () => toPngWithCallback(canvas, resolve, reject));
      } catch {
        toPngWithCallback(canvas, resolve, reject);
      }
      return;
    }
    toPngWithCallback(canvas, resolve, reject);
  });
}

export async function generateShareCard(project: SiteProject): Promise<Blob> {
  if (typeof document === 'undefined') {
    throw new Error('O cartão só pode ser gerado em um navegador com documento disponível.');
  }
  if (typeof Blob === 'undefined') {
    throw new Error('Blob não está disponível neste navegador.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const context = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
  if (!context) throw new Error('Canvas 2D não está disponível neste navegador.');

  await document.fonts?.ready;
  const image = await loadPhoto(project.profile.photo);
  drawBackground(context, project);
  drawPhoto(context, project, image);
  drawText(context, project);
  return canvasToPng(canvas);
}
