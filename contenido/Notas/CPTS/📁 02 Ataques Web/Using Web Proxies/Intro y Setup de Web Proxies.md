---
tags:
  - webapp
  - burp
  - zap
  - proxy
---
## Conceptos Clave (TL;DR)

* Un **web proxy** se sitúa entre el navegador y la aplicación, permitiendo interceptar, inspeccionar y modificar el tráfico HTTP/S en ambos sentidos.
* Las dos herramientas estándar son **Burp Suite** y **OWASP ZAP**; cubren interceptación, repetición, fuzzing, decodificación y scanning.
* Setup: configurar el navegador para enviar el tráfico al proxy (127.0.0.1:8080) e instalar el **certificado CA** del proxy para interceptar HTTPS sin errores.
* Usar un navegador/perfil dedicado (o FoxyProxy) evita romper la navegación normal y mantiene aislado el tráfico de pentest.

## Herramientas Clave

* **Burp Suite (Community/Pro)**: Proxy + Repeater + Intruder + Decoder + Scanner.
* **OWASP ZAP**: Equivalente open-source (Fuzzer, Scanner).
* **FoxyProxy**: Extensión para alternar el proxy en el navegador.

## Metodología Paso a Paso

### Fase 1: Configurar el proxy del navegador
Apuntar el navegador (o FoxyProxy) a 127.0.0.1:8080 para que todo el tráfico pase por Burp/ZAP.

### Fase 2: Instalar el certificado CA
Exportar el CA del proxy e importarlo como autoridad de confianza en el navegador para interceptar HTTPS sin advertencias.

### Fase 3: Verificar interceptación
Navegar a la app y comprobar en el proxy que las peticiones aparecen y se pueden interceptar/modificar.

## Cheat Sheet de Comandos

```text
# Burp: proxy por defecto
127.0.0.1:8080   (Proxy > Options > Proxy Listeners)

# Certificado CA de Burp
#   Visitar http://burp -> "CA Certificate" -> descargar cacert.der
#   Firefox: Preferences > Certificates > Import > Trust for websites

# ZAP: proxy por defecto
127.0.0.1:8080   (Tools > Options > Local Proxies)
# ZAP CA: Options > Dynamic SSL Certificates > Save -> importar en el navegador

# FoxyProxy: añadir perfil -> 127.0.0.1:8080 -> activar al hacer pentest
```

## "Gotchas" y Troubleshooting

* **HTTPS roto**: Si el navegador da error de certificado, falta importar/confiar el CA del proxy; es el fallo de setup más común.
* **Navegador dedicado**: Interceptar TODO el tráfico del navegador habitual es ruidoso; usar un perfil/navegador separado o FoxyProxy.
* **Scope**: Definir el target scope en Burp/ZAP para no interceptar/escanear dominios fuera del alcance (telemetría, CDNs).
* **Burp embebido**: Burp trae un navegador Chromium preconfigurado (Proxy > Open Browser) que evita todo el setup manual de certificados.
