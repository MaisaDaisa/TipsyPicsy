import { SEQUENCE_CONFIG } from '../../constants/index.js';
import {
    clamp,
    drawAsset,
    drawBall,
    drawCameraFrame,
    mix,
    smooth,
} from '../drawing.js';
import { colorWithAlpha } from '../../constants/palette.js';

function getSwingPosition(progress, target, direction, timing) {
    const pivot = [600, -536];
    const length = 805;
    const contactX = target.x + direction * 72;
    const contactY = target.y + 90;

    if (progress < timing.turningPointProgress) {
        const swingProgress = progress / timing.turningPointProgress;
        const phase = Math.PI * 3 * swingProgress;
        const entry = clamp(progress / timing.entryProgress);
        const angle =
            -direction * (0.702 + 0.35 * (1 - smooth(entry))) * Math.cos(phase);
        return [
            pivot[0] + length * Math.sin(angle),
            pivot[1] + length * Math.cos(angle),
            163,
            (-angle * 180) / Math.PI,
        ];
    }

    const progressToImpact = clamp(
        (progress - timing.turningPointProgress) /
            (1 - timing.turningPointProgress),
    );
    const eased = 1 - Math.cos((Math.PI * progressToImpact) / 2);
    const width = 163 + 53 * eased * eased;
    const startAngle = direction * 0.702;
    const endAngle = Math.asin((contactX + direction * 70 - 600) / length);
    const angle = mix(startAngle, endAngle, eased);
    const endY = contactY - 21;
    const y =
        pivot[1] +
        length * Math.cos(angle) +
        eased * eased * (endY - pivot[1] - length * Math.cos(endAngle));
    return [600 + length * Math.sin(angle), y, width, (-angle * 180) / Math.PI];
}

export function drawSwingSequence(
    context,
    video,
    assets,
    timeline,
    target,
    direction,
    breathalyzerValue = 0,
) {
    const timing = SEQUENCE_CONFIG.swing;
    const swingProgress = clamp(
        (timeline.elapsed - timing.turnCueDuration) / timing.motionDuration,
    );
    const turnCueFade =
        timing.turnCueDuration > 0
            ? 1 - smooth(clamp(timeline.elapsed / timing.turnCueDuration))
            : 0;
    drawCameraFrame(
        context,
        video,
        breathalyzerValue,
        timeline.totalElapsed ?? timeline.elapsed,
        turnCueFade,
    );
    const swingAt = (position) =>
        getSwingPosition(position, target, direction, timing);
    const [ballX, ballY, ballWidth, angle] = swingAt(swingProgress);

    for (let line = 0; line < 2; line += 1) {
        context.beginPath();
        for (let point = 0; point < 12; point += 1) {
            const trailProgress = Math.max(
                0,
                swingProgress - (12 - point) * timing.trailStepProgress,
            );
            const [x, y] = swingAt(trailProgress);
            context.lineTo(x, y + 36 * line - 22);
        }
        context.lineWidth = line ? 3 : 5;
        context.strokeStyle = line
            ? colorWithAlpha('paper', 0.7)
            : colorWithAlpha('brandYellow', 0.73);
        context.stroke();
    }

    drawBall(context, assets, ballX, ballY, ballWidth, angle);
    const elapsed = timeline.elapsed;
    const gap = timing.labelGapDuration;
    const cueDuration = timing.cueDuration;
    const firstCueStart = timing.turnCueDuration + gap;
    const secondCueStart = firstCueStart + cueDuration + gap;
    const finalCueStart = secondCueStart + cueDuration + gap;
    let cue = null;

    if (elapsed < timing.turnCueDuration) {
        cue = 'turn';
    } else if (
        elapsed >= firstCueStart &&
        elapsed < firstCueStart + cueDuration
    ) {
        cue = 'eeny';
    } else if (
        elapsed >= secondCueStart &&
        elapsed < secondCueStart + cueDuration
    ) {
        cue = 'meeny';
    } else if (elapsed >= finalCueStart && elapsed < timing.duration - gap) {
        cue = 'miney';
    }

    if (cue) {
        drawAsset(
            context,
            assets,
            cue,
            600,
            647,
            620,
            0,
            cue === 'meeny' ? 4 : -4,
        );
    }
}
