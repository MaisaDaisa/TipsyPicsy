import { useEffect } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { motion } from 'motion/react';
import { SEQUENCE_CONFIG } from '../constants/index.js';
import { CAMERA_STAGE, useStageContext } from './StageContext.jsx';

const resultActionClass =
    'group grid size-14 place-items-center rounded-full border-2 border-brand-yellow bg-ink/90 text-brand-yellow shadow-lg transition-colors hover:bg-brand-yellow hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-yellow disabled:cursor-wait disabled:opacity-70 sm:size-16';

const stageLabels = {
    [CAMERA_STAGE.SESSION]: 'Wrecking Ball camera sequence',
    [CAMERA_STAGE.RESULT]: 'Photo result and actions',
};

function SessionPlayback() {
    return null;
}

function ResultActions({ onRestart, onSave, isSaving }) {
    const restartTiming = SEQUENCE_CONFIG.transitions.resultRestart;
    const saveTiming = SEQUENCE_CONFIG.transitions.resultSave;

    return (
        <>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/80 to-transparent" />
            <div className="pointer-events-none absolute inset-0 border border-brand-yellow" />
            <div className="absolute inset-x-5 bottom-5 flex items-center justify-between sm:inset-x-8 sm:bottom-8">
                <motion.button
                    className={resultActionClass}
                    onClick={onRestart}
                    aria-label="Restart session"
                    title="Restart session"
                    initial={{ opacity: 0, rotate: -170, scale: 0.45 }}
                    animate={{
                        opacity: [0, 1, 1],
                        rotate: [-170, 14, 0],
                        scale: [0.45, 1.08, 1],
                    }}
                    transition={{
                        duration: restartTiming.duration,
                        times: [0, 0.72, 1],
                        ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.96 }}
                >
                    <RotateCcw
                        aria-hidden="true"
                        className="size-6 sm:size-7"
                        strokeWidth={2.5}
                    />
                </motion.button>
                <motion.button
                    className={resultActionClass}
                    onClick={onSave}
                    disabled={isSaving}
                    aria-label="Save photos"
                    title="Save photos"
                    initial={{ opacity: 0, scale: 0.25 }}
                    animate={{ opacity: [0, 1, 1], scale: [0.25, 1.16, 1] }}
                    transition={{
                        duration: saveTiming.duration,
                        times: [0, 0.68, 1],
                        ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.96 }}
                >
                    <Save
                        aria-hidden="true"
                        className="size-6 sm:size-7"
                        strokeWidth={2.5}
                    />
                </motion.button>
            </div>
        </>
    );
}

const stageOverlays = {
    [CAMERA_STAGE.SESSION]: SessionPlayback,
    [CAMERA_STAGE.RESULT]: ResultActions,
};

export function CanvasSessionStage({
    stageIndex,
    canvasRef,
    pairUrl,
    sessionComplete,
    isSaving,
    sequenceTransitionFrame,
    onSequenceTransitionComplete,
    onRestart,
    onSave,
}) {
    const { choose } = useStageContext();
    const StageOverlay = stageOverlays[stageIndex];

    useEffect(() => {
        if (stageIndex === CAMERA_STAGE.SESSION && sessionComplete) {
            choose(CAMERA_STAGE.RESULT);
        }
    }, [choose, sessionComplete, stageIndex]);

    return (
        <section
            className="relative aspect-[3/2] w-[min(calc(100vw-24px),calc(150dvh-24px))] max-w-[1200px] overflow-hidden bg-ink max-[800px]:w-[min(calc(100vw-16px),calc(150dvh-16px))]"
            aria-label={stageLabels[stageIndex]}
        >
            <canvas
                ref={canvasRef}
                className={
                    stageIndex === CAMERA_STAGE.RESULT
                        ? 'hidden'
                        : 'absolute inset-0 block h-full w-full'
                }
                width="1200"
                height="800"
            />
            {stageIndex === CAMERA_STAGE.RESULT && pairUrl && (
                <motion.img
                    className="absolute top-0 left-[31.25%] h-full w-[37.5%] object-fill"
                    src={pairUrl}
                    alt="Captured photo pair"
                    initial={{ opacity: 0, filter: 'blur(7px)', scale: 0.96 }}
                    animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
                    transition={{
                        duration:
                            SEQUENCE_CONFIG.transitions.resultPreview.duration,
                        delay: SEQUENCE_CONFIG.transitions.resultPreview.delay,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                />
            )}
            {stageIndex === CAMERA_STAGE.SESSION && sequenceTransitionFrame && (
                <motion.img
                    key={sequenceTransitionFrame.id}
                    className="pointer-events-none absolute inset-0 z-10 h-full w-full object-fill"
                    src={sequenceTransitionFrame.src}
                    alt=""
                    aria-hidden="true"
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 0 }}
                    transition={{
                        duration: SEQUENCE_CONFIG.transitions.sequence.duration,
                        ease: SEQUENCE_CONFIG.transitions.sequence.ease,
                    }}
                    onAnimationComplete={() =>
                        onSequenceTransitionComplete?.(
                            sequenceTransitionFrame.id,
                        )
                    }
                />
            )}
            <StageOverlay
                onRestart={onRestart}
                onSave={onSave}
                isSaving={isSaving}
            />
        </section>
    );
}
