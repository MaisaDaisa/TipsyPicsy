import { PHOTO_PAIR_LAYOUT, SEQUENCE_CONFIG } from '../../constants/index.js';
import { drawAsset } from '../drawing.js';

export function drawPhotoPairSequence(context, assets, timeline, photoPair) {
    if (photoPair) {
        context.drawImage(
            photoPair,
            PHOTO_PAIR_LAYOUT.preview.x,
            PHOTO_PAIR_LAYOUT.preview.y,
            PHOTO_PAIR_LAYOUT.preview.width,
            PHOTO_PAIR_LAYOUT.preview.height,
        );
        return;
    }
    const label =
        timeline.progress < SEQUENCE_CONFIG.photoPair.prepProgress
            ? 'prep'
            : 'print';
    drawAsset(context, assets, label, 600, 400, 1200, 800);
}
