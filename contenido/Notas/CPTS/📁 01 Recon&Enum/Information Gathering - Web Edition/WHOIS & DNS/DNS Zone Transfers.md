---
tags:
  - webapp
  - webrecon
  - dns
---
## Conceptos Clave (TL;DR)

* Una **transferencia de zona (AXFR)** es el mecanismo legítimo para replicar registros DNS entre un servidor primario y sus secundarios.
* Si el servidor autoritativo está mal configurado y permite AXFR a cualquiera, un atacante descarga **toda la zona**: todos los subdominios y registros de una sola vez.
* Es uno de los hallazgos más valiosos en web recon: revela hosts internos, entornos (dev/staging), servicios y mapea la infraestructura sin fuzzing.
* La comprobación es rápida y pasiva; siempre vale la pena intentarla contra cada NS del dominio.

## Herramientas Clave

* **dig axfr**: Solicitud de transferencia de zona.
* **host -l / fierce / dnsrecon**: Automatizan la prueba contra todos los NS.

## Metodología Paso a Paso

### Fase 1: Obtener los servidores de nombres
Listar los registros NS del dominio objetivo.

### Fase 2: Intentar AXFR contra cada NS
Solicitar la transferencia de zona a cada servidor de nombres; basta con que uno lo permita.

### Fase 3: Explotar los datos
Extraer todos los subdominios/registros obtenidos y usarlos como nuevos objetivos.

## Cheat Sheet de Comandos

```bash
# 1) Obtener los NS del dominio
dig ns example.com +short

# 2) Intentar la transferencia de zona contra un NS concreto
dig axfr example.com @ns1.example.com

# Alternativas automatizadas
host -l example.com ns1.example.com
dnsrecon -d example.com -t axfr
fierce --domain example.com
```

## "Gotchas" y Troubleshooting

* **Probar todos los NS**: La configuración puede variar entre servidores; uno secundario puede permitir AXFR aunque el primario no.
* **"Transfer failed"**: Mensaje normal cuando está bien configurado; no es un error de tu comando sino la defensa funcionando.
* **Oro puro**: Un AXFR exitoso sustituye horas de subdomain bruteforcing; revisa entornos `dev.`, `staging.`, `vpn.`, `mail.` entre los resultados.
