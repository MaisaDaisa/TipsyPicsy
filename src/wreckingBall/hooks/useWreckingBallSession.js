import { useCallback, useEffect, useRef, useState } from 'react';
import { TOTAL_SEQUENCE_DURATION } from '../../constants/index.js';
import { useCamera } from './useCamera.js';
import { useCanvasSequence } from './useCanvasSequence.js';
import { useFaceTracking } from './useFaceTracking.js';
import { useMotionAssets } from './useMotionAssets.js';
import { usePhotoPair } from './usePhotoPair.js';

export function useWreckingBallSession() {
    const canvasRef = useRef(null);
    const clockRef = useRef({ active: false, startedAt: 0, time: -1 });
    // TODO: Update this ref with readings from the breathalyzer sensor.
    const breathalyzerValueRef = useRef(0);
    const impactTargetRef = useRef(null);
    const [sessionStarted, setSessionStarted] = useState(false);
    const [sessionComplete, setSessionComplete] = useState(false);
    const camera = useCamera();
    const assets = useMotionAssets();
    const photos = usePhotoPair(camera.videoRef);
    const { startCamera, videoRef } = camera;
    const { captureAt, pairUrl, photoPreview, reset } = photos;
    const targetRef = useFaceTracking(videoRef, camera.started, clockRef);

    useEffect(() => {
        if (!sessionStarted || !pairUrl) return;

        clockRef.current.active = false;
        clockRef.current.time = TOTAL_SEQUENCE_DURATION;
        setSessionComplete(true);
        setSessionStarted(false);
    }, [pairUrl, sessionStarted]);

    const { sequenceTransitionFrame, clearSequenceTransition } =
        useCanvasSequence({
            active: sessionStarted,
            ready: assets.ready,
            canvasRef,
            videoRef,
            assetsRef: assets.assetsRef,
            targetRef,
            impactTargetRef,
            clockRef,
            breathalyzerValueRef,
            onTime: captureAt,
        });

    const startSequence = useCallback(async () => {
        if (clockRef.current.active || !assets.ready) return false;
        if (!(await startCamera())) return false;
        clearSequenceTransition();
        reset();
        targetRef.current = null;
        impactTargetRef.current = null;
        setSessionComplete(false);
        setSessionStarted(true);
        clockRef.current = {
            active: true,
            startedAt: performance.now(),
            time: 0,
        };
        return true;
    }, [assets.ready, clearSequenceTransition, reset, startCamera, targetRef]);

    const restartSession = useCallback(() => {
        clearSequenceTransition();
        reset();
        targetRef.current = null;
        impactTargetRef.current = null;
        clockRef.current = { active: false, startedAt: 0, time: -1 };
        setSessionComplete(false);
        setSessionStarted(false);
    }, [clearSequenceTransition, reset, targetRef]);

    return {
        canvasRef,
        videoRef,
        startCamera,
        assetsRef: assets.assetsRef,
        breathalyzerValueRef,
        cameraError: camera.error,
        assetsReady: assets.ready,
        pairUrl,
        photoPreview,
        sessionStarted,
        sessionComplete,
        sequenceTransitionFrame,
        clearSequenceTransition,
        startSequence,
        restartSession,
    };
}
