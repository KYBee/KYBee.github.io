# 기술 스택을 아이콘 + 이름으로 표시

- 작성일: 2026-12-10
- 보드: [보드 #12]
- 상태: 구현 완료, PR #23 머지 대기

## 완료 조건

- [x] 기술 스택 항목이 모두 아이콘 + 기술 이름으로 보인다 — `npm run verify`의 사이트 테스트(ko/en의 모든 기술 태그에 아이콘 파일 존재)

## 결과 보고

- 결과: `TechTag.astro`와 `public/tech/` 아이콘으로 구현 (`e83c82a`).

### 추가 요청

PR #23 머지 실패 확인.

- 충돌: 없음. `origin/main`(`fec7fb0`)은 이미 이 브랜치에 들어 있어 합칠 커밋이 없었다.
- PR 상태: `MERGEABLE` / `CLEAN`, 필수 검사 `verify` 통과.
- 원인(추정): PR 생성(14:56:54 UTC) 후 `verify`가 14:57:24에 끝났다. 그 전에 머지를 시도해 필수 검사에 막힌 것으로 보인다.
- 검증: `npm run verify` 통과.
- 남은 일: 보드가 다시 머지. 새 커밋을 올리면 `verify`가 다시 도니 통과한 뒤 머지해야 한다.

2026-12-11 같은 요청 재확인 (브랜치 `bridge/kybee-github-io-board-12-3`, PR 브랜치 `b92dbe8` 기준).

- 충돌: 없음. `git merge origin/main`(`fec7fb0`) 결과 `Already up to date`.
- PR #23: `OPEN` / `MERGEABLE` / `CLEAN`, `verify` 통과 (이 기록을 올리기 전 head `b92dbe8` 기준).
- 검증: `npm run verify` 통과 (테스트 28/28).

2026-12-11 세 번째 확인 (브랜치 `bridge/kybee-github-io-board-12-4`, PR head `d79b6d4` 기준).

- 충돌: 없음. 푼 파일도 없다. `origin/main`(`fec7fb0`)은 이미 이 브랜치에 들어 있다.
- PR #23: `OPEN` / `MERGEABLE` / `CLEAN`, `verify` 통과.
- 원인(추정): 필수 검사 `verify`가 끝나기 전에 머지를 시도한 것. 푸시할 때마다 검사가 약 30초 다시 돈다. 지금 보드 코드(`board/boardlib/ship.py`)에는 검사를 기다렸다 머지하는 처리가 있다.
- 검증: `npm run verify` 통과 (테스트 28/28).
