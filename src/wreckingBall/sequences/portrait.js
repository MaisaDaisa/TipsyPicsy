import { drawCameraFrame } from '../drawing.js';

export function drawPortraitSequence(
    context,
    video,
    timeline,
    breathalyzerValue = 0,
) {
    drawCameraFrame(
        context,
        video,
        breathalyzerValue,
        timeline.totalElapsed ?? timeline.elapsed,
        0,
    );
}
