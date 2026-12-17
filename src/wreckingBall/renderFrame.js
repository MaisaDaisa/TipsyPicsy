import { CANVAS_HEIGHT, CANVAS_WIDTH } from '../constants/index.js';
import { getPalette } from '../constants/palette.js';
import { drawCameraFrame } from './drawing.js';
import { drawBlowSequence } from './sequences/blow.js';
import { drawCountdownSequence } from './sequences/countdown.js';
import { drawImpactSequence } from './sequences/impact.js';
import { drawPortraitSequence } from './sequences/portrait.js';
import { drawPoseLabelSequence } from './sequences/poseLabel.js';
import { drawSwingSequence } from './sequences/swing.js';

export function renderWreckingBallFrame({
    canvas,
    video,
    assets,
    timeline,
    target,
    breathalyzerValue = 0,
}) {
    const context = canvas?.getContext('2d');
    if (!context) return;
    context.fillStyle = getPalette().ink;
    context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    if (!timeline) return;

    const selectedTarget = target || { x: 600, y: 240 };
    const direction = selectedTarget.x > 600 ? -1 : 1;
    const { sequence } = timeline;

    if (sequence === 'blow') {
        drawBlowSequence(context, video, assets, timeline, breathalyzerValue);
    } else if (sequence === 'swing') {
        drawSwingSequence(
            context,
            video,
            assets,
            timeline,
            selectedTarget,
            direction,
            breathalyzerValue,
        );
    } else if (sequence === 'impact') {
        drawImpactSequence(
            context,
            video,
            assets,
            timeline,
            selectedTarget,
            direction,
            breathalyzerValue,
        );
    } else if (sequence === 'postBreak') {
        drawImpactSequence(
            context,
            video,
            assets,
            { ...timeline, progress: 1 },
            selectedTarget,
            direction,
            breathalyzerValue,
        );
    } else if (sequence === 'portrait') {
        drawPortraitSequence(context, video, timeline, breathalyzerValue);
    } else if (sequence === 'poseLabel') {
        drawPoseLabelSequence(
            context,
            video,
            assets,
            timeline,
            breathalyzerValue,
        );
    } else if (sequence === 'countdown') {
        drawCountdownSequence(
            context,
            video,
            assets,
            timeline,
            breathalyzerValue,
        );
    } else {
        drawCameraFrame(
            context,
            video,
            breathalyzerValue,
            timeline.totalElapsed ?? timeline.elapsed,
            0,
        );
    }
}
