import { CANVAS_HEIGHT, CANVAS_WIDTH } from './constants.js';
import { drawAsset } from './drawing.js';
import { drawBlowSequence } from './sequences/blow.js';
import { drawCountdownSequence } from './sequences/countdown.js';
import { drawIdleSequence } from './sequences/idle.js';
import { drawImpactSequence } from './sequences/impact.js';
import { drawPhotoPairSequence } from './sequences/photoPair.js';
import { drawPortraitSequence } from './sequences/portrait.js';
import { drawSwingSequence } from './sequences/swing.js';

export function renderWreckingBallFrame({ canvas, video, assets, seconds, target, photoPair }) {
  const context = canvas?.getContext('2d');
  if (!context) return;
  context.fillStyle = '#000';
  context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  if (seconds < 0) {
    drawIdleSequence(context, assets);
    return;
  }

  const selectedTarget = target || { x: 600, y: 240 };
  const direction = selectedTarget.x > 600 ? -1 : 1;

  if (seconds < 3) {
    drawBlowSequence(context, video, assets, seconds);
  } else if (seconds < 7) {
    drawSwingSequence(context, video, assets, seconds, selectedTarget, direction);
  } else if (seconds < 12) {
    drawImpactSequence(context, video, assets, seconds, selectedTarget, direction);
  } else if (seconds < 13) {
    drawPortraitSequence(context, video, assets);
  } else if (seconds < 16) {
    drawCountdownSequence(context, video, assets, seconds);
  } else {
    drawPhotoPairSequence(context, assets, seconds, photoPair);
  }

  if (seconds >= 0 && seconds < 18) drawAsset(context, assets, 'discard', 1093, 55, 144);
}
