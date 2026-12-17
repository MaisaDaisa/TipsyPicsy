import { useCallback, useEffect, useState } from 'react';
import { QrResultScreen } from './QrResultScreen.jsx';
import { useGalleryQr } from './hooks/useGalleryQr.js';
import { LandingScreen } from './LandingScreen.jsx';
import { BreathalyzerScreen } from './BreathalyzerScreen.jsx';
import { PhotoUploadStatus } from './PhotoUploadStatus.jsx';
import { usePeaceSignDetection } from './hooks/usePeaceSignDetection.js';
import { RotateCcw, Save } from 'lucide-react';

const resultActionClass =
    'group grid size-14 place-items-center rounded-full border-2 border-brand-yellow bg-ink/90 text-brand-yellow shadow-lg transition hover:scale-105 hover:bg-brand-yellow hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-yellow disabled:cursor-wait disabled:opacity-70 sm:size-16';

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
    sessionStarted,
    sessionComplete,
    onStart,
    onRestart,
}) {
    const galleryQr = useGalleryQr();
    const [breathalyzerScreenVisible, setBreathalyzerScreenVisible] =
        useState(false);
    const clearGalleryQr = galleryQr.clear;

    const startSequence = () => {
        galleryQr.clear();
        // TODO: Remove this temporary browser prompt when the breathalyzer sensor is connected.
        const input = window.prompt(
            'Temporary breathalyzer input: enter a value from 0 to 100.',
            String(breathalyzerValueRef.current),
        );
        if (input !== null) {
            const value = Number(input.trim());
            if (
                input.trim() === '' ||
                !Number.isFinite(value) ||
                value < 0 ||
                value > 100
            ) {
                window.alert('Enter a breathalyzer value from 0 to 100.');
                return;
            }
            breathalyzerValueRef.current = value;
        }
        onStart();
    };

    const returnToLanding = useCallback(() => {
        clearGalleryQr();
        setBreathalyzerScreenVisible(false);
        onRestart();
    }, [clearGalleryQr, onRestart]);

    const { error: gestureError } = usePeaceSignDetection({
        enabled:
            assetsReady &&
            !breathalyzerScreenVisible &&
            !sessionStarted &&
            !galleryQr.result,
        videoRef,
        startCamera,
        onPeaceSign: () => setBreathalyzerScreenVisible(true),
    });

    useEffect(() => {
        if (!breathalyzerScreenVisible && !sessionStarted) {
            return undefined;
        }

        let inactivityTimeout;
        const resetInactivityTimeout = () => {
            window.clearTimeout(inactivityTimeout);
            inactivityTimeout = window.setTimeout(returnToLanding, 30_000);
        };

        resetInactivityTimeout();
        window.addEventListener('pointerdown', resetInactivityTimeout);
        window.addEventListener('keydown', resetInactivityTimeout);

        return () => {
            window.clearTimeout(inactivityTimeout);
            window.removeEventListener('pointerdown', resetInactivityTimeout);
            window.removeEventListener('keydown', resetInactivityTimeout);
        };
    }, [
        galleryQr.isGenerating,
        galleryQr.result,
        breathalyzerScreenVisible,
        returnToLanding,
        sessionComplete,
        sessionStarted,
    ]);

    const savePhotoPair = () => galleryQr.createQr(pairUrl);

    const restartSession = () => {
        returnToLanding();
    };

    const finishQr = () => {
        returnToLanding();
    };

    return (
        <main className="grid w-full justify-items-center gap-2.5">
            <video
                ref={videoRef}
                className="pointer-events-none fixed h-px w-px opacity-0"
                playsInline
                muted
            />
            {galleryQr.result ? (
                <QrResultScreen
                    qrCode={galleryQr.result.qrCode}
                    onDone={finishQr}
                />
            ) : (
                <>
                    {!sessionStarted ? (
                        breathalyzerScreenVisible ? (
                            <BreathalyzerScreen
                                assetsReady={assetsReady}
                                assetsRef={assetsRef}
                                cameraError={cameraError}
                                onStart={startSequence}
                            />
                        ) : (
                            <LandingScreen
                                cameraError={cameraError}
                                gestureError={gestureError}
                            />
                        )
                    ) : sessionComplete ? (
                        galleryQr.isGenerating ? (
                            <PhotoUploadStatus photos={photoPreview} />
                        ) : (
                            <section
                                className="relative aspect-[3/2] w-[min(calc(100vw-24px),calc(150dvh-24px))] max-w-[1200px] overflow-hidden border border-brand-yellow bg-ink max-[800px]:w-[min(calc(100vw-16px),calc(150dvh-16px))]"
                                aria-label="Photo result and actions"
                            >
                                <canvas
                                    ref={canvasRef}
                                    className="absolute inset-0 block h-full w-full"
                                    width="1200"
                                    height="800"
                                />
                                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/80 to-transparent" />
                                <div className="absolute inset-x-5 bottom-5 flex items-center justify-between sm:inset-x-8 sm:bottom-8">
                                    <button
                                        className={resultActionClass}
                                        onClick={restartSession}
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
                                        className={resultActionClass}
                                        onClick={savePhotoPair}
                                        disabled={galleryQr.isGenerating}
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
                            </section>
                        )
                    ) : (
                        <button
                            className="block w-[min(calc(100vw-24px),calc(150dvh-24px))] max-w-[1200px] overflow-hidden border-0 bg-ink p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-yellow disabled:cursor-wait max-[800px]:w-[min(calc(100vw-16px),calc(150dvh-16px))]"
                            onClick={startSequence}
                            disabled={!assetsReady}
                            aria-label="Start the Wrecking Ball camera sequence"
                        >
                            <canvas
                                ref={canvasRef}
                                className="block aspect-[3/2] h-auto w-full bg-ink"
                                width="1200"
                                height="800"
                            />
                        </button>
                    )}
                    {galleryQr.error && (
                        <p
                            className="m-0 max-w-[560px] text-center text-sm text-brand-yellow"
                            role="alert"
                        >
                            {galleryQr.error}
                        </p>
                    )}
                </>
            )}
        </main>
    );
}
