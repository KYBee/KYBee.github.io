# Claude Agent Guide

이 문서는 Claude 에이전트가 이 프로젝트에서 작업할 때 참고하는 지침입니다.

## 프로젝트 구조

- `src/content/` — 콘텐츠 소스 (Astro Content Collections)
  - `projects/` — 회사 경력·프로젝트 상세 (zod 스키마: `src/content/config.ts`). 같은 회사·역할·기간 항목이 연속하면
    하나의 그룹으로 묶이며, `# 경력`에는 그룹(회사) 단위 요약만, `# 업무-프로젝트`에는 첫 번째 그룹(현재 재직 중인 회사)의
    개별 항목이 상세 카드로 렌더링된다 — 자세한 렌더링 규칙은 아래 "워크스페이스 채널 구조 & 콘텐츠 컨벤션" 참고
  - `sideProjects/` — 사이드 프로젝트 (`# 사이드-프로젝트` 채널)
  - `about/` — 프로필 패널·채널 인트로에 쓰이는 개인 정보 전체 (이름, 타이틀, 상태 문구, 소속, 하는 일, 관심사, 강점,
    출몰지역, 링크, 소개 문단, 성과 불릿 등). 필드 목록은 `src/content/config.ts`의 `about` 스키마가 최종 소스
  - `education/` — 학력
  - `certifications/` — 자격증
  - `skills/` — 기술 스택 (카테고리별)
  - 각 컬렉션은 `lang: 'ko' | 'en'` 필드로 언어를 구분하며, 같은 컬렉션 안에 ko/en 파일이 함께 존재
- `src/styles/tokens.css` — 색상/간격/폰트 CSS 변수 단일 소스
- `src/components/Workspace.astro` — 전체 워크스페이스 UI(사이드바/채널/메시지/프로필 패널)를 담는 단일 컴포넌트.
  `lang` prop으로 ko/en 콘텐츠를 동일한 마크업에 렌더링한다
- `src/components/Avatar.astro` — 아바타 렌더링 전담 컴포넌트 (이미지/이니셜 폴백, 아래 "아바타" 절 참고)
- `src/pages/index.astro` — 한국어 페이지 (/)
- `src/pages/en/index.astro` — 영어 페이지 (/en/)
- `src/layouts/Layout.astro` — 공용 레이아웃 (사이드바/톱바 포함)

## 중요 규칙

### 콘텐츠 수정은 src/content/ 로만 (필수)

**콘텐츠 추가/수정은 반드시 `src/content/` 아래 해당 컬렉션 파일로만 한다.**

- `src/content/config.ts`의 zod 스키마를 벗어나는 필드/타입은 빌드가 실패한다 (의도된 동작)
- ko 콘텐츠를 추가/수정하면 같은 컬렉션에 대응하는 en 파일도 함께 추가/수정한다 (그 반대도 동일)
- `content.md` / `content.en.md` 같은 별도 마크다운 콘텐츠 소스는 더 이상 사용하지 않는다

### 수정 범위 제한

- `src/components/`, `src/layouts/`, `src/styles/tokens.css`는 **사용자가 명시적으로 요청할 때만** 수정한다
- 색상 변경은 반드시 `tokens.css`의 CSS 변수를 통해서만 한다 (컴포넌트에 색상 하드코딩 금지)

### 커밋 전 필수

- **커밋 전 `npm run build`가 반드시 통과해야 한다**

### 금지 사항

- Slack 로고/상표 사용 (워크스페이스 UI 컨셉만 차용, "Slack"이라는 단어와 로고는 사이트 어디에도 쓰지 않는다)
- 회사 내부 시스템명 노출
- 개인 식별정보 노출
- 이직 관련 내용 노출
- 블로그 기능 추가
- JS 기반 i18n 라이브러리 추가
- 컴포넌트 라이브러리 추가
- 임의 디자인 개선

## 워크스페이스 채널 구조 & 콘텐츠 컨벤션

