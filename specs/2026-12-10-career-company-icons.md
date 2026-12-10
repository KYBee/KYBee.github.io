# 경력에 회사 아이콘과 간격 추가

- 작성일: 2026-12-10
- 보드: [보드 #13]
- 상태: 실행 완료 (PR #22 머지 대기)

## 완료 조건

- [x] 경력의 각 회사에 아이콘이 보이고, 3개 항목이 간격을 두고 분리된다 — 커밋 `9a92f42`, `npm run test:site` 통과

## 결과 보고

- 구현은 커밋 `9a92f42`, PR #22.

### 추가 요청 (PR #22 머지 실패)

- 충돌: 없음. `git merge origin/main`(`fec7fb0`) 결과 "Already up to date".
- 막힌 원인: 필수 검사 `verify`가 아직 실행 중이었던 것으로 보임. 지금은 검사 통과, PR 상태 `CLEAN`.
- 확인: `npm test` 51개, `npm run validate:content`, `npm run build`, `npm run test:site` 26개 통과.
- 남은 일: PR #23(기술 아이콘)은 `src/styles/tokens.css`가 #22와 충돌하므로 #22 머지 뒤에 풀어야 함.

### 추가 요청 (PR #22 머지 재시도, 2026-12-11)

- 충돌: 없음. `git merge origin/main`(`fec7fb0`) 결과 "Already up to date". 머지 실패 원인은 머지 순간에 base 브랜치가 바뀐 것(GraphQL 메시지)이고, 지금 PR #22는 `CLEAN`·`verify` 통과.
- 확인: `npm run verify`(테스트, 콘텐츠 검사, 빌드, 사이트 검사 26개) 통과.
- 결정: 이 워크트리는 머지 안 된 PR #23 커밋(`d79b6d4`)에서 시작돼, `git reset --keep d5d0543`(PR #22 최신 커밋)으로 맞춤. #23 내용이 #22에 섞여 배포되는 것을 막기 위해서. 되돌리기: `git merge origin/bridge/kybee-github-io-board-12`.
- 남은 일: PR #23은 `src/styles/tokens.css`가 #22와 충돌하므로 #22 머지 뒤에 풀어야 함.

### 추가 요청 (PR #22 tokens.css 충돌 해결, 2026-12-11)

- 충돌: `src/styles/tokens.css` 한 곳. #22의 `--company-icon-bg`와 PR #23(main에 머지됨)의 `--tech-icon-size`·`--tech-icon-bg`가 같은 위치에 추가됨.
- 해결: 세 변수를 모두 남김. 다른 파일은 자동 병합.
- 확인: `npm run verify`(테스트, 콘텐츠 검사, 빌드, 사이트 검사 28개) 통과. 화면은 직접 열어보지 않음.
- 브랜치: `bridge/kybee-github-io-board-13-4`(`origin/bridge/kybee-github-io-board-13` + `origin/main`). 푸시·머지는 하지 않음.
