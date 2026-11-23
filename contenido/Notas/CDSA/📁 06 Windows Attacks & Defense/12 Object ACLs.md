---
tags:
  - activedirectory
  - acl
  - bloodhound
---
## Conceptos Clave (TL;DR)

- Una **ACL** es una lista de **ACEs**; cada ACE define un trustee y su tipo de acceso sobre un objeto.
- Delegaciones mal hechas dan a usuarios no privilegiados derechos abusables: reset de password, modificar membresía de grupos, borrar objetos.
- Casos reales típicos: todos los Domain Users como admin de todos los servidores; everyone puede modificar todos los objetos; todos pueden leer las passwords de **LAPS**.

## Herramientas Clave

| Herramienta | Uso |
|---|---|
| SharpHound | Recolecta datos (`-c All`) |
| BloodHound | Grafica relaciones y rutas de escalada |
| ADACLScanner | Reportes de DACLs y SACLs |

## Cheat Sheet de Comandos

```powershell
# Recolectar todo para BloodHound
.\SharpHound.exe -c All
# Cargar el ZIP en BloodHound y buscar rutas desde el usuario comprometido (bob)
```

## Ejemplos de abuso

- **Full rights sobre un usuario (Anni)**: agregarle un SPN y Kerberoastear, o resetear su password y loguearse como ella (heredando sus privilegios).
- **Full control sobre un computer object**: leer la password de LAPS, o abusar de **Resource-Based Delegation** para autenticarse como cualquiera en ese servidor (más grave si está trusted for Unconstrained Delegation).

## Prevención

- Assessments continuos, educar a los privilegiados y automatizar la gestión de accesos (sin edición manual).

## Detección (logs)

- **4738** (usuario modificado): no dice qué propiedad cambió (ej. el SPN agregado), pero permite ver si un usuario no "adminxxxx" hace cambios privilegiados.
- Reset de password vía ACL: **4724**.
- Modificar un computer object: **4742** (también limitado).

## Honeypot

- Asignar ACLs altas a una cuenta señuelo (con password falsa expuesta), para incitar al atacante.
- Cuenta que "everyone" pueda modificar: cualquier **4738** sobre ella es malicioso.
