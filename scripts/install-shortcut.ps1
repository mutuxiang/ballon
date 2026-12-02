param(
  [string]$Hotkey = 'CTRL+ALT+G',
  [switch]$DesktopOnly,
  [ValidatePattern('^[^\\/:*?"<>|]+$')][string]$ShortcutName = '鼓足气'
)
$ErrorActionPreference = 'Stop'
$petRoot = Split-Path -Parent $PSScriptRoot
$petLauncher = Join-Path $petRoot 'start-pet.ps1'
$petIcon = Join-Path $petRoot 'public\brand\app-icon.ico'
$petShell = New-Object -ComObject WScript.Shell
$petDesktop = [Environment]::GetFolderPath('DesktopDirectory')
$petPrograms = [Environment]::GetFolderPath('Programs')
$petPowerShell = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$petArguments = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $petLauncher + '"'
$petDestinations = if($DesktopOnly){@($petDesktop)}else{@($petDesktop,$petPrograms)}
foreach ($petDestination in $petDestinations) {
  $petLinkPath = Join-Path $petDestination ($ShortcutName + '.lnk')
  $petShortcut = $petShell.CreateShortcut($petLinkPath)
  $petShortcut.TargetPath = $petPowerShell
  $petShortcut.Arguments = $petArguments
  $petShortcut.WorkingDirectory = $petRoot
  $petShortcut.IconLocation = $petIcon + ',0'
  $petShortcut.Description = $ShortcutName + ' · 键盘互动桌宠'
  $petShortcut.WindowStyle = 7
  $petShortcut.Hotkey = if ($petDestination -eq $petDesktop) { $Hotkey } else { '' }
  $petShortcut.Save()
  Write-Output ('Created: ' + $petLinkPath)
}
Write-Output ('Desktop hotkey: ' + $Hotkey)
