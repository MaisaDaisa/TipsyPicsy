import { drawAsset, drawBall } from '../drawing.js';
import {
    CANVAS_HEIGHT,
    CANVAS_WIDTH,
    SEQUENCE_CONFIG,
} from '../../constants/index.js';
import { getPalette } from '../../constants/palette.js';

export function drawIdleSequence(context, assets) {
    context.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    context.fillStyle = getPalette().ink;
    context.fillRect(320, 0, 560, 320);
    const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
    ).matches;
    const timing = SEQUENCE_CONFIG.idle;
    const now = performance.now();
    const angle = reduceMotion
        ? 0
        : 0.23 * Math.sin(now / timing.ballSwingPeriodMs);
    drawBall(
        context,
        assets,
        600 + 273 * Math.sin(angle),
        -82 + 273 * Math.cos(angle),
        228,
        -angle * 57.3,
    );
    const fall = reduceMotion
        ? 2
        : (now % timing.flakeCycleMs) / timing.flakeFallDurationMs;
    if (fall < 1)
        drawAsset(
            context,
            assets,
            'flake',
            645 + 35 * fall,
            270 + 136 * fall * fall,
            17,
            0,
            fall * 310,
            1 - fall * fall,
        );
}
