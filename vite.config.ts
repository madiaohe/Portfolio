import vinext from 'vinext';
import tailwindcss from '@tailwindcss/vite';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite';

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === 'seatbelt';
const filterProxyTarget =
  process.env.FILTER_PROXY_TARGET || 'https://xuxianyu.com';

export default defineConfig(({ mode }) => ({
  server: {
    ...(isCodexSeatbeltSandbox
      ? { watch: { useFsEvents: false, usePolling: true } }
      : undefined),
    proxy: {
      // Filtra is deployed independently; proxy to production or a local Filter dev server.
      '/prototypes/filtra': {
        target: filterProxyTarget,
        changeOrigin: true,
      },
    },
  },
  plugins: [
    tailwindcss(),
    vinext(),
    ...(mode === 'netlify' ? [nitro({ preset: 'netlify' })] : []),
  ],
}));
