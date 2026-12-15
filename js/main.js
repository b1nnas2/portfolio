/* =========================================================
   Portfolio — main.js
   핵심 패턴: 사용자 이벤트 → 상태 변경 → 화면(DOM) 업데이트
   - 상태는 객체로 보관하고, 직접 DOM을 건드리지 않는다.
   - setXxx() 로 상태를 바꾸면 renderXxx() 가 화면을 다시 그린다.
   (React의 useState + 렌더링 흐름과 같은 구조)
   ========================================================= */

'use strict';

/* ---------- 0. 설정값 (README에 명시된 기준값) ---------- */
const CONFIG = {
  GITHUB_USERNAME: 'b1nnas2', // ⚠️ 본인 GitHub 아이디로 변경하세요
  MAX_REPOS: 12, // 화면에 보여줄 최대 저장소 수
  SCROLL_TOP_THRESHOLD: 300, // 스크롤 탑 버튼이 나타나는 기준(px)
  NAV_SCROLL_THRESHOLD: 60, // 네비게이션 배경이 바뀌는 기준(px)
  OBSERVER_THRESHOLD: 0.2, // Intersection Observer 임계값
  THEME_STORAGE_KEY: 'portfolio-theme',
  FORMSPREE_ENDPOINT: '', // 예: 'https://formspree.io/f/xxxxxxx' (비워두면 전송을 시뮬레이션)
  MESSAGE_MAX_LENGTH: 500,
  TYPING_TEXTS: ['Frontend Developer', 'HTML · CSS · JavaScript', 'Always learning'],
};

/* ---------- 1. DOM 요소 선택 (querySelector / querySelectorAll) ---------- */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => scope.querySelectorAll(selector);

const root = document.documentElement;
const header = $('#header');
const navMenu = $('#nav-menu');
const navToggle = $('#nav-toggle');
const navLinks = $$('.nav__link');
const themeToggle = $('#theme-toggle');
const scrollTopBtn = $('#scroll-top');
const projectsContainer = $('#projects-container');
const filtersContainer = $('#project-filters');
const contactForm = $('#contact-form');
const formStatus = $('#form-status');
const submitBtn = $('#form-submit');
const messageCount = $('#message-count');
const typingEl = $('#typing-text');

/* ---------- 유틸 ---------- */
// API 데이터를 innerHTML에 넣기 전 이스케이프 (XSS 방지)
const escapeHTML = (value = '') =>
  String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

const formatDate = (iso) =>
  new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(iso));

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   흐름 ①  다크 모드
   클릭 → themeState 변경 → data-theme 속성 & localStorage 반영
   ========================================================= */
const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

const getInitialTheme = () => {
  const saved = localStorage.getItem(CONFIG.THEME_STORAGE_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  // 보너스: 저장된 값이 없으면 시스템 설정(prefers-color-scheme)을 따른다
  return systemDarkQuery.matches ? 'dark' : 'light';
};

const themeState = { theme: getInitialTheme() };

const renderTheme = () => {
  const { theme } = themeState; // 구조분해 할당
  const isDark = theme === 'dark';
  root.setAttribute('data-theme', theme);
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
};

const setTheme = (theme, { persist = true } = {}) => {
  themeState.theme = theme;
  if (persist) localStorage.setItem(CONFIG.THEME_STORAGE_KEY, theme);
  renderTheme();
};

themeToggle.addEventListener('click', () => {
  setTheme(themeState.theme === 'dark' ? 'light' : 'dark');
});

// 사용자가 직접 고른 적이 없을 때만 시스템 테마 변경을 따라간다
systemDarkQuery.addEventListener('change', (event) => {
  if (!localStorage.getItem(CONFIG.THEME_STORAGE_KEY)) {
    setTheme(event.matches ? 'dark' : 'light', { persist: false });
  }
});

/* =========================================================
   흐름 ②  햄버거 메뉴
   클릭 → menuState.isOpen 변경 → .active 클래스 토글
   ========================================================= */
const menuState = { isOpen: false };

const renderMenu = () => {
  const { isOpen } = menuState;
  navMenu.classList.toggle('active', isOpen);
  navToggle.classList.toggle('active', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
};

const setMenuOpen = (isOpen) => {
  menuState.isOpen = isOpen;
  renderMenu();
};

navToggle.addEventListener('click', () => {
  // 과제 요구: classList.toggle('active') 활용 — 토글 결과(true/false)를 상태로 저장
  const isOpen = navMenu.classList.toggle('active');
  setMenuOpen(isOpen);
});

// 메뉴 바깥 클릭 / ESC 키로 닫기
document.addEventListener('click', (event) => {
  if (menuState.isOpen && !event.target.closest('.nav')) setMenuOpen(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuState.isOpen) {
    setMenuOpen(false);
    navToggle.focus();
  }
});

/* =========================================================
   부드러운 스크롤
   앵커 클릭 → 기본 이동 막기(preventDefault) → scrollIntoView({ behavior: 'smooth' })
   ========================================================= */
$$('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const targetId = link.getAttribute('href');
    if (targetId === '#') return;
    const target = $(targetId);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    history.pushState(null, '', targetId); // 주소창 해시 갱신
    setMenuOpen(false); // 모바일에서 메뉴 클릭 시 메뉴 닫기
  });
});

