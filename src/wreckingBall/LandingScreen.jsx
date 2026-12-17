import { motion } from 'motion/react';
import { SEQUENCE_CONFIG } from '../constants/index.js';

export function LandingScreen({ cameraError, gestureError, onStart }) {
    const error = cameraError || gestureError;
    const ballTiming = SEQUENCE_CONFIG.transitions.landingBall;
    const cueTiming = SEQUENCE_CONFIG.transitions.landingCue;

    return (
        <section
            className="relative mx-auto aspect-3/2 w-[min(calc(100vw-24px),calc(150dvh-24px))] max-w-[1200px] overflow-hidden bg-ink text-brand-yellow max-[800px]:w-[min(calc(100vw-16px),calc(150dvh-16px))]"
            role="button"
            tabIndex={0}
            aria-label="Start the breathalyzer test with a peace sign or by clicking"
            onClick={onStart}
            onKeyDown={(event) => {
                if (
                    !event.repeat &&
                    (event.key === 'Enter' || event.key === ' ')
                ) {
                    event.preventDefault();
                    onStart();
                }
            }}
        >
            <img
                className="absolute top-[4%] left-[3.5%] z-10 block w-[12%]"
                src="/art/redberry.svg"
                alt="Redberry"
            />
            <motion.div
                className="absolute top-0 left-1/2 h-[56%] w-[28%] -translate-x-1/2"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                    duration: ballTiming.enterDuration,
                    ease: [0.2, 0.8, 0.2, 1],
                }}
            >
                <motion.img
                    className="h-full w-full origin-[50%_5%] object-contain"
                    src="/art/ball.png"
                    alt=""
                    aria-hidden="true"
                    initial={{ rotate: 0 }}
                    animate={{ rotate: [-7, 7, -7] }}
                    transition={{
                        duration: ballTiming.swingDuration,
                        ease: 'easeInOut',
                        delay: ballTiming.swingDelay,
                        repeat: Infinity,
                    }}
                />
            </motion.div>
            <motion.div
                className="absolute bottom-[21%] left-1/2 flex w-[80%] -translate-x-1/2 -rotate-3 items-center justify-center gap-[2%] bg-brand-yellow px-[2%] py-[1.2%] text-center font-display text-[clamp(18px,3.8vw,56px)] leading-none whitespace-nowrap text-ink"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                    duration: cueTiming.duration,
                    delay: cueTiming.delay,
                    ease: [0.2, 0.8, 0.2, 1],
                }}
            >
                <img
                    className="block h-[1.05em] w-[0.9em] shrink-0"
                    src="/art/peace-sign.svg"
                    alt=""
                    aria-hidden="true"
                />
                <span>SHOW A PEACE SIGN</span>
            </motion.div>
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
