import { useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { QrResultScreen } from './QrResultScreen.jsx';
import { useGalleryQr } from './hooks/useGalleryQr.js';
import { LandingScreen } from './LandingScreen.jsx';
import { BreathalyzerScreen } from './BreathalyzerScreen.jsx';
import { PhotoUploadStatus } from './PhotoUploadStatus.jsx';
import { CanvasSessionStage } from './CanvasSessionStage.jsx';
import { CAMERA_STAGE, useStageContext } from './StageContext.jsx';
import { usePeaceSignDetection } from './hooks/usePeaceSignDetection.js';
import { SEQUENCE_CONFIG } from '../constants/index.js';
import { useInactivityTimer } from './InactivityTimerContext.jsx';

export function CameraStage({
    canvasRef,
    videoRef,
    assetsRef,
    breathalyzerValueRef,
    startCamera,
    assetsReady,
    cameraError,
    pairUrl,
    photoPreview,
    sessionComplete,
    sequenceTransitionFrame,
    clearSequenceTransition,
    onStart,
    onRestart,
}) {
    const galleryQr = useGalleryQr();
    const { index: stageIndex, choose } = useStageContext();
    const { restartCounter } = useInactivityTimer();
    const clearGalleryQr = galleryQr.clear;
    const onPeaceSign = useCallback(
        () => choose(CAMERA_STAGE.BREATHALYZER),
        [choose],
    );
    const { error: gestureError } = usePeaceSignDetection({
        enabled: assetsReady && stageIndex === CAMERA_STAGE.LANDING,
        videoRef,
        startCamera,
        onPeaceSign,
    });

    const startSequence = async () => {
        galleryQr.clear();
        // TODO: Remove this temporary browser prompt when the breathalyzer sensor is connected.
        const input = window.prompt(
            'Temporary breathalyzer input: enter a value from 0 to 100.',
            String(breathalyzerValueRef.current),
        );
        if (input === null) return false;
        const value = Number(input.trim());
        if (
            input.trim() === '' ||
            !Number.isFinite(value) ||
            value < 0 ||
            value > 100
        ) {
            window.alert('Enter a breathalyzer value from 0 to 100.');
            return false;
        }
        breathalyzerValueRef.current = value;

        return onStart();
    };

    const resetSession = useCallback(() => {
        clearGalleryQr();
        onRestart();
    }, [clearGalleryQr, onRestart]);

    const returnToLanding = useCallback(() => {
        resetSession();
        choose(CAMERA_STAGE.LANDING);
    }, [choose, resetSession]);

    useEffect(() => {
        if (stageIndex === CAMERA_STAGE.LANDING) {
            return undefined;
        }

        let inactivityTimeout;
        const resetInactivityTimeout = () => {
            window.clearTimeout(inactivityTimeout);
            inactivityTimeout = window.setTimeout(
                returnToLanding,
                SEQUENCE_CONFIG.inactivity.durationMs,
            );
        };

        resetInactivityTimeout();
        window.addEventListener('pointerdown', resetInactivityTimeout);
        window.addEventListener('keydown', resetInactivityTimeout);

        return () => {
            window.clearTimeout(inactivityTimeout);
            window.removeEventListener('pointerdown', resetInactivityTimeout);
            window.removeEventListener('keydown', resetInactivityTimeout);
        };
    }, [restartCounter, returnToLanding, stageIndex]);

    const savePhotoPair = () => {
        choose(CAMERA_STAGE.PHOTO_UPLOAD);
        void galleryQr.createQr(pairUrl);
    };

    const stageDefinitions = [
        {
            component: LandingScreen,
            props: { cameraError, gestureError },
        },
        {
            component: BreathalyzerScreen,
            props: {
                assetsReady,
                assetsRef,
                cameraError,
                onStart: startSequence,
            },
        },
        {
            component: CanvasSessionStage,
            props: {
                stageIndex: CAMERA_STAGE.SESSION,
                canvasRef,
                sessionComplete,
                sequenceTransitionFrame,
                onSequenceTransitionComplete: clearSequenceTransition,
            },
        },
        {
            component: CanvasSessionStage,
            props: {
                stageIndex: CAMERA_STAGE.RESULT,
                canvasRef,
                pairUrl,
                sessionComplete,
                isSaving: galleryQr.isGenerating,
                onRestart: returnToLanding,
                onSave: savePhotoPair,
            },
        },
        {
            component: PhotoUploadStatus,
            props: {
                photos: photoPreview,
                result: galleryQr.result,
                error: galleryQr.error,
            },
        },
        {
            component: QrResultScreen,
            props: {
                qrCode: galleryQr.result?.qrCode,
                onDone: resetSession,
            },
        },
    ];
    const { component: CurrentStage, props: currentStageProps } =
        stageDefinitions[stageIndex];
    const stageKey =
        stageIndex === CAMERA_STAGE.RESULT ? CAMERA_STAGE.SESSION : stageIndex;
    const stageTransition = SEQUENCE_CONFIG.transitions.stage;

    return (
        <main className="grid w-full justify-items-center gap-2.5">
            <video
                ref={videoRef}
                className="pointer-events-none fixed h-px w-px opacity-0"
                playsInline
                muted
            />
            <AnimatePresence mode="wait">
                <motion.div
                    key={stageKey}
                    className="flex w-full justify-center"
                    initial={{
                        opacity: 0,
                        y: stageTransition.enterOffset,
                        filter: 'blur(6px)',
                    }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{
                        opacity: 0,
                        y: stageTransition.exitOffset,
                        filter: 'blur(4px)',
                    }}
                    transition={{
                        duration: stageTransition.duration,
                        ease: stageTransition.ease,
                    }}
                >
                    <CurrentStage {...currentStageProps} />
                </motion.div>
            </AnimatePresence>
            {galleryQr.error && (
                <p
                    className="m-0 max-w-150 text-center text-sm text-brand-yellow"
                    role="alert"
                >
                    {galleryQr.error}
                </p>
            )}
        </main>
    );
}
