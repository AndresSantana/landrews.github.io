import { getCollection, type CollectionEntry } from 'astro:content';
import type { NombreIcono } from './iconos';

export type Proyecto = CollectionEntry<'proyectos'>;

/** Todos los proyectos, del más reciente al más antiguo. */
export async function proyectosOrdenados(): Promise<Proyecto[]> {
  const todos = await getCollection('proyectos');
  const anioActual = new Date().getFullYear();
  const fin = (p: Proyecto) => (p.data.anioFin === 'hoy' ? anioActual : (p.data.anioFin ?? p.data.anio));
  return todos.sort((a, b) => fin(b) - fin(a) || b.data.anio - a.data.anio || a.data.titulo.localeCompare(b.data.titulo));
}

/** "2016", "2015 – 2016" o "2024 – hoy". */
export function periodo(p: Proyecto): string {
  const { anio, anioFin } = p.data;
  return anioFin && anioFin !== anio ? `${anio} – ${anioFin}` : `${anio}`;
}

/** Página interna del proyecto: la del juego, su caso de estudio o la página del producto. */
export function rutaDe(p: Proyecto): string | undefined {
  if (p.data.juego) return `/${p.id}/`;
  if (p.data.casoDeEstudio) return `/proyectos/${p.id}/`;
  return p.data.enlaces.pagina;
}

/** Ícono que representa al proyecto cuando no tiene captura ni ícono propio. */
export function simboloDe(p: Proyecto): NombreIcono {
  const c = p.data.categoria.toLowerCase();
  if (p.data.juego || c.includes('juego')) return 'control';
  if (c.includes('tienda')) return 'tienda';
  if (c.includes('ci/cd')) return 'pipeline';
  if (c.includes('app')) return 'movil';
  return 'web';
}

/** Enlace principal: la página del proyecto en el sitio, o su sitio o repositorio. */
export const enlaceDe = (p: Proyecto) => rutaDe(p) ?? p.data.enlaces.sitio ?? p.data.enlaces.repo;

/** Siempre lleva a algún lado: sin página ni enlaces, a su tarjeta en /proyectos/. */
export const destinoDe = (p: Proyecto) => enlaceDe(p) ?? `/proyectos/#${p.id}`;
