// Íconos de línea propios (24×24, trazo 1.75). Los usa src/components/Icono.astro
// y los encabezados de los juegos (campo `icono` de cada característica).

export const trazos = {
  codigo: '<path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="m13.5 4-3 16"/>',
  datos:
    '<ellipse cx="11" cy="5.5" rx="7" ry="2.5"/><path d="M4 5.5v6c0 1.4 3.1 2.5 7 2.5"/><path d="M4 11.5v6c0 1.4 3.1 2.5 7 2.5"/><path d="M18 5.5V9"/><circle cx="17.5" cy="16.5" r="3"/><path d="m19.7 18.7 2 2"/>',
  pipeline:
    '<circle cx="5" cy="6" r="2.25"/><circle cx="5" cy="18" r="2.25"/><circle cx="19" cy="12" r="2.25"/><path d="M5 8.25v7.5"/><path d="M7.25 6h3.25a3 3 0 0 1 3 3v0a3 3 0 0 0 3 3h.5"/>',
  tienda: '<path d="M4 9h16l-1.2 10.2a1 1 0 0 1-1 .8H6.2a1 1 0 0 1-1-.8z"/><path d="M8.5 9V7a3.5 3.5 0 0 1 7 0v2"/>',
  movil: '<rect x="6.5" y="2.75" width="11" height="18.5" rx="2.5"/><path d="M10.5 18h3"/>',
  web: '<rect x="2.75" y="4.25" width="18.5" height="15.5" rx="2.5"/><path d="M2.75 8.75h18.5"/><path d="M6 6.5h.01M8.5 6.5h.01"/>',
  flecha: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  externo: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  correo: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  ubicacion: '<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  perfil: '<circle cx="12" cy="8" r="3.75"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  repositorio: '<path d="M6 3.5h11.5v14H7a2 2 0 0 0-2 2v-13a3 3 0 0 1 1-3z"/><path d="M5 19.5a2 2 0 0 0 2 2h10.5v-4"/>',
  estrella: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  infinito:
    '<path d="M12 12c-2-2.7-3.6-4-5.5-4a4 4 0 0 0 0 8c1.9 0 3.5-1.3 5.5-4zm0 0c2 2.7 3.6 4 5.5 4a4 4 0 0 0 0-8c-1.9 0-3.5 1.3-5.5 4z"/>',
  cristal: '<path d="M6 3h12l3 6-9 12L3 9z"/><path d="M3 9h18"/><path d="m9 3-1.5 6L12 21l4.5-12L15 3"/>',
  video: '<rect x="3" y="5.5" width="13" height="13" rx="2.5"/><path d="m16 10 5-3v10l-5-3"/>',
  vibracion: '<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4 9v6M20 9v6M1.75 10.5v3M22.25 10.5v3"/>',
  sinAnuncios: '<circle cx="12" cy="12" r="8.75"/><path d="m5.8 5.8 12.4 12.4"/>',
  escudo: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>',
  ayuda: '<circle cx="12" cy="12" r="8.75"/><path d="M9.6 9.5a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6"/><path d="M12 17h.01"/>',
  control:
    '<path d="M7.5 8h9a4.5 4.5 0 0 1 4.4 5.5l-.8 3.6a2 2 0 0 1-3.5.8L15 16H9l-1.6 1.9a2 2 0 0 1-3.5-.8l-.8-3.6A4.5 4.5 0 0 1 7.5 8z"/><path d="M8 11v3M6.5 12.5h3M15.5 12h.01M17.5 13.5h.01"/>',
  escritorio: '<rect x="2.75" y="4" width="18.5" height="12.5" rx="2"/><path d="M8.5 20h7M12 16.5V20"/>',
  reproducir: '<circle cx="12" cy="12" r="8.75"/><path d="m10 8.75 5 3.25-5 3.25z"/>',
  cafe: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c-.6.8-.6 1.7 0 2.5M12 3.5c-.6.8-.6 1.7 0 2.5"/>',
  usuarios:
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.75 20v-1.5a4.5 4.5 0 0 1 4.5-4.5h3.5a4.5 4.5 0 0 1 4.5 4.5V20"/><path d="M15.5 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18.25 14.2a4.5 4.5 0 0 1 3 4.3V20"/>',
  bomba:
    '<circle cx="10.5" cy="13.5" r="7"/><path d="m15.5 8.5 2.5-2.5"/><path d="M18 6c.6-1.4 1.8-2.2 3.25-2.25"/><path d="M8 11a3 3 0 0 1 2.5-1.5"/>',
  mapa: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5"/><path d="M15 6.5V20"/>',
  viento:
    '<path d="M3 8h10.5a2.5 2.5 0 1 0-2.5-2.5"/><path d="M3 12h15a2.5 2.5 0 1 1-2.5 2.5"/><path d="M3 16h7.5a2.5 2.5 0 1 1-2.5 2.5"/>',
  idioma:
    '<path d="M3 5.5h9"/><path d="M7.5 3.5v2"/><path d="M10 5.5c-.6 3.6-3 6.5-6.5 8"/><path d="M5.5 8.5c1 2 2.7 3.6 4.75 4.75"/><path d="m12.5 20.5 4.25-10 4.25 10"/><path d="M14 17h5.5"/>',
  patita:
    '<ellipse cx="6" cy="10" rx="1.75" ry="2.25"/><ellipse cx="9.75" cy="5.75" rx="1.75" ry="2.25"/><ellipse cx="14.25" cy="5.75" rx="1.75" ry="2.25"/><ellipse cx="18" cy="10" rx="1.75" ry="2.25"/><path d="M12 11.5c-2.6 0-5.5 3.3-5.5 5.75 0 1.6 1.2 2.5 2.6 2.5 1.2 0 1.9-.6 2.9-.6s1.7.6 2.9.6c1.4 0 2.6-.9 2.6-2.5 0-2.45-2.9-5.75-5.5-5.75z"/>',
} as const;

export type NombreIcono = keyof typeof trazos;

export const nombresIcono = Object.keys(trazos) as [NombreIcono, ...NombreIcono[]];
