import { SEQUENCE_CONFIG } from '../../constants/index.js';
import { drawAsset, drawBall, drawCameraFrame, smooth } from '../drawing.js';

export function drawBlowSequence(context, video, assets, timeline) {
  drawCameraFrame(context, video);
  const timing = SEQUENCE_CONFIG.blow;
  const amount = smooth(timeline.progress / timing.ballTravelProgress);
  if (timeline.progress < timing.ballTravelProgress) {
    drawBall(context, assets, 600 + 815 * amount, 190 - 400 * amount, 228 - 120 * amount, -70 * amount);
  }
  if (timeline.progress >= timing.cueStartProgress) {
    drawAsset(context, assets, 'b4', 600, 650, 560, 0, -4);
  }
}
