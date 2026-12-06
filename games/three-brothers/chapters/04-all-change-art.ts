import { begin, ICONS, INK } from '../props';
import type { Rect } from '../types';

/**
 * SPOILERS: item icons for Chapter 4, registered into the shared ICONS. Kept here, not in
 * props.ts, because their names give things away. Each draws in a 100x100 box.
 */

type Ctx = CanvasRenderingContext2D;

function inBox(ctx: Ctx, r: Rect, draw: () => void): void {
  const s = Math.min(r.w, r.h) / 100;
  ctx.save();
  ctx.translate(r.x + (r.w - 100 * s) / 2, r.y + (r.h - 100 * s) / 2);
  ctx.scale(s, s);
  begin(ctx, 3);
  draw();
  ctx.restore();
}

function shape(ctx: Ctx, fill: string, path: () => void): void {
  ctx.fillStyle = fill;
  ctx.beginPath();
  path();
  ctx.fill();
  ctx.stroke();
}

function lines(ctx: Ctx, colour: string, ys: number[], x0: number, x1: number): void {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const y of ys) {
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
  }
  ctx.stroke();
  ctx.restore();
}

function paper(ctx: Ctx, x: number, y: number, w: number, h: number, tint = '#f3ecd8'): void {
  shape(ctx, tint, () => ctx.rect(x, y, w, h));
  lines(ctx, '#b0a690', [y + 14, y + 24, y + 34, y + 44, y + 54].filter((v) => v < y + h - 6), x + 6, x + w - 6);
}

function board(ctx: Ctx): void {
  shape(ctx, '#a0743e', () => ctx.roundRect(22, 14, 56, 76, 4));
}

function peg(ctx: Ctx, x: number, y: number): void {
  shape(ctx, '#d8b878', () => ctx.roundRect(x - 5, y - 4, 10, 30, 3));
  ctx.beginPath();
  ctx.moveTo(x, y + 2);
  ctx.lineTo(x, y + 22);
  ctx.stroke();
}

function pencil(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, colour: string): void {
  ctx.save();
  ctx.lineWidth = 7;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = colour;
  ctx.stroke();
  ctx.restore();
}

function clip(ctx: Ctx, withPencil: boolean): void {
  board(ctx);
  paper(ctx, 28, 26, 44, 58);
  peg(ctx, 50, 10);
  if (withPencil) pencil(ctx, 70, 20, 86, 80, '#e0b030');
}

function glove(ctx: Ctx, fill: string): void {
  shape(ctx, fill, () => {
    ctx.moveTo(30, 88);
    ctx.lineTo(28, 50);
    ctx.lineTo(18, 40);
    ctx.lineTo(24, 34);
    ctx.lineTo(34, 42);
    ctx.lineTo(34, 18);
    ctx.lineTo(42, 18);
    ctx.lineTo(44, 40);
    ctx.lineTo(48, 12);
    ctx.lineTo(56, 12);
    ctx.lineTo(56, 40);
    ctx.lineTo(62, 16);
    ctx.lineTo(70, 18);
    ctx.lineTo(66, 44);
    ctx.lineTo(74, 28);
    ctx.lineTo(80, 32);
    ctx.lineTo(72, 60);
    ctx.lineTo(70, 88);
    ctx.closePath();
  });
}

