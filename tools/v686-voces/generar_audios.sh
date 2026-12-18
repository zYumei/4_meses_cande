#!/usr/bin/env bash
# Ejecutar desde Git Bash, sin escribir la clave en el comando.
set -u
cd -- "$(dirname -- "${BASH_SOURCE[0]}")" || exit 1
trap 'unset GEMINI_API_KEY' EXIT
trap 'exit 130' INT
if command -v py >/dev/null 2>&1 && py -3 --version >/dev/null 2>&1; then
  PY=(py -3)
elif command -v python >/dev/null 2>&1 && python --version >/dev/null 2>&1; then
  PY=(python)
elif command -v python3 >/dev/null 2>&1; then
  PY=(python3)
else
  echo "No se encontró Python 3. Instalalo y volvé a ejecutar este script."
  exit 1
fi
if [[ "${1:-}" == "--estado" || "${1:-}" == "--instalar" || "${1:-}" == "--verificar" ]]; then
  "${PY[@]}" -u generar_voces.py "$1"
  exit $?
fi
unset GEMINI_API_KEY
echo "BASGIATH - 222 LOCUCIONES NUEVAS O MODIFICADAS V68.6"
echo "Las claves no se imprimen ni se guardan."
echo "La cuota es por proyecto, no por clave. Usá credenciales autorizadas con cuota disponible."
while true; do
  read -r -s -p "Pega tu clave API (Enter vacío para salir): " GEMINI_API_KEY || { echo; exit 0; }
  echo
  if [[ -z "$GEMINI_API_KEY" ]]; then echo "Progreso conservado."; exit 0; fi
  export GEMINI_API_KEY
  "${PY[@]}" -u generar_voces.py
  status=$?
  unset GEMINI_API_KEY
  case "$status" in
    0) echo "Generación finalizada."; exit 0 ;;
    75) echo "Podés reanudar cuando la cuota se restablezca, o usar otra credencial autorizada con cuota disponible." ;;
    *) echo "El script se detuvo. Ejecutá este mismo archivo para reanudar."; exit "$status" ;;
  esac
done

