---
tags:
  - enum
  - methodology
---
## Conceptos Clave (TL;DR)

* Atacar servicios comunes no es memorizar exploits sino entender el **propósito** del servicio y cómo su mala configuración rompe la confidencialidad, integridad o disponibilidad.
* Las vías de ataque recurrentes son tres: **misconfiguraciones** (acceso anónimo, permisos laxos), **credenciales débiles/por defecto** y **vulnerabilidades conocidas** (CVEs).
* Casi siempre hay **información sensible** accesible (archivos en shares, configs, correos, bases de datos) que permite pivotar aunque no haya un RCE directo.
* La metodología es constante entre servicios: interactuar → enumerar config/permisos → buscar credenciales/datos → explotar misconfig o CVE.

## Herramientas Clave

* **Clientes de cada servicio** (smbclient, ftp, mysql, evil-winrm, etc.) para interacción directa.
* **nmap -sC -sV** y scripts NSE para detectar misconfiguraciones.

## Metodología Paso a Paso

### Fase 1: Entender el servicio
Antes de atacar, preguntarse para qué sirve el servicio, qué datos maneja y cómo debería estar protegido.

### Fase 2: Buscar misconfiguraciones
Comprobar acceso anónimo/nulo, permisos de escritura, cifrado ausente, exposición de paneles y credenciales por defecto.

### Fase 3: Encontrar información sensible
Revisar shares, home dirs, archivos de configuración, backups, historiales y correos en busca de credenciales o datos que permitan pivotar.

## Cheat Sheet de Comandos

```bash
# Misconfiguraciones típicas a comprobar por servicio
# FTP/SMB  -> acceso anónimo / null session, shares escribibles
smbclient -N -L //<IP>
ftp <IP>        # user: anonymous

# Servicios  -> credenciales por defecto (admin/admin, sa/'', root/root)

# Búsqueda de información sensible una vez dentro
grep -rniE "password|passwd|secret|api[_-]?key" /ruta/ 2>/dev/null
find / -name "*.config" -o -name "*.bak" -o -name "id_rsa" 2>/dev/null
```

## "Gotchas" y Troubleshooting

* **Misconfig > exploit**: En engagements reales, el acceso suele venir de una share abierta o una credencial por defecto, no de un 0day.
* **Credenciales reutilizadas**: Una credencial hallada en un servicio suele valer en otros (password reuse) — probar lateralmente.
* **Datos = pivote**: Aunque un servicio no sea "explotable", la información que expone (correos, configs) habilita el siguiente paso.
* **CIA**: Evaluar el impacto en términos de Confidencialidad/Integridad/Disponibilidad ayuda a priorizar y a redactar el hallazgo.
