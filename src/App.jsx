import { CameraStage } from './wreckingBall/CameraStage.jsx';
import { useWreckingBallSession } from './wreckingBall/hooks/useWreckingBallSession.js';

export default function App() {
    const session = useWreckingBallSession();

    return (
        <CameraStage
            canvasRef={session.canvasRef}
            videoRef={session.videoRef}
            assetsRef={session.assetsRef}
            breathalyzerValueRef={session.breathalyzerValueRef}
            startCamera={session.startCamera}
            assetsReady={session.assetsReady}
            cameraError={session.cameraError}
            pairUrl={session.pairUrl}
            photoPreview={session.photoPreview}
            sessionStarted={session.sessionStarted}
            sessionComplete={session.sessionComplete}
            onStart={session.startSequence}
            onRestart={session.restartSession}
        />
    );
}
