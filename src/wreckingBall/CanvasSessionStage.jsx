import { useEffect } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { CAMERA_STAGE, useStageContext } from './StageContext.jsx';

const resultActionClass =
    'group grid size-14 place-items-center rounded-full border-2 border-brand-yellow bg-ink/90 text-brand-yellow shadow-lg transition hover:scale-105 hover:bg-brand-yellow hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-yellow disabled:cursor-wait disabled:opacity-70 sm:size-16';

const stageLabels = {
    [CAMERA_STAGE.SESSION]: 'Wrecking Ball camera sequence',
    [CAMERA_STAGE.RESULT]: 'Photo result and actions',
};

function SessionPlayback() {
    return null;
}

function ResultActions({ onRestart, onSave, isSaving }) {
    return (
        <>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/80 to-transparent" />
            <div className="pointer-events-none absolute inset-0 border border-brand-yellow" />
            <div className="absolute inset-x-5 bottom-5 flex items-center justify-between sm:inset-x-8 sm:bottom-8">
                <button
                    className={`${resultActionClass} animate-result-restart-enter motion-reduce:animate-none`}
                    onClick={onRestart}
                    aria-label="Restart session"
                    title="Restart session"
                >
                    <RotateCcw
                        aria-hidden="true"
                        className="size-6 sm:size-7"
                        strokeWidth={2.5}
                    />
                </button>
                <button
                    className={`${resultActionClass} animate-result-save-enter motion-reduce:animate-none`}
                    onClick={onSave}
                    disabled={isSaving}
                    aria-label="Save photos"
                    title="Save photos"
                >
                    <Save
                        aria-hidden="true"
                        className="size-6 sm:size-7"
                        strokeWidth={2.5}
                    />
                </button>
            </div>
        </>
    );
}

const stageOverlays = {
    [CAMERA_STAGE.SESSION]: SessionPlayback,
    [CAMERA_STAGE.RESULT]: ResultActions,
};

export function CanvasSessionStage({
    canvasRef,
    pairUrl,
    sessionComplete,
    isSaving,
    onRestart,
    onSave,
}) {
    const { index: stageIndex, choose } = useStageContext();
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
                <img
                    className="animate-result-preview-enter absolute top-0 left-[31.25%] h-full w-[37.5%] object-fill motion-reduce:animate-none"
                    src={pairUrl}
                    alt="Captured photo pair"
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
