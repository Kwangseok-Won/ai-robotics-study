# `@workspace/eslint-config`

Shared eslint configuration for the workspace.

## Drizzle

[Drizzle ESLint 플러그인](https://orm.drizzle.team/docs/eslint-plugin)을 쓸 때는 데이터베이스 코드가 있는 패키지에 다음 `eslint.drizzle.config.mjs`를 둡니다. 현재 수업과 검색 API는 Drizzle을 사용하지 않습니다.

```js
export { config as default } from "@workspace/eslint-config/drizzle"
```

해당 패키지에서 `pnpm exec eslint --config eslint.drizzle.config.mjs src/db`로 실행합니다. 화면용 설정이 오류를 경고로 바꾸므로 별도로 실행합니다. `src/db` 아래의 JS·TS 파일에서 `db`와 `tx`의 `.delete()` 또는 `.update().set()`에 `.where()`가 빠지면 오류를 보고합니다. 이 규칙은 코드의 이름과 호출 모양을 검사합니다. 실제 SQL의 조건이 원하는 행만 가리키는지도 확인합니다.
