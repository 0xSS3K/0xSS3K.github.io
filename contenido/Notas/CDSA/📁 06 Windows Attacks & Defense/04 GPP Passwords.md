---
tags:
  - activedirectory
  - gpp
  - sysvol
  - credentials
---
## Conceptos Clave (TL;DR)

- **SYSVOL** es un share en todos los DCs con las GPOs (`\\<DOMAIN>\SYSVOL\<DOMAIN>\Policies\`), accesible por todos los Authenticated Users.
- **Group Policy Preferences (GPP)** permitía guardar credenciales en XML con la propiedad `cpassword`, cifrada con una **clave AES pública** (Microsoft la publicó en MSDN), así que cualquiera la descifra.

## Herramientas Clave

| Herramienta | Uso |
|---|---|
| Get-GPPPassword (PowerSploit) | Parsea los XML de Policies y descifra los `cpassword` |

## Cheat Sheet de Comandos

```powershell
Import-Module .\Get-GPPPassword.ps1
Get-GPPPassword
```

## Prevención

- Parche **KB2962486** (2014): impide cachear nuevas credenciales en GPP.
- El parche **no borra** las credenciales ya existentes: entornos creados antes de 2014 siguen expuestos. Revisar SYSVOL de forma continua.

## Detección (logs)

- Auditar el acceso al archivo XML: **Event ID 4663** (es realista si es un XML señuelo que nadie debería tocar).
- Logins del usuario expuesto: **4624** (éxito), **4625** (fallo) o **4768** (TGT). Útil correlacionar con la máquina de origen (raro que una cuenta de servicio se loguee desde una workstation).

## Honeypot

- Cuenta de servicio semi-privilegiada con un **password incorrecto** en el XML. El último cambio de password de la cuenta debe ser **anterior** a la última modificación del archivo. Programar una tarea dummy para que tenga logins recientes.
- Password falsa -> se esperan fallos: **4625**, **4771**, **4776**.
