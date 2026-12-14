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
  if (!length) warning = 'Проверьте длину';
  else if (overlap) warning = 'Торцовки длиннее заготовки';
  else if (kerf === undefined) warning = 'Проверьте пропил';
  const describe = (value: number | undefined) => (value === undefined ? 'требует проверки' : mm(value));
  const size = length ? mm(length) : '';
  const label = ['Изменить длину заготовки', size, warning];
  if (length && !overlap && (leftTrim !== 0 || rightTrim !== 0))
    label.push('Торцовка в начале ' + describe(leftTrim) + ', в конце ' + describe(rightTrim));
  el('dimension').ariaLabel = label.filter(Boolean).join('. ');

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
      } catch {
        /* system storage is optional */
      }
      refresh();
    };
  el('dimension').onclick = () => input('standard').select();
  system.onchange = refresh;
  // Moving the window to another display can change DPR without a CSS resize.
  function watchDensity() {
    matchMedia('(resolution: ' + window.devicePixelRatio + 'dppx)').addEventListener(
      'change',
      () => {
        dimension();
        watchDensity();
      },
      { once: true },
    );
  }
  watchDensity();
  new ResizeObserver(dimension).observe(el('bar'));
  refresh();
}
