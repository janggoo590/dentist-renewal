(() => {
  'use strict';

  /* ---------- 가상 지도 설정 (오시는 길) ----------
     pinX·pinY = 핀 끝이 가리키는 곳. 지도 이미지의 왼쪽 위가 0·0, 오른쪽 아래가 100·100 (%)
     참고: 지금 map.webp 에서 연한 초록 건물 블록의 가운데는 약 pinX 58.7 · pinY 52.4 */
  const MAP_CONFIG = {
    pinX: 60,
    pinY: 45,
    view: 2.4,        // 처음 배율에서 지도 높이 = 틀 높이의 몇 배 (클수록 가깝게 보임)
    maxZoom: 2,     // 처음 배율의 최대 몇 배까지 확대
    zoomStep: 0.25,
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* 스크롤 고정 조건 (병원 소개 캐러셀 · ONE-STOP · 진료 과목 공통)
     CSS 의 @media (min-width: 861px) and (min-height: 620px) 와 같게 유지 */
  const PIN_MEDIA = '(min-width: 861px) and (min-height: 620px)';

  /* ---------- 새로고침하면 항상 맨 위에서 시작 ----------
     브라우저의 스크롤 위치 복원을 끄고, 메뉴 클릭으로 붙은 #해시도 새로고침일 때만 지움
     (공유받은 #location 같은 링크로 처음 들어온 경우는 그대로 해당 섹션으로 이동) */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const navEntry = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
  if (navEntry && navEntry.type === 'reload') {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    // html 의 scroll-behavior: smooth 때문에 굴러 올라가지 않도록 즉시 이동
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }

  /* ---------- 이미지 자리표시: images/ 에 파일이 있으면 자동으로 채움 ----------
     data-lazy 가 붙은 자리(병원 소개 카드 · 병원 둘러보기)는 바로 부르지 않고, 그 섹션 코드가 필요한 장만 loadPh 로 부름 */
  const loadPh = (el) => {
    if (el.dataset.loaded) return;
    el.dataset.loaded = '1';
    const name = el.dataset.file.split(' ')[0];
    if (!/\.(webp|jpe?g|png|avif)$/i.test(name)) return;
    const src = `images/${name}`;
    const img = new Image();
    img.onload = () => {
      el.style.backgroundImage = `url("${src}")`;
      el.classList.add('has-image');
    };
    img.src = src;
  };
  document.querySelectorAll('.ph[data-file]:not([data-lazy])').forEach(loadPh);

  /* ---------- 헤더 그림자 · 빠른 메뉴(퀵바) ----------
     · 퀵바는 첫 화면부터 보임 (처음 들어올 때 한 번 밀려 들어오는 건 CSS 애니메이션)
     · 퀵바 아래 TOP 원은 예전 맨 위로 버튼처럼 600px 넘게 내렸을 때만 보임 (.is-visible, 자리는 유지) */
  const header = document.querySelector('.site-header');
  const qbar = document.querySelector('.qbar');
  const qbarTop = qbar.querySelector('.qbar-top');
  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
    qbarTop.classList.toggle('is-visible', window.scrollY > 600);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  qbarTop.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    document.querySelector('.logo').focus({ preventScroll: true });
  });

  // 카카오·네이버·SNS 아이콘 (퀵바·푸터): images/icons/ 에 파일이 있으면 대체 아이콘 대신 그 파일을 씀
  document.querySelectorAll('[data-icon]').forEach((el) => {
    const img = new Image();
    img.alt = '';
    img.onload = () => { el.append(img); el.classList.add('has-image'); };
    img.src = `images/icons/${el.dataset.icon}`;
  });

  /* 시안용 버튼 (퀵바의 카카오톡·네이버 예약·SNS, 푸터 SNS 아이콘 — data-demo-link)
     data-href 가 비어 있으면(시안) 외부로 연결하지 않고 안내 말풍선 하나를 누른 버튼 옆에 2초 표시.
     문구는 data-tip (없으면 예약 문구). 데스크톱 퀵바는 버튼 왼쪽, 모바일 하단 바·푸터는 버튼 위 */
  const demoTip = document.querySelector('.demo-tip');
  const mobileMq = window.matchMedia('(max-width: 768px)');
  let tipTimer = null;
  const showDemoTip = (btn) => {
    demoTip.textContent = btn.dataset.tip || '시안용 버튼입니다 · 실제 예약으로 연결되지 않습니다'; // role="status" 라 화면 낭독기도 읽음
    const r = btn.getBoundingClientRect();
    const side = qbar.contains(btn) && !mobileMq.matches ? 'left' : 'top';
    demoTip.dataset.side = side;
    if (side === 'left') {
      demoTip.style.left = `${r.left - 12}px`;
      demoTip.style.top = `${r.top + r.height / 2}px`;
    } else {
      // 버튼 위 가운데, 화면 양 끝 16px 안쪽으로 맞추고 꼬리는 버튼을 가리킴
      const w = demoTip.offsetWidth;
      const cx = r.left + r.width / 2;
      const left = Math.min(Math.max(cx - w / 2, 16), window.innerWidth - 16 - w);
      demoTip.style.left = `${left}px`;
      demoTip.style.top = `${r.top - 12}px`;
      demoTip.style.setProperty('--arrow-x', `${cx - left}px`);
    }
    demoTip.classList.add('is-on');
    clearTimeout(tipTimer);
    tipTimer = setTimeout(() => {
      demoTip.classList.remove('is-on');
      tipTimer = setTimeout(() => { demoTip.textContent = ''; }, 250);
    }, 2000);
  };
  document.querySelectorAll('[data-demo-link]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const href = btn.dataset.href;
      if (href) { window.open(href, '_blank', 'noopener'); return; }
      showDemoTip(btn);
    });
  });

  /* ---------- 모바일 메뉴 ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr-only').textContent = open ? '메뉴 닫기' : '메뉴 열기';
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  window.matchMedia('(min-width: 1101px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* ---------- 현재 섹션 메뉴 표시 ---------- */
  const links = [...nav.querySelectorAll('ul a')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => spy.observe(s));

  /* ---------- 진료 과목: 스크롤 연출을 쓸지 먼저 판단 (아래 등장 효과 준비보다 앞에서) ----------
     연출 조건 = 고정 조건 + 동작 줄이기 꺼짐 + 줄인 크기로 그리드 전체(3 × 3)가 고정 영역 안에 들어감.
     조건이 안 맞으면 타이틀·카드에 기존 등장 효과(fx-up)를 붙여 차례대로 나타나게 함 */
  const SUBJ_MEDIA = `${PIN_MEDIA} and (prefers-reduced-motion: no-preference)`;
  const subj = document.querySelector('.subjects');
  const subjPin = subj.querySelector('.subjects-pin');
  const subjTitle = subj.querySelector('.subjects-title');
  const subjTitleParts = [...subjTitle.children];   // 작은 문구 → 제목 순서로 등장
  const subjCards = [...subj.querySelectorAll('.subject')];
  const subjFits = () => {
    const had = subj.classList.contains('is-scrub');
    const done = subj.classList.contains('is-complete');
    subj.classList.add('is-scrub', 'is-complete');        // 고정·줄인 크기 규칙 + 제자리 상태로 잼 (변환이 높이에 섞이지 않게)
    const fits = subjPin.scrollHeight <= subjPin.clientHeight + 1;
    if (!had) subj.classList.remove('is-scrub');
    if (!done) subj.classList.remove('is-complete');
    return fits;
  };
  const subjCanScrub = () => window.matchMedia(SUBJ_MEDIA).matches && subjFits();
  if (!subjCanScrub()) {
    subjTitleParts.forEach((el) => el.classList.add('fx-up'));
    subjCards.forEach((el) => el.classList.add('fx-up'));
  }

  /* ---------- 스크롤·등장 효과 ----------
     참고 사이트와 같은 방식: 라이브러리 없이 IntersectionObserver 가 .is-in 을 붙이고 CSS transition 으로 등장.
     · .fx-lines : 제목·강조 문구를 줄(<br>) 단위로 나눠 마스크 안에서 아래→위로
     · .fx-up    : 이미지·카드 페이드 + 살짝 위로 (같은 줄에 함께 들어온 카드는 순서대로 시간차)
     · 히어로     : 제목 줄·설명이 순서대로 (CSS 애니메이션, 슬라이드가 바뀔 때도 같은 방식)
     html.motion 은 준비가 모두 끝난 뒤에만 붙음 → JS 실패·동작 줄이기 설정이면 처음부터 모두 보임 */
  try {
    if (!reduceMotion && 'IntersectionObserver' in window) {
      const STEP = 0.12;    // 카드 시간차 (초)
      const MAX_STEPS = 5;  // 한 번에 여러 장이 들어와도 최대 0.6초까지만 늦춤

      // 일반 <br> 기준으로 줄을 나눔 (.br-pc 는 모바일에서 사라지는 줄바꿈이라 줄 안에 그대로 둠)
      const splitLines = (el) => {
        const lines = [[]];
        [...el.childNodes].forEach((node) => {
          if (node.nodeName === 'BR' && !node.classList.contains('br-pc')) lines.push([]);
          else lines[lines.length - 1].push(node);
        });
        const filled = lines.filter((nodes) => nodes.some((n) => n.nodeType !== 3 || n.textContent.trim()));
        el.replaceChildren(...filled.map((nodes, i) => {
          const line = document.createElement('span');
          const inner = document.createElement('span');
          line.className = 'fx-line';
          inner.className = 'fx-line-in';
          inner.style.setProperty('--line', i);
          inner.append(...nodes);
          line.append(inner);
          return line;
        }));
      };
      document.querySelectorAll('.fx-lines, .hero-title').forEach(splitLines);

      // 등장이 끝난 .fx-up 은 클래스를 떼어, 카드 hover 같은 원래 transition 이 다시 동작하게 함
      const finish = (el) => {
        el.classList.remove('fx-up', 'is-in');
        el.style.removeProperty('--fx-delay');
      };
      const show = (el, delay = 0) => {
        if (el.classList.contains('is-in')) return;
        el.style.setProperty('--fx-delay', `${delay}s`);
        el.classList.add('is-in');
        if (!el.classList.contains('fx-up')) return;
        const onEnd = (e) => {
          if (e.target !== el || e.propertyName !== 'opacity') return;
          el.removeEventListener('transitionend', onEnd);
          finish(el);
        };
        el.addEventListener('transitionend', onEnd);
        setTimeout(() => { el.removeEventListener('transitionend', onEnd); finish(el); }, (delay + 1.3) * 1000);
      };

      // 이미 지나친(화면 위쪽) 요소는 효과 없이 바로 보이게: 효과 클래스를 떼면 transition 규칙도 사라져 즉시 표시
      const showNow = (el) => {
        if (el.classList.contains('is-in')) return;
        el.classList.remove('fx-up', 'fx-lines');
      };

      const observers = [];
      const stopWatching = (el) => observers.forEach((o) => o.unobserve(el));

      // 화면에 들어오면 등장 (같은 부모 안에서 함께 들어온 순서대로 시간차)
      const onEnter = (entries) => {
        const counts = new Map();
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          stopWatching(entry.target);
          const key = entry.target.parentElement;
          const n = counts.get(key) || 0;
          counts.set(key, n + 1);
          show(entry.target, Math.min(n, MAX_STEPS) * STEP);
        });
      };
      const fxObserver = new IntersectionObserver(onEnter, { threshold: 0.15 });
      // data-fx-early: 조금만 들어와도 바로 시작 (빠른 안내 바)
      const earlyObserver = new IntersectionObserver(onEnter, { threshold: 0 });
      // 위쪽을 아주 넓게 잡은 감지 영역: 중간에서 새로고침하거나 메뉴로 건너뛰어
      // 요소가 화면 위로 지나가 있으면 여기서 잡아 효과 없이 표시
      const passObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || entry.boundingClientRect.bottom > 0) return;
          stopWatching(entry.target);
          showNow(entry.target);
        });
      }, { rootMargin: '100000px 0px 0px 0px' });
      observers.push(fxObserver, earlyObserver, passObserver);

      const targets = [...document.querySelectorAll('.fx-up, .fx-lines')];
      targets.forEach((el) => {
        (el.hasAttribute('data-fx-early') ? earlyObserver : fxObserver).observe(el);
        passObserver.observe(el);
      });

      // 인쇄할 때는 아직 안 나온 내용도 모두 보이게
      window.addEventListener('beforeprint', () => {
        targets.forEach((el) => { stopWatching(el); show(el); });
      });

      document.documentElement.classList.add('motion');
    }
  } catch (err) {
    document.documentElement.classList.remove('motion');
  }

  /* 방향키로 이전/다음 (←↑ 이전, →↓ 다음) */
  const arrowStep = (key) => ({ ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[key] || 0);

  /* ---------- 히어로 슬라이드 (배경 + 박스 문구) ---------- */
  const hero = document.querySelector('.hero');
  const slides = [...hero.querySelectorAll('.hero-slide')];
  const bgs = [...hero.querySelectorAll('.ph--hero')];
  const dots = [...hero.querySelectorAll('.hero-dot')];
  const pauseBtn = hero.querySelector('.hero-pause');
  const DELAY = 6000;
  let current = 0;
  let timer = null;
  let userPaused = reduceMotion; // 동작 줄이기 설정이면 자동 전환을 처음부터 끔
  let hoverPaused = false;

  const schedule = () => {
    clearTimeout(timer);
    if (!userPaused && !hoverPaused && !document.hidden) timer = setTimeout(() => goTo(current + 1), DELAY);
  };
  const goTo = (i) => {
    current = (i + slides.length) % slides.length;
    [slides, bgs, dots].forEach((list) => list.forEach((el, k) => el.classList.toggle('is-active', k === current)));
    slides.forEach((el, k) => el.setAttribute('aria-hidden', String(k !== current)));
    dots.forEach((el, k) => {
      el.tabIndex = k === current ? 0 : -1;
      if (k === current) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current');
    });
    schedule();
  };
  const setUserPaused = (v) => {
    userPaused = v;
    pauseBtn.setAttribute('aria-pressed', String(v));
    pauseBtn.setAttribute('aria-label', v ? '자동 넘김 재생' : '자동 넘김 멈춤');
    schedule();
  };
  dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));
  hero.querySelector('.hero-dots').addEventListener('keydown', (e) => {
    const step = arrowStep(e.key);
    if (!step) return;
    e.preventDefault();
    goTo(current + step);
    dots[current].focus();
  });
  pauseBtn.addEventListener('click', () => setUserPaused(!userPaused));
  // 마우스를 올리거나 키보드로 조작하는 동안은 넘어가지 않음
  hero.addEventListener('mouseenter', () => { hoverPaused = true; schedule(); });
  hero.addEventListener('mouseleave', () => { hoverPaused = false; schedule(); });
  hero.addEventListener('focusin', () => { hoverPaused = true; schedule(); });
  hero.addEventListener('focusout', (e) => { if (!hero.contains(e.relatedTarget)) { hoverPaused = false; schedule(); } });
  document.addEventListener('visibilitychange', schedule);
  setUserPaused(userPaused);
  goTo(0);

  /* ---------- 스크롤 고정 섹션 공통 (ONE-STOP · 진료 과목) ---------- */
  // 고정 조건(+ 추가 조건)이 맞는지 지금 한 번, 바뀔 때마다 onChange(맞음 여부) 호출
  const watchPinMode = (extra, onChange) => {
    const mq = window.matchMedia(extra ? `${PIN_MEDIA} and ${extra}` : PIN_MEDIA);
    mq.addEventListener('change', () => onChange(mq.matches));
    onChange(mq.matches);
  };
  // 래퍼(track) 안에서 sticky 로 고정되는 영역(pinned): 고정 위치(top), 고정이 유지되는 전체 스크롤 거리(range),
  // 고정 위치에 닿은 뒤 내려간 거리(scrolled — 닿기 전은 음수, 풀린 뒤는 range 보다 큼)
  const pinMetrics = (track, pinned) => {
    const top = parseFloat(getComputedStyle(pinned).top) || 0;
    return { top, range: track.offsetHeight - pinned.offsetHeight, scrolled: top - track.getBoundingClientRect().top };
  };
  // scroll·resize 를 requestAnimationFrame 한 번으로 묶어 cb 실행 (한 프레임에 한 번)
  const onScrollFrame = (cb) => {
    let ticking = false;
    const run = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; cb(); });
    };
    window.addEventListener('scroll', run, { passive: true });
    window.addEventListener('resize', run, { passive: true });
    return run;
  };
  const clampIndex = (i, n) => Math.max(0, Math.min(n - 1, i));
  const pad2 = (n) => String(n).padStart(2, '0');

  /* ---------- 캐러셀 공통 (병원 소개 카드 · 병원 둘러보기) ---------- */
  // 순환 캐러셀에서 k 번째 장이 현재 장 i 에서 몇 칸 떨어졌는지 (가까운 쪽으로, −n/2 … n/2−1)
  const loopOffset = (k, i, n) => ((k - i + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
  /* 이전·다음 버튼, 방향키 ←→ (root 안에 포커스가 있을 때), 끌어서 넘기기 → step(−1 | 1)
     끌기는 Pointer Events 하나로 마우스·터치·펜을 모두 처리 (터치 전용 코드 없음)
     · 5px 넘게 움직였을 때 가로가 더 크면 끌기 시작, 세로가 더 크면 손을 뗄 때까지 무시 (세로 스크롤은 CSS touch-action: pan-y 로 브라우저가)
     · follow(dx): 끄는 동안 손가락·마우스를 따라 움직임 (null = 끌기 끝, 원래 자리 기준으로 되돌림)
     · 놓았을 때 threshold() 이상 끌었거나 빠르게 튕겼으면 한 장 이동, 아니면 제자리
     · canStep(방향) 이 false 인 끝 장에서는 1/4 만 끌리고 되돌아옴 (순환 캐러셀은 항상 true)
     · 끌고 난 뒤 손을 뗄 때의 클릭은 무시 (옆 장 클릭으로 처리되지 않게) */
  const DRAG_START = 5;      // 클릭과 끌기를 나누는 이동 거리 (px)
  const FLICK_SPEED = 0.45;  // 빠르게 튕김으로 보는 속도 (px/ms, 마지막 100ms 기준)
  // 놓는 순간의 속도 (px/ms, 마지막 100ms 기준) — 캐러셀·지도 공통. samples = [{ x, y, t }]
  const releaseSpeed = (samples) => {
    const now = performance.now();
    const last = samples[samples.length - 1];
    const first = samples.find((s) => now - s.t <= 100) || last;
    const dt = last.t - first.t;
    return dt > 0 ? { x: (last.x - first.x) / dt, y: (last.y - first.y) / dt } : { x: 0, y: 0 };
  };
  // 끌고 난 뒤의 클릭 무시 (캡처 단계에서 안쪽 클릭 처리보다 먼저) + 이미지 기본 끌기(고스트 이미지) 막기 — 캐러셀·지도 공통
  const guardDrag = (stage) => {
    let blocked = false;
    stage.addEventListener('click', (e) => {
      if (!blocked) return;
      blocked = false;
      e.stopPropagation();
      e.preventDefault();
    }, true);
    stage.addEventListener('dragstart', (e) => e.preventDefault());
    return (on) => { blocked = on; };
  };
  const bindCarousel = ({
    root, stage, prev, next, step,
    follow = null, threshold = () => 40, canStep = () => true,
  }) => {
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    root.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      step(arrowStep(e.key));
    });

    let pointer = null;      // { id, x, y, state: 'pending' | 'drag' | 'ignore', samples }
    const blockClick = guardDrag(stage);
    const dragDx = (dx) => (canStep(dx < 0 ? 1 : -1) ? dx : dx / 4);   // 끝 장이면 살짝만 끌림
    const finish = (e, cancelled) => {
      if (!pointer) return;
      const p = pointer;
      pointer = null;
      if (p.state !== 'drag') return;
      stage.classList.remove('is-dragging');
      blockClick(true);
      const dx = cancelled ? 0 : e.clientX - p.x;
      const speed = releaseSpeed(p.samples).x;
      const dir = dx < 0 ? 1 : -1;
      const far = Math.abs(dx) >= threshold();
      const flick = Math.abs(speed) >= FLICK_SPEED && Math.abs(dx) > DRAG_START * 2 && Math.sign(speed) === Math.sign(dx);
      if (follow) follow(null);
      if (!cancelled && (far || flick) && canStep(dir)) step(dir);
    };
    stage.addEventListener('pointerdown', (e) => {
      blockClick(false);
      if (pointer || (e.pointerType === 'mouse' && e.button !== 0)) return;
      pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, state: 'pending', samples: [{ x: e.clientX, y: e.clientY, t: performance.now() }] };
    });
    stage.addEventListener('pointermove', (e) => {
      if (!pointer || e.pointerId !== pointer.id || pointer.state === 'ignore') return;
      const dx = e.clientX - pointer.x;
      const dy = e.clientY - pointer.y;
      if (pointer.state === 'pending') {
        if (Math.abs(dx) < DRAG_START && Math.abs(dy) < DRAG_START) return;
        if (Math.abs(dx) <= Math.abs(dy)) { pointer.state = 'ignore'; return; }   // 세로 → 스크롤에 맡김
        pointer.state = 'drag';
        stage.setPointerCapture(e.pointerId);
        stage.classList.add('is-dragging');
      }
      pointer.samples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (pointer.samples.length > 8) pointer.samples.shift();
      if (follow) follow(dragDx(dx));
    });
    stage.addEventListener('pointerup', (e) => { if (pointer && e.pointerId === pointer.id) finish(e, false); });
    stage.addEventListener('pointercancel', (e) => { if (pointer && e.pointerId === pointer.id) finish(e, true); });
  };

  // 하단 내비게이션(.slide-nav): 진행 막대·번호를 장 수(n)와 현재 장에 맞춤. 번호(.slide-no)·정지(.slide-pause)는 있을 때만
  const bindSlideNav = (root, n) => {
    const nav = root.querySelector('.slide-nav');
    const no = nav.querySelector('.slide-no');
    nav.style.setProperty('--n', n);
    return {
      prev: nav.querySelector('.slide-prev'),
      next: nav.querySelector('.slide-next'),
      pause: nav.querySelector('.slide-pause'),
      set: (i) => {
        nav.style.setProperty('--i', i);
        if (no) no.textContent = `${pad2(i + 1)} / ${pad2(n)}`;
      },
    };
  };

  /* ---------- 병원 소개 카드 캐러셀 (자동 넘김 · 무한 반복) ----------
     · 카드 묶음을 2벌 더 복제해 18장을 고리처럼 돌림: 장마다 --off(현재 장에서 몇 칸)만 바꾸고 CSS 가 옮김.
       맨 끝에서 반대편으로 가는 장은 화면 밖에서 순간 이동 → 되감는 순간이 없어 빠르게 눌러도 끊기지 않음
     · 세 벌은 내용이 같으므로 "원본"은 현재 장 둘레의 6장으로 보고, 나머지는 aria-hidden.
       링크는 현재 장만 tabindex 0 (옆 카드는 누르면 가운데로 올 뿐 이동하지 않음)
     · 자동 넘김은 마우스를 올렸거나, 키보드 포커스가 안에 있거나, 끄는 중이거나, 화면에 안 보이거나, 정지 버튼을 눌렀을 때 멈춤 */
  const fc = document.querySelector('.feature-carousel');
  const fcStage = fc.querySelector('.fc-stage');
  const fcStatus = fc.querySelector('.fc-status');
  const FC_DELAY = 4000;
  const fcOriginals = [...fcStage.children];
  const fcCount = fcOriginals.length;
  const fcTitles = fcOriginals.map((el) => el.querySelector('.fc-title').textContent.trim());
  fcOriginals.forEach((el, k) => el.setAttribute('aria-label', `${fcCount}장 중 ${k + 1}번째: ${fcTitles[k]}`));
  for (let copy = 0; copy < 2; copy += 1) fcStage.append(...fcOriginals.map((el) => el.cloneNode(true)));
  const fcItems = [...fcStage.children];
  const fcLinks = fcItems.map((el) => el.querySelector('.fc-more'));
  const fcOff = [];            // 장마다 현재 장에서 몇 칸 떨어졌는지
  const fcNav = bindSlideNav(fc, fcCount);
  fcItems.forEach((el) => loadPh(el.querySelector('.ph')));

  let fcIndex = 0;             // 0 … 17
  let fcTimer = null;
  const fcHold = { user: reduceMotion, hover: false, focus: false, drag: false, away: true };
  const fcSchedule = () => {
    clearTimeout(fcTimer);
    if (document.hidden || Object.values(fcHold).some(Boolean)) return;
    fcTimer = setTimeout(() => {
      if (document.body.classList.contains('is-locked')) fcSchedule();   // 상담 팝업이 열려 있는 동안은 기다림
      else fcGoTo(fcIndex + 1);
    }, FC_DELAY);
  };
  const fcSetHold = (key, on) => {
    if (fcHold[key] === on) return;
    fcHold[key] = on;
    fcSchedule();
  };
  const fcGoTo = (i, announce = true) => {
    const total = fcItems.length;
    const hadFocus = fcLinks.includes(document.activeElement);
    fcIndex = (i + total) % total;
    const moved = fcItems.map((el, k) => {
      const off = loopOffset(k, fcIndex, total);
      const jump = fcOff[k] === undefined || Math.abs(off - fcOff[k]) > total / 2;
      fcOff[k] = off;
      if (jump) el.classList.add('no-anim');
      el.style.setProperty('--off', off);
      el.style.setProperty('--side', Math.sign(off));
      el.classList.toggle('is-current', off === 0);
      el.dataset.dist = Math.min(Math.abs(off), 3);   // 멀수록 흐리게 (CSS --fc-op-1~3)
      const copy = off < -Math.floor(fcCount / 2) || off >= fcCount - Math.floor(fcCount / 2);
      el.setAttribute('aria-hidden', String(copy));
      fcLinks[k].tabIndex = off === 0 ? 0 : -1;
      return jump ? el : null;
    }).filter(Boolean);
    if (moved.length) { void fcStage.offsetWidth; moved.forEach((el) => el.classList.remove('no-anim')); }
    if (hadFocus) fcLinks[fcIndex].focus({ preventScroll: true });
    const n = fcIndex % fcCount;
    fcNav.set(n);
    if (announce) fcStatus.textContent = `${fcCount}장 중 ${n + 1}번째: ${fcTitles[n]}`;
    fcSchedule();
  };

  // 옆 카드를 누르면 가운데로 (카드 안 링크를 눌렀어도 이동하지 않음). 가운데 카드의 링크는 그대로 동작
  fcItems.forEach((el, k) => el.addEventListener('click', (e) => {
    if (!fcOff[k]) return;
    e.preventDefault();
    e.stopPropagation();
    fcGoTo(fcIndex + fcOff[k]);
  }));
  bindCarousel({
    root: fc, stage: fcStage, prev: fcNav.prev, next: fcNav.next,
    step: (d) => fcGoTo(fcIndex + d),
    follow: (dx) => { fcStage.style.setProperty('--drag', `${dx || 0}px`); fcSetHold('drag', dx !== null); },
    threshold: () => fcItems[0].offsetWidth * 0.18,
  });
  fcNav.pause.addEventListener('click', () => {
    fcSetHold('user', !fcHold.user);
    fcNav.pause.setAttribute('aria-pressed', String(fcHold.user));
  });
  fcNav.pause.setAttribute('aria-pressed', String(fcHold.user));
  // 터치는 누른 뒤 hover 가 남으므로 마우스만, 포커스는 키보드로 들어온 경우만 (버튼을 마우스로 누른 뒤 계속 멈춰 있지 않게)
  fc.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') fcSetHold('hover', true); });
  fc.addEventListener('pointerleave', () => fcSetHold('hover', false));
  fc.addEventListener('focusin', (e) => fcSetHold('focus', e.target.matches(':focus-visible')));
  fc.addEventListener('focusout', (e) => { if (!fc.contains(e.relatedTarget)) fcSetHold('focus', false); });
  document.addEventListener('visibilitychange', fcSchedule);
  new IntersectionObserver(([en]) => fcSetHold('away', !en.isIntersecting), { threshold: 0.2 }).observe(fcStage);
  fcGoTo(0, false);

  /* ---------- 병원 둘러보기 (참고 사이트 .centerSlide: 가운데 크게·양옆 작게, 끝↔처음 순환) ----------
     · 스크롤과 연동하지 않음 (참고 섹션도 스크롤 연동·자동 넘김 없음) → 아래 이전·다음 버튼·방향키·끌기·옆 장 클릭으로만 넘김
     · 위치는 장마다 --off(현재 장에서 몇 칸) 만 바꾸고 CSS 가 transform 으로 이동·크기 전환
     · 사진은 섹션이 화면 가까이(위아래 400px) 오면 현재·이전·다음 장만 불러오고, 넘길 때마다 새 이전·다음 장을 미리 불러옴 */
  const tour = document.querySelector('.tour-carousel');
  const tourItems = [...tour.querySelectorAll('.tour-item')];
  const tourPhs = tourItems.map((el) => el.querySelector('.ph'));
  const tourNames = tourItems.map((el) => el.querySelector('.tour-name').textContent.trim());
  const tourStatus = tour.querySelector('.tour-status');
  const tourCount = tourItems.length;
  const tourNav = bindSlideNav(tour, tourCount);
  let tourIndex = -1;
  let tourNear = !('IntersectionObserver' in window);

  const tourPreload = () => {
    if (!tourNear) return;
    [-1, 0, 1].forEach((d) => loadPh(tourPhs[(tourIndex + d + tourCount) % tourCount]));
  };
  const tourGoTo = (i, announce = true) => {
    const next = (i + tourCount) % tourCount;
    if (next === tourIndex) return;
    tourIndex = next;
    tourItems.forEach((el, k) => {
      const off = loopOffset(k, tourIndex, tourCount);
      // 처음 배치, 그리고 끝↔처음으로 넘어가며 반대편으로 옮겨지는 장은 화면을 가로지르지 않게 전환 없이 순간 이동
      const jump = el.dataset.off === undefined || Math.abs(off - Number(el.dataset.off)) > 1;
      if (jump) el.classList.add('no-anim');
      el.style.setProperty('--off', off);
      el.dataset.off = off;
      el.dataset.pos = off === 0 ? 'current' : Math.abs(off) <= 2 ? 'side' : 'away';
      el.setAttribute('aria-hidden', String(off !== 0));
      if (jump) { void el.offsetWidth; el.classList.remove('no-anim'); }
    });
    tourNav.set(tourIndex);
    if (announce) tourStatus.textContent = `${pad2(tourIndex + 1)} / ${pad2(tourCount)} ${tourNames[tourIndex]}`;
    tourPreload();
  };

  // 장 수는 .tour-item 개수로만 정함 → 각 장의 번호·"3 / 6: 대기실" 이름이 자동으로 맞춰짐 (진행 막대 칸 폭은 bindSlideNav)
  tourItems.forEach((el, k) => {
    el.setAttribute('aria-label', `${k + 1} / ${tourCount}: ${tourNames[k]}`);
    el.querySelector('.tour-cap-no').textContent = pad2(k + 1);
  });
  // 바로 옆 장을 누르면 그 장으로
  tourItems.forEach((el) => el.addEventListener('click', () => {
    const off = Number(el.dataset.off);
    if (Math.abs(off) === 1) tourGoTo(tourIndex + off);
  }));
  // 끌어서 넘기기: 슬라이드 묶음이 --drag 만큼 따라 움직임. 가운데 장 폭의 18% 이상 또는 빠르게 튕기면 한 장.
  // 순환 구조라 끝 장 저항은 없음
  const tourStage = tour.querySelector('.tour-stage');
  bindCarousel({
    root: tour, stage: tourStage,
    prev: tourNav.prev, next: tourNav.next,
    step: (d) => tourGoTo(tourIndex + d),
    follow: (dx) => tourStage.style.setProperty('--drag', `${dx || 0}px`),
    threshold: () => tourItems[0].offsetWidth * 0.18,
  });
  tourGoTo(0, false);
  if (!tourNear) {
    new IntersectionObserver((entries, io) => {
      if (!entries.some((en) => en.isIntersecting)) return;
      tourNear = true;
      tourPreload();
      io.disconnect();
    }, { rootMargin: '400px 0px' }).observe(tour);
  }

  /* ---------- ONE-STOP 협진 진료: 화면 가운데를 지나는 카드 = 활성 ----------
     활성이 바뀌면 왼쪽 원형 이미지(크로스페이드)·대체 텍스트·SVG 테두리 채움·"01 / 04" 를 함께 바꿈.
     흐림·활성 테두리는 고정 조건에서 .is-live 일 때만 (CSS). 동작 줄이기는 전역 규칙이 전환을 즉시 끝냄 */
  const os = document.querySelector('.onestop');
  const osCards = [...os.querySelectorAll('.onestop-card')];
  const osPhotos = [...os.querySelectorAll('.onestop-photo')];
  const osFigure = os.querySelector('.onestop-photos');
  const osRing = os.querySelector('.onestop-ring-fg');
  const osCurrent = os.querySelector('.onestop-current');
  os.querySelector('.onestop-total').textContent = pad2(osCards.length);
  // 테두리: 점선 하나의 길이를 원 둘레와 같게 → 한 줄로 이어서 채워짐 (12시부터 시계 방향, CSS 가 -90° 회전)
  const osRingLen = 2 * Math.PI * osRing.r.baseVal.value;
  osRing.style.strokeDasharray = `${osRingLen} ${osRingLen}`;
  let osIndex = -1;

  const osSetActive = (i) => {
    const next = clampIndex(i, osCards.length);
    if (next === osIndex) return;
    osIndex = next;
    osCards.forEach((el, k) => el.classList.toggle('is-active', k === next));
    osPhotos.forEach((el, k) => el.classList.toggle('is-active', k === next));
    osFigure.setAttribute('aria-label', osPhotos[next].dataset.alt);
    osRing.style.strokeDashoffset = String(osRingLen * (1 - (next + 1) / osCards.length));
    osCurrent.textContent = pad2(next + 1);
  };
  // 가운데 띠에 걸린 카드가 없을 때(카드 사이 간격·섹션 밖, 처음 시작): 화면 가운데에 가장 가까운 카드
  const osNearest = () => {
    const mid = window.innerHeight / 2;
    let best = 0;
    let bestDist = Infinity;
    osCards.forEach((el, k) => {
      const r = el.getBoundingClientRect();
      const dist = Math.abs((r.top + r.bottom) / 2 - mid);
      if (dist < bestDist) { bestDist = dist; best = k; }
    });
    return best;
  };
  // 화면 세로 가운데 4% 띠만 감지 (위아래 48% 를 잘라냄)
  const osObserver = new IntersectionObserver((entries) => {
    const hit = entries.filter((e) => e.isIntersecting);
    osSetActive(hit.length ? osCards.indexOf(hit[hit.length - 1].target) : osNearest());
  }, { rootMargin: '-48% 0px -48% 0px' });
  osCards.forEach((el) => osObserver.observe(el));
  // 목록 위·아래 여유를 "필요한 만큼만" (CSS 변수). 고정 조건에서만 쓰임
  //  위: 고정이 시작될 때(왼쪽 묶음 top = 고정 위치) 첫 카드 가운데가 화면 가운데
  //  아래: 고정이 풀릴 때(목록 끝 = 화면 아래) 마지막 카드 가운데가 화면 가운데
  const osList = os.querySelector('.onestop-list');
  const osIntro = os.querySelector('.onestop-intro');
  const osPad = () => {
    if (!os.classList.contains('is-live')) {
      osList.style.removeProperty('--onestop-pad-top');
      osList.style.removeProperty('--onestop-pad-bottom');
      return;
    }
    const half = window.innerHeight / 2;
    const pinTop = parseFloat(getComputedStyle(osIntro).top) || 0;
    const first = osCards[0].offsetHeight;
    const last = osCards[osCards.length - 1].offsetHeight;
    osList.style.setProperty('--onestop-pad-top', `${Math.max(0, Math.round(half - pinTop - first / 2))}px`);
    osList.style.setProperty('--onestop-pad-bottom', `${Math.max(48, Math.round(half - last / 2))}px`);
  };
  // 글꼴 로딩·화면 크기 변화로 카드 높이가 바뀌면 다시 계산
  new ResizeObserver(osPad).observe(osCards[0]);
  new ResizeObserver(osPad).observe(osCards[osCards.length - 1]);
  window.addEventListener('resize', osPad, { passive: true });
  watchPinMode(null, (on) => { os.classList.toggle('is-live', on); osPad(); });
  osSetActive(osNearest()); // 새로고침·메뉴 이동으로 중간에서 시작해도 그 위치에 맞는 카드·이미지

  /* ---------- 진료 과목: 스크롤 기준점마다 시작 → 시간 기반 재생 (타이틀 → 카드 한 줄씩) ----------
     · 스크롤은 시작 신호만: 고정 구간 진행률(pinMetrics)이 아래 기준점을 넘으면 상태 클래스만 바꾸고,
       움직임은 CSS transition·keyframes 가 시간에 맞춰 재생 (시간 값은 CSS 변수 --subj-title-in 등)
       타이틀 .is-title-in → .is-title-settled / 카드 줄마다 .is-row-in (섹션엔 .is-cards-in) / 끝 .is-complete
     · 빠르게 내려 여러 기준점을 한꺼번에 지나면 밀린 줄을 순서대로 SUBJ_CATCH_UP 간격으로 이어서 재생
     · 고정이 풀릴 때 아직 재생 중·대기 중인 것이 있으면 남은 애니메이션을 SUBJ_FINISH 안에 빠르게 마무리
       (스크롤은 막지 않음 — 재생 속도만 올림)
     · 섹션이 화면 위로 완전히 지나가 있으면 바로 완성 상태. 중간 위치에서 들어와도 완성 상태
     · 섹션 위쪽으로 완전히 벗어나면(섹션이 화면 아래로 사라짐) 처음 상태로 → 다시 들어오면 다시 재생
     · 타이틀의 가운데 → 제자리 거리·크기만 재생을 시작할 때 한 번 재서 CSS 변수로 (offset* 은 transform 영향 없음) */
  // 기준점 = 고정 구간(--subj-pin-dist) 진행률. 0 = 고정 시작, 1 = 고정 해제
  const SUBJ_MARK_TITLE = 0;       // 타이틀 등장
  const SUBJ_MARK_SETTLE = 0.12;   // 타이틀 물러나기 (등장이 끝난 뒤)
  const SUBJ_MARK_ROW_FIRST = 0.35; // 1줄 (줄이 더 있으면 첫 줄 ~ 마지막 줄 사이를 같은 간격으로 나눔)
  const SUBJ_MARK_ROW_LAST = 0.86;  // 마지막 줄 → 고정 해제까지 남은 14% ≈ 화면 높이 0.3배 (구간 220vh 기준)
  const SUBJ_CATCH_UP = 150;       // 밀린 줄을 이어서 재생할 때 줄 사이 간격 (ms)
  const SUBJ_FINISH = 300;         // 고정이 풀릴 때 남은 애니메이션을 마무리하는 시간 (ms)
  const SUBJ_TITLE_SCALE = 2.25;   // 타이틀 처음 크기 (화면 폭에 안 들어가면 들어가는 만큼만)
  const SUBJ_COLS = 3;             // 고정 중 그리드 열 수 (CSS 의 repeat(3, 1fr) 과 같게)
  subjCards.forEach((el, i) => el.style.setProperty('--col', i % SUBJ_COLS));
  const subjRowCards = [];
  subjCards.forEach((el, i) => (subjRowCards[Math.floor(i / SUBJ_COLS)] ||= []).push(el));
  const subjRowMark = (r) => (subjRowCards.length < 2 ? SUBJ_MARK_ROW_FIRST
    : SUBJ_MARK_ROW_FIRST + ((SUBJ_MARK_ROW_LAST - SUBJ_MARK_ROW_FIRST) * r) / (subjRowCards.length - 1));
  let subjOn = false;    // 연출 조건 (고정 + 동작 줄이기 꺼짐)
  let subjLive = false;  // 실제 연출 중 (조건 + 그리드가 화면에 들어감)
  let subjStage = 0;     // 0 대기 · 1 타이틀 등장 · 2 타이틀 물러남 · 3 카드 · 4 완성
  let subjTitleReady = false;   // 타이틀 등장이 끝났는지
  let subjSettleWanted = false; // 등장 중에 물러나기 기준점을 넘었는지
  let subjRowsReady = false;    // 타이틀이 자리 잡고 쉬는 시간까지 끝났는지 (줄 재생 가능)
  let subjRowsWanted = 0;       // 기준점을 지난 줄 수
  let subjRowsStarted = 0;      // 재생을 시작한 줄 수
  let subjRowBusy = false;      // 다음 줄 시작 예약 중
  let subjLastRowAt = 0;
  let subjFinishing = false;
  let subjTimers = [];
  const cssSec = (name) => (parseFloat(getComputedStyle(subj).getPropertyValue(name)) || 0) * 1000;
  const subjLater = (fn, ms) => subjTimers.push(setTimeout(fn, ms));
  const subjClearTimers = () => { subjTimers.forEach(clearTimeout); subjTimers = []; subjRowBusy = false; };

  // 타이틀: 고정 영역 가운데까지의 거리와 처음 크기
  const subjMeasureTitle = () => {
    const range = document.createRange();
    range.selectNodeContents(subjTitle);
    const nowScale = parseFloat(subjTitle.style.getPropertyValue('--ss')) || 1;   // 지금 걸린 크기 변환을 나눠 원래 글자 폭
    const textW = (range.getBoundingClientRect().width / nowScale) || subjTitle.offsetWidth;
    subjTitle.style.setProperty('--sx', `${subjPin.clientWidth / 2 - (subjTitle.offsetLeft + subjTitle.offsetWidth / 2)}px`);
    subjTitle.style.setProperty('--sy', `${subjPin.clientHeight / 2 - (subjTitle.offsetTop + subjTitle.offsetHeight / 2)}px`);
    subjTitle.style.setProperty('--ss', Math.max(1, Math.min(SUBJ_TITLE_SCALE, (subjPin.clientWidth * 0.94) / textW)));
  };
  const subjSetClasses = () => {
    const done = subjStage === 4;
    subj.classList.toggle('is-title-in', !done && subjStage >= 1);
    subj.classList.toggle('is-title-settled', !done && subjStage >= 2);
    subj.classList.toggle('is-cards-in', !done && subjStage >= 3);
    subj.classList.toggle('is-complete', done);
  };
  const subjShowRow = (r, on) => subjRowCards[r].forEach((el) => {
    el.classList.toggle('is-row-in', on);
    if (!on) el.classList.remove('is-settled', 'is-liftable');
  });
  // 등장이 끝난 카드부터 마우스 올림 효과가 동작 (등장 중에는 끼어들지 않음)
  // .is-settled 로 애니메이션을 떼어 제자리에 놓고, 그다음 프레임에 .is-liftable → 커서가 이미 올라가 있어도 튀지 않고 부드럽게 들림
  const subjSettleCard = (el) => {
    el.classList.add('is-settled');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (el.classList.contains('is-settled')) el.classList.add('is-liftable');
    }));
  };
  subjCards.forEach((el) => el.addEventListener('animationend', (e) => {
    if (e.target === el && e.animationName === 'subj-row-in') subjSettleCard(el);
  }));
  const subjReset = () => {
    subjClearTimers();
    subjTitleReady = false;
    subjSettleWanted = false;
    subjRowsReady = false;
    subjRowsWanted = 0;
    subjRowsStarted = 0;
    subjFinishing = false;
    subjStage = 0;
    subjRowCards.forEach((_, r) => subjShowRow(r, false));
    subjSetClasses();
  };
  const subjComplete = () => {
    subjClearTimers();
    subjStage = 4;
    subjRowsStarted = subjRowCards.length;
    subjRowCards.forEach((_, r) => subjShowRow(r, true));
    subjCards.forEach(subjSettleCard);
    subjSetClasses();
  };
  // 마지막 줄이 끝나는 시각 (줄 안 마지막 칸의 시간차 + 한 줄 시간)
  const subjRowEnd = (r) => cssSec('--subj-col-gap') * (subjRowCards[r].length - 1) + cssSec('--subj-row');
  // 기준점을 지난 줄을 순서대로 시작 (밀려 있으면 SUBJ_CATCH_UP 간격으로 이어서)
  const subjPumpRows = () => {
    if (!subjRowsReady || subjFinishing || subjRowBusy || subjRowsStarted >= subjRowsWanted) return;
    const wait = subjRowsStarted ? Math.max(0, subjLastRowAt + SUBJ_CATCH_UP - performance.now()) : 0;
    subjRowBusy = true;
    subjLater(() => {
      subjRowBusy = false;
      const r = subjRowsStarted++;
      subjLastRowAt = performance.now();
      subjStage = 3;
      subjSetClasses();
      subjShowRow(r, true);
      if (subjRowsStarted === subjRowCards.length) subjLater(subjComplete, subjRowEnd(r) + 50);
      subjPumpRows();
    }, wait);
  };
  const subjSettle = () => {
    subjStage = 2;
    subjSetClasses();
    subjLater(() => { subjRowsReady = true; subjPumpRows(); }, cssSec('--subj-title-back') + cssSec('--subj-rest'));
  };
  const subjPlay = () => {
    subjMeasureTitle();
    void subj.offsetWidth;   // 잰 값을 먼저 반영한 뒤 등장 시작
    subjStage = 1;
    subjSetClasses();
    subjLater(() => {
      subjTitleReady = true;
      if (subjSettleWanted && subjStage === 1) subjSettle();
    }, cssSec('--subj-title-gap') + cssSec('--subj-title-in'));
  };
  // 고정이 풀렸는데 아직 남은 것: 남은 상태를 모두 켜고, 진행 중·대기 중 애니메이션의 남은 시간을 SUBJ_FINISH 안으로 당김
  const subjFinish = () => {
    subjFinishing = true;
    subjClearTimers();
    subjStage = 3;
    subjSetClasses();
    subjRowCards.forEach((_, r) => subjShowRow(r, true));
    subjRowsStarted = subjRowCards.length;
    subj.getAnimations({ subtree: true }).forEach((a) => {
      const left = a.effect.getComputedTiming().endTime - (a.currentTime || 0);
      if (left > SUBJ_FINISH) a.playbackRate = left / SUBJ_FINISH;
    });
    subjLater(subjComplete, SUBJ_FINISH + 50);
  };
  const subjCheck = () => {
    if (!subjLive) return;
    const box = subj.getBoundingClientRect();
    if (box.top >= window.innerHeight) { if (subjStage) subjReset(); return; } // 섹션 위쪽으로 완전히 벗어남
    if (box.bottom <= 0) { if (subjStage < 4) subjComplete(); return; }       // 화면 위로 지나감 (메뉴 이동·빠른 스크롤)
    if (subjStage === 4 || subjFinishing) return;
    const { range, scrolled } = pinMetrics(subj, subjPin);
    const p = range > 0 ? scrolled / range : 0;
    if (subjStage === 0) {
      if (p > 0.5) { subjComplete(); return; }                               // 중간 위치에서 들어옴
      if (p < SUBJ_MARK_TITLE) return;
      subjPlay();
    }
    if (p >= 1) { subjFinish(); return; }                                    // 고정 해제: 남은 것 빠르게 마무리
    if (subjStage === 1 && p >= SUBJ_MARK_SETTLE) {
      subjSettleWanted = true;
      if (subjTitleReady) subjSettle();
    }
    let wanted = 0;
    while (wanted < subjRowCards.length && p >= subjRowMark(wanted)) wanted += 1;
    if (wanted > subjRowsWanted) { subjRowsWanted = wanted; subjPumpRows(); }
  };
  // 조건이 바뀔 때(화면 크기 변화 포함): 그리드가 들어가는지 다시 보고, 지금 위치에 맞는 상태로
  const subjUpdate = () => {
    const live = subjOn && subjFits();
    if (live && !subjLive) {
      // 일반 방식에서 넘어온 경우: 등장 효과 클래스를 떼어 두 효과가 겹치지 않게
      subjTitleParts.forEach((el) => el.classList.remove('fx-up', 'is-in'));
      subjCards.forEach((el) => el.classList.remove('fx-up', 'is-in'));
    }
    const was = subjLive;
    subjLive = live;
    subj.classList.toggle('is-scrub', live);
    if (!live) { subjReset(); return; }
    if (!was) subjReset();
    subjCheck();
  };
  onScrollFrame(subjCheck);
  let subjResizeTick = false;
  window.addEventListener('resize', () => {
    if (subjResizeTick) return;
    subjResizeTick = true;
    requestAnimationFrame(() => { subjResizeTick = false; if (subjOn) subjUpdate(); });
  }, { passive: true });
  watchPinMode('(prefers-reduced-motion: no-preference)', (on) => { subjOn = on; subjUpdate(); });

  /* ---------- 열린 요소 닫기 공통 (상담 팝업 · 원장님 인사말 · 지도 말풍선) ----------
     ESC 키, 또는 inside() 바깥을 누르면 close(). 바깥 누름은 click 이 아닌 pointerdown 으로 받아서
     여는 버튼을 누른 그 클릭에 곧바로 다시 닫히지 않게 함. outside() 가 false 면 바깥 누름은 무시 */
  const onDismiss = ({ isOpen, close, inside, outside = () => true }) => {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) { e.preventDefault(); close(); }
    });
    document.addEventListener('pointerdown', (e) => {
      if (isOpen() && outside() && !inside().some((el) => el.contains(e.target))) close();
    });
  };

  /* ---------- 의료진 탭 (탭·좌우 화살표 버튼·방향키) ---------- */
  const tabs = [...document.querySelectorAll('.doc-tabs [role="tab"]')];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
  const people = [...document.querySelectorAll('.doc-person')];
  let docIndex = 0;

  const showDoctor = (i, focusTab = false) => {
    docIndex = (i + tabs.length) % tabs.length;
    tabs.forEach((t, k) => {
      const on = k === docIndex;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panels[k].hidden = !on;
      people[k].classList.toggle('is-active', on);
      people[k].setAttribute('aria-hidden', String(!on));
    });
    if (focusTab) tabs[docIndex].focus();
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => showDoctor(i)));
  document.querySelector('.doc-tabs').addEventListener('keydown', (e) => {
    const step = arrowStep(e.key);
    if (step) { e.preventDefault(); showDoctor(docIndex + step, true); }
    else if (e.key === 'Home') { e.preventDefault(); showDoctor(0, true); }
    else if (e.key === 'End') { e.preventDefault(); showDoctor(tabs.length - 1, true); }
  });
  document.querySelector('.doc-prev').addEventListener('click', () => showDoctor(docIndex - 1));
  document.querySelector('.doc-next').addEventListener('click', () => showDoctor(docIndex + 1));
  showDoctor(0);

  /* ---------- 원장님 인사말 (탭과 별개 — 의료진을 바꿔도 그대로) ----------
     넓은 화면: 사진·정보가 왼쪽으로 밀리고 오른쪽에서 패널이 들어옴 / 좁은 화면: 같은 마크업이 아코디언으로 보임
     닫기는 버튼 다시 누르기 · 패널의 X · ESC (열린 채로 탭·화살표를 쓰므로 바깥 누름으로는 닫지 않음)
     애니메이션은 CSS 전환만 사용 → 동작 줄이기 설정이면 전역 규칙으로 바로 열고 닫힘 */
  const docLayout = document.querySelector('.doc-layout');
  const greet = docLayout.querySelector('.doc-greet');
  const greetBtn = greet.querySelector('.doc-greet-btn');
  const greetTitle = greet.querySelector('.doc-greet-title');
  const greetIsOpen = () => docLayout.classList.contains('is-greet-open');
  const setGreet = (open) => {
    if (open === greetIsOpen()) return;
    docLayout.classList.toggle('is-greet-open', open);
    greetBtn.setAttribute('aria-expanded', String(open));
    greetBtn.textContent = open ? '인사말 닫기' : '원장님 인사말';
    // 열리면 패널 제목으로, 닫히면 버튼으로 포커스
    (open ? greetTitle : greetBtn).focus({ preventScroll: true });
  };
  greetBtn.addEventListener('click', () => setGreet(!greetIsOpen()));
  greet.querySelector('.doc-greet-close').addEventListener('click', () => setGreet(false));
  onDismiss({
    isOpen: greetIsOpen,
    close: () => setGreet(false),
    inside: () => [greet],
    outside: () => false,
  });

  /* ---------- 가상 지도 (끌어서 이동 · 확대/축소 · 병원 핀) ----------
     위치는 x·y(px)·z(처음 배율 = 1) 세 값뿐이고, 화면에는 .vmap-canvas 의 translate + scale 로만 반영
     · 끌기: 마우스·터치·펜 공통(Pointer Events). DRAG_START 이상 움직여야 끌기 → 그 뒤의 클릭은 핀 클릭으로 치지 않음
     · 가장자리 밖으로는 1/4 만 끌리고 되돌아옴. 놓으면 속도만큼 짧게 미끄러짐 (동작 줄이기면 바로 멈춤)
     · 확대·축소 기준점은 틀 가운데. 휠은 Ctrl/⌘ 을 누를 때만, 그냥 휠이면 안내만 띄우고 페이지는 그대로 스크롤 */
  const vmap = document.querySelector('.vmap');
  const mapStage = vmap.querySelector('.vmap-stage');
  const mapCanvas = vmap.querySelector('.vmap-canvas');
  const mapPin = vmap.querySelector('.vmap-pin');
  const mapPinBtn = vmap.querySelector('.vmap-pin-btn');
  const mapPop = vmap.querySelector('.vmap-pop');
  const mapHint = vmap.querySelector('.vmap-hint');
  const mapCtrl = vmap.querySelector('.vmap-ctrl');
  const mapIn = vmap.querySelector('.vmap-in');
  const mapOut = vmap.querySelector('.vmap-out');
  const clampNum = (v, min, max) => Math.max(min, Math.min(max, v));
  const map = { x: 0, y: 0, z: 1, w: 0, h: 0, fw: 0, fh: 0 };   // w·h = 처음 배율의 지도 크기, fw·fh = 틀 크기
  let mapGlide = 0;
  let mapMoveTimer = null;
  vmap.style.setProperty('--pin-x', `${MAP_CONFIG.pinX}%`);
  vmap.style.setProperty('--pin-y', `${MAP_CONFIG.pinY}%`);

  const mapLimit = () => {
    map.x = clampNum(map.x, map.fw - map.w * map.z, 0);
    map.y = clampNum(map.y, map.fh - map.h * map.z, 0);
  };
  const mapDraw = (animate = false) => {
    clearTimeout(mapMoveTimer);
    vmap.classList.toggle('is-moving', animate);
    if (animate) mapMoveTimer = setTimeout(() => vmap.classList.remove('is-moving'), 450);
    mapCanvas.style.transform = `translate(${map.x}px, ${map.y}px) scale(${map.z})`;
    vmap.style.setProperty('--inv', 1 / map.z);
    mapIn.setAttribute('aria-disabled', String(map.z >= MAP_CONFIG.maxZoom));
    mapOut.setAttribute('aria-disabled', String(map.z <= 1));
  };
  const mapStop = () => { cancelAnimationFrame(mapGlide); mapGlide = 0; };
  // 지도 위의 한 점(0~1 비율)이 틀 가운데에 오게
  const mapCenterOn = (rx, ry) => {
    map.x = map.fw / 2 - rx * map.w * map.z;
    map.y = map.fh / 2 - ry * map.h * map.z;
    mapLimit();
  };
  // 말풍선이 열려 있으면 틀 안에 다 보이도록 지도를 조금 옮김 (핀 끝 기준 크기로 계산)
  const mapShowPop = () => {
    if (mapPop.hidden) return;
    const gap = 12;
    const px = map.x + (MAP_CONFIG.pinX / 100) * map.w * map.z;
    const py = map.y + (MAP_CONFIG.pinY / 100) * map.h * map.z;
    const half = mapPop.offsetWidth / 2 + gap;
    const top = mapPop.offsetHeight + 54 + gap;             // 54 = 말풍선 아래 핀 높이 (CSS bottom)
    map.x += clampNum(px, half, Math.max(half, map.fw - half)) - px;
    map.y += clampNum(py, Math.min(top, map.fh - gap), map.fh - gap) - py;
    mapLimit();
  };
  const mapHome = () => { mapStop(); map.z = 1; mapCenterOn(MAP_CONFIG.pinX / 100, MAP_CONFIG.pinY / 100); };
  const mapZoom = (dir) => {
    const z = clampNum(map.z + dir * MAP_CONFIG.zoomStep, 1, MAP_CONFIG.maxZoom);
    if (z === map.z) return;
    mapStop();
    const rx = (map.fw / 2 - map.x) / (map.w * map.z);
    const ry = (map.fh / 2 - map.y) / (map.h * map.z);
    map.z = z;
    mapCenterOn(rx, ry);
    mapShowPop();
    mapDraw(true);
  };
  // 틀 크기가 바뀌면 보던 곳을 가운데에 둔 채 처음 배율을 다시 계산
  const mapResize = () => {
    const fw = vmap.clientWidth;
    const fh = vmap.clientHeight;
    if (!fw || !fh || (fw === map.fw && fh === map.fh)) return;
    const first = !map.w;
    const rx = first ? 0 : (map.fw / 2 - map.x) / (map.w * map.z);
    const ry = first ? 0 : (map.fh / 2 - map.y) / (map.h * map.z);
    mapStop();
    map.fw = fw;
    map.fh = fh;
    map.h = Math.max(fh * MAP_CONFIG.view, (fw * 1.2) / 1.5);   // 틀이 아주 넓어도 가로로 끌 여유 20%
    map.w = map.h * 1.5;
    mapCanvas.style.width = `${map.w}px`;
    if (first) mapHome(); else mapCenterOn(rx, ry);
    mapDraw();
  };
  mapResize();
  new ResizeObserver(mapResize).observe(vmap);

  // 끌기
  const mapBlockClick = guardDrag(mapStage);
  let mapPointer = null;   // { id, x, y, fromX, fromY, drag, samples }
  const mapPull = (v, min) => (v > 0 ? v / 4 : v < min ? min + (v - min) / 4 : v);
  mapStage.addEventListener('pointerdown', (e) => {
    mapBlockClick(false);
    if (mapPointer || (e.pointerType === 'mouse' && e.button !== 0) || mapPop.contains(e.target)) return;
    mapStop();
    mapPointer = { id: e.pointerId, x: e.clientX, y: e.clientY, fromX: map.x, fromY: map.y, drag: false, samples: [{ x: e.clientX, y: e.clientY, t: performance.now() }] };
  });
  mapStage.addEventListener('pointermove', (e) => {
    const p = mapPointer;
    if (!p || e.pointerId !== p.id) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!p.drag) {
      if (Math.hypot(dx, dy) < DRAG_START) return;
      p.drag = true;
      mapStage.setPointerCapture(e.pointerId);
      mapStage.classList.add('is-dragging');
    }
    p.samples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (p.samples.length > 8) p.samples.shift();
    map.x = mapPull(p.fromX + dx, map.fw - map.w * map.z);
    map.y = mapPull(p.fromY + dy, map.fh - map.h * map.z);
    mapDraw();
  });
  const mapRelease = (e) => {
    const p = mapPointer;
    if (!p || e.pointerId !== p.id) return;
    mapPointer = null;
    if (!p.drag) return;
    mapStage.classList.remove('is-dragging');
    mapBlockClick(true);
    const { x, y } = map;
    mapLimit();
    if (x !== map.x || y !== map.y) { mapDraw(true); return; }   // 가장자리 밖 → 되돌아옴
    if (reduceMotion || e.type === 'pointercancel') return;
    const v = releaseSpeed(p.samples);
    let before = performance.now();
    const glide = (now) => {
      const dt = Math.min(40, Math.max(0, now - before));
      before = now;
      map.x += v.x * dt;
      map.y += v.y * dt;
      mapLimit();
      mapDraw();
      const slow = Math.exp(-dt / 160);
      v.x *= slow;
      v.y *= slow;
      mapGlide = Math.hypot(v.x, v.y) > 0.02 ? requestAnimationFrame(glide) : 0;
    };
    if (Math.hypot(v.x, v.y) > 0.05) mapGlide = requestAnimationFrame(glide);
  };
  mapStage.addEventListener('pointerup', mapRelease);
  mapStage.addEventListener('pointercancel', mapRelease);

  // 버튼 · 키보드
  mapIn.addEventListener('click', () => mapZoom(1));
  mapOut.addEventListener('click', () => mapZoom(-1));
  vmap.querySelector('.vmap-home').addEventListener('click', () => { mapHome(); mapShowPop(); mapDraw(true); });
  mapStage.addEventListener('keydown', (e) => {
    if (e.target !== mapStage || e.ctrlKey || e.metaKey || e.altKey) return;
    const move = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[e.key];
    if (move) {
      e.preventDefault();
      mapStop();
      map.x += move[0];
      map.y += move[1];
      mapLimit();
      mapDraw(true);
    } else if (e.key === '+' || e.key === '=') { e.preventDefault(); mapZoom(1); }
    else if (e.key === '-') { e.preventDefault(); mapZoom(-1); }
  });

  // 휠: 한 칸(또는 트랙패드로 그만큼) 돌릴 때마다 한 단계
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  mapHint.textContent = `${isMac ? '⌘' : 'Ctrl'} + 스크롤로 확대할 수 있어요`;
  let mapHintTimer = null;
  let mapWheel = 0;
  vmap.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !e.metaKey) {
      mapHint.classList.add('is-on');
      clearTimeout(mapHintTimer);
      mapHintTimer = setTimeout(() => mapHint.classList.remove('is-on'), 1500);
      return;
    }
    e.preventDefault();
    mapHint.classList.remove('is-on');
    const delta = e.deltaY * (e.deltaMode === 1 ? 33 : 1);
    if (Math.sign(delta) !== Math.sign(mapWheel)) mapWheel = 0;
    mapWheel += delta;
    if (Math.abs(mapWheel) < 50) return;
    mapZoom(mapWheel < 0 ? 1 : -1);
    mapWheel = 0;
  }, { passive: false });

  // 핀 말풍선: 내용은 화면에 있는 data-info 글자를 그대로 복사
  mapPop.querySelectorAll('[data-info-from]').forEach((el) => {
    el.textContent = document.querySelector(`[data-info="${el.dataset.infoFrom}"]`).textContent.trim();
  });
  const mapSetPop = (open) => {
    if (open !== mapPop.hidden) return;
    const hadFocus = mapPop.contains(document.activeElement);
    mapPop.hidden = !open;
    mapPinBtn.setAttribute('aria-expanded', String(open));
    if (open) { mapStop(); mapShowPop(); mapDraw(true); }
    else if (hadFocus) mapPinBtn.focus({ preventScroll: true });
  };
  mapPinBtn.addEventListener('click', () => mapSetPop(mapPop.hidden));
  // 키보드로 핀에 왔는데 지도를 옮겨 둬서 안 보이면 가운데로
  mapPinBtn.addEventListener('focus', () => {
    if (!mapPinBtn.matches(':focus-visible')) return;
    const f = vmap.getBoundingClientRect();
    const b = mapPinBtn.getBoundingClientRect();
    if (b.left >= f.left && b.right <= f.right && b.top >= f.top && b.bottom <= f.bottom) return;
    mapStop();
    mapCenterOn(MAP_CONFIG.pinX / 100, MAP_CONFIG.pinY / 100);
    mapDraw(true);
  });
  onDismiss({
    isOpen: () => !mapPop.hidden,
    close: () => mapSetPop(false),
    inside: () => [mapPin, mapCtrl],
  });

  /* ---------- 오늘 요일 진료 시간 강조 ---------- */
  const day = String(new Date().getDay());
  document.querySelectorAll('.hours tr[data-days]').forEach((row) => {
    if (row.dataset.days.split(',').includes(day)) row.classList.add('is-today');
  });

  /* ---------- 상담 문의 팝업 (열기·닫기 하나로 관리) ---------- */
  const consult = document.getElementById('consult');
  const panel = consult.querySelector('.consult-panel');
  const form = document.getElementById('consult-form');
  const done = document.getElementById('consult-done');
  const background = [header, document.getElementById('main'), document.querySelector('.site-footer'), qbar];
  const FADE = 200;
  let lastTrigger = null;
  let savedScroll = 0;
  let closeTimer = null;

  const resetForm = () => {
    form.reset();
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    form.querySelectorAll('.field-error').forEach((el) => { el.textContent = ''; });
    form.hidden = false;
    done.hidden = true;
    consult.querySelector('.consult-body').scrollTop = 0;
  };
  const lockScroll = () => {
    savedScroll = window.scrollY;
    document.body.style.top = `-${savedScroll}px`;
    document.body.classList.add('is-locked');
  };
  const unlockScroll = () => {
    document.body.classList.remove('is-locked');
    document.body.style.top = '';
    const html = document.documentElement;
    html.style.scrollBehavior = 'auto'; // 부드러운 스크롤 없이 원래 위치로 바로 복귀
    window.scrollTo(0, savedScroll);
    html.style.scrollBehavior = '';
  };

  const openConsult = (trigger) => {
    if (!consult.hidden && consult.classList.contains('is-open')) return;
    clearTimeout(closeTimer);
    lastTrigger = trigger || document.activeElement;
    if (nav.classList.contains('is-open')) setMenu(false);
    resetForm();
    lockScroll();
    background.forEach((el) => el.setAttribute('inert', ''));
    consult.hidden = false;
    void consult.offsetWidth; // 페이드가 시작되도록 한 프레임 확정
    consult.classList.add('is-open');
    form.elements.name.focus();
  };
  const closeConsult = () => {
    if (consult.hidden) return;
    consult.classList.remove('is-open');
    background.forEach((el) => el.removeAttribute('inert'));
    unlockScroll();
    closeTimer = setTimeout(() => { consult.hidden = true; }, reduceMotion ? 0 : FADE);
    // 누른 버튼으로 포커스 복귀 (모바일 메뉴 안 버튼처럼 이제 안 보이면 메뉴 버튼으로)
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
    if (document.activeElement !== lastTrigger && lastTrigger && nav.contains(lastTrigger)) toggle.focus({ preventScroll: true });
    lastTrigger = null;
  };

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-consult-open]');
    if (opener) { e.preventDefault(); openConsult(opener); return; }
    if (e.target.closest('[data-consult-close]') && consult.contains(e.target)) closeConsult();
  });
  // ESC·바깥(어두운 배경) 누름 닫기는 공통 함수로
  onDismiss({
    isOpen: () => !consult.hidden && consult.classList.contains('is-open'),
    close: closeConsult,
    inside: () => [panel],
  });
  document.addEventListener('keydown', (e) => {
    if (consult.hidden || !consult.classList.contains('is-open')) return;
    if (e.key !== 'Tab') return;
    // Tab 이 팝업 안에서만 돌도록
    const items = [...panel.querySelectorAll('a[href], button, input, select, textarea, [tabindex]')]
      .filter((el) => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- 커스텀 드롭다운 공통 (상담 항목 · 통화 편한 시간) ----------
     WAI-ARIA select-only combobox: 상자(.dd-box, role=combobox) + 목록(.dd-list, role=listbox · 항목 role=option)
     · 원래 <select> 는 지우지 않고 화면에서만 숨김 → 폼 값·검증·초기화는 select 그대로, 고르면 select 값도 바뀜(change 이벤트)
     · 터치 기기(768px 이하 또는 pointer: coarse)·JS 실패는 원래 select (휴대폰 기본 선택창)
     · ESC 는 목록만 닫고 이벤트를 멈춰 상담 팝업 ESC 닫기와 겹치지 않음. 상자는 tabindex=0 이라 팝업 Tab 가두기에 그대로 포함 */
  const DD_NATIVE = window.matchMedia('(max-width: 768px), (pointer: coarse)');
  const dropdowns = [];
  let ddUid = 0;
  const svgUse = (id, cls) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', cls);
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#${id}`);
    svg.append(use);
    return svg;
  };

  const createDropdown = (select) => {
    const uid = `dd${++ddUid}`;
    const scroller = select.closest('.consult-body') || document.documentElement;   // 목록이 잘리면 안 되는 영역
    const label = document.querySelector(`label[for="${select.id}"]`);
    if (label && !label.id) label.id = `${uid}-label`;

    const wrap = document.createElement('div');
    wrap.className = 'dd';
    select.replaceWith(wrap);
    const box = document.createElement('div');
    box.className = 'dd-box';
    box.id = `${uid}-box`;
    box.setAttribute('role', 'combobox');
    box.setAttribute('aria-haspopup', 'listbox');
    box.setAttribute('aria-expanded', 'false');
    box.setAttribute('aria-controls', `${uid}-list`);
    if (label) box.setAttribute('aria-labelledby', label.id);
    const value = document.createElement('span');
    value.className = 'dd-value';
    box.append(value, svgUse('icon-chevron-down', 'dd-arrow'));
    const list = document.createElement('ul');
    list.className = 'dd-list';
    list.id = `${uid}-list`;
    list.setAttribute('role', 'listbox');
    list.tabIndex = -1;
    if (label) list.setAttribute('aria-labelledby', label.id);
    list.hidden = true;
    const options = [...select.options].map((opt, i) => {
      const li = document.createElement('li');
      li.className = 'dd-option';
      li.id = `${uid}-opt${i}`;
      li.setAttribute('role', 'option');
      const text = document.createElement('span');
      text.textContent = opt.textContent;
      li.append(text, svgUse('icon-check', 'dd-check'));
      return li;
    });
    list.append(...options);
    wrap.append(select, box, list);

    let active = -1;
    let typed = '';
    let typedTimer = null;
    const isOpen = () => !list.hidden;

    // 선택 상태를 select 값에 맞춤 (초기화·직접 변경 후에도)
    const sync = () => {
      const i = select.selectedIndex;
      value.textContent = i >= 0 ? select.options[i].textContent : '';
      options.forEach((li, k) => li.setAttribute('aria-selected', String(k === i)));
    };
    const setActive = (i) => {
      active = Math.max(0, Math.min(options.length - 1, i));
      options.forEach((li, k) => li.classList.toggle('is-active', k === active));
      box.setAttribute('aria-activedescendant', options[active].id);
      // 목록 안에서만 스크롤 (팝업 본문은 움직이지 않음)
      const li = options[active];
      if (li.offsetTop < list.scrollTop) list.scrollTop = li.offsetTop - 6;
      else if (li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = li.offsetTop + li.offsetHeight - list.clientHeight + 6;
    };
    // 아래 공간이 모자라면 위로, 그래도 모자라면 남는 높이만큼 목록 안 스크롤 → 팝업 밖으로 잘리지 않음
    const place = () => {
      const GAP = 7 + 8;
      const area = scroller === document.documentElement ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect();
      const r = box.getBoundingClientRect();
      const below = area.bottom - r.bottom - GAP;
      const above = r.top - area.top - GAP;
      list.style.setProperty('--dd-max', '1000px');
      const need = list.scrollHeight;
      const up = need > below && above > below;
      wrap.classList.toggle('is-up', up);
      list.style.setProperty('--dd-max', `${Math.max(120, Math.min(need, up ? above : below))}px`);
    };
    const open = () => {
      if (isOpen()) return;
      dropdowns.forEach((d) => d !== api && d.close());   // 다른 드롭다운은 닫기
      list.hidden = false;
      wrap.classList.add('is-open');
      box.setAttribute('aria-expanded', 'true');
      place();
      setActive(Math.max(0, select.selectedIndex));
    };
    const close = () => {
      if (!isOpen()) return;
      list.hidden = true;
      wrap.classList.remove('is-open', 'is-up');
      box.setAttribute('aria-expanded', 'false');
      box.removeAttribute('aria-activedescendant');
      options.forEach((li) => li.classList.remove('is-active'));
    };
    const choose = (i) => {
      if (select.selectedIndex !== i) {
        select.selectedIndex = i;
        select.dispatchEvent(new Event('input', { bubbles: true }));
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
      sync();
      close();
      box.focus();
    };
    // 글자 입력: 그 글자로 시작하는 다음 항목 (0.5초 안에 이어 치면 여러 글자로)
    const typeahead = (ch) => {
      clearTimeout(typedTimer);
      typedTimer = setTimeout(() => { typed = ''; }, 500);
      typed += ch.toLowerCase();
      const from = (typed.length === 1 ? active + 1 : active) || 0;
      for (let n = 0; n < options.length; n += 1) {
        const k = (Math.max(from, 0) + n) % options.length;
        if (select.options[k].textContent.trim().toLowerCase().startsWith(typed)) {
          if (!isOpen()) open();
          setActive(k);
          return;
        }
      }
    };

    box.addEventListener('click', () => (isOpen() ? close() : open()));
    box.addEventListener('keydown', (e) => {
      const { key } = e;
      if (key === 'Tab') { if (isOpen()) close(); return; }   // 기본 Tab 이동은 그대로
      if (key === 'Escape') {
        if (!isOpen()) return;                                 // 닫혀 있으면 팝업 ESC 로 넘김
        e.preventDefault();
        e.stopPropagation();                                   // 목록만 닫기 (팝업은 그대로)
        close();
        return;
      }
      if (!isOpen()) {
        if (key === 'Enter' || key === ' ' || key === 'ArrowDown' || key === 'ArrowUp') { e.preventDefault(); open(); return; }
      } else if (key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); return; }
      else if (key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); return; }
      else if (key === 'Home') { e.preventDefault(); setActive(0); return; }
      else if (key === 'End') { e.preventDefault(); setActive(options.length - 1); return; }
      else if (key === 'Enter' || (key === ' ' && !typed)) { e.preventDefault(); choose(active); return; }
      if (key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); typeahead(key); }
    });
    // 항목: 누르는 순간 상자 포커스를 잃지 않게, 떼면 선택
    list.addEventListener('pointerdown', (e) => e.preventDefault());
    list.addEventListener('click', (e) => {
      const li = e.target.closest('.dd-option');
      if (li) choose(options.indexOf(li));
    });
    list.addEventListener('pointermove', (e) => {
      const li = e.target.closest('.dd-option');
      if (li && options.indexOf(li) !== active) setActive(options.indexOf(li));
    });
    box.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== box) close(); }, 0));
    // 팝업 본문이 스크롤되면 목록 위치가 어긋나므로 닫기
    if (scroller !== document.documentElement) scroller.addEventListener('scroll', close, { passive: true });

    // 원래 select 와 연결: 값 변경·초기화·검증 표시·포커스 이동
    select.addEventListener('change', sync);
    select.form?.addEventListener('reset', () => setTimeout(() => { close(); sync(); }, 0));   // reset 은 값이 바뀌기 전에 발생
    new MutationObserver(() => {
      ['aria-invalid', 'aria-describedby', 'aria-required'].forEach((name) => {
        if (select.hasAttribute(name)) box.setAttribute(name, select.getAttribute(name));
        else box.removeAttribute(name);
      });
    }).observe(select, { attributes: true, attributeFilter: ['aria-invalid', 'aria-describedby', 'aria-required'] });
    if (select.required) box.setAttribute('aria-required', 'true');
    // 검증 실패로 select 에 포커스가 가거나 라벨을 누르면 커스텀 상자로
    select.addEventListener('focus', () => { if (wrap.classList.contains('is-custom')) box.focus(); });
    label?.addEventListener('click', (e) => {
      if (!wrap.classList.contains('is-custom')) return;
      e.preventDefault();
      box.focus();
    });

    // 커스텀 ↔ 원래 select 전환 (터치 기기·좁은 화면은 원래 select)
    const setMode = (native) => {
      close();
      wrap.classList.toggle('is-custom', !native);
      box.tabIndex = native ? -1 : 0;
      box.hidden = native;
      if (native) { select.removeAttribute('tabindex'); select.removeAttribute('aria-hidden'); }
      else { select.tabIndex = -1; select.setAttribute('aria-hidden', 'true'); }
    };
    const api = { close, contains: (el) => wrap.contains(el) };
    dropdowns.push(api);
    sync();
    setMode(DD_NATIVE.matches);
    DD_NATIVE.addEventListener('change', () => setMode(DD_NATIVE.matches));
    return api;
  };
  form.querySelectorAll('select').forEach(createDropdown);
  // 바깥을 누르면 열린 목록 닫기
  document.addEventListener('pointerdown', (e) => {
    dropdowns.forEach((d) => { if (!d.contains(e.target)) d.close(); });
  });

  /* Lucian UX/UI Prompt #009 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#009 */
  /* ---------- 상담 버튼 (글자 굴림 버튼) ----------
     · 버튼 문구를 글자 단위로 나눔 (JS 가 실패하면 HTML 에 적힌 문구가 그대로 보임)
     · 팝업 열기·닫기·포커스 복귀는 위의 기존 코드가 처리하고, 여기서는 팝업의 is-open 만 읽어
       aria-expanded 와 색 채움(.is-filled, 누른 버튼만)을 맞춤 */
  const initConsultButtons = () => {
    const buttons = [...document.querySelectorAll('.u009-btn[data-consult-open]')];
    let pressed = null;

    buttons.forEach((btn) => {
      const word = btn.querySelector('.u009-word');
      const label = word.textContent.trim();
      const face = document.createElement('span');
      face.className = 'u009-face';
      Array.from(label).forEach((ch, i) => {
        const c = ch === ' ' ? ' ' : ch;
        const s = document.createElement('span');
        s.textContent = c;
        s.dataset.c = c; // ::after 로 같은 글자를 아래에 하나 더 → 올리면 차례로 굴러 올라감
        s.style.setProperty('--i', i);
        face.append(s);
      });
      const sr = document.createElement('span');
      sr.className = 'u009-sr';
      sr.textContent = label; // 화면 낭독기는 쪼갠 글자 대신 이 문구를 읽음
      word.replaceChildren(face);
      word.setAttribute('aria-hidden', 'true');
      word.after(sr);
      // 기존 문서 클릭 처리(팝업 열기)보다 먼저 실행 → 어떤 버튼을 눌렀는지만 기억
      btn.addEventListener('click', () => { pressed = btn; });
    });

    // aria-expanded 는 팝업을 여는 모든 버튼(퀵바 상담문의 포함)에, 색 채움은 글자 굴림 버튼에만
    const openers = [...document.querySelectorAll('[data-consult-open]')];
    new MutationObserver(() => {
      const open = consult.classList.contains('is-open');
      openers.forEach((btn) => btn.setAttribute('aria-expanded', String(open)));
      buttons.forEach((btn) => {
        btn.classList.toggle('is-filled', open && btn === pressed);
      });
      if (!open) pressed = null;
    }).observe(consult, { attributes: true, attributeFilter: ['class'] });
  };
  initConsultButtons();

  /* ---------- 문의 폼 (포트폴리오용 데모: 전송하지 않음) ---------- */
  const phone = form.elements.phone;

  phone.addEventListener('input', () => {
    const d = phone.value.replace(/\D/g, '').slice(0, 11);
    phone.value = d.length < 4 ? d
      : d.length < 8 ? `${d.slice(0, 3)}-${d.slice(3)}`
      : `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}`;
  });

  const rules = {
    name: (v) => (v.trim() ? '' : '이름을 입력해 주세요.'),
    phone: (v) => (/^01\d-?\d{3,4}-?\d{4}$/.test(v) ? '' : '휴대전화 번호를 정확히 입력해 주세요.'),
    agree: (_, el) => (el.checked ? '' : '개인정보 수집·이용에 동의해 주세요.'),
  };
  const check = (key) => {
    const el = form.elements[key];
    const msg = rules[key](el.value, el);
    el.setAttribute('aria-invalid', String(Boolean(msg)));
    const err = document.getElementById(`e-${key}`);
    err.textContent = msg;
    el.setAttribute('aria-describedby', err.id);
    return !msg;
  };
  Object.keys(rules).forEach((key) => {
    form.elements[key].addEventListener(key === 'agree' ? 'change' : 'blur', () => check(key));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (form.elements.website.value) return; // 허니팟에 값이 있으면 봇으로 보고 무시
    const invalid = Object.keys(rules).filter((key) => !check(key));
    if (invalid.length) { form.elements[invalid[0]].focus(); return; }

    // 데모: 전송 없이 팝업 안에서 완료 메시지로 전환
    form.hidden = true;
    done.hidden = false;
    document.getElementById('consult-done-title').focus();
  });
})();
