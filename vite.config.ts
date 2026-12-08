import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => {
  const https = mode === 'https'
    ? {
        cert: readCertificate('.cert/dev.pem'),
        key: readCertificate('.cert/dev-key.pem'),
      }
    : undefined

  return {
    plugins: [react()],
    server: {
      https,
      proxy: {
        '/api': 'http://localhost:5297',
      },
    },
  }
})

function readCertificate(relativePath: string) {
  const certificatePath = fileURLToPath(new URL(relativePath, import.meta.url))
  try {
    return readFileSync(certificatePath)
  } catch (error) {
    throw new Error(
      `HTTPS development certificate not found: ${relativePath}. Follow the README instructions to generate it with mkcert.`,
      { cause: error },
    )
  }
}
