import vinext from 'vinext';
import tailwindcss from '@tailwindcss/vite';
import { nitro } from 'nitro/vite';
import { defineConfig, loadEnv, type Plugin } from 'vite';

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === 'seatbelt';

/**
 * Work around a Vite 8.0 / Rolldown bug where vinext's `shims/navigation.js`
 * (statically imported by the App Router client entry AND dynamically imported
 * by `shims/link.js`) gets merged into the entry chunk without a namespace
 * export, breaking `<Link>` clicks and prefetching (`TypeError: e is not a function`).
 */
function fixVinextLinkNavigationChunk(): Plugin {
  const vinextNavigationRe =
    /[\\/]vinext[\\/]dist[\\/]shims[\\/]navigation\.js$/;
  return {
    name: 'fix-vinext-link-navigation-chunk',
    enforce: 'post',
    configEnvironment(name, config) {
      if (name !== 'client') return;
      const output = config.build?.rolldownOptions?.output;
      if (!output || Array.isArray(output)) return;
      const existing = output.codeSplitting;
      if (!existing || typeof existing !== 'object') return;
      const existingGroups = Array.isArray(existing.groups)
        ? existing.groups
        : [];
      output.codeSplitting = {
        ...existing,
        groups: existingGroups.map((group) => {
          if (typeof group.name !== 'function') return group;
          const origName = group.name;
          return {
            ...group,
            name(moduleId: string, ctx: Parameters<typeof origName>[1]) {
              const resolved = origName(moduleId, ctx);
              if (resolved) return resolved;
              if (vinextNavigationRe.test(moduleId)) {
                return 'vinext-navigation';
              }
              return null;
            },
          };
        }),
      };
    },
  };
}

/**
 * Ensure editing `.md` files imported via `?raw` invalidates their RSC/SSR
 * module cache during `vinext dev` instead of serving stale Markdown.
 */
function reloadRawMarkdownInDev(): Plugin {
  return {
    name: 'reload-raw-markdown-in-dev',
    apply: 'serve',
    hotUpdate({ file, server }) {
      if (!file.endsWith('.md')) return;
      const rawMod = this.environment.moduleGraph.getModuleById(`${file}?raw`);
      if (!rawMod) return;
      this.environment.moduleGraph.invalidateModule(rawMod);
      server.environments.client?.hot.send({ type: 'full-reload' });
      return [];
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const filterProxyTarget =
    process.env.FILTER_PROXY_TARGET ||
    env.FILTER_PROXY_TARGET ||
    'https://xuxianyu.com';

  return {
    server: {
      ...(isCodexSeatbeltSandbox
        ? { watch: { useFsEvents: false, usePolling: true } }
        : undefined),
      proxy: {
        // Filtra is deployed independently; proxy to production or a local Filter dev server.
        '/prototypes/filtra': {
          target: filterProxyTarget,
          changeOrigin: true,
          ws: true,
        },
      },
    },
    plugins: [
      tailwindcss(),
      vinext(),
      fixVinextLinkNavigationChunk(),
      reloadRawMarkdownInDev(),
      ...(mode === 'netlify' ? [nitro({ preset: 'netlify' })] : []),
    ],
  };
});
