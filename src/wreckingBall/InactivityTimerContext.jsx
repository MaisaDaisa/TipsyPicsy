import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
} from 'react';

const InactivityTimerContext = createContext(null);

export function InactivityTimerProvider({ children }) {
    const [restartCounter, setRestartCounter] = useState(0);
    const restartTimer = useCallback(() => {
        setRestartCounter((counter) => counter + 1);
    }, []);
    const value = useMemo(
        () => ({ restartCounter, restartTimer }),
        [restartCounter, restartTimer],
    );

    return (
        <InactivityTimerContext.Provider value={value}>
            {children}
        </InactivityTimerContext.Provider>
    );
}

export function useInactivityTimer() {
    const context = useContext(InactivityTimerContext);

    if (!context) {
        throw new Error(
            'useInactivityTimer must be used within an InactivityTimerProvider.',
        );
    }

    return context;
}
