---
tags:
  - webapp
  - burp
  - zap
  - fuzzing
---
## Conceptos Clave (TL;DR)

* **Burp Intruder** y **ZAP Fuzzer** automatizan el envío de peticiones sustituyendo posiciones marcadas por valores de una lista (payloads): fuzzing, brute force, enumeración.
* Tipos de ataque en Intruder: **Sniper** (1 payload set, una posición a la vez), **Battering ram** (mismo payload en todas), **Pitchfork** (listas paralelas), **Cluster bomb** (todas las combinaciones).
* Se analizan los resultados por **status code**, **longitud de respuesta** y contenido para identificar el valor "distinto" (login válido, usuario existente, parámetro válido).
* En Burp Community el Intruder está **throttled** (lento); para ataques serios se usa Pro, ffuf o ZAP Fuzzer.

## Herramientas Clave

* **Burp Intruder** (Positions, Payloads, Options).
* **ZAP Fuzzer** (Fuzz Locations + Payloads).

## Metodología Paso a Paso

### Fase 1: Marcar posiciones
Enviar la petición a Intruder/Fuzzer y marcar el/los punto(s) a variar (`§valor§` en Burp).

### Fase 2: Cargar payloads y tipo de ataque
Elegir el tipo (Sniper/Cluster bomb…) y cargar la(s) wordlist(s) de payloads.

### Fase 3: Lanzar y filtrar
Ejecutar y ordenar los resultados por longitud/código para detectar la respuesta anómala.

## Cheat Sheet de Comandos

```text
# Burp Intruder
Send to Intruder (Ctrl+I)
  Positions > marcar con § §  (Clear §, luego Add § en el valor a fuzzear)
  Attack type: Sniper | Battering ram | Pitchfork | Cluster bomb
  Payloads > Load (wordlist) > Start attack
  Results: ordenar por Status / Length para ver el outlier

# Tipos de ataque — cuándo
Sniper        -> 1 parámetro (fuzz de un campo)
Battering ram -> mismo valor en varias posiciones
Pitchfork     -> user[i] + pass[i] en paralelo
Cluster bomb  -> todas las combinaciones user x pass

# ZAP Fuzzer
Click derecho en el request > Fuzz > marcar Fuzz Location > Payloads (File/Strings) > Start
```

## "Gotchas" y Troubleshooting

* **Community throttling**: El Intruder gratuito introduce retardos; para fuerza bruta grande usar `ffuf`/`hydra` o ZAP Fuzzer (sin límite).
* **Filtrar por longitud**: El acierto suele delatarse por una longitud de respuesta distinta aunque el status sea 200 en todos; ordenar por Length.
* **Grep-Match**: Configurar Intruder para marcar respuestas que contengan/omitan una cadena ("Invalid", "Welcome") facilita encontrar el válido.
* **Cluster bomb explota combinaciones**: Con dos listas grandes el nº de peticiones se multiplica; acotar listas para no tardar horas.
