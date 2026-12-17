import { useCallback, useState } from 'react';
import QRCode from 'qrcode';
import { getPalette } from '../palette.js';

function createSessionValue() {
  return globalThis.crypto?.randomUUID?.()
    ?? `wb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function useGalleryQr() {
  const [result, setResult] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  const createQr = useCallback(async (photoPair) => {
    setError('');
    setIsGenerating(true);
    try {
      // TODO: Upload photoPair to the gallery backend and use its returned public URL.
      const sessionValue = createSessionValue();
      const galleryUrl = new URL('https://example.com/');
      galleryUrl.searchParams.set('session', sessionValue);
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
      setError('The session QR code could not be generated. Please try again.');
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
