---
tags:
  - passwords
  - cracking
  - hashes
---
## Conceptos Clave (TL;DR)

* El cracking de contraseñas consiste en recuperar el texto plano a partir de un **hash** probando candidatos y comparando el hash resultante.
* Primer paso siempre: **identificar el tipo de hash** (MD5, SHA1, NTLM, bcrypt, etc.), porque determina el modo de la herramienta y la viabilidad del ataque.
* Factores de dificultad: algoritmo (bcrypt/argon2 son lentos a propósito), uso de **salt**, longitud/complejidad de la contraseña y hardware disponible (GPU).
* Estrategias: diccionario, diccionario + reglas (hybrid), máscara (brute dirigido) y fuerza bruta pura (último recurso).

## Herramientas Clave

* **hashid / hash-identifier / name-that-hash**: Identificación del tipo de hash.
* **hashcat / John the Ripper**: Motores de cracking (ver notas dedicadas).
* **hashcat --example-hashes**: Referencia de formatos y modos.

## Metodología Paso a Paso

### Fase 1: Identificar el hash
Analizar longitud, charset y prefijos (`$2y$` bcrypt, `$6$` sha512crypt, 32 hex → MD5/NTLM) para determinar el algoritmo.

### Fase 2: Elegir modo y estrategia
Mapear el hash al modo de hashcat/John y decidir diccionario, reglas o máscara según complejidad esperada.

### Fase 3: Crackear y validar
Lanzar el ataque, verificar los resultados (`--show`) y, si falla, escalar con reglas/máscaras más amplias.

## Cheat Sheet de Comandos

```bash
# Identificar el tipo de hash
hashid '$2y$10$...'
name-that-hash -t '5f4dcc3b5aa765d61d8327deb882cf99'
hashcat --example-hashes | less        # buscar el formato y su modo

# Pistas rápidas por formato
#   32 hex            -> MD5 (0) o NTLM (1000)
#   40 hex            -> SHA1 (100)
#   $2y$ / $2a$       -> bcrypt (3200)   [lento]
#   $6$               -> sha512crypt (1800)
#   user:$DCC2$...    -> Domain Cached Credentials (2100)
#   aad3b435...:...   -> NTLM (del volcado SAM/NTDS)

# Lanzar cracking (ejemplos)
hashcat -m 1000 ntlm.txt rockyou.txt -r best64.rule      # NTLM + reglas
john --format=nt --wordlist=rockyou.txt ntlm.txt
```

## "Gotchas" y Troubleshooting

* **Modo correcto**: Un hash NTLM (modo 1000) y un MD5 (modo 0) tienen 32 hex idénticos en apariencia; elegir mal el modo da cero resultados. El contexto (origen Windows → NTLM) desempata.
* **Salt y algoritmos lentos**: bcrypt/argon2 limitan drásticamente la velocidad; con buen salt, el diccionario dirigido es la única vía realista.
* **GPU vs CPU**: hashcat aprovecha GPU (mucho más rápido); John es cómodo para formatos raros y cracking en CPU.
* **`--show`**: Recupera resultados ya crackeados del potfile sin relanzar el ataque.