`Workspace.astro`가 렌더링하는 사이드바 채널과 메시지는 아래 규격을 따른다. 새 콘텐츠를 추가할 때 이 구조를 벗어나지 않는다.

### 채널 목록 (사이드바 순서)

| 채널 | 소스 | 내용 |
|---|---|---|
| `# 경력` | `projects/` (그룹 단위), `about.careerOverview` | 회사별 3줄 헤더와 업무 소개. 현재 재직 중인 회사는 담당 업무를 표시한다 |
| `# 업무-프로젝트` | `projects/` 중 첫 번째 그룹(현재 재직 중인 회사)의 개별 항목 | 프로젝트 상세 카드. 타임스탬프 자리에 `{회사} · {기간}` 표기 |
| `# 커뮤니티-활동` | `about.activities` | 커뮤니티 링크와 활동 설명. 업무 프로젝트 다음, 사이드 프로젝트 앞에 배치한다 |
| `# 사이드-프로젝트` | `sideProjects/` | 사이드 프로젝트 카드 목록 |
| `# 기술` | `skills/` | 카테고리별 기술 태그 |
| `# 학력-자격` | `education/`, `certifications/` | 학력 상세 + 자격증/어학 목록 |

- `# 경력`이 랜딩 뷰(첫 채널)다. 개인 소개 블록(channel-intro)은 **채널 섹션 밖, 메인 콘텐츠 최상단**에 독립적으로
  위치하며 (`<section id="experience">`에 속하지 않음) 그 아래로 `# 경력` 채널 헤더(구분선/제목)가 이어진다
- 프로필 패널은 사이드바 "다이렉트 메시지" 아래 프로필 항목 또는 소개의 이름 버튼 (`[data-open-profile]`)으로 연다.
  프로필은 채널이 아니므로 `channelOrder`에 추가하지 않는다
- `# 업무-프로젝트`는 바로 프로젝트 메시지로 시작하며 별도의 바로가기 목록을 넣지 않는다. 콘텐츠 identifier로 만든
  프로젝트 anchor는 ko/en에서 같게 유지한다. 소개에는 업무 프로젝트·커뮤니티 내부 바로가기를 넣지 않는다
- `about.activities`는 `{ name, url, description, role?, icon?, links? }` 배열이다. 커뮤니티는 공식 아이콘·역할·활동 설명·외부 링크를 담은 카드로 렌더링하며 768px 이하 1열, 그 이상 2열이다. 공식 아이콘은 `public/communities/`에 저장하고 `SOURCES.md`에 출처를 기록한다. 커뮤니티는 별도 채널에 표시하고 사이드 프로젝트와 채널 구분선으로 나눈다.
- 프로필에는 `about.experienceAreas`를 표시한다. 커뮤니티, 잘하는 것, 출몰지역, 분야별 기술 목록은 프로필에 넣지 않는다.
- `about.activities`의 description에는 역할과 활동만 쓴다. `sideProjects/`에 있는 결과물 설명은 반복하지 않는다.
- `about.careerOverview`의 summary/responsibilities를 현재 재직 중인 회사의 소개에 사용한다.
- `education.languages`는 `{ name, level }` 배열이다. 자격증은 이름·발급기관(`issuer`)·취득일 3칸 표(최신순, `order`가 작을수록 최근), 어학은 언어명과 수준 배지로 표시한다. 768px 이하에서는 발급기관을 이름 아래에 둔다
- 인턴/이전 회사(신영증권, 마인즈랩 등 `projects/`의 나머지 그룹)는 `# 경력`에만 한 줄 요약으로 남고 `# 업무-프로젝트`에는
  올라가지 않는다 (현재 재직 중인 회사, 즉 첫 번째 그룹만 상세 채널로 분리)

### 메시지 카드 규격

각 프로젝트/경력 메시지는 아래 요소로 구성된다 (없는 필드는 생략):

