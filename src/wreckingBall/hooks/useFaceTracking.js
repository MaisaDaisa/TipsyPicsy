import { useEffect, useRef } from 'react';
import {
    CANVAS_HEIGHT,
    CANVAS_WIDTH,
    FACE_ANCHOR_VERTICAL_RATIO,
    FACE_DETECTION_CONFIDENCE,
    FACE_MODEL_URL,
    resolveSequenceTimeline,
    VISION_VERSION,
} from '../../constants/index.js';

export function useFaceTracking(videoRef, enabled, clockRef) {
    const detectorRef = useRef(null);
    const targetRef = useRef(null);

    useEffect(() => {
        if (!enabled) return undefined;
        let cancelled = false;
        let frameId = 0;
        let lastVideoTime = -1;

        async function detectFaces() {
            try {
                const { FilesetResolver, FaceDetector } =
                    await import('@mediapipe/tasks-vision');
                const vision = await FilesetResolver.forVisionTasks(
                    `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VERSION}/wasm`,
                );
                const options = {
                    baseOptions: {
                        modelAssetPath: FACE_MODEL_URL,
                        delegate: 'GPU',
                    },
                    runningMode: 'VIDEO',
                    minDetectionConfidence: FACE_DETECTION_CONFIDENCE,
                };
                try {
                    detectorRef.current = await FaceDetector.createFromOptions(
                        vision,
                        options,
                    );
                } catch {
                    options.baseOptions.delegate = 'CPU';
                    detectorRef.current = await FaceDetector.createFromOptions(
                        vision,
                        options,
                    );
                }
                if (cancelled) return;

                const detect = () => {
                    if (cancelled) return;
                    const video = videoRef.current;
                    if (
                        video?.readyState >= 2 &&
                        video.currentTime !== lastVideoTime
                    ) {
                        lastVideoTime = video.currentTime;
                        const detections =
                            detectorRef.current.detectForVideo(
                                video,
                                performance.now(),
                            ).detections || [];
                        const scale = Math.max(
                            CANVAS_WIDTH / video.videoWidth,
                            CANVAS_HEIGHT / video.videoHeight,
                        );
                        const cropX =
                            (video.videoWidth * scale - CANVAS_WIDTH) / 2;
                        const cropY =
                            (video.videoHeight * scale - CANVAS_HEIGHT) / 2;
                        const faces = detections.map(({ boundingBox }) => ({
                            x:
                                CANVAS_WIDTH -
                                (boundingBox.originX + boundingBox.width / 2) *
                                    scale +
                                cropX,
                            y:
                                (boundingBox.originY +
                                    boundingBox.height *
                                        FACE_ANCHOR_VERTICAL_RATIO) *
                                    scale -
                                cropY,
                        }));
                        const clock = clockRef.current;
                        const elapsed = clock.active
                            ? (performance.now() - clock.startedAt) / 1000
                            : 0;
                        const sequence =
                            resolveSequenceTimeline(elapsed)?.sequence;
                        if (
                            clock.active &&
                            sequence === 'swing' &&
                            !targetRef.current
                        ) {
                            targetRef.current = faces.length
                                ? faces[
                                      Math.floor(Math.random() * faces.length)
                                  ]
                                : { x: 600, y: 230 };
                        } else if (
                            sequence === 'swing' &&
                            targetRef.current &&
                            faces.length
                        ) {
                            targetRef.current = faces.reduce(
                                (nearest, face) => {
                                    const target = targetRef.current;
                                    return Math.hypot(
                                        face.x - target.x,
                                        face.y - target.y,
                                    ) <
                                        Math.hypot(
                                            nearest.x - target.x,
                                            nearest.y - target.y,
                                        )
                                        ? face
                                        : nearest;
                                },
                            );
                        }
                    }
                    frameId = requestAnimationFrame(detect);
                };
                detect();
            } catch {
                // Keep the camera sequence usable if the face model cannot load.
            }
        }

        detectFaces();
        return () => {
            cancelled = true;
            cancelAnimationFrame(frameId);
            detectorRef.current?.close();
            detectorRef.current = null;
            targetRef.current = null;
        };
    }, [clockRef, enabled, videoRef]);

    return targetRef;
}
