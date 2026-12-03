import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Chemins relatifs : dist/ marche aussi dans un sous-dossier de l'hébergement fourni.
  base: './',
  plugins: [react(), tailwindcss()],
  server: {
    // host : les téléphones et PC du même réseau ouvrent http://<ip-de-ce-pc>:5173
    host: true,
    // En dev, /api et /media vont au Django local : pas de CORS, pas d'URL à régler.
    proxy: { '/api': 'http://127.0.0.1:8000', '/media': 'http://127.0.0.1:8000' },
  },
})
