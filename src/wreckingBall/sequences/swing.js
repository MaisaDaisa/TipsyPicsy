import { clamp, drawAsset, drawBall, drawCameraFrame, mix, smooth } from '../drawing.js';
import { colorWithAlpha } from '../palette.js';

function getSwingPosition(seconds, target, direction) {
  const pivot = [600, -536];
  const length = 805;
  const contactX = target.x + direction * 72;
  const contactY = target.y + 90;
  const turningPoint = 6.16;

  if (seconds < turningPoint) {
    const phase = Math.PI * 3 * (seconds - 3) / (turningPoint - 3);
    const entry = clamp((seconds - 3) / 0.64);
    const angle = -direction * (0.702 + 0.35 * (1 - smooth(entry))) * Math.cos(phase);
    return [pivot[0] + length * Math.sin(angle), pivot[1] + length * Math.cos(angle), 163, -angle * 180 / Math.PI];
  }

  const progress = clamp((seconds - turningPoint) / (7 - turningPoint));
  const eased = 1 - Math.cos(Math.PI * progress / 2);
  const width = 163 + 53 * eased * eased;
  const startAngle = direction * 0.702;
  const endAngle = Math.asin((contactX + direction * 70 - 600) / length);
  const angle = mix(startAngle, endAngle, eased);
  const endY = contactY - 21;
  const y = pivot[1] + length * Math.cos(angle) + eased * eased * (endY - pivot[1] - length * Math.cos(endAngle));
  return [600 + length * Math.sin(angle), y, width, -angle * 180 / Math.PI];
}

export function drawSwingSequence(context, video, assets, seconds, target, direction) {
  drawCameraFrame(context, video);
  const swingAt = (time) => getSwingPosition(time, target, direction);
  const [ballX, ballY, ballWidth, angle] = swingAt(seconds);

  for (let line = 0; line < 2; line += 1) {
    context.beginPath();
    for (let point = 0; point < 12; point += 1) {
      const [x, y] = swingAt(Math.max(3, seconds - (12 - point) * 0.013));
      context.lineTo(x, y + 36 * line - 22);
    }
    context.lineWidth = line ? 3 : 5;
    context.strokeStyle = line ? colorWithAlpha('paper', 0.7) : colorWithAlpha('brandYellow', 0.73);
    context.stroke();
  }

  drawBall(context, assets, ballX, ballY, ballWidth, angle);
  const cue = seconds < 3.8 ? 'turn' : seconds < 4.6 ? 'eeny' : seconds < 5.4 ? 'meeny' : 'miney';
  drawAsset(context, assets, cue, 600, 647, 620, 0, cue === 'meeny' ? 4 : -4);
}
