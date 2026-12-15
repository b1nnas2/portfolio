# 🧑‍💻 반응형 포트폴리오 웹사이트

외부 라이브러리 없이 **순수 HTML / CSS / JavaScript**만으로 만든 반응형 포트폴리오입니다.
GitHub API로 저장소 목록을 불러오고, 모든 기능을 **"사용자 이벤트 → 상태 변경 → 화면 업데이트"** 흐름으로 구현했습니다.

- 🔗 **배포 URL**: https://b1nnas2.github.io/portfolio/
- 📦 **저장소 URL**: https://github.com/b1nnas2/portfolio

---

## 📸 스크린샷

| 데스크톱 | 모바일 | 다크 모드 |
| --- | --- | --- |
| ![데스크톱 화면](images/screenshots/desktop.png) | ![모바일 화면](images/screenshots/mobile.png) | ![다크 모드 화면](images/screenshots/dark.png) |


---

## 🛠 사용 기술

| 구분 | 내용 |
| --- | --- |
| 마크업 | HTML5 시맨틱 태그 (`header`, `nav`, `main`, `section`, `article`, `figure`, `footer`) |
| 스타일 | CSS3 (CSS 변수, Flexbox, Grid, 미디어 쿼리, 트랜지션/애니메이션) |
| 스크립트 | JavaScript ES6+ (화살표 함수, 구조분해 할당, 템플릿 리터럴, `async/await`, `fetch`) |
| API | GitHub REST API — `GET https://api.github.com/users/{username}/repos` |
| 폰트 | Pretendard (웹 폰트, CDN) |
| 개발 환경 | VS Code + Live Server |
| 배포 | GitHub Pages |

---

## 📁 폴더 구조

```
.
├── index.html          # 메인 페이지 (시맨틱 마크업)
├── css/
│   └── style.css       # 전체 스타일 (모바일 퍼스트)
├── js/
│   └── main.js         # 상태 관리 + DOM 렌더링 + API 연동
├── images/
│   ├── profile.png     # 프로필 이미지
│   ├── favicon.svg
│   └── screenshots/    # README용 스크린샷
├── .vscode/            # Live Server 추천 확장 & 설정
├── .nojekyll           # GitHub Pages에서 Jekyll 처리 비활성화
└── README.md
```

---

## ⚙️ 설정값 (기준값)

`js/main.js` 상단의 `CONFIG` 객체에서 변경할 수 있습니다.

| 항목 | 값 | 설명 |
| --- | --- | --- |
| `GITHUB_USERNAME` | `b1nnas2` | 저장소를 불러올 GitHub 아이디 |
| `SCROLL_TOP_THRESHOLD` | **300px** | 이 값 이상 스크롤하면 "맨 위로" 버튼 표시 |
| `NAV_SCROLL_THRESHOLD` | **60px** | 이 값 이상 스크롤하면 네비게이션 배경색 변경 |
| `OBSERVER_THRESHOLD` | **0.2** | Intersection Observer 임계값 (요소가 20% 보이면 애니메이션) |
| `MAX_REPOS` | 12 | 표시할 최대 저장소 수 (포크·보관 저장소 제외, 스타 순 정렬) |
| `FORMSPREE_ENDPOINT` | `''` | Formspree 주소를 넣으면 실제 이메일 전송, 비우면 전송 시뮬레이션 |

반응형 브레이크포인트: **768px**(태블릿), **1024px**(데스크톱) — 모바일 퍼스트(`min-width`)로 작성.
**성능 측면의 이유**: 모바일 기기는 기본 스타일만 적용하고 `min-width` 미디어 쿼리 블록은 건너뛰므로, 성능이 가장 낮은 기기가 가장 적은 CSS를 계산합니다(초기 렌더 비용 감소). 넓은 화면에서는 필요한 규칙만 덧붙이므로 덮어쓰기·되돌리기용 CSS가 없어 스타일 재계산도 줄어듭니다.

