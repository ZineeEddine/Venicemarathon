#!/bin/bash
ROOT="$(cd "$(dirname "$0")" && pwd)"
API="$ROOT/Venicemarathon-Api"
APP="$ROOT/Venicemarathon-App"
LOG="$ROOT/api.log"
ADB="${ADB:-$HOME/Library/Android/sdk/platform-tools/adb}"
URL="http://localhost:8080"

load() {
  [ -f "$1" ] || return 0
  while IFS= read -r line || [ -n "$line" ]; do
    line="${line%$'\r'}"; line="${line#export }"
    key="${line%%=*}"; val="${line#*=}"
    case "$key" in DATABASE_URL|DATABASE_USER|DATABASE_PASSWORD|JWT_SECRET) ;; *) continue ;; esac
    val="${val#[\"\']}"; val="${val%[\"\']}"
    if [ -n "$val" ] && [ -z "${!key}" ]; then export "$key=$val"; echo "$key trouvé dans $1"; fi
  done < "$1"
}

ask() {
  hide=""; [ "$1" = DATABASE_PASSWORD ] && hide="-s"
  while [ -z "${!1}" ]; do
    printf '%s : ' "$2"; IFS= read -r $hide value || exit 1
    export "$1=$value"; echo
  done
}

if curl -s -m 3 "$URL/health/up" >/dev/null; then
  echo "API déjà lancée."
else
  for f in "$API/.env" "$ROOT/.env" "$ROOT"/launch "$ROOT"/launch/* "$ROOT"/launch/.env; do load "$f"; done
  if [ -z "$DATABASE_URL" ] || [ -z "$DATABASE_USER" ] || [ -z "$DATABASE_PASSWORD" ]; then
    echo "Variables manquantes : Supabase > ton projet > Connect > Session pooler"
    ask DATABASE_URL "URL (jdbc:postgresql://HOTE:5432/postgres?sslmode=require)"
    ask DATABASE_USER "Utilisateur (postgres.xxxx)"
    ask DATABASE_PASSWORD "Mot de passe de la base (invisible)"
    if [ ! -f "$API/.env" ]; then
      printf 'DATABASE_URL=%s\nDATABASE_USER=%s\nDATABASE_PASSWORD=%s\n' "$DATABASE_URL" "$DATABASE_USER" "$DATABASE_PASSWORD" > "$API/.env"
      grep -qxF '.env' "$API/.gitignore" 2>/dev/null || printf '\n.env\n' >> "$API/.gitignore"
      echo "Enregistré dans $API/.env"
    fi
  fi
  echo "Démarrage de l'API..."
  (cd "$API" && exec ./gradlew run) > "$LOG" 2>&1 &
  API_PID=$!
  trap 'kill $API_PID $TAIL_PID 2>/dev/null' EXIT
  until curl -s -m 3 "$URL/health/up" >/dev/null; do
    kill -0 $API_PID 2>/dev/null || { echo "L'API A PLANTÉ :"; grep -m5 -E 'Exception|error:|wrong' "$LOG"; tail -n 5 "$LOG"; exit 1; }
    sleep 2
  done
  tail -n 0 -f "$LOG" & TAIL_PID=$!
fi

code=$(curl -s -o /dev/null -w '%{http_code}' -m 30 -X POST "$URL/auth/forgot-password" -H 'Content-Type: application/json' -d '{"email":"test-connexion@example.invalid"}')
if [ "$code" != "202" ]; then
  echo "API lancée mais BASE INJOIGNABLE (code $code). Vérifie $API/.env"
  grep -m5 -E 'Exception|FATAL' "$LOG" 2>/dev/null
  exit 1
fi
echo "API + base Supabase OK"

"$ADB" -e reverse tcp:8080 tcp:8080 || { echo "Ouvre l'émulateur Android, puis relance."; exit 1; }
cd "$APP" && EXPO_PUBLIC_API_URL="$URL" npx expo start -c --android
