# KI Labor Schule — Lokales Deploy-Script
# Aufruf: .\deploy.ps1
# Optionaler Parameter: .\deploy.ps1 -Message "Meine Commit-Nachricht"

param(
    [string]$Message = ""
)

$ErrorActionPreference = "Stop"
$AppDir = $PSScriptRoot
$SSH = "ssh -i $HOME\.ssh\id_ed25519 root@188.245.203.167"

Set-Location $AppDir

Write-Host ""
Write-Host "══════════════════════════════════════════" -ForegroundColor DarkGray
Write-Host "  KI Labor Schule — Deploy $(Get-Date -Format 'dd.MM.yyyy HH:mm')" -ForegroundColor White
Write-Host "══════════════════════════════════════════" -ForegroundColor DarkGray

# ── Uncommitted changes committen ─────────────────────────────────────────
$status = git status --porcelain
if ($status) {
    if ($Message -eq "") {
        Write-Host ""
        Write-Host "  Uncommitted changes gefunden:" -ForegroundColor Yellow
        git status --short
        Write-Host ""
        $Message = Read-Host "  Commit-Nachricht eingeben"
        if ($Message -eq "") {
            Write-Host "  Abgebrochen — keine Commit-Nachricht." -ForegroundColor Red
            exit 1
        }
    }
    Write-Host ""
    Write-Host "▶ 1/3  Commit..." -ForegroundColor Cyan
    git add -A
    git commit -m $Message
    Write-Host "     ✓  Committed." -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "▶ 1/3  Keine uncommitted Änderungen." -ForegroundColor DarkGray
}

# ── Unpushed commits pushen ────────────────────────────────────────────────
$unpushed = git log origin/main..HEAD --oneline 2>$null
if ($unpushed) {
    Write-Host ""
    Write-Host "     Pushe $(($unpushed | Measure-Object -Line).Lines) Commit(s) zu origin/main..." -ForegroundColor Cyan
    git push origin main
    Write-Host "     ✓  Gepusht." -ForegroundColor Green
} else {
    Write-Host "     Keine neuen Commits zum Pushen." -ForegroundColor DarkGray
}

# ── Server-Deploy ──────────────────────────────────────────────────────────
Write-Host ""
Write-Host "▶ 2/3  Server-Deploy läuft..." -ForegroundColor Cyan
& ssh -i "$HOME\.ssh\id_ed25519" root@188.245.203.167 'bash /opt/ki-labor-schule/scripts/deploy.sh'

# ── Fertig ─────────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "▶ 3/3  Bereit unter: https://kilabor-schule.de" -ForegroundColor Green
Write-Host ""
