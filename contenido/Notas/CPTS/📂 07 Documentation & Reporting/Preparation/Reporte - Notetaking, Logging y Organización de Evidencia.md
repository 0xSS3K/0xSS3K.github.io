---
tags:
  - report
  - method
---
## Conceptos Clave (TL;DR)

- Las notas y los logs son el insumo crudo del reporte final (que normalmente es lo único que ve el cliente); deben ser exhaustivos y verificables ante cualquier pregunta del cliente (ej. "¿escaneaste el host X el día Y?").
- Estructura mínima recomendada de notas por proyecto: Attack Path, Credentials, Findings, Vulnerability Scan Research, Service Enumeration Research, Web Application Research, AD Enumeration Research, OSINT, Administrative Information, Scoping Information, Activity Log, Payload Log.
- El logging de terminal (Tmux) es el respaldo crudo cuando las notas tienen huecos; cualquier cambio en el sistema del cliente (cuentas, configuraciones, payloads) debe quedar documentado con timestamp, host, ruta y hash, y requiere aprobación previa por escrito.
- Al presentar evidencia: preferir texto/output de terminal sobre screenshots (más fácil de redactar y reproducir), redactar credenciales/PII siempre, y nunca alterar el output original (usar `<SNIP>` para recortar, nunca para modificar).

## Herramientas Clave

| Herramienta | Propósito en este contexto |
|---|---|
| Obsidian | Notetaking local en Markdown; se integra con la estructura de carpetas del proyecto. |
| Outline | Notetaking en la nube (tiene versión self-hosted). |
| Tmux + tmux-logging | Plugin que guarda en un log todo lo escrito y mostrado en un pane de Tmux. |
| TPM (Tmux Plugin Manager) | Gestor de plugins para Tmux, requisito para instalar `tmux-logging`. |
| tmux-resurrect | Restaura sesiones/panes/programas en ejecución tras reiniciar el host. |
| tmux-sessionist / tmux-pain-control | Gestión avanzada de sesiones y navegación entre panes. |
| Aquatone / EyeWitness | Screenshot masivo de aplicaciones web descubiertas (útil tras subdomain brute-forcing). |
| Greenshot | Captura/edición de screenshots (cuidado: su pixelado/blur NO es seguro para redactar). |
| Unredacter | Herramienta que puede revertir pixelado/blur — referenciada como riesgo, no como herramienta a usar para redactar. |
| Nmap / Masscan / Rumble | Generan exports que se archivan en `Scans/Service`. |
| BloodHound / PowerView / ADRecon / PingCastle / Snaffler / Impacket / CrackMapExec | Generan logs/JSON/CSV que se archivan en `Scans/AD Enumeration`. |
| ZAP / Burp | Generan state files que se archivan en `Scans/Web`. |

## Metodología Paso a Paso

**Fase 1 — Setup inicial (antes de empezar a enumerar)**
Preparar la estructura de carpetas y el entorno de logging antes de tocar el target, para no perder evidencia desde el primer comando.
1. Crear la estructura de carpetas del proyecto (Admin, Deliverables, Evidence, Notes, Scans, Retest, etc.).
2. Configurar Tmux + plugin de logging + `history-limit` alto (para no perder scrollback si hay que loggear en retrospectiva).
3. Levantar la herramienta de notetaking (Obsidian/Outline) apuntando a la misma estructura de carpetas.

**Fase 2 — Durante el engagement (enumeración/explotación)**
Ir documentando en tiempo real para no depender solo de la memoria al final.
1. Activar logging de Tmux al iniciar cada sesión/pane relevante.
2. Volcar credenciales obtenidas inmediatamente en la nota "Credentials".
3. Registrar cada payload usado: host, ruta, hash del archivo, y si fue limpiado o queda pendiente de limpieza.
4. Si se crea una cuenta o se modifica una configuración: registrar IP/hostname, timestamp, descripción del cambio, ubicación del cambio, servicio/app afectada y credenciales de la cuenta creada — siempre con aprobación previa del cliente.
5. Anotar intentos fallidos de explotación (sirven de evidencia de "thoroughness" y para narrativas cuando hay pocos findings).

**Fase 3 — Captura de evidencia**
Cada finding necesita evidencia reproducible y limpia para el reporte.
1. Preferir output de terminal en texto plano sobre screenshots siempre que sea posible.
2. Resaltar (color-coding) el comando ejecutado y la parte relevante del output.
3. Recortar output irrelevante marcando el corte con `<SNIP>` (nunca alterar el contenido real).
4. Redactar credenciales/hashes/PII antes de incluir cualquier evidencia en el reporte.
5. Para screenshots: anotar con cajas/flechas, recortar al contenido relevante, incluir la barra de direcciones si aplica.

**Fase 4 — Cierre / Qué NO archivar**
Evitar riesgos legales y de cumplimiento al manejar datos del cliente.
1. No extraer ni almacenar PII sin redactar, datos potencialmente criminales o información legalmente "discoverable".
2. Si se halla un share con datos sensibles, capturar solo el listado del directorio (nombres de archivo), no el contenido.
3. Mantener carpeta `Retest` separada si se debe volver a validar findings tras la remediación.

