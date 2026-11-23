---
tags:
  - enum
  - methodology
  - recon
---
## Conceptos Clave (TL;DR)

* La enumeración es un proceso **iterativo y sistemático**: no es "lanzar herramientas", sino hacerse las preguntas correctas sobre qué hay, qué ofrece y por qué está ahí.
* Principios clave: (1) hay más de lo que se ve a primera vista, (2) distinguir entre lo que la empresa *expone* y lo que *oculta*, (3) la información se obtiene por capas.
* La metodología de HTB organiza la enumeración en **capas** concéntricas, de lo externo a lo interno.
* No se avanza a explotación hasta haber enumerado exhaustivamente cada capa alcanzable.

## Herramientas Clave

* **Depende de la capa**: DNS/WHOIS (dominio), nmap (servicios), scripts NSE (procesos), cada protocolo tiene sus herramientas (ver notas de Host Based Enumeration).

## Metodología Paso a Paso

### Las 6 capas de enumeración
1. **Internet Presence**: Identificar la presencia en Internet y la superficie de ataque (dominios, subdominios, netblocks, ASN, cloud).
2. **Gateway**: Entender cómo está protegido el objetivo (firewalls, IDS/IPS, proxies).
3. **Accessible Services**: Servicios accesibles, su propósito y versión.
4. **Processes**: Procesos/flujos de datos detrás de los servicios; qué y con quién se comunican.
5. **Privileges**: Permisos, usuarios y grupos relevantes a los servicios.
6. **OS Setup**: Configuración interna del sistema, nivel de hardening, tipo de administración.

### Flujo de trabajo
Enumerar cada capa, documentar hallazgos, y usar la información de una capa para profundizar en la siguiente. Repetir tras cada nuevo acceso.

## Cheat Sheet de Comandos

```text
# Preguntas guía por capa
Internet Presence -> ¿Qué dominios/subdominios/IPs/ASN posee la organización?
Gateway           -> ¿Qué me separa de los servicios? ¿Hay filtrado?
Services          -> ¿Qué servicios corren? ¿Versión? ¿Config por defecto?
Processes         -> ¿Qué hace el servicio? ¿De qué depende? ¿Con quién habla?
Privileges        -> ¿Qué usuarios/permisos intervienen? ¿Hay cuentas de servicio?
OS Setup          -> ¿Cómo está configurado y administrado el sistema?
```

## "Gotchas" y Troubleshooting

* **No saltarse capas**: Ir directo a explotar sin enumerar procesos/privilegios suele llevar a callejones sin salida o a perder vectores más sencillos.
* **Documentar en el momento**: Cada hallazgo (versión, usuario, subdominio) puede ser la clave en una fase posterior; registrarlo al instante.
* **Iterar**: Cada credencial o acceso nuevo reabre todas las capas desde una nueva posición (p.ej. enumeración interna tras un foothold).
