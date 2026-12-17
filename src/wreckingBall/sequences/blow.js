import { drawAsset, drawBall, drawCameraFrame, smooth } from '../drawing.js';

export function drawBlowSequence(context, video, assets, seconds) {
  drawCameraFrame(context, video);
  const amount = smooth(seconds / 0.52);
  if (seconds < 0.52) drawBall(context, assets, 600 + 815 * amount, 190 - 400 * amount, 228 - 120 * amount, -70 * amount);
  if (seconds >= 0.45) drawAsset(context, assets, 'b4', 600, 650, 560, 0, -4);
}
