---
tags:
  - enum
  - recon
  - cloud
  - osint
---
## Conceptos Clave (TL;DR)

* Las organizaciones usan proveedores cloud (AWS S3, Azure Blob, Google Cloud Storage) que, mal configurados, exponen archivos sensibles públicamente.
* Los buckets/containers se descubren por nombres predecibles (`empresa-backup`, `empresa-dev`), por referencias en el HTML/JS del sitio y por motores de búsqueda especializados.
* Un bucket con listado público o permisos de escritura es un hallazgo crítico: exfiltración de datos o, si es escribible, posible envenenamiento de contenido.
* Enumeración pasiva primero (OSINT), luego comprobación activa de permisos sólo dentro del scope autorizado.

## Herramientas Clave

* **Google Dorks**: `site:s3.amazonaws.com empresa`, `inurl:blob.core.windows.net`.
* **GrayHatWarfare**: Buscador de buckets S3/Azure públicos.
* **awscli**: Comprobar acceso/listado de buckets.
* **domain.glass / crt.sh / DNS**: Correlacionar subdominios con recursos cloud.

## Metodología Paso a Paso

### Fase 1: Descubrir referencias cloud
Buscar en el código fuente del sitio y en DNS CNAMEs que apunten a `*.s3.amazonaws.com`, `*.blob.core.windows.net`, `storage.googleapis.com`.

### Fase 2: Enumerar buckets candidatos
Generar nombres plausibles a partir del nombre de la empresa y productos; buscar en GrayHatWarfare y Google.

### Fase 3: Comprobar permisos (en scope)
Intentar listar/leer el bucket de forma anónima; documentar si permite listado o escritura.

## Cheat Sheet de Comandos

```bash
# Google dorks para recursos cloud
# site:s3.amazonaws.com <empresa>
# site:blob.core.windows.net <empresa>
# site:googleapis.com <empresa>

# Buscar CNAMEs a proveedores cloud
dig +short www.example.com CNAME

# AWS S3 — listar bucket anónimamente
aws s3 ls s3://<bucket-name> --no-sign-request
aws s3 cp s3://<bucket-name>/archivo.txt . --no-sign-request   # descargar

# Comprobar un bucket por HTTP (listado público)
curl -s https://<bucket-name>.s3.amazonaws.com/
```

## "Gotchas" y Troubleshooting

* **--no-sign-request**: Prueba acceso anónimo; si funciona, el bucket permite acceso sin autenticación (hallazgo).
* **Escritura = crítico**: Si `aws s3 cp` sube un archivo, el bucket es escribible; no modificar datos reales, solo demostrar con un PoC inocuo.
* **Nombres predecibles**: Muchos buckets usan patrones `nombre-entorno` (`acme-prod`, `acme-backups`); la enumeración por diccionario es muy efectiva.
* **Scope legal**: Confirmar que el recurso cloud pertenece al cliente y está dentro del alcance antes de interactuar.
