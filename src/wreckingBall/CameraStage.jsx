import { useState } from 'react';
import { QrResultScreen } from './QrResultScreen.jsx';
import { useGalleryQr } from './hooks/useGalleryQr.js';

const actionClass = 'flex min-h-12 w-full items-center justify-center border border-[#f8e655] px-4 py-2.5 text-center text-[13px] font-extrabold text-[#f8e655] transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f8e655] disabled:cursor-wait disabled:opacity-70';
const primaryActionClass = `${actionClass} bg-[#f8e655] text-black`;

export function CameraStage({ canvasRef, videoRef, assetsReady, cameraError, pairUrl, sessionComplete, onStart, onRestart }) {
  const galleryQr = useGalleryQr();
  const [confirmRestart, setConfirmRestart] = useState(false);

  const startSequence = () => {
    galleryQr.clear();
    onStart();
  };

  const savePhotoPair = () => galleryQr.createQr(pairUrl);

  const restartSession = () => {
    galleryQr.clear();
    setConfirmRestart(false);
    onRestart();
  };

  const finishQr = () => {
    galleryQr.clear();
    onRestart();
  };

  return (
    <main className="grid w-full justify-items-center gap-2.5">
      <video ref={videoRef} className="pointer-events-none fixed h-px w-px opacity-0" playsInline muted />
      {galleryQr.result ? (
        <QrResultScreen qrCode={galleryQr.result.qrCode} onDone={finishQr} />
      ) : (
        <>
          {sessionComplete ? (
            <section className="grid aspect-[3/2] w-[min(calc(100vw-24px),calc(150dvh-24px))] max-w-[1200px] grid-cols-2 overflow-hidden border border-[#f8e655] bg-black max-[800px]:w-[min(calc(100vw-16px),calc(150dvh-16px))]" aria-label="Photo result and actions">
              <div className="flex min-h-0 min-w-0 items-center justify-center overflow-hidden bg-black">
                <canvas ref={canvasRef} className="block h-full w-full object-cover" width="1200" height="800" />
              </div>
              <div className="flex min-w-0 flex-col items-center justify-center gap-4 border-l border-[#f8e655] p-[clamp(12px,3vw,36px)] max-[500px]:gap-2 max-[500px]:p-2">
                <button className={primaryActionClass} onClick={savePhotoPair} disabled={galleryQr.isGenerating}>
                  {galleryQr.isGenerating ? 'PREPARING QR…' : 'SAVE'}
                </button>
                <button className={actionClass} onClick={() => setConfirmRestart(true)}>RESTART</button>
              </div>
            </section>
          ) : (
            <button className="block w-[min(calc(100vw-24px),calc(150dvh-24px))] max-w-[1200px] overflow-hidden border-0 bg-black p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f8e655] disabled:cursor-wait max-[800px]:w-[min(calc(100vw-16px),calc(150dvh-16px))]" onClick={startSequence} disabled={!assetsReady} aria-label="Start the Wrecking Ball camera sequence">
              <canvas ref={canvasRef} className="block aspect-[3/2] h-auto w-full bg-black" width="1200" height="800" />
            </button>
          )}
          {cameraError && <p className="m-0 max-w-[600px] text-center text-sm text-[#f8e655]">{cameraError}</p>}
          {galleryQr.error && <p className="m-0 max-w-[560px] text-center text-sm text-[#f8e655]" role="alert">{galleryQr.error}</p>}
          {confirmRestart && (
            <div className="fixed inset-0 z-10 grid place-items-center bg-black/75 p-5">
              <section className="w-full max-w-[420px] border border-[#f8e655] bg-[#080808] p-[26px] text-center text-[#f8e655]" role="alertdialog" aria-modal="true" aria-labelledby="restart-title">
                <h2 id="restart-title" className="m-0 mb-2.5 text-[clamp(20px,3vw,28px)] font-bold">Restart this session?</h2>
                <p className="m-0 mb-[22px] text-sm text-white">You’ll return to the start screen.</p>
                <div className="flex justify-center gap-2.5">
                  <button className={actionClass} onClick={() => setConfirmRestart(false)}>CANCEL</button>
                  <button className={primaryActionClass} onClick={restartSession}>RESTART</button>
                </div>
              </section>
            </div>
          )}
        </>
      )}
    </main>
  );
}
