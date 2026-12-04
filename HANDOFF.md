# HANDOFF

마지막 갱신: 2026-12-04 13:20 KST. 작업자: Hermes(데스크톱 앱).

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

## 상태

- 8번: 첫 수업 `content/lessons/forward-kinematics-3r.mdx`(평면 3R 로봇 팔의 정기구학)를 만들었습니다.
  - 교재 쪽수와 식 번호는 Modern Robotics 2017년 5월 공개본 PDF에서 확인했습니다. 식 (4.1)~(4.6), (4.10), (4.14)입니다.
  - 실습 위젯은 `packages/widgets/src/planar-3r-arm.tsx`입니다. 계산은 `packages/kinematics`에 있습니다.
  - 테스트 7개가 통과합니다. Octave의 FKinSpace 결과 120건, 수업에 적은 예제 값, 각도 범위 처리를 비교합니다.
  - Octave 11.3.0과 Scilab 2026.1.0 예제를 다시 실행했고 수업에 적은 출력과 같습니다.
- 6번: 두 앱이 같은 `content/lessons`를 렌더링합니다. `apps/web`(Next.js + shadcn/ui)과 `apps/docs`(Docusaurus 3)입니다. 둘 다 빌드에 성공했고 브라우저에서 수식, 위젯, 표를 확인했습니다.
- 3번: 용어집 `content/lessons/glossary.md`를 만들었습니다. 여섯 자료의 표기 횟수와 고르는 규칙을 적었습니다. 수집과 집계 스크립트는 `tools/terms`에 있습니다.
- 5번: `.prettierrc`의 플러그인 순서, `.editorconfig`, `.gitattributes`(LF)를 맞췄습니다. `pnpm format:check`가 통과합니다.
- 2, 4번: AGENTS.md 반영안을 만들었습니다. 위치는 `C:/Users/user/AppData/Local/hermes/cache/scratch/study-setup/AGENTS.proposed.md`입니다. AGENTS.md 쓰기 승인 요청이 응답 없이 끝나서 아직 반영하지 않았습니다. AGENTS.md는 커밋된 내용 그대로입니다.
- 7번: 상태가 바뀌지 않았습니다. 저장소 이름이 `study`에서 `ai-robotics-study`로 바뀌었습니다. Codex 환경이 옛 이름을 가리키는 것이 실패 원인일 수 있습니다. 아직 확인하지 않았습니다.

## 다음 단계

1. 학습자가 승인하면 AGENTS.md 반영안을 적용합니다.
2. Codex Cloud에서 `Kwangseok-Won/ai-robotics-study`로 환경을 새로 만들어 봅니다.
3. 다음 수업 후보는 4.1.2절(말단장치 좌표계 기준 PoE)과 3장의 행렬 지수입니다.

## 실행 방법

- 설치: `pnpm install`
- 테스트: `pnpm --filter @workspace/kinematics test`
- Next.js: `pnpm --filter web dev` 후 http://localhost:3000/lessons
- Docusaurus: `pnpm --filter docs exec docusaurus start --port 3001` 후 http://localhost:3001/lessons/

## 수동 조회가 필요한 자료

아직 없습니다.
