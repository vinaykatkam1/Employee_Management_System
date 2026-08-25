<#
PowerShell helper: remove local H2 DB file from repo index and add backend/data to .gitignore
#>

$dbPath = "backend/data/employee_management.mv.db"
if (Test-Path $dbPath) {
    git rm --cached $dbPath
    Write-Host "Removed $dbPath from git index"
} else {
    Write-Host "$dbPath not found"
}

$gitignore = "backend/.gitignore"
if (-not (Select-String -Path $gitignore -Pattern "backend/data/" -Quiet)) {
    Add-Content -Path $gitignore -Value "`n# Local H2 DB`nbackend/data/"
    Write-Host "Appended backend/data/ to $gitignore"
}

git add $gitignore
git commit -m "chore: ignore backend/data and remove local H2 DB" || Write-Host "No commit (maybe no changes)"
git push
