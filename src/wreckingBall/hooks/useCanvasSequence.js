import { useCallback, useEffect, useRef, useState } from 'react';
import {
    resolveSequenceTimeline,
    TOTAL_SEQUENCE_DURATION,
} from '../../constants/index.js';
import { renderWreckingBallFrame } from '../renderFrame.js';
import { useInactivityTimer } from '../InactivityTimerContext.jsx';

export function useCanvasSequence({
    active,
    ready,
    canvasRef,
    videoRef,
    assetsRef,
    targetRef,
    impactTargetRef,
    clockRef,
    breathalyzerValueRef,
    onTime,
}) {
    const lastSequenceRef = useRef(null);
    const transitionFrameIdRef = useRef(0);
    const [sequenceTransitionFrame, setSequenceTransitionFrame] =
        useState(null);
    const { restartTimer } = useInactivityTimer();

    useEffect(() => {
        if (!active || !ready) return undefined;
        let frameId = 0;

        const frame = () => {
            const clock = clockRef.current;
            let seconds = clock.time;
            if (clock.active) {
                seconds = (performance.now() - clock.startedAt) / 1000;
                clock.time = seconds;
            }

            let timeline = resolveSequenceTimeline(seconds);
            if (
                timeline?.sequence &&
                timeline.sequence !== lastSequenceRef.current
            ) {
                const previousSequence = lastSequenceRef.current;
                lastSequenceRef.current = timeline.sequence;
                restartTimer();

                if (previousSequence && canvasRef.current) {
                    try {
                        setSequenceTransitionFrame({
                            id: transitionFrameIdRef.current + 1,
                            src: canvasRef.current.toDataURL(
                                'image/jpeg',
                                0.86,
                            ),
                        });
                        transitionFrameIdRef.current += 1;
                    } catch {
                        setSequenceTransitionFrame(null);
                    }
                }
            }
            if (timeline?.sequence === 'impact' && !impactTargetRef.current) {
                impactTargetRef.current = targetRef.current
                    ? { ...targetRef.current }
                    : { x: 600, y: 230 };
            }
            if (clock.active) {
                onTime(timeline);
                if (seconds >= TOTAL_SEQUENCE_DURATION) {
                    clock.active = false;
                    clock.time = TOTAL_SEQUENCE_DURATION;
                    seconds = TOTAL_SEQUENCE_DURATION;
                    timeline = resolveSequenceTimeline(seconds);
                }
            }

            renderWreckingBallFrame({
                canvas: canvasRef.current,
                video: videoRef.current,
                assets: assetsRef.current,
                timeline,
                target: impactTargetRef.current || targetRef.current,
                breathalyzerValue: breathalyzerValueRef.current,
            });
            frameId = requestAnimationFrame(frame);
        };

        frameId = requestAnimationFrame(frame);
        return () => {
            cancelAnimationFrame(frameId);
            lastSequenceRef.current = null;
        };
    }, [
        active,
        assetsRef,
        breathalyzerValueRef,
        canvasRef,
        clockRef,
        impactTargetRef,
        onTime,
        ready,
        restartTimer,
        targetRef,
        videoRef,
    ]);

    const clearSequenceTransition = useCallback((transitionId) => {
        setSequenceTransitionFrame((currentFrame) =>
            transitionId === undefined || currentFrame?.id === transitionId
                ? null
                : currentFrame,
        );
    }, []);

    return { sequenceTransitionFrame, clearSequenceTransition };
}
