import { useCallback, useEffect, useRef, useState } from 'react';

export function useCamera() {
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const [started, setStarted] = useState(false);
    const [error, setError] = useState('');

    const startCamera = useCallback(async () => {
        setError('');
        try {
            if (!streamRef.current?.active) {
                const stream = await navigator.mediaDevices.getUserMedia({
                    audio: false,
                    video: {
                        facingMode: 'user',
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                    },
                });
                streamRef.current = stream;
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }
            setStarted(true);
            return true;
        } catch {
            setError(
                'Camera access is needed to start. Please allow camera access and tap again.',
            );
            return false;
        }
    }, []);

    useEffect(
        () => () =>
            streamRef.current?.getTracks().forEach((track) => track.stop()),
        [],
    );

    return { videoRef, started, error, startCamera };
}
