#!/bin/sh
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0])>=22?0:1)'; then
  echo "Instalá Node.js 22 o posterior desde https://nodejs.org/es/download y volvé a abrir Atlas."
  printf 'Pulsá Enter para cerrar. '
  read -r _answer
  exit 1
fi
node ./atlas.mjs || { printf 'Pulsá Enter para cerrar. '; read -r _answer; }
