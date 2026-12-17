export {
    SEQUENCE_CONFIG,
    TOTAL_SEQUENCE_DURATION,
    resolveSequenceTimeline,
} from './time.js';
export {
    BREATHALYZER_RANGES,
    resolveBreathalyzerSensor,
} from './breathalyzer.js';

export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 800;
export const PHOTO_CAPTURE_QUALITY = 0.94;
export const PHOTO_PAIR_LAYOUT = {
    width: 1080,
    height: 1920,
    slots: [
        [60, 265, 960, 640],
        [60, 1020, 960, 640],
    ],
    preview: { x: 375, y: 0, width: 450, height: 800 },
};
export const FACE_DETECTION_CONFIDENCE = 0.5;
export const FACE_ANCHOR_VERTICAL_RATIO = 0.42;
export const VISION_VERSION = '1.4.0';
export const FACE_MODEL_URL =
    'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';

export const ROAST_REVEAL_PROGRESS = [
    [
        0.013041, 0.069628, 0.130978, 0.181277, 0.20033, 0.251455, 0.312806,
        0.374156, 0.427821, 0.472786, 0.524102, 0.543155, 0.605648, 0.624701,
        0.70015, 0.745115, 0.79008, 0.842729, 0.860194, 0.915384, 0.972035,
        0.986959,
    ],
    [
        0.009732, 0.056367, 0.09452, 0.140302, 0.177839, 0.217128, 0.231346,
        0.273622, 0.320258, 0.363102, 0.376135, 0.417321, 0.459597, 0.473815,
        0.505948, 0.539503, 0.60031, 0.633865, 0.671685, 0.685903, 0.742208,
        0.775763, 0.809318, 0.848607, 0.861641, 0.902826, 0.945102, 0.979131,
        0.990268,
    ],
    [
        0.019261, 0.085673, 0.170471, 0.236883, 0.311738, 0.395316, 0.423457,
        0.534895, 0.625508, 0.707023, 0.782815, 0.875117, 0.958696, 0.980739,
    ],
];

export const MOTION_ASSETS = {
    prep: '/labels/prep.svg',
    idle: '/photos/idle.jpg',
    pose: '/labels/pose.svg',
    countdown3: '/labels/3.svg',
    countdown2: '/labels/2.svg',
    countdown1: '/labels/1.svg',
    print: '/labels/print.svg',
    pop: '/effects/pop.svg',
    shell0: '/effects/shell0.png',
    shell1: '/effects/shell1.png',
    shell2: '/effects/shell2.png',
    shell3: '/effects/shell3.png',
    shell4: '/effects/shell4.png',
    shell5: '/effects/shell5.png',
    shell6: '/effects/shell6.png',
    flake: '/effects/flake.svg',
    ball: '/art/ball.png',
    cracks: '/effects/cracks.svg',
    turn: '/labels/turn.svg',
    eeny: '/labels/eeny.svg',
    meeny: '/labels/meeny.svg',
    miney: '/labels/miney.svg',
    you: '/labels/you.svg',
    roast1: '/labels/roast1.svg',
    roast2: '/labels/roast2.svg',
    roast3: '/labels/roast3.svg',
    sensor0: '/labels/sensor-0.svg',
    sensor1: '/labels/sensor-1.svg',
    sensor2: '/labels/sensor-2.svg',
    sensor3: '/labels/sensor-3.svg',
    sensor4: '/labels/sensor-4.svg',
};