| 화면 | 폭 | 레이아웃 변화 |
| --- | --- | --- |
| 모바일 (기본) | ~767px | 햄버거 버튼 + 드롭다운 메뉴, About은 사진 위·글 아래 1단, 프로젝트 카드 1열(폭이 허락하면 `auto-fit`이 자동으로 2열), 푸터 세로 정렬 |
| 태블릿 | 768px~ | 햄버거 숨김 → 가로 메뉴 노출, About 2단(사진 280px + 글), 카드 2열, 푸터 좌우 정렬 |
| 데스크톱 | 1024px~ | Hero 글자 크기 확대, 섹션 여백 확대, About 사진 340px, 카드 3열 |

### 왜 모바일 퍼스트인가
1. **실제 사용 환경**: 포트폴리오 링크는 메신저·SNS로 공유되어 휴대폰에서 먼저 열리는 경우가 많습니다. 가장 많이 쓰일 환경을 기본값으로 두었습니다.
2. **초기 렌더 비용 감소**: 모바일은 기본 스타일만 적용하고 `@media (min-width)` 규칙은 건너뜁니다. 성능이 낮은 기기가 덮어쓰기용 CSS를 계산할 필요가 없습니다.
3. **점진적 확장(Progressive Enhancement)**: 1단 레이아웃은 별도 설정 없이도 자연스럽게 흐르므로, 화면이 넓어질 때 필요한 규칙(가로 메뉴, 2단 그리드)만 **추가**하면 됩니다. 반대로 데스크톱부터 만들면 모바일에서 기존 규칙을 하나하나 **되돌리는** 코드(`display: none`, `flex-direction: column` 재지정 등)가 늘어납니다.
4. **핵심 콘텐츠 우선**: 좁은 화면에서 무엇을 먼저 보여줄지 먼저 결정하게 되어, 콘텐츠 우선순위가 명확해집니다.

---

## 🧭 기능별 동작 규칙

- **다크 모드 우선순위**: ① `localStorage`에 저장된 사용자 선택 → ② 없으면 시스템 설정(`prefers-color-scheme`) → ③ 둘 다 없으면 라이트. 사용자가 한 번이라도 버튼을 누르면 이후 시스템 테마 변경은 무시합니다.
- **스크롤 애니메이션**: `.reveal` 요소가 화면에 **20% 이상** 보이는 순간 `.visible` 클래스를 붙여 아래→위로 나타나고, 바로 `unobserve()` 하여 한 번만 실행됩니다. `prefers-reduced-motion` 사용자는 애니메이션 없이 바로 표시됩니다.
- **폼 검증 시점**: 필드를 벗어날 때(`focusout`) 처음 검사해 에러를 보여주고, 그 뒤로는 입력할 때마다(`input`) 실시간으로 다시 검사합니다. 제출(`submit`) 시에는 전체를 검사하고 첫 번째 오류 필드로 포커스를 옮깁니다. (처음 타이핑하는 중에는 에러를 띄우지 않아 사용자를 재촉하지 않음)
- **API 데이터 가공 순서**: 응답 → `filter`(포크·보관 저장소 제외) → `sort`(스타 많은 순, 같으면 최근 푸시 순) → `slice`(최대 12개) → `map`(필요한 필드만 구조분해) → 상태 저장 → `map`으로 카드 HTML 생성
- **API 에러 종류별 UI** (모두 "프로젝트를 불러올 수 없습니다" + 다시 시도 버튼, 아래 문구만 다름)

| 상황 | 판별 기준 | 안내 문구 |
| --- | --- | --- |
| 요청 한도 초과 | 403/429 + `x-ratelimit-remaining: 0` | 한도 초과 + 재시도 가능 시각(`x-ratelimit-reset`) |
| 접근 거부 | 그 외 403 | 잠시 후 다시 시도 |
| 사용자 없음 | 404 | 사용자를 찾을 수 없음 |
| 기타 서버 오류 | 그 외 `!response.ok` | HTTP 상태 코드 표시 |
| 네트워크 오류 | `fetch`가 `TypeError`로 실패 | 네트워크 연결 확인 |
| 저장소 0개 | 200 + 빈 배열 | (에러 아님) "표시할 프로젝트가 없습니다" |

