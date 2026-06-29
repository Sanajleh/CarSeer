$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$release = Join-Path $root "release"

Write-Host "Building CarSeer Release..." -ForegroundColor Cyan

if (Test-Path $release) { Remove-Item $release -Recurse -Force }
New-Item -ItemType Directory -Path $release | Out-Null

$uiOut = Join-Path $release "CarSeer.UI"
Push-Location (Join-Path $root "CarSeer.UI")
npm run build -- --configuration production
Pop-Location
Copy-Item (Join-Path $root "CarSeer.UI\dist\CarSeer.UI\browser") $uiOut -Recurse

$apiOut = Join-Path $release "CarSeer.API"
dotnet publish (Join-Path $root "CarSeer.API\CarSeer.API.csproj") -c Release -r win-x64 --self-contained true -o $apiOut
Copy-Item (Join-Path $root "CarSeer.API\web.config.selfcontained") (Join-Path $apiOut "web.config") -Force
New-Item -ItemType Directory -Force -Path (Join-Path $apiOut "logs") | Out-Null

$apiFwOut = Join-Path $release "CarSeer.API.Framework"
dotnet publish (Join-Path $root "CarSeer.API\CarSeer.API.csproj") -c Release -o $apiFwOut
Copy-Item (Join-Path $root "CarSeer.API\web.config.framework") (Join-Path $apiFwOut "web.config") -Force
New-Item -ItemType Directory -Force -Path (Join-Path $apiFwOut "logs") | Out-Null

$apiFiles = (Get-ChildItem $apiOut -Recurse -File).Count
$apiSize = [math]::Round((Get-ChildItem $apiOut -Recurse -File | Measure-Object Length -Sum).Sum / 1MB, 1)

Compress-Archive -Path "$uiOut\*" -DestinationPath (Join-Path $release "CarSeer.UI.zip") -Force
Compress-Archive -Path "$apiOut\*" -DestinationPath (Join-Path $release "CarSeer.API.zip") -Force
Compress-Archive -Path "$apiFwOut\*" -DestinationPath (Join-Path $release "CarSeer.API.Framework.zip") -Force
Copy-Item (Join-Path $root "scripts\DEPLOY.txt") (Join-Path $release "DEPLOY.txt") -Force

Write-Host ""
Write-Host "Release ready: $release" -ForegroundColor Green
Write-Host "  CarSeer.UI.zip            -> site4"
Write-Host "  CarSeer.API.zip           -> site5 ($apiFiles files, $apiSize MB)"
Write-Host "  CarSeer.API.Framework.zip -> site5 backup"
