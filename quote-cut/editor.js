// Page chrome for 10. The preset editor uses only cut.js and cut.css.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const field = name => byId('lf-qc-' + name);
  const icon = path => '<svg aria-hidden="true" viewBox="0 0 24 24" class="icon"><path d="' + path + '"/></svg>';
  const screen = document.documentElement;
  const media = matchMedia('(prefers-color-scheme: dark)');
  const theme = byId('qc-theme');
  const syncTheme = () => {
    const dark = screen.dataset.theme ? screen.dataset.theme === 'dark' : media.matches;
    const label = dark ? '라이트 모드' : '다크 모드';
    theme.querySelector('span').textContent = label;
    theme.setAttribute('aria-label', label + '로 전환');
    theme.title = label + '로 전환';
    document.querySelector('meta[name=theme-color]').content = dark ? '#1b1922' : '#f2efe8';
    return dark;
  };
  theme.onclick = () => {
    screen.dataset.theme = syncTheme() ? 'light' : 'dark';
    try { localStorage.setItem('logstudio.quote.screen', screen.dataset.theme); } catch {}
    syncTheme();
  };
  syncTheme();
  media.addEventListener?.('change', syncTheme);

  // Keep the native document history. Switching controls never adds a navigation step.
  LogCut.open({ mount: byId('editor') });
  const shell = document.querySelector('.qc-shell');
  const panel = shell.querySelector('.qc-panel');
  const scroll = panel.querySelector('.qc-scroll');
  panel.querySelector('header').remove();
  shell.prepend(byId('preview').content.cloneNode(true));
  shell.querySelector('.proof').append(field('stage'));

  // Move the original inputs, preserving their listeners, values and image checks.
  const parts = byId('sections').content.cloneNode(true);
  const styles = field('styles');
  const variants = field('variant-row');
  parts.querySelector('.collection').append(styles, variants);
  parts.querySelector('#pane-words').append(
    field('masthead-wrap'), field('seal-wrap'),
    field('quote').closest('label'), field('subquote').closest('label'), scroll.querySelector('.qc-pair')
  );
  parts.querySelector('#pane-photo').append(field('image-section'));
  parts.querySelector('#pane-decor').append(field('color-section'), field('stamp-section'));
  parts.querySelector('#pane-design').append(field('json-bar'), field('json-import-box'));
  scroll.replaceChildren(parts);
  field('quote').placeholder = '기억하고 싶은 대사를 입력하세요.';
  field('subquote').placeholder = '원문이나 짧은 설명을 덧붙여 보세요.';
  field('speaker').placeholder = '이름 또는 출처';
  field('export-btn').insertAdjacentHTML('afterbegin', icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5'));
  field('local').insertAdjacentHTML('afterbegin', icon('M12 16V4m-5 5 5-5 5 5M4 15v5h16v-5'));
  const urlLabel = document.createElement('label');
  urlLabel.htmlFor = field('url').id;
  urlLabel.textContent = '사진 주소';
  field('url').before(urlLabel);
  field('url').placeholder = 'https://…';
  styles.setAttribute('role','group');
  styles.setAttribute('aria-label','템플릿');
  variants.setAttribute('role','group');
  variants.setAttribute('aria-label','세부 양식');

  const tabs = [...panel.querySelectorAll('[role=tab]')];
  function switchTab(name, focus = false) {
    for (const tab of tabs) {
      const active = tab.dataset.tab === name;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      byId('pane-' + tab.dataset.tab).hidden = !active;
      if (active && focus) tab.focus({ preventScroll: true });
    }
    // Preserve access to the template strip when it was already visible.
    scroll.scrollTop = Math.min(scroll.scrollTop, scroll.querySelector('.tabs').offsetTop);
  }
  for (const [i, tab] of tabs.entries()) {
    const name = tab.dataset.tab;
    tab.id = 'tab-' + name;
    tab.setAttribute('aria-controls','pane-' + name);
    byId('pane-' + name).setAttribute('aria-labelledby',tab.id);
    tab.onclick = () => switchTab(name);
    tab.onkeydown = e => {
      const n = tabs.length;
      const next = { ArrowLeft: (i+n-1)%n, ArrowRight: (i+1)%n, Home: 0, End: n-1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      switchTab(tabs[next].dataset.tab, true);
    };
  }
  switchTab('words');
  function selected(node) { return node.querySelector('[aria-pressed=true]'); }
  function updateFormat() {
    const style = selected(styles);
    const variant = selected(variants);
    byId('qc-format').textContent = [style?.textContent,variant?.textContent].filter(Boolean).join('  /  ');
    byId('no-photo').hidden = !field('image-section').hidden;
    variants.classList.toggle('ticket-options',style === styles.firstElementChild);
  }
  // The renderer replaces these two groups when a template is (re)selected.
  new MutationObserver(updateFormat).observe(styles, { childList: true });
  updateFormat();
  for (const group of [styles,variants,field('stamps')]) {
    group.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn || e.detail || document.activeElement !== btn) return;
      requestAnimationFrame(() => {
        if (!btn.isConnected && document.activeElement === document.body)
          selected(group)?.focus({ preventScroll: true });
      });
    }, true);
  }
  // The shared address validator tries to focus the URL field on a pending/invalid save.
  const addressPending = () => !!field('image-section').querySelector('.ls-url-preview');
  const clearAddress = document.createElement('button');
  clearAddress.type = 'button';
  clearAddress.textContent = '이전 템플릿의 사진과 주소 비우기';
  clearAddress.onclick = () => {
    field('clear').click();
    byId('tab-photo').focus();
  };
  byId('no-photo').after(clearAddress);
  const updateAddress = () => { clearAddress.hidden = !field('image-section').hidden || !addressPending(); };
  new MutationObserver(updateAddress).observe(field('image-section'), {
    childList: true, attributes: true, attributeFilter: ['hidden']
  });
  updateAddress();
  field('export-btn').addEventListener('click', () => {
    if (addressPending()) {
      switchTab('photo');
      if (!clearAddress.hidden) clearAddress.focus();
    }
  }, true);

  // On phones whose keyboard overlays the layout, give the scroll area the visible height.
  const viewport = window.visualViewport;
  if (viewport) {
    const resize = () => {
      const editing = document.activeElement?.matches('input:not([type=range]):not([type=color]),textarea');
      const overlay = editing && viewport.scale === 1 && window.innerHeight - viewport.height > 100;
      if (overlay) screen.style.setProperty('--visible', viewport.height + 'px');
      else screen.style.removeProperty('--visible');
      screen.classList.toggle('typing', !!overlay);
      if (editing && (overlay || viewport.height < 520))
        requestAnimationFrame(() => document.activeElement?.scrollIntoView({block:'nearest'}));
    };
    viewport.addEventListener('resize', resize);
    document.addEventListener('focusin',resize);
    document.addEventListener('focusout',() => requestAnimationFrame(resize));
  }
})();
