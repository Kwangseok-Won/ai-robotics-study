# Windows에서 클라우드 Hermes 연결하기

Windows의 Hermes Agent에서 **This device**는 이 PC, **Codex Cloud**는 저장해 둔 클라우드 연결입니다. 두 연결의 상태는 따로 표시됩니다. 클라우드에 연결하려면 **SSH 터널 열기**로 게이트웨이와 Bot Screen을 시작합니다. Hermes Agent를 다시 설치하거나 WindowsApps의 실행 파일을 수정할 필요는 없습니다.

## SSH 터널 열기

Codex CLI에 로그인한 Windows PowerShell에서 아래 코드를 실행합니다. 같은 포트에서 이전 터널을 사용 중이면 그 창에서 먼저 `Ctrl+C`를 누릅니다. 환경 ID는 이 클라우드 세션의 SSH 접속 명령에서 `agent@` 뒤에 오는 값입니다.

```powershell
$environmentId = (Read-Host 'Codex Cloud environment ID').Trim()
$proxy = 'ProxyCommand=codex tcp-tunnel --environment-id %n'
$target = "agent@$environmentId"
ssh -T -L 127.0.0.1:19119:127.0.0.1:9119 -o ExitOnForwardFailure=yes -o $proxy $target 'python3 /workspace/ai-robotics-study/scripts/start-cloud-hermes.py && exec cat >/dev/null'
```

SSH가 처음 보는 호스트의 키를 물으면, Codex 클라우드 터미널에서 `ssh-keygen -lf /run/codex-ssh/host_key.pub -E sha256`으로 확인한 지문과 일치할 때 승인합니다. 준비 완료 메시지가 나오면 PowerShell 창을 열어 둡니다. 연결을 마칠 때는 `Ctrl+C`로 터널을 닫습니다.

## Offline과 Connecting이 반복될 때

1. PowerShell에 `Hermes gateway and Desktop API ready`가 보이면 그 창을 열어 둡니다. **두 번째 PowerShell 탭**에서 `(Invoke-RestMethod 'http://127.0.0.1:19119/api/health').ok`를 실행합니다. `True`이면 터널을 통해 서버에 닿습니다. 이 확인에는 토큰이 필요 없습니다.
2. 호스트 키가 바뀌면 환경 ID가 그대로여도 시작 스크립트가 이 호스트 전용 토큰을 새로 발급합니다. SSH에서 새 키를 승인한 뒤에도 기존 연결에 저장된 토큰은 자동으로 바뀌지 않습니다. **세션 토큰 갱신**으로 넘어갑니다.
3. 연결 자체가 실패하면 첫 탭에서 SSH 오류를 확인합니다. `REMOTE HOST IDENTIFICATION HAS CHANGED`가 보이면 먼저 이 클라우드에서 확인한 새 지문과 경고의 지문을 비교합니다. 일치하지 않으면 중단합니다. 일치하고 이 호스트의 교체가 확인된 경우에만 `ssh-keygen -R ($environmentId.ToLowerInvariant())`로 이 호스트의 예전 키를 제거하고 다시 연결합니다. SSH 접속 명령의 환경 ID는 대소문자를 그대로 유지합니다.

## 세션 토큰 갱신

방금 연 SSH 터널을 유지한 채 **두 번째 PowerShell 창**에서 아래 블록 전체를 실행합니다. 첫 번째 창과 같은 환경 ID를 입력합니다. 세션 목록에는 인증이 필요하므로 이 경로의 응답으로 토큰을 검사합니다. 대화 내용이나 토큰은 화면에 출력하지 않습니다.

```powershell
& {
    $environmentId = (Read-Host 'Codex Cloud environment ID').Trim()
    if ($environmentId -cnotmatch '^ccarenv_[A-Za-z0-9_-]+$') { throw 'Check the environment ID' }
    $proxy = 'ProxyCommand=codex tcp-tunnel --environment-id %n'
    $token = ssh -T -o StrictHostKeyChecking=yes -o $proxy "agent@$environmentId" 'cat /workspace/scratch/hermes-gateway/profile/desktop.token'
    if ($LASTEXITCODE -ne 0 -or "$token".Trim() -cnotmatch '^[A-Za-z0-9_-]{64}$') { throw 'SSH token read failed' }
    $token = "$token".Trim()
    $null = Invoke-RestMethod 'http://127.0.0.1:19119/api/sessions?limit=1' -Headers @{'X-Hermes-Session-Token'=$token} -TimeoutSec 10 -MaximumRedirection 0 -ErrorAction Stop
    Set-Clipboard -Value $token -ErrorAction Stop
    if ((Get-Clipboard -Raw).Trim() -ceq $token) { 'VERIFIED' }
}
```

1. `VERIFIED`가 뜨면 다른 텍스트를 복사하지 말고 Hermes Agent의 **Settings → Machines**를 엽니다. 이전 버전에서는 **Settings → Gateways → Saved connections**입니다.
2. **Codex Cloud** 옆의 **…**에서 기존 연결을 편집합니다. **Machine URL** 또는 **Gateway URL**은 `http://127.0.0.1:19119`입니다. 처음 연결할 때는 **Add machine → Remote machine**에서 이름과 같은 URL을 입력합니다.
3. **Authentication → Session token**을 선택합니다. **Existing token**은 이전 값의 안내 문구입니다. 비워 두면 이전 값이 유지됩니다. 입력칸에 `Ctrl+V`로 붙여넣고 **Save connection**을 누릅니다.
4. **Codex Cloud**가 **Connected**로 바뀌면 다른 텍스트를 복사해 클립보드를 덮어씁니다. 토큰은 채팅, 화면 캡처, 저장소에 남기지 않습니다.

## Bot Screen 열기

Hermes Desktop의 **Bots → 해당 봇 → Screen**에서 클라우드의 가상 화면을 엽니다. 유휴 시간이 지나 화면이 자동으로 꺼지면 SSH 터널을 닫고 위 명령으로 다시 연결합니다.
