param(
  [string]$Hotkey = 'CTRL+ALT+G',
  [switch]$DesktopOnly,
  [ValidateSet('auto-wifi','usb','manual')][string]$Connection = 'auto-wifi',
  [ValidatePattern('^COM[0-9]{1,3}$')][string]$LeftPort,
  [ValidatePattern('^COM[0-9]{1,3}$')][string]$RightPort,
  [ValidatePattern('^[^\\/:*?"<>|]+$')][string]$ShortcutName = '鼓足气'
)
$ErrorActionPreference = 'Stop'
$petRoot = Split-Path -Parent $PSScriptRoot
$petLauncher = Join-Path $petRoot 'start-pet.ps1'
$petIcon = Join-Path $petRoot 'public\brand\app-icon.ico'
if ($Connection -ne 'usb' -and ($LeftPort -or $RightPort)) { throw 'Port arguments require USB mode.' }
if ($LeftPort -and $RightPort -and $LeftPort -eq $RightPort) { throw 'Left and right ports must be different.' }
$petShell = New-Object -ComObject WScript.Shell
$petDesktop = [Environment]::GetFolderPath('DesktopDirectory')
$petPrograms = [Environment]::GetFolderPath('Programs')
$petPowerShell = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$petArguments = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $petLauncher + '" -Connection ' + $Connection
if ($LeftPort) { $petArguments += ' -LeftPort ' + $LeftPort }
if ($RightPort) { $petArguments += ' -RightPort ' + $RightPort }
$petDestinations = if($DesktopOnly){@($petDesktop)}else{@($petDesktop,$petPrograms)}
foreach ($petDestination in $petDestinations) {
  $petLinkPath = Join-Path $petDestination ($ShortcutName + '.lnk')
  $petShortcut = $petShell.CreateShortcut($petLinkPath)
  $petShortcut.TargetPath = $petPowerShell
  $petShortcut.Arguments = $petArguments
  $petShortcut.WorkingDirectory = $petRoot
  $petShortcut.IconLocation = $petIcon + ',0'
  $petShortcut.Description = $ShortcutName + ' · ' + $Connection
  $petShortcut.WindowStyle = 7
  $petShortcut.Hotkey = if ($petDestination -eq $petDesktop) { $Hotkey } else { '' }
  $petShortcut.Save()
  Write-Output ('Created: ' + $petLinkPath)
}
Write-Output ('Desktop hotkey: ' + $Hotkey)
