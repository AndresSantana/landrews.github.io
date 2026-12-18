// Genera el favicon y el logo en public/. Se corre a mano cuando cambia la marca: `npm run imagenes`.
// Las imágenes para redes (/og/*.png) se generan solas al compilar: src/pages/og/[imagen].png.ts.

import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const raiz = new URL('../', import.meta.url);
const ruta = (p) => new URL(p, raiz);
const archivo = (p) => fileURLToPath(ruta(p));

// Los mismos valores que src/styles/global.css.
const c = {
  superficie: '#151821',
  borde: '#2c3140',
  texto: '#f2f3f6',
  acento: '#2fd6ea',
};

// Planeta con un satélite en órbita, en una caja de 64×64. Misma figura que src/components/Logo.astro.
const marca = ({ redondeo = 16, borde = true } = {}) => `
  <rect width="64" height="64" rx="${redondeo}" fill="${c.superficie}"/>
  ${borde ? `<rect x="0.75" y="0.75" width="62.5" height="62.5" rx="${Math.max(redondeo - 0.75, 0)}" fill="none" stroke="${c.borde}" stroke-width="1.5"/>` : ''}
  <ellipse cx="32" cy="32" rx="21" ry="9" fill="none" stroke="${c.texto}" stroke-width="3" transform="rotate(-25 32 32)"/>
  <circle cx="32" cy="32" r="6.5" fill="${c.texto}"/>
  <circle cx="51" cy="23.1" r="4.5" fill="${c.acento}"/>`;

const svgMarca = (opciones) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${marca(opciones)}</svg>\n`;

// ICO con una sola imagen PNG de 32×32 (formato admitido por todos los navegadores actuales).
function ico(png, tamano) {
  const encabezado = Buffer.alloc(6 + 16);
  encabezado.writeUInt16LE(0, 0); // reservado
  encabezado.writeUInt16LE(1, 2); // tipo: ícono
  encabezado.writeUInt16LE(1, 4); // número de imágenes
  encabezado.writeUInt8(tamano, 6); // ancho
  encabezado.writeUInt8(tamano, 7); // alto
  encabezado.writeUInt8(0, 8); // paleta
  encabezado.writeUInt8(0, 9); // reservado
  encabezado.writeUInt16LE(1, 10); // planos
  encabezado.writeUInt16LE(32, 12); // bits por pixel
  encabezado.writeUInt32LE(png.length, 14); // tamaño de los datos
  encabezado.writeUInt32LE(22, 18); // posición de los datos
  return Buffer.concat([encabezado, png]);
}

await mkdir(ruta('public/img/'), { recursive: true });

const favicon = svgMarca();
await writeFile(ruta('public/favicon.svg'), favicon);
// iOS redondea el ícono por su cuenta: va a sangre, sin esquinas ni borde.
await sharp(Buffer.from(svgMarca({ redondeo: 0, borde: false })))
  .resize(180, 180)
  .png()
  .toFile(archivo('public/apple-touch-icon.png'));
await sharp(Buffer.from(favicon), { density: 600 }).resize(512, 512).png().toFile(archivo('public/img/landrews-512.png'));
const png32 = await sharp(Buffer.from(favicon), { density: 300 }).resize(32, 32).png().toBuffer();
await writeFile(ruta('public/favicon.ico'), ico(png32, 32));

console.log('favicon.svg, favicon.ico, apple-touch-icon.png, img/landrews-512.png');
