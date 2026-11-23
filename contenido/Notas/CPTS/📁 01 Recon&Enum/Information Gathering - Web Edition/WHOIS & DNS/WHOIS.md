---
tags:
  - webapp
  - webrecon
  - osint
---
## Conceptos Clave (TL;DR)

* **WHOIS** es un protocolo de consulta (puerto 43) que devuelve información de registro de un dominio: registrante, fechas, servidores de nombres y contactos.
* Es reconocimiento pasivo: datos útiles para OSINT (correos, organización, infraestructura DNS) sin tocar los sistemas del objetivo.
* La privacidad WHOIS (redacción/GDPR) oculta muchos datos modernos, pero fechas, NS y registrador suelen seguir visibles.
* Datos históricos de WHOIS (WhoisXML, archivos) pueden revelar información previa a la aplicación de privacidad.

## Herramientas Clave

* **whois**: Cliente de línea de comandos.
* **Servicios web (who.is, ICANN Lookup)**: Consulta y datos históricos.

## Metodología Paso a Paso

### Fase 1: Consulta básica
Ejecutar `whois dominio` para obtener registrador, fechas de creación/expiración y servidores de nombres.

### Fase 2: Extraer pivotes
Anotar correos de contacto, organización, NS y rangos para correlacionar con otros activos.

### Fase 3: Datos históricos
Si la información actual está redactada, buscar registros WHOIS históricos para recuperar contactos antiguos.

## Cheat Sheet de Comandos

```bash
# Consulta WHOIS de un dominio
whois example.com

# WHOIS de una IP (revela el propietario del netblock/ASN)
whois 1.2.3.4

# Campos de interés a extraer
#   Registrar, Creation/Expiry Date
#   Name Server (NS)  -> proveedor DNS
#   Registrant Org / Emails -> OSINT y pivotes
```

## "Gotchas" y Troubleshooting

* **Privacidad/GDPR**: Muchos campos aparecen como "REDACTED FOR PRIVACY"; aun así, NS, fechas y registrador son útiles.
* **WHOIS de IP ≠ de dominio**: El WHOIS de una IP consulta al RIR (ARIN/RIPE) y da el propietario del rango, útil para delimitar netblocks de la organización.
* **Fecha de creación reciente**: Un dominio recién creado puede indicar infraestructura de phishing o entornos temporales.
