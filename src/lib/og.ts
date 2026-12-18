// Imágenes para redes (Open Graph, 1200×630). Se generan al compilar desde src/pages/og/[imagen].png.ts,
// así cada juego nuevo tiene la suya sin pasos manuales. El texto se convierte en trazos con las
// fuentes Geist del sitio: el resultado no depende de las fuentes instaladas.

import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import opentype from 'opentype.js';
import sharp from 'sharp';
import { sitio } from '../config';

// Los mismos valores que src/styles/global.css.
const c = {
  fondo: '#0f0f0e',
  borde: '#2a2a27',
  texto: '#ecebe6',
  texto2: '#a3a29b',
  texto3: '#8a897f',
  acento: '#ffb224',
  sobreAcento: '#151410',
};

export interface TemaOg {
  fondo: string;
  fondo2: string;
  acento: string;
  acento2: string;
}

export interface DatosOg {
  antetitulo: string;
  titulo: string;
  subtitulo: string;
  /** Con tema, la imagen usa los colores del juego. */
  tema?: TemaOg;
  /** Archivo del ícono del juego (PNG, JPG o WebP). */
  icono?: string;
}

const requerir = createRequire(join(process.cwd(), 'package.json'));

async function cargar(archivo: string) {
  const datos = await readFile(requerir.resolve(archivo));
  return opentype.parse(datos.buffer.slice(datos.byteOffset, datos.byteOffset + datos.byteLength) as ArrayBuffer);
}

type Fuentes = { normal: opentype.Font; seminegra: opentype.Font; mono: opentype.Font; monoMedia: opentype.Font };
let fuentes: Promise<Fuentes> | undefined;
const geist = () =>
  (fuentes ??= Promise.all([
    cargar('@fontsource/geist/files/geist-latin-400-normal.woff'),
    cargar('@fontsource/geist/files/geist-latin-600-normal.woff'),
    cargar('@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff'),
    cargar('@fontsource/geist-mono/files/geist-mono-latin-500-normal.woff'),
  ]).then(([normal, seminegra, mono, monoMedia]) => ({ normal, seminegra, mono, monoMedia })));

const escapar = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function trazo(
  fuente: opentype.Font,
  cadena: string,
  { x, y, tamano, color, espaciado = 0 }: { x: number; y: number; tamano: number; color: string; espaciado?: number },
) {
  const d = fuente.getPath(cadena, x, y, tamano, { kerning: true, letterSpacing: espaciado }).toPathData(2);
  return `<path d="${d}" fill="${escapar(color)}"/>`;
}

const ancho = (fuente: opentype.Font, cadena: string, tamano: number, espaciado = 0) =>
  fuente.getAdvanceWidth(cadena, tamano, { kerning: true, letterSpacing: espaciado });

function renglones(fuente: opentype.Font, cadena: string, tamano: number, espaciado: number, maximo: number) {
  const lineas: string[] = [];
  let actual = '';
  for (const palabra of cadena.split(' ')) {
    const prueba = actual ? `${actual} ${palabra}` : palabra;
    if (actual && ancho(fuente, prueba, tamano, espaciado) > maximo) {
      lineas.push(actual);
      actual = palabra;
    } else {
      actual = prueba;
    }
  }
  return [...lineas, actual];
}

// «L_» sobre un cuadro ámbar de 64×64. Misma figura que src/components/Logo.astro y el favicon.
function marca(mono: opentype.Font) {
  const opciones = { kerning: true, letterSpacing: -0.05 };
  const caja = mono.getPath('L_', 0, 0, 30, opciones).getBoundingBox();
  const x = (64 - (caja.x2 - caja.x1)) / 2 - caja.x1;
  const y = (64 - (caja.y2 - caja.y1)) / 2 - caja.y1;
  const d = mono.getPath('L_', x, y, 30, opciones).toPathData(2);
  return `<rect width="64" height="64" fill="${c.acento}"/><path d="${d}" fill="${c.sobreAcento}"/>`;
}

const TAM_ICONO = 250;
const ICONO_X = 80;
const ICONO_Y = 220;

