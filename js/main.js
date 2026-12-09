(() => {
  'use strict';
  document.documentElement.classList.add('js');

  /* ---------- 이미지 자리표시: images/ 에 파일이 있으면 자동으로 채움 ---------- */
  document.querySelectorAll('.ph[data-file]').forEach((el) => {
    const name = el.dataset.file.split(' ')[0];
    if (!/\.(webp|jpe?g|png|avif)$/i.test(name)) return;
    const src = `images/${name}`;
    const img = new Image();
    img.onload = () => {
      el.style.backgroundImage = `url("${src}")`;
      el.classList.add('has-image');
    };
    img.src = src;
  });

  /* ---------- 헤더 그림자 ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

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
  window.matchMedia('(min-width: 861px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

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

  /* ---------- 스크롤 등장 ---------- */
  const reveal = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 80}ms`;
    reveal.observe(el);
  });

  /* ---------- 오늘 진료 시간 ---------- */
  const day = new Date().getDay();
  const row = document.querySelector(`.hours tr[data-days*="${day}"]`);
  if (row) {
    row.classList.add('is-today');
    const text = row.querySelector('td').firstChild.textContent.trim();
    document.getElementById('today-hours').textContent = text;
  }

  /* ---------- 문의 폼 (포트폴리오용 데모: 전송하지 않음) ---------- */
  const form = document.getElementById('contact-form');
  const modal = document.getElementById('demo-modal');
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

    if (typeof modal.showModal === 'function') modal.showModal();
    else window.alert('포트폴리오용 데모 폼입니다.');
    form.reset();
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  });
})();
