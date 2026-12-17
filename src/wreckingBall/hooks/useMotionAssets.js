import { useCallback, useEffect, useRef, useState } from 'react';
import { MOTION_ASSETS } from '../../constants/index.js';

function loadImage(source) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = source;
    });
}

export function useMotionAssets() {
    const assetsRef = useRef({});
    const readyPromiseRef = useRef(null);
    const resolveReadyRef = useRef(null);
    const [ready, setReady] = useState(false);

    if (!readyPromiseRef.current) {
        readyPromiseRef.current = new Promise((resolve) => {
            resolveReadyRef.current = resolve;
        });
    }

    useEffect(() => {
        let active = true;
        Promise.all(
            Object.entries(MOTION_ASSETS).map(async ([name, source]) => {
                try {
                    assetsRef.current[name] = await loadImage(source);
                } catch {
                    return null;
                }
            }),
        ).then(() => {
            if (!active) return;
            setReady(true);
            resolveReadyRef.current?.(true);
        });

        return () => {
            active = false;
        };
    }, []);

    const waitUntilReady = useCallback(() => readyPromiseRef.current, []);

    return { assetsRef, ready, waitUntilReady };
}
