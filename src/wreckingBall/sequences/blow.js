import { drawAsset, drawBall, drawCameraFrame, smooth } from '../drawing.js';

export function drawBlowSequence(context, video, assets, seconds, duration) {
  drawCameraFrame(context, video);
  const sequenceProgress = seconds / duration;
  const amount = smooth(sequenceProgress / (0.52 / 3));
  if (sequenceProgress < 0.52 / 3) drawBall(context, assets, 600 + 815 * amount, 190 - 400 * amount, 228 - 120 * amount, -70 * amount);
  if (sequenceProgress >= 0.45 / 3) drawAsset(context, assets, 'b4', 600, 650, 560, 0, -4);
}
