# Windows에서 클라우드 Hermes 연결하기

Hermes Agent에 **Codex Cloud SSH**를 한 번 등록하면 앱을 열 때 SSH 터널을 만들고, 연결이 끊기면 다시 시도합니다. 대화 목록을 가져오거나 실시간 연결을 열 때마다 클라우드 게이트웨이가 일회용 인증 티켓을 발급합니다. 평소에는 PowerShell 창을 열어 두거나 세션 토큰을 복사할 필요가 없습니다.

## 처음 한 번 등록하기

기존 **Codex Cloud** 연결이 작동하는 PC에서 진행합니다. 처음 연결하는 PC에서는 아래 **수동으로 SSH 터널 열기**를 먼저 진행해 호스트 키를 확인합니다. 클라우드에 Hermes가 설치되어 있고 양쪽 저장소에 새 스크립트가 있어야 합니다.

1. Windows에서 Codex CLI에 로그인합니다. 환경 ID는 Codex의 SSH 접속 명령 중 `agent@` 뒤의 값입니다. **대소문자를 유지합니다.** `known_hosts`에 저장된 소문자 이름을 복사하면 `CONNECT rejected with status 400`이 발생할 수 있습니다.
2. 기존 터널을 유지하고 새 PowerShell 탭에서 다음을 실행합니다. 저장소 위치가 다르면 첫 줄 경로를 바꿉니다.

```powershell
Set-Location 'C:\opt\hermes\study'
$environmentId = (Read-Host 'Codex Cloud environment ID').Trim()
.\scripts\connect-hermes.ps1 -EnvironmentId $environmentId
```

3. `REGISTERED`가 표시되면 Hermes Agent를 완전히 종료하고 다시 엽니다. `SSH READY` 아래에 설정 안내가 뜨면 **Settings → Machines → Add machine → SSH**에서 아래 값을 한 번 저장합니다. CLI가 기존 연결을 찾지 못한 경우에도 이 방법을 씁니다.

| 항목        | 값                                                |
| ----------- | ------------------------------------------------- |
| Name        | `Codex Cloud SSH`                                 |
| SSH host    | `agent@codex-robotics`                            |
| Hermes path | `/workspace/ai-robotics-study/scripts/hermes-ssh` |
| Profile     | 기본값 유지                                       |

4. 직접 등록했다면 **Save connection → Test**를 누릅니다. **Codex Cloud SSH**가 **Connected**가 되면 그 아래에서 기존 대화를 엽니다. 이전 연결에서 대기 중인 메시지와 작성 중인 초안을 확인한 뒤 수동 터널 창에서 `Ctrl+C`를 누릅니다. 이전 **Codex Cloud** 행은 이때 **Offline**으로 남을 수 있습니다. 새 연결로 대화가 열리는지 확인한 다음 이전 항목을 정리해도 됩니다.

## 자동 연결 확인과 복구

- PC에서 앱을 다시 열면 자동 연결됩니다. 네트워크가 돌아오면 재시도까지 최대 5분 정도 걸릴 수 있습니다. 클라우드가 중지된 상태라면 먼저 해당 환경을 다시 시작합니다. Codex 로그인이 만료되면 로그인합니다.
- **Test**가 실패하면 PowerShell에서 `ssh -T agent@codex-robotics '/workspace/ai-robotics-study/scripts/hermes-ssh gateway tickets --probe --json'`을 실행합니다. `protocol`이 1이고 `purposes`에 `native-http`와 `interactive`가 있으면 SSH와 티켓 발급 기능을 확인한 것입니다. 앱에서 **Hermes path**와 기본 프로필을 확인합니다.
- SSH 호스트 키가 바뀌면 아래 수동 연결 절차로 지문을 확인한 후 다시 연결합니다. 키를 자동으로 삭제하지 않습니다. 새 SSH 연결에는 세션 토큰을 입력할 필요가 없습니다.
- 설치 스크립트는 기존 호스트 키를 확인하고 사용자 SSH 설정 파일 `$HOME\.ssh\config`에 `Host codex-robotics`를 한 번만 추가합니다. 같은 별칭이나 기기 이름이 다른 대상을 가리키면 덮어쓰지 않습니다. 기존 연결, 기본 기기, Windows 시작 프로그램은 그대로 둡니다. 자동 연결을 해제하려면 **Machines**에서 새 연결을 삭제하고 SSH 설정에서 추가한 블록만 제거합니다.

