# 커밋 작성과 릴리스 미리 보기

저장소 루트에서 `pnpm install --frozen-lockfile`을 실행합니다. 이 도구는 로컬 개발에 사용합니다. GitHub Pages는 기존대로 `main`이 바뀔 때 배포합니다.

## 커밋 메시지 작성

1. `git add`로 변경할 파일을 고른 뒤 `git diff --cached`로 내용을 확인합니다.
2. `pnpm commit`을 실행합니다. [Commitizen](https://github.com/commitizen/cz-cli)이 변경 유형(type), 범위(scope), 요약(subject)을 차례로 묻습니다. 예를 들어 `feat`, `search`, `FastAPI 검색 추가`를 입력하면 제목은 `feat(search): FastAPI 검색 추가`가 됩니다. 문답을 끝내면 실제 커밋을 만듭니다.
3. [commitlint](https://commitlint.js.org/)로 제목과 본문을 검사합니다. 제목은 100자 이내로 씁니다. 한국어 문장 속 FastAPI, Kalman gain 등의 대소문자는 유지합니다.

```bash
echo "feat(search): FastAPI 검색 추가" | pnpm commitlint
pnpm commitlint --from origin/main --to HEAD --verbose
```

첫 명령으로 커밋하기 전에도 제목을 확인할 수 있습니다. 둘째 명령은 작업 브랜치에서 `origin/main`에 없는 커밋을 검사합니다. `origin/main`이 최신인지 먼저 확인합니다.

## 변경 내역과 버전 확인

- `pnpm changelog`는 [conventional-changelog](https://github.com/conventional-changelog/conventional-changelog)로 최근 정식 버전 태그(`v1.2.3` 형식) 이후의 변경 내역을 출력합니다. 파일을 수정하지 않습니다. 태그가 없으면 현재 브랜치의 이력을 읽습니다. 포함할 변경이 없으면 `Unreleased` 제목만 표시될 수 있습니다.
- `pnpm release:plan`은 최신 `main`에서 [semantic-release](https://semantic-release.gitbook.io/semantic-release)의 모의 실행(dry run)으로 다음 버전과 릴리스 노트를 확인합니다. 원격 저장소의 태그와 노트를 가져오고 `git push --dry-run`으로 쓰기 권한을 확인하므로 Git 인증이 필요할 수 있습니다. 이 명령은 새 태그를 만들거나 npm 패키지 또는 GitHub 릴리스를 게시하지 않습니다.

정식 버전 태그가 없는 저장소에서 릴리스 대상 변경이 처음 나오면 `1.0.0`을 제안합니다. 그다음부터는 다음 기준을 적용합니다.

| 변경 예시                                                                | 버전 변경     |
| ------------------------------------------------------------------------ | ------------- |
| `fix(search): 빈 검색어 처리`, `perf(search): 색인 조회 개선`            | 패치(patch)   |
| `feat(search): 검색어 강조 추가`                                         | 마이너(minor) |
| `feat(api)!: 검색 응답 형식 변경` 또는 본문 아래 `BREAKING CHANGE:` 설명 | 메이저(major) |
| `docs`, `test`, `chore` 등만 있고 호환성을 깨는 변경이 없는 경우         | 유지          |

여러 종류가 함께 있으면 가장 큰 변경을 적용합니다. [릴리스 설정](../../release.config.mjs)은 커밋 분석과 릴리스 노트 생성 플러그인만 사용합니다.

## GitOps

[bump-everywhere의 GitOps 예시](https://github.com/undergroundwires/bump-everywhere#gitops)처럼 관리자가 버전 태그를 올리면 공개 절차가 시작됩니다. 이 저장소에서는 두 학습 사이트를 묶어 한 버전으로 배포합니다. 일상적인 수업 수정은 태그 없이도 Pages에 반영됩니다.

### 배포본 확인

1. [Pages 워크플로](../../.github/workflows/pages.yml)가 `main`을 배포한 뒤 전체 커밋 이력과 태그를 읽습니다. semantic-release가 새 버전을 제안하면 실행 요약에 태그와 커밋 번호가 표시됩니다.
2. 실행 화면의 **Artifacts → release-preview**에서 7일 이내에 파일을 받습니다. `CHANGELOG.md`는 이번 버전의 변경 내역입니다. `package.json`의 `version`과 `gitHead`가 버전과 커밋을 나타냅니다.
3. 내려받은 ZIP을 풉니다. `ai-robotics-study.tar.gz`는 Pages가 배포한 파일을 그대로 압축한 것입니다. Git Bash에서 `sha256sum -c SHA256SUMS`로 확인합니다. 압축을 푼 뒤 두 사이트를 여는 방법은 함께 받은 `README.md`에 있습니다.

### 공개할 때

**태그를 푸시하면 GitHub 릴리스가 공개됩니다.** 관리자가 미리보기의 버전 앞에 `v`를 붙인 태그를 `gitHead` 커밋에 만들어 GitHub에 올립니다. 다른 태그를 함께 올리지 않도록 해당 태그만 푸시합니다. 기존 태그의 위치를 바꾸지 않습니다.

[릴리스 워크플로](../../.github/workflows/release.yml)가 성공한 `main` 배포의 커밋, 버전과 체크섬을 확인하고 GitHub 릴리스에 배포본을 첨부합니다. 이 단계는 소스 코드를 다시 실행하지 않습니다. 이미 공개된 릴리스는 유지하며, 같은 태그의 초안이 있으면 중단합니다. npm과 Docker Hub에는 게시하지 않습니다.

태그를 만들기 전에 미리보기가 만료되면 **Deploy lessons to GitHub Pages → Run workflow**에서 최신 `main`을 선택해 다시 생성합니다. 새 실행에 표시된 커밋과 버전을 다시 확인합니다.

### 로컬에서 시험하기

전체 이력과 태그가 있는 복제본에서 Node.js, pnpm, Git, Bash 4 이상과 jq를 사용합니다. Windows에서는 WSL을 권장합니다.

```bash
pnpm test:release
pnpm release:preview
```

두 번째 명령은 현재 커밋을 기준으로 계산합니다. 후보가 있으면 `release-preview/`에 버전 정보, 변경 내역과 실행 안내를 씁니다. 다른 폴더를 쓰려면 `pnpm release:preview preview-2`처럼 새 폴더 이름을 지정합니다. 실제 사이트 압축 파일과 체크섬은 Pages 배포 후에 생성됩니다.

[미리보기 코드](preview.mjs)는 임시 Git 복제본 안에서만 버전을 계산합니다. [bump-everywhere 1.4.0](https://www.npmjs.com/package/bump-everywhere/v/1.4.0)의 `bump-npm-version.sh`에 숫자 형식의 태그를 전달해 배포용 `package.json`을 만듭니다. 원본 저장소의 태그, README와 개별 패키지 버전은 유지됩니다.
