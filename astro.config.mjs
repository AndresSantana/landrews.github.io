// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const sitio = 'https://landrews.com.mx';

export default defineConfig({
  site: sitio,
  // Una sola URL por página: siempre con diagonal final (/sobre-mi/).
  trailingSlash: 'always',
  // El CSS va dentro de cada página: una petición menos antes de pintar.
  build: { format: 'directory', inlineStylesheets: 'always' },
  // Geist y Geist Mono se descargan al compilar y se sirven desde el propio sitio.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Geist',
      cssVariable: '--font-geist',
      weights: ['400 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Geist Mono',
      cssVariable: '--font-geist-mono',
      weights: ['400 500'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'monospace'],
    },
  ],
  integrations: [
    sitemap({
      // La política de Órbita es un archivo estático de public/, el sitemap no la ve solo.
      customPages: [`${sitio}/orbita/privacidad.html`],
      filter: (pagina) => !pagina.endsWith('/404/'),
    }),
  ],
});
