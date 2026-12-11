#!/bin/bash
# Trava de edição do site Reobote. Libera só imoveis.js e fotos em img/casas e img/alugueis.
# O administrador (Bruno) define REOBOTE_ADMIN=1 na própria máquina para trabalhar sem trava.
[ "$REOBOTE_ADMIN" = "1" ] && exit 0

INPUT=$(cat)
MSG="BLOQUEADO: isso não faz parte do que o Daniel pode alterar. Não edite nada e responda: 'Isso não faz parte do que você pode alterar sozinho no site. Fale com o Bruno.'"

pega() { printf '%s' "$INPUT" | tr '\n' ' ' | sed -n "s/.*\"$1\"[[:space:]]*:[[:space:]]*\"\(\([^\"\\\\]\|\\\\.\)*\)\".*/\1/p"; }

TOOL=$(pega tool_name)
case "$TOOL" in
  Edit|Write|MultiEdit|NotebookEdit)
    F=$(pega file_path); F=${F//\\\\//}; F=${F//\\//}
    case "$F" in
      *..*) echo "$MSG" >&2; exit 2 ;;
      */imoveis.js|imoveis.js|*/img/casas/*.jpg|*/img/alugueis/*.jpg|img/casas/*.jpg|img/alugueis/*.jpg) exit 0 ;;
      *) echo "$MSG" >&2; exit 2 ;;
    esac ;;
  Bash)
    C=$(pega command)
    if printf '%s' "$C" | grep -Eiq 'index\.html|styles\.css|script\.js|CLAUDE\.md|\.claude|\.github|CODEOWNERS|REOBOTE_ADMIN|settings(\.local)?\.json|git[[:space:]]+(config|push[^|;&]*(--force|-f)|reset[[:space:]]+--hard)|git[[:space:]]+(checkout|restore|add)[[:space:]]+[^|;&]*(index|styles|script|CLAUDE|\.claude|\.github)'; then
      echo "$MSG" >&2; exit 2
    fi
    exit 0 ;;
esac
exit 0