```
[아바타] 이름  소속·기간(또는 기간만)
         제목 (message-title)
         성과 수치 — 큰 글씨 + 작은 설명 (metric-highlight, item.metricValue)
         처리 흐름 — 단계 → 단계 한 줄 (flow-strip, item.flow)
         본문 요약 또는 불릿 (message-summary / message-bullets)
         인용구 — 성과 수치 (quote-block, item.metric — metricValue가 없을 때만)
         리액션 이모지 + 기술 태그 (reactions / reaction-pill / tag-pill)
```

- `# 업무-프로젝트` 카드의 성과 수치는 `metricValue`가 있으면 **제목 바로 아래**에 큰 글씨로 표시한다.
  "이전 → 이후" 꼴이면 화살표 뒤쪽을 강조색으로 쓴다. 그 아래 작은 설명은 `metricLabel`이고, 비워 두면
  `metric` 문장에서 `metricValue`를 뺀 나머지를 쓴다 (그래서 `metricValue`는 `metric` 문장 안의 글자 그대로 적는다).
  `metricValue`가 없는 카드는 예전처럼 본문 아래 인용구(`quote-block`)로 `metric`을 표시한다
- `flow`(선택, 2~6단계)는 카드의 처리 순서를 한 줄로 보여 준다. 단계 이름은 카드 본문에 이미 나온 말만 쓰고,
  회사 내부 시스템명은 넣지 않는다. 순서가 있는 작업에만 쓰고 모든 카드에 채우지 않는다
- `links`(선택)는 `{ label, url }` 배열이다. 공식 뉴스나 서비스 소개처럼 외부에 공개된 페이지만 연결하고,
  본문과 리액션 사이에 표시한다. ko/en은 각 언어의 공식 페이지를 쓴다

- `# 업무-프로젝트`에서는 message-time 자리에 `{item.company} · {item.period}` (예: "삼성전자 · 2023.09 – 현재")를
  쓴다 — 채널만 봐도 어느 회사 소속 업무인지 알 수 있게 하기 위함
- 리액션은 고정된 장식이므로 이모지만 쓰고 숫자를 붙이지 않는다 (실제 반응 수로 읽히지 않게)
- 카드 디자인·리액션 이모지·태그 스타일은 변경하지 않고 그대로 재사용한다

**`# 경력`·`# 기술`은 예외**: 회사/항목마다 아바타·이름을 반복해서 게시글로 나누지 않는다. 채널 전체가
아바타 + 이름(`message-meta`) **한 번**만 나오는 메시지 하나로 감싸인다. 그 안에서 각 회사는
아바타/이름/타임스탬프 없이 3줄 헤더 + 본문으로 나열되고, 기술 카테고리는 기존 `skill-group` 구조를 유지한다:

```
[아바타] 이름                         ← message 하나, 한 번만
         회사                          ← job-company
         역할                          ← job-role
         기간 · 근무지                  ← job-meta (.job-header로 묶음)
         한 줄 요약
         회사
         역할
         기간 · 근무지
         한 줄 요약
```

- `# 경력` 채널의 회사 헤더는 `job-company` → `job-role` → `job-meta`의 **3줄 계층**으로 렌더링한다.
  역할 끝의 괄호 정보는 가운데점(`·`)으로 분리하고, `job-meta`에는 기간과 선택적 근무지를 표시한다
- 회사 그룹 사이에는 `<hr>` 등 **어떤 구분선도 렌더링하지 않는다**. 각 그룹의 3줄 헤더와 본문 흐름만으로 구분한다
- 회사명 바로 뒤에 `projects/`의 `icon` 경로(그룹 첫 항목 기준)를 배경·테두리 없는 작은 로고로 표시한다. 학교명 뒤에도 `education.icon`(`public/education/`)을 같은 방식으로 둔다.
  같은 회사의 모든 항목에 같은 `icon` 값을 넣고, 회사 로고는 `public/companies/`에 저장하며 `SOURCES.md`에 출처를 기록한다
