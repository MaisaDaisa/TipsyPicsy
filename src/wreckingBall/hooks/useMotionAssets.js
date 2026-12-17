import { useEffect, useRef, useState } from 'react';
import { CAMERA_ASSET_PATH, MOTION_ASSETS } from '../constants.js';

function loadImage(name, extension) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = `${CAMERA_ASSET_PATH}${name}.${extension}`;
  });
}

export function useMotionAssets() {
  const assetsRef = useRef({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all(Object.entries(MOTION_ASSETS).map(async ([name, extension]) => {
      assetsRef.current[name] = await loadImage(name, extension);
    })).then(() => {
      if (active) setReady(true);
    }).catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return { assetsRef, ready };
}
