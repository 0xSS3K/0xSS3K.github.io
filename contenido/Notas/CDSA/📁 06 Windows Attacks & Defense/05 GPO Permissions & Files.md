---
tags:
  - activedirectory
  - gpo
  - detection
---
## Conceptos Clave (TL;DR)

- Una **GPO** se vincula a una OU y aplica sus settings a los objetos de esa OU (y OUs hijas).
- Problema: delegaciones que permiten a usuarios poco privilegiados (Authenticated Users, Domain Users) **editar** una GPO. Un usuario comprometido puede agregar un start-up script o una scheduled task a todos los equipos de las OUs vinculadas.
- También: si una GPO instala software o scripts desde un share con **permisos NTFS flojos**, se puede reemplazar el archivo por uno malicioso (la GPO está bien, los permisos del archivo no).

## Prevención

- Restringir quién puede modificar cada GPO (un grupo o cuenta específica), no todo Domain Admins.
- No desplegar archivos desde shares que muchos usuarios puedan modificar.
- Revisar los permisos de las GPOs de forma regular y automatizada, alertando ante desviaciones.

## Detección (logs)

- Con **Directory Service Changes auditing** habilitado, modificar una GPO genera **Event ID 5136**.
- Si un usuario que no debería poder modificar GPOs aparece ahí, es una alerta.

## Honeypot

- GPO mal configurada señuelo, solo recomendable en organizaciones maduras que puedan responder en tiempo real. Condiciones:
  - Vinculada solo a servidores no críticos.
  - Monitoreo continuo de modificaciones.
  - Si se modifica: deshabilitar al usuario y desvincular la GPO automáticamente.

```powershell
# Buscar 5136 (GPO modificada) de una GPO honeypot en los últimos 15 min y deshabilitar al autor
$TimeSpan = (Get-Date) - (New-TimeSpan -Minutes 15)
$Logs = Get-WinEvent -FilterHashtable @{LogName='Security';id=5136;StartTime=$TimeSpan} -ErrorAction SilentlyContinue |
  Where-Object {$_.Properties[8].Value -match "CN={73C66DBB-81DA-44D8-BDEF-20BA2C27056D},CN=POLICIES,CN=SYSTEM,DC=EAGLE,DC=LOCAL"}
if($Logs){
  ForEach($log in $logs){
    If((Get-ADUser -identity $log.Properties[3].Value).Enabled -eq $true){
      Disable-ADAccount -Identity $log.Properties[3].Value
    }
  }
}
# Deshabilitar al usuario genera un Event ID 4725
```

- `Properties[8]` = GPO modificada; `Properties[3]` = usuario que la modificó.
