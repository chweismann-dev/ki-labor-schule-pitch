# DSGVO-Compliance-Dokumentation — KI-Labor Schule
**Plattform:** kilabor-schule.de  
**Verantwortlicher:** Christian Weismann, Keltenweg 3, 79664 Wehr  
**Kontakt:** ki-labor-schule@zsl.de  
**Dokumentstand:** Juni 2026  
**Klassifikation:** Intern — zu archivieren vor Go-Live

---

## 1. Verzeichnis von Verarbeitungstätigkeiten (VVT) — Art. 30 DSGVO

### 1.1 Allgemeine Angaben zur Verarbeitungstätigkeit

| Feld | Inhalt |
|------|--------|
| **Name der Verarbeitungstätigkeit** | Betrieb der Web-Plattform „KI-Labor Schule" |
| **Verantwortlicher** | Christian Weismann, Keltenweg 3, 79664 Wehr |
| **Kontakt Datenschutz** | ki-labor-schule@zsl.de |
| **Datum der Ersterfassung** | Juni 2026 |
| **Nächste Überprüfung** | Juni 2027 |

### 1.2 Zweck der Verarbeitung

Die Plattform unterstützt Lehrkräfte, Lehrtrainer und Studierende im Bereich KI & Bildung (Baden-Württemberg) bei:
- Wissenschaftlicher Recherche zu KI in der Bildung
- KI-gestützter Erstellung von Fortbildungsdokumenten (Literaturübersichten, OnePager, Fortbildungspläne)
- Zugang zu einer kuratierten Wissensdatenbank (116+ Quellen aus 8 Modulen)

### 1.3 Kategorien betroffener Personen

| Personengruppe | Beschreibung |
|----------------|--------------|
| **Endnutzer (anonym)** | Lehrkräfte, Lehrtrainer, Studierende an Bildungseinrichtungen in Baden-Württemberg — keine Anmeldung erforderlich |
| **Administratoren (intern)** | Interne Redakteure, die Inhalte der Wissensdatenbank pflegen — expliziter Admin-Account erforderlich |

### 1.4 Verarbeitete Datenkategorien

| Datenkategorie | Wo verarbeitet | Zweck | Rechtsgrundlage |
|----------------|---------------|-------|-----------------|
| **Server-Logdaten** (Zeitstempel, URL, HTTP-Status, Datenmenge, Referrer, Browser-Typ) | nginx/systemd-Journal, Hetzner | Betriebssicherheit, Fehlerdiagnose | Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse) |
| **IP-Adressen** (kurzfristig, in-Memory) | Rate-Limit-Store, Node.js-Prozess | Schutz vor Missbrauch (DoS-Prävention) | Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse) |
| **Forschungssitzungs-Daten** (Thema-Text, ausgewählte Module, Zeitstempel) | PostgreSQL auf Hetzner | Anzeige der Recherche-Ergebnisse, statistische Auswertung der Nutzung | Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse) |
| **Chat-Nachrichten an LAbbI** | Transit an Google Gemini API (keine Persistenz) | KI-gestützte Beratung | Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse) |
| **Admin-Zugangsdaten** (Name, E-Mail-Adresse, Passwort-Hash) | PostgreSQL auf Hetzner | Authentifizierung interner Administratoren | Art. 6 Abs. 1 lit. b DSGVO (vertragliche Erfüllung) |
| **Session-Token** (HMAC-signiert, 24h TTL, nur Admin) | HTTP-Cookie, Hetzner | Sitzungsauthentifizierung Administratoren | Art. 6 Abs. 1 lit. b DSGVO |

> **Hinweis Privacy by Design:** Endnutzer benötigen keinerlei Anmeldung. Forschungssitzungen enthalten weder IP-Adressen noch Nutzer-IDs. IP-Adressen werden ausschließlich im flüchtigen In-Memory-Rate-Limiter verarbeitet (max. 5 Minuten TTL, keine Persistenz in Datenbank oder Log-Dateien).

### 1.5 Empfänger und Drittlandtransfer

| Dienstleister | Dienst | Standort | Rechtsgrundlage Drittland |
|---------------|--------|----------|--------------------------|
| **Hetzner Online GmbH** | Web-Hosting, PostgreSQL-Datenbank | Gunzenhausen, Deutschland (EU) | Kein Drittlandtransfer |
| **Google LLC** | Gemini API (KI-Verarbeitung von Chat-Nachrichten) | USA | Standardvertragsklauseln (SCC) gem. Art. 46 Abs. 2 lit. c DSGVO + AVV gem. Art. 28 DSGVO (Google Cloud Data Processing Addendum) |
| **Let's Encrypt (ISRG)** | TLS-Zertifikate | USA | Keine personenbezogenen Daten werden übertragen (nur Domain-Name für Zertifikatsausstellung) |

