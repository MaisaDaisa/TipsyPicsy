import { useEffect } from 'react';
import { SEQUENCE_CONFIG } from '../constants/index.js';
import { CAMERA_STAGE, useStageContext } from './StageContext.jsx';

function LoadingDots() {
    const cycleDurationMs =
        SEQUENCE_CONFIG.galleryUpload.loadingDotsCycleDurationMs;

    return (
        <span
            className="inline-grid w-[1.75em] place-items-start text-left after:col-start-1 after:row-start-1 after:animate-loading-dots after:content-['.']"
            style={{ '--loading-dots-cycle-duration': `${cycleDurationMs}ms` }}
            aria-hidden="true"
        />
    );
}

export function PhotoUploadStatus({ photos, result, error }) {
    const { index, next, previous } = useStageContext();

    useEffect(() => {
        if (index !== CAMERA_STAGE.PHOTO_UPLOAD) {
            return;
        }

        if (result) {
            next();
        } else if (error) {
            previous();
        }
    }, [error, index, next, previous, result]);

    return (
        <section
            className="flex aspect-[3/2] w-[min(calc(100vw-24px),calc(150dvh-24px))] max-w-[1200px] flex-col overflow-hidden bg-ink px-[clamp(16px,3.2vw,38px)] py-[clamp(14px,2.5vw,30px)] text-brand-yellow max-[800px]:w-[min(calc(100vw-16px),calc(150dvh-16px))]"
            role="status"
            aria-live="polite"
            aria-label="Getting your photos ready"
        >
            <header className="flex w-full shrink-0 items-center">
                <img
                    className="block w-[clamp(105px,15vw,180px)]"
                    src="/art/redberry.svg"
                    alt="Redberry"
                />
            </header>
            <div className="mt-[clamp(20px,5vw,58px)] grid min-h-0 grid-cols-2 gap-[clamp(12px,2vw,28px)]">
                <figure className="m-0 min-w-0">
                    <img
                        className="block aspect-[3/2] w-full object-cover"
                        src={photos?.breakdown}
                        alt="Breakdown photo"
                    />
                    <figcaption className="relative z-10 -mt-8 ml-2 inline-block -rotate-3 bg-brand-yellow px-2 py-1 font-display text-[clamp(10px,2vw,24px)] font-black tracking-tight text-ink sm:-mt-11 sm:px-4 sm:py-2">
                        THE BREAKDOWN
                    </figcaption>
                </figure>
                <figure className="m-0 min-w-0">
                    <img
                        className="block aspect-[3/2] w-full object-cover"
                        src={photos?.coverup}
                        alt="Cover-up photo"
                    />
                    <figcaption className="relative z-10 -mt-8 ml-2 inline-block rotate-3 bg-brand-yellow px-2 py-1 font-display text-[clamp(10px,2vw,24px)] font-black tracking-tight text-ink sm:-mt-11 sm:px-4 sm:py-2">
                        THE COVER-UP
                    </figcaption>
                </figure>
            </div>
            <p className="mt-auto mb-[3.5%] text-center text-[clamp(16px,2.7vw,34px)] font-extrabold">
                Getting your photos ready
                <LoadingDots />
            </p>
        </section>
    );
}
