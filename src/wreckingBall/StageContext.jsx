import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
} from 'react';
import { useInactivityTimer } from './InactivityTimerContext.jsx';

export const CAMERA_STAGES = Object.freeze([
    'landing',
    'breathalyzer',
    'session',
    'result',
    'photoUpload',
    'qrResult',
]);

export const CAMERA_STAGE = Object.freeze(
    Object.fromEntries(
        CAMERA_STAGES.map((stage, index) => [
            stage.replace(/[A-Z]/g, (letter) => `_${letter}`).toUpperCase(),
            index,
        ]),
    ),
);

const StageContext = createContext(null);

export function StageProvider({ children, stages = CAMERA_STAGES }) {
    const [index, setIndex] = useState(CAMERA_STAGE.LANDING);
    const { restartTimer } = useInactivityTimer();

    const choose = useCallback(
        (stageIndex) => {
            if (
                Number.isInteger(stageIndex) &&
                stageIndex >= 0 &&
                stageIndex < stages.length
            ) {
                setIndex(stageIndex);
                restartTimer();
            }
        },
        [restartTimer, stages.length],
    );

    const next = useCallback(() => {
        setIndex((currentIndex) =>
            Math.min(currentIndex + 1, stages.length - 1),
        );
        restartTimer();
    }, [restartTimer, stages.length]);

    const previous = useCallback(() => {
        setIndex((currentIndex) => Math.max(currentIndex - 1, 0));
        restartTimer();
    }, [restartTimer]);

    const value = useMemo(
        () => ({
            stages,
            index,
            stage: stages[index],
            choose,
            next,
            previous,
        }),
        [stages, index, choose, next, previous],
    );

    return (
        <StageContext.Provider value={value}>{children}</StageContext.Provider>
    );
}

export function useStageContext() {
    const context = useContext(StageContext);

    if (!context) {
        throw new Error('useStageContext must be used within a StageProvider');
    }

    return context;
}
