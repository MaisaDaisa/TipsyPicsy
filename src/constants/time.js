export const SEQUENCE_CONFIG = {
  idle: {
    duration: null,
    holdUntilUserStart: true,
    ballSwingPeriodMs: 700,
    flakeCycleMs: 13195,
    flakeFallDurationMs: 580,
  },
  blow: {
    duration: 6,
    ballTravelProgress: 0.52 / 3,
    cueStartProgress: 0.45 / 3,
  },
  swing: {
    duration: 4,
    turningPointProgress: 0.79,
    entryProgress: 0.64 / 4,
    trailStepProgress: 0.013 / 4,
    cueProgress: [0.2, 0.4, 0.6],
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
    roastStarts: [0.42, 1.22, 2.18],
    roastDuration: 0.66,
  },
  portrait: {
    duration: 1,
  },
  countdown: {
    duration: 3,
    count: 3,
  },
  photoPair: {
    duration: 6.3,
    prepProgress: 2 / 6.3,
    coverupCaptureProgress: 0,
  },
  galleryUpload: {
    simulatedAcknowledgementDelayMs: 1200,
  },
};

const SEQUENCE_ORDER = Object.entries(SEQUENCE_CONFIG)
  .filter(([, config]) => Number.isFinite(config.duration) && config.duration > 0);

export const TOTAL_SEQUENCE_DURATION = SEQUENCE_ORDER.reduce(
  (total, [, config]) => total + config.duration,
  0,
);

// TODO: Remove the development-only range map after sequence timing calibration.
// Portrait and countdown split the requested 60-80 range.
export const SEQUENCE_TEST_RANGES = [
  { start: 0, end: 20, sequence: 'blow' },
  { start: 20, end: 40, sequence: 'swing' },
  { start: 40, end: 60, sequence: 'impact' },
  { start: 60, end: 70, sequence: 'portrait' },
  { start: 70, end: 80, sequence: 'countdown' },
  { start: 80, end: 100, sequence: 'photoPair' },
];

export function resolveSequenceTestValue(value) {
  if (!Number.isFinite(value) || value < 0 || value > 100) return null;
  return SEQUENCE_TEST_RANGES.find(({ start, end }) => value >= start && (value < end || (value === 100 && end === 100))) ?? null;
}

export function getSequenceStartTime(sequence) {
  let startTime = 0;
  for (const [name, config] of SEQUENCE_ORDER) {
    if (name === sequence) return startTime;
    startTime += config.duration;
  }
  return null;
}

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
