# landrews.com.mx

Sitio y portafolio de Luis Andres Santana Reyes, y casa de los juegos de L_Andrew_S.
Se genera con [Astro](https://astro.build) como HTML estático y se publica en GitHub Pages con GitHub Actions.

Este repositorio es la única fuente del sitio: aquí se editan las páginas, los juegos y sus políticas de privacidad.

## Requisitos

- Node.js 22.23.4 o más reciente (el pipeline usa la versión de `.nvmrc`).

## Trabajar en el sitio

```sh
npm install
npm run dev        # servidor local en http://localhost:4321
npm run validar    # compila y corre las revisiones del pipeline (sin Lighthouse)
npm run lighthouse # Lighthouse sobre dist/: 3 corridas por página, la mejor debe dar 95 o más en las cuatro categorías
```

## Añadir un proyecto al portafolio

Crea un archivo en `src/content/proyectos/<slug>.md`. El encabezado define la tarjeta del portafolio y sus datos estructurados; el esquema completo está en `src/content.config.ts`.

```yaml
---
titulo: Mi proyecto
resumen: Qué es y para quién, en una o dos frases.
anio: 2026
categoria: Sistema web
stack: [C#, ASP.NET, SQL Server]
servicios: [desarrollo-net]
destacado: true          # aparece en la portada
casoDeEstudio: true      # genera /proyectos/<slug>/ con el texto del cuerpo
---

## Contexto
...
```

## Agregar un juego

Un juego es un proyecto con la sección `juego:`. Con solo crear `src/content/proyectos/<juego>.md` y su ícono, el sitio genera:

- su página en `/<juego>/`, con los colores de su `tema` (o los del sitio si no tiene);
- un botón por cada plataforma con enlace, en el orden del archivo;
- su lugar en `/juegos/`, en la portada y en Proyectos;
- sus datos estructurados `VideoGame` para Google y su imagen para redes (`/og/<juego>.png`).

```yaml
---
titulo: Mi Juego
resumen: Qué es el juego, en una o dos frases.
anio: 2027
categoria: Juego para PC y celular
icono: ../../assets/juegos/mi-juego.png          # cuadrado, 512×512 o más
juego:
  subtitulo: Un subtítulo corto                   # opcional
  estado: en-desarrollo                           # publicado · acceso-anticipado · en-desarrollo
  generos: [Plataformas, Acción]
  plataformas:
    - tipo: steam                                 # en desarrollo, el botón invita a agregarlo a deseados
      url: https://store.steampowered.com/app/123456/
    - tipo: google-play
      url: https://play.google.com/store/apps/details?id=com.landrews.mijuego
    - tipo: app-store
      proximamente: true                          # sin url: aparece como "próximamente"
    - tipo: web
      url: /mi-juego/jugar/                       # versión web alojada en este sitio
  precio: 0                                       # en MXN; 0 = gratis
  compras: true
  anuncios: true
  trailer: https://www.youtube.com/watch?v=...
  capturas:
    - imagen: ../../assets/juegos/mi-juego-1.png
      alt: Qué se ve en la captura
  caracteristicas:
    - icono: estrella                             # nombres en src/lib/iconos.ts
      titulo: Niveles
      texto: Una frase.
  resumenPrivacidad: Una o dos frases sobre los datos que usa.
  tema:                                         # colores del juego, entre comillas
    fondo: '#0b1026'                            # fondo y fondo2 oscuros: el texto encima es blanco
    fondo2: '#1b1446'
    acento: '#3df5ff'                           # claro: el texto de los botones es oscuro
    acento2: '#ffd34d'
---

Texto libre sobre el juego (opcional). Aparece en la sección "Sobre el juego".
```

Plataformas disponibles: `steam`, `google-play`, `app-store`, `web`, `itch`, `windows`, `macos`, `linux`.

**Política de privacidad.** Google Play y App Store la piden. Copia `src/content/privacidad/_plantilla.md` como `src/content/privacidad/<juego>.md` y se publica en `/<juego>/privacidad/`, la URL que registras en la consola de la tienda. Órbita conserva la suya en `/orbita/privacidad.html` con `privacidad:` en su Markdown.

**Versión web en este sitio.** Exporta el juego a `public/<juego>/jugar/` y apunta la plataforma `web` a `/<juego>/jugar/`. Esas páginas no pasan por las revisiones de SEO ni de HTML. GitHub Pages no permite configurar los encabezados del servidor: en Godot 4, exporta con *Thread Support* desactivado; en Unity, activa *Decompression Fallback* o desactiva la compresión. Ningún archivo puede pasar de 100 MB y el sitio completo conviene que quede debajo de 1 GB. Si el juego no cabe, publícalo en itch.io y usa la plataforma `itch`.

El nombre del archivo es la URL del juego, así que no puede ser `proyectos`, `juegos`, `sobre-mi`, `servicios`, `contacto`, `og` ni `img`. La compilación avisa si pasa.

## Archivos que no se pueden mover

| Ruta pública | Por qué |
|---|---|
| `/orbita/privacidad.html` | Política de privacidad registrada en Google Play Console |
| `/app-ads.txt` | AdMob lo busca en la raíz del dominio del desarrollador |

Viven en `public/` y se copian tal cual. `scripts/verificar-sitio.mjs` hace fallar el pipeline si alguno desaparece.

## Pipeline

| Workflow | Cuándo | Qué hace |
|---|---|---|
| `ci.yml` (Validar) | Cada pull request | Compila; revisa rutas críticas, enlaces internos, títulos, descripciones, canonical, JSON-LD y sitemap; valida el HTML; corre Lighthouse |
| `deploy.yml` (Publicar) | Cada push a `main` | Corre Validar y publica exactamente ese resultado en GitHub Pages |
| `enlaces-externos.yml` | Lunes 8:00 (CDMX) | Revisa que los enlaces a otros sitios sigan vivos |
| Dependabot | Cada semana | Propone actualizaciones de npm y de las acciones |

## Diseño

- **Estilo «Técnico»:** grafito neutro, un solo acento ámbar (`#ffb224`), esquinas rectas y rejillas con bordes compartidos. `src/styles/global.css` concentra colores, tipografía y componentes; los colores están como variables al inicio del archivo.
- **Marca:** L_Andrew_S, escrito siempre así, con mayúsculas y guiones bajos. El logo es «L_» en Geist Mono sobre un cuadro ámbar. Está en `src/components/Logo.astro`, en el favicon y en las imágenes para redes.
- **Tipografía:** Geist para textos y Geist Mono para etiquetas, menús y datos (licencia OFL). Ningún estilo cambia mayúsculas o minúsculas: el texto se ve tal como está escrito. Astro las descarga al compilar y las sirve desde el propio sitio, sin peticiones a Google Fonts.
- **Portadas de proyectos:** una captura de 1280×800 en WebP dentro de `src/assets/proyectos/`, referida con `portada:` en el Markdown del proyecto. Sin captura, la tarjeta muestra un ícono según la categoría; `tono:` (cian, ambar, verde o violeta) cambia su color.
- **Colores de cada juego:** `tema:` en su Markdown. Solo se usan en su página y su tarjeta; el resto del sitio conserva su estilo. Sin tema, usa los del sitio.

## Imágenes

- **Imágenes para redes** (`/og/*.png`, las que se ven al compartir un enlace): se generan solas al compilar, una por página y una por juego, con sus colores e ícono. El código está en `src/lib/og.ts`; el texto se dibuja con Geist, así no depende de las fuentes instaladas.
- **Favicon y logo:** `npm run imagenes` los regenera en `public/` cuando cambia la marca.

## Configuración

`src/config.ts` reúne el nombre, los perfiles y dos interruptores:

- `apoyo.buyMeACoffee`: tu usuario de Buy Me a Coffee. Con él aparece "Invítame un café" en cada juego, en `/juegos/` y en el pie. Vacío, no se muestra.
- `disponibleParaProyectos`: muestra Servicios y Contacto cuando se activa.