/* =========================================================
   흐름 ③  스크롤 상태
   scroll 이벤트 → scrollState 변경 → 헤더 배경 / 스크롤 탑 버튼 / 현재 메뉴 표시
   ========================================================= */
const sections = $$('main section[id]');
const scrollState = { y: 0, currentSection: '' };

const renderScroll = () => {
  const { y, currentSection } = scrollState;

  if (y >= CONFIG.NAV_SCROLL_THRESHOLD) header.classList.add('scrolled');
  else header.classList.remove('scrolled');

  scrollTopBtn.classList.toggle('visible', y >= CONFIG.SCROLL_TOP_THRESHOLD);

  navLinks.forEach((link) => {
    const isCurrent = link.getAttribute('href') === `#${currentSection}`;
    link.classList.toggle('current', isCurrent);
    if (isCurrent) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
};

const getCurrentSection = () => {
  const offset = window.scrollY + header.offsetHeight + window.innerHeight * 0.25;
  let current = '';
  sections.forEach(({ id, offsetTop }) => {
    if (offset >= offsetTop) current = id;
  });
  return current;
};

let scrollTicking = false;
const handleScroll = () => {
  // requestAnimationFrame으로 스크롤 이벤트를 프레임당 1회로 제한(성능)
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(() => {
    scrollState.y = window.scrollY;
    scrollState.currentSection = getCurrentSection();
    renderScroll();
    scrollTicking = false;
  });
};

window.addEventListener('scroll', handleScroll, { passive: true });

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
});

/* =========================================================
   스크롤 애니메이션 (Intersection Observer, threshold 0.2)
   ========================================================= */
const revealObserver =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries, observer) => {
          entries.forEach(({ isIntersecting, target }) => {
            if (!isIntersecting) return;
            target.classList.add('visible');
            observer.unobserve(target); // 한 번만 애니메이션
          });
        },
        { threshold: CONFIG.OBSERVER_THRESHOLD }
      )
    : null;

const observeReveal = (elements) => {
  elements.forEach((el) => {
    if (revealObserver) revealObserver.observe(el);
    else el.classList.add('visible'); // 미지원 브라우저는 바로 표시
  });
};

/* =========================================================
   흐름 ④  GitHub API 연동
   fetch → projectsState.status 변경(loading/success/empty/error) → renderProjects()
   필터 클릭 → projectsState.filter 변경 → renderProjects()
   ========================================================= */
const projectsState = {
  status: 'idle', // 'idle' | 'loading' | 'success' | 'empty' | 'error'
  repos: [],
  filter: 'all',
  errorMessage: '',
};

const setProjectsState = (patch) => {
  Object.assign(projectsState, patch);
  renderProjects();
};

const ICONS = {
  repo: '<svg class="project-card__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.71 1.71.75.75 0 0 1-1.06 1.06A2.49 2.49 0 0 1 2 11.5zm10.5-1h-8a1 1 0 0 0-1 1v6.71A2.49 2.49 0 0 1 4.5 9h8zM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.09a.25.25 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2z"/></svg>',
};

