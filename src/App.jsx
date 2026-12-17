import { CameraStage } from './wreckingBall/CameraStage.jsx';
import { useWreckingBallSession } from './wreckingBall/hooks/useWreckingBallSession.js';

export default function App() {
  const session = useWreckingBallSession();

  return (
    <CameraStage
      canvasRef={session.canvasRef}
      videoRef={session.videoRef}
      assetsReady={session.assetsReady}
      cameraError={session.cameraError}
      pairUrl={session.pairUrl}
      sessionComplete={session.sessionComplete}
      onStart={session.startSequence}
      onRestart={session.restartSession}
    />
  );
}
