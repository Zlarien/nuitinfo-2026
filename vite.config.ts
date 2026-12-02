import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Chemins relatifs : dist/ marche aussi dans un sous-dossier de l'hébergement fourni.
  base: './',
  plugins: [react(), tailwindcss()],
})