// 템플릿 리터럴로 카드 HTML 생성
const createProjectCard = ({ name, description, url, homepage, language, stars, forks, updatedAt, topics }) => `
  <article class="project-card reveal">
    <header class="project-card__header">
      ${ICONS.repo}
      <h3 class="project-card__title">
        <a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)}</a>
      </h3>
    </header>
    <p class="project-card__desc ${description ? '' : 'project-card__desc--empty'}">
      ${description ? escapeHTML(description) : '설명이 아직 없습니다.'}
    </p>
    ${
      topics.length
        ? `<ul class="project-card__topics">${topics
            .slice(0, 4)
            .map((topic) => `<li class="tag">#${escapeHTML(topic)}</li>`)
            .join('')}</ul>`
        : ''
    }
    <div class="project-card__meta">
      ${
        language
          ? `<span class="project-card__meta-item"><span class="lang-dot" data-lang="${escapeHTML(language)}"></span>${escapeHTML(language)}</span>`
          : ''
      }
      <span class="project-card__meta-item" title="Stars">⭐ ${stars}</span>
      <span class="project-card__meta-item" title="Forks">🍴 ${forks}</span>
      <time class="project-card__updated" datetime="${escapeHTML(updatedAt)}">${formatDate(updatedAt)}</time>
    </div>
    <footer class="project-card__links">
      <a class="project-card__link" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">Code →</a>
      ${
        homepage
          ? `<a class="project-card__link" href="${escapeHTML(homepage)}" target="_blank" rel="noopener noreferrer">Live Demo →</a>`
          : ''
      }
    </footer>
  </article>
`;

const renderLoading = () => `
  <div class="state state--loading">
    <div class="spinner" role="presentation"></div>
    <p class="state__title">로딩 중...</p>
    <p class="state__detail">GitHub에서 저장소를 불러오고 있습니다.</p>
  </div>
  <div class="skeleton" aria-hidden="true"></div>
  <div class="skeleton" aria-hidden="true"></div>
  <div class="skeleton" aria-hidden="true"></div>
`;

const renderError = (message) => `
  <div class="state state--error" role="alert">
    <span class="state__emoji" aria-hidden="true">⚠️</span>
    <p class="state__title">프로젝트를 불러올 수 없습니다.</p>
    <p class="state__detail">${escapeHTML(message)}</p>
    <button type="button" class="btn btn--primary" data-action="retry">다시 시도</button>
  </div>
`;

const renderEmpty = (text = '표시할 프로젝트가 없습니다.') => `
  <div class="state state--empty">
    <span class="state__emoji" aria-hidden="true">📭</span>
    <p class="state__title">${escapeHTML(text)}</p>
  </div>
`;

const getLanguageCounts = (repos) =>
  repos.reduce((counts, { language }) => {
    if (language) counts[language] = (counts[language] ?? 0) + 1;
    return counts;
  }, {});

const renderFilters = () => {
  const { status, repos, filter } = projectsState;
  if (status !== 'success') {
    filtersContainer.innerHTML = '';
    return;
  }
  const counts = getLanguageCounts(repos);
  const options = [
    ['all', repos.length],
    ...Object.entries(counts).sort(([, a], [, b]) => b - a), // 많이 쓴 언어 순
  ];

  filtersContainer.innerHTML = options
    .map(
      ([lang, count]) => `
      <button type="button" class="filter-btn ${filter === lang ? 'active' : ''}"
        data-filter="${escapeHTML(lang)}" aria-pressed="${filter === lang}">
        ${lang === 'all' ? '전체' : escapeHTML(lang)}<span class="filter-btn__count">${count}</span>
      </button>`
    )
    .join('');
};

function renderProjects() {
  const { status, repos, filter, errorMessage } = projectsState;
  projectsContainer.setAttribute('aria-busy', String(status === 'loading'));
  renderFilters();

  switch (status) {
    case 'loading':
      projectsContainer.innerHTML = renderLoading();
      break;
    case 'error':
      projectsContainer.innerHTML = renderError(errorMessage);
      break;
    case 'empty':
      projectsContainer.innerHTML = renderEmpty();
      break;
    case 'success': {
      // filter: 선택한 언어의 프로젝트만 / map: 데이터 → 카드 HTML
      const visibleRepos = filter === 'all' ? repos : repos.filter(({ language }) => language === filter);
      projectsContainer.innerHTML = visibleRepos.length
        ? visibleRepos.map(createProjectCard).join('')
        : renderEmpty('해당 언어의 프로젝트가 없습니다.');
      observeReveal($$('.reveal', projectsContainer)); // 새로 그린 카드에도 스크롤 애니메이션
      break;
    }
    default:
      projectsContainer.innerHTML = '';
  }
}

