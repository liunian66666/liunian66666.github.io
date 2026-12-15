const main = document.querySelector('main');
const selected = projects.findIndex(project => project.id === document.body.dataset.project);

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}
function link(text, href, className) {
  const node = element('a', text, className);
  node.href = href;
  return node;
}
function hero(label, title, intro, project = false) {
  const header = element('section', '', project ? 'hero project-hero' : 'hero');
  header.append(element('p', label, 'eyebrow'), element('h1', title), element('p', intro));
  return header;
}

async function renderProject(index) {
  const project = projects[index];
  document.title = project.title + ' · 曹浩冉';
  main.append(hero(project.verb, project.title, project.intro, true));
  const mode = element('p', project.recorded ? '历史实测回放 · 2026-10-26' : '预置示例 · 页面内模拟', 'demo-mode');
  main.append(mode);

  let steps = project.steps;
  if (project.recorded) {
    try {
      const response = await fetch('../../deepeye-sql/cases.json');
      if (!response.ok) throw new Error('case load failed');
      const { cases } = await response.json();
      const record = cases[0];
      steps = [
        {title:'载入问题',text:record.question},
        {title:'查看指标口径',text:record.database + ' · ' + record.evidence},
        {title:'查看 SQL 生成与修订',text:'生成 ' + record.stage_seconds.sql_generation + ' 秒 · 修订 ' + record.stage_seconds.sql_revision + ' 秒',code:'生成 SQL\n' + record.artifacts.generated_sql + '\n\n修订 SQL\n' + record.artifacts.revised_sql},
        {title:'查看最终查询',code:record.artifacts.final_sql},
        {title:'读取保存的结果',text:'结果值：' + record.rows[0][0] + '。本次运行共 ' + record.elapsed_seconds + ' 秒，使用 ' + record.usage.total_tokens.toLocaleString('zh-CN') + ' tokens。'}
      ];
    } catch {
      mode.textContent = '历史记录暂时无法载入，可打开完整历史回放。';
    }
  }

  if (steps) mountPlayback(project, steps);
  if (project.evidence) main.append(element('p', project.evidence, 'supporting'));
  if (project.source) {
    const source = element('p', '', 'supporting');
    source.append(link(project.sourceLabel + ' ↗', project.source));
    main.append(source);
  }
  const nav = element('nav', '', 'page-nav');
  nav.setAttribute('aria-label', '切换项目');
  if (index > 0) nav.append(link('← ' + projects[index - 1].title, '../' + projects[index - 1].id + '/'));
  if (index + 1 < projects.length) nav.append(link(projects[index + 1].title + ' →', '../' + projects[index + 1].id + '/'));
  main.append(nav);
}

function mountPlayback(project, steps) {
  let variant = 0;
  let visible = 1;
  let timer = null;
  const rail = element('ol', '', 'rail');
  const controls = element('div', '', 'controls');
  const playback = element('button', '播放演示', 'primary');
  const next = element('button', '下一步 ↓');
  const restart = element('button', '重置');
  const status = element('output');
  status.setAttribute('aria-live', 'polite');
  controls.append(playback, next, restart, status);
  const variantButtons = [];

  if (project.variants) {
    const options = element('fieldset', '', 'options');
    options.append(element('legend', '选择流程分支'));
    project.variants.forEach((label, index) => {
      const button = element('button', label);
      button.addEventListener('click', () => {
        if (index === variant) return;
        stop();
        variant = index;
        visible = 1;
        renderSteps();
      });
      variantButtons.push(button);
      options.append(button);
    });
    main.append(options);
  }
  main.append(controls, rail);

  function stop() {
    window.clearInterval(timer);
    timer = null;
    playback.textContent = '播放演示';
  }
  function renderSteps(scroll = false) {
    rail.replaceChildren();
    variantButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === variant)));
    steps.slice(0, visible).forEach((step, index) => {
      const current = index === visible - 1;
      const item = element('li', '', current ? 'node active current' : 'node active');
      const box = element('section', '', 'step');
      box.append(element('h2', step.title));
      const detail = Array.isArray(step.text) ? step.text[variant] : step.text;
      if (detail) box.append(element('p', detail));
      if (step.code) box.append(element('pre', step.code));
      if (step.branches) {
        const branches = element('div', '', 'branches');
        step.branches.forEach(([title, content]) => {
          const branch = element('div', '', 'branch');
          branch.append(element('strong', title), element('p', content));
          branches.append(branch);
        });
        box.append(branches);
      }
      item.append(box);
      rail.append(item);
    });
    next.disabled = visible === steps.length;
    playback.disabled = visible === steps.length;
    rail.style.setProperty('--fill', '100%');
    status.textContent = '已展开 ' + visible + ' / ' + steps.length + ' 步';
    if (scroll) rail.lastElementChild.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest'});
  }
  function advance() {
    if (visible >= steps.length) return;
    visible += 1;
    if (visible === steps.length) stop();
    renderSteps(true);
  }
  playback.addEventListener('click', () => {
    if (timer !== null) {
      stop();
      return;
    }
    playback.textContent = '暂停播放';
    timer = window.setInterval(advance, 1800);
    advance();
  });
  next.addEventListener('click', () => { stop(); advance(); });
  restart.addEventListener('click', () => { stop(); visible = 1; renderSteps(); });
  renderSteps();
}

if (selected >= 0) renderProject(selected);
