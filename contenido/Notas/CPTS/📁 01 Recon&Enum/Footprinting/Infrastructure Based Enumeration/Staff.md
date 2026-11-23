---
tags:
  - enum
  - recon
  - osint
---
## Conceptos Clave (TL;DR)

* La enumeración de personal (staff) recopila nombres, puestos, correos y perfiles de empleados para construir listas de usuarios y vectores de ingeniería social.
* Fuentes principales: LinkedIn, la web corporativa (equipo/contacto), repositorios de código (GitHub), y documentos con metadatos.
* Permite inferir la **convención de nombres de usuario** (p.ej. `nombre.apellido`, `inicialapellido`) para password spraying y phishing dirigido.
* Los repositorios públicos pueden filtrar credenciales, claves API y nombres de host internos.

## Herramientas Clave

* **LinkedIn / theHarvester**: Recolección de nombres y correos.
* **GitHub / gitleaks / trufflehog**: Secretos filtrados en repos.
* **hunter.io**: Patrón de correos corporativos.
* **Documentos + metadatos (exiftool)**: Autores, software, rutas internas.

## Metodología Paso a Paso

### Fase 1: Recolectar identidades
Buscar empleados en LinkedIn y en la web corporativa; extraer nombre, puesto y correo.

### Fase 2: Derivar convención de usuarios
A partir de los correos conocidos, deducir el formato (`j.perez@`, `jperez@`) y generar una lista de usuarios candidatos.

### Fase 3: Revisar repos y documentos
Explorar GitHub de la organización/empleados y metadatos de documentos públicos en busca de secretos y nombres internos.

## Cheat Sheet de Comandos

```bash
# theHarvester — correos, hosts y nombres de fuentes públicas
theHarvester -d example.com -b all

# Buscar secretos en un repo clonado
trufflehog git https://github.com/org/repo
gitleaks detect -s repo/

# Metadatos de documentos descargados
exiftool documento.pdf | grep -Ei "author|creator|producer"

# Generar usuarios a partir de nombres (ejemplo con username-anarchy)
./username-anarchy -i nombres.txt
```

## "Gotchas" y Troubleshooting

* **Convención de nombres**: Un solo correo corporativo conocido revela el patrón para toda la plantilla; clave para construir la lista de spraying.
* **GitHub de empleados**: Desarrolladores suelen subir configuraciones con credenciales o endpoints internos en sus cuentas personales.
* **Metadatos**: PDFs/Office públicos exponen nombres de usuario del SO, versiones de software y rutas de red internas.
* **OSINT ≠ intrusión**: Toda esta fase es pasiva y legal, pero el uso posterior (phishing/spraying) debe estar autorizado en el scope.
