---
tags:
  - splunk
  - sysmon
---
## Conceptos Clave (TL;DR)

- Las **Splunk Apps** son paquetes de conocimiento preconstruidos (inputs, dashboards, alertas, reportes) que se descargan de **Splunkbase**.
- Hay que considerar el volumen de datos, el hardware y las licencias (algunas son premium y consumen recursos).
- En el módulo se usa la **Sysmon App for Splunk** (Mike Haag).

## Metodología Paso a Paso

1. Crear una cuenta en splunkbase.splunk.com y descargar la Sysmon App for Splunk.
2. Apps -> Manage Apps -> **Install app from file**.
3. Ajustar la **macro** de la app para que apunte a los datos: Settings -> Advanced search -> Search macros -> por ejemplo `index="main" sourcetype="WinEventLog:Sysmon"`.
4. Abrir la app -> pestaña (File Activity, Network Activity, Reports) -> time picker en **All time** -> Submit.
5. Si un panel sale vacío: **Edit** -> editar la búsqueda del panel -> corregir los nombres de campo -> Apply.

## "Gotchas" y Troubleshooting

- Los eventos Sysmon 11 del lab **no tienen** el campo `Computer`; se llama `ComputerName`. Reemplazarlo en las búsquedas de la app.
- La misma corrección aplica a los reportes ("Net - net view") y a Network Connections: revisar qué campos existen en los eventos y adaptar la SPL.
