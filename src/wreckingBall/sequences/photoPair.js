import { PHOTO_PAIR_LAYOUT } from '../../constants/index.js';

export function drawPhotoPairSequence(context, photoPair) {
    if (!photoPair) {
        return;
    }

    context.drawImage(
        photoPair,
        PHOTO_PAIR_LAYOUT.preview.x,
        PHOTO_PAIR_LAYOUT.preview.y,
        PHOTO_PAIR_LAYOUT.preview.width,
        PHOTO_PAIR_LAYOUT.preview.height,
    );
}
