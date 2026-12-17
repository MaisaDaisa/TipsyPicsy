const SWING_TURN_CUE_DURATION = 2;
const SWING_MOTION_DURATION = 4;
const SWING_LABEL_GAP_DURATION = 0.2;
const SWING_CUE_DURATION = 0.8;
const BLOW_RESULT_DELAY = 0;
const BLOW_LABEL_DELAY = 0.5;
const BLOW_FILTER_DURATION = 5;
const BLOW_FILTER_RAMP_DURATION = 0.35;
const BLOW_LABEL_END_GAP = 0.5;
const BLOW_LABEL_DURATION =
    BLOW_FILTER_DURATION - BLOW_LABEL_DELAY - BLOW_LABEL_END_GAP;
const BLOW_FILTER_COOLDOWN_DURATION = 0.7;
const BLOW_MY_TURN_DELAY = 0.5;

export const SEQUENCE_CONFIG = {
    inactivity: {
        durationMs: 30_000,
    },
    transitions: {
        stage: {
            duration: 0.34,
            enterOffset: 18,
            exitOffset: -12,
            ease: [0.16, 1, 0.3, 1],
        },
        landingBall: {
            enterDuration: 0.9,
            swingDuration: 3.2,
            swingDelay: 0.9,
        },
        landingCue: {
            duration: 0.55,
            delay: 0.18,
        },
        resultPreview: {
            duration: 1.4,
            delay: 0.75,
        },
        resultRestart: {
            duration: 0.7,
        },
        resultSave: {
            duration: 0.55,
        },
        loadingDots: {
            transitionDuration: 0.12,
        },
    },
    idle: {
        duration: null,
        holdUntilUserStart: true,
        ballSwingPeriodMs: 700,
        flakeCycleMs: 13195,
        flakeFallDurationMs: 580,
    },
    blow: {
        duration:
            BLOW_RESULT_DELAY +
            BLOW_FILTER_DURATION +
            BLOW_FILTER_COOLDOWN_DURATION +
            BLOW_MY_TURN_DELAY,
        resultDelay: BLOW_RESULT_DELAY,
        labelDelay: BLOW_LABEL_DELAY,
        filterDuration: BLOW_FILTER_DURATION,
        filterRampDuration: BLOW_FILTER_RAMP_DURATION,
        labelEndGap: BLOW_LABEL_END_GAP,
        labelDuration: BLOW_LABEL_DURATION,
        filterCooldownDuration: BLOW_FILTER_COOLDOWN_DURATION,
        myTurnDelay: BLOW_MY_TURN_DELAY,
        ballTravelDuration: 0.52,
    },
    swing: {
        duration: SWING_TURN_CUE_DURATION + SWING_MOTION_DURATION,
        turnCueDuration: SWING_TURN_CUE_DURATION,
        motionDuration: SWING_MOTION_DURATION,
        labelGapDuration: SWING_LABEL_GAP_DURATION,
        cueDuration: SWING_CUE_DURATION,
        turningPointProgress: 0.79,
        entryProgress: 0.64 / SWING_MOTION_DURATION,
        trailStepProgress: 0.013 / SWING_MOTION_DURATION,
    },
    impact: {
        duration: 5,
        visualDuration: 5,
        captureProgress: 0.05,
        shakeDuration: 0.32,
        shakeAmplitude: 8,
        shakeVerticalMultiplier: 1.5,
        shakeFrequency: 23,
        fragmentStart: 0.08,
        fragmentEnd: 0.88,
        fragmentFadeDuration: 0.26,
        fragmentFadeStart: 0.48,
        impactMarkDuration: 0.36,
        impactMarkFadeDuration: 0.18,
        impactExpansionDuration: 0.13,
        crackExpansionDuration: 0.24,
        crackExpansionStartRadius: 12,
        crackExpansionMaxRadius: 1400,
        ballContactDuration: 0.12,
        ballEasingDuration: 0.085,
        impactRingStartRadius: 8,
        impactRingWidth: 9,
        impactRingGrowthRate: 570,
        impactRotationDegreesPerSecond: 24,
        youDuration: 0.42,
        youPulseDuration: 0.3,
        youPulseAngleRadians: Math.PI,
        roastDelay: 0.5,
        roastStarts: [0.42, 1.22, 2.18],
        roastDuration: 0.66,
    },
    postBreak: {
        duration: 1,
    },
    portrait: {
        duration: 1,
    },
    poseLabel: {
        duration: 3,
    },
    countdown: {
        duration: 3,
        count: 3,
    },
    photoPair: {
        duration: 6.3,
        coverupCaptureProgress: 0,
    },
    galleryUpload: {
        simulatedAcknowledgementDelayMs: 5000,
        loadingDotsCycleDurationMs: 1200,
    },
};

const SEQUENCE_ORDER = Object.entries(SEQUENCE_CONFIG).filter(
    ([, config]) => Number.isFinite(config.duration) && config.duration > 0,
);

export const TOTAL_SEQUENCE_DURATION = SEQUENCE_ORDER.reduce(
    (total, [, config]) => total + config.duration,
    0,
);

export function resolveSequenceTimeline(totalElapsed) {
    let elapsed = Math.max(0, Math.min(totalElapsed, TOTAL_SEQUENCE_DURATION));

    for (let index = 0; index < SEQUENCE_ORDER.length; index += 1) {
        const [sequence, config] = SEQUENCE_ORDER[index];
        const isLastSequence = index === SEQUENCE_ORDER.length - 1;
        if (elapsed < config.duration || isLastSequence) {
            const sequenceElapsed = Math.min(elapsed, config.duration);
            return {
                sequence,
                elapsed: sequenceElapsed,
                duration: config.duration,
                progress: sequenceElapsed / config.duration,
                totalElapsed: Math.min(totalElapsed, TOTAL_SEQUENCE_DURATION),
            };
        }
        elapsed -= config.duration;
    }

    return null;
}
