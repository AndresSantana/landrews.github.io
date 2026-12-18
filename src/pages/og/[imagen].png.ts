// Imágenes para redes de cada página: /og/<nombre>.png. Las de los juegos salen de su Markdown.
import type { APIRoute, GetStaticPaths } from 'astro';
import { persona, sitio } from '../../config';
import { juegosOrdenados } from '../../lib/juegos';
import { imagenOg, type DatosOg } from '../../lib/og';

const lema = 'Sistemas web y videojuegos';

export const getStaticPaths = (async () => {
  const paginas: Record<string, DatosOg> = {
    landrews: { antetitulo: 'Desarrollo de software', titulo: persona.nombre, subtitulo: lema },
    inicio: { antetitulo: `${persona.puesto} · ${persona.ciudad}`, titulo: persona.nombre, subtitulo: lema },
    proyectos: { antetitulo: 'Portafolio', titulo: 'Proyectos', subtitulo: lema },
    'sobre-mi': { antetitulo: 'Sobre mí', titulo: persona.nombre, subtitulo: 'Desarrollador de software desde 2015' },
    juegos: { antetitulo: sitio.nombre, titulo: 'Juegos', subtitulo: 'Juegos independientes para celular, PC y navegador' },
  };

  for (const juego of await juegosOrdenados()) {
    const { titulo, categoria, icono, juego: datos } = juego.data;
    paginas[juego.id] = {
      antetitulo: categoria,
      titulo,
      subtitulo: datos.subtitulo ?? juego.data.resumen,
      tema: datos.tema ?? { fondo: '#0b1026', fondo2: '#1b1446', acento: '#3df5ff', acento2: '#ffd34d' },
      // Astro guarda en la imagen importada la ruta del archivo original.
      icono: (icono as { fsPath?: string } | undefined)?.fsPath,
    };
  }

  return Object.entries(paginas).map(([imagen, datos]) => ({ params: { imagen }, props: datos }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await imagenOg(props as DatosOg)), { headers: { 'Content-Type': 'image/png' } });
