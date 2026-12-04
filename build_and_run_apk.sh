#!/bin/bash
set -e

# ==============================================================================
# Script de Build APK Release & Lancement (App Expo React Native + API Ktor)
# ==============================================================================

ROOT="$(cd "$(dirname "$0")" && pwd)"
API_DIR="$ROOT/Venicemarathon-Api"
APP_DIR="$ROOT/Venicemarathon-App"
APK_PATH="$APP_DIR/android/app/build/outputs/apk/release/app-release.apk"

# Port de l'API Backend
API_PORT=8080

echo "=================================================="
echo "🚀 Initialisation du Build APK & Déploiement"
echo "=================================================="

# 1. Vérification de la présence d'un appareil Android connecté via ADB
echo "📱 1/5. Vérification du téléphone Android connecté..."
DEVICE_COUNT=$(adb devices | grep -v "List" | grep "device$" | wc -l | tr -d ' ')

if [ "$DEVICE_COUNT" -eq 0 ]; then
  echo "❌ ERREUR : Aucun appareil Android connecté via ADB."
  echo "👉 Assure-toi que :"
  echo "   - Ton téléphone est branché en USB (ou connecté en ADB Wi-Fi)."
  echo "   - Le Débogage USB est activé dans les Options Développeur."
  echo "   - Tu as accepté l'autorisation de débogage sur l'écran du téléphone."
  exit 1
fi

DEVICE_ID=$(adb devices | grep -v "List" | grep "device$" | head -n 1 | awk '{print $1}')
echo "✅ Appareil détecté : $DEVICE_ID"

# 2. Configuration ADB Reverse pour relier le téléphone au serveur local Mac
echo ""
echo "🔌 2/5. Configuration du port forwarding (ADB reverse tcp:$API_PORT)..."
adb -s "$DEVICE_ID" reverse tcp:$API_PORT tcp:$API_PORT
echo "✅ Port $API_PORT redirigé avec succès (Device -> Mac 127.0.0.1:$API_PORT)"

# 3. Lancement de l'API Backend s'il n'est pas déjà actif
echo ""
echo "⚙️ 3/5. Vérification et lancement de l'API Backend (Venicemarathon-Api)..."
if lsof -Pi :$API_PORT -sTCP:LISTEN -t >/dev/null ; then
  echo "✅ L'API Backend tourne déjà sur le port $API_PORT."
else
  echo "ℹ️ Démarrage de l'API Backend en arrière-plan..."

  # Chargement des variables d'environnement si présent dans .env ou launch
  if [ -f "$ROOT/.env" ]; then
    set -a
    source "$ROOT/.env"
    set +a
  fi

  export JWT_SECRET="${JWT_SECRET:-$(openssl rand -hex 32)}"

  (cd "$API_DIR" && ./gradlew run) &
  API_PID=$!
  echo "⏳ Attente du démarrage de l'API sur http://localhost:$API_PORT..."

  MAX_ATTEMPTS=30
  ATTEMPT=0
  until curl -s "http://localhost:$API_PORT" >/dev/null || [ $ATTEMPT -eq $MAX_ATTEMPTS ]; do
    sleep 2
    ATTEMPT=$((ATTEMPT + 1))
  done

  if [ $ATTEMPT -eq $MAX_ATTEMPTS ]; then
    echo "⚠️ Attention : L'API prend du temps à répondre, poursuite du build..."
  else
    echo "✅ API Ktor opérationnelle !"
  fi
fi

# 4. Build de l'APK Release autonome avec Expo JS + bundle embarqué
echo ""
echo "📦 4/5. Build de l'APK Standalone (Release)..."
echo "ℹ️ Intégration du JS bundle avec API_URL = http://127.0.0.1:$API_PORT"

cd "$APP_DIR/android"
unset ANDROID_PREFS_ROOT || true
./gradlew clean
EXPO_PUBLIC_API_URL="http://127.0.0.1:$API_PORT" ./gradlew assembleRelease

if [ ! -f "$APK_PATH" ]; then
  echo "❌ ERREUR : La génération de l'APK a échoué. Fichier non trouvé à $APK_PATH"
  exit 1
fi

echo "✅ APK généré avec succès :"
echo "   📍 $APK_PATH"

# 5. Installation et lancement de l'application sur le téléphone
echo ""
echo "📲 5/5. Installation et lancement sur l'appareil $DEVICE_ID..."
adb -s "$DEVICE_ID" install -r "$APK_PATH"

echo "🚀 Lancement de l'application..."
adb -s "$DEVICE_ID" shell am start -n com.anonymous.VeniceMarathon/.MainActivity

echo ""
echo "=================================================="
echo "🎉 DEPLOIEMENT REUSSI !"
echo "=================================================="
echo "• L'application est installée et lancée sur le téléphone."
echo "• L'API répond sur http://127.0.0.1:$API_PORT via ADB reverse."
echo "• OpenStreetMap est utilisé pour la carte (sans dépendance Google Maps)."
echo "=================================================="