## Cheat Sheet de Comandos

```bash
# Clonar el Tmux Plugin Manager (TPM) en el home del usuario
git clone https://github.com/tmux-plugins/tpm ~/.tmux/plugins/tpm

# Crear el archivo de configuración de Tmux
touch ~/.tmux.conf
```

```bash
# Contenido a colocar dentro de ~/.tmux.conf
# Lista de plugins a cargar
set -g @plugin 'tmux-plugins/tpm'
set -g @plugin 'tmux-plugins/tmux-sensible'
set -g @plugin 'tmux-plugins/tmux-logging'

# Aumenta el buffer de scrollback (evita perder datos en logging retroactivo)
set -g history-limit 50000

# Inicializa el TPM (debe quedar siempre al final del archivo)
run '~/.tmux/plugins/tpm/tpm'
```

```bash
# Recargar la configuración de Tmux sin reiniciar la sesión
tmux source ~/.tmux.conf

# Iniciar una nueva sesión de Tmux con nombre identificable
tmux new -s setup
```

```bash
# --- Atajos de teclado dentro de una sesión Tmux (prefix por defecto = Ctrl+B) ---

# Instalar/actualizar plugins de TPM
# prefix + Shift + I

# Iniciar / detener logging de la sesión o pane actual
# prefix + Shift + P
# (el archivo de log solo se escribe al detener el logging o cerrar la sesión)

# Logging retroactivo de todo el pane actual (limitado por history-limit)
# prefix + Alt + Shift + P

# Capturar (screen-capture) el pane actual a un archivo limpio
# prefix + Alt + P

# Dividir panes: vertical
# prefix + Shift + %
# Dividir panes: horizontal
# prefix + Shift + "

# Moverse entre panes
# prefix + O

# Limpiar el historial del pane
# prefix + Alt + C
```

```bash
# Crear la estructura base de carpetas del proyecto (ajustar nombre de cliente/proyecto)
mkdir -p <PROJECT_NAME>/{Admin,Deliverables,Evidence/{Findings,Scans/{Vuln,Service,Web,'AD Enumeration'},Notes,OSINT,Wireless,'Logging output','Misc Files'},Retest}

# Verificar visualmente la estructura creada
tree <PROJECT_NAME>/
```

```bash
# Conexión RDP para acceder a una máquina de laboratorio/objetivo vía RDP
xfreerdp /v:<TARGET_IP> /u:<USER> /p:<PASSWORD>
```

## Gotchas y Troubleshooting

- El log de `tmux-logging` **no se escribe en tiempo real**: solo se popula al detener el logging o al salir/matar la sesión. Si el sistema se cae antes, se pierde el log.
- El logging retroactivo (`prefix + Alt + Shift + P`) depende del `history-limit` de Tmux. Si quedó en el valor por defecto, es muy probable que se pierda información de etapas tempranas del assessment — por eso configurar `history-limit 50000` (o más) desde el inicio.
- Al copiar texto de un pane dividido (split), Tmux puede arrastrar también texto del otro pane, generando output sucio. Usar la captura de pane (`prefix + Alt + P`) en vez de copy/paste manual cuando se trabaje con paneles divididos (ej. Responder en un pane, ntlmrelayx.py en otro).
- **Redacción de screenshots:** pixelado/blur (ej. con Greenshot) NO es seguro — puede revertirse con herramientas como Unredacter. Usar siempre barras sólidas/cajas opacas editadas directamente en la imagen, nunca un "shape" agregado en MS Word (se puede eliminar fácilmente por quien tenga el documento).
- Para contenido publicado en web, no redactar con técnicas CSS/HTML (texto negro sobre fondo negro): el texto puede revelarse seleccionándolo o viendo el código fuente.
- Al redactar hashes de contraseñas en evidencia, no es necesario tapar todo: dejar visibles los primeros y últimos 3-4 caracteres para demostrar que efectivamente había un hash.
- Al pegar comandos/texto desde fuentes con formato enriquecido (Word, etc.) hacia el reporte o hacia la terminal, pueden colarse caracteres no-UTF8 (comillas/apóstrofes "inteligentes"), lo que rompe el comando cuando el cliente intenta reproducirlo. Despojar el formato antes de pegar.
- Distinguir notetaking **local vs. cloud** antes de elegir herramienta: para CTFs/labs/Academy una solución cloud es aceptable, pero en engagements reales con datos del cliente se debe validar contra la política/contrato de la empresa (Obsidian = local; Outline = cloud o self-hosted; ambos exportan a Markdown).
- Cualquier creación de cuentas o cambio de configuración en el entorno del cliente requiere **aprobación previa por escrito**; el umbral de tolerancia ante posibles caídas de disponibilidad normalmente se acuerda en la kickoff call.
- Nunca extraer/almacenar PII sin redactar, datos potencialmente criminales o información "legalmente discoverable" — puede generar obligaciones de cumplimiento (ej. GDPR) para el tester y la empresa.
- Si se halla un compartido de red con archivos sensibles, basta con capturar el listado del directorio (nombres de archivo) — no abrir y capturar el contenido de cada archivo.