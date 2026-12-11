import { ICONS } from '../props';
import type { Rect } from '../types';
import './02-goodmanham-art';

/**
 * SPOILERS: placeholder item icons for Chapter 6, registered into the shared ICONS, until
 * painted item pictures arrive. Kept here, not in props.ts, because their names give things away.
 */

type Ctx = CanvasRenderingContext2D;

/** A plain coloured token with an outline, standing in for a painted icon. */
function token(fill: string, shape: 'round' | 'long' | 'square'): (ctx: Ctx, r: Rect) => void {
  return (ctx, r) => {
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const s = Math.min(r.w, r.h) * 0.36;
    ctx.save();
    ctx.fillStyle = fill;
    ctx.strokeStyle = '#1a1410';
    ctx.lineWidth = Math.max(2, s * 0.08);
    ctx.beginPath();
    if (shape === 'round') ctx.arc(cx, cy, s, 0, Math.PI * 2);
    else if (shape === 'long') ctx.rect(cx - s * 1.1, cy - s * 0.3, s * 2.2, s * 0.6);
    else ctx.rect(cx - s * 0.8, cy - s * 0.8, s * 1.6, s * 1.6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
}

const icons: Record<string, (ctx: Ctx, r: Rect) => void> = {
  'tb6-1': token('#6a7a5a', 'long'),
  'tb6-2': token('#8a8a90', 'round'),
  'tb6-3': token('#5a6a7a', 'long'),
  'tb6-4': token('#9a9a8a', 'round'),
  'tb6-5': token('#b0b0a8', 'round'),
  'tb6-6': token('#222222', 'long'),
  'tb6-7': token('#c0c0c8', 'long'),
  'tb6-8': token('#8a7a3a', 'long'),
  'tb6-9': token('#7a6a3a', 'long'),
  'tb6-10': token('#7a8a4a', 'long'),
  'tb6-11': token('#e8e0c0', 'square'),
  'tb6-12': token('#d8c890', 'long'),
  'tb6-13': token('#f0a040', 'long'),
  'tb6-14': token('#a89a80', 'round'),
};

for (const [id, draw] of Object.entries(icons)) ICONS[id] = draw;
