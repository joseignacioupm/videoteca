# Videoteca: puesta en marcha

La app es una página web estática (sin servidor propio) que habla directamente con tu Nextcloud por WebDAV. Hay que hacer tres cosas una sola vez.

## 1. Publicar la app en tu dominio (gratis, con GitHub Pages)

1. Crea una cuenta en github.com, si no tienes.
2. Crea un repositorio público llamado `videoteca` y sube **todos** los archivos de esta carpeta (menos este LEEME si quieres): `index.html`, `sw.js`, `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png`.
3. En el repositorio: **Settings → Pages → Branch: main / (root) → Save**.
4. En **Custom domain** escribe `pelis.diazdevillafranca.es` y guarda.
5. En OVHcloud, zona DNS de `diazdevillafranca.es`, añade un registro **CNAME**: subdominio `pelis` → `TU_USUARIO_DE_GITHUB.github.io.`
6. Cuando GitHub lo verifique (minutos u horas), marca **Enforce HTTPS**.

La app quedará en `https://pelis.diazdevillafranca.es`. El código no contiene ninguna contraseña: tus datos de acceso solo se guardan en el navegador de cada dispositivo.

## 2. Autorizar la app en Nextcloud

1. En `https://nube.diazdevillafranca.es`: **Aplicaciones → buscar "WebAppPassword" → Descargar y activar**.
2. **Ajustes de administración → WebAppPassword**. Añade `https://pelis.diazdevillafranca.es` en los dos campos de orígenes permitidos: **WebDAV/CalDAV** y **Files sharing**. Guarda.
3. **Ajustes personales → Seguridad → Crear nueva contraseña de aplicación**, con el nombre `Videoteca`. Copia la contraseña que te da (solo se muestra una vez).

## 3. Conectar

Abre la app, rellena usuario, contraseña de aplicación y carpeta (por defecto `/Películas`) y pulsa **Conectar**. La app comprueba cada paso y te dice cuál falla.

Opcional: crea una clave gratuita en themoviedb.org (Ajustes → API) y pégala en "Clave de TMDB" para tener carátulas, sinopsis y géneros en español.

En el móvil Android: abre la app en Chrome → menú ⋮ → **Añadir a pantalla de inicio**. Se abrirá a pantalla completa, como una app.

## Cómo organizar las películas

- Vale cualquier estructura dentro de la carpeta: archivos sueltos o una subcarpeta por película.
- El nombre ideal es `Título (Año).mkv`. La app entiende también nombres "sucios" como `Titulo.2019.1080p.BluRay.x264.mkv`, y si el archivo se llama `movie.mp4` usa el nombre de la carpeta.
- Subtítulos: un `.srt` o `.vtt` con el mismo nombre que el vídeo (por ejemplo `Título (Año).es.srt`) aparece solo en el reproductor.
- Si una ficha sale mal, abre la película → **Corregir ficha**.

## Qué guarda y dónde

- `/.videoteca.json` dentro de tu carpeta de películas: fichas, vistas, favoritas y por dónde vas. Así se comparte entre todos tus dispositivos. Está oculto en la web de Nextcloud.
- En cada navegador: la dirección, el usuario y la contraseña de aplicación. **Desconectar este dispositivo** (en Ajustes) los borra.
- Si pierdes un dispositivo, revoca la contraseña de aplicación en Nextcloud → Seguridad.

## Reproducción

- **Dentro de la app**: el vídeo se pide por WebDAV con tu contraseña de aplicación; permite avanzar y retroceder.
- Si falla, la app crea un **enlace compartido de solo lectura que caduca en dos días** y lo reproduce con él.
- El navegador no reproduce todos los formatos: MKV con audio DTS/AC3 o vídeo HEVC suelen fallar. Para esos, **Abrir en VLC** (Android) o **Copiar enlace** y pegarlo en VLC (Medio → Abrir ubicación de red).
