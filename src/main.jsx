import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import './index.css'
import { AppRouter } from './app/router.jsx'
import { ToastProvider } from './components/ui/Toast.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* "user": honour the OS "reduce motion" setting for every animation. */}
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AppRouter />
      </ToastProvider>
    </MotionConfig>
  </StrictMode>,
)