- `# 경력`의 회사 요약은 3줄 헤더에 회사·역할·기간·근무지가 이미 들어있으므로 별도 message-time을 쓰지 않는다.
  재직 중인 회사(`gi === 0`)는 `about.careerOverview`의 요약·담당 업무를 표시한다. 값이 없으면 `about.work`를 쓴다. 나머지는 `item.summary`만 표시한다. 경력 채널에는 기술 태그를 표시하지 않는다
- `# 기술`도 동일 패턴(아바타+이름 한 번 + `skill-group` 목록)이며, 새 채널에서 "항목별로 게시글을 분리할지 vs
  하나의 메시지 안에 목록으로 나열할지" 판단이 필요하면 이 두 채널을 기준으로 삼는다 — 같은 화자가 여러 항목을
  나열하는 경우(경력, 기술처럼 "내 이력의 한 부분") 후자를, 각 항목이 독립적인 게시물 성격(업무-프로젝트,
  사이드-프로젝트처럼 "각각이 하나의 작업물")이면 전자를 쓴다

### 기술 태그

- 기술 태그(`# 기술`, `# 업무-프로젝트`, `# 사이드-프로젝트`)는 `src/components/TechTag.astro`가 아이콘 + 이름으로
  렌더링한다. 아이콘은 `public/tech/`에 두고 `SOURCES.md`에 출처를 기록한다
- 새 기술 이름을 콘텐츠에 추가하면 `TechTag.astro`의 `icons`에도 등록한다. 없으면 `npm run test:site`가 실패한다

### 레이아웃

- 메인 콘텐츠(`.channel` 내부 요소)는 사이드바 옆에 **좌측 정렬**한다. `.message`, `.channel-header`,
  `.channel-intro`, `.job-header` 등에 `margin-left/right: auto`로 가운데 정렬을 걸지 않는다
- 본문/헤더와 불릿은 채널의 사용 가능한 폭을 따라 늘어나도록 한다(`--content-max-width`, `--bullet-max-width`: 100%).
  메시지 본문은 `flex: 1`로 남는 폭을 채운다. 고정된 본문 폭 제한이나 가운데 정렬을 추가하지 않는다
- **모바일(`max-width: 768px`) 콘텐츠 컨테이너 좌우 패딩은 최소 16px을 확보하고, `.content` 최상위 컨테이너
  한 곳에서만 적용한다** (`--content-padding-x-mobile`, 현재 20px). `.channel`/`.channel-intro` 등 개별 섹션은
  모바일에서 좌우 패딩을 0으로 두고 상하 패딩만 갖는다 — 새 채널/섹션을 추가해도 별도 CSS 없이 자동으로
  좌우 여백이 확보된다. 모바일 전용 요소(`.topbar` 등)도 이 최소값(16px, `--space-4`) 이상을 유지한다
- **모바일(`max-width: 768px`) 메시지 카드(`.message`)는 32px 아바타와 작성자 정보를 같은 줄에 둔다.**
  제목·본문·성과·태그는 다음 줄부터 전체 폭을 쓴다. 아바타 내부 이미지·이니셜 크기도 같은 CSS 변수로 맞춘다.
  태블릿과 데스크탑은 아바타·본문이 가로로 나란한 기존 레이아웃을 유지한다. 모든 `.message`에 공통 적용한다
- **1024px까지는 상단 바와 접이식 메뉴를 사용하고, 1025px부터 고정 사이드바를 표시한다.**
  태블릿 본문 여백은 `--content-padding-x-tablet`, 모바일은 `--content-padding-x-mobile`로 관리한다.
  프로필 패널은 모바일에서 전체 폭, 태블릿과 데스크탑에서는 우측 패널이다
- 메뉴와 프로필이 열리면 배경을 inert 처리하고 포커스를 패널 안에 유지한다. 닫을 때 보이는 진입점으로 복귀한다.
  아이콘 버튼의 터치 영역은 `--control-size`를 사용한다

### 인쇄 (PDF로 저장)

