import { drawAsset, drawCameraFrame } from '../drawing.js';

export function drawPoseLabelSequence(context, video, assets) {
    drawCameraFrame(context, video);
    drawAsset(context, assets, 'pose', 600, 400, 1200, 800);
}
