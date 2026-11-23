---
title: "Informe forense de tráfico de red: IcedID y C2 de post-explotación"
date: 2026-11-23
description: "Informe técnico DFIR de una captura PCAP: infección por IcedID, beaconing TLS, segunda fase en TCP/757, reconocimiento del dominio e intento de movimiento lateral, con IoC, ATT&CK, línea de tiempo y reglas Suricata validadas."
tags: ["dfir", "forense", "wireshark", "malware", "blue-team", "suricata", "zeek"]
draft: false
---

# Informe de análisis forense de tráfico de red

**Caso IR-2022-0321 · Infección por IcedID con actividad de post-explotación en el host DESKTOP-5QS3D5D**

| Campo | Valor |
|---|---|
| ID del caso | IR-2022-0321 |
| Organización | Burnincandle Corp. (**ficticia**, ejercicio formativo de [malware-traffic-analysis.net](https://www.malware-traffic-analysis.net/)) |
| Clasificación | **TLP:CLEAR**: publicación permitida (en un caso real sería TLP:AMBER) |
| Versión / estado | 1.0 · Final |
| Analista | Bruno (SS3K) · DFIR / Análisis de tráfico |
| Fecha del informe | 2026-11-23 |
| Evidencia | `2022-03-21-traffic-analysis-exercise.pcap` (captura de red del segmento LAN) |
| Marco de referencia | NIST SP 800-61r3 · NIST SP 800-86 · MITRE ATT&CK Enterprise · TLP 2.0 |

> [!note] Sobre este informe
> Es un caso práctico sobre un PCAP público de entrenamiento: la empresa, los usuarios y los equipos son ficticios. Los indicadores de red **sí son infraestructura maliciosa real** de 2022, por eso aparecen *defanged* (`hxxp`, `[.]`). No los visites.

---

## 1. Resumen ejecutivo

El **21 de marzo de 2022 a las 20:58:11 UTC**, el equipo **DESKTOP-5QS3D5D** (10.0.19.14), con la sesión del usuario de dominio **patrick.zimmerman**, descargó por HTTP la segunda fase del troyano bancario/*loader* **IcedID** desde `oceriesfornot[.]top`. Durante las siguientes **6 h 19 min** el equipo mantuvo comunicación cifrada y periódica con cuatro servidores de control (C2) de IcedID.

Menos de 2 minutos después de la infección, el malware consultó automáticamente al controlador de dominio **quiénes son los Domain Admins**. Una hora después (21:54 UTC) el equipo descargó un fichero de ~480 KB desde el servicio de intercambio **filebin.net** e inmediatamente abrió un segundo canal de control hacia `bupdater[.]com` por el **puerto no estándar TCP/757**, con un patrón compatible con un framework de post-explotación (p. ej. Cobalt Strike). Durante esa sesión, el atacante enumeró los recursos compartidos del controlador de dominio e **intentó acceder a `ADMIN$` y `C$`**, intento que el DC **denegó**.

**Severidad: ALTA.** Hay ejecución de malware confirmada, control remoto activo y actividad "manos en teclado" contra Active Directory. No es Crítica porque el intento de movimiento lateral falló y no se observa exfiltración voluminosa ni compromiso de cuentas privilegiadas.

**Hallazgos clave**

- Equipo infectado por IcedID con C2 activo durante toda la captura (≈250 sesiones TLS a infraestructura maliciosa).
- El malware envía al C2 el **nombre del equipo, el usuario y la versión de Windows** codificados en una cookie HTTP.
- Segunda fase descargada desde un servicio legítimo (filebin.net) y C2 adicional en TCP/757.
- Reconocimiento de AD (grupo *Domain Admins*, servidores, recursos compartidos) e **intento de movimiento lateral fallido** hacia el DC.
- El C2 se reanuda 2 segundos después del inicio de sesión del usuario tras un reinicio: indicio de **persistencia**.

**Acciones prioritarias**

1. Aislar DESKTOP-5QS3D5D de la red preservando la memoria RAM.
2. Restablecer la contraseña de `patrick.zimmerman`, revocar sus sesiones y tickets Kerberos.
3. Bloquear los IoC de la sección 8 en DNS, proxy y firewall, y buscarlos en el resto de la red.
4. Reinstalar el equipo desde una imagen limpia tras la adquisición forense.

---

## 2. Alcance, objetivos y limitaciones

**Objetivos.** Determinar si hubo compromiso y de qué activos; identificar la familia de malware, la infraestructura de C2 y los IoC; determinar si hubo movimiento lateral o exfiltración; proponer contención, erradicación y mejoras.

**Alcance.** Un fichero PCAP de **16 296 paquetes (6,85 MB)**, desde **2022-03-21 20:58:11** hasta **2022-03-22 03:17:17 UTC** (6 h 19 min), capturado en el segmento 10.0.19.0/24.

**Limitaciones**

- Solo hay tráfico de red: no se dispuso de imagen de disco, memoria ni telemetría EDR. Las conclusiones sobre persistencia y ejecución son **inferencias**.
- El C2 va cifrado con TLS: no se ve el contenido, solo metadatos (SNI, certificados, JA4, tamaños y tiempos).
- La captura empieza con la propia descarga de IcedID, así que **el vector de entrada inicial (correo, documento, ISO…) no es visible**.
- No se dispuso de clave de API de VirusTotal en el momento de redactar el informe. La atribución se apoya en firmas ET Open de Suricata, en el comportamiento observado y en la fuente del ejercicio. En la sección 8 se enlaza cada IoC a VirusTotal para su verificación.

---

## 3. Metodología y herramientas

Flujo basado en **NIST SP 800-61r3** y **NIST SP 800-86**: adquisición y verificación de integridad → triaje automatizado (Zeek + Suricata) → identificación del host y del usuario → análisis manual de protocolos en Wireshark → extracción de objetos y hashes → correlación con inteligencia → reconstrucción cronológica → mapeo ATT&CK → reglas de detección.

| Herramienta | Versión | Uso |
|---|---|---|
| Wireshark / TShark | 4.6.9 | Filtros de visualización, *Follow Stream*, *Export Objects*, estadísticas |
| Zeek | contenedor Docker `zeek/zeek` | Logs `conn`, `dns`, `http`, `ssl`, `x509`, `files`, `smb_*`, `kerberos`, `dce_rpc` |
| Suricata + ET Open | 8.0.8 (Docker) | Detección por firmas y validación de las reglas del Anexo D |
| Python / Bash | scripts propios v1.0 | Cadena de custodia, extracción de IoC, línea de tiempo, gráfico de beaconing |
| VirusTotal | n/a | Enlaces de verificación por IoC (sección 8) |

Todos los análisis corrieron en contenedores con `network_mode: none` y sobre la evidencia montada en solo lectura. El malware extraído **no se ejecutó**.

### 3.1 Cadena de custodia

| Fichero | Tamaño | SHA256 | Registrado (UTC) |
|---|---|---|---|
| `2022-03-21-traffic-analysis-exercise.pcap` | 6 852 kB | `d9b67e18bca13cf6135874fd81d167403c7cb6b8a422679948db914e9959b90d` | 2026-11-22 00:39:59 |

MD5 `69a0849bf705ba17de1f4d49d0cdd20e` · SHA1 `ea68aa244161a22f936a3169057dd8670c1c71f8`. El hash se verificó al inicio y al final del análisis y coincidió.

### 3.2 Escala de confianza

| Nivel | Criterio |
|---|---|
| **Alta** | Observado directamente en el tráfico y corroborado por ≥2 fuentes independientes (p. ej. Wireshark + Suricata + Zeek) |
| **Media** | Observado directamente, o inferido con una fuente de corroboración |
| **Baja** | Inferencia razonable sin corroboración |

---

## 4. Entorno analizado

| Elemento | Valor |
|---|---|
| Segmento LAN | 10.0.19.0/24 |
| Dominio AD | `burnincandle.com` (NetBIOS `BURNINCANDLE`) |
| Controlador de dominio | 10.0.19.9 · `BURNINCANDLE-DC` (también DNS) |
| Gateway | 10.0.19.1 |
| Host afectado | 10.0.19.14 · `DESKTOP-5QS3D5D` |

La jerarquía de protocolos muestra un perfil típico de estación Windows en dominio: el 59,6 % de los bytes es TLS y hay tráfico SMB2, DCE/RPC (SAMR, SRVSVC, DRSUAPI), LDAP y Kerberos contra el DC. Solo hay **36 paquetes HTTP en claro**, lo que hace que la única descarga HTTP no relacionada con Microsoft destaque de inmediato.

![[pcap-ir-ev01-jerarquia.png|EV-01: Estadísticas, Jerarquía de protocolos]]
*EV-01 · Estadísticas → Jerarquía de protocolos.*

Ordenando *Estadísticas → Conversaciones → IPv4* por bytes, los mayores volúmenes externos van a 157.245.142.66 (2 MB), 23.227.198.203 (662 kB), 87.238.33.8 (525 kB) y 188.166.154.118 (393 kB). Las cuatro resultan maliciosas en los hallazgos siguientes.

![[pcap-ir-ev02-conversaciones.png|EV-02: Conversaciones IPv4]]
*EV-02 · Estadísticas → Conversaciones (IPv4).*

---

## 5. Activo comprometido

| Campo | Valor | Fuente | Evidencia |
|---|---|---|---|
| Dirección IP | 10.0.19.14 | DHCP opc. 50, todo el tráfico | EV-13 |
| Dirección MAC | `00:60:52:b7:33:0f` (OUI *Peripherals Enterprise*) | Ethernet / DHCP | EV-13 |
| Hostname | `DESKTOP-5QS3D5D` | DHCP opc. 12, NBNS, NTLM, cookie IcedID | EV-13, EV-03 |
| Usuario | `patrick.zimmerman` (`BURNINCANDLE.COM`) | Kerberos AS-REQ (`CNameString`), cookie IcedID | EV-12, EV-03 |
| Sistema operativo | Windows 10 21H2 x64 (build 19044) | Cookie IcedID `_gat=10.0.19044.64` | EV-03 |
| Primera actividad maliciosa | 2022-03-21 20:58:11 UTC | HTTP GET a `oceriesfornot[.]top` | EV-03 |

![[pcap-ir-ev13-dhcp.png|EV-13: DHCP con hostname, MAC e IP solicitada]]
*EV-13 · Filtro `dhcp` con columnas personalizadas: hostname (opción 12), MAC e IP solicitada (opción 50).*

![[pcap-ir-ev12-kerberos-user.png|EV-12: Kerberos AS-REQ/AS-REP con CNameString]]
*EV-12 · `kerberos.CNameString && (kerberos.msg_type==10 || kerberos.msg_type==11)`: inicio de sesión de `patrick.zimmerman` a las 21:43:28 y autenticaciones de la cuenta de máquina `DESKTOP-5QS3D5D$`.*

---

## 6. Hallazgos técnicos

### H-01 · Descarga de IcedID por HTTP con exfiltración de datos del equipo en la cookie

| Severidad | Confianza | ATT&CK | Evidencias |
|---|---|---|---|
| Alta | **Alta** | T1105, T1071.001, T1082, T1033, T1027 | EV-03, EV-04, EV-14 |

**Descripción.** El primer paquete de la captura es una petición `GET /` a `oceriesfornot[.]top` (188.166.154.118:80) **sin User-Agent** y con una cookie anómala. El servidor responde con `Content-Type: application/gzip` y 393 277 bytes de un fichero que dice llamarse `Copper.txt`.

**Evidencia**

- Filtro: `http.request && tcp.port==80` → frame **4**, `tcp.stream eq 0`, 20:58:11.303 UTC.
- Cookie: `__gads=…; _gat=10.0.19044.64; _ga=…; _u=4445534B544F502D35515333443544:7061747269636B2E7A696D6D65726D616E:43443246334239463637453343333433; __io=…; _gid=…`
- Suricata (ET Open): `ET MALWARE Win32/IcedID Request Cookie` y `ET MALWARE Win32/IcedID Requesting Encoded Binary M4` (prioridad 1).

![[pcap-ir-ev03-http-icedid.png|EV-03: Petición HTTP de IcedID con la cookie expandida]]
*EV-03 · Frame 4 con el detalle HTTP expandido: cookie con los campos de IcedID.*

![[pcap-ir-ev04-follow-http.png|EV-04: Follow HTTP Stream del stream 0]]
*EV-04 · Analizar → Seguir → Secuencia HTTP (`tcp.stream eq 0`): petición sin User-Agent y respuesta `application/gzip` con el nombre interno `Copper.txt`.*

**Análisis.** Decodificando el campo `_u` de hexadecimal a ASCII:

```text
4445534B544F502D35515333443544     → DESKTOP-5QS3D5D
7061747269636B2E7A696D6D65726D616E → patrick.zimmerman
43443246334239463637453343333433   → CD2F3B9F67E3C343   (ID del bot)
_gat=10.0.19044.64                 → Windows 10 build 19044, 64 bits
```

Es el formato documentado del *GZipLoader* de IcedID: el primer contacto envía el perfil de la víctima disfrazado de cookies de Google Analytics. El fichero exportado (*Archivo → Exportar objetos → HTTP*) tiene una cabecera gzip válida, pero el contenido **no se descomprime** con zlib estándar (`invalid distance too far back`). Eso es coherente con el "falso gzip" de IcedID, que empaqueta el bot cifrado y su `license.dat`.

```text
Copper.txt (gzip)  393 277 B   MD5    792ec837418da54679ac01a9b8c9f257
                               SHA256 ac64292e91738bf97842e7e5d28373a3a52bdb0aa2bc48a0df512e34d1b41501
```

![[pcap-ir-ev14-export-http.png|EV-14: Exportar objetos HTTP]]
*EV-14 · Archivo → Exportar objetos → HTTP: el único objeto no legítimo es el gzip de `oceriesfornot.top` (frame 498).*

---

### H-02 · Canal de C2 de IcedID sobre TLS con certificado autofirmado

| Severidad | Confianza | ATT&CK | Evidencias |
|---|---|---|---|
| Alta | **Alta** | T1071.001, T1573.002 | EV-05, EV-06, EV-07, EV-16 |

**Descripción.** 24 segundos después de la descarga, el equipo empieza a conectarse por HTTPS a `antnosience[.]com` (157.245.142.66). A partir de las 00:20 UTC se suman `seaskysafe[.]com` y `dilimoretast[.]com` (91.193.16.181) y `otectagain[.]top` (157.245.142.66).

**Evidencia**

- Filtro: `tls.handshake.type==1 && tls.handshake.extensions_server_name in {"antnosience.com","otectagain.top","seaskysafe.com","dilimoretast.com", …}`.
- 216 conexiones TLS a C2 de IcedID (88 + 128). Intervalo mediano: **301 s** para `antnosience.com` y **~145 s** para los otros tres dominios.
- Certificado del servidor: `CN=localhost, O=Internet Widgits Pty Ltd, ST=Some-State, C=AU`, **autofirmado** (emisor = sujeto). Es el valor por defecto de OpenSSL.
- Suricata: `ET INFO OpenSSL Demo CA - Internet Widgits Pty (O)` ×216. Zeek `notice.log`: `SSL::Invalid_Server_Cert (self signed certificate)`.
- JA4 del cliente: `t12d190800_d83cc789557e_7af1ed941c26` / `t12d210700_76e208dd3e22_2dae41c691ec`. Son huellas de **SChannel de Windows**, que también aparecen en tráfico legítimo de Microsoft: no sirven como IoC aislado, solo combinadas con SNI o certificado.

![[pcap-ir-ev05-sni-c2.png|EV-05: Client Hello hacia los dominios de C2]]
*EV-05 · Client Hello hacia todos los dominios sospechosos, con columna SNI.*

![[pcap-ir-ev06-cert-autofirmado.png|EV-06: Certificado autofirmado Internet Widgits]]
*EV-06 · `tls.handshake.type==11 && ip.src==157.245.142.66`: certificado del C2 con emisor `Internet Widgits Pty Ltd / CN=localhost`.*

![[pcap-ir-ev07-beacon-icedid.png|EV-07: Beaconing a antnosience.com cada ~5 minutos]]
*EV-07 · Client Hello a `antnosience.com`: marcas de tiempo a intervalos de ~5 minutos (20:59, 21:04, 21:09, 21:14, 21:19…).*

![[pcap-ir-ev16-beaconing-timeline.png|EV-16: Línea temporal de conexiones TLS por destino]]
*EV-16 · Gráfico generado desde TShark: cada marca es un Client Hello. Se ven el beaconing regular de IcedID, el corte entre 21:19 y 21:43 (reinicio del equipo, ver H-06) y la ráfaga en TCP/757.*

**Análisis.** Varios dominios recién registrados con TLD de alto abuso (`.top`), todos sirviendo un certificado autofirmado por defecto en el 443, y una periodicidad estable: es la firma de red clásica del C2 de IcedID. La rotación a nuevos dominios a las 00:20 encaja con la actualización de la lista de C2 del bot.

---

### H-03 · Descarga de una segunda fase desde filebin.net

| Severidad | Confianza | ATT&CK | Evidencias |
|---|---|---|---|
| Alta | **Media** | T1105 | EV-09, EV-02 |

**Descripción.** A las 21:54:33 UTC el host resuelve `filebin[.]net` (185.47.40.36) y, un segundo después, `situla[.]bitbit[.]net` (87.238.33.8), el almacenamiento S3 que usa filebin. Desde esa segunda conexión **recibe 481 174 bytes** en una única sesión TLS.

**Evidencia**

- Filtro: `dns.qry.name contains "filebin" || dns.qry.name contains "bitbit" || tls.handshake.extensions_server_name contains "filebin" || …`
- Frames 5075 (DNS filebin.net), 5081 (Client Hello filebin.net), 5100/5104 (situla.bitbit.net), 5736 (DNS bupdater.com).
- Suricata: `ET FILE_SHARING Observed DNS Query to Abused File Sharing Domain (filebin .net)` y `ET INFO Observed Abused File Sharing Domain in TLS SNI`.

![[pcap-ir-ev09-filebin.png|EV-09: DNS y TLS hacia filebin y situla.bitbit.net seguidos de bupdater.com]]
*EV-09 · Secuencia filebin.net → situla.bitbit.net → bupdater.com en 10 segundos.*

**Análisis.** El contenido está cifrado, así que no se puede afirmar qué fichero se descargó. Lo que sí se observa es que un equipo corporativo sin motivo de negocio descarga ~480 KB de un servicio de intercambio anónimo y, **9 segundos después**, abre un C2 nuevo (H-04). Con eso se infiere con confianza media que es la carga de la segunda fase.

---

### H-04 · C2 de post-explotación en puerto no estándar TCP/757

| Severidad | Confianza | ATT&CK | Evidencias |
|---|---|---|---|
| Alta | **Media** | T1571, T1573.002, T1071.001 | EV-08, EV-09, EV-16 |

**Descripción.** Entre 21:54:43 y 22:06:44 UTC el host abre **33 conexiones TCP** a `bupdater[.]com` (23.227.198.203) en el **puerto 757**. Son sesiones TLS 1.2 con un certificado *Let's Encrypt* válido (`CN=bupdater.com`, emitido el 2022-03-04). En 12 minutos recibe **507 KB** y envía **74 KB**.

**Evidencia**

- Filtro: `tcp.port==757 && tcp.flags.syn==1 && tcp.flags.ack==0` (primer SYN: frame 5737).
- JA4 `t12d190700_d83cc789557e_2dae41c691ec`, distinto del que usa el bot de IcedID (otra configuración de SChannel, y por tanto probablemente otro proceso).
- Varias retransmisiones de SYN (21:56–21:57): el servidor no siempre respondía.

![[pcap-ir-ev08-c2-757.png|EV-08: Conexiones SYN a 23.227.198.203:757]]
*EV-08 · SYN hacia 23.227.198.203:757: conexiones nuevas cada pocos segundos durante 12 minutos.*

**Análisis.** Un puerto no estándar, un dominio con nombre de "updater" y un certificado gratuito recién emitido. Las conexiones son cortas y frecuentes, aparecen justo después de la descarga desde filebin y coinciden en el tiempo con actividad interactiva contra el DC (H-05). Es el patrón de un *beacon* de post-explotación con *sleep* bajo, operado a mano. Es compatible con **Cobalt Strike**, la segunda fase más habitual tras IcedID en 2022, pero sin el contenido descifrado la familia exacta queda en **confianza media**.

---

### H-05 · Reconocimiento de Active Directory e intento de movimiento lateral

| Severidad | Confianza | ATT&CK | Evidencias |
|---|---|---|---|
| Alta | **Alta** (observado) / Media (atribución al operador) | T1069.002, T1018, T1135, T1021.002 | EV-10, EV-11, EV-15 |

**Descripción.** Hubo dos momentos de reconocimiento contra el DC:

1. **20:59:39–41 UTC (88 s después de la infección), automático.** Sobre `\\BURNINCANDLE-DC\IPC$` el host hace `SAMR LookupNames("Domain Admins")` → `OpenGroup` → `QueryGroupMember` (frames 824–859), y `LANMAN NetServerEnum2` sobre SMB1. Es lo que deja en la red `net group "Domain Admins" /domain` y `net view`, comandos que IcedID ejecuta solo al arrancar.
2. **22:05:54 UTC, durante la sesión de TCP/757.** En el `tcp.stream 107` el host ejecuta `SRVSVC NetShareEnumAll` (enumeración de recursos compartidos del DC) y acto seguido intenta montar **`ADMIN$` (×2) y `C$` (×2)**. El DC responde **`STATUS_ACCESS_DENIED`** (`0xc0000022`) en los cuatro casos. Después monta `NETLOGON`, `Shared` y `SYSVOL`, que sí son accesibles para cualquier usuario del dominio.

![[pcap-ir-ev10-samr-domain-admins.png|EV-10: SAMR LookupNames Domain Admins]]
*EV-10 · Frame 824: `SAMR LookupNames` con `Names: Domain Admins`, seguido de `OpenGroup` y `QueryGroupMember`.*

![[pcap-ir-ev15-admin-shares-denegado.png|EV-15: Intento de acceso a ADMIN$ y C$ denegado]]
*EV-15 · `tcp.stream==107 && (smb2.cmd==3 || srvsvc)`: NetShareEnumAll y Tree Connect a `ADMIN$` y `C$` con `STATUS_ACCESS_DENIED`.*

**Análisis.** Comprobar si se tiene acceso a `ADMIN$`/`C$` de otro equipo es el paso previo a un movimiento lateral por *PsExec*/servicios remotos (T1021.002). El intento **falló** porque `patrick.zimmerman` no es administrador del DC. **No hay conexiones de 10.0.19.14 hacia ningún otro host interno** (el filtro `tcp.flags.syn==1 && tcp.flags.ack==0 && ip.dst==10.0.19.0/24` solo devuelve el DC). Conclusión: **movimiento lateral intentado, no logrado**.

---

### H-06 · Persistencia tras reinicio (inferida)

| Severidad | Confianza | ATT&CK | Evidencias |
|---|---|---|---|
| Media | **Baja-Media** | T1053.005 (probable) | EV-12, EV-13, EV-16 |

**Descripción.** El beaconing a `antnosience.com` se detiene a las 21:19:42. A las 21:28:09 el host aparece con una dirección APIPA (169.254.179.89), pide DHCP a las 21:28:30 y vuelve a 10.0.19.14: el equipo se reinició o se reconectó a la red. El usuario inicia sesión (Kerberos AS-REQ) a las **21:43:28** y el C2 de IcedID **se reanuda a las 21:43:30**, dos segundos después.

**Análisis.** Que el malware vuelva justo al iniciar sesión indica un mecanismo de persistencia ligado al *logon*. IcedID suele usar una **tarea programada** con disparador de inicio de sesión. Sin evidencia del endpoint esto queda como inferencia y debe confirmarse (sección 11.2, E2).

---

### 6.7 Actividad revisada y descartada

| Actividad | Motivo del descarte |
|---|---|
| `DRSUAPI` (164 frames) hacia el DC | Solo `DsBind` / `DsCrackNames` / `DsUnbind` (opnums 0, 12, 1). **No hay `DsGetNCChanges`**, así que no es DCSync. Es resolución de nombres normal de un cliente del dominio. |
| Lecturas de `SYSVOL\…\{31B2F340…}\gpt.ini`, `GptTmpl.inf`, `Registry.pol` | Aplicación periódica de la *Default Domain Policy* (22:12, 23:55, 01:38: cada ~90 min, el ciclo de `gpupdate`). Hashes idénticos en cada lectura. |
| `SAMR` a las 21:23 y 21:43 (`QueryUserInfo`, `GetGroupsForUser`) | Corresponde al inicio de sesión interactivo del usuario. |
| HTTP a `ctldl.windowsupdate.com`, `*.lencr.org` (UA `Microsoft-CryptoAPI/10.0`) | Descarga legítima de listas de confianza y OCSP de Windows. |
| `suncoastpinball[.]com` (160.153.32.99, 5 conexiones, 110 KB, certificado caducado) | **No descartado del todo**: contacto puntual justo tras la infección y sin atribución clara. Se incluye como IoC de confianza baja. |
| Suricata `Applayer Detect protocol only one direction` (×3) | Ruido de SMB sobre NetBIOS (139). |

---

## 7. Línea de tiempo del incidente (UTC)

| Hora UTC | Fase | Evento | Origen → Destino | Evidencia |
|---|---|---|---|---|
| 2022-03-21 20:58:11 | Ejecución / Transferencia | GET a `oceriesfornot[.]top`, descarga del gzip IcedID (393 KB); cookie con host, usuario y SO | 10.0.19.14 → 188.166.154.118:80 | EV-03, EV-04 |
| 20:58:35 | C2 | Primer contacto TLS con `antnosience[.]com` (certificado autofirmado) | → 157.245.142.66:443 | EV-05, EV-06 |
| 20:59:38 | C2 (sin atribuir) | 5 conexiones a `suncoastpinball[.]com` | → 160.153.32.99:443 | EV-05 |
| 20:59:39–41 | Descubrimiento | `net group "Domain Admins" /domain` (SAMR) y `NetServerEnum2` | → 10.0.19.9:445/139 | EV-10 |
| 20:59 → 21:19 | C2 | Beaconing a `antnosience[.]com` cada ~301 s | → 157.245.142.66:443 | EV-07, EV-16 |
| 21:28:09–30 | n/a | Reinicio: APIPA, nueva concesión DHCP | 10.0.19.14 | EV-13 |
| 21:43:28 | Acceso | Inicio de sesión Kerberos de `patrick.zimmerman` | → 10.0.19.9:88 | EV-12 |
| 21:43:30 | Persistencia / C2 | El beacon de IcedID se reanuda 2 s después del logon | → 157.245.142.66:443 | EV-16 |
| 21:54:33–35 | Transferencia | DNS + TLS a `filebin[.]net` y `situla[.]bitbit[.]net`, descarga de ~481 KB | → 185.47.40.36, 87.238.33.8:443 | EV-09 |
| 21:54:43 | C2 (2ª fase) | Inicio del C2 en `bupdater[.]com:757` | → 23.227.198.203:757 | EV-08 |
| 22:05:54 | Descubrimiento | `NetShareEnumAll` sobre el DC | → 10.0.19.9:445 | EV-15 |
| 22:05:54 | Movimiento lateral (fallido) | Tree Connect a `ADMIN$` y `C$` → `STATUS_ACCESS_DENIED` | → 10.0.19.9:445 | EV-15 |
| 22:06:44 | C2 (2ª fase) | Última conexión a TCP/757 | → 23.227.198.203:757 | EV-08 |
| 2022-03-22 00:20:48 | C2 | Rotación: nuevos C2 `seaskysafe[.]com`, `dilimoretast[.]com`, `otectagain[.]top` (~145 s) | → 91.193.16.181, 157.245.142.66:443 | EV-05, EV-16 |
| 03:17:16 | C2 | Último beacon observado; fin de la captura 03:17:17 | → 91.193.16.181:443 | EV-16 |

---

## 8. Indicadores de compromiso (IoC)

> IoC *defanged*. "VT" enlaza a la ficha de VirusTotal para su verificación; no se publican recuentos de detección porque no se pudo consultar la API durante el análisis. En formato máquina: `iocs/2022-03-21-traffic-analysis-exercise_iocs_candidatos.csv` del repositorio del análisis.

### 8.1 Red

| Tipo | Indicador | Puerto | Rol | Primera vez | Última vez | Confianza | VT |
|---|---|---|---|---|---|---|---|
| URL | `hxxp://oceriesfornot[.]top/` | 80 | Descarga IcedID | 20:58:11 | 20:58:11 | Alta | [ver](https://www.virustotal.com/gui/domain/oceriesfornot.top) |
| IP | `188.166.154[.]118` | 80 | Descarga IcedID | 20:58:11 | 20:58:11 | Alta | [ver](https://www.virustotal.com/gui/ip-address/188.166.154.118) |
| Dominio | `antnosience[.]com` | 443 | C2 IcedID | 20:58:35 | 03:15:28 | Alta | [ver](https://www.virustotal.com/gui/domain/antnosience.com) |
| Dominio | `otectagain[.]top` | 443 | C2 IcedID | 00:21:24 | 03:16:40 | Alta | [ver](https://www.virustotal.com/gui/domain/otectagain.top) |
| IP | `157.245.142[.]66` | 443 | C2 IcedID | 20:58:35 | 03:16:40 | Alta | [ver](https://www.virustotal.com/gui/ip-address/157.245.142.66) |
| Dominio | `seaskysafe[.]com` | 443 | C2 IcedID | 00:20:48 | 03:16:05 | Alta | [ver](https://www.virustotal.com/gui/domain/seaskysafe.com) |
| Dominio | `dilimoretast[.]com` | 443 | C2 IcedID | 00:21:46 | 03:17:16 | Alta | [ver](https://www.virustotal.com/gui/domain/dilimoretast.com) |
| IP | `91.193.16[.]181` | 443 | C2 IcedID | 00:20:48 | 03:17:16 | Alta | [ver](https://www.virustotal.com/gui/ip-address/91.193.16.181) |
| Dominio | `bupdater[.]com` | 757 | C2 2ª fase | 21:54:43 | 22:06:44 | Media | [ver](https://www.virustotal.com/gui/domain/bupdater.com) |
| IP | `23.227.198[.]203` | 757 | C2 2ª fase | 21:54:43 | 22:06:44 | Media | [ver](https://www.virustotal.com/gui/ip-address/23.227.198.203) |
| Dominio | `filebin[.]net` / `situla[.]bitbit[.]net` | 443 | Entrega 2ª fase (servicio legítimo abusado) | 21:54:33 | 21:54:35 | Media | [ver](https://www.virustotal.com/gui/domain/filebin.net) |
| Dominio | `suncoastpinball[.]com` · `160.153.32[.]99` | 443 | Desconocido | 20:59:38 | 21:00:06 | Baja | [ver](https://www.virustotal.com/gui/domain/suncoastpinball.com) |

Las horas son UTC: 21-mar para las 20:xx–23:xx y 22-mar para las 00:xx–03:xx.

### 8.2 Ficheros

| Nombre | Tamaño | Tipo real | SHA256 | VT |
|---|---|---|---|---|
| `Copper.txt` (respuesta HTTP de `oceriesfornot[.]top`) | 393 277 B | "Falso gzip" de IcedID (cabecera gzip, contenido cifrado) | `ac64292e91738bf97842e7e5d28373a3a52bdb0aa2bc48a0df512e34d1b41501` | [ver](https://www.virustotal.com/gui/file/ac64292e91738bf97842e7e5d28373a3a52bdb0aa2bc48a0df512e34d1b41501) |

### 8.3 Host y comportamiento

| Tipo | Indicador | Notas |
|---|---|---|
| Cookie HTTP | `_u=<hex hostname>:<hex usuario>:<hex botid>` + `_gat=<build Windows>` | Primera petición del GZipLoader de IcedID |
| User-Agent | *(ausente)* en GET a dominio `.top` | Ningún navegador real omite el UA |
| Certificado TLS | `CN=localhost, O=Internet Widgits Pty Ltd, ST=Some-State, C=AU` (autofirmado) | Servidores C2 de IcedID |
| JA4 (cliente IcedID) | `t12d190800_d83cc789557e_7af1ed941c26`, `t12d210700_76e208dd3e22_2dae41c691ec` | SChannel de Windows: **no discriminante** por sí solo; usar combinado con SNI/certificado |
| JA4 (cliente TCP/757) | `t12d190700_d83cc789557e_2dae41c691ec` | Distinto del bot IcedID; igualmente SChannel, usar con puerto/SNI |
| Patrón | Beacon TLS cada ~300 s (y después ~145 s) | Detectable con análisis de periodicidad (RITA, Zeek) |
| Cuenta | `BURNINCANDLE\patrick.zimmerman` | Sesión activa en el equipo infectado: credencial expuesta |

---

## 9. Mapeo MITRE ATT&CK

| Táctica | ID | Técnica | Evidencia | Confianza |
|---|---|---|---|---|
| Command and Control | T1105 | Ingress Tool Transfer | H-01, H-03 | Alta |
| Command and Control | T1071.001 | Application Layer Protocol: Web Protocols | H-01, H-02, H-04 | Alta |
| Command and Control | T1573.002 | Encrypted Channel: Asymmetric Cryptography | H-02, H-04 | Alta |
| Command and Control | T1571 | Non-Standard Port | H-04 | Alta |
| Defense Evasion | T1027 | Obfuscated Files or Information (falso gzip) | H-01 | Media |
| Discovery | T1082 | System Information Discovery | H-01 (cookie `_gat`) | Alta |
| Discovery | T1033 | System Owner/User Discovery | H-01 (cookie `_u`) | Alta |
| Discovery | T1069.002 | Permission Groups Discovery: Domain Groups | H-05 | Alta |
| Discovery | T1018 | Remote System Discovery | H-05 (`NetServerEnum2`) | Media |
| Discovery | T1135 | Network Share Discovery | H-05 (`NetShareEnumAll`) | Alta |
| Lateral Movement | T1021.002 | Remote Services: SMB/Windows Admin Shares (**intento fallido**) | H-05 | Alta |
| Persistence | T1053.005 | Scheduled Task/Job: Scheduled Task | H-06 | Baja |

---

## 10. Evaluación de impacto

- **Confidencialidad.** El malware envió el nombre del equipo, el usuario y la versión del SO. El volumen saliente hacia los C2 es bajo (≈80 KB a 157.245.142.66, ≈74 KB a 23.227.198.203, ≈43 KB a 91.193.16.181), así que **no hay indicios de exfiltración masiva**. Aun así, IcedID es un troyano bancario con capacidad de robo de credenciales del navegador, y eso no se puede descartar solo con la red.
- **Integridad.** Hay ejecución de código arbitrario confirmada en DESKTOP-5QS3D5D y probable persistencia.
- **Disponibilidad.** IcedID con una segunda fase de post-explotación y reconocimiento de *Domain Admins* es un precursor conocido de **ransomware**. El riesgo para el dominio es alto si no se contiene.
- **Cuentas expuestas.** `patrick.zimmerman` (sesión activa en el host comprometido) y la cuenta de máquina `DESKTOP-5QS3D5D$`.

---

## 11. Recomendaciones

### 11.1 Contención inmediata (0-24 h)

| # | Acción | Responsable | Prioridad |
|---|---|---|---|
| C1 | Aislar DESKTOP-5QS3D5D (EDR/NAC o puerto del switch) **sin apagarlo**, y adquirir la memoria RAM | Soporte / SOC | Crítica |
| C2 | Bloquear dominios, IPs y el puerto saliente 757 de la sección 8 en DNS, proxy y firewall | Redes | Crítica |
| C3 | Restablecer la contraseña de `patrick.zimmerman`, revocar sesiones y tickets Kerberos, y revisar sus inicios de sesión de los últimos 30 días | Identidad / AD | Crítica |
| C4 | Buscar los IoC y las reglas del Anexo D en DNS, proxy, firewall y EDR de toda la red (≥30 días) | SOC | Alta |

### 11.2 Erradicación y recuperación (1-7 días)

| # | Acción |
|---|---|
| E1 | Reinstalar el equipo desde una imagen limpia, sin limpiarlo *in situ* |
| E2 | Forense de endpoint (memoria + disco): confirmar la persistencia (tareas programadas, `%AppData%`, `license.dat`) y localizar el vector inicial (correo/adjunto) |
| E3 | Revisar en el DC los eventos 4624/4625/5140/5145 de 10.0.19.14 para confirmar el alcance del intento sobre `ADMIN$`/`C$` |
| E4 | Si E2 revela robo de credenciales privilegiadas: rotar cuentas privilegiadas y hacer doble rotación de KRBTGT |

### 11.3 Mejoras

| # | Mejora | Beneficio |
|---|---|---|
| M1 | Desplegar las reglas del Anexo D y cazar por SNI + certificado + periodicidad (sección 8.3) | Detección temprana de la misma campaña |
| M2 | Filtrado DNS: bloquear TLD de alto abuso (`.top`) y servicios de *file-sharing* anónimos no corporativos | Corta la entrega de la 2ª fase |
| M3 | Permitir salida a Internet solo por 80/443 vía proxy; alertar sobre puertos no estándar | El C2 en TCP/757 habría fallado |
| M4 | Alertas por certificados autofirmados por defecto (`Internet Widgits`) y análisis de periodicidad (beaconing) | Detecta el C2 de IcedID aunque cambien los dominios |
| M5 | Bloquear SMB/RPC entre estaciones, aplicar *tiering* de AD y LAPS | Limita el movimiento lateral |
| M6 | Concienciación anti-phishing y bloqueo de adjuntos ISO/ZIP con LNK | Reduce el vector inicial típico de IcedID |

---

## 12. Conclusiones

Se confirma con **confianza alta** que DESKTOP-5QS3D5D (10.0.19.14), usado por `patrick.zimmerman`, fue infectado por **IcedID** a las 20:58:11 UTC del 21-03-2022 y mantuvo C2 activo durante toda la captura. Con **confianza media**, el atacante desplegó una segunda fase descargada de filebin.net con C2 en TCP/757 y, desde ella, enumeró el dominio e **intentó sin éxito** acceder a los recursos administrativos del controlador de dominio. No se observa movimiento lateral efectivo ni exfiltración masiva. Quedan abiertos el vector de entrada y el mecanismo exacto de persistencia, que requieren el forense del endpoint (E2).

---

## Anexo A. Reproducibilidad

Entorno: Kali Linux (kernel 7.2), Wireshark/TShark 4.6.9, Suricata 8.0.8 y Zeek en Docker. El PCAP se obtiene de malware-traffic-analysis.net (ejercicio del 2022-03-21) y no se redistribuye.

```bash
sha256sum pcaps/2022-03-21-traffic-analysis-exercise.pcap   # d9b67e18…b90d
./scripts/00_pipeline.sh pcaps/2022-03-21-traffic-analysis-exercise.pcap

# Decodificar la cookie de IcedID
for h in $(tshark -r pcaps/2022-03-21-traffic-analysis-exercise.pcap -Y 'frame.number==4' -T fields -e http.cookie \
           | grep -oP '_u=\K[^;]+' | tr ':' ' '); do echo "$h" | xxd -r -p; echo; done

# Intervalo de beaconing por SNI
tshark -r pcaps/2022-03-21-traffic-analysis-exercise.pcap -Y 'tls.handshake.type==1' \
  -T fields -e frame.time_epoch -e tls.handshake.extensions_server_name
```

| Evidencia | Filtro de visualización / acción | Frame(s) | Resultado esperado |
|---|---|---|---|
| EV-01 | Estadísticas → Jerarquía de protocolos | n/a | TLS 59,6 % de bytes; 36 frames HTTP |
| EV-02 | Estadísticas → Conversaciones → IPv4 | n/a | Top externos: 157.245.142.66, 23.227.198.203, 87.238.33.8 |
| EV-03 / EV-04 | `frame.number==4` · Seguir → HTTP | 4, stream 0 | Cookie `_u` y respuesta gzip `Copper.txt` |
| EV-05 | `tls.handshake.type==1 && tls.handshake.extensions_server_name in {…}` | 505… | SNI de C2 |
| EV-06 | `tls.handshake.type==11 && ip.src==157.245.142.66` | 507 | Emisor `Internet Widgits Pty Ltd` |
| EV-07 | `tls.handshake.extensions_server_name=="antnosience.com"` | 505… | Intervalo ~300 s |
| EV-08 | `tcp.port==757 && tcp.flags.syn==1 && tcp.flags.ack==0` | 5737… | 33 SYN, 21:54–22:06 |
| EV-09 | DNS/SNI `filebin`, `bitbit`, `bupdater.com` | 5075–5740 | Secuencia en 10 s |
| EV-10 | `samr && frame.number>=820 && frame.number<=860` | 824–859 | `LookupNames: Domain Admins` |
| EV-12 | `kerberos.CNameString && kerberos.msg_type in {10,11}` | 4150–4306 | `patrick.zimmerman` |
| EV-13 | `dhcp` | 3771–3774 | `DESKTOP-5QS3D5D`, `00:60:52:b7:33:0f` |
| EV-14 | Archivo → Exportar objetos → HTTP | 498 | `application/gzip` 393 kB |
| EV-15 | `tcp.stream==107 && (smb2.cmd==3 \|\| srvsvc)` | 7391–7445 | `STATUS_ACCESS_DENIED` en `ADMIN$`/`C$` |
| EV-16 | Gráfico de Client Hello por SNI (script Python) | n/a | Beaconing y ráfaga TCP/757 |

## Anexo B. Hashes de objetos extraídos

| Protocolo | Objeto | Bytes | Tipo | SHA256 |
|---|---|---|---|---|
| HTTP | `Copper.txt` (gzip) | 393 277 | IcedID | `ac64292e91738bf97842e7e5d28373a3a52bdb0aa2bc48a0df512e34d1b41501` |
| HTTP | `r3.i.lencr.org/` | 1 306 | Certificado X.509 (legítimo) | `67add1166b020ae61b8f5fc96813c04c2aa589960796865572a3c7e737613dfd` |
| SMB | `gpt.ini` (×6) | 22 | GPO por defecto (legítimo) | `4cac14573e271cd786fdfc02287143fd3de95cbbd84754d29bd3387ecd914669` |
| SMB | `GptTmpl.inf` (×3) | 1 098 | GPO por defecto (legítimo) | `01406b7bd612a8321213382482e44ea2c7b5467b57e17e9c135eab2a8221faea` |
| SMB | `Registry.pol` (×3) | 2 800 | GPO por defecto (legítimo) | `c59c0562f9cdcc2c4972e84007e21ed7aaa3a626410d1232fab1a919ed69bb77` |

## Anexo C. Alertas de Suricata (ET Open)

```text
  216  ET INFO OpenSSL Demo CA - Internet Widgits Pty (O)
   11  ET DNS Query to a *.top domain - Likely Hostile
    1  ET MALWARE Win32/IcedID Requesting Encoded Binary M4        (prioridad 1)
    1  ET MALWARE Win32/IcedID Request Cookie                      (prioridad 1)
    1  ET FILE_SHARING Observed DNS Query to Abused File Sharing Domain (filebin .net)
    1  ET INFO Observed Abused File Sharing Domain in TLS SNI (filebin .net)
    1  ET INFO HTTP Request to a *.top domain
    1  ET HUNTING Request to .TOP Domain with Minimal Headers
    3  SURICATA Applayer Detect protocol only one direction        (descartada)
```

## Anexo D. Reglas de detección propuestas (validadas)

Reglas escritas para este caso y **probadas contra el PCAP con Suricata 8.0.8**: todas disparan. Resultado: 1 alerta de cookie IcedID, 139 DNS a C2, 30 SNI `bupdater.com`, 1 alerta de TCP/757 (con *threshold*), 216 certificados autofirmados y 4 accesos a `ADMIN$`/`C$`.

```text
alert http $HOME_NET any -> $EXTERNAL_NET any (msg:"IR-2022-0321 IcedID cookie _u con hostname/usuario en hex"; flow:established,to_server; http.method; content:"GET"; http.cookie; content:"_gat="; content:"_u="; distance:0; pcre:"/_u=[0-9A-F]{8,}:[0-9A-F]{8,}:[0-9A-F]{16,}/C"; classtype:trojan-activity; sid:9000001; rev:1;)

alert dns $HOME_NET any -> any any (msg:"IR-2022-0321 DNS a dominio C2 IcedID"; dns.query; pcre:"/^(antnosience\.com|seaskysafe\.com|dilimoretast\.com|otectagain\.top|oceriesfornot\.top)$/i"; classtype:command-and-control; sid:9000002; rev:1;)

alert tls $HOME_NET any -> $EXTERNAL_NET any (msg:"IR-2022-0321 SNI C2 bupdater.com"; tls.sni; content:"bupdater.com"; nocase; endswith; classtype:command-and-control; sid:9000003; rev:1;)

alert tcp $HOME_NET any -> $EXTERNAL_NET 757 (msg:"IR-2022-0321 Conexion saliente a TCP/757 (C2 en puerto no estandar)"; flow:to_server; flags:S,12; threshold:type limit, track by_src, count 1, seconds 600; classtype:command-and-control; sid:9000004; rev:1;)

alert tls $EXTERNAL_NET any -> $HOME_NET any (msg:"IR-2022-0321 Certificado autofirmado OpenSSL por defecto CN=localhost"; tls.cert_subject; content:"CN=localhost"; tls.cert_issuer; content:"Internet Widgits Pty Ltd"; classtype:bad-unknown; sid:9000005; rev:1;)

alert smb $HOME_NET any -> $HOME_NET any (msg:"IR-2022-0321 Acceso SMB a recurso administrativo ADMIN$/C$ desde estacion"; flow:to_server; smb.share; pcre:"/(ADMIN|C)\$$/i"; classtype:policy-violation; sid:9000006; rev:2;)
```

```bash
docker run --rm --network none -v $PWD/pcaps:/pcaps:ro -v $PWD/analisis/reglas_propias:/r:ro -v $PWD/out:/out \
  jasonish/suricata:latest -r /pcaps/2022-03-21-traffic-analysis-exercise.pcap -S /r/ir-2022-0321.rules -l /out -k none
```

## Anexo E. Glosario y referencias

- **C2 (Command & Control):** infraestructura desde la que el atacante controla el equipo infectado.
- **Beaconing:** conexiones periódicas del malware a su C2 para recibir órdenes.
- **SNI:** nombre del servidor que el cliente envía en claro al iniciar TLS.
- **JA4:** huella del *Client Hello* TLS que identifica la biblioteca o el programa cliente.
- **Defang:** modificar un IoC (`[.]`, `hxxp`) para que no sea clicable.
- **TLP:** *Traffic Light Protocol* v2.0 (FIRST), marca de distribución de la información.

Referencias: NIST SP 800-61r3 *Incident Response Recommendations and Considerations for Cybersecurity Risk Management* (2025) · NIST SP 800-86 *Guide to Integrating Forensic Techniques into Incident Response* · MITRE ATT&CK Enterprise ([attack.mitre.org](https://attack.mitre.org/)) · FIRST TLP 2.0 · Emerging Threats Open ruleset · malware-traffic-analysis.net, ejercicio 2022-03-21 (fuente del PCAP).