- `Workspace.astro`의 `@media print` 규칙이 사이드바·상단 바·접이식 메뉴·프로필 패널·인쇄 버튼을 숨기고 본문만
  한 단으로 남긴다. 종이 폭이 좁아 모바일 규칙이 함께 적용되므로, 인쇄 전용 규칙은 스타일 블록 맨 끝에 둔다
- 소개의 Email 링크는 화면에서 라벨만, 인쇄에서는 주소를 글자로 표시한다 (`.email-label` / `.email-address`)
- 인쇄하는 동안에는 밝은 테마로 바꿨다가 끝나면 되돌린다 (`beforeprint` / `afterprint`). 저장된 테마 설정은 바꾸지 않는다
- 새 고정 요소(메뉴, 패널, 떠 있는 버튼 등)를 추가하면 인쇄 규칙의 숨김 목록에도 넣는다

### 프로필 카드 배열 (channel-intro, 프로필 패널)

channel-intro 블록은 채널 섹션 밖, 메인 콘텐츠 최상단(모든 채널보다 위)에 독립적으로 위치한다. 내부 순서는
다음과 같다:

1. 아바타
2. 이름 / 직함 (`about.name` / `about.title`)
3. 상태 — 초록 점 + `about.activityStatus` (예: "실시간 접속 중" / "Online now")
4. 링크 버튼 — GitHub · Blog · LinkedIn · Email, 테두리 있는 pill/button 스타일 (아이콘 + 라벨, 가로 나열).
   맨 끝에 같은 모양의 "PDF로 저장" 버튼(`[data-print]`)을 두며, 누르면 브라우저 인쇄 창이 열린다
5. 소개 문단 (`about.intro`, 불릿 없이 두 문장)
6. 성과 불릿 2개 (`about.bullets`). 자격은 여기 쓰지 않고 `certifications/`에만 둔다

프로필 패널(사이드바 "김영빈 (나)" 클릭 시 열리는 우측 드로어)은 별도 레이아웃(Slack 멤버 프로필 스타일: 아바타 →
이름/상태 → 연락처 정보 → 내 소개 필드 리스트)을 쓰며 channel-intro와 순서가 다르다 — 용도(채널 첫인상 vs 상세
프로필 조회)가 달라 통일하지 않는다.

### 아바타

- `src/components/Avatar.astro`가 아바타 렌더링을 전담한다. `public/profile.png` / `.jpg` / `.jpeg` / `.webp` 중
  하나가 존재하면 그 이미지를 쓰고, 없으면 이니셜(`YB`) 폴백으로 렌더링한다 — **파일만 추가하면 자동으로 이미지로
  전환**된다 (컴포넌트/컨텐츠 수정 불필요)
- 이미지 교체 시 `public/profile.*`에 파일 하나만 두면 되고, ko/en 페이지에 각각 넣을 필요 없다 (컴포넌트가 공유)
- 아바타가 쓰이는 모든 위치(메시지 아바타, channel-intro, 프로필 패널, 사이드바/드로어 DM 항목)가 이 컴포넌트를
  통해 렌더링되므로, 아바타 관련 변경은 `Avatar.astro`만 고치면 전체에 반영된다
- 사이드바/드로어 DM 항목의 아바타는 우측 하단에 초록 상태점이 오버레이된다 (`.dm-avatar` 래퍼)

### 신규 콘텐츠 추가 예시

- **현재 재직 중인 회사에 새 프로젝트 추가** → `src/content/projects/`에 ko/en 파일 쌍 추가, `company`/`role`/
  `period`를 기존 재직 중 그룹과 동일하게 맞추면 자동으로 `# 업무-프로젝트`에 상세 카드로 들어가고, `# 경력`은
  회사 요약 메시지 그대로 유지된다 (요약은 `about.work`를 쓰므로 프로젝트 추가만으로는 `# 경력` 문구를 따로
  손댈 필요 없다)
