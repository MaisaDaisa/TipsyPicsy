import { useCallback, useRef, useState } from 'react';
import { drawCrackOverlay } from '../drawing.js';

const BREAKDOWN_CAPTURE_TIME = 7;

function capturePhoto(video, impactPoint, cracksImage) {
  if (!video || video.readyState < 2 || !video.videoWidth) return '';
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  const context = canvas.getContext('2d');
  if (!context) return '';
  const scale = Math.max(canvas.width / video.videoWidth, canvas.height / video.videoHeight);
  const width = video.videoWidth * scale;
  const height = video.videoHeight * scale;
  context.save();
  context.translate(canvas.width, 0);
  context.scale(-1, 1);
  context.drawImage(video, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  context.restore();
  drawCrackOverlay(context, cracksImage, impactPoint);
  return canvas.toDataURL('image/jpeg', 0.94);
}

function loadImage(source) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = source;
  });
}

export function usePhotoPair(videoRef) {
  const pairRef = useRef(null);
  const photosRef = useRef({ breakdown: '', coverup: '' });
  const capturedRef = useRef({ breakdown: false, coverup: false });
  const [pairUrl, setPairUrl] = useState('');

  const composePair = useCallback(async () => {
    const { breakdown, coverup } = photosRef.current;
    if (!breakdown || !coverup) return;
    const overlay = await loadImage('/frames/overlay.svg');
    if (!overlay) return;

    const photos = await Promise.all([loadImage(breakdown), loadImage(coverup)]);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.fillStyle = '#000';
    context.fillRect(0, 0, canvas.width, canvas.height);
    const slots = [[60, 265, 960, 640], [60, 1020, 960, 640]];
    photos.forEach((image, index) => {
      if (!image) return;
      const [x, y, width, height] = slots[index];
      const scale = Math.max(width / image.width, height / image.height);
      const cropWidth = width / scale;
      const cropHeight = height / scale;
      context.drawImage(image, (image.width - cropWidth) / 2, (image.height - cropHeight) / 2, cropWidth, cropHeight, x, y, width, height);
    });
    context.drawImage(overlay, 0, 0, canvas.width, canvas.height);
    pairRef.current = canvas;
    setPairUrl(canvas.toDataURL('image/jpeg', 0.94));
  }, []);

  const captureAt = useCallback((seconds, impactPoint, cracksImage) => {
    if (seconds >= BREAKDOWN_CAPTURE_TIME && !capturedRef.current.breakdown) {
      capturedRef.current.breakdown = true;
      photosRef.current.breakdown = capturePhoto(videoRef.current, impactPoint, cracksImage);
    }
    if (seconds >= 16 && !capturedRef.current.coverup) {
      capturedRef.current.coverup = true;
      photosRef.current.coverup = capturePhoto(videoRef.current);
      void composePair();
    }
  }, [composePair, videoRef]);

  const reset = useCallback(() => {
    capturedRef.current = { breakdown: false, coverup: false };
    photosRef.current = { breakdown: '', coverup: '' };
    pairRef.current = null;
    setPairUrl('');
  }, []);

  const downloadPair = useCallback(() => {
    if (!pairUrl) return;
    const link = document.createElement('a');
    link.href = pairUrl;
    link.download = 'wrecking-ball-photo-pair.jpg';
    link.click();
  }, [pairUrl]);

  return { pairRef, pairUrl, captureAt, reset, downloadPair };
}
