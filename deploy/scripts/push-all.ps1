<#
PowerShell helper: add, commit, and push deployment files
#>

git add deploy render.yaml backend/Dockerfile .github/workflows/deploy-frontend.yml vercel.json
git commit -m "chore(deploy): add deployment instructions and configs" || Write-Host "No commit (maybe no changes)"
git push
