import { drawAsset, drawCameraFrame } from '../drawing.js';

export function drawCountdownSequence(context, video, assets, seconds) {
  drawCameraFrame(context, video);
  const number = 16 - Math.floor(seconds);
  const rotation = { 3: -12, 2: 14, 1: -10 }[number];
  drawAsset(context, assets, `countdown${number}`, 600, 520, 105, 0, rotation);
}
