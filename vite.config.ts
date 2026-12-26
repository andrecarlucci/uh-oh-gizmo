import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base: the built game works from any folder on any static host.
// Own port: 5173 is Vite's default, so another project's dev server can answer on localhost instead.
export default defineConfig({ base: './', plugins: [react()], server: { port: 5180, strictPort: true } })
