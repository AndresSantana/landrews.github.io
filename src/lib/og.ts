// Imágenes para redes (Open Graph, 1200×630). Se generan al compilar desde src/pages/og/[imagen].png.ts,
// así cada juego nuevo tiene la suya sin pasos manuales. El texto se convierte en trazos con la
// fuente Geist del sitio: el resultado no depende de las fuentes instaladas.

import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import opentype from 'opentype.js';
import sharp from 'sharp';

const c = {
  fondo: '#08090c',
  superficie: '#151821',
  borde: '#2c3140',
  texto: '#f2f3f6',
  texto2: '#a6abbb',
  texto3: '#848a9c',
  acento: '#2fd6ea',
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
  /** Con tema, la imagen usa los colores del juego y su fondo de estrellas. */
  tema?: TemaOg;
  /** Archivo del ícono del juego (PNG, JPG o WebP). */
  icono?: string;
}

const requerir = createRequire(join(process.cwd(), 'package.json'));

async function cargar(archivo: string) {
  const datos = await readFile(requerir.resolve(archivo));
  return opentype.parse(datos.buffer.slice(datos.byteOffset, datos.byteOffset + datos.byteLength) as ArrayBuffer);
}

let fuentes: Promise<{ normal: opentype.Font; seminegra: opentype.Font; mono: opentype.Font }> | undefined;
const geist = () =>
  (fuentes ??= Promise.all([
    cargar('@fontsource/geist/files/geist-latin-400-normal.woff'),
    cargar('@fontsource/geist/files/geist-latin-600-normal.woff'),
    cargar('@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff'),
  ]).then(([normal, seminegra, mono]) => ({ normal, seminegra, mono })));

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

// Planeta con un satélite en órbita, en una caja de 64×64. Misma figura que src/components/Logo.astro.
const marca = `
  <rect width="64" height="64" rx="16" fill="${c.superficie}"/>
  <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="15.25" fill="none" stroke="${c.borde}" stroke-width="1.5"/>
  <ellipse cx="32" cy="32" rx="21" ry="9" fill="none" stroke="${c.texto}" stroke-width="3" transform="rotate(-25 32 32)"/>
  <circle cx="32" cy="32" r="6.5" fill="${c.texto}"/>
  <circle cx="51" cy="23.1" r="4.5" fill="${c.acento}"/>`;

// Estrellas fijas: la misma imagen en cada compilación.
function estrellas(cantidad: number, semilla = 7) {
  let s = semilla;
  const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: cantidad }, () => {
    const r = azar() < 0.15 ? 1.6 : 1;
    return `<circle cx="${(azar() * 1200).toFixed(1)}" cy="${(azar() * 630).toFixed(1)}" r="${r}" fill="#fff" fill-opacity="${(0.25 + azar() * 0.5).toFixed(2)}"/>`;
  }).join('');
}

const TAM_ICONO = 250;

async function svg({ antetitulo, titulo, subtitulo, tema, icono }: DatosOg) {
  const f = await geist();
  const x = icono ? 96 + TAM_ICONO + 54 : 80;
  const maximo = 1200 - x - 80;
  const acento = tema?.acento2 ?? c.acento;

  let tamTitulo = 84;
  let lineas = renglones(f.seminegra, titulo, tamTitulo, -0.035, maximo);
  if (lineas.length > 1) {
    tamTitulo = 72;
    lineas = renglones(f.seminegra, titulo, tamTitulo, -0.035, maximo);
  }

  // El bloque de texto se centra en la franja entre la marca y el pie.
  const alto = 22 + 28 + lineas.length * tamTitulo * 1.04 + 24 + 32;
  const yAnte = 190 + (330 - alto) / 2 + 22;
  const yTitulo = (i: number) => yAnte + 28 + tamTitulo * 0.86 + i * tamTitulo * 1.04;
  const ySub = yTitulo(lineas.length - 1) + 24 + 34;
  const sub = renglones(f.normal, subtitulo, 32, 0, maximo)[0];

  const fondo = tema
    ? `<rect width="1200" height="630" fill="url(#fondo-juego)"/>
       <rect width="1200" height="630" fill="url(#brillo-juego)"/>
       ${estrellas(70)}`
    : `<rect width="1200" height="630" fill="${c.fondo}"/>
       <rect width="1200" height="630" fill="url(#rejilla)" mask="url(#desvanecer)"/>
       <rect width="1200" height="630" fill="url(#brillo)"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="rejilla" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0H0V48" fill="none" stroke="#fff" stroke-opacity="0.05" stroke-width="1"/>
    </pattern>
    <radialGradient id="mascara" cx="0.78" cy="0.25" r="0.75">
      <stop offset="0" stop-color="#fff"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <mask id="desvanecer"><rect width="1200" height="630" fill="url(#mascara)"/></mask>
    <radialGradient id="brillo" cx="0.85" cy="0.1" r="0.6">
      <stop offset="0" stop-color="${c.acento}" stop-opacity="0.2"/>
      <stop offset="1" stop-color="${c.acento}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fondo-juego" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${escapar(tema?.fondo ?? c.fondo)}"/>
      <stop offset="1" stop-color="${escapar(tema?.fondo2 ?? c.fondo)}"/>
    </linearGradient>
    <radialGradient id="brillo-juego" cx="0.15" cy="0.45" r="0.5">
      <stop offset="0" stop-color="${escapar(tema?.acento ?? c.acento)}" stop-opacity="0.22"/>
      <stop offset="1" stop-color="${escapar(tema?.acento ?? c.acento)}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  ${fondo}
  <g fill="none" stroke="#fff" transform="rotate(-18 1000 470)">
    <ellipse cx="1000" cy="470" rx="430" ry="150" stroke-opacity="0.09" stroke-width="1.5"/>
    <ellipse cx="1000" cy="470" rx="300" ry="104" stroke-opacity="0.08" stroke-width="1.5" stroke-dasharray="3 9"/>
    <ellipse cx="1000" cy="470" rx="170" ry="58" stroke-opacity="0.07" stroke-width="1.5"/>
    <circle cx="647.8" cy="384" r="6" fill="${escapar(acento)}" fill-opacity="0.9" stroke="none"/>
  </g>
  <g transform="translate(80 64) scale(0.875)">${marca}</g>
  ${trazo(f.seminegra, 'landrews', { x: 152, y: 103, tamano: 30, color: c.texto, espaciado: -0.02 })}
  <rect x="${x}" y="${yAnte - 8}" width="28" height="2" fill="${escapar(acento)}"/>
  ${trazo(f.mono, antetitulo.toUpperCase(), { x: x + 42, y: yAnte, tamano: 21, color: acento, espaciado: 0.12 })}
  ${lineas.map((l, i) => trazo(f.seminegra, l, { x, y: yTitulo(i), tamano: tamTitulo, color: c.texto, espaciado: -0.035 })).join('\n  ')}
  ${trazo(f.normal, sub, { x, y: ySub, tamano: 32, color: tema ? '#cfd2ee' : c.texto2 })}
  ${trazo(f.mono, 'landrews.com.mx', { x: 80, y: 568, tamano: 20, color: c.texto3, espaciado: 0.02 })}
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
    imagen = imagen.composite([{ input: icono, left: 96, top: 210 }]);
  }
  return imagen.png({ compressionLevel: 9 }).toBuffer();
}
