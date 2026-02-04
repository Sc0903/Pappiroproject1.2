import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: true,  // <-- Agrega esto
    allowedHosts: [
      'semimanneristic-flurried-carolann.ngrok-free.dev',  // <-- TU host de ngrok
      'localhost'  // <-- Para desarrollo local
    ]
  }
})