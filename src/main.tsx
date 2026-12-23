import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { surveillerVersion } from './ui/nouveaute.ts'
import { ecouterAppuis } from './ui/son.ts'
import './styles.css'

ecouterAppuis()
void surveillerVersion()

createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
