import { SEQUENCE_CONFIG } from '../../constants/index.js';
import { drawAsset, drawCameraFrame } from '../drawing.js';

export function drawCountdownSequence(context, video, assets, timeline) {
    drawCameraFrame(context, video);
    const timing = SEQUENCE_CONFIG.countdown;
    const countIndex = Math.min(
        timing.count - 1,
        Math.floor(timeline.progress * timing.count),
    );
    const number = timing.count - countIndex;
    const rotation = { 3: -12, 2: 14, 1: -10 }[number];
    drawAsset(
        context,
        assets,
        `countdown${number}`,
        600,
        520,
        105,
        0,
        rotation,
    );
}
