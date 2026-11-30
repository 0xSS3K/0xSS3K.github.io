# Cómo publicar en el blog

Esta carpeta (`hacking/Blog/contenido/`) es el contenido del blog. Lo que pongas en `Posts/` o `Notas/` queda **público en el sitio**. El resto del vault no se publica.

Lo que escribas aquí se publica solo en https://0xss3k.github.io unos 5 minutos después de que dejes de escribir.

## Dónde va cada cosa

| Quiero escribir | Carpeta | Plantilla | Aparece en |
| --- | --- | --- | --- |
| Algo que aún no quiero publicar | `00 Borradores/` | cualquiera | En ningún lado, solo en este PC |
| Write-up de una máquina | `Posts/Write-ups/` | Write-up | `/posts` |
| Metodología o guía | `Posts/Metodologías/` | Metodología | `/posts` |
| Artículo general | `Posts/Artículos/` | Artículo | `/posts` |
| Apunte de un ramo | `Notas/Redes/S2 AAY1103 …/` | Nota | La página de ese ramo en la malla |
| Apunte de la CPTS | `Notas/CPTS/…` | Nota | `/certs/cpts` |

Las subcarpetas dentro de un ramo o de CPTS se convierten en secciones del índice.

## Flujo recomendado

1. Crea la nota en `00 Borradores/` e inserta la plantilla (`Alt + T`).
2. Escríbela con calma: esa carpeta nunca sale de este PC.
3. Cuando esté lista, arrástrala a su carpeta de destino.
4. Espera unos 5 minutos sin editar. El plugin Git la sube a GitHub y GitHub Actions actualiza el sitio 1 o 2 minutos después.

## Reglas por tipo de nota

**Posts:** la propiedad `date` es obligatoria. Sin una fecha válida, el post no aparece (la plantilla ya la trae). `title` es opcional: si falta, se usa el nombre del archivo. Rellena `description`, porque es lo que se ve en los listados y en Google.

El nombre del archivo define la URL: `htb-browsed.md` queda en `/posts/htb-browsed`. Cambiarlo después rompe los enlaces que ya hayas compartido.

La carpeta define la categoría: no hace falta poner la etiqueta `writeup` o `metodologia`.

**Notas:** no necesitan propiedades. El título sale del nombre del archivo.

**Imágenes:** pégalas directamente; se guardan junto a la nota y se publican solas.

**PDF:** arrastra el PDF junto a la nota y escribe `![[archivo.pdf]]` en una línea propia. En el blog se muestra con un visor (páginas, zoom, descarga y pantalla completa). Con `![[archivo.pdf|Título]]` cambias el nombre que aparece en la barra del visor.

**Video:** dos opciones.

- *Subido al blog* (videos cortos): comprímelo primero con `scripts/optimizar-video.sh grabacion.mkv "contenido/Posts/Artículos/mi-video.mp4"` (desde la raíz del repo). Deja el `.mp4` y un poster `.jpg` con el mismo nombre junto a la nota y escribe `![[mi-video.mp4]]` o `![[mi-video.mp4|Título]]` en una línea propia. Si además hay un `mi-video.vtt`, se usa como subtítulos. **GitHub rechaza archivos de más de 100 MB** y un push fallido frena todas las publicaciones; el script avisa antes.
- *YouTube* (videos largos; súbelo como "No listado" si no quieres que aparezca en tu canal): pega `![Título](https://www.youtube.com/watch?v=…)`. El blog muestra solo la miniatura y carga el reproductor (sin cookies) al hacer clic. Acepta `&t=90` para empezar en un segundo dado.

**Enlaces:** `[[Nombre de la nota]]` funciona entre notas y posts. Los callouts `> [!note]` también se ven en el blog.

## Antes de publicar

Todo lo que esté en `Posts/` o `Notas/` se puede leer en el sitio. Nunca publiques credenciales, IPs o datos de objetivos reales, ni write-ups de máquinas activas.

Arrastrar una nota privada a `Posts/` o `Notas/` la publica. Si enlazas una nota privada desde una pública, su nombre se ve como texto en el blog.

Para despublicar algo sin borrarlo, agrega `draft: true` a sus propiedades o devuélvelo a `00 Borradores/`.

## Si algo no aparece

- Revisa que el plugin Git no muestre errores (abajo a la derecha).
- Mira las compilaciones en https://github.com/0xSS3K/0xSS3K.github.io/actions. Si una falla, el sitio sigue con la versión anterior.
- La causa más común es una nota con las propiedades mal escritas, por ejemplo unas comillas sin cerrar. El error nombra el archivo. Mientras no la corrijas, ninguna nota nueva se publica.

## Agregar una sección nueva

Crea la carpeta en `Notas/` (por ejemplo `Notas/BSCP/`) y aparecerá en `/certs`. Para ponerle nombre completo y descripción, agrega una entrada a `CERTS` en `src/config.ts`.
