import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // GitHub Pages serves this app from /viswa-school/, not the domain root.
  base: '/viswa-school/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Sri Viswa Connect',
        short_name: 'SriViswa',
        theme_color: '#4A90E2',
        background_color: '#F4F7FB',
        display: 'standalone',
        start_url: '/viswa-school/',
        icons: [
          { src: '/viswa-school/logo-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/viswa-school/logo-512.png', sizes: '512x512', type: 'image/png' }
        ]
      }
    })
  ],
})
