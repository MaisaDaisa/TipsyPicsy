import { useEffect } from 'react';
import { SEQUENCE_LENGTH } from '../constants.js';
import { renderWreckingBallFrame } from '../renderFrame.js';

export function useCanvasSequence({ ready, canvasRef, videoRef, assetsRef, targetRef, pairRef, clockRef, onTime }) {
  useEffect(() => {
    if (!ready) return undefined;
    let frameId = 0;

    const frame = () => {
      const clock = clockRef.current;
      let seconds = clock.time;
      if (clock.active) {
        seconds = (performance.now() - clock.startedAt) / 1000;
        clock.time = seconds;
        onTime(seconds);
        if (seconds >= SEQUENCE_LENGTH) {
          clock.active = false;
          clock.time = SEQUENCE_LENGTH;
          seconds = SEQUENCE_LENGTH;
        }
      }

      renderWreckingBallFrame({
        canvas: canvasRef.current,
        video: videoRef.current,
        assets: assetsRef.current,
        seconds,
        target: targetRef.current,
        photoPair: pairRef.current,
      });
      frameId = requestAnimationFrame(frame);
    };

    frameId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(frameId);
  }, [assetsRef, canvasRef, clockRef, onTime, pairRef, ready, targetRef, videoRef]);
}
