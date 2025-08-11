// Minimal Vite config for vanilla JS
import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    port: 5173,
    open: true
  },
  preview: {
    port: 5174,
    open: true
  }
})