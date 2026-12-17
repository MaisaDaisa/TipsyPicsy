import { drawAsset } from '../drawing.js';

export function drawPhotoPairSequence(context, assets, seconds, photoPair) {
  if (photoPair) {
    context.drawImage(photoPair, 375, 0, 450, 800);
    return;
  }
  drawAsset(context, assets, seconds < 18 ? 'prep' : 'print', 600, 400, 1200, 800);
}
