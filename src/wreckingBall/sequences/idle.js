import { drawAsset, drawBall } from '../drawing.js';

export function drawIdleSequence(context, assets) {
  drawAsset(context, assets, 'idle', 600, 400, 1200, 800);
  context.fillRect(320, 0, 560, 320);
  const angle = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.23 * Math.sin(performance.now() / 700);
  drawBall(context, assets, 600 + 273 * Math.sin(angle), -82 + 273 * Math.cos(angle), 228, -angle * 57.3);
  const fall = (performance.now() % 13195) / 580;
  if (fall < 1) drawAsset(context, assets, 'flake', 645 + 35 * fall, 270 + 136 * fall * fall, 17, 0, fall * 310, 1 - fall * fall);
}
