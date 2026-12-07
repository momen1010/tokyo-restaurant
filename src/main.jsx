import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App.jsx'
import { ThemeProvider } from './app/theme/ThemeProvider.jsx'
import './index.css'

// PWA: register the service worker in production only (keeps dev hot reload clean)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode><ThemeProvider><App /></ThemeProvider></React.StrictMode>
)
