import { CameraStage } from './wreckingBall/CameraStage.jsx';
import { useWreckingBallSession } from './wreckingBall/hooks/useWreckingBallSession.js';

export default function App() {
  const session = useWreckingBallSession();

  return (
    <CameraStage
      canvasRef={session.canvasRef}
      videoRef={session.videoRef}
      assetsRef={session.assetsRef}
      assetsReady={session.assetsReady}
      cameraError={session.cameraError}
      pairUrl={session.pairUrl}
      sessionStarted={session.sessionStarted}
      sessionComplete={session.sessionComplete}
      onStart={session.startSequence}
      onRestart={session.restartSession}
    />
  );
}
