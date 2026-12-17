import { useEffect, useRef, useState } from 'react';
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
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let active = true;
        Promise.all(
            Object.entries(MOTION_ASSETS).map(async ([name, source]) => {
                assetsRef.current[name] = await loadImage(source);
            }),
        )
            .then(() => {
                if (active) setReady(true);
            })
            .catch(() => {});

        return () => {
            active = false;
        };
    }, []);

    return { assetsRef, ready };
}
