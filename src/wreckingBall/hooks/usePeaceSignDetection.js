import { useCallback, useEffect, useRef, useState } from 'react';
import { VISION_VERSION } from '../../constants/index.js';

const HAND_LANDMARKER_MODEL_URL =
    'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const GESTURE_HOLD_DURATION_MS = 500;
const DETECTION_INTERVAL_MS = 80;

function isFingerExtended(landmarks, tipIndex, jointIndex) {
    const wrist = landmarks[0];
    const tip = landmarks[tipIndex];
    const joint = landmarks[jointIndex];
    const tipDistance = Math.hypot(tip.x - wrist.x, tip.y - wrist.y);
    const jointDistance = Math.hypot(joint.x - wrist.x, joint.y - wrist.y);

    return tipDistance > jointDistance * 1.2;
}

function isPeaceSign(landmarks) {
    return (
        isFingerExtended(landmarks, 8, 6) &&
        isFingerExtended(landmarks, 12, 10) &&
        !isFingerExtended(landmarks, 16, 14) &&
        !isFingerExtended(landmarks, 20, 18)
    );
}

export function usePeaceSignDetection({
    enabled,
    videoRef,
    startCamera,
    onPeaceSign,
}) {
    const onPeaceSignRef = useRef(onPeaceSign);
    const handLandmarkerRef = useRef(null);
    const handLandmarkerPromiseRef = useRef(null);
    const mountedRef = useRef(false);
    const [error, setError] = useState('');

    const getHandLandmarker = useCallback(() => {
        if (handLandmarkerRef.current) {
            return Promise.resolve(handLandmarkerRef.current);
        }

        if (!handLandmarkerPromiseRef.current) {
            handLandmarkerPromiseRef.current = (async () => {
                const { FilesetResolver, HandLandmarker } =
                    await import('@mediapipe/tasks-vision');
                const vision = await FilesetResolver.forVisionTasks(
                    `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VERSION}/wasm`,
                );
                const createdLandmarker =
                    await HandLandmarker.createFromOptions(vision, {
                        baseOptions: {
                            modelAssetPath: HAND_LANDMARKER_MODEL_URL,
                        },
                        runningMode: 'VIDEO',
                        numHands: 1,
                        minHandDetectionConfidence: 0.6,
                        minTrackingConfidence: 0.5,
                    });

                if (!mountedRef.current) {
                    createdLandmarker.close();
                    throw new Error('Gesture detection was stopped.');
                }

                handLandmarkerRef.current = createdLandmarker;
                return createdLandmarker;
            })().catch((recognitionError) => {
                handLandmarkerPromiseRef.current = null;
                throw recognitionError;
            });
        }

        return handLandmarkerPromiseRef.current;
    }, []);

    useEffect(() => {
        onPeaceSignRef.current = onPeaceSign;
    }, [onPeaceSign]);

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
            handLandmarkerRef.current?.close();
            handLandmarkerRef.current = null;
            handLandmarkerPromiseRef.current = null;
        };
    }, []);

    useEffect(() => {
        if (!enabled) return undefined;

        let active = true;
        let animationFrame = 0;

        const beginDetection = async () => {
            try {
                if (!(await startCamera()) || !active) return;

                const handLandmarker = await getHandLandmarker();
                if (!active) return;

                let lastVideoTime = -1;
                let lastDetectionAt = 0;
                let peaceSignStartedAt = 0;
                let peaceSignTriggered = false;

                const detectFrame = () => {
                    if (!active) return;

                    const video = videoRef.current;
                    const now = performance.now();
                    if (
                        video?.readyState >= 2 &&
                        video.currentTime !== lastVideoTime &&
                        now - lastDetectionAt >= DETECTION_INTERVAL_MS
                    ) {
                        lastVideoTime = video.currentTime;
                        lastDetectionAt = now;
                        const result = handLandmarker.detectForVideo(
                            video,
                            now,
                        );
                        const detected = result.landmarks.some(isPeaceSign);

                        if (detected) {
                            if (peaceSignStartedAt === 0) {
                                peaceSignStartedAt = now;
                            }
                            if (
                                !peaceSignTriggered &&
                                now - peaceSignStartedAt >=
                                    GESTURE_HOLD_DURATION_MS
                            ) {
                                peaceSignTriggered = true;
                                onPeaceSignRef.current();
                            }
                        } else {
                            peaceSignStartedAt = 0;
                            peaceSignTriggered = false;
                        }
                    }

                    animationFrame = requestAnimationFrame(detectFrame);
                };

                detectFrame();
            } catch (recognitionError) {
                if (active) {
                    console.error(
                        'Could not initialize MediaPipe hand recognition.',
                        recognitionError,
                    );
                    setError(
                        'Gesture recognition could not start. Check camera access and reload.',
                    );
                }
            }
        };

        setError('');
        void beginDetection();

        return () => {
            active = false;
            cancelAnimationFrame(animationFrame);
        };
    }, [enabled, getHandLandmarker, startCamera, videoRef]);

    return { error };
}
