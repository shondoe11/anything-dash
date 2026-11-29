import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

//& https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://api.coingecko.com/api/v3',
        changeOrigin: true,
        secure: false,
        rewrite: path => path.replace(/^\/api/, '')
      },
      //~ proxy CoinGecko thru local func
      '/.netlify/functions/coingecko-proxy': {
        target: 'http://localhost:8888',
        changeOrigin: true,
        secure: false,
        //~ keep func path: stripping it sent requests to netlify dev root, which answered w index.html
        rewrite: path => path
      },
      //~ proxy Football req to Netlify func
      '/.netlify/functions/football-proxy': {
        target: 'http://localhost:8888',
        changeOrigin: true,
        secure: false,
        rewrite: path => path
      },
      //~ catch-all fr remaining funcs (hourly-forecast, weather-history, submit-feedback) whn browsing on :5173
      '/.netlify/functions': {
        target: 'http://localhost:8888',
        changeOrigin: true,
        secure: false
      }
    }
  }
})