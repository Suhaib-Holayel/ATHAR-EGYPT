import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { DbProvider } from './db.jsx';
import './index.css';
import './extra.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <DbProvider>
      <App />
    </DbProvider>
  </React.StrictMode>
);

// Offline support: only in the built site, never while developing.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
