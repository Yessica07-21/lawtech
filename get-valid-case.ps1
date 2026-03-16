# Get a valid caseId from the database to use in tests

Write-Host "`nConnecting to database to get valid case..." -ForegroundColor Yellow

# Read DATABASE_URL from .env
$envPath = ".\backend\.env"
if (Test-Path $envPath) {
    Get-Content $envPath | ForEach-Object {
        if ($_ -match "^DATABASE_URL=(.+)$") {
            $dbUrl = $matches[1]
            Write-Host "Found DATABASE_URL" -ForegroundColor Green
        }
    }
}

Write-Host "`nTo get a valid caseId, run this in your backend directory:" -ForegroundColor Cyan
Write-Host "npx prisma studio" -ForegroundColor Yellow
Write-Host "`nThen:" -ForegroundColor Cyan
Write-Host "1. Open the 'Case' table" -ForegroundColor White
Write-Host "2. Copy any 'id' value" -ForegroundColor White
Write-Host "3. Use that id as caseId in your n8n payload" -ForegroundColor White
Write-Host "`nOr run this command in the database:" -ForegroundColor Cyan
Write-Host "SELECT id, title FROM `+'"Case"'+` LIMIT 1;" -ForegroundColor Yellow
