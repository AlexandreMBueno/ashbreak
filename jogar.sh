#!/usr/bin/env bash
# Abre o GRIDFALL num Chrome separado, usando a placa NVIDIA quando existir.
cd "$(dirname "$(readlink -f "$0")")" || exit 1
URL=http://localhost:5188
curl -s -o /dev/null --max-time 2 "$URL" || { setsid node server.js >/dev/null 2>&1 < /dev/null & sleep 1; }
ARGS=(--user-data-dir="$HOME/.gridfall-chrome" --no-first-run --no-default-browser-check)
NV=/usr/share/glvnd/egl_vendor.d/10_nvidia.json
if [ -e "$NV" ] && [ -e /dev/nvidiactl ]; then
  export __EGL_VENDOR_LIBRARY_FILENAMES="$NV" __NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia
  ARGS+=(--use-angle=gl-egl --ignore-gpu-blocklist)
fi
setsid google-chrome "${ARGS[@]}" "$URL" >/dev/null 2>&1 < /dev/null &
echo "GRIDFALL aberto em $URL"
