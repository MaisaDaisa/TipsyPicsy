import { CANVAS_HEIGHT, CANVAS_WIDTH } from '../constants/index.js';
import { getPalette } from '../constants/palette.js';

export const clamp = (number, low = 0, high = 1) =>
    Math.max(low, Math.min(high, number));
export const smooth = (number) => (1 - Math.cos(Math.PI * clamp(number))) / 2;
export const mix = (from, to, amount) => from + (to - from) * amount;

export function drawAsset(
    context,
    assets,
    name,
    x,
    y,
    width,
    height = 0,
    rotation = 0,
    opacity = 1,
) {
    const image = assets[name];
    if (!image) return;
    const drawHeight = height || (width * image.height) / image.width;
    context.save();
    context.globalAlpha = opacity;
    context.translate(x, y);
    context.rotate((rotation * Math.PI) / 180);
    context.drawImage(image, -width / 2, -drawHeight / 2, width, drawHeight);
    context.restore();
}

function drawMirroredCameraExposure(
    context,
    video,
    offsetX = 0,
    offsetY = 0,
    opacity = 1,
    blendMode = 'source-over',
) {
    const scale = Math.max(
        CANVAS_WIDTH / video.videoWidth,
        CANVAS_HEIGHT / video.videoHeight,
    );
    const width = video.videoWidth * scale;
    const height = video.videoHeight * scale;
    context.save();
    context.globalAlpha = opacity;
    context.globalCompositeOperation = blendMode;
    context.translate(CANVAS_WIDTH + offsetX, offsetY);
    context.scale(-1, 1);
    context.drawImage(
        video,
        (CANVAS_WIDTH - width) / 2,
        (CANVAS_HEIGHT - height) / 2,
        width,
        height,
    );
    context.restore();
}

export function drawCameraFrame(
    context,
    video,
    breathalyzerValue = 0,
    effectTime = 0,
    effectFade = 1,
    cameraFade = 1,
) {
    if (!video || video.readyState < 2 || !video.videoWidth) {
        context.fillStyle = getPalette().panel;
        context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        return;
    }

    drawMirroredCameraExposure(context, video, 0, 0, cameraFade);

    const intensity =
        clamp(
            Number.isFinite(breathalyzerValue) ? breathalyzerValue / 100 : 0,
        ) * clamp(effectFade);
    if (intensity === 0) return;

    const swayPhase = effectTime * Math.PI * 2 * 0.8;
    const horizontalSway = Math.sin(swayPhase) * 10 * intensity;
    const verticalSway = Math.cos(swayPhase) * 3 * intensity;
    const exposures = [
        { distance: 26, verticalShift: 4, opacity: 0.34 },
        { distance: 62, verticalShift: 11, opacity: 0.17 },
    ];
    for (const { distance, verticalShift, opacity } of exposures) {
        for (const direction of [-1, 1]) {
            const swayScale = distance > 40 ? 1.25 : 0.8;
            drawMirroredCameraExposure(
                context,
                video,
                direction * (distance * intensity + horizontalSway * swayScale),
                direction * (verticalShift * intensity + verticalSway),
                opacity * intensity,
                'screen',
            );
        }
    }
}

export function drawCrackOverlay(
    context,
    cracksImage,
    impactPoint,
    opacity = 0.85,
) {
    if (!cracksImage || !impactPoint) return;
    context.save();
    context.globalAlpha = opacity;
    // The SVG crack branches from (600, 117), so align that origin with the impact point.
    context.translate(impactPoint.x - CANVAS_WIDTH / 2, impactPoint.y - 170);
    context.drawImage(cracksImage, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    context.restore();
}

export function drawBall(context, assets, x, y, width, rotation) {
    const image = assets.ball;
    if (!image) return;
    context.save();
    context.translate(x, y);
    context.rotate((rotation * Math.PI) / 180);
    const colors = getPalette();
    for (let link = 7; link <= 15; link += 1) {
        const unit = width / 800;
        for (const [color, thickness] of [
            [colors.chainShadow, 43],
            [colors.chainMetal, 31],
        ]) {
            context.strokeStyle = color;
            context.lineWidth = thickness * unit;
            context.beginPath();
            context.ellipse(
                0,
                (-1020 + 35 - (link - 6) * 92) * unit,
                (link % 2 === 0 ? 55 : 24) * unit,
                74 * unit,
                0,
                0,
                Math.PI * 2,
            );
            context.stroke();
        }
    }
    context.drawImage(image, -width / 2, -1.275 * width, width, width * 1.775);
    context.restore();
}

export function drawRoast(
    context,
    assets,
    lineIndex,
    elapsed,
    duration,
    centerX,
    centerY,
    width,
    revealProgress,
) {
    if (elapsed < 0) return;
    const source = assets[`roast${lineIndex + 1}`];
    if (!source) return;
    const height = (width * source.height) / source.width;
    const characterEdges = revealProgress[lineIndex];
    const characterCount = characterEdges.length - 1;
    const visibleCharacters = Math.min(
        characterCount,
        Math.floor((elapsed / duration) * characterCount) + 1,
    );
    const cutWidth =
        visibleCharacters === characterCount
            ? width
            : characterEdges[visibleCharacters] * width;
    context.save();
    context.translate(centerX, centerY);
    context.rotate((-2 * Math.PI) / 180);
    context.translate(-width / 2, -height / 2);
    context.fillStyle = getPalette().brandYellow;
    context.fillRect(0, 0, Math.min(width, cutWidth + 17), height);
    context.drawImage(
        source,
        0,
        0,
        (cutWidth * source.width) / width,
        source.height,
        0,
        0,
        cutWidth,
        height,
    );
    if (visibleCharacters < characterCount) {
        context.fillStyle = getPalette().ink;
        context.fillRect(cutWidth + 3, 12, 5, height - 24);
    }
    context.restore();
}
