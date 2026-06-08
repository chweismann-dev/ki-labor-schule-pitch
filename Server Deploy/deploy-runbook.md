# Server Deploy Runbook

Dieses Dokument ist für Claude gedacht, um ein neues Projekt **automatisiert und schnell** auf dem Hetzner-Server zu deployen.

---

## Server-Zugang (immer gleich)

```
SSH:    ssh -i ~/.ssh/id_ed25519 root@188.245.203.167
OS:     Ubuntu 24.04
nginx:  aktiv, SSL via certbot, UFW aktiv
Apps:   /opt/<projektname>/
Ports:  ZSL läuft auf 8765 → nächsten freien Port wählen (8766, 8767 …)
```

---

## Schritt 1 — Infos vom Nutzer einholen

**Claude fragt diese Punkte ab (einzeln, der Reihe nach):**

| # | Frage | Beispiel |
|---|---|---|
| 1 | GitHub-Repo-URL? | `https://github.com/chweismann-dev/mein-projekt` |
| 2 | App-Name (kurz, ohne Leerzeichen)? | `mein-projekt` |
| 3 | Runtime? | Python / Node.js / Anderes |
| 4 | Start-Befehl (was startet die App)? | `python gui/main.py` / `node index.js` |
| 5 | Port (welchen Port hört die App auf)? | `8766` |
| 6 | Domain oder Subdomain? | `meinprojekt.de` / `tool.fortbildungsfinder-bw.de` |
| 7 | Passwortschutz (ja/nein + Nutzer/Passwort)? | `ja: admin / Passwort123` |
| 8 | Umgebungsvariablen nötig (z. B. API-Keys)? | `ja: OPENAI_KEY=sk-...` |

Wenn alle Infos bekannt: weiter mit Schritt 2.

---

## Schritt 2 — Repo auf Server klonen

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  git clone https://github.com/chweismann-dev/APP_NAME /opt/APP_NAME &&
  echo DONE
"
```

> `APP_NAME` durch tatsächlichen App-Namen ersetzen.

---

## Schritt 3 — Runtime einrichten

### Python (Standard)

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  cd /opt/APP_NAME &&
  python3 -m venv venv &&
  venv/bin/pip install --upgrade pip &&
  venv/bin/pip install -r requirements.txt &&
  echo DONE
"
```

### Node.js

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  cd /opt/APP_NAME &&
  npm install --production &&
  echo DONE
"
```

### Node.js / Next.js (Production Build)

Next.js muss nach dem Install kompiliert werden. Außerdem `.env.local` mit echten Secrets anlegen:

```bash
# 1. .env.local auf Server erstellen (Secrets eintragen):
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "cat > /opt/APP_NAME/.env.local << 'EOF'
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
GEMINI_API_KEY=dein-echter-api-key
ADMIN_SESSION_SECRET=dein-64-zeichen-hex-secret
ADMIN_BOOTSTRAP_EMAIL=admin@kilabor-schule.de
ADMIN_BOOTSTRAP_PASSWORD=starkes-einmal-passwort
EOF
"

# 2. Production Build ausführen:
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  cd /opt/APP_NAME &&
  npm run build &&
  echo BUILD_DONE
"

# 3. Datenbank-Schema anlegen (einmalig, oder nach Schema-Änderungen):
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  cd /opt/APP_NAME &&
  npm run db:push &&
  echo DB_DONE
"
```

Systemd-Service für Next.js (statt Python-Version):

```ini
[Service]
Type=simple
User=root
WorkingDirectory=/opt/APP_NAME
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=5
Environment=NODE_ENV=production
Environment=PORT=APP_PORT
# ENV_VARS_HERE
```

> Für Updates immer: `git pull && npm install --production && npm run build && npm run db:push && systemctl restart APP_NAME`

---

## Schritt 4 — Systemd-Service erstellen

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "cat > /etc/systemd/system/APP_NAME.service << 'EOF'
[Unit]
Description=APP_NAME Web App
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/APP_NAME
ExecStart=/opt/APP_NAME/venv/bin/python START_COMMAND
Restart=always
RestartSec=5
Environment=PYTHONUNBUFFERED=1
# ENV_VARS_HERE

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload &&
systemctl enable APP_NAME &&
systemctl start APP_NAME &&
systemctl is-active APP_NAME
"
```

