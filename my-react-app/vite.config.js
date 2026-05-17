import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // dev:  http://localhost:5173/
  // prod: https://doskachmax.github.io/Majestic-Events/
  base: mode === 'production' ? '/Majestic-Events/' : '/',
}))
