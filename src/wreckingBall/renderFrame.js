import { CANVAS_HEIGHT, CANVAS_WIDTH } from './constants.js';
import { drawAsset } from './drawing.js';
import { getPalette } from './palette.js';
import { drawBlowSequence } from './sequences/blow.js';
import { drawCountdownSequence } from './sequences/countdown.js';
import { drawImpactSequence } from './sequences/impact.js';
import { drawPhotoPairSequence } from './sequences/photoPair.js';
import { drawPortraitSequence } from './sequences/portrait.js';
import { drawSwingSequence } from './sequences/swing.js';

const PHOTO_PAIR_PREP_RATIO = 2 / 6.3;

export function renderWreckingBallFrame({ canvas, video, assets, timeline, target, photoPair }) {
  const context = canvas?.getContext('2d');
  if (!context) return;
  context.fillStyle = getPalette().ink;
  context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (!timeline) return;

  const selectedTarget = target || { x: 600, y: 240 };
  const direction = selectedTarget.x > 600 ? -1 : 1;
  const { sequence, elapsed, duration } = timeline;

  if (sequence === 'blow') {
    drawBlowSequence(context, video, assets, elapsed, duration);
  } else if (sequence === 'swing') {
    drawSwingSequence(context, video, assets, elapsed, duration, selectedTarget, direction);
  } else if (sequence === 'impact') {
    drawImpactSequence(context, video, assets, elapsed, duration, selectedTarget, direction);
  } else if (sequence === 'portrait') {
    drawPortraitSequence(context, video, assets);
  } else if (sequence === 'countdown') {
    drawCountdownSequence(context, video, assets, elapsed, duration);
  } else {
    drawPhotoPairSequence(context, assets, elapsed, duration, photoPair);
  }

  const showDiscard = sequence !== 'photoPair' || elapsed < duration * PHOTO_PAIR_PREP_RATIO;
  if (showDiscard) drawAsset(context, assets, 'discard', 1093, 55, 144);
}