async function svg({ antetitulo, titulo, subtitulo, tema, icono }: DatosOg) {
  const f = await geist();
  const x = icono ? ICONO_X + TAM_ICONO + 56 : 80;
  const maximo = 1200 - x - 80;
  const acento = tema?.acento2 ?? c.acento;
  const punto = ancho(f.seminegra, '.', 84, -0.05);

  let tamTitulo = 84;
  let lineas = renglones(f.seminegra, titulo, tamTitulo, -0.05, maximo - punto);
  if (lineas.length > 1) {
    tamTitulo = 72;
    lineas = renglones(f.seminegra, titulo, tamTitulo, -0.05, maximo - punto);
  }

  // El bloque de texto se centra entre la marca y la línea del pie.
  const alto = 22 + 30 + lineas.length * tamTitulo * 1.02 + 24 + 32;
  const yAnte = 160 + (370 - alto) / 2 + 22;
  const yTitulo = (i: number) => yAnte + 30 + tamTitulo * 0.84 + i * tamTitulo * 1.02;
  const ySub = yTitulo(lineas.length - 1) + 24 + 34;
  const sub = renglones(f.normal, subtitulo, 32, 0, maximo)[0];
  const ultima = lineas[lineas.length - 1];
  const xPunto = x + ancho(f.seminegra, ultima, tamTitulo, -0.05);

  const fondo = tema
    ? `<rect width="1200" height="630" fill="url(#fondo-juego)"/>`
    : `<rect width="1200" height="630" fill="${c.fondo}"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="rayado" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="1" height="12" fill="#fff" fill-opacity="0.035"/>
    </pattern>
    <linearGradient id="fondo-juego" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${escapar(tema?.fondo ?? c.fondo)}"/>
      <stop offset="1" stop-color="${escapar(tema?.fondo2 ?? c.fondo)}"/>
    </linearGradient>
  </defs>
  ${fondo}
  <rect width="1200" height="630" fill="url(#rayado)"/>
  <g transform="translate(80 72) scale(0.75)">${marca(f.monoMedia)}</g>
  ${trazo(f.monoMedia, sitio.nombre, { x: 144, y: 105, tamano: 26, color: c.texto, espaciado: -0.01 })}
  ${trazo(f.mono, antetitulo, { x, y: yAnte, tamano: 22, color: acento })}
  ${lineas.map((l, i) => trazo(f.seminegra, l, { x, y: yTitulo(i), tamano: tamTitulo, color: '#ffffff', espaciado: -0.05 })).join('\n  ')}
  ${trazo(f.seminegra, '.', { x: xPunto, y: yTitulo(lineas.length - 1), tamano: tamTitulo, color: tema ? escapar(acento) : c.texto3 })}
  ${trazo(f.normal, sub, { x, y: ySub, tamano: 32, color: tema ? '#d6d8e4' : c.texto2 })}
  <rect x="80" y="540" width="1040" height="1" fill="${tema ? '#ffffff' : c.borde}" fill-opacity="${tema ? 0.14 : 1}"/>
  ${trazo(f.mono, 'landrews.com.mx', { x: 80, y: 580, tamano: 20, color: tema ? '#c3c5d2' : c.texto3 })}
</svg>`;
}

/** PNG de 1200×630 listo para servir. */
export async function imagenOg(datos: DatosOg): Promise<Buffer> {
  let imagen = sharp(Buffer.from(await svg(datos)));
  if (datos.icono) {
    const mascara = Buffer.from(
      `<svg width="${TAM_ICONO}" height="${TAM_ICONO}"><rect width="${TAM_ICONO}" height="${TAM_ICONO}" rx="54" fill="#fff"/></svg>`,
    );
    const icono = await sharp(datos.icono)
      .resize(TAM_ICONO, TAM_ICONO)
      .composite([{ input: mascara, blend: 'dest-in' }])
      .png()
      .toBuffer();
    imagen = imagen.composite([{ input: icono, left: ICONO_X, top: ICONO_Y }]);
  }
  return imagen.png({ compressionLevel: 9 }).toBuffer();
}
