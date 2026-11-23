---
title: "Informe forense de tráfico de red: IcedID y C2 de post-explotación"
date: 2026-11-23
description: "Informe DFIR sobre una captura PCAP: infección por IcedID, beaconing TLS, segunda fase en el puerto 757, reconocimiento de Active Directory e intento de movimiento lateral. Incluye IoC, ATT&CK, línea de tiempo y reglas Suricata probadas."
tags: ["dfir", "forense", "wireshark", "malware", "blue-team", "suricata", "zeek"]
draft: false
---

Informe de respuesta a incidentes sobre el ejercicio del 21 de marzo de 2022 de malware-traffic-analysis.net. Analicé la captura con Wireshark, Zeek y Suricata para reconstruir qué pasó en el equipo infectado: la descarga de IcedID, el canal de control, una segunda fase descargada desde filebin.net y un intento de acceso a los recursos administrativos del controlador de dominio que terminó denegado.

El documento sigue la estructura de un informe profesional: resumen ejecutivo, metodología, cadena de custodia, hallazgos con capturas de cada evidencia, línea de tiempo, indicadores de compromiso, mapeo a MITRE ATT&CK, recomendaciones y reglas de detección probadas contra el PCAP.

La empresa y los usuarios son ficticios. Los dominios e IP sí fueron infraestructura maliciosa real, por eso aparecen neutralizados.

![[informe-ir-2022-0321.pdf|Informe IR-2022-0321: análisis forense de tráfico de red]]