> Platzhalter ersetzen:
> - `APP_NAME` → App-Name
> - `START_COMMAND` → z. B. `gui/main.py` (nur der Teil nach `python`)
> - `# ENV_VARS_HERE` → z. B. `Environment=OPENAI_KEY=sk-...` (eine Zeile pro Variable)
> - Für Node: `ExecStart=/usr/bin/node /opt/APP_NAME/index.js`

---

## Schritt 5 — nginx konfigurieren

### Ohne Passwortschutz

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "cat > /etc/nginx/sites-available/APP_NAME << 'EOF'
server {
    listen 80;
    server_name DOMAIN_NAME;

    location / {
        proxy_pass http://127.0.0.1:PORT;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 120s;
    }
}
EOF
ln -sf /etc/nginx/sites-available/APP_NAME /etc/nginx/sites-enabled/APP_NAME &&
nginx -t &&
systemctl reload nginx &&
echo DONE
"
```

### Mit Passwortschutz (zusätzlich)

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  htpasswd -b /etc/nginx/.htpasswd USER PASSWORT &&
  echo DONE
"
```

Dann in der nginx-Konfiguration im `location /`-Block ergänzen:
```nginx
auth_basic \"Geschützter Bereich\";
auth_basic_user_file /etc/nginx/.htpasswd;
```

---

## Schritt 6 — SSL-Zertifikat (Let's Encrypt)

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  certbot --nginx -d DOMAIN_NAME --non-interactive --agree-tos -m ch.weismann@gmail.com &&
  echo DONE
"
```

> Voraussetzung: DNS A-Record für `DOMAIN_NAME` zeigt bereits auf `188.245.203.167`.
> DNS-Änderungen brauchen bis zu 24 h — am besten vorher prüfen: `nslookup DOMAIN_NAME`

---

## Schritt 7 — Verify

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  systemctl is-active APP_NAME &&
  systemctl status APP_NAME --no-pager -n 20
"
```

Dann im Browser: `https://DOMAIN_NAME` aufrufen.

---

## Schritt 8 — Deployment-Update einrichten (für spätere Updates)

Für künftige Updates reicht dann immer:

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  cd /opt/APP_NAME &&
  git pull &&
  systemctl restart APP_NAME &&
  echo DONE
"
```

---

## Troubleshooting

### Service startet nicht
```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "journalctl -u APP_NAME -n 50 --no-pager"
```

### nginx-Fehler
```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "nginx -t && cat /var/log/nginx/error.log | tail -20"
```

### Port bereits belegt
```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "ss -tlnp | grep LISTEN"
```

### requirements.txt fehlt (Python)
```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "ls /opt/APP_NAME/"
```
→ Dann prüfen ob `pyproject.toml` oder `setup.py` statt requirements.txt genutzt wird.

---

## Bestehende Projekte auf dem Server

| App | Pfad | Port | Service | Domain |
|---|---|---|---|---|
| ZSL Fortbildungsfinder | `/opt/zsl-fortbildungsfinder/` | 8765 | `zsl-fortbildungsfinder` | `fortbildungsfinder-bw.de` |
| KI Labor Schule | `/opt/ki-labor-schule/` | 8766 | `ki-labor-schule` | `kilabor-schule.de` |

---

## Checkliste für Claude (selbst abhaken)

- [ ] Alle 8 Infos aus Schritt 1 vorhanden
- [ ] DNS A-Record gesetzt und erreichbar
- [ ] Repo erfolgreich geklont
- [ ] Runtime installiert (requirements.txt / npm install)
- [ ] Service läuft (`systemctl is-active` = `active`)
- [ ] nginx konfiguriert und neu geladen
- [ ] SSL-Zertifikat ausgestellt
- [ ] App im Browser erreichbar
- [ ] Passwortschutz getestet (falls aktiviert)
