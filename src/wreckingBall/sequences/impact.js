import { ROAST_REVEAL_PROGRESS } from '../constants.js';
import { clamp, drawAsset, drawBall, drawCameraFrame, drawCrackOverlay, drawRoast } from '../drawing.js';
import { colorWithAlpha } from '../palette.js';

function drawFragments(context, assets, secondsSinceHit, target, direction) {
  if (secondsSinceHit < 0.08 || secondsSinceHit >= 0.88) return;
  const elapsed = secondsSinceHit - 0.08;
  for (let piece = 0; piece < 7; piece += 1) {
    const arc = -1.08 + piece * 0.9;
    const radius = (410 + 110 * (piece % 3)) * elapsed + 290 * elapsed * elapsed;
    drawAsset(context, assets, `shell${piece}`, target.x + direction * (36 - 215 * elapsed) + radius * Math.cos(arc), target.y - 21 + radius * Math.sin(arc) * 0.93 - 214 * elapsed + 440 * elapsed * elapsed, 192 + 125 * elapsed, 0, (piece % 2 ? -1 : 1) * elapsed * 236, clamp(1 - (elapsed - 0.48) / 0.26));
  }
}

function drawImpactMark(context, assets, secondsSinceHit, target) {
  if (secondsSinceHit >= 0.36) return;
  const progress = clamp(secondsSinceHit / 0.13);
  drawAsset(context, assets, 'pop', target.x, target.y, 36 + 194 * Math.sin(progress * 1.57), 0, -9 + secondsSinceHit * 24, clamp((0.36 - secondsSinceHit) / 0.18));
  context.beginPath();
  context.arc(target.x, target.y, 8 + secondsSinceHit * 570, 0, Math.PI * 2);
  context.lineWidth = 9 * (1 - secondsSinceHit / 0.36);
  context.strokeStyle = colorWithAlpha('paper', 0.8);
  context.stroke();
}

export function drawImpactSequence(context, video, assets, seconds, duration, target, direction) {
  const secondsSinceHit = seconds / duration * 5;
  drawCameraFrame(context, video);
  const shake = secondsSinceHit < 0.32 ? 8 * (1 - clamp(secondsSinceHit / 0.32)) * Math.sin(secondsSinceHit * 23) : 0;
  context.save();
  context.translate(shake, shake * 1.5);
  context.save();
  context.beginPath();
  context.arc(target.x, target.y, 12 + clamp(secondsSinceHit / 0.24) * 1400, 0, Math.PI * 2);
  context.clip();
  drawCrackOverlay(context, assets.cracks, target);
  context.restore();

  if (secondsSinceHit < 0.12) {
    drawBall(context, assets, target.x + direction * (70 - 34 * clamp(secondsSinceHit / 0.085)), target.y - 21, 216, 0);
  }
  drawFragments(context, assets, secondsSinceHit, target, direction);
  drawImpactMark(context, assets, secondsSinceHit, target);
  context.restore();

  if (secondsSinceHit < 0.42) {
    drawAsset(context, assets, 'you', target.x, 605, 374 + 45 * Math.sin(clamp(secondsSinceHit / 0.3) * Math.PI), 0, -5);
    return;
  }
  drawRoast(context, assets, 0, secondsSinceHit - 0.42, 0.66, 561, 522, 722, ROAST_REVEAL_PROGRESS);
  drawRoast(context, assets, 1, secondsSinceHit - 1.22, 0.66, 605, 607, 918, ROAST_REVEAL_PROGRESS);
  drawRoast(context, assets, 2, secondsSinceHit - 2.18, 0.66, 651, 703, 557, ROAST_REVEAL_PROGRESS);
}
