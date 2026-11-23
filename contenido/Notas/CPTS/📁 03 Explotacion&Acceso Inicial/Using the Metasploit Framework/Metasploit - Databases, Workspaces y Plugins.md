---
tags:
  - metasploit
  - enum
---
## Conceptos Clave (TL;DR)

* Metasploit integra una base de datos **PostgreSQL** que almacena hosts, servicios, credenciales, loot y resultados de escaneos, permitiendo organizar engagements grandes.
* Los **workspaces** separan datos por proyecto/objetivo, evitando mezclar información de distintos clientes o redes.
* `db_nmap` ejecuta Nmap y guarda automáticamente los resultados en la BD, consultables con `hosts`, `services` y `vulns`.
* Los **plugins** extienden MSF con funcionalidad extra (integración con Nessus, OpenVAS, etc.), cargándose en caliente dentro de msfconsole.

## Herramientas Clave

* **msfdb**: Inicializa/gestiona la base de datos PostgreSQL de Metasploit.
* **db_nmap**: Escaneo con guardado automático en la BD.
* **load / plugins**: Carga de plugins.

## Metodología Paso a Paso

### Fase 1: Inicializar la base de datos
Arrancar PostgreSQL e inicializar la BD de MSF; comprobar la conexión dentro de msfconsole con `db_status`.

### Fase 2: Organizar por workspace
Crear un workspace por objetivo y cambiar a él antes de empezar a escanear.

### Fase 3: Poblar y consultar
Usar `db_nmap` para escanear; luego consultar `hosts`, `services`, `creds` y `loot` para trabajar sobre datos centralizados.

## Cheat Sheet de Comandos

```bash
# (shell) inicializar la base de datos
sudo msfdb init
sudo systemctl start postgresql

# dentro de msfconsole
db_status                      # verificar conexión a la BD

# WORKSPACES
workspace                      # listar
workspace -a cliente_x         # añadir
workspace cliente_x            # cambiar
workspace -d cliente_x         # borrar

# ESCANEO CON GUARDADO AUTOMÁTICO
db_nmap -sV -sC -p- <TARGET_IP>

# CONSULTAR LA BD
hosts                          # hosts descubiertos
services                       # servicios/puertos
services -p 445                # filtrar por puerto
creds                          # credenciales capturadas
loot                           # archivos/datos saqueados
vulns                          # vulnerabilidades asociadas

# PLUGINS
load nessus                    # cargar plugin
```

## "Gotchas" y Troubleshooting

* **db_status "no connection"**: Arrancar PostgreSQL (`systemctl start postgresql`) y `msfdb init`; sin BD se pierden hosts/creds entre sesiones.
* **Workspaces por cliente**: Imprescindible en reales para no mezclar datos; `workspace -a` antes de cada engagement.
* **hosts/services -R**: La opción `-R` fija los resultados como RHOSTS del módulo activo, encadenando enumeración y explotación.
* **Loot y creds**: Muchos módulos post guardan automáticamente en `loot`/`creds`; revisarlos tras cada ejecución.
