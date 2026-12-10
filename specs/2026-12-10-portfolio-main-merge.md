# 포트폴리오 다듬기 결과를 main에 합치기

- 작성일: 2026-12-10
- 보드: [보드 #7]
- 상태: 실행 완료

## 완료 조건

- [x] 최신 GitHub main(`e1f12b6`) 위에 다듬기 원칙을 다시 적용한다 — `git diff origin/main`
- [x] 한국어·영어 콘텐츠가 함께 바뀌고 검증이 통과한다 — `npm run verify` (51 + 26 통과)
- [x] 데스크탑·모바일 화면을 확인한다 — 로컬 preview 캡처
- [x] main에 머지되어 있다 — PR #19, `1dc5bdb`, 배포 성공 후 공개 사이트 확인

## 결정 기록

| 애매했던 점 | 선택 | 이유 | 되돌리는 방법 |
|---|---|---|---|
| 첫 다듬기(`bridge/kybee-github-io-board-5`)가 80커밋 뒤처진 main 기반 | 그 브랜치는 머지하지 않고 최신 main에 다시 적용 | 사용자 답 1-가 | 해당 브랜치는 그대로 남아 있음 |
| GitHub에만 있는 VOC·로그 조회·E2E 카드 | 남기고 같은 문체로 다듬음 | 사용자 답 2-가 | `git revert` |
| 중복 저장 방지 카드 | 되살리지 않음 | `afc2b00`에서 일부러 삭제했고 테스트가 막음 | `bridge/kybee-github-io-board-5`의 `samsung-dedup.*` 복사 |
| Best Reviewer 카드, DOWITH 사이드 프로젝트 | 첫 다듬기대로 카드는 자격증으로, DOWITH는 삭제 (커뮤니티 카드의 DOWITH 언급은 유지) | 첫 다듬기에서 정한 내용 | `git revert` 또는 `origin/main`에서 파일 복원 |
| 사이트 테스트의 개수 | 프로젝트 8→7, 리액션 24→20 | 카드 삭제를 반영 | 같은 파일 수정 |
| 근거 없는 기술 | Kubernetes, Docker, OpenTelemetry, Prometheus 제거, AI(LLM, RAG) 추가 | 첫 다듬기의 기준 | `skills/*.yaml` 수정 |

## 결과 보고

- 결과: PR #19로 main에 머지, 공개 사이트 배포 확인.
- Best Reviewer 취득일은 2025.08 (사용자 답).
- 남은 일: 배포 workflow의 `build-cmd` 입력이 무시된다는 경고(기존 설정). 로컬 main은 갱신하지 않았음.
