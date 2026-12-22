import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { BatLoi } from './BatLoi.tsx'
import '@fontsource/andika/latin-400.css'
import '@fontsource/andika/latin-700.css'
import '@fontsource/andika/vietnamese-400.css'
import '@fontsource/andika/vietnamese-700.css'
import './styles.css'
import './mo-rong.css'
import './nguoi-lon.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BatLoi>
      <App />
    </BatLoi>
  </StrictMode>,
)