[Hermes의 SSH 연결과 자동 재시도 안내](https://github.com/NousResearch/hermes-agent/blob/v1.0.8/apps/docs/content/en/user-guide/multi-connection-desktop.md)와 [인증 티켓 동작 방식](https://github.com/NousResearch/hermes-agent/blob/v1.0.8/apps/docs/content/en/developer-guide/gateway-ssh-clients.md)을 참고하세요.

## 수동으로 SSH 터널 열기

아래 절차는 처음 호스트 키를 확인하거나 기존 HTTP 연결 **Codex Cloud**를 사용할 때 적용합니다. **This device**는 이 PC에 있는 별도 연결입니다.

Codex CLI에 로그인한 Windows PowerShell에서 아래 코드를 실행합니다. 같은 포트에서 이전 터널을 사용 중이면 그 창에서 먼저 `Ctrl+C`를 누릅니다. 환경 ID는 이 클라우드 세션의 SSH 접속 명령에서 `agent@` 뒤에 오는 값입니다.

```powershell
$environmentId = (Read-Host 'Codex Cloud environment ID').Trim()
$proxy = 'ProxyCommand=codex tcp-tunnel --environment-id %n'
$target = "agent@$environmentId"
ssh -T -L 127.0.0.1:19119:127.0.0.1:9119 -o ExitOnForwardFailure=yes -o $proxy $target 'python3 /workspace/ai-robotics-study/scripts/start-cloud-hermes.py && exec cat >/dev/null'
```

SSH가 처음 보는 호스트의 키를 물으면, Codex 클라우드 터미널에서 `ssh-keygen -lf /run/codex-ssh/host_key.pub -E sha256`으로 확인한 지문과 일치할 때 승인합니다. 준비 완료 메시지가 나오면 PowerShell 창을 열어 둡니다. 연결을 마칠 때는 `Ctrl+C`로 터널을 닫습니다.

### 기존 연결에서 Offline과 Connecting이 반복될 때

1. PowerShell에 `Hermes gateway and Desktop API ready`가 보이면 그 창을 열어 둡니다. **두 번째 PowerShell 탭**에서 `(Invoke-RestMethod 'http://127.0.0.1:19119/api/health').ok`를 실행합니다. `True`이면 터널을 통해 서버에 닿습니다. 이 확인에는 토큰이 필요 없습니다.
2. 호스트 키가 바뀌면 환경 ID가 그대로여도 시작 스크립트가 이 호스트 전용 토큰을 새로 발급합니다. SSH에서 새 키를 승인한 뒤에도 기존 연결에 저장된 토큰은 자동으로 바뀌지 않습니다. **세션 토큰 갱신**으로 넘어갑니다.
3. 연결 자체가 실패하면 첫 탭에서 SSH 오류를 확인합니다. `REMOTE HOST IDENTIFICATION HAS CHANGED`가 보이면 먼저 이 클라우드에서 확인한 새 지문과 경고의 지문을 비교합니다. 일치하지 않으면 중단합니다. 일치하고 이 호스트의 교체가 확인된 경우에만 `ssh-keygen -R ($environmentId.ToLowerInvariant())`로 이 호스트의 예전 키를 제거하고 다시 연결합니다. SSH 접속 명령의 환경 ID는 대소문자를 그대로 유지합니다.

### 세션 토큰 갱신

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

Hermes Desktop의 **Bots → 해당 봇 → Screen**에서 클라우드의 가상 화면을 엽니다. 설치가 끝난 환경에서는 SSH로 게이트웨이에 연결할 때 Bot Screen 시작도 시도합니다. 유휴 시간이 지나 화면이 꺼지면 진행 중인 작업을 확인한 후 Hermes Agent를 다시 엽니다.
