import { drawAsset, drawCameraFrame } from '../drawing.js';

export function drawPoseLabelSequence(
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
        0,
    );
    drawAsset(context, assets, 'pose', 600, 400, 1200, 800);
}