const getErrorMessage = (response) => {
  const { status, headers } = response;
  if ((status === 403 || status === 429) && headers.get('x-ratelimit-remaining') === '0') {
    const reset = Number(headers.get('x-ratelimit-reset')) * 1000;
    const time = reset ? new Date(reset).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) : '잠시 후';
    return `GitHub API 요청 한도(시간당 60회)를 초과했습니다. ${time} 이후 다시 시도해 주세요.`;
  }
  if (status === 403) return '접근이 거부되었습니다(403). 잠시 후 다시 시도해 주세요.';
  if (status === 404) return `GitHub 사용자 "${CONFIG.GITHUB_USERNAME}"를 찾을 수 없습니다(404).`;
  return `서버 응답 오류가 발생했습니다 (HTTP ${status}).`;
};

const fetchRepos = async () => {
  setProjectsState({ status: 'loading', errorMessage: '' });

  try {
    const url = `https://api.github.com/users/${encodeURIComponent(CONFIG.GITHUB_USERNAME)}/repos?sort=updated&per_page=100`;
    const response = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });

    if (!response.ok) throw new Error(getErrorMessage(response));

    const data = await response.json();

    const repos = data
      .filter(({ fork, archived }) => !fork && !archived) // 포크/보관된 저장소 제외
      .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at))
      .slice(0, CONFIG.MAX_REPOS)
      .map(({ name, description, html_url, homepage, language, stargazers_count, forks_count, pushed_at, topics = [] }) => ({
        name,
        description,
        url: html_url,
        homepage,
        language,
        stars: stargazers_count,
        forks: forks_count,
        updatedAt: pushed_at,
        topics,
      }));

    setProjectsState({ status: repos.length ? 'success' : 'empty', repos, filter: 'all' });
  } catch (error) {
    // 네트워크 오류(TypeError) 또는 위에서 throw한 HTTP 오류
    const message =
      error instanceof TypeError ? '네트워크 연결을 확인해 주세요.' : error.message || '알 수 없는 오류가 발생했습니다.';
    console.error('[GitHub API]', error);
    setProjectsState({ status: 'error', errorMessage: message, repos: [] });
  }
};

// 이벤트 위임: 동적으로 생성되는 버튼도 부모 하나에서 처리
projectsContainer.addEventListener('click', (event) => {
  if (event.target.closest('[data-action="retry"]')) fetchRepos();
});

filtersContainer.addEventListener('click', (event) => {
  const button = event.target.closest('.filter-btn');
  if (!button) return;
  setProjectsState({ filter: button.dataset.filter });
});

/* =========================================================
   흐름 ⑤  폼 유효성 검사
   input 이벤트 → formState.values/errors 변경 → 에러 메시지 & 테두리 업데이트
   submit 이벤트 → preventDefault → 전체 검증 → 성공 메시지
   ========================================================= */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const validators = {
  name: (value) => {
    if (!value.trim()) return '이름을 입력해 주세요.';
    if (value.trim().length < 2) return '이름은 2자 이상 입력해 주세요.';
    return '';
  },
  email: (value) => {
    if (!value.trim()) return '이메일을 입력해 주세요.';
    if (!EMAIL_REGEX.test(value.trim())) return '올바른 이메일 형식이 아닙니다. (예: you@example.com)';
    return '';
  },
  message: (value) => {
    if (!value.trim()) return '메시지를 입력해 주세요.';
    if (value.trim().length < 10) return `메시지는 10자 이상 입력해 주세요. (현재 ${value.trim().length}자)`;
    if (value.length > CONFIG.MESSAGE_MAX_LENGTH) return `메시지는 ${CONFIG.MESSAGE_MAX_LENGTH}자 이하로 입력해 주세요.`;
    return '';
  },
};

const fieldNames = Object.keys(validators);

const createInitialFormState = () => ({
  values: { name: '', email: '', message: '' },
  errors: { name: '', email: '', message: '' },
  touched: { name: false, email: false, message: false },
  status: 'idle', // 'idle' | 'submitting' | 'success' | 'error'
});

let formState = createInitialFormState();