Object.assign(ICONS, {
  'tb4-whistle': (ctx: Ctx, r: Rect) =>
    inBox(ctx, r, () => {
      shape(ctx, '#c9ccd1', () => ctx.roundRect(22, 42, 46, 24, 10));
      shape(ctx, '#c9ccd1', () => ctx.rect(62, 46, 20, 12));
      ctx.beginPath();
      ctx.moveTo(30, 42);
      ctx.quadraticCurveTo(20, 10, 50, 14);
      ctx.stroke();
    }),
  'tb4-sheet': (ctx: Ctx, r: Rect) =>
    inBox(ctx, r, () => {
      paper(ctx, 24, 12, 52, 76);
      lines(ctx, '#c0392b', [26, 36, 46, 56], 30, 70);
    }),
  'tb4-gloves': (ctx: Ctx, r: Rect) => inBox(ctx, r, () => glove(ctx, '#6a8a5a')),
  'tb4-ice-glove': (ctx: Ctx, r: Rect) =>
    inBox(ctx, r, () => {
      glove(ctx, '#6a8a5a');
      ctx.fillStyle = 'rgba(200,235,255,0.8)';
      ctx.fillRect(36, 20, 6, 8);
      ctx.fillRect(50, 14, 5, 8);
    }),
  'tb4-napkin': (ctx: Ctx, r: Rect) =>
    inBox(ctx, r, () => {
      shape(ctx, '#f6f2ea', () => {
        ctx.moveTo(20, 70);
        ctx.quadraticCurveTo(50, 30, 80, 70);
        ctx.quadraticCurveTo(50, 88, 20, 70);
      });
      shape(ctx, '#f6f2ea', () => ctx.ellipse(50, 38, 8, 10, 0, 0, Math.PI * 2));
    }),
  'tb4-key': (ctx: Ctx, r: Rect) =>
    inBox(ctx, r, () => {
      shape(ctx, '#d8b040', () => ctx.roundRect(46, 18, 36, 64, 14));
      ctx.beginPath();
      ctx.moveTo(46, 50);
      ctx.lineTo(16, 50);
      ctx.moveTo(22, 50);
      ctx.lineTo(22, 60);
      ctx.moveTo(30, 50);
      ctx.lineTo(30, 58);
      ctx.stroke();
    }),
  'tb4-cards': (ctx: Ctx, r: Rect) =>
    inBox(ctx, r, () => {
      shape(ctx, '#f6f2ea', () => ctx.rect(18, 30, 56, 34));
      shape(ctx, '#ffffff', () => ctx.rect(26, 38, 56, 34));
      lines(ctx, INK, [50, 58], 34, 74);
    }),
  'tb4-forms': (ctx: Ctx, r: Rect) =>
    inBox(ctx, r, () => {
      paper(ctx, 30, 18, 50, 66, '#efe2c0');
      paper(ctx, 22, 14, 50, 66, '#f6ecd0');
    }),
  'tb4-peg': (ctx: Ctx, r: Rect) => inBox(ctx, r, () => peg(ctx, 50, 30)),
  'tb4-board': (ctx: Ctx, r: Rect) => inBox(ctx, r, () => board(ctx)),
  'tb4-board-peg': (ctx: Ctx, r: Rect) =>
    inBox(ctx, r, () => {
      board(ctx);
      peg(ctx, 50, 10);
    }),
  'tb4-clipboard': (ctx: Ctx, r: Rect) => inBox(ctx, r, () => clip(ctx, false)),
  'tb4-clipboard-pencil': (ctx: Ctx, r: Rect) => inBox(ctx, r, () => clip(ctx, true)),
  'tb4-pencil': (ctx: Ctx, r: Rect) => inBox(ctx, r, () => pencil(ctx, 22, 78, 78, 22, '#e0b030')),
  'tb4-slate-pencil': (ctx: Ctx, r: Rect) => inBox(ctx, r, () => pencil(ctx, 22, 78, 78, 22, '#8a8f98')),
  'tb4-ice': (ctx: Ctx, r: Rect) =>
    inBox(ctx, r, () => {
      shape(ctx, 'rgba(200,235,255,0.9)', () => {
        ctx.moveTo(30, 34);
        ctx.lineTo(62, 22);
        ctx.lineTo(78, 52);
        ctx.lineTo(56, 80);
        ctx.lineTo(24, 66);
        ctx.closePath();
      });
    }),
  'tb4-supper': (ctx: Ctx, r: Rect) =>
    inBox(ctx, r, () => {
      shape(ctx, '#e8e2d0', () => {
        ctx.moveTo(14, 70);
        ctx.lineTo(50, 30);
        ctx.lineTo(86, 70);
        ctx.lineTo(50, 86);
        ctx.closePath();
      });
      shape(ctx, '#d89a3a', () => ctx.ellipse(50, 50, 20, 9, -0.3, 0, Math.PI * 2));
    }),
  'tb4-letter': (ctx: Ctx, r: Rect) =>
    inBox(ctx, r, () => {
      paper(ctx, 22, 16, 56, 70, '#fbf6ea');
      ctx.fillStyle = '#7a2a3a';
      ctx.fillRect(32, 20, 12, 6);
    }),
  'tb4-copy': (ctx: Ctx, r: Rect) =>
    inBox(ctx, r, () => {
      shape(ctx, '#f6ecd0', () => ctx.rect(22, 14, 56, 72));
      ctx.font = 'bold 13px serif';
      ctx.fillStyle = INK;
      ctx.fillText('XCVII', 30, 36);
      ctx.fillText('XLVII', 30, 52);
      ctx.fillText('LXI', 30, 68);
    }),
  'tb4-florin': (ctx: Ctx, r: Rect) =>
    inBox(ctx, r, () => {
      shape(ctx, '#d6d8dc', () => ctx.arc(50, 50, 26, 0, Math.PI * 2));
      ctx.font = 'bold 18px serif';
      ctx.fillStyle = INK;
      ctx.fillText('2s', 40, 57);
    }),
  'tb4-ticket': (ctx: Ctx, r: Rect) =>
    inBox(ctx, r, () => {
      shape(ctx, '#e8d8a0', () => ctx.rect(18, 32, 64, 36));
      lines(ctx, INK, [44, 56], 26, 74);
    }),
});
