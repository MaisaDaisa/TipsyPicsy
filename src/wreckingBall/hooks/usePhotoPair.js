import { useCallback, useRef, useState } from 'react';
import { getPalette } from '../../constants/palette.js';
import {
    CANVAS_HEIGHT,
    CANVAS_WIDTH,
    PHOTO_CAPTURE_QUALITY,
    PHOTO_PAIR_LAYOUT,
    SEQUENCE_CONFIG,
} from '../../constants/index.js';

function capturePhoto(video) {
    if (!video || video.readyState < 2 || !video.videoWidth) return '';
    const canvas = document.createElement('canvas');
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    const context = canvas.getContext('2d');
    if (!context) return '';
    const scale = Math.max(
        canvas.width / video.videoWidth,
        canvas.height / video.videoHeight,
    );
    const width = video.videoWidth * scale;
    const height = video.videoHeight * scale;
    context.save();
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(
        video,
        (canvas.width - width) / 2,
        (canvas.height - height) / 2,
        width,
        height,
    );
    context.restore();
    return canvas.toDataURL('image/jpeg', PHOTO_CAPTURE_QUALITY);
}

function loadImage(source) {
    return new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = source;
    });
}

export function usePhotoPair(videoRef) {
    const pairRef = useRef(null);
    const photosRef = useRef({ breakdown: '', coverup: '' });
    const capturedRef = useRef({ breakdown: false, coverup: false });
    const [pairUrl, setPairUrl] = useState('');
    const [photoPreview, setPhotoPreview] = useState(null);

    const composePair = useCallback(async () => {
        const { breakdown, coverup } = photosRef.current;
        if (!breakdown || !coverup) return;
        setPhotoPreview({ breakdown, coverup });
        const overlay = await loadImage('/frames/overlay.svg');
        if (!overlay) return;

        const photos = await Promise.all([
            loadImage(breakdown),
            loadImage(coverup),
        ]);
        const canvas = document.createElement('canvas');
        canvas.width = PHOTO_PAIR_LAYOUT.width;
        canvas.height = PHOTO_PAIR_LAYOUT.height;
        const context = canvas.getContext('2d');
        if (!context) return;
        context.fillStyle = getPalette().ink;
        context.fillRect(0, 0, canvas.width, canvas.height);
        photos.forEach((image, index) => {
            if (!image) return;
            const [x, y, width, height] = PHOTO_PAIR_LAYOUT.slots[index];
            const scale = Math.max(width / image.width, height / image.height);
            const cropWidth = width / scale;
            const cropHeight = height / scale;
            context.drawImage(
                image,
                (image.width - cropWidth) / 2,
                (image.height - cropHeight) / 2,
                cropWidth,
                cropHeight,
                x,
                y,
                width,
                height,
            );
        });
        context.drawImage(
            overlay,
            0,
            0,
            PHOTO_PAIR_LAYOUT.width,
            PHOTO_PAIR_LAYOUT.height,
        );
        pairRef.current = canvas;
        setPairUrl(canvas.toDataURL('image/jpeg', PHOTO_CAPTURE_QUALITY));
    }, []);

    const captureAt = useCallback(
        (timeline) => {
            if (
                timeline.sequence === 'impact' &&
                timeline.progress >= SEQUENCE_CONFIG.impact.captureProgress &&
                !capturedRef.current.breakdown
            ) {
                capturedRef.current.breakdown = true;
                photosRef.current.breakdown = capturePhoto(videoRef.current);
            }
            if (
                timeline.sequence === 'photoPair' &&
                timeline.progress >=
                    SEQUENCE_CONFIG.photoPair.coverupCaptureProgress &&
                !capturedRef.current.coverup
            ) {
                capturedRef.current.coverup = true;
                photosRef.current.coverup = capturePhoto(videoRef.current);
                void composePair();
            }
        },
        [composePair, videoRef],
    );

    const reset = useCallback(() => {
        capturedRef.current = { breakdown: false, coverup: false };
        photosRef.current = { breakdown: '', coverup: '' };
        pairRef.current = null;
        setPairUrl('');
        setPhotoPreview(null);
    }, []);

    return { pairRef, pairUrl, photoPreview, captureAt, reset };
}
