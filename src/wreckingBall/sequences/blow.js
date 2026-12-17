import { SEQUENCE_CONFIG } from '../../constants/index.js';
import { resolveBreathalyzerSensor } from '../../constants/breathalyzer.js';
import { drawAsset, drawBall, drawCameraFrame, smooth } from '../drawing.js';

export function drawBlowSequence(
    context,
    video,
    assets,
    timeline,
    breathalyzerValue = 0,
) {
    const timing = SEQUENCE_CONFIG.blow;
    const elapsed = timeline.elapsed;
    const resultStart = timing.cameraEntranceDuration + timing.resultDelay;
    const filterStart = resultStart;
    const filterEnd = filterStart + timing.filterDuration;
    const cooldownEnd = filterEnd + timing.filterCooldownDuration;
    let filterFade = 0;

    if (elapsed >= filterStart && elapsed < filterEnd) {
        filterFade = smooth((elapsed - filterStart) / timing.filterDuration);
    } else if (elapsed >= filterEnd && elapsed < cooldownEnd) {
        filterFade =
            1 - smooth((elapsed - filterEnd) / timing.filterCooldownDuration);
    }

    drawCameraFrame(
        context,
        video,
        breathalyzerValue,
        Math.max(0, elapsed - filterStart),
        filterFade,
        smooth(elapsed / timing.cameraEntranceDuration),
    );
    const amount = smooth(elapsed / timing.ballTravelDuration);
    if (elapsed < timing.ballTravelDuration) {
        drawBall(
            context,
            assets,
            600 + 815 * amount,
            190 - 400 * amount,
            228 - 120 * amount,
            -70 * amount,
        );
    }
    if (
        elapsed >= resultStart &&
        elapsed < resultStart + timing.labelDuration
    ) {
        const sensor = resolveBreathalyzerSensor(breathalyzerValue);
        if (sensor !== null) {
            drawAsset(context, assets, `sensor${sensor}`, 600, 650, 560, 0, -4);
        }
    }
}
