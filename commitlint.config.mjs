export default {
  extends: ["@commitlint/config-conventional"],
  // Keep names such as FastAPI and Kalman gain intact in Korean subjects.
  rules: { "subject-case": [0] },
}
