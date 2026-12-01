import { defineConfig } from 'vite';

export default defineConfig({
  root: 'renderer',
  configFile: false,
  plugins: [{
    name: 'launcher-development-entry',
    transformIndexHtml(html) {
      return html
        .replace(
          `content="default-src 'self'; img-src 'self' data:; style-src 'self'"`,
          `content="default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; worker-src 'self' blob:; connect-src 'self' ws://127.0.0.1:5174"`,
        )
        .replace(
          '<script src="renderer.js"></script>',
          '<script type="module" src="/__spotlight_preview_api.js"></script><script type="module" src="/renderer.js"></script>',
        );
    },
    configureServer(server) {
      server.middlewares.use('/__spotlight_preview_api.js', (_request, response) => {
        response.setHeader('Content-Type', 'application/javascript');
        response.end(`
          if (!window.api) {
            const samples = [
              { kind: 'app', title: 'SalsaSpotlight', sub: 'Application · Recently used', path: 'C:/Apps/SalsaSpotlight.exe' },
              { kind: 'file', title: 'Spotlight roadmap', sub: 'C:/Users/You/Documents/Spotlight roadmap.md', path: 'C:/Users/You/Documents/Spotlight roadmap.md' },
              { kind: 'folder', title: 'Spotlight Projects', sub: 'C:/Users/You/Projects', path: 'C:/Users/You/Projects' },
              { kind: 'cmd', title: 'Windows Settings', sub: 'Open Windows Settings' },
              { kind: 'calc', title: '42', sub: '6 * 7 = 42  (Enter to copy)', value: '42' },
              { kind: 'clip', title: 'Premium glass design notes', sub: 'Clipboard · 28 characters', value: 'Premium glass design notes' },
              { kind: 'web', title: 'Search the web for Spotlight', sub: 'Open in your browser' },
            ];
            window.api = {
              getState: async () => ({ prefs: { spotlightEffect: 'glass', spotlightBlur: 50, accent: '#8b95ff', launcherRadius: 22, launcherWidth: 700, launcherShadow: true, animations: true, tint: 0.45, search: { recents: false } } }),
              onState: () => {},
              onShown: () => {},
              resize: () => {},
              search: async (query) => {
                const normalized = query.trim().toLowerCase();
                if (!normalized || /no.?match/i.test(normalized)) return [];
                const type = normalized.split(/\\s+/).find((token) => token.startsWith('type:'))?.slice(5);
                const pathFilter = normalized.split(/\\s+/).find((token) => token.startsWith('in:') || token.startsWith('path:'))?.split(':').slice(1).join(':');
                return samples.filter((item) => {
                  if (type && (type === 'file' ? item.kind !== 'file' : type === 'folder' ? item.kind !== 'folder' : type === 'app' || type === 'exe' ? item.kind !== 'app' : type === 'cmd' ? item.kind !== 'cmd' : type === 'calc' ? item.kind !== 'calc' : type === 'clip' ? item.kind !== 'clip' : type === 'web' ? item.kind !== 'web' : false)) return false;
                  if (pathFilter && !(item.path || '').toLowerCase().includes(pathFilter)) return false;
                  return true;
                });
              },
              icon: async () => null,
              run: () => {},
              copyPath: () => {},
              fileInfo: async (filePath) => ({ name: filePath.split(/[\\\\/]/).pop(), isDir: false, size: 24576, mtime: Date.now(), target: null }),
              showProps: () => {},
              forgetRecent: () => {},
              hide: () => {},
            };
          }
        `);
      });
    },
  }],
  server: {
    host: '127.0.0.1',
    port: 5174,
    strictPort: true,
  },
});
