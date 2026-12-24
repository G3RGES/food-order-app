import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Local development only: the Express backend in backend/ listens on
      // :3000 with /meals + /orders + static /images. Production on Vercel
      // uses the same-origin serverless handlers in api/ instead.
      '/api': {
        target: 'http://localhost:3000',
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
      '/images': 'http://localhost:3000',
    },
  },
})
