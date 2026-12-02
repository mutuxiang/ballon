param(
  [ValidateSet('auto-wifi','usb','manual')][string]$Connection = 'auto-wifi',
  [ValidatePattern('^COM[0-9]{1,3}$')][string]$LeftPort,
  [ValidatePattern('^COM[0-9]{1,3}$')][string]$RightPort
)
$ErrorActionPreference = 'Stop'
$petRoot = $PSScriptRoot
try {
  $petElectron = Join-Path $petRoot 'node_modules\electron\dist\electron.exe'
  if (-not (Test-Path -LiteralPath $petElectron)) {
    throw 'Electron is missing. Run npm ci and node node_modules/electron/install.js in the app folder first.'
  }
  if (-not (Test-Path -LiteralPath (Join-Path $petRoot 'dist\index.html'))) {
    throw 'The app build is missing. Run npm run build in the app folder first.'
  }
  $petArguments = @('"' + $petRoot + '"')
  if ($Connection -eq 'auto-wifi') { $petArguments += '--imu-auto-wifi' }
  elseif ($Connection -eq 'usb') {
    if ($LeftPort -and $RightPort -and $LeftPort -eq $RightPort) { throw 'Left and right ports must be different.' }
    if ($LeftPort) {
      $petArguments += "--imu-port=$LeftPort"
      if ($RightPort) { $petArguments += "--imu-second-port=$RightPort" }
    } elseif ($RightPort) { $petArguments += @("--imu-port=$RightPort", '--imu-side=right') }
    else { $petArguments += '--imu-settings' }
  } else { $petArguments += '--imu-settings' }
  Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
  Start-Process -FilePath $petElectron -ArgumentList $petArguments -WorkingDirectory $petRoot -WindowStyle Hidden
} catch {
  Add-Type -AssemblyName System.Windows.Forms
  [System.Windows.Forms.MessageBox]::Show($_.Exception.Message, '鼓足气 · puffo-pump!', 'OK', 'Error') | Out-Null
  exit 1
}
