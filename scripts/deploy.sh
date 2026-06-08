#!/bin/bash
# Deploy-Script für KI Labor Schule auf Hetzner
# Aufruf: bash /opt/ki-labor-schule/scripts/deploy.sh
set -e

APP_DIR="/opt/ki-labor-schule"
SERVICE="ki-labor-schule"

echo ""
echo "══════════════════════════════════════════"
echo "  KI Labor Schule — Deploy $(date '+%d.%m.%Y %H:%M')"
echo "══════════════════════════════════════════"

cd "$APP_DIR"

# ── 1. Pull ────────────────────────────────────────────────────────────────
echo ""
echo "▶ 1/7  Git pull..."
BEFORE=$(git rev-parse HEAD)
git pull
AFTER=$(git rev-parse HEAD)

if [ "$BEFORE" = "$AFTER" ]; then
  echo "     Keine neuen Commits. Trotzdem weiter (erzwungener Deploy)."
fi

# ── 2. Install ─────────────────────────────────────────────────────────────
echo ""
echo "▶ 2/7  npm install..."
npm install --silent

# ── 3. DB-Schema (automatisch erkennen) ───────────────────────────────────
echo ""
echo "▶ 3/7  Schema-Check..."
SCHEMA_CHANGED=false
if [ "$BEFORE" != "$AFTER" ]; then
  if git diff "$BEFORE" "$AFTER" --name-only | grep -q "src/db/schema.ts"; then
    SCHEMA_CHANGED=true
  fi
fi

if [ "$SCHEMA_CHANGED" = true ]; then
  echo "     ⚠  schema.ts geändert → db:push wird ausgeführt..."
  npm run db:push
  echo "     ✓  Schema aktualisiert."
else
  echo "     ✓  Kein Schema-Update nötig."
fi

# ── 4. Build ───────────────────────────────────────────────────────────────
echo ""
echo "▶ 4/7  npm run build..."
npm run build
echo "     ✓  Build erfolgreich."

# ── 5. Static Assets ──────────────────────────────────────────────────────
echo ""
echo "▶ 5/7  Static Assets kopieren..."
rm -rf .next/standalone/.next/static
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public
echo "     ✓  Assets aktualisiert."

# ── 6. Cache leeren ────────────────────────────────────────────────────────
echo ""
echo "▶ 6/7  Next.js Cache löschen..."
rm -rf .next/standalone/.next/cache
echo "     ✓  Cache geleert."

# ── 7. Restart & Verify ────────────────────────────────────────────────────
echo ""
echo "▶ 7/7  Service neu starten..."
systemctl restart "$SERVICE"
sleep 4

if systemctl is-active --quiet "$SERVICE"; then
  echo "     ✓  Service läuft."
else
  echo "     ✗  Service startet nicht! Letzte Logs:"
  journalctl -u "$SERVICE" -n 30 --no-pager
  exit 1
fi

# ── Health-Check ───────────────────────────────────────────────────────────
HTTP=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8766/api/health)
if [ "$HTTP" = "200" ]; then
  echo "     ✓  Health-Check OK (HTTP $HTTP)."
else
  echo "     ⚠  Health-Check: HTTP $HTTP — bitte manuell prüfen."
fi

echo ""
echo "══════════════════════════════════════════"
echo "  ✅  Deploy abgeschlossen!"
echo "══════════════════════════════════════════"
echo ""
