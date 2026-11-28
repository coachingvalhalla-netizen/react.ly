# react.ly installer for Windows: copies the skills into ~/.claude/skills
$ErrorActionPreference = "Stop"
$target = Join-Path $HOME ".claude\skills"
New-Item -ItemType Directory -Force $target | Out-Null
Get-ChildItem -Directory (Join-Path $PSScriptRoot "skills") | ForEach-Object {
    $dest = Join-Path $target $_.Name
    if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
    Copy-Item -Recurse $_.FullName $dest
    Write-Host "Installed $($_.Name)"
}
Write-Host "Done. Restart Claude Code to load the skills."
