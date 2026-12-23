#!/usr/bin/env bash
# Abre o ASHBREAK num Chrome separado, usando a placa NVIDIA quando existir.
cd "$(dirname "$(readlink -f "$0")")" || exit 1
URL=http://localhost:5188
curl -s -o /dev/null --max-time 2 "$URL" || { setsid node server.js >/dev/null 2>&1 < /dev/null & sleep 1; }
# quem já jogava com o nome antigo continua no mesmo perfil, com as configurações salvas
PERFIL="$HOME/.ashbreak-chrome"; [ -d "$HOME/.gridfall-chrome" ] && PERFIL="$HOME/.gridfall-chrome"
ARGS=(--user-data-dir="$PERFIL" --no-first-run --no-default-browser-check)
NV=/usr/share/glvnd/egl_vendor.d/10_nvidia.json
if [ -e "$NV" ] && [ -e /dev/nvidiactl ]; then
  export __EGL_VENDOR_LIBRARY_FILENAMES="$NV" __NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia
  ARGS+=(--use-angle=gl-egl --ignore-gpu-blocklist)
fi
setsid google-chrome "${ARGS[@]}" "$URL" >/dev/null 2>&1 < /dev/null &
echo "ASHBREAK aberto em $URL"
