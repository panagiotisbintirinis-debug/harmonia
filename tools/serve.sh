#!/bin/sh
# Τοπικός server για δοκιμή: http://localhost:8000
cd "$(dirname "$0")/.." && exec python3 -m http.server "${1:-8000}"
