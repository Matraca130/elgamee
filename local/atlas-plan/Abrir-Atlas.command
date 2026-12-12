#!/bin/sh
# O Finder abre este arquivo no Terminal. Trabalhe sempre na pasta do mapa.
PATH=/usr/bin:/bin:/usr/sbin:/sbin
export PATH
unset CDPATH NODE_OPTIONS NODE_PATH PERL5OPT PERL5LIB TAR_OPTIONS GZIP
umask 077

falhar() {
  printf '\n%s\n' "$1" >&2
  if [ -t 0 ]; then
    printf 'Pressione Enter para fechar. '
    read -r resposta
  fi
  exit 1
}

ajuda_node() {
  falhar "$1
Você também pode obter o Node.js 22 ou mais recente em https://nodejs.org/pt-br/download e abrir o Atlas de novo."
}

abrir_mapa() {
  printf 'Abrindo o mapa no navegador. Deixe esta janela aberta enquanto estuda.\n'
  "$1" ./atlas.mjs
  case "$?" in
    0|130) exit 0 ;;
    126|127) ajuda_node 'O Mac não conseguiu abrir esta versão do Node.js.' ;;
    *) falhar 'O Atlas não conseguiu iniciar. Confira a mensagem acima. Se o mapa já estiver aberto, use a janela anterior.' ;;
  esac
}

cd "$(dirname "$0")" ||
  falhar 'Não consegui acessar a pasta do Atlas. No Finder, mova a pasta inteira para Início (Command + Shift + H) e abra o iniciador dentro dela.'
[ -f ./atlas.mjs ] && [ -r ./atlas.mjs ] ||
  falhar 'Não consegui ler atlas.mjs. No Finder, extraia o ZIP inteiro e abra Abrir-Atlas.command junto de atlas.mjs. Se ambos já estiverem juntos, mova a pasta inteira para Início (Command + Shift + H) e tente de novo.'

# Não procure um executável na pasta baixada ou no PATH herdado.
for candidato in /opt/homebrew/bin/node /usr/local/bin/node /opt/local/bin/node /usr/bin/node; do
  if [ -x "$candidato" ] && "$candidato" -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 ? 0 : 1)' 2>/dev/null; then
    abrir_mapa "$candidato"
  fi
done

[ "$(uname -s)" = Darwin ] || ajuda_node 'Este arquivo é para macOS.'
maquina=$(uname -m)
# Um Terminal aberto pelo Rosetta pode informar x86_64 em um Mac com Apple Silicon.
if [ "$maquina" = x86_64 ] && [ "$(sysctl -n hw.optional.arm64 2>/dev/null)" = 1 ]; then
  maquina=arm64
fi

# Arquivos e SHA-256 publicados em https://nodejs.org/en/blog/release/v24.24.0
versao=v24.24.0
case "$maquina" in
  arm64)
    arquitetura=arm64
    sha=a729e07b7a04780eaf657544ab0a6d6c25a64a06f835cbc4caf50d9fe4126e14 ;;
  x86_64)
    arquitetura=x64
    sha=584e8ea7a28ae61bd74d550c23883026b6febf7c0def35588a0ff62128875272 ;;
  *) ajuda_node 'Não reconheci o processador deste Mac.' ;;
esac
pacote=node-$versao-darwin-$arquitetura
case "$HOME" in /*) ;; *) ajuda_node 'Não encontrei a pasta do seu usuário.' ;; esac
base="$HOME/Library/Application Support/Atlas Viral"
cache="$base/runtime"
arquivo="$cache/$pacote.tar.gz"
executavel="$cache/$pacote"
erro_cache='Não consegui preparar a pasta privada do Atlas. Confira as permissões e o espaço livre no Mac.'
for pasta in "$base" "$cache"; do
  [ ! -L "$pasta" ] && mkdir -p "$pasta" && [ -O "$pasta" ] && chmod 700 "$pasta" ||
    ajuda_node "$erro_cache"
done
for item in "$arquivo" "$executavel"; do
  if [ -L "$item" ] || { [ -e "$item" ] && [ ! -f "$item" ]; }; then
    ajuda_node "$erro_cache"
  fi
done

verificar() {
  soma=$(shasum -a 256 < "$1") && [ "$soma" = "$sha  -" ]
}

command -v shasum >/dev/null || ajuda_node 'O Mac não conseguiu verificar a integridade do Node.js.'
temporario=$(mktemp -d "$cache/.preparo.XXXXXXXX") || ajuda_node "$erro_cache"
trap 'rm -rf "$temporario"' 0
trap 'exit 1' HUP INT TERM
if [ ! -f "$arquivo" ] || ! verificar "$arquivo"; then
  printf 'Preparando o Atlas. Vou baixar o Node.js %s LTS de nodejs.org e verificar o arquivo.\n' "$versao"
  printf 'A cópia fica na sua pasta de usuário e será reutilizada nas próximas vezes.\n'
  curl -q --proto '=https' --location --max-redirs 3 --proto-redir '=https' \
    --fail --show-error --progress-bar --connect-timeout 15 --max-time 300 \
    --output "$temporario/node.tar.gz" "https://nodejs.org/dist/$versao/$pacote.tar.gz" ||
    ajuda_node 'Não consegui baixar o Node.js. Confira a internet e abra o Atlas novamente.'
  verificar "$temporario/node.tar.gz" ||
    ajuda_node 'A verificação de segurança do arquivo falhou. A cópia baixada não foi executada.'
  mv -f "$temporario/node.tar.gz" "$arquivo" || ajuda_node "$erro_cache"
fi

# Antes de reutilizar o executável, compare-o com o conteúdo do arquivo verificado.
if [ ! -x "$executavel" ] || [ ! -s "$executavel" ] ||
    ! tar -xzOf "$arquivo" "$pacote/bin/node" | cmp -s - "$executavel"; then
  tar -xzf "$arquivo" -C "$temporario" "$pacote/bin/node" &&
    chmod 700 "$temporario/$pacote/bin/node" &&
    mv -f "$temporario/$pacote/bin/node" "$executavel" ||
    ajuda_node 'Não consegui extrair o Node.js. Confira o espaço livre e abra o Atlas novamente.'
fi
rm -rf "$temporario"
trap - 0 HUP INT TERM
abrir_mapa "$executavel"
