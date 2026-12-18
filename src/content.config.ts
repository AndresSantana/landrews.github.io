import { existsSync, readdirSync } from 'node:fs';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { nombresIcono } from './lib/iconos';

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Usa un color en formato #rrggbb');

// Dónde se consigue un juego. El orden en el Markdown es el orden de los botones.
const plataforma = z.object({
  tipo: z.enum(['steam', 'google-play', 'app-store', 'web', 'itch', 'windows', 'macos', 'linux']),
  // Enlace a la tienda, o una ruta del sitio (/mi-juego/jugar/) si la versión web vive aquí.
  url: z.union([z.url(), z.string().startsWith('/')]).optional(),
  // Sin `url`, la plataforma solo se nombra. Con `proximamente: true` se anuncia como "Próximamente".
  proximamente: z.boolean().default(false),
});

// Datos que solo tienen los juegos. Un proyecto con `juego:` obtiene su página en /<archivo>/,
// aparece en /juegos/ y en la portada, y declara sus datos a Google como VideoGame.
const juego = ({ image }: { image: () => z.ZodType }) =>
  z.object({
    subtitulo: z.string().optional(),
    // El nombre tal como aparece en las tiendas, si es distinto del título.
    nombreTienda: z.string().optional(),
    estado: z.enum(['publicado', 'acceso-anticipado', 'en-desarrollo']).default('publicado'),
    generos: z.array(z.string()).default([]),
    plataformas: z.array(plataforma).min(1),
    // Precio en MXN; 0 es gratis. Sin precio, no se muestra.
    precio: z.number().min(0).optional(),
    compras: z.boolean().default(false),
    anuncios: z.boolean().default(false),
    // Video en YouTube u otro sitio.
    trailer: z.url().optional(),
    capturas: z.array(z.object({ imagen: image(), alt: z.string() })).default([]),
    caracteristicas: z
      .array(z.object({ icono: z.enum(nombresIcono).default('estrella'), titulo: z.string(), texto: z.string() }))
      .default([]),
    // Política de privacidad ya publicada en otra ruta. Si falta, se usa src/content/privacidad/<archivo>.md.
    privacidad: z.string().startsWith('/').optional(),
    // Una o dos frases sobre los datos que usa el juego, para el recuadro de privacidad.
    resumenPrivacidad: z.string().optional(),
    // Colores de la página del juego. El acento debe ser claro: el texto de sus botones es oscuro.
    tema: z.object({ fondo: color, fondo2: color, acento: color, acento2: color }).optional(),
  });

// Un archivo Markdown por proyecto en src/content/proyectos/.
// La tarjeta del portafolio, la página del proyecto y sus datos estructurados salen de este encabezado.
const proyectos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/proyectos' }),
  schema: ({ image }) =>
    z.object({
      titulo: z.string(),
      resumen: z.string(),
      anio: z.number().int(),
      anioFin: z.union([z.number().int(), z.literal('hoy')]).optional(),
      categoria: z.string(),
      tipo: z.enum(['producto', 'cliente', 'propio', 'demostracion', 'escolar']).optional(),
      rol: z.string().optional(),
      stack: z.array(z.string()).default([]),
      // Páginas de servicio que este proyecto respalda (fase 3).
      servicios: z.array(z.string()).default([]),
      enlaces: z
        .object({
          pagina: z.string().startsWith('/').optional(),
          sitio: z.url().optional(),
          tienda: z.url().optional(),
          repo: z.url().optional(),
        })
        .default({}),
      icono: image().optional(),
      // Captura del proyecto (16:10). Sin captura se genera una portada con ícono.
      portada: image().optional(),
      tono: z.enum(['cian', 'ambar', 'verde', 'violeta']).optional(),
      destacado: z.boolean().default(false),
      // Solo los proyectos con caso de estudio escrito tienen página en /proyectos/<archivo>/.
      casoDeEstudio: z.boolean().default(false),
      descripcionSeo: z.string().optional(),
      juego: juego({ image }).optional(),
    }),
});

// Políticas de privacidad de los juegos: src/content/privacidad/<juego>.md → /<juego>/privacidad/
// Los archivos que empiezan con _ (como _plantilla.md) no se publican.
const DIR_PRIVACIDAD = './src/content/privacidad';
const hayPoliticas =
  existsSync(DIR_PRIVACIDAD) && readdirSync(DIR_PRIVACIDAD).some((f) => f.endsWith('.md') && !f.startsWith('_'));

const privacidad = defineCollection({
  loader: hayPoliticas
    ? glob({ pattern: '**/[^_]*.md', base: DIR_PRIVACIDAD })
    : { name: 'sin-politicas', load: async () => {} },
  schema: z.object({
    actualizada: z.coerce.date(),
  }),
});

export const collections = { proyectos, privacidad };
