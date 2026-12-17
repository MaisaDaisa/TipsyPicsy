import { clamp, drawAsset, drawBall, drawCameraFrame, mix, smooth } from '../drawing.js';
import { colorWithAlpha } from '../palette.js';

const TURNING_POINT_PROGRESS = 0.79;
const ENTRY_PROGRESS = 0.64 / 4;
const TRAIL_STEP_PROGRESS = 0.013 / 4;

function getSwingPosition(progress, target, direction) {
  const pivot = [600, -536];
  const length = 805;
  const contactX = target.x + direction * 72;
  const contactY = target.y + 90;

  if (progress < TURNING_POINT_PROGRESS) {
    const swingProgress = progress / TURNING_POINT_PROGRESS;
    const phase = Math.PI * 3 * swingProgress;
    const entry = clamp(progress / ENTRY_PROGRESS);
    const angle = -direction * (0.702 + 0.35 * (1 - smooth(entry))) * Math.cos(phase);
    return [pivot[0] + length * Math.sin(angle), pivot[1] + length * Math.cos(angle), 163, -angle * 180 / Math.PI];
  }

  const progressToImpact = clamp((progress - TURNING_POINT_PROGRESS) / (1 - TURNING_POINT_PROGRESS));
  const eased = 1 - Math.cos(Math.PI * progressToImpact / 2);
  const width = 163 + 53 * eased * eased;
  const startAngle = direction * 0.702;
  const endAngle = Math.asin((contactX + direction * 70 - 600) / length);
  const angle = mix(startAngle, endAngle, eased);
  const endY = contactY - 21;
  const y = pivot[1] + length * Math.cos(angle) + eased * eased * (endY - pivot[1] - length * Math.cos(endAngle));
  return [600 + length * Math.sin(angle), y, width, -angle * 180 / Math.PI];
}

export function drawSwingSequence(context, video, assets, seconds, duration, target, direction) {
  drawCameraFrame(context, video);
  const progress = seconds / duration;
  const swingAt = (position) => getSwingPosition(position, target, direction);
  const [ballX, ballY, ballWidth, angle] = swingAt(progress);

  for (let line = 0; line < 2; line += 1) {
    context.beginPath();
    for (let point = 0; point < 12; point += 1) {
      const trailProgress = Math.max(0, progress - (12 - point) * TRAIL_STEP_PROGRESS);
      const [x, y] = swingAt(trailProgress);
      context.lineTo(x, y + 36 * line - 22);
    }
    context.lineWidth = line ? 3 : 5;
    context.strokeStyle = line ? colorWithAlpha('paper', 0.7) : colorWithAlpha('brandYellow', 0.73);
    context.stroke();
  }

  drawBall(context, assets, ballX, ballY, ballWidth, angle);
  const cue = progress < 0.2 ? 'turn' : progress < 0.4 ? 'eeny' : progress < 0.6 ? 'meeny' : 'miney';
  drawAsset(context, assets, cue, 600, 647, 620, 0, cue === 'meeny' ? 4 : -4);
}
