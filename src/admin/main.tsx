import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Annonces } from '../ui/Annonces.tsx'
import { Admin } from './Admin.tsx'
import '../styles.css'

createRoot(document.getElementById('racine')!).render(<StrictMode><Admin /><Annonces /></StrictMode>)
