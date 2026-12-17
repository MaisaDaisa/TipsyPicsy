import { useCallback } from 'react';
import { usePeaceSignDetection } from './hooks/usePeaceSignDetection.js';
import { useStageContext } from './StageContext.jsx';

export function LandingScreen({
    cameraError,
    assetsReady,
    videoRef,
    startCamera,
}) {
    const { next } = useStageContext();
    const onPeaceSign = useCallback(() => next(), [next]);
    const { error: gestureError } = usePeaceSignDetection({
        enabled: assetsReady,
        videoRef,
        startCamera,
        onPeaceSign,
    });
    const error = cameraError || gestureError;

    return (
        <section
            className="animate-landing-enter relative mx-auto aspect-[3/2] w-[min(calc(100vw-24px),calc(150dvh-24px))] max-w-[1200px] overflow-hidden bg-ink text-brand-yellow motion-reduce:animate-none max-[800px]:w-[min(calc(100vw-16px),calc(150dvh-16px))]"
            aria-label="Peace sign gesture start"
        >
            <img
                className="absolute top-[4%] left-[3.5%] z-10 block w-[12%]"
                src="/art/redberry.svg"
                alt="Redberry"
            />
            <div className="animate-ball-enter absolute top-0 left-1/2 h-[56%] w-[28%] -translate-x-1/2 motion-reduce:animate-none">
                <img
                    className="animate-ball-swing h-full w-full object-contain motion-reduce:animate-none"
                    src="/art/ball.png"
                    alt=""
                    aria-hidden="true"
                />
            </div>
            <div className="animate-cue-enter absolute bottom-[21%] left-1/2 flex w-[80%] -translate-x-1/2 -rotate-3 items-center justify-center gap-[2%] bg-brand-yellow px-[2%] py-[1.2%] text-center font-display text-[clamp(18px,3.8vw,56px)] leading-none whitespace-nowrap text-ink motion-reduce:animate-none">
                <img
                    className="block h-[1.05em] w-[0.9em] shrink-0"
                    src="/art/peace-sign.svg"
                    alt=""
                    aria-hidden="true"
                />
                <span>SHOW A PEACE SIGN</span>
            </div>
            <p className="sr-only">
                Hold up a peace sign to start the breathalyzer test.
            </p>
            {error && (
                <p
                    className="absolute inset-x-4 bottom-[4%] m-0 text-center text-xs text-brand-yellow sm:text-sm"
                    role="alert"
                >
                    {error}
                </p>
            )}
        </section>
    );
}
