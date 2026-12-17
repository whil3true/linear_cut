import { mm } from '../i18n/current.ts';
import { materialCopy as copy } from '../i18n/messages.ts';
import { themeKey } from '../io/storage.ts';
import { lengthOf } from '../domain/parse.ts';
import { el, input } from './dom.ts';

// Page lifecycle, density and size notifications often arrive together.
// An immediate input/theme paint also satisfies any pending recovery.
let frame = 0;
let density: MediaQueryList | undefined;
let lastDpr = 0;

function watchDensity(ratio: number) {
  // A page may resume on a different screen without receiving the old change event.
  if (lastDpr === ratio) return;
  density?.removeEventListener('change', recover);
  lastDpr = ratio;
  density = matchMedia('(resolution: ' + ratio + 'dppx)');
  density.addEventListener('change', recover);
}

function cancelRecovery() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
}
function recover() {
  if (!document.hidden && !frame) frame = requestAnimationFrame(dimension);
}

// A live dimension diagram. Trim bands use the same physical scale as the face.
export function dimension() {
  cancelRecovery();
  const canvas = el<HTMLCanvasElement>('bar');
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const length = lengthOf(input('standard').value);
  const start = lengthOf(input('start').value, true);
  const end = lengthOf(input('end').value, true);
  const kerf = lengthOf(input('kerf').value, true);
  // The drawing describes only the standard bar. A longer warehouse bar
  // may still work, so an overlap here must not change project validation.
  const overlap = length && (start ?? 0) + (end ?? 0) > length;
  const visibleTrim = (value: number | undefined) => {
    if (!length || overlap || value === undefined) return;
    if (value && kerf !== undefined && value < kerf) return;
    return value;
  };
  const leftTrim = visibleTrim(start);
  const rightTrim = visibleTrim(end);
  let warning = '';
  if (!length) warning = copy.length;
  else if (overlap) warning = copy.overlap;
  else if (kerf === undefined) warning = copy.kerf;
  const describe = (value: number | undefined) => (value === undefined ? copy.invalid : mm(value));
  const size = length ? mm(length) : '';
  const label = [copy.edit, size, warning];
  if (length && !overlap && (leftTrim !== 0 || rightTrim !== 0))
    label.push(copy.start + describe(leftTrim) + copy.end + describe(rightTrim));
  el('dimension').ariaLabel = label.filter(Boolean).join('. ');

  // The text alternative remains current even while the bitmap is unavailable.
  if (!w || !h || document.hidden) return;
  const ctx = canvas.getContext('2d');
  if (!ctx || ctx.isContextLost?.()) return;
  const ratio = window.devicePixelRatio || 1;
  watchDensity(ratio);
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  const factor = Math.min(w / 390, h / 100);
  ctx.setTransform(factor * ratio, 0, 0, factor * ratio, ((w - 390 * factor) * ratio) / 2, 0);
  const style = getComputedStyle(canvas);
  const token = (key: string) => style.getPropertyValue('--' + key).trim();

  // Project each front interval along the same depth vector (+26, −17).
  const topFace = (x: number, width: number, colour: string) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(x, 30);
    ctx.lineTo(x + 26, 13);
    ctx.lineTo(x + width + 26, 13);
    ctx.lineTo(x + width, 30);
    ctx.fill();
  };
  topFace(20, 320, '#b5b7bc');
  ctx.fillStyle = rightTrim ? token('trim-side') : '#44484f';
  ctx.beginPath();
  ctx.moveTo(340, 30);
  ctx.lineTo(366, 13);
  ctx.lineTo(366, 43);
  ctx.lineTo(340, 60);
  ctx.fill();
  ctx.fillStyle = length ? '#757982' : token('muted');
  ctx.fillRect(20, 30, 320, 30);
  if (length) {
    const left = (320 * (leftTrim ?? 0)) / length;
    const right = (320 * (rightTrim ?? 0)) / length;
    for (const [x, width] of [
      [20, left],
      [340 - right, right],
    ]) {
      if (!width) continue;
      ctx.fillStyle = token('trim-face');
      ctx.fillRect(x, 30, width, 30);
      topFace(x, width, token('trim-top'));
    }
  }
  ctx.strokeStyle = token('muted');
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (const [x, top, direction] of [
    [20, 66, 1],
    [366, 50, -1],
  ]) {
    ctx.moveTo(x, top);
    ctx.lineTo(x, 92);
    ctx.moveTo(x + direction * 8, 77);
    ctx.lineTo(x, 81);
    ctx.lineTo(x + direction * 8, 85);
  }
  ctx.font = '700 14px system-ui';
  ctx.textAlign = 'center';
  const caption = warning || size;
  const space = Math.max(100, ctx.measureText(caption).width + 28);
  ctx.moveTo(20, 81);
  ctx.lineTo(193 - space / 2, 81);
  ctx.moveTo(193 + space / 2, 81);
  ctx.lineTo(366, 81);
  ctx.stroke();
  ctx.fillStyle = token(warning ? 'error' : 'ink');
  ctx.fillText(caption, 193, 85);
}

export function material() {
  const system = matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  let chosen = root.dataset.theme;
  const refresh = () => {
    const mode = chosen === 'dark' || chosen === 'light' ? chosen : system.matches ? 'dark' : 'light';
    root.dataset.theme = mode;
    for (const id of ['light', 'dark']) el(id).ariaPressed = String(id === mode);
    dimension();
  };
  for (const theme of ['light', 'dark'])
    el(theme).onclick = () => {
      chosen = theme;
      try {
        localStorage.setItem(themeKey, theme);
        delete root.dataset.unsavedTheme;
      } catch {
        root.dataset.unsavedTheme = '';
      }
      refresh();
    };
  el('dimension').onclick = () => input('standard').select();
  system.onchange = refresh;
  const canvas = el('bar');
  new ResizeObserver(recover).observe(canvas);
  // Keep the browser's default context restoration; draw from live fields on return.
  canvas.addEventListener('contextlost', cancelRecovery);
  canvas.addEventListener('contextrestored', recover);
  document.addEventListener('visibilitychange', () => (document.hidden ? cancelRecovery() : recover()));
  window.addEventListener('pagehide', cancelRecovery);
  window.addEventListener('pageshow', recover);
  refresh();
}
