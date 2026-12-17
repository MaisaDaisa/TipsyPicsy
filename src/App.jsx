import { CameraStage } from './wreckingBall/CameraStage.jsx';
import { useWreckingBallSession } from './wreckingBall/hooks/useWreckingBallSession.js';
import { StageProvider } from './wreckingBall/StageContext.jsx';

export default function App() {
    const session = useWreckingBallSession();

    return (
        <StageProvider>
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
                sessionComplete={session.sessionComplete}
                sequenceTransitionFrame={session.sequenceTransitionFrame}
                clearSequenceTransition={session.clearSequenceTransition}
                onStart={session.startSequence}
                onRestart={session.restartSession}
            />
        </StageProvider>
    );
}
