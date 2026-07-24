import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { RuneStateProvider } from './hooks/useRuneState.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RuneStateProvider>
      <App />
    </RuneStateProvider>
  </StrictMode>,
);
