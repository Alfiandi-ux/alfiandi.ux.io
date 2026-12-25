#!/usr/bin/env bash
cd "$(dirname "$0")" || exit 1
echo "Portofolio berjalan di http://localhost:4173"
python3 -m http.server 4173
