import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@/index.css'
import { App } from '@/app/App'
import { reloadOnStaleChunks } from '@/lib/reloadOnStaleChunks'

reloadOnStaleChunks()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