const renderForm = () => {
  const { values, errors, touched, status } = formState;

  fieldNames.forEach((field) => {
    const input = contactForm.elements[field];
    const errorEl = $(`#${field}-error`);
    const showError = touched[field] && Boolean(errors[field]);

    errorEl.textContent = showError ? errors[field] : '';
    input.classList.toggle('is-invalid', showError);
    input.classList.toggle('is-valid', touched[field] && !errors[field]);
    input.setAttribute('aria-invalid', String(showError));
  });

  // 글자 수 카운터
  const { length } = values.message;
  messageCount.textContent = `${length} / ${CONFIG.MESSAGE_MAX_LENGTH}`;
  messageCount.classList.toggle('over', length > CONFIG.MESSAGE_MAX_LENGTH);

  // 제출 상태
  submitBtn.disabled = status === 'submitting';
  submitBtn.textContent = status === 'submitting' ? '전송 중...' : 'Send';

  formStatus.classList.remove('success', 'error');
  const statusText = {
    success: '✅ 메시지가 성공적으로 전송되었습니다. 곧 답장 드릴게요!',
    error: '❌ 전송에 실패했습니다. 잠시 후 다시 시도해 주세요.',
  };
  formStatus.textContent = statusText[status] ?? '';
  if (statusText[status]) formStatus.classList.add(status);
};

const validateField = (field, value) => validators[field](value);

const updateField = (field, value, { touch = false } = {}) => {
  formState.values[field] = value;
  formState.errors[field] = validateField(field, value);
  if (touch) formState.touched[field] = true;
  if (formState.status === 'success' || formState.status === 'error') formState.status = 'idle';
  renderForm();
};

// input: 입력할 때마다 상태 갱신 (한번 벗어난 필드는 실시간으로 에러 표시)
contactForm.addEventListener('input', ({ target }) => {
  if (!fieldNames.includes(target.name)) return;
  updateField(target.name, target.value);
});

// focusout: 필드를 벗어나면 touched 처리 → 에러 표시 시작
contactForm.addEventListener('focusout', ({ target }) => {
  if (!fieldNames.includes(target.name)) return;
  updateField(target.name, target.value, { touch: true });
});

const sendMessage = async (values) => {
  if (CONFIG.FORMSPREE_ENDPOINT) {
    // 보너스: Formspree로 실제 이메일 전송
    const response = await fetch(CONFIG.FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(values),
    });
    if (!response.ok) throw new Error(`Formspree HTTP ${response.status}`);
    return;
  }
  // 엔드포인트가 없으면 전송을 시뮬레이션
  await new Promise((resolve) => setTimeout(resolve, 800));
};

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault(); // 페이지 새로고침(기본 제출) 방지

  // 모든 필드 검증 + touched 처리
  fieldNames.forEach((field) => {
    const { value } = contactForm.elements[field];
    formState.values[field] = value;
    formState.errors[field] = validateField(field, value);
    formState.touched[field] = true;
  });

  const firstInvalid = fieldNames.find((field) => formState.errors[field]);
  if (firstInvalid) {
    formState.status = 'idle';
    renderForm();
    contactForm.elements[firstInvalid].focus();
    return;
  }

  formState.status = 'submitting';
  renderForm();

  try {
    await sendMessage(formState.values);
    contactForm.reset();
    formState = { ...createInitialFormState(), status: 'success' };
  } catch (error) {
    console.error('[Contact Form]', error);
    formState.status = 'error';
  }
  renderForm();
});

/* =========================================================
   보너스: 타이핑 효과
   ========================================================= */
const startTyping = (element, texts, { typeSpeed = 90, deleteSpeed = 45, pause = 1600 } = {}) => {
  if (!element || !texts.length) return;
  if (prefersReducedMotion) {
    element.textContent = texts[0];
    return;
  }

  let textIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  const tick = () => {
    const current = texts[textIndex];
    charIndex += isDeleting ? -1 : 1;
    element.textContent = current.slice(0, charIndex);

    let delay = isDeleting ? deleteSpeed : typeSpeed;
    if (!isDeleting && charIndex === current.length) {
      isDeleting = true;
      delay = pause;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      textIndex = (textIndex + 1) % texts.length;
      delay = 400;
    }
    setTimeout(tick, delay);
  };

  tick();
};

/* =========================================================
   초기화
   ========================================================= */
const init = () => {
  renderTheme();
  renderMenu();
  renderForm();
  handleScroll();

  // GitHub 링크를 설정된 아이디로 갱신
  const profileUrl = `https://github.com/${CONFIG.GITHUB_USERNAME}`;
  $$('#github-profile-link, #footer-github').forEach((link) => link.setAttribute('href', profileUrl));

  $('#current-year').textContent = new Date().getFullYear();

  observeReveal($$('.reveal'));
  startTyping(typingEl, CONFIG.TYPING_TEXTS);
  fetchRepos();
};

init();
