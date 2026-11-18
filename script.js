/* ============================================================
   交互增强脚本
   1) 项目筛选（原有逻辑，保留）
   2) js-ready 标记：无 JS 时内容始终可见（渐进增强）
   3) 滚动入场：IntersectionObserver + 交错延迟
   4) 数字滚动计数
   5) 阅读进度条
   ============================================================ */

/* ---------- 1. 项目筛选 ---------- */
const filters = document.querySelectorAll('.filter');
const projects = document.querySelectorAll('.project-card');
filters.forEach(button => button.addEventListener('click', () => {
  const selected = button.dataset.filter;
  filters.forEach(item => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  projects.forEach(card => { card.hidden = selected !== 'all' && card.dataset.category !== selected; });
}));

/* ---------- 2~5. 增强逻辑 ---------- */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  // 2) 标记 JS 可用：CSS 中的入场初始态仅在 .js-ready 下生效
  root.classList.add('js-ready');
  if (reduceMotion) return; // 减少动效偏好下，不做任何入场/计数动画

  /* ---------- 3. 滚动入场 ---------- */
  // 为内容块注入 reveal 及交错序号（同组内递增）
  const groups = [
    '.section-heading',
    '.filter-bar',
    '.project-grid > .project-card',
    '.principles > div',
    '.case-list > article',
    '.about-inner > div',
    '.deep-title'
  ];
  groups.forEach(selector => {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.classList.add('reveal');
      // 每组前 6 个交错，其余不延迟
      el.dataset.d = String(Math.min(i, 5) % 6 + (i >= 6 ? 0 : 0));
      if (i > 5) el.dataset.d = '0';
    });
  });

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- 4. 数字滚动计数 ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const runCount = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const pad = (el.textContent || '').trim().length; // 保留前导零位数
    const dur = 1100;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      const val = Math.round(target * eased);
      el.textContent = String(val).padStart(pad, '0');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const countIO = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { runCount(entry.target); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(el => countIO.observe(el));
  } else {
    counters.forEach(runCount);
  }

  /* ---------- 5. 阅读进度条 ---------- */
  const bar = document.querySelector('.read-progress');
  if (bar) {
    let ticking = false;
    const update = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const pct = height > 0 ? (scrollTop / height) * 100 : 0;
      bar.style.width = pct + '%';
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }
})();
