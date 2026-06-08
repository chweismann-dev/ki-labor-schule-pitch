# KI Labor Schule — Lokales Deploy-Script
# Aufruf: .\deploy.ps1
# Optionaler Parameter: .\deploy.ps1 -Message "Meine Commit-Nachricht"

param(
    [string]$Message = ""
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

# ── Uncommitted changes committen ─────────────────────────────────────────
$status = git status --porcelain
if ($status) {
    if ($Message -eq "") {
        git status --short
        Write-Host ""
        $Message = Read-Host "Commit-Nachricht"
        if ($Message -eq "") {
            Write-Host "Abgebrochen." -ForegroundColor Red
            exit 1
        }
    }
    git add -A
    git commit -m "$Message"
}

# ── Push → GitHub Actions übernimmt ───────────────────────────────────────
$unpushed = git log origin/main..HEAD --oneline 2>$null
if ($unpushed) {
    git push origin main
    Write-Host ""
    Write-Host "✓ Gepusht — GitHub Actions baut und deployed automatisch." -ForegroundColor Green
    Write-Host "  https://github.com/chweismann-dev/ki-labor-schule/actions" -ForegroundColor DarkGray
    Write-Host ""
} else {
    Write-Host "Nichts zu pushen." -ForegroundColor DarkGray
}
