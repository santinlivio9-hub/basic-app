import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { preparerSon } from './ui/son.ts'
import './styles.css'

addEventListener('pointerdown', preparerSon)

createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
