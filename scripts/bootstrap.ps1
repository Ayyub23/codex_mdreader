$ErrorActionPreference = "Stop"
Set-Location (Split-Path -Parent $PSScriptRoot)
foreach ($step in @("install --frozen-lockfile","run verify","run package:win")) {
  $arguments = $step.Split(" ")
  & pnpm.cmd @arguments
  if ($LASTEXITCODE -ne 0) { throw "Failed: $step" }
}
