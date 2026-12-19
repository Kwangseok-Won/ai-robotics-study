# 의존성 목록과 서명 검증

GitHub의 **Actions → Dependency inventory → Run workflow**에서 `main`을 고릅니다. [이 워크플로](../../.github/workflows/supply-chain.yml)는 수동으로 실행합니다. Pages 배포와 별개입니다. 기본값은 공개 서명을 끈 상태입니다.

## 무엇을 확인하나요

- `dependency-inventory`에는 [Trivy](https://www.trivy.dev/)로 만든 [CycloneDX](https://cyclonedx.org/)와 [SPDX](https://spdx.dev/) 형식의 소프트웨어 자재 명세서(SBOM)가 있습니다. `dependencies.tar.gz`에 명세서 두 개와 입력 파일 `pnpm-lock.yaml`, `apps/yolo-arm/uv.lock`, `tools/search/uv.lock`을 담습니다. 설치 스크립트는 실행하지 않습니다.
- `inventory.sh`는 두 명세서의 패키지 식별자(PURL) 집합이 일치하는지 검사합니다. 잠금 파일 하나가 누락되거나 Next.js, FastAPI, Python MuJoCo가 빠져도 실패합니다. 새 프로젝트에 잠금 파일을 추가하면 `locks` 배열과 검증 조건도 갱신합니다.
- `advisory-reports`에는 Trivy, [Grype](https://github.com/anchore/grype), [OSV-Scanner](https://github.com/google/osv-scanner)의 JSON 보고서가 있습니다. 각 도구가 공개 데이터베이스를 내려받아 로컬에서 대조합니다. OSV는 npm과 PyPI 데이터베이스를 사용합니다. 도구 실행 오류는 작업을 실패로 표시합니다. 알려진 취약점과 일치하는 항목은 보고서에 남고 그 자체로 작업을 중단하지 않습니다.

목록에는 개발 도구, 선택 기능과 다른 운영체제의 의존성도 들어갑니다. 실제 Pages 번들이나 설치된 운영체제의 전체 구성은 알 수 없습니다. 같은 항목이 여러 보고서에 나올 수 있습니다. 패키지 버전과 설치 조건, 해당 기능의 실제 사용 여부를 함께 확인합니다. 서명은 파일의 출처와 무결성을 확인합니다. 취약점이 없음을 보증하지 않습니다.

## 로컬에서 확인하기

Linux x86-64 또는 WSL에서 Bash, curl, GNU coreutils, tar, jq를 사용합니다. 데이터베이스에 수 GB가 필요합니다. 저장소 루트에서 실행합니다. 첫 단계에서 공개 릴리스의 SHA-256을 확인합니다. 명세서만 필요하면 마지막 줄은 생략합니다.

```bash
work=$(mktemp -d)
bash tools/supply-chain/install.sh "$work/bin"
export PATH="$work/bin:$PATH"
bash tools/supply-chain/inventory.sh "$work/inventory"
bash tools/supply-chain/reports.sh "$work/inventory" "$work/reports"
```

[Socket CLI](https://github.com/SocketDev/socket-cli)는 외부 서비스에 파일을 전송해 보고서를 만듭니다. 자동 실행에서 제외했습니다. 조직과 API 토큰이 필요합니다. 전송 승인과 이용 요금을 확인한 뒤 사용할 수 있습니다. `SOCKET_CLI_API_TOKEN`은 비밀 저장소에서 주입합니다. `SOCKET_CLI_ORG_SLUG`에 조직 이름을 지정합니다. 아래 명령은 전송할 파일을 직접 지정합니다.

```bash
npm exec --package=socket@1.24.0 -- socket ci --org "$SOCKET_CLI_ORG_SLUG" pnpm-lock.yaml apps/yolo-arm/uv.lock tools/search/uv.lock
```

## 출처 증명 검증하기

공개 기록을 남기려면 수동 실행 시 **Publish signed provenance and SBOM attestations for the dependency archive**를 선택합니다. 서명 작업만 GitHub OIDC와 증명 게시 권한을 받습니다. [Cosign](https://docs.sigstore.dev/cosign/)과 [Sigstore](https://www.sigstore.dev/)로 압축 파일을 서명합니다. [actions/attest](https://github.com/actions/attest)는 내부에서 [@actions/attest](https://www.npmjs.com/package/@actions/attest)를 사용합니다. 압축 파일의 [SLSA 빌드 출처](https://slsa.dev/provenance)와 SPDX 목록에 대한 [in-toto](https://in-toto.io/) 증명을 GitHub에 게시합니다. 공개 저장소에서는 서명자 정보와 다이제스트가 공개 투명성 로그에 남습니다.

같은 실행의 `dependency-inventory`와 `dependency-signature` 아티팩트를 같은 폴더에 풀고 Cosign 3과 `gh attestation`을 지원하는 GitHub CLI로 확인합니다.

```bash
repo=Kwangseok-Won/ai-robotics-study
cosign verify-blob --bundle dependencies.sigstore.json \
  --certificate-identity "https://github.com/$repo/.github/workflows/supply-chain.yml@refs/heads/main" \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com dependencies.tar.gz
gh attestation verify dependencies.tar.gz --repo "$repo"
gh attestation verify dependencies.tar.gz --repo "$repo" --predicate-type https://spdx.dev/Document/v2.3
```