### 1.6 Löschfristen

| Datenkategorie | Löschfrist | Methode |
|----------------|------------|---------|
| Server-Logs (nginx/journald) | 7 Tage | Automatische Log-Rotation (systemd-journald `MaxRetentionSec=7day`) |
| IP-Adressen im Rate-Limit-Speicher | max. 5 Minuten | Automatisches Cleanup-Intervall im In-Memory-Store |
| Admin-Session-Token | 24 Stunden | Automatisches Cookie-Ablaufdatum |
| Forschungssitzungen | 12 Monate | Manuelle oder geplante Löschung (Cronjob empfohlen) |
| Generierte Dokumente (Metadaten) | 12 Monate (mit zugehöriger Forschungssitzung via CASCADE) | Automatisch bei Sitzungslöschung (ON DELETE CASCADE) |
| Admin-Nutzeraccounts | Auf Anfrage oder bei Kündigung | Manuelle Löschung durch Hauptadministrator |

---

## 2. Datenschutz-Folgenabschätzung (DSFA) — Schwellenwertanalyse, Art. 35 DSGVO

### 2.1 Schwellenwertanalyse (Vorab-Prüfung)

Gem. Art. 35 Abs. 1 DSGVO und der Liste der Verarbeitungsvorgänge, die einer DSFA bedürfen (§ 35 Abs. 4 DSGVO i.V.m. Positiv-/Negativliste der DSK), wurde folgende Prüfung durchgeführt:

| Kriterium | Zutrifft? | Begründung |
|-----------|-----------|------------|
| Verarbeitung sensibler Datenkategorien (Art. 9/10 DSGVO) | **NEIN** | Keine Gesundheitsdaten, biometrische Daten, Daten zu Religionszugehörigkeit o.ä. |
| Systematische umfangreiche Verarbeitung (Profiling) | **NEIN** | Keine personengebundene Verhaltensauswertung, keine Profile |
| Automatisierte Entscheidungen mit rechtlichen/erheblichen Auswirkungen (Art. 22) | **NEIN** | LAbbI ist ausschließlich Informationsdienst, trifft keine Entscheidungen über Personen |
| Überwachung öffentlicher Räume | **NEIN** | Keine Kameras, kein Tracking |
| Nutzung innovativer Technologien mit unklaren Risiken | **TEILWEISE** | Einsatz von Google Gemini API (KI) — jedoch: keine Entscheidungen, kein Profiling, kein Training auf Nutzerdaten (laut Google DPA), Nutzer gewarnt |
| Daten schutzbedürftiger Personen (Minderjährige) | **NEIN** | Zielgruppe: Lehrkräfte, Lehrtrainer, Studierende (Volljährige) |
| Umfangreiche Verarbeitung von Beschäftigtendaten | **NEIN** | Nur Admin-Accounts (i.d.R. 1–3 Personen) |
| Matching oder Zusammenführung von Datensätzen | **NEIN** | Keine Verknüpfung von Nutzerprofilen |
| Verarbeitung in großem Umfang | **NEIN** | Geschätzte Nutzerbasis: Lehrkräfte in BaWü — keine Massendatenverarbeitung mit PII |

### 2.2 Ergebnis der Schwellenwertanalyse

**Eine vollständige DSFA ist zum jetzigen Zeitpunkt nicht zwingend erforderlich**, da keines der kritischen Kriterien nach Art. 35 Abs. 3 DSGVO oder der Positivliste der Datenschutzkonferenz (DSK) uneingeschränkt zutrifft.

**Begründung:** Die Plattform verarbeitet de facto keine personenbezogenen Daten von Endnutzern (anonyme Nutzung, keine Accounts, keine IPs in Logs). Die KI-Verarbeitung über Google Gemini dient ausschließlich der Inhaltsgenerierung, nicht der Personenbeurteilung.

**Empfehlung:** Bei wesentlicher Änderung der Plattform (z.B. Einführung von Nutzerkonten, Tracking, Schülerdatenverarbeitung) ist die Schwellenwertanalyse zu wiederholen und ggf. eine vollständige DSFA durchzuführen.

### 2.3 Dokumentation der Risikobewertung für Gemini API

