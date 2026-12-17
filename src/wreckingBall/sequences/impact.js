import {
    ROAST_REVEAL_PROGRESS,
    SEQUENCE_CONFIG,
} from '../../constants/index.js';
import {
    clamp,
    drawAsset,
    drawBall,
    drawCameraFrame,
    drawCrackOverlay,
    drawRoast,
} from '../drawing.js';
import { colorWithAlpha } from '../../constants/palette.js';

function drawFragments(
    context,
    assets,
    secondsSinceHit,
    target,
    direction,
    timing,
) {
    if (
        secondsSinceHit < timing.fragmentStart ||
        secondsSinceHit >= timing.fragmentEnd
    )
        return;
    const elapsed = secondsSinceHit - timing.fragmentStart;
    for (let piece = 0; piece < 7; piece += 1) {
        const arc = -1.08 + piece * 0.9;
        const radius =
            (410 + 110 * (piece % 3)) * elapsed + 290 * elapsed * elapsed;
        drawAsset(
            context,
            assets,
            `shell${piece}`,
            target.x +
                direction * (36 - 215 * elapsed) +
                radius * Math.cos(arc),
            target.y -
                21 +
                radius * Math.sin(arc) * 0.93 -
                214 * elapsed +
                440 * elapsed * elapsed,
            192 + 125 * elapsed,
            0,
            (piece % 2 ? -1 : 1) * elapsed * 236,
            clamp(
                1 -
                    (elapsed - timing.fragmentFadeStart) /
                        timing.fragmentFadeDuration,
            ),
        );
    }
}

function drawImpactMark(context, assets, secondsSinceHit, target, timing) {
    if (secondsSinceHit >= timing.impactMarkDuration) return;
    const progress = clamp(secondsSinceHit / timing.impactExpansionDuration);
    drawAsset(
        context,
        assets,
        'pop',
        target.x,
        target.y,
        36 + 194 * Math.sin(progress * 1.57),
        0,
        -9 + secondsSinceHit * timing.impactRotationDegreesPerSecond,
        clamp(
            (timing.impactMarkDuration - secondsSinceHit) /
                timing.impactMarkFadeDuration,
        ),
    );
    context.beginPath();
    context.arc(
        target.x,
        target.y,
        timing.impactRingStartRadius +
            secondsSinceHit * timing.impactRingGrowthRate,
        0,
        Math.PI * 2,
    );
    context.lineWidth =
        timing.impactRingWidth *
        (1 - secondsSinceHit / timing.impactMarkDuration);
    context.strokeStyle = colorWithAlpha('paper', 0.8);
    context.stroke();
}

export function drawImpactSequence(
    context,
    video,
    assets,
    timeline,
    target,
    direction,
    breathalyzerValue = 0,
) {
    const timing = SEQUENCE_CONFIG.impact;
    const secondsSinceHit = timeline.progress * timing.visualDuration;
    drawCameraFrame(
        context,
        video,
        breathalyzerValue,
        timeline.totalElapsed ?? timeline.elapsed,
        0,
    );
    const shake =
        secondsSinceHit < timing.shakeDuration
            ? timing.shakeAmplitude *
              (1 - clamp(secondsSinceHit / timing.shakeDuration)) *
              Math.sin(secondsSinceHit * timing.shakeFrequency)
            : 0;
    context.save();
    context.translate(shake, shake * timing.shakeVerticalMultiplier);
    context.save();
    context.beginPath();
    context.arc(
        target.x,
        target.y,
        timing.crackExpansionStartRadius +
            clamp(secondsSinceHit / timing.crackExpansionDuration) *
                timing.crackExpansionMaxRadius,
        0,
        Math.PI * 2,
    );
    context.clip();
    drawCrackOverlay(context, assets.cracks, target);
    context.restore();

    if (secondsSinceHit < timing.ballContactDuration) {
        drawBall(
            context,
            assets,
            target.x +
                direction *
                    (70 -
                        34 *
                            clamp(secondsSinceHit / timing.ballEasingDuration)),
            target.y - 21,
            216,
            0,
        );
    }
    drawFragments(context, assets, secondsSinceHit, target, direction, timing);
    drawImpactMark(context, assets, secondsSinceHit, target, timing);
    context.restore();

    if (secondsSinceHit < timing.youDuration) {
        drawAsset(
            context,
            assets,
            'you',
            target.x,
            605,
            374 +
                45 *
                    Math.sin(
                        clamp(secondsSinceHit / timing.youPulseDuration) *
                            timing.youPulseAngleRadians,
                    ),
            0,
            -5,
        );
        return;
    }
    timing.roastStarts.forEach((start, index) => {
        const positions = [
            [561, 522, 722],
            [605, 607, 918],
            [651, 703, 557],
        ];
        const [centerX, centerY, width] = positions[index];
        drawRoast(
            context,
            assets,
            index,
            secondsSinceHit - start - timing.roastDelay,
            timing.roastDuration,
            centerX,
            centerY,
            width,
            ROAST_REVEAL_PROGRESS,
        );
    });
}
