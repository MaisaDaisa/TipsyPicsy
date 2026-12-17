import { useCallback, useEffect, useRef, useState } from 'react';
import { Aperture, Camera, CameraOff, CircleHelp, RotateCcw, Waves } from 'lucide-react';

const MEDIAPIPE_VERSION = '1.4.0';
const GESTURE_MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';

function drawCover(context, video, width, height, shiftX, shiftY, opacity, filter, rotation = 0) {
  const scale = Math.max(width / video.videoWidth, height / video.videoHeight);
  const drawWidth = video.videoWidth * scale;
  const drawHeight = video.videoHeight * scale;

  context.save();
  context.globalAlpha = opacity;
  context.filter = filter;
  context.translate(width / 2 + shiftX, height / 2 + shiftY);
  context.rotate(rotation);
  context.scale(-1, 1);
  context.drawImage(video, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
  context.restore();
}

export default function App() {
  const [intensity, setIntensity] = useState(45);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState('');
  const [gestureError, setGestureError] = useState('');
  const [countdown, setCountdown] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [gestureReady, setGestureReady] = useState(false);
  const mainVideo = useRef(null);
  const ghostOne = useRef(null);
  const ghostTwo = useRef(null);
  const countdownActive = useRef(false);
  const countdownToken = useRef(0);
  const photosRef = useRef([]);
  const intensityRef = useRef(intensity);
  const captureRef = useRef(null);

  useEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  const capturePhoto = useCallback(() => {
    const main = mainVideo.current;
    const firstGhost = ghostOne.current;
    const secondGhost = ghostTwo.current;
    if (!main || !firstGhost || !secondGhost || main.readyState < 2 || !main.videoWidth) return;

    const width = 960;
    const height = 720;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return;

    const value = intensityRef.current;
    const scale = width / main.clientWidth;
    const offset = value * 0.38 * scale;
    const opacity = value / 130;
    const rotation = Math.sin(value / 100 * Math.PI) * value * 0.015 * (Math.PI / 180);

    context.fillStyle = '#17181c';
    context.fillRect(0, 0, width, height);
    drawCover(context, main, width, height, 0, 0, 1, `blur(${value * 0.016 * scale}px) saturate(${1 + value * 0.001})`, rotation);
    drawCover(context, firstGhost, width, height, -offset, 0, opacity, 'blur(0.5px)');
    drawCover(context, secondGhost, width, height, offset, 1, opacity * 0.72, 'blur(0.5px)');

    const photo = { id: `${Date.now()}-${Math.random()}`, src: canvas.toDataURL('image/jpeg', 0.92) };
    photosRef.current = [...photosRef.current, photo];
    setPhotos(photosRef.current);
  }, []);

  captureRef.current = capturePhoto;

  const startCountdown = useCallback(async () => {
    if (countdownActive.current || !stream) return;
    countdownActive.current = true;
    const token = ++countdownToken.current;
    for (const value of [3, 2, 1]) {
      if (token !== countdownToken.current) return;
      setCountdown(value);
      await new Promise((resolve) => window.setTimeout(resolve, 1000));
    }
    if (token === countdownToken.current) captureRef.current?.();
    if (token === countdownToken.current) {
      setCountdown(null);
      countdownActive.current = false;
    }
  }, [stream]);

  useEffect(() => {
    [mainVideo.current, ghostOne.current, ghostTwo.current].forEach((video) => {
      if (video && stream && video.srcObject !== stream) video.srcObject = stream;
    });
  }, [stream]);

  useEffect(() => {
    if (!stream || !mainVideo.current) return undefined;
    let stopped = false;
    let animationFrame = 0;
    let recognizer;
    let lastVideoTime = -1;
    let peaceStartedAt = 0;
    let nonPeaceStartedAt = 0;
    let triggeredForPose = false;

    async function detectGestures() {
      try {
        const { FilesetResolver, GestureRecognizer } = await import('@mediapipe/tasks-vision');
        const vision = await FilesetResolver.forVisionTasks(`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`);
        const options = {
          baseOptions: { modelAssetPath: GESTURE_MODEL_URL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          numHands: 1,
        };
        try {
          recognizer = await GestureRecognizer.createFromOptions(vision, options);
        } catch {
          options.baseOptions.delegate = 'CPU';
          recognizer = await GestureRecognizer.createFromOptions(vision, options);
        }
        if (stopped) {
          recognizer.close();
          return;
        }
        setGestureReady(true);

        const detect = () => {
          if (stopped) return;
          const video = mainVideo.current;
          if (video?.readyState >= 2 && video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime;
            const result = recognizer.recognizeForVideo(video, performance.now());
            const category = result.gestures?.[0]?.[0];
            const isPeaceSign = category?.categoryName === 'Victory' && category.score >= 0.7;
            const now = performance.now();

            if (isPeaceSign) {
              nonPeaceStartedAt = 0;
              if (!peaceStartedAt) peaceStartedAt = now;
              if (!triggeredForPose && now - peaceStartedAt >= 500) {
                triggeredForPose = true;
                startCountdown();
              }
            } else {
              peaceStartedAt = 0;
              if (!nonPeaceStartedAt) nonPeaceStartedAt = now;
              if (now - nonPeaceStartedAt >= 400) triggeredForPose = false;
            }
          }
          animationFrame = window.requestAnimationFrame(detect);
        };
        animationFrame = window.requestAnimationFrame(detect);
      } catch (recognitionError) {
        if (!stopped) setGestureError('Peace-sign detection could not start. You can still take photos with the button.');
        console.error('Could not initialize MediaPipe gesture recognition:', recognitionError);
      }
    }

    setGestureError('');
    setGestureReady(false);
    detectGestures();

    return () => {
      stopped = true;
      window.cancelAnimationFrame(animationFrame);
      recognizer?.close();
      setGestureReady(false);
    };
  }, [stream, startCountdown]);

  useEffect(() => () => stream?.getTracks().forEach((track) => track.stop()), [stream]);

  async function toggleCamera() {
    if (stream) {
      countdownToken.current += 1;
      countdownActive.current = false;
      setCountdown(null);
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
      return;
    }
    setError('');
    try {
      const cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      setStream(cameraStream);
    } catch (err) {
      setError(err.name === 'NotAllowedError' ? 'Camera access was blocked. Allow camera access in your browser settings and try again.' : 'Could not find a camera. Connect one and try again.');
    }
  }

  const offset = intensity * 0.38;
  const ghostOpacity = intensity / 130;

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-icon"><Aperture size={17} /></span><span>AFTERIMAGE</span></a>
        <div className="top-note"><span className="live-dot" /> LIVE CAMERA EFFECT</div>
        <button className="help-button" aria-label="About this effect" title="A playful visual effect. Please don't use while driving."><CircleHelp size={19} /></button>
      </header>

      <section className="workspace">
        <div className="intro">
          <div className="eyebrow"><Waves size={14} /> REAL-TIME FILTER</div>
          <h1>See things<br /><em>twice.</em></h1>
          <p>A little blur. A little wobble. Turn the dial and see where the night takes you.</p>
        </div>

        <section className="camera-card" aria-label="Camera preview">
          <div className="viewfinder">
            <div className="viewfinder-corner corner-tl"/><div className="viewfinder-corner corner-tr"/>
            <div className="viewfinder-corner corner-bl"/><div className="viewfinder-corner corner-br"/>
            {stream ? <>
              <video className="camera-feed ghost ghost-one" ref={ghostOne} autoPlay playsInline muted style={{ '--ghost-shift': `${-offset}px`, opacity: ghostOpacity }} />
              <video className="camera-feed ghost ghost-two" ref={ghostTwo} autoPlay playsInline muted style={{ '--ghost-shift': `${offset}px`, opacity: ghostOpacity * 0.72 }} />
              <video className="camera-feed main-feed" ref={mainVideo} autoPlay playsInline muted style={{ transform: `scaleX(-1) rotate(${Math.sin(intensity / 100 * Math.PI) * intensity * 0.015}deg)`, filter: `blur(${intensity * 0.016}px) saturate(${1 + intensity * 0.001})` }} />
              <div className="scanlines" />
          <div className="camera-label"><span className="record-dot" /> {gestureError ? 'BUTTON READY' : gestureReady ? 'PEACE SIGN READY' : 'LOADING GESTURES'}</div>
              <button className="capture-button" onClick={startCountdown} disabled={countdown !== null}><Camera size={15} /> Take photo</button>
              <button className="camera-toggle" onClick={toggleCamera} aria-label="Turn camera off"><CameraOff size={17} /></button>
              {countdown !== null && <div className="countdown-overlay" aria-live="assertive"><span>{countdown}</span><small>HOLD THAT POSE</small></div>}
            </> : <div className="camera-empty">
              <div className="empty-orb"><Camera size={29} strokeWidth={1.3} /></div>
              <strong>Your view, with a twist.</strong>
              <span>Turn on your camera to get started</span>
              <button className="start-button" onClick={toggleCamera}><Camera size={16} /> Enable camera</button>
            </div>}
          </div>
          {error && <div className="error-message" role="alert">{error}</div>}
          {gestureError && <div className="error-message" role="status">{gestureError}</div>}
          <div className="camera-footer"><span><span className={`status-dot ${stream ? 'on' : ''}`} />{stream ? 'CAMERA CONNECTED' : 'CAMERA OFF'}</span><span>PROCESSING LOCALLY</span></div>
          {photos.length > 0 && <section className="photo-gallery" aria-label="Captured photos"><div className="gallery-heading"><span>YOUR SNAPSHOTS</span><span>{photos.length} {photos.length === 1 ? 'PHOTO' : 'PHOTOS'}</span></div><div className="photo-grid">{photos.map((photo, index) => <figure className="photo-card" key={photo.id}><img src={photo.src} alt={`Filtered camera photo ${index + 1}`} /><figcaption>SNAPSHOT {String(index + 1).padStart(2, '0')}</figcaption></figure>)}</div></section>}
        </section>

        <section className="controls" aria-label="Filter controls">
          <div className="control-heading"><div><span className="control-kicker">THE DIAL</span><h2>Double vision</h2></div><div className="value"><span>{intensity}</span><small>/ 100</small></div></div>
          <div className="slider-wrap">
            <input aria-label="Double vision intensity" type="range" min="0" max="100" value={intensity} style={{ '--progress': `${intensity}%` }} onChange={(event) => setIntensity(Number(event.target.value))} />
            <div className="scale"><span>Clear</span><span>Wavy</span><span>Seeing double</span></div>
          </div>
          <div className="control-bottom"><span className="hint"><span className="key">↔</span> Drag to adjust intensity</span><button className="reset-button" onClick={() => setIntensity(0)}><RotateCcw size={13} /> Reset</button></div>
        </section>

        <footer className="footer"><span>MADE FOR FUN, BEST ENJOYED RESPONSIBLY</span><span>01 — 01</span></footer>
      </section>
    </main>
  );
}
