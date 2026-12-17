export function CameraStage({ canvasRef, videoRef, assetsReady, cameraError, pairUrl, onStart, onSavePair }) {
  return (
    <main className="wrecking-ball">
      <video ref={videoRef} className="camera-source" playsInline muted />
      <button className="stage-button" onClick={onStart} disabled={!assetsReady} aria-label="Start the Wrecking Ball camera sequence">
        <canvas ref={canvasRef} className="stage" width="1200" height="800" />
      </button>
      {cameraError && <p className="camera-error">{cameraError}</p>}
      {pairUrl && <button className="save-pair" onClick={onSavePair}>SAVE YOUR PHOTO PAIR</button>}
    </main>
  );
}
