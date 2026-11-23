---
tags:
  - webapp
  - webrecon
  - dns
  - osint
---
## Conceptos Clave (TL;DR)

* **Certificate Transparency (CT)** son logs públicos y auditables donde las CAs registran todos los certificados SSL/TLS que emiten.
* Consultar esos logs revela **subdominios** que no aparecen por otras vías: cada certificado emitido para `algo.example.com` queda registrado, incluidos entornos internos/dev.
* Es una técnica **pasiva** (no toca al objetivo) y a menudo más completa que el bruteforcing de subdominios.
* Fuentes principales: `crt.sh`, Censys, y las APIs de los logs CT.

## Herramientas Clave

* **crt.sh**: Interfaz web/JSON sobre los logs CT.
* **curl + jq**: Para extraer y limpiar subdominios.
* **Censys**: Búsqueda avanzada de certificados y hosts.

## Metodología Paso a Paso

### Fase 1: Consultar los logs
Buscar el dominio en crt.sh (o Censys) para obtener todos los nombres (CN y SAN) de los certificados emitidos.

### Fase 2: Normalizar la lista
Extraer, deduplicar y limpiar comodines (`*.`) para obtener una lista de subdominios única.

### Fase 3: Validar y cruzar
Resolver los subdominios obtenidos y cruzarlos con otras fuentes (DNS, bruteforcing) para construir el mapa completo.

## Cheat Sheet de Comandos

```bash
# Subdominios desde crt.sh en JSON, limpios y únicos
curl -s "https://crt.sh/?q=%25.example.com&output=json" \
  | jq -r '.[].name_value' | sed 's/\*\.//g' | sort -u

# Guardar para resolver después
curl -s "https://crt.sh/?q=%25.example.com&output=json" \
  | jq -r '.[].name_value' | sort -u > subs_ct.txt

# Resolver los que están vivos
while read s; do dig +short "$s" | head -1 | sed "s/^/$s -> /"; done < subs_ct.txt
```

## "Gotchas" y Troubleshooting

* **`%25` = `%`**: El comodín en la URL de crt.sh se codifica como `%25.example.com` para traer todos los subdominios.
* **Entornos ocultos**: CT suele exponer `dev.`, `staging.`, `vpn.`, `internal.` que nunca aparecerían en el DNS público navegable.
* **Comodines y duplicados**: Limpiar `*.` y deduplicar; un mismo subdominio puede aparecer en muchos certificados.
* **No todo resuelve**: Algunos nombres en certificados ya no están activos; validar con resolución DNS antes de atacarlos.
