import { useCallback, useRef, useState } from 'react';
import { useCamera } from './useCamera.js';
import { useCanvasSequence } from './useCanvasSequence.js';
import { useFaceTracking } from './useFaceTracking.js';
import { useMotionAssets } from './useMotionAssets.js';
import { usePhotoPair } from './usePhotoPair.js';
import { getSequenceStartTime } from '../../constants/index.js';

export function useWreckingBallSession() {
  const canvasRef = useRef(null);
  const clockRef = useRef({ active: false, startedAt: 0, time: -1 });
  const impactTargetRef = useRef(null);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  const camera = useCamera();
  const assets = useMotionAssets();
  const photos = usePhotoPair(camera.videoRef);
  const targetRef = useFaceTracking(camera.videoRef, camera.started, clockRef);
  const captureAt = useCallback((timeline) => photos.captureAt(timeline), [photos.captureAt]);
  const completeSequence = useCallback(() => setSessionComplete(true), []);

  useCanvasSequence({
    active: sessionStarted,
    ready: assets.ready,
    canvasRef,
    videoRef: camera.videoRef,
    assetsRef: assets.assetsRef,
    targetRef,
    impactTargetRef,
    pairRef: photos.pairRef,
    clockRef,
    onTime: captureAt,
    onComplete: completeSequence,
  });

  const startSequence = useCallback(async (sequenceToStart) => {
    if (clockRef.current.active || !assets.ready) return;
    if (!await camera.startCamera()) return;
    photos.reset();
    targetRef.current = null;
    impactTargetRef.current = null;
    setSessionComplete(false);
    setSessionStarted(true);
    const startAtSeconds = sequenceToStart ? getSequenceStartTime(sequenceToStart) ?? 0 : 0;
    clockRef.current = {
      active: true,
      startedAt: performance.now() - startAtSeconds * 1000,
      time: startAtSeconds,
    };
  }, [assets.ready, camera.startCamera, photos.reset, targetRef]);

  const restartSession = useCallback(() => {
    photos.reset();
    targetRef.current = null;
    impactTargetRef.current = null;
    clockRef.current = { active: false, startedAt: 0, time: -1 };
    setSessionComplete(false);
    setSessionStarted(false);
  }, [photos.reset, targetRef]);

  return {
    canvasRef,
    videoRef: camera.videoRef,
    assetsRef: assets.assetsRef,
    cameraError: camera.error,
    assetsReady: assets.ready,
    pairUrl: photos.pairUrl,
    photoPreview: photos.photoPreview,
    sessionStarted,
    sessionComplete,
    startSequence,
    restartSession,
  };
}
