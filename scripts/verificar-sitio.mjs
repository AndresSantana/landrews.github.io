// Revisa el sitio ya compilado (dist/) antes de publicarlo.
// Falla si se rompe algo que Google, Google Play o AdMob necesitan.
//
//   npm run build && npm run verificar

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const SITIO = 'https://landrews.com.mx';
const DIST = 'dist';

// Páginas que se conservan tal cual por compromisos externos; no pasan por la plantilla.
const ARCHIVOS_HEREDADOS = new Set(['orbita/privacidad.html']);

// URL registradas fuera del sitio. Si desaparecen, se rompe algo en producción.
const RUTAS_CRITICAS = [
  ['orbita/privacidad.html', 'Política de privacidad declarada en Google Play Console'],
  ['app-ads.txt', 'Autorización de AdMob'],
  ['robots.txt', 'Instrucciones para buscadores'],
  ['sitemap-index.xml', 'Sitemap enviado a Search Console'],
  ['404.html', 'Página de error de GitHub Pages'],
  ['index.html', 'Portada'],
];

const errores = [];
const error = (archivo, mensaje) => errores.push(`${archivo}: ${mensaje}`);

if (!existsSync(DIST)) {
  console.error('No existe dist/. Corre primero `npm run build`.');
  process.exit(1);
}

// ---------- Utilidades ----------

function listarHtml(dir) {
  return readdirSync(dir).flatMap((nombre) => {
    const completo = join(dir, nombre);
    if (statSync(completo).isDirectory()) return listarHtml(completo);
    return nombre.endsWith('.html') ? [completo] : [];
  });
}

const aRuta = (archivo) => relative(DIST, archivo).split(sep).join('/');

/** URL pública de un archivo de dist/: dist/sobre-mi/index.html → /sobre-mi/ */
function urlDe(archivo) {
  const r = aRuta(archivo);
  if (r === 'index.html') return '/';
  if (r.endsWith('/index.html')) return `/${r.slice(0, -'index.html'.length)}`;
  return `/${r}`;
}

