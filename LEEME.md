# RangerView · versión 2.0.0

Visor de mapas de campo para teléfono, tableta e iPad.
La versión se ve al final del Menú de la app.

## Qué hay en esta carpeta

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La aplicación entera (es `Rangerviewer.html` con otro nombre). |
| `sw.js` | Guarda la app para usarla sin conexión y recibe los archivos de «Compartir» en Android. |
| `manifest.webmanifest` | Permite instalar la app y que salga en «Compartir» de Android. |
| `icon-192.png`, `icon-512.png` | Iconos de la app instalada. |
| `.nojekyll` | Le dice a GitHub Pages que sirva los archivos tal cual. |

Los cinco archivos tienen que ir juntos en la misma carpeta del repositorio.

## Subirlo a GitHub Pages

1. En GitHub, crea un repositorio nuevo (o abre el que ya usas para Rangerviewer).
2. **Add file → Upload files** y arrastra todo el contenido de esta carpeta (no la carpeta en sí).
   El archivo `.nojekyll` está oculto en el Finder: pulsa ⌘ ⇧ . para verlo y arrastrarlo también.
3. **Commit changes**.
4. Si el repositorio es nuevo: **Settings → Pages → Branch: main / (root) → Save**.
5. Al cabo de un minuto, la app está en `https://<usuario>.github.io/<repositorio>/`.

## En la tablet Android

1. Abre esa dirección en Chrome.
2. Menú ⋮ → **Instalar aplicación**. Si ya estaba instalada, desinstálala antes y vuelve a instalarla.
3. Desde cualquier app: **Compartir → RangerView** con un KMZ, KML, GPX, GeoJSON o ZIP.

## Para actualizar

Cada vez que cambie `Rangerviewer.html`, súbelo de nuevo **con el nombre `index.html`**,
sustituyendo al anterior, y sube también `sw.js`.

El número de versión está en dos sitios, que deben ir siempre iguales:

- `index.html`: `var RV_VERSION='2.0.0';` (cerca del principio)
- `sw.js`: `const VERSION='2.0.0';`

Al cambiar el número en `sw.js`, las tabletas descargan la versión nueva entera
la próxima vez que abran la app con conexión.

Se numera MAYOR.MENOR.ARREGLO:
un arreglo pequeño sube el último número (2.0.1), algo nuevo sube el del medio (2.1.0)
y un cambio grande, el primero (3.0.0).
