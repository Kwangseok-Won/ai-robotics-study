---
name: fastapi
description: Build, change, review or upgrade a FastAPI service of this repository, such as the lesson search API in tools/search, with the guides bundled with the installed FastAPI version.
---

Read the skill that ships inside the locked FastAPI package before changing a service. If dependencies are missing, follow the workspace setup in `AGENTS.md`. Run the command from the repository root. It prints the file for the version in `tools/search/uv.lock` on every operating system.

```sh
uv run --locked --directory tools/search python -c "import fastapi, pathlib; print(pathlib.Path(fastapi.__file__).parent / '.agents/skills/fastapi/SKILL.md')"
```

Resolve its references relative to that file. To review existing code, follow `references/upgrading.md` and finish with its checklist.

These decisions of this repository come before the bundled guide.

- Install FastAPI with `uv add "fastapi[standard-no-fastapi-cloud-cli]"`. Skip `references/fastapi-cloud.md`: nothing here deploys to FastAPI Cloud.
- Do not commit the links that `uvx library-skills` creates. They point into one `.venv` whose path contains the Python version and differs on Windows. This file finds the same guide everywhere.
- Keep the wire format of `tools/search`. Errors are RFC 9457 problems that repeat neither the query nor server details. `SearchRoute` checks the size and the media type itself, because `max_body_size` answers an announced oversize body in `text/plain`.
- Keep `tools/search/opensearch.py index` usable with the Python standard library alone.
- After a change to the API, run `pnpm generate:api`, `pnpm lint:api` and `pnpm test:api`. Commit the generated contract and client with the change.
