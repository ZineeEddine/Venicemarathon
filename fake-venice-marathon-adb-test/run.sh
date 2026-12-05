#!/usr/bin/env bash
set -Eeuo pipefail

# Venice Marathon 2026 - GPX replay for Android Studio Emulator
# Usage:
#   ./run.sh venice2026.gpx
#   DURATION_MINUTES=15 ./run.sh venice2026.gpx
#   DURATION_MINUTES=240 INTERVAL=1 ./run.sh venice2026.gpx
#
# DURATION_MINUTES = durée réelle de lecture du parcours complet.
# Exemple : 240 = 4 heures ; 15 = parcours complet accéléré en 15 minutes.

GPX_FILE="${1:-venice2026.gpx}"
DURATION_MINUTES="${DURATION_MINUTES:-240}"
INTERVAL="${INTERVAL:-1}"

command -v adb >/dev/null 2>&1 || {
  echo "ERREUR: adb introuvable. Ajoute platform-tools au PATH." >&2
  exit 1
}
command -v python3 >/dev/null 2>&1 || {
  echo "ERREUR: python3 est nécessaire." >&2
  exit 1
}
[[ -f "$GPX_FILE" ]] || {
  echo "ERREUR: fichier GPX introuvable: $GPX_FILE" >&2
  exit 1
}

python3 - "$GPX_FILE" "$DURATION_MINUTES" "$INTERVAL" <<'PY'
import sys, math, time, subprocess, xml.etree.ElementTree as ET, bisect

gpx_file = sys.argv[1]
duration_minutes = float(sys.argv[2])
interval = float(sys.argv[3])

if duration_minutes <= 0 or interval <= 0:
    raise SystemExit("DURATION_MINUTES et INTERVAL doivent être > 0.")

def local(tag):
    return tag.rsplit("}", 1)[-1]

root = ET.parse(gpx_file).getroot()
points = []
# Accepte les points d'une trace (<trkpt>) ou d'une route (<rtept>).
for el in root.iter():
    if local(el.tag) in ("trkpt", "rtept"):
        lat, lon = el.attrib.get("lat"), el.attrib.get("lon")
        if lat is not None and lon is not None:
            points.append((float(lat), float(lon)))

if len(points) < 2:
    raise SystemExit("GPX invalide: moins de deux points GPS (trkpt/rtept).")

def haversine(a, b):
    lat1, lon1 = map(math.radians, a)
    lat2, lon2 = map(math.radians, b)
    dlat, dlon = lat2-lat1, lon2-lon1
    h = math.sin(dlat/2)**2 + math.cos(lat1)*math.cos(lat2)*math.sin(dlon/2)**2
    return 6371000.0 * 2 * math.asin(math.sqrt(h))

cumulative = [0.0]
for i in range(1, len(points)):
    cumulative.append(cumulative[-1] + haversine(points[i-1], points[i]))

total_m = cumulative[-1]
if total_m < 1000:
    raise SystemExit(f"Distance GPX trop courte ({total_m:.0f} m). Vérifie le fichier.")

duration_s = duration_minutes * 60.0
steps = max(1, math.ceil(duration_s / interval))
print(f"Points GPX : {len(points)}")
print(f"Distance calculée : {total_m/1000:.3f} km")
print(f"Durée de simulation : {duration_minutes:g} min")
print(f"Vitesse moyenne simulée : {total_m/1000/(duration_s/3600):.2f} km/h")
print("Vérification de l'émulateur...")

state = subprocess.run(["adb", "get-state"], capture_output=True, text=True)
if state.returncode != 0 or "device" not in state.stdout:
    raise SystemExit("Aucun émulateur ADB prêt. Démarre Android Studio Emulator puis réessaie.")

def interpolate(distance):
    idx = bisect.bisect_left(cumulative, distance)
    if idx <= 0:
        return points[0]
    if idx >= len(points):
        return points[-1]
    d0, d1 = cumulative[idx-1], cumulative[idx]
    if d1 == d0:
        return points[idx]
    f = (distance-d0)/(d1-d0)
    a, b = points[idx-1], points[idx]
    return (a[0] + (b[0]-a[0])*f, a[1] + (b[1]-a[1])*f)

def send_fix(lat, lon):
    # La console Android Emulator attend LONGITUDE puis LATITUDE.
    subprocess.run(
        ["adb", "emu", "geo", "fix", f"{lon:.8f}", f"{lat:.8f}"],
        check=True, stdout=subprocess.DEVNULL
    )

print("Envoi de la position de départ...")
send_fix(*points[0])
time.sleep(2)
print("Simulation démarrée. Ctrl+C pour arrêter.")

start = time.monotonic()
last_report = -1
try:
    for n in range(1, steps + 1):
        target_time = min(n * interval, duration_s)
        distance = total_m * target_time / duration_s
        lat, lon = interpolate(distance)
        send_fix(lat, lon)

        km = distance / 1000.0
        pct = 100.0 * target_time / duration_s
        report_bucket = int(km)
        if report_bucket != last_report or n == steps:
            print(f"\rDistance simulée : {km:6.2f} / {total_m/1000:.2f} km "
                  f"({pct:5.1f} %)  GPS: {lat:.6f}, {lon:.6f}", flush=True)
            last_report = report_bucket

        if n < steps:
            remaining = start + target_time + interval - time.monotonic()
            if remaining > 0:
                time.sleep(remaining)

    send_fix(*points[-1])
    print("\nParcours terminé : arrivée GPX envoyée à l'émulateur.")
except KeyboardInterrupt:
    print("\nSimulation interrompue par Ctrl+C.")
PY
