import { drawAsset, drawCameraFrame } from '../drawing.js';

export function drawCountdownSequence(context, video, assets, seconds) {
  drawCameraFrame(context, video);
  const number = 16 - Math.floor(seconds);
  drawAsset(context, assets, `countdown${number}`, 600, 400, 1200, 800);
}