/** Archivo de dist/ que sirve una ruta pública, o null si no existe. */
function archivoDe(ruta) {
  const limpia = decodeURIComponent(ruta.split(/[?#]/)[0]);
  const candidatos = limpia.endsWith('/') ? [join(DIST, limpia, 'index.html')] : [join(DIST, limpia)];
  return candidatos.find((c) => existsSync(c) && statSync(c).isFile()) ?? null;
}

const atributo = (etiqueta, nombre) => etiqueta.match(new RegExp(`\\s${nombre}="([^"]*)"`))?.[1];

const etiquetas = (html, nombre) => [...html.matchAll(new RegExp(`<${nombre}\\b[^>]*>`, 'gi'))].map((m) => m[0]);

function meta(html, clave, valor) {
  const etiqueta = etiquetas(html, 'meta').find((e) => atributo(e, clave) === valor);
  return etiqueta ? atributo(etiqueta, 'content') : undefined;
}

const decodificar = (t) =>
  t
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'");

// ---------- 1. Rutas críticas ----------

for (const [ruta, motivo] of RUTAS_CRITICAS) {
  const archivo = join(DIST, ruta);
  if (!existsSync(archivo) || statSync(archivo).size === 0) error(ruta, `falta o está vacío (${motivo})`);
}

const appAds = join(DIST, 'app-ads.txt');
if (existsSync(appAds) && !/^google\.com, pub-\d+, DIRECT, f08c47fec0942fa0$/m.test(readFileSync(appAds, 'utf8'))) {
  error('app-ads.txt', 'no contiene la línea de AdMob con el formato esperado');
}

// ---------- 2. Cada página ----------

// Versiones web de los juegos (public/<juego>/jugar/): las exporta el motor del juego,
// no pasan por la plantilla del sitio. Solo se comprueba que existan donde se enlazan.
const esVersionWeb = (ruta) => /^[^/]+\/jugar\//.test(ruta);
const paginas = listarHtml(DIST).filter((archivo) => !esVersionWeb(aRuta(archivo)));
const titulos = new Map();
const descripciones = new Map();
const indexables = new Set();
const anclas = new Map(); // archivo → ids presentes
const enlacesInternos = []; // [archivoOrigen, href]

for (const archivo of paginas) {
  const html = readFileSync(archivo, 'utf8');
  const r = aRuta(archivo);
  anclas.set(archivo, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));

  for (const etiqueta of [...etiquetas(html, 'a'), ...etiquetas(html, 'link'), ...etiquetas(html, 'img'), ...etiquetas(html, 'script')]) {
    for (const nombre of ['href', 'src']) {
      const valor = atributo(etiqueta, nombre);
      if (valor) enlacesInternos.push([archivo, decodificar(valor)]);
    }
  }
  for (const etiqueta of etiquetas(html, 'img').concat(etiquetas(html, 'source'))) {
    const srcset = atributo(etiqueta, 'srcset');
    if (srcset) for (const parte of srcset.split(',')) enlacesInternos.push([archivo, parte.trim().split(/\s+/)[0]]);
  }

  if (ARCHIVOS_HEREDADOS.has(r)) continue;

  const url = urlDe(archivo);
  const noIndex = /noindex/.test(meta(html, 'name', 'robots') ?? '');

  if (!/<html lang="es-MX"/.test(html)) error(r, 'falta lang="es-MX" en <html>');

  const tituloEtiquetas = [...html.matchAll(/<title>([^<]*)<\/title>/g)];
  if (tituloEtiquetas.length !== 1) error(r, `debe tener un <title> y tiene ${tituloEtiquetas.length}`);
  const titulo = decodificar(tituloEtiquetas[0]?.[1] ?? '').trim();
  if (!titulo) error(r, '<title> vacío');
  if (titulo.length > 70) error(r, `<title> de ${titulo.length} caracteres, máximo 70: "${titulo}"`);

  const descripcion = decodificar(meta(html, 'name', 'description') ?? '');
  if (descripcion.length < 70 || descripcion.length > 170) {
    error(r, `meta description de ${descripcion.length} caracteres, debe tener entre 70 y 170`);
  }

  const h1 = (html.match(/<h1\b/g) ?? []).length;
  if (h1 !== 1) error(r, `debe tener un <h1> y tiene ${h1}`);

  const ogImagen = meta(html, 'property', 'og:image');
  if (!ogImagen?.startsWith(`${SITIO}/`)) error(r, 'og:image falta o no es absoluta');
  else if (!archivoDe(ogImagen.slice(SITIO.length))) error(r, `og:image apunta a un archivo que no existe: ${ogImagen}`);

  if (noIndex) continue;
  indexables.add(`${SITIO}${url}`);

  const canonical = atributo(etiquetas(html, 'link').find((e) => atributo(e, 'rel') === 'canonical') ?? '', 'href');
  if (canonical !== `${SITIO}${url}`) error(r, `canonical "${canonical}" debería ser "${SITIO}${url}"`);
  if (meta(html, 'property', 'og:url') !== `${SITIO}${url}`) error(r, 'og:url no coincide con la URL de la página');

  if (titulos.has(titulo)) error(r, `<title> repetido en ${titulos.get(titulo)}`);
  titulos.set(titulo, r);
  if (descripciones.has(descripcion)) error(r, `meta description repetida en ${descripciones.get(descripcion)}`);
  descripciones.set(descripcion, r);

  // ---------- 3. Datos estructurados ----------
  const bloques = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (bloques.length !== 1) {
    error(r, `debe tener un bloque JSON-LD y tiene ${bloques.length}`);
    continue;
  }
  let datos;
  try {
    datos = JSON.parse(bloques[0][1]);
  } catch (e) {
    error(r, `JSON-LD inválido: ${e.message}`);
    continue;
  }
  const grafo = datos['@graph'] ?? [];
  if (datos['@context'] !== 'https://schema.org') error(r, 'JSON-LD sin @context de schema.org');
  for (const tipo of ['Person', 'Organization', 'WebSite']) {
    if (!grafo.some((n) => n['@type'] === tipo && n.name)) error(r, `JSON-LD sin nodo ${tipo} con nombre`);
  }
  const definidos = new Set(grafo.map((n) => n['@id']).filter(Boolean));
  const referencias = JSON.stringify(grafo).matchAll(/\{"@id":"([^"]+)"\}/g);
  for (const [, id] of referencias) {
    if (!definidos.has(id)) error(r, `JSON-LD referencia un @id que no está en la página: ${id}`);
  }
  for (const nodo of grafo.filter((n) => n['@type'] === 'BreadcrumbList')) {
    const ultimo = nodo.itemListElement?.at(-1)?.item;
    if (ultimo !== `${SITIO}${url}`) error(r, `la última miga (${ultimo}) no es la página actual`);
  }
}

// ---------- 4. Enlaces internos ----------

for (const [origen, href] of enlacesInternos) {
  if (/^(mailto:|tel:|data:|javascript:)/.test(href)) continue;
  let ruta = href;
  if (/^https?:\/\//.test(href)) {
    if (!href.startsWith(`${SITIO}/`)) continue; // enlace externo: lo revisa el workflow semanal
    ruta = href.slice(SITIO.length);
  }
  if (ruta.startsWith('#')) ruta = urlDe(origen) + ruta;
  if (!ruta.startsWith('/')) ruta = new URL(ruta, `${SITIO}${urlDe(origen)}`).pathname;

  const destino = archivoDe(ruta);
  if (!destino) {
    error(aRuta(origen), `enlace roto: ${href}`);
    continue;
  }
  const ancla = href.split('#')[1];
  if (ancla && destino.endsWith('.html') && !anclas.get(destino)?.has(ancla)) {
    error(aRuta(origen), `el enlace ${href} apunta a un ancla que no existe`);
  }
}

// ---------- 5. Sitemap ----------

const sitemaps = readdirSync(DIST).filter((n) => /^sitemap-\d+\.xml$/.test(n));
const enSitemap = new Set(
  sitemaps.flatMap((n) => [...readFileSync(join(DIST, n), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])),
);
for (const url of indexables) if (!enSitemap.has(url)) error('sitemap', `falta ${url}`);
for (const url of enSitemap) {
  if (!url.startsWith(`${SITIO}/`) || !archivoDe(url.slice(SITIO.length))) error('sitemap', `incluye una URL que no existe: ${url}`);
}
if (!enSitemap.has(`${SITIO}/orbita/privacidad.html`)) error('sitemap', 'falta la política de privacidad de Órbita');

// ---------- Resultado ----------

if (errores.length) {
  console.error(`\n✗ ${errores.length} problema(s):\n`);
  for (const e of errores) console.error(`  - ${e}`);
  console.error('');
  process.exit(1);
}

console.log(`✓ ${paginas.length} páginas revisadas, ${indexables.size} indexables, ${enlacesInternos.length} enlaces internos y recursos sin errores.`);
