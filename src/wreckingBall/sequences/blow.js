import { SEQUENCE_CONFIG } from '../../constants/index.js';
import { resolveBreathalyzerSensor } from '../../constants/breathalyzer.js';
import {
    clamp,
    drawAsset,
    drawBall,
    drawCameraFrame,
    smooth,
} from '../drawing.js';

export function drawBlowSequence(
    context,
    video,
    assets,
    timeline,
    breathalyzerValue = 0,
) {
    const timing = SEQUENCE_CONFIG.blow;
    const elapsed = timeline.elapsed;
    const resultStart = timing.resultDelay;
    const filterStart = resultStart;
    const filterEnd = filterStart + timing.filterDuration;
    const cooldownEnd = filterEnd + timing.filterCooldownDuration;
    const labelStart = filterStart + timing.labelDelay;
    const labelEnd = labelStart + timing.labelDuration;
    let filterFade = 0;

    if (elapsed >= filterStart && elapsed < filterEnd) {
        const rampProgress = clamp(
            (elapsed - filterStart) / timing.filterRampDuration,
        );
        filterFade = 1 - (1 - rampProgress) ** 3;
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
    if (elapsed >= labelStart && elapsed < labelEnd) {
        const sensor = resolveBreathalyzerSensor(breathalyzerValue);
        if (sensor !== null) {
            drawAsset(context, assets, `sensor${sensor}`, 600, 650, 560, 0, -4);
        }
    }
}
