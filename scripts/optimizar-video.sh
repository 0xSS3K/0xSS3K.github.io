#!/usr/bin/env bash
# Comprime un video para publicarlo en el blog con ![[nombre.mp4]].
#
#   scripts/optimizar-video.sh grabacion.mkv "contenido/Posts/Artículos/wazuh-suricata.mp4" [segundo-del-poster]
#
# Genera junto al .mp4 un poster .jpg con el mismo nombre (el blog lo usa solo).
# H.264 + AAC con faststart: se reproduce en cualquier navegador y empieza a
# verse antes de terminar de descargarse. Máximo 1080p y 30 fps; para
# grabaciones de pantalla es de sobra y reduce mucho el peso.
#
# Variables opcionales: CRF (default 28; menor = más calidad y peso),
# HEIGHT (default 1080; usa 720 para videos largos).
set -euo pipefail

in=${1:?uso: $0 entrada salida.mp4 [segundo-del-poster]}
out=${2:?uso: $0 entrada salida.mp4 [segundo-del-poster]}
poster_at=${3:-5}
crf=${CRF:-28}
height=${HEIGHT:-1080}

[[ $out == *.mp4 ]] || { echo "La salida debe terminar en .mp4" >&2; exit 1; }
mkdir -p "$(dirname "$out")"

ffmpeg -hide_banner -loglevel warning -stats -y -i "$in" \
  -map 0:v:0 -map '0:a:0?' \
  -vf "scale=-2:'min($height,ih)',fps='min(30,source_fps)'" \
  -c:v libx264 -preset slow -crf "$crf" -profile:v high -pix_fmt yuv420p \
  -c:a aac -b:a 96k -ac 1 \
  -movflags +faststart \
  "$out"

ffmpeg -hide_banner -loglevel error -y -ss "$poster_at" -i "$out" -frames:v 1 \
  -vf "scale=-2:'min(720,ih)'" -q:v 4 "${out%.mp4}.jpg"

bytes=$(stat -c %s "$out")
mb=$(( bytes / 1024 / 1024 ))
echo "Listo: $out (${mb} MB) + poster ${out%.mp4}.jpg"
if (( mb >= 95 )); then
  echo "ERROR: GitHub rechaza archivos de más de 100 MB. Sube CRF (p. ej. CRF=32) o usa HEIGHT=720, o publícalo en YouTube." >&2
  exit 2
elif (( mb >= 50 )); then
  echo "Aviso: pesa más de 50 MB. Funciona, pero cada versión queda para siempre en el historial de git; para videos largos conviene YouTube (no listado)." >&2
fi
