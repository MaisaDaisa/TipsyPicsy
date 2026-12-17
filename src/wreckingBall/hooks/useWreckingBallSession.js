import { useCallback, useRef } from 'react';
import { useCamera } from './useCamera.js';
import { useCanvasSequence } from './useCanvasSequence.js';
import { useFaceTracking } from './useFaceTracking.js';
import { useMotionAssets } from './useMotionAssets.js';
import { usePhotoPair } from './usePhotoPair.js';

export function useWreckingBallSession() {
  const canvasRef = useRef(null);
  const clockRef = useRef({ active: false, startedAt: 0, time: -1 });
  const impactTargetRef = useRef(null);
  const camera = useCamera();
  const assets = useMotionAssets();
  const photos = usePhotoPair(camera.videoRef);
  const targetRef = useFaceTracking(camera.videoRef, camera.started, clockRef);
  const captureAt = useCallback((seconds) => {
    photos.captureAt(seconds, impactTargetRef.current, assets.assetsRef.current.cracks);
  }, [assets.assetsRef, photos.captureAt]);

  useCanvasSequence({
    ready: assets.ready,
    canvasRef,
    videoRef: camera.videoRef,
    assetsRef: assets.assetsRef,
    targetRef,
    impactTargetRef,
    pairRef: photos.pairRef,
    clockRef,
    onTime: captureAt,
  });

  const startSequence = useCallback(async () => {
    if (clockRef.current.active || !assets.ready) return;
    if (!await camera.startCamera()) return;
    photos.reset();
    targetRef.current = null;
    impactTargetRef.current = null;
    clockRef.current = { active: true, startedAt: performance.now(), time: 0 };
  }, [assets.ready, camera.startCamera, photos.reset, targetRef]);

  return {
    canvasRef,
    videoRef: camera.videoRef,
    cameraError: camera.error,
    assetsReady: assets.ready,
    pairUrl: photos.pairUrl,
    startSequence,
    downloadPair: photos.downloadPair,
  };
}
