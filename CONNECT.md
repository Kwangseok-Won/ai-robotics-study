# Windows에서 클라우드 Hermes 연결하기

이미 Hermes Desktop에 이 연결을 저장했고 같은 인스턴스를 사용한다면 **SSH 터널 열기**만 하면 됩니다. 아래 명령은 클라우드에서 Hermes 게이트웨이와 Bot Screen을 시작한 뒤 연결을 유지합니다. Hermes 시작 지침을 적용한 Codex 세션에서는 에이전트가 세션을 시작할 때도 같은 작업을 수행합니다.

## SSH 터널 열기

Codex CLI에 로그인한 Windows PowerShell에서 아래 코드를 실행합니다. 같은 포트에서 이전 터널을 사용 중이면 그 창에서 먼저 `Ctrl+C`를 누릅니다. 환경 ID는 이 클라우드 세션의 SSH 접속 명령에서 `agent@` 뒤에 오는 값입니다.

```powershell
$environmentId = (Read-Host 'Codex Cloud environment ID').Trim()
$proxy = 'ProxyCommand=codex tcp-tunnel --environment-id %n'
$target = "agent@$environmentId"
ssh -T -L 127.0.0.1:19119:127.0.0.1:9119 -o ExitOnForwardFailure=yes -o $proxy $target 'python3 /workspace/ai-robotics-study/scripts/start-cloud-hermes.py && exec cat >/dev/null'
```

SSH가 처음 보는 호스트의 키를 물으면, Codex 클라우드 터미널에서 `ssh-keygen -lf /run/codex-ssh/host_key.pub -E sha256`으로 확인한 지문과 일치할 때 승인합니다. 준비 완료 메시지가 나오면 PowerShell 창을 열어 둡니다. 연결을 마칠 때는 `Ctrl+C`로 터널을 닫습니다.

## 처음 연결하거나 인스턴스를 교체했을 때

터널을 열어 둔 채 **두 번째 PowerShell 창**에서 같은 환경 ID를 입력해 세션 토큰을 클립보드로 복사합니다.

```powershell
$environmentId = (Read-Host 'Codex Cloud environment ID').Trim()
$proxy = 'ProxyCommand=codex tcp-tunnel --environment-id %n'
$token = ssh -T -o $proxy "agent@$environmentId" 'cat /workspace/scratch/hermes-gateway/profile/desktop.token'
if ($LASTEXITCODE -eq 0 -and $token) {
    Set-Clipboard -Value $token.Trim()
    Remove-Variable token
}
```

1. Hermes Desktop에서 **Settings → Gateways → Saved connections**를 엽니다.
2. 처음 연결할 때는 **Add connection → Remote gateway**에서 이름과 **Gateway URL** `http://127.0.0.1:19119`를 입력합니다. 인스턴스를 교체했다면 기존 연결을 편집합니다.
3. **Authentication → Session token**에 토큰을 붙여넣고 **Save connection**을 누릅니다. 저장된 연결에서 **Test**를 눌러 확인합니다.

## Bot Screen 열기

Hermes Desktop의 **Bots → 해당 봇 → Screen**에서 클라우드의 가상 화면을 엽니다. 유휴 시간이 지나 화면이 자동으로 꺼지면 SSH 터널을 닫고 위 명령으로 다시 연결합니다.
