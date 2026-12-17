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
    drawCameraFrame(
        context,
        video,
        breathalyzerValue,
        timeline.totalElapsed ?? timeline.elapsed,
    );
    const timing = SEQUENCE_CONFIG.blow;
    const amount = smooth(timeline.progress / timing.ballTravelProgress);
    if (timeline.progress < timing.ballTravelProgress) {
        drawBall(
            context,
            assets,
            600 + 815 * amount,
            190 - 400 * amount,
            228 - 120 * amount,
            -70 * amount,
        );
    }
    if (timeline.progress >= timing.cueStartProgress) {
        const sensor = resolveBreathalyzerSensor(breathalyzerValue);
        if (sensor !== null) {
            drawAsset(context, assets, `sensor${sensor}`, 600, 650, 560, 0, -4);
        }
    }
}