- **이직/새 회사 추가** → `src/content/projects/`에 새 회사의 `company`/`role`/`period`로 ko/en 파일 쌍 추가.
  `order`를 기존 항목보다 낮게 주면(컨벤션: 최신순으로 오름차순, 가장 최근이 가장 작은 값) 새 회사가
  `projectGroups[0]`이 되어 자동으로 `# 업무-프로젝트`의 대상 회사로 바뀐다. 기존 최신 회사는 `# 경력`의
  일반 그룹(한 줄 요약)으로 내려간다
- **사이드 프로젝트 추가** → `src/content/sideProjects/`에 ko/en 파일 쌍 추가, `order`로 정렬 순서 지정
- **자격증/학력 추가** → `src/content/certifications/` 또는 `src/content/education/`에 ko/en 파일 쌍 추가
- 모든 경우 **ko 파일과 en 파일을 항상 함께** 추가/수정한다 (하나만 추가하면 언어별 페이지가 어긋난다)

### KO/EN 동기화 규칙

- `src/content/` 아래 모든 컬렉션은 ko/en 파일을 쌍으로 유지한다 — 위 "콘텐츠 수정은 src/content/ 로만" 규칙과 동일
- `about.yaml`의 `status`(프로필 패널 상태 문구), `activityStatus`(channel-intro 상태 문구), `affiliation`/`work`/
  `interests`/`strengths`/`whereabouts`(프로필 패널 "내 소개" 필드) 등은 ko/en 각각 자연스러운 한 줄로 번역하되
  캐주얼한 톤을 유지한다
- `public/profile.*` 이미지는 언어에 관계없이 하나만 두면 양쪽 페이지에 공용으로 쓰인다
- `Workspace.astro`의 `copy` 객체(ko/en 텍스트)에 새 채널이나 라벨을 추가할 때는 반드시 `ko`/`en` 양쪽 키를
  함께 추가한다

## Pages CMS 콘텐츠 운영

### 최초 1회 설정

1. `https://app.pagescms.org`에서 저장소 소유자의 GitHub 계정으로 로그인한다.
2. Pages CMS GitHub App은 `KYBee.github.io` 저장소에만 접근하도록 설치한다.
3. 저장소의 Actions 설정에서 **Read and write permissions**와
   **Allow GitHub Actions to create and approve pull requests**를 활성화한다.
4. `main` ruleset은 pull request를 필수로 하고, 상태 검사
   **`Content Check / verify`**를 병합 조건으로 지정한다.

### 콘텐츠 수정·게시 순서

1. 항상 최신 `main`에서 `content/<lowercase-hyphen-name>` 형식의 브랜치를 만든다.
2. 새 항목의 **Filename**에는 같은 identifier를 써서 `<identifier>.ko.yaml`과
   `<identifier>.en.yaml`을 각각 직접 입력한다. 두 파일의 `order`도 같게 유지하며 함께 추가·수정하고,
   삭제할 때도 두 언어 파일을 함께 지운다.
3. Pages CMS에서 **콘텐츠 검사**를 실행한다.
4. 검사가 성공하면 **게시 요청**을 실행한다.
5. 같은 head SHA의 **`Content Check / verify`**가 성공한 뒤에만 pull request를 병합한다.

Pages CMS에서 `main`을 직접 수정하지 않는다. **게시 요청**은 `main`에 있는 신뢰된 workflow를 실행하며,
관찰한 콘텐츠 브랜치의 정확한 커밋을 검사하고 `src/content/` 밖의 변경이 있으면 pull request 생성을 거부한다.

Actions가 만든 pull request에는 별도의 `pull_request` 실행이 승인 대기로 표시될 수 있다. CMS 저장의 필수 근거는
같은 head SHA에 연결된 `content/**` push의 **`Content Check / verify`** 성공 결과다.

## 배포

GitHub Actions를 통해 자동 배포됩니다.
- main 브랜치에 push하면 자동으로 GitHub Pages에 배포
- URL: https://kybee.github.io (한국어), https://kybee.github.io/en/ (영어)

## 롤백

- `v1-linear` 태그가 리디자인 이전(Linear/Vercel 스타일) 배포 상태를 가리킨다. 문제가 생기면 이 태그로 되돌릴 수 있다.