| Risiko | Bewertung | Maßnahme |
|--------|-----------|----------|
| Übertragung personenbezogener Daten an Google | Möglich durch Nutzerfehler | PII-Warnung im Chat-UI sichtbar; Datenschutzseite weist explizit darauf hin |
| Nutzung von Chat-Inhalten für KI-Training | Vertraglich ausgeschlossen | Google Cloud DPA schließt Training-Nutzung für API-Kunden aus |
| Drittlandtransfer USA | Zulässig | SCC gem. Art. 46 Abs. 2 lit. c DSGVO + AVV |
| Datenpanne bei Google | Gering (branchenführende Sicherheit) | Auftragsverarbeitungsvertrag regelt Meldepflichten |

---

## 3. Technische und organisatorische Maßnahmen (TOM) — Art. 32 DSGVO

### 3.1 Vertraulichkeit

**Transportverschlüsselung:**
- TLS 1.2/1.3 für alle HTTP-Verbindungen (Let's Encrypt-Zertifikat, automatische Erneuerung)
- HSTS (HTTP Strict Transport Security) mit 63.072.000 Sekunden (2 Jahre) + `includeSubDomains` + `preload`
- Alle HTTP-Anfragen werden von nginx auf HTTPS umgeleitet

**Datenverschlüsselung (Passwörter):**
- Admin-Passwörter werden ausschließlich als scrypt-Hash (16-Byte-Salt) gespeichert
- Klartextpasswörter werden zu keinem Zeitpunkt persistiert oder geloggt
- Passwortvergleich mit `timingSafeEqual` (Schutz vor Timing-Angriffen)

**Session-Management:**
- Session-Tokens: HMAC-SHA256-signiert mit 64-Byte-Zufallsschlüssel (`ADMIN_SESSION_SECRET`)
- Cookie-Attribute: `httpOnly`, `secure` (nur HTTPS), `sameSite=lax`, `path=/admin`
- Gültigkeit: 24 Stunden
- Automatische Löschung bei Logout

**Zugriffskontrollen:**
- Admin-Bereich `/admin/*` durch Next.js-Middleware geschützt (Token-Verifikation bei jedem Request)
- Öffentliche Endpunkte benötigen keine Authentifizierung (Prinzip: minimale Rechte)
- Admin-Aktionen prüfen `getCurrentAdminId()` als erste Zeile (serverseitig)

**Schutz vor Angriffen:**
- SQL-Injection: Ausschließlich Drizzle ORM mit parametrisierten Queries (keine rohen SQL-Strings)
- XSS: Kein `dangerouslySetInnerHTML`; React-Standardescaping aktiv
- CSRF: Next.js Server Actions mit eingebautem CSRF-Schutz
- SSRF: URL-Validierung bei Materialanalyse (nur HTTPS, kein Zugriff auf private IP-Ranges, keine Redirects)
- Prompt Injection: Anti-Prompt-Leak-Anweisung im LAbbI-System-Prompt; Template-Variablen werden sanitiert
- Rate Limiting: 30 Anfragen/Minute pro IP-Adresse an allen öffentlichen KI-Endpunkten

**HTTP-Security-Header (in `next.config.ts`):**
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self' https://generativelanguage.googleapis.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
```

**KI-Ausgaben:**
- `maxOutputTokens: 2048` begrenzt Token-Ausgabe pro Anfrage
- Keine Ausgabe von Stack-Traces oder internen Fehlermeldungen an den Client

### 3.2 Integrität

**Eingabevalidierung:**
- Alle API-Eingaben und Server-Action-Formulardaten werden mit Zod validiert
- Typ-sichere Datenbankoperationen über Drizzle ORM-Schema

**Datenbank-Integrität:**
- Foreign-Key-Constraints mit `ON DELETE CASCADE` (keine verwaisten Datensätze)
- Unique-Constraints auf kritischen Feldern (E-Mail, URL+Modul-Kombination)
- PostgreSQL-Fehlercode-Prüfung (`23505`) statt fragiler String-Prüfung

**Protokollierung (Logging):**
- Strukturiertes Logging mit Pino (JSON-Format)
- Protokolliert werden: API-Fehler, KI-Fehler, Datenbankfehler — jeweils ohne personenbezogene Daten
- Keine IP-Adressen, keine Nutzer-IDs in Log-Ausgaben

**Atomare Operationen:**
- Kritische Admin-Operationen (z.B. Löschen des letzten Admin-Accounts) in Datenbank-Transaktionen

### 3.3 Verfügbarkeit und Belastbarkeit

**Infrastruktur:**
- Hosting: Hetzner Online GmbH, Gunzenhausen (ISO 27001 zertifiziert, Rechenzentrum in Deutschland)
- Betriebssystem: Ubuntu 24.04 LTS (langfristiger Support)
- Prozessverwaltung: systemd mit `Restart=always` und `RestartSec=5`

**Datenbankverbindung:**
- PostgreSQL Connection Pool: `max: 20`, `idleTimeoutMillis: 30.000 ms`, `connectionTimeoutMillis: 5.000 ms`
- Pool-Fehler werden strukturiert protokolliert

**Monitoring:**
- Health-Endpoint: `GET /api/health` prüft Datenbankverbindung und meldet Status 200/503
- Systemstatus: `systemctl status ki-labor-schule` + `journalctl -u ki-labor-schule`

**Backup-Konzept:**
- Hetzner bietet optionale Server-Snapshots (täglich konfigurierbar)
- Empfehlung: Täglicher PostgreSQL-Dump nach `/var/backups/ki-labor-schule/` mit 30-Tage-Rotation
- RTO (Recovery Time Objective): ≤ 2 Stunden
- RPO (Recovery Point Objective): ≤ 24 Stunden (bei täglichem Backup)
- **Offene Maßnahme:** Backup-Cronjob auf Server einrichten und dokumentieren (Post-Launch-Sprint)

### 3.4 Datensparsamkeit (Privacy by Design & Default)

- **Keine Pflichtregistrierung** für Endnutzer — alle Funktionen öffentlich zugänglich
- **Keine Tracking-Cookies** — kein Google Analytics, kein Facebook Pixel
- **Keine IP-Persistenz** — IPs werden nicht in Datenbank oder persistenten Logs gespeichert
- **Minimale Datenerhebung** bei Forschungssitzungen — nur Thema und Modulauswahl, anonym
- **Keine LAbbI-Chat-Persistenz** — Gespräche werden nach dem Request verworfen
- **Privacy by Default:** Alle Standardeinstellungen entsprechen dem datenschutzfreundlichsten Betriebsmodus

---

## 4. Verträge und Rechtstexte

### 4.1 Auftragsverarbeitungsverträge (AVV) — Art. 28 DSGVO

| Auftragsverarbeiter | Dienst | AVV-Status | Link / Referenz |
|---------------------|--------|------------|-----------------|
| **Hetzner Online GmbH** | Web-Hosting, Datenbankserver | ✅ Abgeschlossen | Hetzner-Kundenbereich → „Auftragsverarbeitungsvertrag" (https://www.hetzner.com/de/rechtliches/auftragsverarbeitung/) |
| **Google LLC** | Gemini API (KI-Verarbeitung) | ✅ Abgeschlossen | Google Cloud Data Processing Addendum (https://cloud.google.com/terms/data-processing-addendum) — bei API-Nutzung automatisch einbezogen |

**Zu prüfen vor Go-Live:**
- [ ] Hetzner-AVV im Kundenbereich ausdrücklich akzeptiert/heruntergeladen und archiviert
- [ ] Google Cloud DPA: Bestätigung der Acceptance im Google Cloud Console-Konto vorhanden

### 4.2 Datenschutzerklärung

**Status:** ✅ Vorhanden und verlinkt unter `kilabor-schule.de/datenschutz`

**Inhalt (entspricht DSGVO-Anforderungen):**
- Verantwortlicher mit Kontaktdaten
- Rechtsgrundlagen für alle Verarbeitungsvorgänge
- Auflistung aller Datenkategorien und Zwecke
- Drittlandsübertragung (Google Gemini) mit SCC-Hinweis
- Betroffenenrechte (Auskunft, Löschung, Berichtigung, Einschränkung, Datenübertragbarkeit, Widerspruch)
- Beschwerderecht bei der Aufsichtsbehörde (LfDI Baden-Württemberg)
- Cookie-Information

**Hinweis:** Die Plattform verwendet keine Einwilligungspflichtigen Verarbeitungen (Tracking, Marketing). Eine Cookie-Consent-Lösung (Banner) ist daher nicht erforderlich — alle verarbeiteten Daten basieren auf berechtigtem Interesse oder vertraglicher Erforderlichkeit.

### 4.3 Impressum

**Status:** ✅ Vorhanden unter `kilabor-schule.de/impressum`

**Inhalte:** Vollständig gem. § 5 TMG und § 18 Abs. 2 MStV (Angaben, Kontakt, Verantwortlichkeit, Haftungsausschluss, Urheberrecht).

---

## 5. Interne Prozesse

### 5.1 Löschkonzept

#### Technische Löschung (automatisch implementiert)

| Datenkategorie | Auslöser | Methode | Implementierung |
|----------------|----------|---------|-----------------|
| IP-Adressen (Rate-Limiter) | 5 Minuten nach letzter Anfrage | In-Memory-Cleanup | `setInterval` in `src/lib/rateLimit.ts` |
| Admin-Session-Cookies | 24 Stunden | Cookie-Ablauf + Middleware-Redirect | `maxAge: 86400` in `auth.ts` |
| Generierte Dokumente | Löschung der zugehörigen Forschungssitzung | PostgreSQL `ON DELETE CASCADE` | `schema.ts`: `onDelete: 'cascade'` |
| Server-Logs | 7 Tage | systemd-journald-Rotation | `MaxRetentionSec=7day` in `/etc/systemd/journald.conf` |

#### Manuelle Löschung (Prozess erforderlich)

| Datenkategorie | Löschfrist | Verantwortliche Person | Methode |
|----------------|------------|------------------------|---------|
| Forschungssitzungen > 12 Monate | 12 Monate nach Erstellung | Administrator | SQL: `DELETE FROM research_sessions WHERE created_at < NOW() - INTERVAL '12 months'` |
| Admin-Benutzeraccounts | Bei Ausscheiden/Kündigung | Hauptadministrator | Admin-UI: `/admin/users` → Löschen |

#### Betroffenenrechte (Löschantrag)

Da Endnutzer anonym sind und keine Accounts besitzen, ist eine individuelle Löschung von Endnutzerdaten i.d.R. nicht möglich und auch nicht erforderlich (keine personenbezogenen Daten gespeichert).

Für Admin-Nutzer: Löschung des Accounts im Admin-Panel. Protokolldaten (Logs) werden bei Bedarf durch Neustart des Log-Rotations-Zyklus bereinigt.

### 5.2 Prozess bei Datenpannen — Incident Response, Art. 33/34 DSGVO

**Meldepflicht:** Bei einer Datenpanne, die ein Risiko für betroffene Personen darstellt, muss der Verantwortliche die zuständige Aufsichtsbehörde **innerhalb von 72 Stunden** informieren (Art. 33 DSGVO).

**Zuständige Aufsichtsbehörde:**  
Landesbeauftragter für den Datenschutz und die Informationsfreiheit Baden-Württemberg (LfDI BW)  
Königstraße 10a, 70173 Stuttgart  
poststelle@lfdi.bwl.de, Tel.: 0711 / 61 55 41-0

#### Incident-Response-Ablaufplan

```
ERKENNUNG (Sofort)
↓
Verdacht auf Datenpanne → Systemzugriffe prüfen
  journalctl -u ki-labor-schule | grep ERROR
  nginx-Access-Log auf ungewöhnliche Zugriffe prüfen
  Datenbankverbindungen prüfen: psql → SELECT * FROM pg_stat_activity

BEWERTUNG (innerhalb 4 Stunden)
↓
Fragen klären:
  1. Welche Daten sind betroffen? (Art, Menge, Kategorie)
  2. Wie viele Personen sind betroffen?
  3. Wahrscheinliche Folgen für betroffene Personen?
  4. Ist eine Meldung an die Aufsichtsbehörde erforderlich?

EINDÄMMUNG (innerhalb 4 Stunden)
↓
Falls kritisch:
  - App herunterfahren: systemctl stop ki-labor-schule
  - Betroffenen Dienst isolieren (Hetzner Firewall-Regeln)
  - Passwörter/Secrets rotieren: ADMIN_SESSION_SECRET, GEMINI_API_KEY
  - Neue Admin-Passwörter setzen

MELDUNG AN AUFSICHTSBEHÖRDE (innerhalb 72 Stunden falls erforderlich)
↓
Meldung enthält:
  - Art der Verletzung und betroffene Datenkategorien
  - Ungefähre Anzahl betroffener Personen
  - Wahrscheinliche Folgen
  - Ergriffene Abhilfemaßnahmen
  - Kontaktdaten Verantwortlicher

BENACHRICHTIGUNG BETROFFENER (falls hohes Risiko)
↓
Art. 34 DSGVO: Direkte Benachrichtigung bei voraussichtlich hohem Risiko
Bei anonymer Plattform: i.d.R. öffentliche Bekanntmachung ausreichend

NACHBEREITUNG (innerhalb 30 Tage)
↓
- Technische Ursache dokumentieren und beheben
- Incident-Report erstellen und archivieren
- Datenschutz-Dokumentation aktualisieren
- Lessons Learned in Team besprechen
```

#### Kontaktmatrix für Incident Response

| Rolle | Person | Kontakt | Verfügbarkeit |
|-------|--------|---------|---------------|
| Datenschutz-Verantwortlicher | Christian Weismann | ki-labor-schule@zsl.de | Werktags 8–18 Uhr |
| Technischer Admin | Christian Weismann | ch.weismann@gmail.com | Täglich 8–22 Uhr |
| Aufsichtsbehörde LfDI BW | — | poststelle@lfdi.bwl.de | Werktags |

### 5.3 Ausübung von Betroffenenrechten (Art. 15–21 DSGVO)

Da Endnutzer keine Accounts besitzen und anonym agieren, ist eine direkte Ausübung von Betroffenenrechten auf individuelle Datensätze technisch nicht möglich. Dieses Prinzip ist in der Datenschutzerklärung transparent kommuniziert.

Für **Admin-Nutzer** gilt:

| Recht | Prozess |
|-------|---------|
| **Auskunft (Art. 15)** | Anfrage per E-Mail → Admin-Account und zugehörige Logs werden ausgewiesen |
| **Berichtigung (Art. 16)** | Admin-Passwort/Name über Admin-UI änderbar |
| **Löschung (Art. 17)** | Admin-Account über Admin-UI löschbar (letzter Account kann nicht gelöscht werden — technische Schutzmaßnahme) |
| **Einschränkung (Art. 18)** | Manuelle Account-Deaktivierung durch Hauptadministrator |
| **Widerspruch (Art. 21)** | Bei Widerspruch gegen Verarbeitung: manuelle Prüfung und ggf. Löschung |

**Antwortfrist:** Anfragen werden innerhalb von 30 Tagen beantwortet (Art. 12 Abs. 3 DSGVO).

---

## 6. Privacy by Design & Privacy by Default — Nachweis (Art. 25 DSGVO)

| Prinzip | Umsetzung |
|---------|-----------|
| **Datenminimierung** | Keine Pflichtregistrierung; Forschungssitzungen speichern nur Thema und Modulauswahl; keine IPs in Logs |
| **Zweckbindung** | Alle Verarbeitungen auf dokumentierte Zwecke beschränkt; keine Sekundärnutzung |
| **Speicherbegrenzung** | Automatische Löschung nach definierten Fristen (Rate-Limit 5 Min., Session 24h, Logs 7 Tage) |
| **Richtigkeit** | Admin-Zugangsdaten durch Admin selbst pflegbar |
| **Vertraulichkeit** | TLS, HSTS, scrypt-Passwort-Hashing, HMAC-Sessions, Rate Limiting, SQL-Injection-Schutz |
| **Privacy by Default** | Standardmäßig anonyme Nutzung; keine Opt-in-Pflicht, keine Tracking-Einwilligung erforderlich |
| **Nachvollziehbarkeit** | Dieses VVT-Dokument + Datenschutzerklärung öffentlich zugänglich |

---

## 7. Checkliste Go-Live (Datenschutz)

- [x] Impressum gem. § 5 TMG eingebunden
- [x] Datenschutzerklärung vollständig und verlinkt
- [x] VVT erstellt und archiviert (dieses Dokument)
- [x] Schwellenwertanalyse DSFA durchgeführt und dokumentiert
- [x] TOM schriftlich fixiert (dieses Dokument, Abschnitt 3)
- [x] AVV mit Hetzner abgeschlossen
- [x] AVV mit Google (Gemini API) automatisch über Cloud DPA
- [ ] **Hetzner-AVV-Dokument heruntergeladen und lokal archiviert**
- [ ] **Google Cloud DPA-Acceptance im Google-Konto bestätigt und Screenshots gespeichert**
- [ ] **systemd-journald Log-Rotation auf 7 Tage konfiguriert** (`/etc/systemd/journald.conf`)
- [ ] **Backup-Cronjob für PostgreSQL eingerichtet** (täglicher Dump, 30-Tage-Retention)
- [ ] Dieses Dokument archiviert (PDF-Export empfohlen, mit Datum und Versionsnummer)

---

*Dokument erstellt: Juni 2026 | Version: 1.0 | Verantwortlich: Christian Weismann*  
*Nächste Überprüfung: Juni 2027 oder bei wesentlicher Änderung der Plattform*
