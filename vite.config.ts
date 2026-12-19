import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { nitro } from 'nitro/vite'
import { cat } from './cat/vite/index.ts'

export default defineConfig(({ command, isPreview }) => ({
  plugins: [cat(), nitro()],
  server:
    command === 'serve' && !isPreview
      ? {
          host: '127.0.0.1',
          port: 443,
          strictPort: true,
          https: {
            cert: readFileSync(
              new URL('./.certs/gamerize.alemasar.com.pem', import.meta.url),
            ),
            key: readFileSync(
              new URL(
                './.certs/gamerize.alemasar.com-key.pem',
                import.meta.url,
              ),
            ),
          },
        }
      : undefined,
}))
