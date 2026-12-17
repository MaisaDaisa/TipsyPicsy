import { useCallback, useState } from 'react';
import QRCode from 'qrcode';
import { getPalette } from '../../constants/palette.js';
import { SEQUENCE_CONFIG } from '../../constants/index.js';

function createSessionValue() {
    return (
        globalThis.crypto?.randomUUID?.() ??
        `wb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    );
}

export function useGalleryQr() {
    const [result, setResult] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState('');

    const createQr = useCallback(async (photoPair) => {
        setError('');
        setIsGenerating(true);
        try {
            if (!photoPair) throw new Error('Photo pair is not ready');

            // TODO: POST photoPair to the gallery API and wait for its 200/OK receipt.
            // The API should return a gallery URL or session value for the frontend QR.
            const uploadResponse = await new Promise((resolve) => {
                window.setTimeout(
                    () =>
                        resolve({
                            ok: true,
                            status: 'received',
                            sessionValue: createSessionValue(),
                        }),
                    SEQUENCE_CONFIG.galleryUpload
                        .simulatedAcknowledgementDelayMs,
                );
            });
            if (!uploadResponse.ok || uploadResponse.status !== 'received') {
                throw new Error('The gallery did not acknowledge the photos');
            }

            // QR generation stays in the browser after the upload acknowledgment.
            const galleryUrl = new URL('https://example.com/');
            galleryUrl.searchParams.set('session', uploadResponse.sessionValue);
            const redirectUrl = new URL('https://httpbin.org/redirect-to');
            redirectUrl.searchParams.set('url', galleryUrl.toString());
            const colors = getPalette();
            const qrCode = await QRCode.toDataURL(redirectUrl.toString(), {
                errorCorrectionLevel: 'M',
                width: 320,
                margin: 4,
                color: { dark: colors.ink, light: colors.paper },
            });
            setResult({ qrCode });
        } catch {
            setError(
                'The session QR code could not be generated. Please try again.',
            );
        } finally {
            setIsGenerating(false);
        }
    }, []);

    const clear = useCallback(() => {
        setResult(null);
        setError('');
        setIsGenerating(false);
    }, []);

    return { result, isGenerating, error, createQr, clear };
}
