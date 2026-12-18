# AGENTS.md — Codex · Antigravity 등 다른 AI 도구용 안내

이 저장소의 작업 규칙은 **`CLAUDE.md` 한 곳**에 있다. 작업 전에 `CLAUDE.md`를 먼저 읽고 그대로 따른다.
이 파일은 그 규칙을 다른 도구도 따르게 하려는 길잡이일 뿐이며, 둘이 다르면 `CLAUDE.md`가 우선한다.
(2026-12-18 사용자 요청 — Claude · Codex · Antigravity를 함께 쓰기 위해 만듦, WBS 25.80)

## 꼭 지킬 것 (요약 — 자세한 내용은 CLAUDE.md)
- 비밀값(접근코드 · 서명 키 · GitHub 토큰 · 시트 ID · 드라이브 폴더 ID · 관문 배포 주소)은 어떤 파일에도 쓰지 않는다. `docs/private/`(gitignore)에만 둔다.
- `data/posts.json`은 손으로 고치지 않는다 — 관문이 발행한다.
- main에 강제 push(`--force`)하지 않는다. push 전에 `git fetch origin` → `git merge origin/main`.
- 작업 브랜치는 `home/kbrain`. 커밋 · push는 사용자가 요청할 때만 한다.
- `apps-script/`는 main push 때 GitHub Actions가 관문에 배포한다. PC에서 따로 `clasp push`하지 않는다.
- 운영진이 입력한 값은 `textContent`로 출력한다(`innerHTML` 금지). 외부 라이브러리는 먼저 묻는다.
- HTML 편집 열쇠(`data-e` · `data-list` · `data-ei`)는 손으로 바꾸지 않는다. `_legacy/`와 다른 저장소(`../archive`)는 고치지 않는다.
- class · id에 광고처럼 보이는 이름(`ad-` · `ads` · `banner` · `sponsor` 등)을 쓰지 않는다. 루트에 `.nojekyll`을 만들지 않는다.
- 학생 개인정보(이름 · 얼굴 · 이름표)를 산출물에 넣지 않는다.
- 작업 전후로 `docs/wbs.md`의 해당 ID를 확인 · 갱신한다. 문서에 없는 사실은 지어내지 말고 「확인 필요」로 적는다.
- 사용자에게는 한국어로 답한다.

## 여러 도구가 함께 쓸 때
- 같은 파일을 두 도구가 동시에 고치지 않는다. 한 도구가 고치는 동안 다른 도구는 읽기 · 검토만 한다.
- 시작 전에 `git status`로 다른 도구가 남긴 고치는 중인 변경이 있는지 본다. 있으면 덮어쓰지 말고 사용자에게 묻는다.
- 새로 만든 파일이 공개 사이트에 나가면 안 되면 `_config.yml`의 `exclude`에 더한다.
