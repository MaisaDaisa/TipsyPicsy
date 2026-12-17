import { useEffect, useRef, useState } from 'react';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from '../constants/index.js';
import { drawIdleSequence } from './sequences/idle.js';
import { useStageContext } from './StageContext.jsx';

export function BreathalyzerScreen({
    assetsReady,
    assetsRef,
    cameraError,
    onStart,
}) {
    const animationCanvasRef = useRef(null);
    const { next } = useStageContext();
    const [isStarting, setIsStarting] = useState(false);

    const startTest = async () => {
        if (isStarting) return;

        setIsStarting(true);
        try {
            if (await onStart()) {
                next();
            }
        } finally {
            setIsStarting(false);
        }
    };

    useEffect(() => {
        if (!assetsReady) return undefined;
        let frameId = 0;
        const context = animationCanvasRef.current?.getContext('2d');
        if (!context) return undefined;

        const animate = () => {
            drawIdleSequence(context, assetsRef.current);
            frameId = requestAnimationFrame(animate);
        };

        frameId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frameId);
    }, [assetsReady, assetsRef]);

    return (
        <div className="w-full">
            <button
                className="relative block aspect-3/2 w-[min(calc(100vw-24px),calc(150dvh-24px))] max-w-300 overflow-hidden border-0 bg-ink p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-yellow disabled:cursor-wait max-[800px]:w-[min(calc(100vw-16px),calc(150dvh-16px))]"
                onClick={startTest}
                disabled={isStarting}
                aria-busy={isStarting}
                aria-label={
                    isStarting
                        ? 'Preparing the camera sequence'
                        : 'Start the breathalyzer test'
                }
            >
                <img
                    className="absolute inset-0 block h-full w-full object-cover object-top"
                    src="/photos/idle.jpg"
                    alt="Wrecking Ball photo experience"
                />
                <canvas
                    ref={animationCanvasRef}
                    className="pointer-events-none absolute inset-0 block h-full w-full"
                    width={CANVAS_WIDTH}
                    height={CANVAS_HEIGHT}
                    aria-hidden="true"
                />
                <span
                    className="pointer-events-none absolute bottom-0 left-1/2 z-10 h-[9%] w-[6%] -translate-x-1/2 bg-ink"
                    aria-hidden="true"
                />
                <img
                    className="pointer-events-none absolute bottom-[1.5%] left-1/2 z-20 w-[4.4%] -translate-x-1/2"
                    src="/labels/arrow.svg"
                    alt=""
                    aria-hidden="true"
                />
            </button>
            {cameraError && (
                <p className="m-0 mt-2.5 max-w-150 text-center text-sm text-brand-yellow">
                    {cameraError}
                </p>
            )}
        </div>
    );
}
