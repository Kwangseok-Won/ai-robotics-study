# HANDOFF

마지막 갱신: 2026-12-04 16:45 KST. 작업자: Hermes(데스크톱 앱).

## 진행 중인 요청

학습자가 2026-12-04 오전에 다음을 요청했습니다.

1. 선택지 질문의 대기 시간을 늘립니다. `agent.clarify_timeout`을 1800초로 바꿨습니다. 완료했습니다.
2. 조회할 사이트를 추가합니다. DigiKey(https://www.digikey.com/)와 DigiKey 유튜브 채널입니다.
3. 용어 규칙을 추가합니다. LLM식 직역 어투를 피하고 업계 관례 용어와 MathJax 표기를 우선합니다. 다음 사이트의 용어를 확인합니다.
   - https://ttlab.hopto.org/blog/tag/robotics
   - https://www.techrraforming.com/tracks
   - https://wikidocs.net/book/22010
   - https://wikidocs.net/book/6651
   - https://wikidocs.net/book/14021
   - https://wikidocs.net/book/9091
4. 사이트 조회가 막히면 시도할 방법을 추가합니다. LangChain Deep Agents의 브라우저 사용과 OpenCode Browse입니다.
5. 페이지 스택에 Prettier 설정을 추가합니다. prettier-plugin-tailwindcss(다른 플러그인보다 마지막에 로드)와 `.editorconfig`입니다.
6. Next.js + shadcn/ui 결과물과 Docusaurus 결과물을 같은 수업 하나로 비교합니다.
7. Codex Cloud 환경 오류를 브라우저(Brave)에서 대신 해결합니다.
8. 학습자는 입문자입니다. 학습 자료에는 정확한 시각적 인터랙티브 실습 자료를 함께 만듭니다. MATLAB 대신 GNU Octave와 Scilab을 씁니다.
9. 위험 작업(dangerous)이 아니면 승인을 묻지 않고 실행합니다. 기준은 Claude Code의 auto mode입니다. Hermes의 `approvals.smart_policy`에 이 기준을 넣었고 `approvals.timeout`을 1800초로 늘렸습니다. 완료했습니다.
10. 휴대폰에서 이 PC의 Octave, Scilab 작업을 맡길 수 있게 Claude Code 원격 제어(Remote Control)를 켭니다. 2026-12-04 15:32 KST에 `C:\opt\hermes\study`에서 `claude remote-control --name ai-robotics-study --permission-mode auto`(same-dir)로 실행했습니다. Hermes가 띄운 프로세스라 Hermes 앱을 종료하면 함께 꺼집니다. 완료했습니다.
11. 데스크톱, 원격 제어, 클라우드에서 이 저장소를 쓰는 방법을 README.md에 씁니다. 적은 명령은 모두 실행해 확인했습니다. 완료했습니다.
12. 원격 제어를 다시 켜고(Hermes 재시작으로 꺼졌습니다), OpenManus의 Browser Use CLI(`uvx browser-use --cli-mcp`)와 WSL의 ROS 2 컨테이너(`python-book-ros:lyrical-sys`)를 실행합니다. MuJoCo 3.17.0(`C:\opt\usr\mujoco`)과 함께 AGENTS.md, README.md에 기록했습니다. 2026-12-04 16:00 KST 무렵 세 프로세스 모두 실행 중입니다. 완료했습니다.
13. 다음 수업을 이어서 씁니다. 두 번째 수업 `content/lessons/matrix-exponential.mdx`(회전과 강체 운동의 행렬 지수)를 만들었습니다. 완료했습니다.

## 상태

- 13번: 두 번째 수업은 교재 3.2.3절(79~85쪽)과 3.3.3절(104~108쪽)을 다룹니다. 첫 수업이 행렬 지수의 계산을 3장으로 미뤘기 때문에 4.1.2절보다 먼저 썼습니다.
  - 식 (3.30), (3.39)~(3.42), (3.49)~(3.51), (3.85)~(3.89)와 예제 3.12, 3.26의 쪽수와 번호를 공개본 PDF에서 확인했습니다.
  - 실습 위젯은 `packages/widgets/src/rotation-exp.tsx`(로드리게스 공식과 급수의 부분합)와 `screw-motion.tsx`(스크류 운동, 수업 1의 관절 2, 예제 3.26, 피치, 순수한 평행이동)입니다. 3차원 투영과 공통 부품은 `exp-shared.tsx`에 있습니다.
  - 계산은 `packages/kinematics/src/matrix-exp.ts`에 있습니다. 테스트는 모두 26개입니다. 새 19개는 Octave의 MatrixExp3 96건, 부분합 64건, MatrixExp6 180건, 평행이동 6건, 그리고 수업 본문에 적은 값을 비교합니다. 기준값 스크립트는 `fixtures/make_exp_fixtures.m`이고 Octave의 `expm`과도 비교합니다.
  - Octave 11.3.0과 Scilab 2026.1.0 예제(`content/lessons/code/matrix_exp.*`)를 실행했고 수업에 적은 출력과 같습니다.
  - 용어집에 각속도, 평행이동, 반대칭 행렬, 지수 좌표, 로드리게스 공식 등을 추가했습니다. 집계는 `tools/terms/count_terms.py`의 새 항목으로 다시 했습니다.
  - 두 앱의 빌드가 통과했고, 브라우저에서 수식, 두 위젯의 조작, 어두운 테마를 확인했습니다.
- 8번: 첫 수업 `content/lessons/forward-kinematics-3r.mdx`(평면 3R 로봇 팔의 정기구학)를 만들었습니다.
  - 교재 쪽수와 식 번호는 Modern Robotics 2017년 5월 공개본 PDF에서 확인했습니다. 식 (4.1)~(4.6), (4.10), (4.14)입니다.
  - 실습 위젯은 `packages/widgets/src/planar-3r-arm.tsx`입니다. 계산은 `packages/kinematics`에 있습니다.
  - 테스트 7개가 통과합니다. Octave의 FKinSpace 결과 120건, 수업에 적은 예제 값, 각도 범위 처리를 비교합니다.
  - Octave 11.3.0과 Scilab 2026.1.0 예제를 다시 실행했고 수업에 적은 출력과 같습니다.
- 6번: 두 앱이 같은 `content/lessons`를 렌더링합니다. `apps/web`(Next.js + shadcn/ui)과 `apps/docs`(Docusaurus 3)입니다. 둘 다 빌드에 성공했고 브라우저에서 수식, 위젯, 표를 확인했습니다.
- 3번: 용어집 `content/lessons/glossary.md`를 만들었습니다. 여섯 자료의 표기 횟수와 고르는 규칙을 적었습니다. 수집과 집계 스크립트는 `tools/terms`에 있습니다.
- 5번: `.prettierrc`의 플러그인 순서, `.editorconfig`, `.gitattributes`(LF)를 맞췄습니다. `pnpm format:check`가 통과합니다.
- 2, 4번: 학습자 승인을 받아 AGENTS.md에 반영했습니다. DigiKey 사이트, 조회가 막힐 때의 순서(OpenCode Browse, LangChain Deep Agents 브라우저 사용 포함), Prettier, 학습 자료 규칙, 용어 규칙, Octave와 Scilab 경로입니다.
- 7번: 새 이름으로 다시 시도했지만 실패했습니다. 2026-12-04 13:55 KST에 환경 `ai-robotics-study`(저장소 `Kwangseok-Won/ai-robotics-study`)의 Continue setup이 120초 만에 "Environment setup encountered a problem"으로 끝났습니다. 그래서 이름 변경은 원인이 아닙니다. GitHub의 ChatGPT Codex Connector 설치는 All repositories로 저장되어 있습니다. 같은 계정의 robo-cleaner 환경은 성공합니다. 실패한 설정 대화는 https://chatgpt.com/local/6b1245f2-0480-83e8-8f90-c7d47a21d08a 입니다.
  - 14:40 KST 대조 실험: 새 공개 저장소 `Kwangseok-Won/codex-cloud-probe`를 만들었습니다. README만 있을 때와, ai-robotics-study와 같은 파일 149개를 넣었을 때 모두 환경 준비가 30초 안에 끝났습니다.
  - ai-robotics-study는 SHA-256 저장소입니다. 로컬과 GitHub 모두 커밋 해시가 64자입니다. 성공한 robo-cleaner와 codex-cloud-probe는 SHA-1(40자)입니다. 파일 내용이 같아도 SHA-256 저장소만 실패하므로, 객체 형식(object format)이 원인일 가능성이 큽니다.
  - 14:45 KST: 학습자 승인을 받아 SHA-1 저장소로 옮겼습니다. 기존 SHA-256 저장소는 `Kwangseok-Won/ai-robotics-study-sha256`으로 이름을 바꿔 보존했습니다. 커밋 9개의 작성자, 날짜, 메시지와 파일 149개가 같은 것을 확인했습니다. 커밋 해시만 바뀌었습니다(예: 67aea85는 ad65db2).
  - 새 Codex 환경 `ai-robotics-study`의 설정 대화가 성공했습니다. 의존성 설치, 테스트 7개, lint, 타입 검사, 포맷, 두 앱의 화면 확인, Docusaurus 빌드가 통과했습니다. Next.js 빌드는 Google Fonts 차단으로 막혔습니다. 그래서 Geist 글꼴을 `geist` 패키지에서 읽도록 바꿨고(c106812), 기본 네트워크 정책에서 통과했습니다.
  - 15:09 KST: 학습자가 "Set up ai-robotics-study" 대화에서 환경을 게시했습니다. 환경 목록에서 Unpublished 표시가 사라진 것을 확인했습니다. 대조용 `codex-cloud-probe` 저장소는 학습자 요청으로 GitHub 웹에서 삭제했습니다(gh 토큰에는 delete_repo 권한이 없습니다).

## 다음 단계

1. 백업 저장소 `ai-robotics-study-sha256`을 지울지는 학습자가 정합니다.
2. 세 번째 수업 후보는 4.1.2절(말단장치 좌표계 기준 PoE)입니다. 두 번째 수업에서 $\mathrm{Rot}(\hat{\omega},\theta)$를 앞에 곱할 때와 뒤에 곱할 때의 차이를 미리 다뤘습니다. 행렬 로그(3.2.3.3절, 3.3.3.2절)는 필요할 때 다룹니다.

## 실행 방법

- 설치: `pnpm install`
- 테스트: `pnpm --filter @workspace/kinematics test`
- Next.js: `pnpm --filter web dev` 후 http://localhost:3000/lessons
- Docusaurus: `pnpm --filter docs exec docusaurus start --port 3001` 후 http://localhost:3001/lessons/
- 원격 제어와 클라우드 사용법을 포함한 전체 안내는 README.md에 있습니다.

## 수동 조회가 필요한 자료

아직 없습니다.
