// Genera el favicon y el logo en public/. Se corre a mano cuando cambia la marca: `npm run imagenes`.
// Las imágenes para redes (/og/*.png) se generan solas al compilar: src/pages/og/[imagen].png.ts.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import sharp from 'sharp';

const raiz = new URL('../', import.meta.url);
const ruta = (p) => new URL(p, raiz);
const archivo = (p) => fileURLToPath(ruta(p));

// Los mismos valores que src/styles/global.css.
const c = {
  acento: '#ffb224',
  sobreAcento: '#151410',
};

// «L_» en Geist Mono, convertido en trazos para no depender de las fuentes instaladas.
const requerir = createRequire(import.meta.url);
const datos = await readFile(requerir.resolve('@fontsource/geist-mono/files/geist-mono-latin-500-normal.woff'));
const mono = opentype.parse(datos.buffer.slice(datos.byteOffset, datos.byteOffset + datos.byteLength));

// «L_» sobre un cuadro ámbar de 64×64. Misma figura que src/components/Logo.astro.
function marca(tamano) {
  const opciones = { kerning: true, letterSpacing: -0.05 };
  const caja = mono.getPath('L_', 0, 0, tamano, opciones).getBoundingBox();
  const x = (64 - (caja.x2 - caja.x1)) / 2 - caja.x1;
  const y = (64 - (caja.y2 - caja.y1)) / 2 - caja.y1;
  const d = mono.getPath('L_', x, y, tamano, opciones).toPathData(2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${c.acento}"/><path d="${d}" fill="${c.sobreAcento}"/></svg>\n`;
}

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

// En tamaños chicos la letra va más grande para que se lea.
const favicon = marca(34);
const grande = marca(30);
await writeFile(ruta('public/favicon.svg'), favicon);
await sharp(Buffer.from(grande), { density: 600 }).resize(180, 180).png().toFile(archivo('public/apple-touch-icon.png'));
await sharp(Buffer.from(grande), { density: 600 }).resize(512, 512).png().toFile(archivo('public/img/landrews-512.png'));
const png32 = await sharp(Buffer.from(favicon), { density: 300 }).resize(32, 32).png().toBuffer();
await writeFile(ruta('public/favicon.ico'), ico(png32, 32));

console.log('favicon.svg, favicon.ico, apple-touch-icon.png, img/landrews-512.png');
