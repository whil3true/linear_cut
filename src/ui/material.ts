import { themeKey } from '../io/storage.ts';
import { lengthOf } from '../domain/parse.ts';
import { el, input, mm } from './dom.ts';

// A live dimension diagram. Trim bands use the same physical scale as the face.
export function dimension() {
  const canvas = el<HTMLCanvasElement>('bar');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  const factor = Math.min(w / 390, h / 100);
  ctx.setTransform(factor * ratio, 0, 0, factor * ratio, ((w - 390 * factor) * ratio) / 2, 0);
  const style = getComputedStyle(canvas);
  const token = (key: string) => style.getPropertyValue('--' + key).trim();
  const length = lengthOf(input('standard').value);
  const start = lengthOf(input('start').value, true);
  const end = lengthOf(input('end').value, true);
  const kerf = lengthOf(input('kerf').value, true);
  const caption = length ? mm(length) : 'Проверьте длину';
  el('dimension').ariaLabel = 'Изменить длину заготовки. ' + caption;
  ctx.fillStyle = '#b5b7bc';
  ctx.beginPath();
  ctx.moveTo(20, 30);
  ctx.lineTo(46, 13);
  ctx.lineTo(366, 13);
  ctx.lineTo(340, 30);
  ctx.fill();
  ctx.fillStyle = '#44484f';
  ctx.beginPath();
  ctx.moveTo(340, 30);
  ctx.lineTo(366, 13);
  ctx.lineTo(366, 43);
  ctx.lineTo(340, 60);
  ctx.fill();
  ctx.fillStyle = length ? '#757982' : token('muted');
  ctx.fillRect(20, 30, 320, 30);
  if (
    length &&
    start !== undefined &&
    end !== undefined &&
    kerf !== undefined &&
    start + end < length &&
    (!start || start >= kerf) &&
    (!end || end >= kerf)
  ) {
    ctx.fillStyle = token('accent');
    ctx.fillRect(20, 30, (320 * start) / length, 30);
    ctx.fillRect(340 - (320 * end) / length, 30, (320 * end) / length, 30);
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
  ctx.moveTo(20, 81);
  ctx.lineTo(366, 81);
  ctx.stroke();
  ctx.font = '700 14px system-ui';
  ctx.textAlign = 'center';
  const space = Math.max(100, ctx.measureText(caption).width + 28);
  ctx.fillStyle = token('surface');
  ctx.fillRect(193 - space / 2, 69, space, 24);
  ctx.fillStyle = token('ink');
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
      } catch {
        /* system storage is optional */
      }
      refresh();
    };
  el('dimension').onclick = () => input('standard').select();
  system.onchange = refresh;
  new ResizeObserver(dimension).observe(el('bar'));
  refresh();
}
