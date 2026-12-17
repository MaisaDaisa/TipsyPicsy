import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { InactivityTimerProvider } from './wreckingBall/InactivityTimerContext.jsx';
import './style.css';
import './animations.css';

createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <InactivityTimerProvider>
            <App />
        </InactivityTimerProvider>
    </React.StrictMode>,
);
