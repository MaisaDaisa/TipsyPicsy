import { useEffect } from 'react';
import { SEQUENCE_LENGTH } from '../constants.js';
import { renderWreckingBallFrame } from '../renderFrame.js';

export function useCanvasSequence({ active, ready, canvasRef, videoRef, assetsRef, targetRef, impactTargetRef, pairRef, clockRef, onTime, onComplete }) {
  useEffect(() => {
    if (!active || !ready) return undefined;
    let frameId = 0;

    const frame = () => {
      const clock = clockRef.current;
      let seconds = clock.time;
      if (clock.active) {
        seconds = (performance.now() - clock.startedAt) / 1000;
        clock.time = seconds;
        if (seconds >= 7 && !impactTargetRef.current) {
          impactTargetRef.current = targetRef.current ? { ...targetRef.current } : { x: 600, y: 230 };
        }
        onTime(seconds);
        if (seconds >= SEQUENCE_LENGTH) {
          clock.active = false;
          clock.time = SEQUENCE_LENGTH;
          seconds = SEQUENCE_LENGTH;
          onComplete();
        }
      }

      renderWreckingBallFrame({
        canvas: canvasRef.current,
        video: videoRef.current,
        assets: assetsRef.current,
        seconds,
        target: seconds >= 7 ? impactTargetRef.current : targetRef.current,
        photoPair: pairRef.current,
      });
      frameId = requestAnimationFrame(frame);
    };

    frameId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(frameId);
  }, [active, assetsRef, canvasRef, clockRef, impactTargetRef, onComplete, onTime, pairRef, ready, targetRef, videoRef]);
}
