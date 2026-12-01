import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const apiBaseUrl = env.VITE_API_BASE_URL || ''

  return {
    plugins: [
      react(),
      {
        name: 'replace-local-api-url',
        transform(code, id) {
          if (id.includes('/src/') && code.includes('http://localhost:5000')) {
            return code.replaceAll('http://localhost:5000', apiBaseUrl)
          }
          return code
        }
      }
    ]
  }
})
