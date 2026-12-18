import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { sitio } from '../config';
import type { NombreIcono } from './iconos';
import { proyectosOrdenados, type Proyecto } from './proyectos';

export type Juego = Proyecto & { data: { juego: NonNullable<Proyecto['data']['juego']> } };
type TipoPlataforma = Juego['data']['juego']['plataformas'][number]['tipo'];
type Estado = Juego['data']['juego']['estado'];

/** Cómo se presenta cada plataforma: en los botones, en las etiquetas y ante Google. */
export const plataformas: Record<
  TipoPlataforma,
  { tienda: string; sistema: string; accion: string; icono: NombreIcono; google: string; so?: string }
> = {
  steam: { tienda: 'Steam', sistema: 'PC', accion: 'Ver en Steam', icono: 'control', google: 'PC' },
  'google-play': {
    tienda: 'Google Play',
    sistema: 'Android',
    accion: 'Descargar en Google Play',
    icono: 'movil',
    google: 'Android',
    so: 'Android',
  },
  'app-store': {
    tienda: 'App Store',
    sistema: 'iPhone y iPad',
    accion: 'Descargar en App Store',
    icono: 'movil',
    google: 'iOS',
    so: 'iOS',
  },
  web: { tienda: 'Navegador', sistema: 'Navegador', accion: 'Jugar en el navegador', icono: 'reproducir', google: 'Web browser' },
  itch: { tienda: 'itch.io', sistema: 'PC', accion: 'Ver en itch.io', icono: 'control', google: 'PC' },
  windows: { tienda: 'Windows', sistema: 'Windows', accion: 'Descargar para Windows', icono: 'escritorio', google: 'PC', so: 'Windows' },
  macos: { tienda: 'macOS', sistema: 'Mac', accion: 'Descargar para Mac', icono: 'escritorio', google: 'Mac', so: 'macOS' },
  linux: { tienda: 'Linux', sistema: 'Linux', accion: 'Descargar para Linux', icono: 'escritorio', google: 'PC', so: 'Linux' },
};

export const estados: Record<Estado, string | undefined> = {
  publicado: undefined,
  'acceso-anticipado': 'Acceso anticipado',
  'en-desarrollo': 'En desarrollo',
};

// Rutas del sitio que un juego no puede ocupar: su página vive en /<archivo>/.
const RESERVADAS = new Set(['proyectos', 'juegos', 'sobre-mi', 'servicios', 'contacto', 'og', 'img', '404']);

export const esJuego = (p: Proyecto): p is Juego => p.data.juego !== undefined;

/** Los juegos, del más reciente al más antiguo. */
export async function juegosOrdenados(): Promise<Juego[]> {
  const juegos = (await proyectosOrdenados()).filter(esJuego);
  for (const j of juegos) {
    if (RESERVADAS.has(j.id)) throw new Error(`El juego "${j.id}" usa un nombre de archivo reservado por el sitio.`);
  }
  return juegos;
}

export const rutaJuego = (j: { id: string }) => `/${j.id}/`;

/** Botón de una plataforma: en Steam, un juego sin publicar invita a la lista de deseos. */
export function accion(tipo: TipoPlataforma, estado: Estado): string {
  if (tipo === 'steam' && estado === 'en-desarrollo') return 'Agregar a deseados en Steam';
  return plataformas[tipo].accion;
}

/** Sistemas en los que se juega, sin repetir: "Android, PC y Navegador". Si se nombra Windows, Mac o Linux, sobra "PC". */
export function sistemas(j: Juego): string[] {
  const todos = new Set(j.data.juego.plataformas.map((p) => plataformas[p.tipo].sistema));
  if (['Windows', 'Mac', 'Linux'].some((s) => todos.has(s))) todos.delete('PC');
  return [...todos];
}

export function precioTexto(j: Juego): string | undefined {
  const { precio, compras, anuncios } = j.data.juego;
  if (precio === undefined) return undefined;
  const base = precio === 0 ? 'Gratis' : `$${precio.toLocaleString('es-MX')} MXN`;
  const extras = [compras && 'compras dentro del juego', anuncios && 'anuncios'].filter(Boolean);
  return extras.length ? `${base}, con ${extras.join(' y ')}` : base;
}

const DIR_PRIVACIDAD = join(process.cwd(), 'src', 'content', 'privacidad');

/** Juegos con política escrita en src/content/privacidad/<juego>.md. */
export function politicasEscritas(): string[] {
  if (!existsSync(DIR_PRIVACIDAD)) return [];
  return readdirSync(DIR_PRIVACIDAD)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => f.slice(0, -3));
}

/** Política de privacidad del juego: la declarada o la escrita en src/content/privacidad/. */
export async function privacidadDe(j: Juego): Promise<string | undefined> {
  if (j.data.juego.privacidad) return j.data.juego.privacidad;
  return politicasEscritas().includes(j.id) ? `${rutaJuego(j)}privacidad/` : undefined;
}

/** Colores por juego como clases .tema-<archivo>. Sin tema, el juego usa los colores del sitio. */
export function temasCss(juegos: Juego[]): string {
  return juegos
    .filter((j) => j.data.juego.tema)
    .map((j) => {
      const t = j.data.juego.tema!;
      return `.tema-${j.id}{--juego-1:${t.fondo};--juego-2:${t.fondo2};--juego-acento:${t.acento};--juego-acento-2:${t.acento2}}`;
    })
    .join('');
}

const minuscula = (t: string) => t[0].toLowerCase() + t.slice(1);

// Google muestra unos 70 caracteres; el resto queda para el sufijo " · <nombre del sitio>".
const LARGO_TITULO = 70 - ` · ${sitio.nombre}`.length;

/** Título para buscadores: la versión más completa que quepa junto con el sufijo del sitio. */
export function tituloSeo(j: Juego): string {
  const { titulo, categoria } = j.data;
  const { subtitulo } = j.data.juego;
  const opciones = [
    subtitulo && `${titulo}: ${subtitulo}, ${minuscula(categoria)}`,
    `${titulo}, ${minuscula(categoria)}`,
    subtitulo && `${titulo}: ${subtitulo}`,
    titulo,
  ].filter((t): t is string => Boolean(t));
  return opciones.find((t) => t.length <= LARGO_TITULO) ?? titulo;
}

/** Descripción para buscadores: la declarada, o el resumen completado si queda corto. */
export function descripcionSeo(j: Juego): string {
  if (j.data.descripcionSeo) return j.data.descripcionSeo;
  const { resumen } = j.data;
  return resumen.length >= 70 ? resumen : `${resumen} Un juego de ${sitio.nombre} para ${sistemas(j).join(', ')}.`;
}
