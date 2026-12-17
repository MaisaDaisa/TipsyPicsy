import { drawAsset } from '../drawing.js';

const PREPARATION_RATIO = 2 / 6.3;

export function drawPhotoPairSequence(context, assets, seconds, duration, photoPair) {
  if (photoPair) {
    context.drawImage(photoPair, 375, 0, 450, 800);
    return;
  }
  drawAsset(context, assets, seconds < duration * PREPARATION_RATIO ? 'prep' : 'print', 600, 400, 1200, 800);
}
