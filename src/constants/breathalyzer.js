export const BREATHALYZER_RANGES = [
    { start: 0, end: 20, sensor: 0 },
    { start: 20, end: 40, sensor: 1 },
    { start: 40, end: 60, sensor: 2 },
    { start: 60, end: 80, sensor: 3 },
    { start: 80, end: 100, sensor: 4 },
];

export function resolveBreathalyzerSensor(value) {
    if (!Number.isFinite(value) || value < 0 || value > 100) return null;

    return (
        BREATHALYZER_RANGES.find(
            ({ start, end }, index) =>
                value >= start &&
                (value < end || index === BREATHALYZER_RANGES.length - 1),
        )?.sensor ?? null
    );
}
