import { persona, sitio } from '../config';

// Datos estructurados (schema.org). Cada página publica el grafo base
// (tú, tu marca y el sitio) más los nodos propios de la página.

export type NodoJsonLd = Record<string, unknown>;
export type Miga = { nombre: string; ruta: string };

export const ids = {
  persona: `${sitio.url}/#persona`,
  organizacion: `${sitio.url}/#landrews`,
  sitio: `${sitio.url}/#sitio`,
} as const;

export const urlAbsoluta = (ruta: string) => new URL(ruta, sitio.url).href;

export function grafoBase(): NodoJsonLd[] {
  return [
    {
      '@type': 'Person',
      '@id': ids.persona,
      name: persona.nombre,
      alternateName: [...persona.nombresAlternativos],
      url: urlAbsoluta('/sobre-mi/'),
      jobTitle: persona.puesto,
      address: {
        '@type': 'PostalAddress',
        addressLocality: persona.ciudad,
        addressCountry: persona.pais,
      },
      worksFor: { '@type': 'Organization', name: persona.empleo.organizacion },
      hasOccupation: { '@type': 'Occupation', name: persona.empleo.cargo },
      alumniOf: { '@type': 'CollegeOrUniversity', name: persona.escuela },
      knowsAbout: [...persona.temas],
      sameAs: Object.values(persona.perfiles),
    },
    {
      '@type': 'Organization',
      '@id': ids.organizacion,
      name: sitio.nombre,
      alternateName: sitio.nombreAnterior,
      url: urlAbsoluta('/'),
      logo: urlAbsoluta('/img/landrews-512.png'),
      email: sitio.correo,
      founder: { '@id': ids.persona },
    },
    {
      '@type': 'WebSite',
      '@id': ids.sitio,
      url: urlAbsoluta('/'),
      name: sitio.nombre,
      alternateName: ['landrews.com.mx', sitio.nombreAnterior],
      inLanguage: sitio.idioma,
      publisher: { '@id': ids.organizacion },
    },
  ];
}

export function migasJsonLd(migas: Miga[]): NodoJsonLd {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: migas.map((miga, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: miga.nombre,
      item: urlAbsoluta(miga.ruta),
    })),
  };
}

/** Serializa el grafo sin permitir que el contenido cierre la etiqueta <script>. */
export function serializar(nodos: NodoJsonLd[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodos }).replace(/</g, '\\u003c');
}
