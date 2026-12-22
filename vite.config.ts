import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { perfil, projetos, site } from './src/data/perfil'
import { buildHeadTags, resolveBaseUrl } from './src/data/meta'
import { listExemplos } from './src/data/exemplo'

/** Injects title + share meta tags from src/data/perfil.ts and warns about placeholder content. */
function perfilMeta(): Plugin {
  const base = resolveBaseUrl(site.url, process.env.VERCEL_PROJECT_PRODUCTION_URL)
  let isBuild = false
  return {
    name: 'perfil-meta',
    configResolved(config) {
      isBuild = config.command === 'build'
    },
    buildStart() {
      if (!isBuild) return
      if (!base) {
        console.warn('\n[perfil-meta] Sem site.url nem VERCEL_PROJECT_PRODUCTION_URL: og:image ficará relativo.')
      }
      const exemplos = listExemplos(perfil, projetos, site)
      if (exemplos.length) {
        console.warn(`\n[perfil-meta] Conteúdo de exemplo ainda presente: ${exemplos.join(', ')} — edite src/data/perfil.ts`)
      }
    },
    transformIndexHtml(html) {
      return html.replace('</head>', `    ${buildHeadTags(site, base)}\n  </head>`)
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), perfilMeta()],
  resolve: {
    alias: {
      // Unused by the tfjs runtime and not importable as ESM — see the stub.
      '@mediapipe/hands': fileURLToPath(new URL('./src/components/HandControl/mediapipeHandsStub.ts', import.meta.url)),
    },
  },
})
