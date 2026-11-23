---
tags:
  - methodology
  - pentest
---
## Conceptos Clave (TL;DR)

* Tras el pre-engagement, el trabajo técnico fluye por fases encadenadas donde la salida de una alimenta la siguiente.
* **Information Gathering** → **Vulnerability Assessment** → **Exploitation** → **Post-Exploitation** → **Lateral Movement**, cerrando con **PoC** y **Post-Engagement**.
* Es un ciclo **iterativo**: cada nuevo acceso (host/credencial) reinicia la enumeración desde esa posición.
* Documentar continuamente (comandos, evidencias, timestamps) es parte de cada fase, no algo del final.

## Herramientas Clave

* **Por fase**: recon (nmap, OSINT), assessment (nessus/manual), exploitation (exploits/metasploit), post-ex (mimikatz, enum), pivoting (chisel/ligolo).

## Metodología Paso a Paso

### Information Gathering
Recon pasivo (OSINT, DNS, cert transparency) y activo (escaneo de puertos/servicios) para mapear la superficie de ataque.

### Vulnerability Assessment
Correlacionar versiones/config con vulnerabilidades y priorizar vectores (manual + escáneres).

### Exploitation
Explotar el vector elegido para obtener acceso inicial (foothold), con cuidado de no tumbar servicios.

### Post-Exploitation
Escalar privilegios, enumerar el host, saquear credenciales y datos, establecer persistencia si está en scope.

### Lateral Movement
Usar credenciales/accesos para pivotar a otros sistemas y repetir el ciclo hacia el objetivo.

### Proof-of-Concept & Post-Engagement
Documentar la cadena de explotación con evidencias reproducibles; entregar reporte, limpiar artefactos y ofrecer re-test.

## Cheat Sheet de Comandos

```text
# El ciclo iterativo (por cada nuevo acceso)
Enumerar -> Identificar vector -> Explotar -> Escalar/saquear -> Pivotar -> (repetir)

# Qué documentar en cada paso
- Comando exacto ejecutado y su salida
- Timestamp y host/usuario desde el que se ejecuta
- Capturas/evidencias de cada hallazgo
- Credenciales/hashes obtenidos y dónde

# Limpieza (post-engagement)
- Eliminar shells, binarios subidos, reglas (portproxy/túneles)
- Revertir cambios de config / cuentas creadas
- Confirmar con el cliente la restauración del estado
```

## "Gotchas" y Troubleshooting

* **Iterar, no lineal**: Volver atrás a enumerar tras cada foothold suele revelar el camino real; no fijarse en un único vector.
* **Documentar en el momento**: Reconstruir comandos/evidencias al final lleva a errores y omisiones en el reporte.
* **Impacto controlado**: En post-explotación, medir el impacto (datos accesibles) sin causar daño ni exfiltrar datos reales fuera de lo acordado.
* **Limpieza = profesionalismo**: Dejar artefactos (shells, cuentas, túneles) es un riesgo de seguridad y mala praxis; limpiar todo y documentarlo.
