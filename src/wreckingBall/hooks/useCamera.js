import { useCallback, useEffect, useRef, useState } from 'react';

export function useCamera() {
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const startPromiseRef = useRef(null);
    const [started, setStarted] = useState(false);
    const [error, setError] = useState('');

    const startCamera = useCallback(() => {
        setError('');
        if (startPromiseRef.current) return startPromiseRef.current;

        const startPromise = Promise.resolve().then(async () => {
            try {
                if (!streamRef.current?.active) {
                    streamRef.current =
                        await navigator.mediaDevices.getUserMedia({
                            audio: false,
                            video: {
                                facingMode: 'user',
                                width: { ideal: 1280 },
                                height: { ideal: 720 },
                            },
                        });
                }
                videoRef.current.srcObject = streamRef.current;
                await videoRef.current.play();
                setStarted(true);
                return true;
            } catch {
                setError(
                    'Allow camera access to enable the peace sign gesture, then reload the page.',
                );
                return false;
            } finally {
                if (startPromiseRef.current === startPromise) {
                    startPromiseRef.current = null;
                }
            }
        });

        startPromiseRef.current = startPromise;
        return startPromise;
    }, []);

    useEffect(
        () => () =>
            streamRef.current?.getTracks().forEach((track) => track.stop()),
        [],
    );

    return { videoRef, started, error, startCamera };
}
