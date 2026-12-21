# Windows PowerShell 5.1+. Run once after verifying the Cloud SSH host key.
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$EnvironmentId
)

$ErrorActionPreference = 'Stop'
if ($EnvironmentId -cnotmatch '\Accarenv_[A-Za-z0-9_-]+\z' -or
    $EnvironmentId -cmatch '^ccarenv_b64_[a-z0-9_-]+$') {
    throw 'Copy the original mixed-case environment ID from Codex SSH, not known_hosts.'
}

$target = 'agent@codex-robotics'
$launcher = '/workspace/ai-robotics-study/scripts/hermes-ssh'
$label = 'Codex Cloud SSH'
$ssh = (Get-Command ssh.exe -CommandType Application -ErrorAction Stop).Source
$null = Get-Command codex -CommandType Application -ErrorAction Stop
$sshDir = Join-Path $HOME '.ssh'
$config = Join-Path $sshDir 'config'
$utf8 = [System.Text.UTF8Encoding]::new($false, $true)

# OpenSSH normalizes the host key name. Codex needs the original case even
# though %n would now expand to the alias instead of the environment ID.
$keyAlias = $EnvironmentId.ToLowerInvariant()
$proxy = "codex tcp-tunnel --environment-id $EnvironmentId"
$block = @"
Host codex-robotics
    User agent
    Port 22
    HostKeyAlias $keyAlias
    StrictHostKeyChecking yes
    BatchMode yes
    ProxyCommand $proxy
"@

$original = ''
if (Test-Path -LiteralPath $config) {
    $original = [System.IO.File]::ReadAllText($config, $utf8)
}
$installed = $original.Replace("`r", '').Contains($block.Replace("`r", '') + "`n")
if (-not $installed -and $original -match '(?im)^[ \t]*Host[ \t=]+[^\r\n#]*\bcodex-robotics\b') {
    throw 'Host codex-robotics already exists with different settings. No changes made.'
}

# Test the effective configuration, including earlier Host * rules, before
# appending anything. No ticket, token or chat content is requested here.
$addition = "`r`n$block`r`n"
$testConfig = [System.IO.Path]::GetTempFileName()
try {
    $candidate = $original
    if (-not $installed) { $candidate += $addition }
    [System.IO.File]::WriteAllText($testConfig, $candidate, $utf8)
    $effective = & $ssh -G -T -F $testConfig $target
    if ($LASTEXITCODE -ne 0 -or $effective -cnotcontains "proxycommand $proxy" -or
        $effective -notcontains "hostkeyalias $keyAlias" -or $effective -notcontains 'port 22' -or
        -not ($effective -match '^batchmode (yes|true)$') -or
        -not ($effective -match '^stricthostkeychecking (yes|true)$')) {
        throw 'Conflicting SSH settings. Check Host and Include rules. No changes made.'
    }
    $reply = & $ssh -T -F $testConfig -o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=20 $target "$launcher gateway tickets --probe --json"
    if ($LASTEXITCODE -ne 0) { throw 'SSH probe failed. Check Codex login, host key and environment ID.' }
    $probe = $reply | ConvertFrom-Json
    if ($probe.protocol -ne 1 -or $probe.purposes -notcontains 'native-http' -or
        $probe.purposes -notcontains 'interactive') {
        throw 'This gateway does not support Hermes SSH tickets.'
    }
} finally {
    Remove-Item -LiteralPath $testConfig -Force
}

# Use the supported registry CLI only when it sees the existing Desktop
# connection. The Store app can also register the same alias through its UI.
$manual = @"
Settings > Machines > Add machine > SSH
Name: $label
SSH host: $target
Hermes path: $launcher
Save connection > Test
"@
$cli = Get-Command hermes.exe,hermes.cmd -CommandType Application -ErrorAction SilentlyContinue |
    Select-Object -First 1 -ExpandProperty Source
if (-not $cli -and $env:LOCALAPPDATA) {
    foreach ($name in 'hermes.exe', 'hermes.cmd') {
        $path = Join-Path $env:LOCALAPPDATA "hermes\bin\$name"
        if (Test-Path -LiteralPath $path -PathType Leaf) { $cli = $path; break }
    }
}
$machines = @()
if ($cli) {
    try {
        $listing = & $cli machines list --json
        if ($LASTEXITCODE -eq 0) { $machines = ($listing | ConvertFrom-Json).machines }
    } catch {
        # Some Desktop installations ship without a compatible machines CLI.
        $machines = @()
    }
}
if ($machines | Where-Object { $_.label -eq $label -and $_.target -ne "ssh://$target" }) {
    throw 'Codex Cloud SSH already points elsewhere. Existing machine preserved.'
}

if (-not $installed) {
    $null = [System.IO.Directory]::CreateDirectory($sshDir)
    if ((Test-Path -LiteralPath $config) -and [System.IO.File]::ReadAllText($config, $utf8) -cne $original) {
        throw 'SSH config changed during setup. Run setup again.'
    }
    [System.IO.File]::AppendAllText($config, $addition, $utf8)
}
Write-Output 'SSH READY'

if ($machines | Where-Object { $_.kind -eq 'ssh' -and $_.target -eq "ssh://$target" }) {
    Write-Output "SSH machine already registered. Check the Hermes path in Settings > Machines: $launcher"
    return
}
if (-not ($machines | Where-Object { $_.target -match '^http://127\.0\.0\.1:19119/?$' })) {
    Write-Output $manual
    return
}
& $cli machines add $label $target --hermes-path $launcher --no-agent --no-test
if ($LASTEXITCODE -ne 0) { Write-Output $manual; return }
Write-Output 'REGISTERED. Quit and reopen Hermes Agent. Check Codex Cloud SSH > Connected.'
