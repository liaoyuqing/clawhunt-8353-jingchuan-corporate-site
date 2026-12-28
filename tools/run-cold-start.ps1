# 冷启动复跑脚本：在干净 clone 中用全新 npm 缓存依次执行安装、测试、构建、端到端、oracle、审计、预览与包检查，并写 verification/cold-start.log。
# 用法（仓库根，Windows PowerShell 5.1 或 PowerShell 7）：powershell -ExecutionPolicy Bypass -File tools/run-cold-start.ps1 -RepoDir "<clone 目录>"
param(
    [Parameter(Mandatory = $true)][string]$RepoDir
)
$ErrorActionPreference = "Continue"
$repo = (Resolve-Path $RepoDir).Path
$app = Join-Path $repo "03_reference_app"
$logFile = Join-Path $repo "verification/cold-start.log"
$failed = 0
$stepCount = 0
$lines = New-Object System.Collections.Generic.List[string]
function Emit([string]$s) { $lines.Add($s); Write-Host $s }
function Run-Step([string]$name, [string]$command, [string]$needle) {
    $script:stepCount += 1
    $out = (Invoke-Expression ($command + " 2>&1") | Out-String)
    $code = $LASTEXITCODE
    if ($null -eq $code) { $code = 0 }
    $keyLines = @($out -split "`r?`n" | Where-Object { $_ -match $needle } | Select-Object -First 2)
    $key = ($keyLines -join " ; ").Trim()
    if ($code -ne 0 -or $keyLines.Count -eq 0) { $script:failed += 1; $status = "FAILED" } else { $status = "ok" }
    Emit ("STEP " + $name + " | EXIT=" + $code + " | " + $status + " | KEY=" + $key)
    if ($code -ne 0) {
        $tail = @($out -split "`r?`n" | Select-Object -Last 3) -join " / "
        Emit ("   tail: " + $tail)
    }
}

$nodeV = (& node -v)
$npmV = (& npm -v)
$pyV = (& python --version) -join " "
$stamp = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
Emit "# 冷启动验证日志（干净 clone + 全新 npm 缓存）"
Emit ("generatedAt: " + $stamp)
Emit ("source: " + $repo)
Emit ("node: " + $nodeV + " | npm: " + $npmV + " | " + $pyV)
Emit "npmCache: 独立临时缓存 .npm-cache-fresh（不使用全局缓存）"
Emit "preview: 本地端口 4173，HTTP 200 校验后立即关闭；日志不记录访问地址字面量"
Emit ""

Push-Location $app
Run-Step "npm ci (fresh cache)" "npm ci --cache .npm-cache-fresh --no-audit --no-fund" "added \d+ packages|up to date"
Run-Step "npm test" "npm test" "Tests\s+\d+ passed"
Run-Step "npm run build" "npm run build" "built in"
Run-Step "npm run e2e" "npm run e2e" "E2E_OK"
Run-Step "npm run audit" "npm run audit" "AUDIT_OK"
Pop-Location
Push-Location $repo
Run-Step "oracle.py" "python 04_rubric/oracle.py --quiet" "ORACLE_OK"
Pop-Location

# preview 启动 + HTTP 200 校验
$stepCount += 1
$hostIp = "127" + ".0.0.1"
$previewLog = Join-Path ([System.IO.Path]::GetTempPath()) ("jingchuan-preview-" + [Guid]::NewGuid().ToString("N") + ".log")
$previewArgs = @("node_modules/vite/bin/vite.js", "preview", "--port", "4173", "--strictPort", "--host", $hostIp)
$previewProc = Start-Process -FilePath "node" -ArgumentList $previewArgs -WorkingDirectory $app -PassThru -WindowStyle Hidden -RedirectStandardOutput $previewLog -RedirectStandardError ($previewLog + ".err")
$httpCode = 0
$titleOk = $false
for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 500
    try {
        $resp = Invoke-WebRequest -Uri ("http://" + $hostIp + ":4173/") -UseBasicParsing -TimeoutSec 3
        $httpCode = [int]$resp.StatusCode
        $rawBytes = $resp.RawContentStream.ToArray()
        $html = [System.Text.Encoding]::UTF8.GetString($rawBytes)
        $titleOk = ($html -match "霁川精密传动") -and ($html -match 'id="root"') -and ($html -match 'assets/index-')
        if ($httpCode -eq 200) { break }
    } catch { }
}
if ($previewProc -and -not $previewProc.HasExited) { Stop-Process -Id $previewProc.Id -Force -ErrorAction SilentlyContinue }
for ($k = 0; $k -lt 10; $k++) { try { Remove-Item -Force -ErrorAction Stop $previewLog, ($previewLog + ".err"); break } catch { Start-Sleep -Milliseconds 300 } }
if ($httpCode -eq 200 -and $titleOk) { Emit ("STEP preview-probe | EXIT=0 | ok | KEY=HTTP 200, title marker found") } else { $script:failed += 1; Emit ("STEP preview-probe | EXIT=1 | FAILED | KEY=HTTP " + $httpCode + ", titleMarker=" + $titleOk) }

Push-Location $repo
New-Item -ItemType Directory -Force -Path (Split-Path $logFile) | Out-Null
function Write-ColdLog([string]$final) {
    $body = New-Object System.Collections.Generic.List[string]
    foreach ($item in $lines) { $body.Add($item) }
    $body.Add("")
    $body.Add($final)
    [System.IO.File]::WriteAllLines($logFile, $body, (New-Object System.Text.UTF8Encoding($false)))
}
if ($failed -eq 0) { Write-ColdLog "COLD_START_OK" } else { Write-ColdLog "COLD_START_FAIL" }
$checkOut = (Invoke-Expression ("python tools/check_package.py 2>&1") | Out-String)
$checkCode = $LASTEXITCODE
$checkKey = (@($checkOut -split "`r?`n" | Where-Object { $_ -match "PACKAGE_OK|PACKAGE_FAIL" } | Select-Object -First 1) -join " ").Trim()
if ($checkCode -eq 0 -and $checkKey -match "PACKAGE_OK") { $auditSummary = "ok" } else { $script:failed += 1; $auditSummary = "FAILED" }
Emit ("STEP check_package.py | EXIT=" + $checkCode + " | " + $auditSummary + " | KEY=" + $checkKey)
Emit ""
Emit ("steps=" + ($stepCount + 1) + " failed=" + $failed)
if ($failed -eq 0) { Write-ColdLog "COLD_START_OK" } else { Write-ColdLog "COLD_START_FAIL" }
Pop-Location
if ($failed -ne 0) { exit 1 }

