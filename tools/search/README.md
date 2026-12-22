# 수업 검색과 OpenSearch

GitHub Pages에서는 브라우저가 현재 사이트의 `lesson-search.json`을 처음 검색할 때 한 번 읽습니다. 검색어는 기기 안에서 처리합니다. 수업 제목, 절 제목, 설명, 표, 예제 코드와 참고 자료가 검색 대상입니다. 수업 원문을 수정하면 다음 빌드 때 색인도 갱신됩니다. 개발 서버에서는 다시 시작하면 갱신됩니다.

자체 서버에서 OpenSearch를 사용하려면 아래 절차를 따릅니다. 두 사이트가 같은 출처의 `POST /api/lesson-search`에 검색어를 보냅니다. 검색 API만 OpenSearch에 접속합니다. 서버 연결 오류나 시간 초과가 발생하면 브라우저가 이 사실을 표시하고 정적 색인으로 같은 검색을 수행합니다.

## 1. 접근 권한과 인증서

[공식 Docker 빠른 시작](https://docs.opensearch.org/latest/getting-started/quickstart/#set-up-a-cluster-with-security)은 데모 인증서가 있는 로컬 실습용 예입니다. [보안 설정](https://docs.opensearch.org/latest/security/configuration/index/)에 따라 운영 환경에서는 데모 인증서와 사용자 계정을 교체합니다.

1. Security 플러그인을 활성화한 OpenSearch를 준비합니다. 이 구성은 OpenSearch 3.3.2에서 확인했습니다. 검색 API가 있는 호스트에서만 HTTPS 포트에 접근할 수 있게 제한합니다. Docker로 한 PC에서 시험할 때는 포트를 `127.0.0.1:9200:9200`으로 게시합니다.
2. 서버 주소와 인증서의 SAN을 일치시킵니다. 예를 들어 `https://127.0.0.1:9200`이면 SAN에 `IP:127.0.0.1`이 필요합니다. 노드 간 통신과 HTTP 통신에 쓸 인증서, PKCS#8 개인 키, 신뢰할 CA를 `opensearch.yml`에 지정하고 `plugins.security.ssl.http.enabled: true`로 설정합니다. 개인 키는 소유자만 읽도록 제한합니다. 검색 API는 서버의 개인 키 없이 CA 공개 인증서로 상대를 확인합니다.
3. 내부 사용자 인증을 쓰면 `config.yml`에서 HTTP Basic 인증과 internal 백엔드를 설정합니다. 강한 비밀번호가 서로 다른 색인용·검색용 사용자를 만들고, 다음 권한으로 역할을 구성해 사용자별로 하나씩 연결합니다. 아래는 `roles.yml`에 추가할 **두 항목**입니다.

```yaml
lesson_reader:
  index_permissions:
    - index_patterns: ["robotics-lessons-*"]
      allowed_actions: ["indices:data/read/search"]
lesson_writer:
  cluster_permissions: ["indices:data/write/bulk"]
  index_permissions:
    - index_patterns: ["robotics-lessons-*"]
      allowed_actions: ["create_index", "write"]
```

4. 관리자가 보안 REST API나 Dashboards에서 역할과 연결을 설정할 수 있습니다. YAML을 직접 고치면 이미 초기화된 보안 인덱스에는 자동 반영되지 않습니다. 현재 설정을 백업하고 관리 인증서로 `securityadmin.sh`를 실행해 변경분을 적용합니다. 기존 사용자·역할 전체를 예제로 덮어쓰면 안 됩니다. API와 색인기에 관리 인증서나 관리자 비밀번호를 전달하지 않습니다.
5. 비인증 요청이 거부되는지, 검색 계정으로 검색에 성공하고 쓰기가 거부되는지 확인합니다.

## 2. 사이트와 색인 만들기

아래 예제는 Windows PowerShell에서 저장소 최상위 폴더를 기준으로 실행합니다. Node.js와 pnpm 외에 [uv](https://docs.astral.sh/uv/)와 [Caddy 2](https://caddyserver.com/)를 사용합니다. 이 예제의 웹 서버와 API는 이 PC의 루프백 주소에서만 요청을 받습니다. Windows 실습에서는 Uvicorn으로 FastAPI를 실행합니다. 공개 서비스에 연결하려면 운영용 서버를 쓰고 HTTPS, 접근 제어, 요청 크기와 빈도 제한을 설정합니다.

검색 API와 계약 테스트는 Python 3.12 이상에서 실행합니다. 색인 등록 명령(`opensearch.py index`)만 사용할 때는 Python 3.10의 표준 라이브러리로도 실행할 수 있습니다.

먼저 새 PowerShell 창에서 두 사이트를 빌드합니다. 이 단계에는 OpenSearch 접속 정보가 필요 없습니다.

```powershell
pnpm install --frozen-lockfile
$env:STATIC_EXPORT = '1'
$env:DOCS_BASE_URL = '/docusaurus/'
$env:DOCUSAURUS_URL = '/docusaurus/lessons/'
$env:NEXTJS_URL = '/lessons/'
$env:LESSON_SEARCH_BACKEND = 'opensearch'
pnpm build
```

다른 창에서 실제 HTTPS 주소를 설정합니다. 사설 인증기관(CA)을 쓸 때는 `OPENSEARCH_CA`에 CA의 공개 인증서 파일 경로를 지정합니다. 운영체제가 신뢰하는 인증서라면 그 줄을 생략합니다. 색인용 계정만 입력합니다.

```powershell
$env:OPENSEARCH_URL = 'https://127.0.0.1:9200'
$env:OPENSEARCH_CA = (Read-Host 'CA certificate path').Trim()
$writer = Get-Credential -Message 'OpenSearch writer'
try {
    $env:OPENSEARCH_WRITER_USERNAME = $writer.UserName
    $env:OPENSEARCH_WRITER_PASSWORD = $writer.GetNetworkCredential().Password
    python tools/search/opensearch.py index apps/web/out/lesson-search.json
} finally {
    Remove-Item Env:OPENSEARCH_WRITER_USERNAME, Env:OPENSEARCH_WRITER_PASSWORD -ErrorAction SilentlyContinue
    Remove-Variable writer
}
```

색인 이름은 `robotics-lessons-` 뒤에 매핑과 JSON 파일의 해시 일부를 붙여 정합니다. 색인기가 성공하면 항목 수와 이름을 출력합니다. 똑같은 파일로 재시도하면 이미 등록한 문서는 건너뜁니다. 수업이나 매핑이 바뀌면 새 색인을 만들고, 새 파일로 검색 API를 다시 시작합니다. 이전 색인은 자동으로 삭제하지 않습니다.

## 3. 검색 API와 웹 서버 실행하기

색인 등록이 성공한 뒤 같은 창에서 검색 전용 계정을 입력합니다. 비밀번호는 서버 프로세스에서만 쓰고 `NEXT_PUBLIC_*`, 사이트 설정이나 정적 파일에 넣지 않습니다.

```powershell
$reader = Get-Credential -Message 'OpenSearch reader'
try {
    $env:OPENSEARCH_READER_USERNAME = $reader.UserName
    $env:OPENSEARCH_READER_PASSWORD = $reader.GetNetworkCredential().Password
    uv run --locked --project tools/search python tools/search/opensearch.py serve apps/web/out/lesson-search.json
} finally {
    Remove-Item Env:OPENSEARCH_READER_USERNAME, Env:OPENSEARCH_READER_PASSWORD -ErrorAction SilentlyContinue
    Remove-Variable reader
}
```

빌드에 쓴 첫 번째 창에서 다음 명령을 실행합니다. [Caddyfile](Caddyfile)은 검색 요청만 `127.0.0.1:8787`로 넘깁니다. 나머지 경로에서는 두 사이트의 빌드 결과를 제공합니다.

```powershell
caddy run --config tools/search/Caddyfile
```

- [Next.js](http://127.0.0.1:8080/lessons/)와 [Docusaurus](http://127.0.0.1:8080/docusaurus/lessons/)에서 `RRRP`를 검색합니다. 첫 결과를 누르면 YOLO 수업의 **RRRP 로봇 팔** 절로 이동합니다.
- API는 `{"q":"RRRP"}`처럼 검색어 한 개만 받습니다. 검색어는 최대 80자이며 결과는 관련도순으로 최대 20개입니다. 공백으로 나눈 단어를 모두 포함하는 항목을 찾습니다. OpenSearch는 권한이 제한된 계정으로 고정된 쿼리를 실행합니다. API는 일치한 문서 번호를 공개 색인에서 찾아 해당 수업 내용만 보냅니다.
- API 창에서 Ctrl+C로 서버를 중지한 뒤 다른 검색어를 입력하면 기기에서 검색했다는 안내가 나타납니다. 웹 서버도 Ctrl+C로 종료합니다. 기본 검색으로 돌아가려면 새 창에서 `LESSON_SEARCH_BACKEND`를 설정하지 않고 다시 빌드합니다.

### 3.1 Linux 또는 WSL에서 Gunicorn으로 실행하기

[Gunicorn](https://gunicorn.org/)에서는 ASGI 워커(worker)가 FastAPI 요청을 처리합니다. 검색 서버에 `OPENSEARCH_URL`, `OPENSEARCH_READER_USERNAME`, `OPENSEARCH_READER_PASSWORD`를 설정합니다. 사설 CA를 쓰면 `OPENSEARCH_CA`도 설정합니다. 저장소 루트에서 아래 명령을 실행합니다. WSL에서는 인증서와 색인 파일에 Linux 경로를 사용합니다.

```bash
export LESSON_INDEX="$PWD/apps/web/out/lesson-search.json"
uv run --locked --no-dev --directory tools/search gunicorn \
  --bind 127.0.0.1:8787 --workers 2 --worker-class asgi --no-control-socket \
  api:app
```

### 3.2 FastAPI 명령으로 실행하기

코드를 고치면서 바로 확인할 때는 [FastAPI CLI](https://fastapi.tiangolo.com/fastapi-cli/)를 씁니다. 앱의 위치 `api:app`은 [pyproject.toml](pyproject.toml)의 `[tool.fastapi]`에 적어 두었습니다. 3.1의 환경 변수를 설정한 창에서 실행합니다.

```bash
uv run --locked --directory tools/search fastapi dev --port 8787
```

`fastapi dev`는 코드가 바뀌면 서버를 다시 시작합니다. 수정하지 않고 실행만 할 때는 `dev`를 `run`으로 바꾸고 `--host 127.0.0.1`을 붙입니다. 세 실행 방식의 앱은 같습니다. 시작할 때 접속 정보와 색인 파일을 한 번 읽고, 빠진 값이 있으면 서버가 시작되지 않습니다.

세 방식이 같은 포트를 사용하므로 한 번에 하나만 실행합니다.

## 4. 검색 API 계약과 검사

[FastAPI](https://fastapi.tiangolo.com/#without-fastapi-cloud-cli)의 라우트와 모델([api.py](api.py))에서 [OpenAPI 계약](openapi.json)을 생성합니다. `fastapi[standard-no-fastapi-cloud-cli]`를 사용합니다. 검색어 길이와 결과 개수는 웹과 서버가 [같은 설정](../../packages/widgets/src/search-limits.json)을 읽습니다.

`POST /api/lesson-search`는 `application/json` 형식의 본문을 최대 1,024바이트까지 받습니다. 성공하면 수업 항목 배열을 반환합니다. 오류는 [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)에 따라 `application/problem+json`으로 반환합니다. 예를 들어 검색 서버에 연결할 수 없으면 HTTP 503과 함께 아래 내용을 보냅니다.

```json
{ "type": "about:blank", "title": "Service Unavailable", "status": 503 }
```

잘못된 검색어는 400, 길이 제한을 초과한 본문은 413, JSON 이외의 형식은 415를 반환합니다. 오류 응답에 검색어나 서버 내부 정보를 담지 않습니다.

```bash
uv run --locked --directory tools/search pytest
```

[Schemathesis](https://pypi.org/project/schemathesis/)는 테스트 프로세스 안에서 FastAPI와 예제 검색 결과를 사용해 응답을 검사합니다. 실제 클러스터와 계정이 필요 없습니다. API를 변경한 경우 저장소 루트에서 다음 명령을 실행합니다. 첫 번째 명령은 OpenAPI 파일과 웹 클라이언트용 코드를 함께 갱신합니다. 이어서 Spectral로 계약을 검사하고 Python 테스트를 실행합니다.

```bash
pnpm generate:api
pnpm lint:api
pnpm test:api
```

테스트에서는 `app.dependency_overrides[load_lessons]`로 예제 검색 결과를 넣습니다. 색인은 서버가 시작할 때 읽으므로 `with TestClient(app) as client:` 안에서 요청합니다.

AI 에이전트에게 맡길 때는 `fastapi` 스킬을 사용합니다. 이 스킬은 [Develop with AI](https://fastapi.tiangolo.com/ai-development/)의 안내에 따라 설치된 FastAPI 패키지에 들어 있는 공식 지침을 찾아 읽게 합니다.
