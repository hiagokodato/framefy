import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@/index.css'
import { App } from '@/app/App'
import { captureInstallPrompt } from '@/features/pwa/lib/installPrompt'
import { registerServiceWorker } from '@/lib/registerServiceWorker'
import { reloadOnStaleChunks } from '@/lib/reloadOnStaleChunks'

reloadOnStaleChunks()
registerServiceWorker()
captureInstallPrompt()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
