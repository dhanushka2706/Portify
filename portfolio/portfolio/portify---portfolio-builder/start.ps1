$procId = (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty OwningProcess)
if ($procId) { Stop-Process -Id $procId -Force; Start-Sleep -Seconds 1 }
npm start