- **이벤트 리스너 분리의 장점**: HTML에 `onclick`을 쓰지 않아 구조(HTML)와 동작(JS)이 분리되고, 한 요소에 여러 리스너를 붙이거나 제거하기 쉬우며, 이벤트 위임으로 동적으로 다시 그려지는 버튼에도 리스너를 재등록할 필요가 없습니다.

---

## ✅ 구현 기능

### 필수
- [x] Hero / About / Skills / Projects / Contact / Footer 섹션
- [x] 시맨틱 태그, 모든 이미지 `alt`, `label for` ↔ `input id` 연결
- [x] CSS 변수(`:root`) + 다크 모드 변수(`[data-theme="dark"]`)
- [x] 네비게이션 Flexbox, Projects 카드 Grid(`repeat(auto-fit, minmax(280px, 1fr))`)
- [x] 모바일에서 햄버거 메뉴 (`classList.toggle('active')`)
- [x] 부드러운 스크롤, 스크롤 탑 버튼(300px), 네비게이션 배경 변경(60px)
- [x] 다크 모드 토글 + `localStorage` 저장 (새로고침 후 유지)
- [x] Intersection Observer 스크롤 애니메이션 (threshold 0.2)
- [x] 폼 유효성 검사 (필수값, 이메일 형식, 필드 아래 에러 메시지, 성공 메시지)
- [x] GitHub API 연동 — 로딩(스피너+스켈레톤) / 성공 / 에러(+다시 시도) / 빈 상태
- [x] 403 레이트 리밋 감지 → 에러 UI에 재시도 가능 시각 표시
- [x] `defer`, `const/let`만 사용, `onclick`·인라인 스타일 없음

### 보너스
- [x] **언어별 프로젝트 필터링** (`array.filter()`)
- [x] **Hero 타이핑 효과**
- [x] **Formspree 연동 준비** (`CONFIG.FORMSPREE_ENDPOINT`에 주소 입력 시 실제 전송)
- [x] **시스템 다크 모드 감지** (`prefers-color-scheme`, 저장된 설정이 없을 때 적용)
- [x] 추가: 현재 섹션 메뉴 하이라이트, ESC/바깥 클릭으로 메뉴 닫기, 메시지 글자 수 카운터, `prefers-reduced-motion` 대응

---

## 🔄 상태 → 렌더링 흐름

모든 기능은 같은 패턴을 따릅니다. 상태 객체를 바꾸는 `setXxx()`와, 상태를 읽어 화면을 그리는 `renderXxx()`를 분리했습니다.

```
[사용자 이벤트] ──▶ setState(새 값) ──▶ render() ──▶ [DOM 업데이트]
```

| # | 이벤트 | 상태 | 화면 변화 |
| --- | --- | --- | --- |
| 1 | 테마 버튼 `click` | `themeState.theme` (`light`/`dark`) | `<html data-theme>` 변경 → CSS 변수 전체 교체, `localStorage` 저장 |
| 2 | 페이지 로드 / 재시도 `click` | `projectsState.status` (`loading`/`success`/`empty`/`error`) | Projects 영역에 스피너·카드·빈 메시지·에러+재시도 버튼 렌더링 |
| 3 | 필드 `input` / 폼 `submit` | `formState.values / errors / touched / status` | 에러 메시지 표시·숨김, 테두리 색, 버튼 "전송 중...", 성공 메시지 |
| 4 | 필터 버튼 `click` | `projectsState.filter` | 선택 언어의 카드만 다시 렌더링 |
| 5 | 햄버거 `click` | `menuState.isOpen` | 메뉴/버튼에 `.active` 토글, `aria-expanded` 갱신 |
| 6 | 윈도우 `scroll` | `scrollState.y / currentSection` | 헤더 `.scrolled`, 스크롤 탑 `.visible`, 현재 메뉴 `.current` |

---

## 📚 학습 정리

### 1. 시맨틱 태그를 쓴 이유와 구조 설계 기준
- `div`만 쓰면 브라우저·스크린리더·검색엔진이 **각 영역의 역할**을 알 수 없습니다. 시맨틱 태그는 의미를 코드에 담아 접근성과 SEO, 가독성을 높입니다.
- 설계 기준: 페이지 전체에서 반복되는 영역은 `header`/`footer`, 이동 수단은 `nav`, 페이지 고유 내용은 `main`, 제목을 가진 주제 단위는 `section`(+`aria-labelledby`), **단독으로 떼어내도 의미가 있는 콘텐츠**(스킬 카드, 프로젝트 카드)는 `article`, 이미지는 `figure`로 묶었습니다.

