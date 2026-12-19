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
