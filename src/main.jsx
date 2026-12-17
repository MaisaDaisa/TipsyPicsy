import React from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import App from './App.jsx';
import { InactivityTimerProvider } from './wreckingBall/InactivityTimerContext.jsx';
import './style.css';

createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <MotionConfig reducedMotion="user">
            <InactivityTimerProvider>
                <App />
            </InactivityTimerProvider>
        </MotionConfig>
    </React.StrictMode>,
);
