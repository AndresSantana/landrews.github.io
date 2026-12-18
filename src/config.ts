// Datos del sitio en un solo lugar. Lo que cambie aquí cambia en todas las páginas,
// en las etiquetas SEO y en los datos estructurados.

export const sitio = {
  url: 'https://landrews.com.mx',
  nombre: 'L_Andrew_S',
  // Nombre anterior de la marca, igual al dominio. Va en los datos estructurados para que Google relacione ambos.
  nombreAnterior: 'landrews',
  idioma: 'es-MX',
  locale: 'es_MX',
  correo: 'contacto@landrews.com.mx',
  repo: 'https://github.com/AndresSantana/landrews.github.io',
} as const;

export const persona = {
  nombre: 'Luis Andres Santana Reyes',
  alias: 'L_Andrew_S',
  // Variantes con las que también pueden buscarte.
  nombresAlternativos: ['L_Andrew_S', 'Luis Andrés Santana Reyes'],
  puesto: 'Desarrollador .NET',
  ciudad: 'Ciudad de México',
  pais: 'MX',
  escuela: 'UPIICSA, Instituto Politécnico Nacional',
  empleo: { cargo: 'Subdirector de Área', organizacion: 'Órgano de Administración Judicial' },
  temas: ['.NET', 'C#', 'ASP.NET', 'SQL Server', 'MySQL', 'Elasticsearch', 'DevOps', 'CI/CD', 'Android'],
  perfiles: {
    linkedin: 'https://www.linkedin.com/in/luis-andres-santana-reyes/',
    github: 'https://github.com/AndresSantana',
  },
} as const;

/**
 * Apoyo para tus proyectos independientes. Con tu usuario de Buy Me a Coffee
 * (buymeacoffee.com/<usuario>) aparece el botón "Invítame un café" en la cabecera, en la
 * portada, en Sobre mí, en cada juego, en /juegos/ y en el pie. Vacío, no se muestra nada.
 */
export const apoyo = {
  buyMeACoffee: 'l_andrew_s',
};

export const urlApoyo = apoyo.buyMeACoffee ? `https://buymeacoffee.com/${apoyo.buyMeACoffee}` : undefined;

/**
 * Modo freelance. Con `true` aparecen "Disponible para proyectos" en la portada
 * y Servicios y Contacto en el menú. Activarlo cuando existan esas páginas (fase 3).
 */
export const disponibleParaProyectos = false;
