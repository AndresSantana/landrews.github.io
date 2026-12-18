// Experiencia laboral, tal como aparece en LinkedIn, del puesto más reciente al más antiguo.
// La usan Sobre mí (completa) y la portada (solo los puestos con `enPortada`).

export interface Puesto {
  fecha: string;
  cargo: string;
  empresa: string;
  texto: string;
  tecnologias: string[];
  /** Aparece en el recuadro de la portada. */
  enPortada?: boolean;
}

export const trayectoria: Puesto[] = [
  {
    fecha: '2022 – hoy',
    cargo: 'Subdirector de Área',
    empresa: 'Órgano de Administración Judicial',
    enPortada: true,
    texto:
      'Coordino un equipo de desarrollo: asigno actividades, reviso código y valido requerimientos con las áreas usuarias. Desarrollo sistemas de gestión judicial con APIs REST y gRPC, API Gateways con YARP y Ocelot, autenticación con JWT, firma electrónica y gestión documental. Automatizo CI/CD con Azure DevOps y analizo logs con Serilog y Elasticsearch.',
    tecnologias: ['C#', '.NET', 'ASP.NET Core', 'Angular', 'SQL Server', 'Azure DevOps', 'Elasticsearch'],
  },
  {
    fecha: '2020 – 2022',
    cargo: 'Analista Desarrollador .NET',
    empresa: 'TV Azteca',
    enPortada: true,
    texto:
      'Aplicaciones web con Angular Material y Web APIs en .NET Core 5, sobre una arquitectura de microservicios con Docker y entrega continua en GitLab.',
    tecnologias: ['.NET Core', 'Angular', 'MySQL', 'Elasticsearch', 'MongoDB', 'Docker', 'GitLab'],
  },
  {
    fecha: '2015 – 2018',
    cargo: 'Programador web',
    empresa: 'Arrakis Solutions',
    enPortada: true,
    texto:
      'Análisis, diseño y desarrollo de aplicaciones web y móviles, atención de incidencias en código y base de datos, y documentación técnica y de usuario.',
    tecnologias: ['ASP.NET', 'C#', 'SQL Server', 'Xamarin.Android'],
  },
  {
    fecha: '2014 – 2015',
    cargo: 'Becario de investigación (BEIFI)',
    empresa: 'Instituto Politécnico Nacional',
    texto:
      'Aplicación web con gráficas dinámicas para un proyecto sobre escenarios económicos y gasto educativo, y apoyo con bases de datos para un artículo de investigación.',
    tecnologias: [],
  },
  {
    fecha: '2010',
    cargo: 'Servicio social',
    empresa: 'Cámara de Senadores',
    texto: 'Soporte técnico a equipos de cómputo, cableado e inventarios.',
    tecnologias: [],
  },
];

export const formacion = [
  {
    fecha: '2011 – 2015',
    titulo: 'UPIICSA, Instituto Politécnico Nacional',
    texto: 'Formación profesional.',
  },
  {
    fecha: '2014',
    titulo: 'Linux Administrator',
    texto: 'Certificación de Open Intelligence.',
  },
];