### 2. Flexbox vs Grid
- **Flexbox = 1차원**(한 줄 방향) 배치. 네비게이션처럼 "로고는 왼쪽, 메뉴는 오른쪽"처럼 한 축에서 정렬·간격을 맞출 때 사용했습니다.
- **Grid = 2차원**(행과 열) 배치. 프로젝트 카드처럼 행과 열을 동시에 맞춰야 할 때 사용했습니다. `repeat(auto-fit, minmax(280px, 1fr))` 덕분에 미디어 쿼리 없이도 화면 폭에 맞춰 열 개수가 자동으로 바뀝니다.

### 3. `querySelector` + `addEventListener` 흐름
1. `document.querySelector('#theme-toggle')`로 요소를 선택하고
2. `addEventListener('click', handler)`로 이벤트를 연결하면
3. 이벤트 발생 시 handler가 상태를 바꾸고 → render 함수가 `classList`, `textContent`, `innerHTML`로 DOM을 갱신합니다.
- 동적으로 생성되는 버튼(필터, 재시도)은 **이벤트 위임**: 부모에 한 번만 리스너를 달고 `event.target.closest()`로 판별합니다.

### 4. 화살표 함수 · 구조분해 할당 · 배열 메서드
- **화살표 함수**: 짧은 콜백(`repos.map((r) => ...)`)을 간결하게 작성합니다.
- **구조분해 할당**: API 응답에서 필요한 값만 꺼냅니다 — `({ name, html_url, stargazers_count }) => ...`
- **`filter`**: 포크 저장소 제외, 언어별 필터링 / **`map`**: 저장소 데이터 → 카드 HTML 문자열 / **`forEach`**: 네비 링크·폼 필드 순회 / **`reduce`**: 언어별 개수 집계

### 5. `fetch` + `async/await` + 상태 UI
```js
setProjectsState({ status: 'loading' });            // ① 스피너 표시
try {
  const res = await fetch(url);
  if (!res.ok) throw new Error(getErrorMessage(res)); // 403/404 등은 fetch가 reject하지 않으므로 직접 throw
  const data = await res.json();
  setProjectsState({ status: data.length ? 'success' : 'empty', repos }); // ② 카드 or 빈 상태
} catch (e) {
  setProjectsState({ status: 'error', errorMessage: e.message });          // ③ 에러 + 다시 시도 버튼
}
```

### 6. 이벤트 → 상태 → DOM (React와의 연결)
React의 `const [theme, setTheme] = useState('light')`는 이 프로젝트의 `themeState` + `setTheme()` + `renderTheme()`을 추상화한 것입니다.
React는 `setState`가 호출되면 **자동으로** 다시 렌더링하지만, 여기서는 `setXxx()` 안에서 `renderXxx()`를 **직접** 호출합니다.

---

## 🚀 실행 & 배포

### 로컬 실행
1. VS Code에서 폴더 열기 → 추천 확장 **Live Server** 설치
2. `index.html` 우클릭 → **Open with Live Server** (http://127.0.0.1:5500)

### GitHub Pages 배포
**방법 A — 웹에서 업로드**: 저장소 생성 → `uploading an existing file` → 폴더 안의 파일·폴더를 모두 드래그 → Commit changes

**방법 B — git 명령어**
```bash
git init
git add .
git commit -m "feat: 반응형 포트폴리오"
git branch -M main
git remote add origin https://github.com/{GitHub아이디}/{저장소이름}.git
git push -u origin main
```
GitHub 저장소 → **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save**
1~2분 후 `https://{GitHub아이디}.github.io/{저장소이름}/` 에서 접속할 수 있습니다.

> ⚠️ 인증 없는 GitHub API는 **시간당 60회** 제한이 있습니다. 짧은 시간에 반복 새로고침을 피하세요. 한도를 넘으면 에러 UI와 재시도 가능 시각이 표시됩니다.
