import { drawAsset, drawCameraFrame } from '../drawing.js';

export function drawCountdownSequence(context, video, assets, seconds, duration) {
  drawCameraFrame(context, video);
  const countIndex = Math.min(2, Math.floor(seconds / duration * 3));
  const number = 3 - countIndex;
  const rotation = { 3: -12, 2: 14, 1: -10 }[number];
  drawAsset(context, assets, `countdown${number}`, 600, 520, 105, 0, rotation);
}
