window.PMPlus = (() => {
  'use strict';
  const R = PlusRender,
    C = LogCut,
    e = PM.esc;
  const btn = (label, action, v = '', on = false) =>
    `<button type="button" data-do="${action}" data-v="${e(v)}" class="${on ? 'on' : ''}">${e(label)}</button>`;
  const row = (...x) => '<div class="px-flex">' + x.join('') + '</div>';
  const box = (...x) => '<div class="px-box">' + x.join('') + '</div>';
  const grid = (...x) => '<div class="px-grid">' + x.join('') + '</div>';
  const h = (t) => '<h3>' + e(t) + '</h3>',
    note = (t) => '<p>' + e(t) + '</p>';
  const check = (id, label, val) =>
    `<label><input type="checkbox" id="px-${id}" ${val ? 'checked' : ''}> ${e(label)}</label>`;
  const field = (id, label, val = '', type = 'text', extra = '') =>
    `<label>${e(label)}<input id="px-${id}" type="${type}" value="${e(val)}" ${extra}></label>`;
  const area = (id, label, val = '', n = 3) =>
    `<label>${e(label)}<textarea rows="${n}" id="px-${id}">${e(val)}</textarea></label>`;
  const select = (id, label, val, list) =>
    `<label>${e(label)}<select id="px-${id}">${list.map(([k, t]) => `<option value="${k}" ${k === String(val) ? 'selected' : ''}>${e(t)}</option>`).join('')}</select></label>`;
  const pic = (src, alt = '이미지') =>
    PM.url(src, true) ? `<img loading="lazy" alt="${e(alt)}" src="${e(src)}">` : '';
  const file = (id, label, multiple = false, accept = 'image/png,image/jpeg,image/webp,image/gif') =>
    field(id, label, '', 'file', `accept="${accept}" ${multiple ? 'multiple' : ''}`);
  const rgb = (v, d = '#8888cc') => (/^#[a-f0-9]{6}$/i.test(v) ? v : d);
  const err = (t) => {
    throw Error(t);
  };
  // Also serialized into the sandboxed inline editor. Keep this self-contained.
  async function pastePicture(event, field, notify, prepareRecovery) {
    const files = [...(event.clipboardData?.files || [])].filter((f) => f.type.startsWith('image/'));
    if (!files.length || event.defaultPrevented || field.readOnly || field.disabled) return;
    // A copied table or text selection may also have a PNG representation.
    // Preserve the textarea's native plain-text paste, selection and undo behavior.
    if (event.clipboardData.getData('text/plain').trim()) return;
    event.preventDefault();
    event.stopPropagation();
    const old = field.value;
    // Never overwrite selected manuscript text when inserting an image.
    let at = field.selectionEnd;
    // A cursor inside an existing image tag must not split its data URL.
    const begin = old.lastIndexOf('\n', at - 1) + 1;
    const end = old.indexOf('\n', at);
    if (at > begin && /^\s*\[IMG(?:\s|:)/i.test(old.slice(begin, end < 0 ? undefined : end)))
      at = end < 0 ? old.length : end;
    if (files.some((f) => !/^image\/(png|jpeg|webp|gif)$/i.test(f.type)))
      return notify('PNG, JPG, WebP, GIF 이미지를 붙여넣어 주세요.');
    if (files.some((f) => f.size > 10 * 1024 * 1024))
      return notify('사진 한 장당 10MB까지 붙여넣을 수 있어요.');
    const tags = [];
    try {
      for (const file of files) {
        const src = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reader.onabort = reject;
          reader.readAsDataURL(file);
        });
        const image = new Image();
        image.src = src;
        await image.decode();
        tags.push('[IMG ' + src + ' @100]');
      }
    } catch {
      return notify('사진을 읽지 못했어요. 이미지 파일을 확인해 주세요.');
    }
    if (prepareRecovery && field.isConnected && old === field.value)
      await prepareRecovery(tags);
    if (!field.isConnected || old !== field.value)
      return notify('편집 중에 원고가 바뀌었어요. 다시 붙여넣어 주세요.');
    const before = at && old[at - 1] !== '\n' ? '\n' : '';
    const after = at < old.length && old[at] !== '\n' ? '\n' : '';
    const text = before + tags.join('\n') + after;
    // Native insertion participates in the same undo stack as keyboard input.
    // Check focus in the editor's own root (main document, iframe or shadow DOM).
    const root = field.getRootNode();
    if (root.activeElement === field) {
      field.setSelectionRange(at, at);
      try {
        field.ownerDocument.execCommand('insertText', false, text);
      } catch {
        // Some engines expose the command but do not implement it for textareas.
      }
      if (field.value !== old) return;
    }
    if (!field.isConnected || field.value !== old) return;
    field.setRangeText(text, at, at, 'end');
    field.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function open({ log: l, logs, save, render, toast, showStyle }, start) {
    const dlg = document.createElement('dialog');
    dlg.id = 'pm-plus';
    dlg.setAttribute('aria-label', '로그 편집 및 발췌');
    const names = {
      text: '원고',
      media: '갤러리',
      banner: '배너',
      style: '꾸미기',
      rules: '규칙',
      excerpt: '발췌',
      out: '내보내기',
    };
    let shown = [],
      tab = start === 'publish' ? 'out' : 'text',
      x = l.plus || {},
      all = R.rows(l),
      active = all.find((r) => r.line.trim()) || all[0],
      selected = new Set(),
      filter = '',
      search = '',
      mobile = false,
      changed = false,
      g = [],
      index = -1,
      category = 'all',
      other = false,
      query = '',
      bannerDraft,
      edit = true,
      pages = [],
      code = [],
      urls = [],
      target = null,
      locked = false,
      history = [],
      future = [],
      showLimit = 100;
    const el = (id) => dlg.querySelector('#px-' + id),
      val = (id) => el(id)?.value || '',
      on = (id) => !!el(id)?.checked;
    const noMatch='일치 0개 · 규칙은 저장했지만 숨긴 내용은 없어요. 양식과 범위를 확인하세요.';
    const tell = (t) => {
      if (el('note')) {
        el('note').classList.toggle('px-no-match', t===noMatch);
        el('note').textContent = t;
      }
      else toast(t);
    };
    // Dialog-local drafts must never become project data until their own Apply action.
    const drafts = new Map(),
      initial = new WeakMap();
    function draftKey(n) {
      if (!n.id?.startsWith('px-') || n.readOnly || n.type === 'file') return '';
      const id = n.id.slice(3);
      if (['recent','find'].includes(id)) return '';
      let group;
      if (tab === 'rules')
        group = { alias: 'alias', noise: 'noise', 'noise-scope':'noise', 'easy-scope':'easy', rules: 'regex', dual: 'dual', original: 'dual', pairing: 'dual', sample:'easy', pattern:'easy', effect:'easy', replacement:'easy' }[id];
      if (
        tab === 'text' &&
        /^(title|subtitle|scene-title|archive|prompt|model|credits|person\d+|desc\d+)$/.test(id)
      )
        group = 'meta';
      if (tab === 'media' && id === 'url') group = 'url';
      if (tab === 'style')
        group = id === 'name' ? 'store' : ['paper', 'ink', 'accent'].includes(id) ? 'color' : 'decorate';
      if (tab === 'banner') group = 'banner';
      if (!group) return '';
      const scene = ['scene-title', 'original', 'pairing'].includes(id) ? active?.s?.id || '' : '';
      return [group, id, scene].join(':');
    }
    const draftValue = (n) => (n.type === 'checkbox' ? n.checked : n.value);
    function remember(n) {
      const key = draftKey(n);
      if (!key) return;
      const value = draftValue(n);
      if (value === initial.get(n)) drafts.delete(key);
      else drafts.set(key, { tab, value });
    }
    function applied(group) {
      for (const key of drafts.keys()) {
        const [kind, , ...parts] = key.split(':');
        const scene = parts.join(':');
        if (group === kind && (!scene || scene === active?.s?.id)) drafts.delete(key);
      }
    }
    function restoreDrafts() {
      for (const n of host.querySelectorAll('input,select,textarea')) {
        const key = draftKey(n);
        if (!key) continue;
        initial.set(n, draftValue(n));
        const draft = drafts.get(key);
        if (!draft) continue;
        if (n.type === 'checkbox') n.checked = draft.value;
        else n.value = draft.value;
      }
    }
    function allowClose() {
      const tabs = [...new Set([...drafts.values()].map((d) => names[d.tab]))];
      const line = el('line');
      if (line && active && line.value !== active.line && !tabs.includes(names.text))
        tabs.unshift(names.text);
      return (
        !tabs.length ||
        confirm(
          tabs.join(', ') +
            ' 탭에 아직 적용하지 않은 입력이 있어요. 버리고 닫을까요? 취소하면 편집을 계속할 수 있어요.',
        )
      );
    }
    function theme() {
      const a = R.mono(l) ? l.simpleLog?.style : null;
      return {
        accent: rgb(a?.acc || l.style.accent),
        text: rgb(a?.ink || l.style.ink, '#2a2833'),
        card: rgb((a?.bgMode === 'solid' ? a.solidBg : a?.paperA) || l.style.paper, '#faf9f7'),
        italic: '#746e76',
      };
    }
    const cleanup = () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls = [];
    };
    function dataChanged() {
      changed = true;
      l.plus = x;
      if (R.mono(l)) {
        PMSimple.enter(l);
        for (const a of l.simpleLog.logs) {
          if (l.scenes.find((t) => t.id === a.pmScene)?.hidden) a.hidden = true;
          else delete a.hidden;
        }
      }
      const key = active?.key;
      all = R.rows(l);
      active = all.find((r) => r.key === key) || all[0];
      save();
      code = [];
      pages = [];
      cleanup();
    }
    function commit(msg = '적용했어요. 원고와 설정은 자동 저장됩니다.') {
      dataChanged();
      if (dlg.open) {
        panel();
        view();
        tell(msg);
      } else {
        render();
        toast(msg);
      }
    }
    function record(s) {
      history.push([s, s.body, s.parallel, active?.key, s.plusEdited, s.parallelMode, s.parallelSlots]);
      if (history.length > 25) history.shift();
      future.length = 0;
    }
    function undo(a, b) {
      const redo = a === future;
      if (!a.length)
        return tell(redo ? '다시 실행할 원고 편집이 없어요.' : '이 탭에서 되돌릴 원고 편집이 없어요.');
      const [s, body, parallel, k, edits, mode, slots] = a.pop();
      b.push([s, s.body, s.parallel, active?.key, s.plusEdited, s.parallelMode, s.parallelSlots]);
      s.body = body;
      s.parallel = parallel;
      if (mode === undefined) delete s.parallelMode;
      else s.parallelMode = mode;
      if (slots === undefined) delete s.parallelSlots;
      else s.parallelSlots = slots;
      s.plusEdited = edits;
      resetAnchor();
      selected.clear();
      active = { key: k };
      commit(redo ? '원고 변경을 다시 실행했어요.' : '원고 변경을 되돌렸어요.');
    }
    function rememberSlots(s, body, original) {
      if (body > original) s.parallelSlots = { body, original };
      else delete s.parallelSlots;
    }
    function replaceLine(next, insert = false, ref = active) {
      if (!ref) return err('편집할 장면을 선택하세요.');
      let { s, i, line } = ref,
        t = R.lines(s.body),
        sep = s.body.match(/\r\n?|\n/)?.[0] || '\n';
      if (t[i] !== line) err('원고가 변경됐어요. 해당 줄을 다시 선택하세요.');
      record(s);
      const at = i + (insert ? 1 : 0),
        count = insert ? 0 : 1,
        parts = R.lines(next);
      const orig = R.lines(s.parallel);
      if (s.parallel && parts.length !== count && R.pairingMode(t, orig, l, s.parallelMode, s.parallelSlots) === 'rows') {
        // A trailing blank in the body may have no physical slot in the original yet.
        while (orig.length < at + count) orig.push('');
        const textAt = R.photo(parts[0], l)
          ? Math.max(0, parts.findIndex((v) => v.trim() && !R.photo(v, l)))
          : 0;
        orig.splice(at, count, ...parts.map((_, j) => (j === textAt && !insert ? orig[at] : '')));
        s.parallel = orig.join(s.parallel.match(/\r\n?|\n/)?.[0] || sep);
        if (s.parallelMode === 'rows') rememberSlots(s, t.length + parts.length - count, orig.length);
      }
      t.splice(at, count, ...parts);
      s.body = t.join(sep);
      const changedLines = new Set(
        (s.plusEdited || []).map((j) => (j >= at + count ? j + parts.length - count : j)),
      );
      parts.forEach((v, i) => changedLines.add(i + at));
      s.plusEdited = [...changedLines];
      if (parts.length !== count) { selected.clear(); resetAnchor(); }
      active = { key: s.id + ':' + at };
      commit('원고에 적용했어요.');
    }
    function insert(src, ref = active) {
      replaceLine('[IMG ' + src + ' @100]', !!ref?.line.trim(), ref);
    }
    function setBanner(src) {
      if (
        [...drafts.keys()].some((key) => key.startsWith('banner:')) &&
        !confirm('아직 적용하지 않은 배너 입력을 버리고 새 배너로 바꿀까요?')
      )
        return;
      applied('banner');
      x.banner = { enabled: true, src, width: 100, mode: 'original', format: 'auto' };
      bannerDraft = null;
      commit('상단 배너를 적용했어요. 배너 탭에서 조정할 수 있어요.');
    }
    function cut(items = []) {
      const original = items.at(-1);
      if (items.length && items[0].s) {
        items = R.visible(l, items);
        if (!items.length) return tell('숨겨진 항목입니다. 숨김 설정을 확인하세요.');
      }
      const a = items.find((r) => !r.img) || items[0],
        imgs = [...new Set(R.gallery(l).map((o) => o.src))];
      const plain = items
        .filter((r) => !r.img)
        .map((r) => r.say?.speech || r.line)
        .join('\n');
      const ref = original?.s ? original : active;
      C.open({
        title: l.title,
        theme: theme(),
        images: imgs,
        quote: plain,
        subQuote: items
          .map((r) => r.orig)
          .filter(Boolean)
          .join('\n'),
        speaker: a?.say?.name || '',
        imageUrl: items.find((r) => r.img)?.img || x.banner?.output || x.banner?.src || imgs[0] || '',
        onApply: (kind, src) => (kind === 'banner' ? setBanner(src) : insert(src, ref)),
      });
    }
    if (start === 'quote') {
      cut();
      return;
    }
    // Search static labels only. User text and saved photo addresses are never indexed.
    const destinations = [
      ['text','title','제목 · 부제 · 머리말','프로필 아카이브'],
      ['text','person0','인물 이름과 설명','프로필 캐릭터 유저'],
      ['text','prompt','프롬프트 · 모델','크레딧'],
      ['text','search','원고 검색과 행 선택','장면 필터 구간 첫 마지막 shift'],
      ['text','recent','최근 행 선택','마지막 10 20 30개 문단 개수'],
      ['media','photos','사진 파일 추가','이미지 업로드 갤러리'],
      ['media','url','이미지 주소','URL 링크 사진'],
      ['media','query','갤러리 검색','이미지 사진 다른 로그'],
      ['banner','banner-file','상단 배너 사진','이미지 업로드'],
      ['banner','banner-url','배너 이미지 주소','URL 링크'],
      ['banner','caption','배너 캡션','설명'],
      ['banner','width','배너 너비 · 높이','폭 크기 비율'],
      ['banner','fit','배너 자르기와 위치','크롭 비율'],
      ['banner','zoom','배너 크롭 확대','줌'],
      ['banner','format','배너 저장 형식','webp png jpeg jpg gif'],
      ['banner','font','배너 글꼴과 제목','폰트 글자'],
      ['style','paper','종이와 본문 색상','강조 배경 팔레트 프리셋'],
      ['style','radius','사진 모서리','이미지 둥글게 반경'],
      ['style','shadow','사진 그림자','이미지'],
      ['style','border','본문 사진 테두리','이미지 꾸미기 색상'],
      ['rules','sample','간편 규칙 만들기','예문 자동 감지 구문 두 줄 비교 2줄 변수 드래그 패턴'],
      ['rules','guide','문법과 적용 예시','가이드 설명 도움말 구문 작성법'],
      ['rules','dual','원문 병기','번역 접기 접힘 대사'],
      ['rules','alias','이름 치환','바꾸기 교체 화자'],
      ['rules','noise','블록 숨기기','숨김 상태창 태그'],
      ['rules','rules','정규식 꾸미기','고급 규칙 JSON 가져오기'],
      ['excerpt','et','발췌 제목과 미리보기','명대사 컷 선택'],
      ['excerpt','ef','발췌 접기','접힘 원문 포함'],
      ['out','range','출력 범위','장면 선택 행 전체'],
      ['out','format','이미지 저장 형식','출력 png jpg jpeg'],
      ['out','pw','이미지 너비','폭 모바일 해상도 크기'],
      ['out','scale','자동 분할 배율','이미지 png jpg 화질 해상도'],
      ['out','ph','이미지 한 장 길이','자동 분할 높이'],
      ['out','type','HTML 출력과 호환성 검사','아카라이브 웹 게시 zip 저장'],
      ['out','fold','HTML 접기와 펼치기','접힘 펼침'],
      ['out','split','HTML 분할 기준','글자 수 장면 zip'],
    ];
    if (!R.mono(l) && showStyle) destinations.push(
      ['base','font','본문 글꼴','폰트 서체'],
      ['base','size','본문 글자 크기','폰트 크기'],
      ['base','line','줄 간격','행간'],
      ['base','padding','안쪽 여백','패딩'],
    );
    destinations.push(...PMWorkshop.destinations(l));
    let styleJump = '';
    function findSettings() {
      const terms = val('find').trim().toLowerCase().split(/\s+/);
      const results = destinations.map(([page,id,title,extra],i) => {
        const label = page==='work'?'전용 설정 · 편집창 닫고 이동':page === 'base' ? '모양 · 편집창 닫고 이동' : names[page];
        const words = (label + ' ' + title + ' ' + extra).toLowerCase().replace(/\s+/g,'');
        return terms.every(q => words.includes(q)) ?
          '<button type="button" data-do="goto" data-v="'+i+'"><span>'+e(title)+'</span><small>'+e(label)+'</small></button>' : '';
      }).join('');
      el('matches').innerHTML = results || note('일치하는 설정이 없어요. 다른 단어로 찾아보세요.');
      el('matches').scrollTop = 0;
    }
    function showFinder(open) {
      el('finder').hidden = !open;
      for (const node of dlg.children) if (node !== el('finder')) node.inert = open;
      const trigger = dlg.querySelector('[data-do=find]');
      trigger.setAttribute('aria-expanded', String(open));
      if (open) {
        findSettings();
        el('find').focus();
        el('find').select();
      } else trigger.focus({preventScroll:true});
    }
    function jumpSetting(i) {
      const [page,id] = destinations[i];
      if(page==='work'){
        if(allowClose()){styleJump={field:id};dlg.close();}
        return;
      }
      if (page === 'base') {
        if (allowClose()) { styleJump = id; dlg.close(); }
        return;
      }
      if (page !== tab && !leaveLine()) return;
      showFinder(false);
      if (page !== tab) go(page);
      else if (!edit) changeLayout('split');
      const node = id === 'guide' ? el(id).querySelector('summary') : el(id);
      if (!node) return;
      const details = node.closest('details');
      if (details) details.open = true;
      node.focus({preventScroll:true});
      node.scrollIntoView({block:'center', inline:'nearest'});
      flash(node.closest('label') || node);
    }
    function flash(node) {
      node.classList.remove('px-flash');
      void node.offsetWidth;
      node.classList.add('px-flash');
    }
    function changeLayout(layout) {
      const main = dlg.querySelector('.px-main');
      edit = layout !== 'output';
      main.classList.toggle('wide', !edit);
      main.classList.toggle('solo', layout === 'editor');
      dlg.querySelector('[data-do=mode]').textContent = edit ? '출력만 보기' : '편집 열기';
      dlg.querySelector('[data-do=solo]').textContent = layout === 'editor' ? '함께 보기' : '편집만 보기';
      if (layout !== 'editor') view();
    }
    dlg.innerHTML = `<header class="px-head"><h2>로그 편집</h2>${row(btn('명대사 컷', 'quote'), btn('편집만 보기', 'solo'), btn('출력만 보기', 'mode'), btn('모바일', 'size'), btn('닫기', 'close'))}</header><nav><button type="button" class="px-find-btn" data-do="find" aria-expanded="false" aria-controls="px-finder">설정 찾기</button>${Object.entries(
      names,
    )
      .map(([k, t]) => btn(t, 'tab', k))
      .join(
        '',
      )}</nav><div class="px-main"><section class="px-body"></section><section class="px-preview"><iframe id="px-frame" title="선택 및 편집 미리보기" sandbox="allow-scripts"></iframe></section></div><div class="px-note" id="px-note" role="status"></div><section id="px-finder" hidden aria-label="설정 찾기"><div class="px-flex"><input type="search" id="px-find" aria-label="설정 찾기" placeholder="배너, 폰트, 여백, 분할…"><button type="button" data-do="find-close">닫기</button></div><div id="px-matches"></div></section>`;
    document.body.append(dlg);
    const host = dlg.querySelector('.px-body'),
      frame = el('frame');
    dlg.showModal();
    dlg.querySelector('[data-do=solo]').title='미리보기 접기 / 펼치기 (])';
    dlg.querySelector('[data-do=mode]').title='편집 패널 접기 / 펼치기 ([)';
    const picked = () => all.filter((r) => selected.has(r.key));
    function panel(scroll = true) {
      dlg.querySelectorAll('nav button[data-v]').forEach((n) => n.classList.toggle('on', n.dataset.v === tab));
      const y = host.scrollTop;
      host.innerHTML = {
        text: manuscript,
        media: gallery,
        banner: bannerUI,
        style: styles,
        rules: rulesUI,
        excerpt: excerptUI,
        out: outputUI,
      }[tab]();
      // Setting the value directly also preserves a leading empty line.
      if (tab === 'rules' && active) el('original').value = active.s.parallel ?? '';
      restoreDrafts();
      clearTimeout(easyTimer);
      if (tab === 'rules') {
        updatePairing();
        renderCandidates();
        el('easy').ontoggle = ev => { if (ev.target.isConnected) easyOpen=ev.target.open; };
        easyPreview();
        noisePreview();
      }
      if (tab === 'out' || tab === 'excerpt') updatePairWarning();
      if (tab === 'media' && val('url')) C.previewAddress(el('url'));
      if (tab === 'banner' && drafts.has('banner:banner-url:')) bannerFeedback();
      const hasDraft = [...drafts.values()].some((d) => d.tab === tab);
      host.scrollTop = scroll ? 0 : y;
      tell(
        hasDraft
          ? '적용 전 입력을 복원했어요. 저장하려면 해당 설정을 적용하세요.'
          : {
              text: '미리보기에서 문단을 누르면 해당 원고가 열려요. 수정 후 적용을 누르세요.',
              excerpt: '미리보기의 문단과 그림을 눌러 선택해 보세요.',
              out: '동영상은 이미지에서 제목으로 표시됩니다. 아카 게시 전 이미지 주소와 검사 결과를 확인하세요.',
            }[tab] || '설정은 적용 버튼을 누를 때 저장됩니다.',
      );
    }
    // Runs in the existing sandboxed preview. No manuscript text is interpolated into the script.
    function inlineEditor(paste) {
      let last, box;
      document.addEventListener(
        'click',
        (ev) => {
          if (box?.contains(ev.target)) return;
          last = ev.target.closest('[data-scene][data-line]');
        },
        true,
      );
      addEventListener('message', (ev) => {
        const d = ev.data;
        if (
          ev.source !== parent ||
          d?.type !== 'inline-open' ||
          !last ||
          d.key !== last.dataset.scene + ':' + last.dataset.line
        )
          return;
        box?.remove();
        box = document.createElement('div');
        box.onclick = (e) => e.stopPropagation();
        box.style.cssText =
          'padding:10px;display:grid;gap:8px;position:relative;z-index:3;background:#f5f4fc;color:#30294d;border:1px solid #8985c1;border-radius:8px;font:14px/1.5 sans-serif;text-align:left';
        const a = document.createElement('textarea'),
          ok = document.createElement('button'),
          cancel = document.createElement('button'),
          buttons = document.createElement('div');
        a.style.cssText =
          'resize:vertical;min-height:68px;width:100%;padding:8px;font:16px/1.5 sans-serif;color:#24232b;background:white;border:1px solid #cbc8db';
        a.value = d.raw;
        a.onpaste = (ev) => paste(ev, a, (text) =>
          parent.postMessage({ type: 'px-paste-error', text }, '*'),
        );
        a.setAttribute('aria-label', '원문 직접 편집');
        ok.textContent = '적용';
        cancel.textContent = '취소';
        for (let b of [ok, cancel])
          b.style.cssText =
            'font:14px sans-serif;color:white;border:0;background:#544e8a;border-radius:6px;padding:8px 16px;margin-right:6px;cursor:pointer';
        ok.onclick = () => {
          parent.postMessage({ type: 'inline-save', key: d.key, old: d.raw, raw: a.value }, '*');
          box.remove();
        };
        a.oninput = () => parent.postMessage({ type: 'inline-typing', key: d.key, raw: a.value }, '*');
        cancel.onclick = () => {
          parent.postMessage({ type: 'inline-typing', key: d.key, raw: d.raw }, '*');
          box.remove();
        };
        a.onkeydown = (e) => {
          if (e.key === 'Escape' && !e.isComposing) {
            e.preventDefault();
            cancel.click();
          }
          if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') ok.click();
        };
        buttons.append(ok, cancel);
        box.append(a, buttons);
        last.after(box);
        a.focus({ preventScroll: true });
        box.scrollIntoView({ block: 'nearest' });
      });
    }
    const foldState = [];
    function retainFolds(saved) {
      document.addEventListener('keydown', (ev) => {
        if (ev.key !== 'Escape' || ev.defaultPrevented || ev.isComposing) return;
        ev.preventDefault();
        if (!ev.repeat) parent.postMessage({ type: 'px-escape' }, '*');
      });
      const folds = [...document.querySelectorAll('details')];
      folds.forEach((n, i) => {
        if (typeof saved[i] === 'boolean') n.open = saved[i];
        n.addEventListener('toggle', () =>
          parent.postMessage({ type: 'px-folds', open: folds.map((f) => f.open) }, '*'),
        );
      });
    }
    function leaveLine() {
      const t = el('line');
      if (!t || !active || t.value === active.line) return true;
      if (
        !confirm(
          '아직 적용하지 않은 원고 수정이 있어요. 수정을 버리고 이동할까요? 취소하면 계속 편집할 수 있어요.',
        )
      )
        return false;
      t.value = active.line;
      return true;
    }
    function view() {
      const scroll = frame.parentElement.scrollTop;
      let html = R.render(l, { interactive: true, select: edit && tab === 'excerpt' ? selected : null });
      if (!html) html = '<p>표시할 장면이 없습니다.</p>';
      html = '<style>article{min-height:0!important}</style>' + html;
      if (edit)
        html = '<style>[data-pm-focus]:hover{outline:2px dashed #8888cc;cursor:pointer}</style>' + html;
      frame.srcdoc =
        PM.documentHTML(html, { interactive: true }) +
        '<script>(' +
        retainFolds.toString() +
        ')(' +
        JSON.stringify(foldState) +
        ')<\/script>' +
        (edit && tab !== 'excerpt' ? '<script>(' + inlineEditor.toString() + ')(' + pastePicture.toString() + ')<\/script>' : '');
      frame.style.width = mobile ? '390px' : '100%';
      frame.onload = () => {
        frame.parentElement.scrollTop = scroll;
      };
    }
    function go(k) {
      if (!['text','excerpt'].includes(k)) resetAnchor();
      tab = k;
      edit = true;
      dlg.querySelector('.px-main').classList.remove('wide');
      dlg.querySelector('[data-do=mode]').textContent = '출력만 보기';
      panel();
      view();
      dlg.querySelector('nav .on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    function pick(r) {
      if (!r) return;
      active = r;
      target = null;
      tab = 'text';
      panel();
      const t = el('line');
      if (t && !r.line.trim()) {
        t.focus({ preventScroll: true });
        t.select();
      }
    }
    function handle(event) {
      if (event.source !== frame.contentWindow || !dlg.open) return;
      const d = event.data || {};
      if (d.type === 'px-paste-error' && typeof d.text === 'string') return tell(d.text);
      if (d.type === 'px-escape' && document.activeElement === frame) return requestClose();
      if (
        d.type === 'px-folds' &&
        Array.isArray(d.open) &&
        d.open.every((o) => typeof o === 'boolean')
      ) {
        foldState.length = 0;
        for (const value of d.open) foldState.push(value);
        return;
      }
      if (d.type === 'pm-height' && Number.isFinite(d.height)) {
        frame.style.height = Math.max(400, Math.min(60000, d.height)) + 'px';
        return;
      }
      if (
        d.type === 'inline-typing' &&
        active?.key === d.key &&
        el('line') &&
        typeof d.raw === 'string'
      ) {
        el('line').value = d.raw;
        return;
      }
      if (d.type === 'inline-save' && edit && !locked && tab === 'text') {
        const r = all.find((r) => r.key === d.key);
        if (r && r === active && r.line === d.old && typeof d.raw === 'string')
          replaceLine(d.raw, false, r);
        return;
      }
      if (!edit || d.type !== 'pm-pick' || locked || tab === 'out') return;
      if (!leaveLine()) return;
      const r = all.find((r) => r.key === d.scene + ':' + d.line);
      if (r) {
        if (tab === 'excerpt') {
          toggle(r.key);
          return;
        }
        if (
          d.type === 'pm-pick' &&
          d.focus === 'body' &&
          !r.img &&
          r.line.trim() &&
          !r.line.startsWith('[접기')
        ) {
          frame.contentWindow.postMessage({ type: 'inline-open', key: r.key, raw: r.line }, '*');
        }
        if (d.focus === 'original') {
          active = r;
          go('rules');
          el('original')?.focus();
          return;
        }
        pick(r);
        return;
      }
      if (d.focus === 'banner') {
        go('banner');
        return;
      }
      if (d.focus === 'image') {
        go('media');
        return;
      }
      if (['title', 'subtitle', 'archive', 'person', 'scene-title'].includes(d.focus)) {
        if (d.scene) active = all.find((r) => r.s.id === d.scene) || active;
        tab = 'text';
        panel();
        const t = el(d.focus === 'person' ? 'person' + (Number(d.field) || 0) : d.focus);
        if (t) {
          t.closest('details').open = true;
          t.focus();
          t.select();
        }
      }
    }
    window.addEventListener('message', handle);
    dlg.onclose = () => {
      window.removeEventListener('message', handle);
      cleanup();
      dlg.remove();
      clearTimeout(easyTimer);
      if (styleJump) showStyle(styleJump);
      else if (changed) render();
    };
    let anchor = '', rangeMode = false, rangeStart = '', recentCount = 10;
    function resetAnchor() {
      anchor = rangeStart = '';
      rangeMode = false;
    }
    function syncPicks() {
      if (tab === 'excerpt') { panel(false); view(); }
      else {
        refreshRows();
        const button = host.querySelector('[data-do="toggle"]');
        if (button) button.textContent = selected.has(button.dataset.v) ? '발췌 취소' : '발췌 선택';
      }
    }
    function toggle(key, shift = false) {
      if (rangeMode && !rangeStart) {
        rangeStart = key;
        refreshRows();
        tell('마지막 행을 눌러 구간을 선택하세요. 거꾸로 선택해도 돼요.');
        return;
      }
      const from = rangeMode ? rangeStart : shift ? anchor : '';
      let keys = [key], add = !selected.has(key);
      if (from) {
        const within = filtered();
        const a = within.findIndex(r => r.key === from), b = within.findIndex(r => r.key === key);
        if (a >= 0 && b >= 0) {
          keys = within.slice(Math.min(a,b), Math.max(a,b)+1).map(r => r.key);
          // Follow the anchor's checked state, even if the endpoint was checked first.
          add = rangeMode || selected.has(from);
        } else if (rangeMode) {
          resetAnchor();
          refreshRows();
          return tell('검색 결과 안에서 시작과 끝을 골라주세요.');
        }
      }
      for (const k of keys) add ? selected.add(k) : selected.delete(k);
      resetAnchor();
      anchor = key;
      syncPicks();
      if (from) tell(keys.length + '행을 ' + (add ? '선택했어요.' : '해제했어요.'));
    }
    function recent(n) {
      if (!Number.isSafeInteger(n) || n < 1) return tell('최근 행 수는 1 이상의 정수로 입력하세요.');
      // Render the whole scene before filtering so multi-line hidden blocks
      // stay hidden even when the search result excludes their opening tag.
      const rows = R.visible(l, filtered()).filter(r => r.img || r.line.trim()).slice(-n);
      if (!rows.length) return tell('현재 결과에 출력할 내용이 없어요. 기존 선택을 유지합니다.');
      selected = new Set(rows.map(r=>r.key));
      resetAnchor();
      anchor = rows[0].key;
      syncPicks();
      tell('현재 결과의 마지막 ' + rows.length + '행으로 선택을 바꿨어요.');
    }
    function jumpPicked(last) {
      const rows = picked();
      const target = last ? rows.at(-1) : rows[0];
      if (!target) return tell('먼저 원고에서 행을 선택하세요.');
      let pos = filtered().indexOf(target);
      if (pos < 0) {
        search = filter = '';
        el('search').value = el('filter').value = '';
        resetAnchor();
        pos = all.indexOf(target);
        tell('선택한 행을 표시하기 위해 검색과 필터를 해제했어요.');
      }
      if (pos >= showLimit) { showLimit = pos + 1; refreshRows(); }
      else if (!filter && !search) refreshRows();
      const input = [...el('rows').querySelectorAll('[data-pick]')].find(n=>n.dataset.pick===target.key);
      if (input) {
        input.focus({preventScroll:true});
        input.scrollIntoView({block:'center',inline:'nearest'});
        flash(input.parentElement);
      }
    }
    function rangeTools() {
      return '<div class="px-pick-tools">' +
        row(btn(rangeMode ? '구간 취소' : '구간 선택','range-mode','',rangeMode),
          btn('첫 선택 ↑','jump-pick','first'),btn('마지막 선택 ↓','jump-pick','last')) +
        '<div class="px-flex px-recent"><span>최근</span>' +
        [10,20,30].map(n=>btn(String(n),'recent',n)).join('') +
        '<input id="px-recent" type="number" inputmode="numeric" min="1" step="1" aria-label="최근 행 수" value="'+e(recentCount)+'">'+btn('행 선택','recent')+'</div>'+
        note('Shift+클릭은 첫 행의 체크 상태를 구간 전체에 적용해요. 구간 선택은 양 끝을 누르면 돼요. 최근 선택은 현재 결과에서 빈 줄과 숨긴 내용을 빼고 다시 골라요.')+'</div>';
    }
    function filtered() {
      return all.filter((r) => {
        let f = r.img ? '이미지' : r.line;
        return (
          (!search ||
            ('#' + (r.n + 1) + ' ' + r.s.title + ' ' + f + ' ' + (r.say?.name || ''))
              .toLowerCase()
              .includes(search.toLowerCase())) &&
          (!filter ||
            (filter === 'image' && r.img) ||
            (filter === 'picked' && selected.has(r.key)) ||
            (filter === 'edited' && r.s.plusEdited?.includes(r.i)))
        );
      });
    }
    function listRows() {
      const a = filtered();
      return (
        note(a.length + '행 · 선택 ' + selected.size + '행' +
          (rangeMode ? rangeStart ? ' · 끝 행을 고르세요' : ' · 시작 행을 고르세요' : '')) +
        a
          .slice(0, showLimit)
          .map(
            (r) =>
              `<div class="px-row ${rangeStart===r.key?'px-anchor':''}"><input type="checkbox" aria-label="장면 ${r.n+1} · ${r.i+1}행 선택"  data-pick="${e(r.key)}" ${selected.has(r.key) ? 'checked' : ''}>${btn('#' + (r.n + 1) + ' · ' + (r.i + 1) + '　' + (r.img ? '사진' : r.line.slice(0, 90) || '빈 줄'), 'line', r.key, r === active)}${btn('컷', 'linecut', r.key)}</div>`,
          )
          .join('') +
        (a.length > showLimit ? btn('더 보기', 'more') : '')
      );
    }
    function refreshRows() {
      if (el('rows')) {
        el('rows').innerHTML = listRows();
        const b=host.querySelector('[data-do=range-mode]');
        b.textContent=rangeMode?'구간 취소':'구간 선택';
        b.classList.toggle('on',rangeMode);
      }
    }
    function listControls() {
      return box(
        grid(
          field('search', '장면 · 화자 · #번호', search, 'search'),
          select('filter', '필터', filter, [
            ['', '전체'],
            ['image', '이미지'],
            ['picked', '선택됨'],
            ['edited', '수정됨'],
          ]),
        ),
        row(
          btn('검색 결과 선택', 'pick-all'),
          btn('선택 해제', 'none'),
          btn('발췌 보기', 'tab', 'excerpt'),
        ),
        rangeTools(),
        '<div id="px-rows">' + listRows() + '</div>',
      );
    }
    function manuscript() {
      const r = active;
      const people = (l.folioPeople?.length ? l.folioPeople : [{}, {}])
        .map((p, i) =>
          grid(
            field('person' + i, i === 0 ? '캐릭터' : i === 1 ? '유저' : '인물 ' + (i + 1), p.name),
            field('desc' + i, '설명', p.note),
          ),
        )
        .join('');
      return (
        (r
          ? box(
              row(
                h('장면 ' + (r.n + 1) + ' · ' + (r.i + 1) + '행'),
                btn('실행 취소', 'undo'),
                btn('다시 실행', 'redo'),
              ),
              r.img
                ? pic(r.img) +
                    row(
                      btn('갤러리로 교체', 'replace'),
                      btn(x.hidden?.includes(r.img) ? '다시 표시' : '사진 숨김', 'hide-row'),
                    )
                : area('line', '원고 · 문법 포함 · 이미지 붙여넣기 가능', r.line, 4),
              row(
                r.img ? '' : btn('수정 적용', 'apply-line', '', true),
                btn('아래 사진 삽입', 'insert'),
                btn('명대사 컷', 'linecut', r.key),
                btn(selected.has(r.key) ? '발췌 취소' : '발췌 선택', 'toggle', r.key),
              ),
            )
          : note('먼저 표시할 장면을 추가하세요.')) +
        box(
          '<details><summary>제목 · 머리말 · 프로필</summary>' +
            field('title', '제목', l.title) +
            field('subtitle', '부제', l.subtitle) +
            (r ? field('scene-title', '장면 제목', r.s.title) : '') +
            field('archive', '머리말', l.folioArchive) +
            people +
            grid(
              field('prompt', '프롬프트 이름', l.folioPrompt),
              field('model', '모델 이름', l.folioModel),
            ) +
            (R.folio(l) ? '' : check('credits', '프로필과 크레딧 표시', x.credits)) +
            btn('정보 적용', 'meta', '', true) +
            '</details>',
        ) +
        listControls()
      );
    }
    function refreshMedia() {
      g = R.gallery(l);
      if (other)
        for (const a of logs)
          if (a !== l)
            for (const m of R.gallery(a))
              g.push({ ...m, name: a.title + ' · ' + m.name, external: true });
      shown = g.flatMap((m, i) =>
        (category === 'all' || m.kind === category) && m.name.toLowerCase().includes(query.toLowerCase())
          ? [i]
          : [],
      );
    }
    function mediaList() {
      refreshMedia();
      return (
        '<div class="px-cards">' +
        shown
          .map((i) => {
            const m = g[i];
            return `<button data-do="image" data-v="${i}">${pic(m.src, m.name)}${x.hidden?.includes(m.src) ? '숨김 · ' : ''}${e(m.name)}</button>`;
          })
          .join('') +
        '</div>' +
        (shown.length ? '' : note('사진 파일을 등록하거나 원고에 [IMG 주소]를 넣으세요.'))
      );
    }
    function gallery() {
      const list = mediaList(),
        m = g[index];
      return (
        (m
          ? box(
              h(m.name),
              pic(m.src),
              row(
                btn('이전', 'prev'),
                btn('다음', 'next'),
                btn('원본 보기', 'full'),
                btn('저장', 'savepic'),
              ),
              row(
                btn(target?.replace ? '이 사진으로 교체' : '본문 삽입', 'put', '', true),
                btn('배너', 'as-banner'),
                btn('대표 사진', 'main'),
                btn('캐릭터', 'profile', 0),
                btn('유저', 'profile', 1),
                ...(l.folioPeople || []).slice(2).map((person, i) =>
                  btn('추가 인물 ' + (i + 1) + (person.name ? ' · ' + person.name : ''), 'profile', i + 2),
                ),
              ),
              row(
                m.row && !m.external ? btn('장면 이동', 'jump') : '',
                btn(x.hidden?.includes(m.src) ? '다시 표시' : '같은 사진 숨김', 'hide'),
                btn('명대사 컷', 'piccut'),
              ),
            )
          : '') +
        box(
          h(target?.replace ? '교체할 사진 선택' : '이미지 갤러리'),
          file('photos', '내 이미지 추가', true),
          grid(field('url', '이미지 URL', '', 'url'), btn('주소 추가', 'add-url')),
          check('other', '이 브라우저에 저장된 다른 로그 포함', other),
          grid(
            select('category', '분류', category, [
              ['all', '전체'],
              ['body', '본문'],
              ['main', '대표'],
              ['profile', '프로필'],
              ['banner', '배너'],
              ['local', '내 이미지'],
            ]),
            field('query', '사진 · 장면 검색', query, 'search'),
          ),
          '<div id="px-gallery">' + list + '</div>',
        )
      );
    }
    function bannerFeedback() {
      el('proof').hidden = !!val('banner-url').trim();
      C.previewAddress(el('banner-url'));
    }
    function bannerUI() {
      const b = bannerDraft || x.banner || {};
      return (
        box(
          h('상단 배너'),
          '<div id="px-proof">' + pic(b.output || b.src) + '</div>',
          file('banner-file', '사진 파일'),
          row(btn('갤러리', 'tab', 'media'), btn('명대사 컷', 'quote')),
          field('banner-url', '또는 이미지 URL', /^(?:https?:)?\/\//i.test(b.src) ? b.src : '', 'url'),
          field('caption', '캡션', b.caption),
          grid(
            select('fit', '비율', b.mode, [
              ['original', '원본 유지'],
              ['crop', '크롭'],
            ]),
            select('format', '저장 형식', b.format, [
              ['auto', '원본 우선'],
              ['webp', 'WebP'],
              ['png', 'PNG'],
              ['jpeg', 'JPEG'],
            ]),
          ),
          grid(
            field('width', '너비 (%)', b.width || 100, 'number', 'min="10" max="100"'),
            field('height', '크롭 높이 (1200px 기준)', b.height || 460, 'number'),
          ),
          grid(
            field('x', '가로 위치 (%)', b.x ?? 50, 'number'),
            field('y', '세로 위치 (%)', b.y ?? 35, 'number'),
          ),
          field('zoom', '크롭 확대 (%)', b.zoom || 100, 'number'),
          note(
            'GIF 애니메이션은 원본 유지와 원본 우선으로 두고 글자를 비워 두면 유지돼요. 변환 전에 정지 이미지로 바뀌는지 확인합니다.',
          ),
        ) +
        box(
          h('그림 위 글자'),
          field('bt', '제목', b.title),
          field('bs', '부제', b.sub),
          grid(
            select('font', '글꼴', b.font, [
              ['serif', '명조'],
              ['sans-serif', '고딕'],
              ['monospace', '고정폭'],
            ]),
            field('size', '크기', b.size || 58, 'number'),
          ),
          grid(
            select('pos', '위치', b.pos || 'center', [
              ['top', '상단'],
              ['center', '중앙'],
              ['bottom', '하단'],
            ]),
            field('tone', '글자색', b.color || '#ffffff', 'color'),
          ),
          row(
            btn('미리보기', 'proof'),
            btn('배너 적용', 'apply-banner', '', true),
            btn('배너 끄기', 'off-banner'),
          ),
        )
      );
    }
    const num = (id, min, max, fallback) => Math.max(min, Math.min(max, Number(val(id) || fallback)));
    async function bake() {
      let b = {
        src: val('banner-url').trim() || bannerDraft?.src || x.banner?.src,
        enabled: true,
        caption: val('caption'),
        mode: val('fit'),
        format: val('format'),
        width: num('width', 10, 100, 100),
        height: num('height', 120, 2200, 460),
        x: num('x', 0, 100, 50),
        y: num('y', 0, 100, 35),
        zoom: num('zoom', 100, 500, 100),
        title: val('bt'),
        sub: val('bs'),
        font: val('font'),
        size: num('size', 16, 180, 58),
        pos: val('pos'),
        color: val('tone'),
      };
      if (val('banner-url').trim() && !C.imageAddress(b.src)) err('배너 이미지 주소를 확인하세요.');
      if (!PM.url(b.src, true)) err('이미지를 먼저 선택하세요.');
      if (b.mode === 'original' && !b.title && !b.sub && b.format === 'auto') return b;
      const src = await C.embed(b.src);
      if (/^data:image\/gif/i.test(src) && !confirm('변환하면 정지 이미지로 저장됩니다. 계속할까요?'))
        return;
      const im = await C.load(src),
        c = document.createElement('canvas'),
        crop = b.mode === 'crop';
      c.width = crop ? 1200 : Math.min(2400, im.width);
      c.height = crop ? b.height : Math.round((c.width * im.height) / im.width);
      if (c.height > 12000 || c.height * c.width > 20000000)
        err('이미지가 너무 깁니다. 크롭을 사용하세요.');
      const ctx = c.getContext('2d'),
        scale = Math.max(c.width / im.width, c.height / im.height) * (crop ? b.zoom / 100 : 1),
        w = im.width * scale,
        y = im.height * scale;
      ctx.drawImage(im, ((c.width - w) * b.x) / 100, ((c.height - y) * b.y) / 100, w, y);
      const fs = Math.min(c.height / 4, (b.size * c.width) / 1200);
      ctx.fillStyle = b.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#000b';
      ctx.shadowBlur = fs * 0.16;
      const mid = b.pos === 'top' ? fs * 1.3 : b.pos === 'bottom' ? c.height - fs * 1.3 : c.height / 2;
      ctx.font = '700 ' + fs + 'px ' + b.font;
      ctx.fillText(b.title, c.width / 2, mid - (b.sub ? fs * 0.35 : 0), c.width * 0.93);
      ctx.font = '500 ' + fs * 0.5 + 'px ' + b.font;
      ctx.fillText(b.sub, c.width / 2, mid + (b.title ? fs * 0.55 : 0), c.width * 0.93);
      b.output = c.toDataURL('image/' + (b.format === 'auto' ? 'webp' : b.format), 0.91);
      if (!PM.url(b.output, true)) err('이미지를 변환하지 못했습니다.');
      return b;
    }
    function styles() {
      const d = x.decor || {},
        saved = palettes();
      return (
        box(
          h('본문 이미지 꾸미기'),
          check('dec', '이미지 꾸미기 사용', d.active),
          select('scope', '적용 대상', d.target, [
            ['all', '전체'],
            ['body', '본문만'],
            ['rest', '본문 밖 사진'],
          ]),
          grid(
            field('radius', '모서리 0~32px', d.radius || 0, 'number', 'min="0" max="32"'),
            select('border', '테두리', d.border, [
              ['none', '없음'],
              ['thin', '얇은 선'],
              ['double', '이중선'],
              ['frame', '액자'],
            ]),
          ),
          field('edge', '테두리 색', d.color || '#8888cc', 'color'),
          check('shadow', '은은한 그림자', d.shadow),
          btn('사진 설정 적용', 'decorate', '', true),
          note('배너와 배경 이미지는 별도로 관리합니다. 아카라이브에서 일부 효과가 사라질 수 있습니다.'),
        ) +
        box(
          h('색상 프리셋'),
          grid(
            field('paper', '종이', theme().card, 'color'),
            field('ink', '본문', theme().text, 'color'),
          ),
          field('accent', '강조', theme().accent, 'color'),
          field('name', '보관할 이름'),
          row(btn('색 적용', 'color', '', true), btn('이름으로 보관', 'store')),
          row(...saved.map((v, i) => btn(v.name, 'palette', i))),
        )
      );
    }
    function palettes() {
      try {
        return JSON.parse(localStorage.getItem('ls.plus.colors') || '[]');
      } catch {
        return [];
      }
    }
    // A suggestion is a pair of literal delimiters. No manuscript text becomes
    // executable regex. Only explicit Apply writes to the existing rule lists.
    let candidates = [], easyTimer, noiseTimer, easyOpen = false;
    const easyActions = [
      ['choose','처리 방식을 선택하세요'],
      ['hide','출력에서 숨기기'],['bold','내용만 굵게'],['italic','내용만 강조'],
      ['plain','바깥 기호 제거'],['custom','직접 바꾸기'],
    ];
    const scopeChoice = id => select(id,'숨김 범위','auto',[
      ['auto','자동 감지'],['line','한 줄'],['multi','여러 줄'],
    ]);
    function ruleBox() {
      return '<div class="px-box px-wizard"><details id="px-easy" '+(easyOpen?'open':'')+'>' +
        '<summary>간편 규칙 만들기</summary><div class="px-steps">' +
        h('1. 원고에서 찾거나 예문 넣기') +
        note('표시 중인 장면에서 반복되는 태그와 구분 기호를 찾아요. 원고는 변경하지 않아요.') +
        row(btn('구문 자동 감지','detect'),btn('예문 보기','sample-tip')) +
        '<div id="px-candidates" class="px-flex"></div>' +
        area('sample','예문 한 줄 또는 비교할 두 줄','',3) +
        row(btn('두 줄 비교','compare'),btn('선택한 부분을 변수로','mark')) +
        note('한 줄에서 달라질 글자를 드래그하거나, 같은 형식의 두 줄을 넣어 비교하세요.') +
        h('2. 고정 글자와 변하는 부분 확인') +
        field('pattern','양식 · 변수는 ... 또는 {값}') +
        note('말줄임표를 글자로 남길 때는 변수만 {값}으로 표시하세요. 예시 잠깐... {값}…') +
        '<div class="px-example" id="px-parts"></div>' +
        select('effect','처리 방식','hide',easyActions) +
        scopeChoice('easy-scope') +
        '<div id="px-speech-hint" class="px-example" hidden>화자 이름으로 시작하는 대사일 수 있어요. 숨기면 일치하는 대사도 출력에서 빠져요.</div>' +
        field('replacement','바꿀 문구 · $1은 변하는 내용','**$1**') +
        '<div id="px-result" class="px-example" role="status"></div>' +
        row(btn('간편 규칙 적용','easy-apply','',true),btn('입력 초기화','easy-reset')) +
        note('일치 수는 다른 규칙 적용 전 기준이에요. 일반 문장은 한 줄 안에서만 숨겨요. 코드 블록이나 태그는 여러 줄로 감지해요. 양끝 기호가 있으면 범위를 직접 선택할 수 있어요. 원고를 바꾸면 규칙 적용을 다시 누르세요.') +
        '</div></details></div>';
    }
    function syntaxGuide() {
      return '<div class="px-box"><details id="px-guide"><summary>문법과 적용 예시</summary>'+
        '<dl class="px-gloss"><dt>숨길 블록</dt><dd><code>&lt;STAT&gt;<mark>...</mark>&lt;/STAT&gt;</code><br>코드 블록, HTML 주석, 상태창 태그는 여러 줄로 감지해요. 일반 문장은 한 줄 안에서만 찾아요. 여러 줄을 선택하면 다음 줄까지 이어서 끝 기호를 찾으니 미리보기를 확인하세요. 저장한 규칙은 목록에서 범위를 바꿀 수 있어요.</dd>'+
        '<dt>간편 규칙</dt><dd><code>TIP <mark>...</mark></code> + <code>**$1**</code><br>TIP 다음의 내용만 굵게 표시해요. 끝 기호가 없으면 한 줄 끝까지 잡아요. 이 경우 숨김도 한 줄 규칙으로 저장돼요.</dd>'+
        '<dt>말줄임표가 있는 예문</dt><dd><code>음... <mark>{값}</mark>…</code><br>{값} 한 곳만 바꾸고 나머지 ...와 …는 그대로 읽어요. 두 줄 비교나 드래그로 만들면 자동으로 구분해요. 직접 입력한 기존 양식은 ...와 …도 변수로 쓸 수 있어요.</dd>'+
        '<dt>본문 문법</dt><dd><code>**굵게**</code> · <code>*강조*</code> · <code>[HR]</code> 구분선 · <code>[IMG 주소 @100]</code> 사진</dd>'+
        '<dt>이름 치환</dt><dd><code>세린 =&gt; 연</code>처럼 한 줄에 한 쌍을 넣어요.</dd>'+
        '<dt>고급 규칙 JSON</dt><dd><code>find</code>는 찾을 정규식, <code>flags</code>는 옵션, <code>replace</code>는 바꿀 문구예요. $1은 첫 번째 괄호의 내용, $$는 달러 기호예요. HTML 대신 본문 문법을 쓰세요.</dd></dl></details></div>';
    }
    const fixedText = s => s.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g, '\\$&');
    // Keep v6's short notation unless it would swallow punctuation.
    const slot = '{값}';
    function makePattern(left, right) {
      const explicit = /\.\.\.|…/.test(left) || /\.\.\.|…/.test(right) || left.endsWith('.') || right.startsWith('.');
      return left + (explicit ? slot : '...') + right;
    }
    function patternParts(text, capture = false) {
      if (text.includes(slot)) return text.split(capture ? /(\{값\})/ : slot);
      return text.split(capture ? /(\.\.\.|…)/ : /\.\.\.|…/);
    }
    function spansLines(text) {
      if (/[\r\n]/.test(text)) return true; // Explicit line breaks in the block editor.
      const parts=patternParts(text);
      const left=parts[0].trim(), right=parts.at(-1).trim();
      // Recognize paired delimiters, not arbitrary prose ending in punctuation.
      if (/^(?:`{3,}|~{3,})[^`~]*$/.test(left) &&
          left.match(/^[`~]+/)[0]===right) return true;
      if (left==='<!--' && right==='-->') return true;
      if (/^-{3,}$/.test(left) && left===right) return true;
      const tag=left.match(/^<([\p{L}_][\p{L}\d_.:-]*)(?:\s[^<>]*)?>?$/u);
      if (tag) return right.toLowerCase()==='</'+tag[1].toLowerCase()+'>';
      for (const [open,close] of ['[]','【】','〔〕','《》','{}','（）','()','┌┘','╔╝','┏┛']) {
        if (!left.startsWith(open) || !right.endsWith(close)) continue;
        if (!left.includes(close) && !right.includes(open)) return true;
        if (!left.endsWith(close) || !right.startsWith(open)) continue;
        const name=left.slice(1,-1).trim().toLowerCase();
        const end=right.slice(1,-1).trim().toLowerCase();
        if (name && (end==='/'+name || end===name+' 끝')) return true;
      }
      return false;
    }
    function hiddenRule(text, mode) {
      const item={text,enabled:true};
      if (text.includes(slot)) item.slot=slot;
      // Store the chosen range, so existing projects never need reclassification.
      if (mode==='line' || (mode!=='multi' && !spansLines(text))) item.lineOnly=true;
      return item;
    }
    const scopeName = item => item.lineOnly ? '한 줄' : '여러 줄';
    function blockStats(item) {
      let count=0, example='';
      const enabled={...item,enabled:true};
      for (const scene of l.scenes) if (!scene.hidden) {
        for (const source of [scene.body,scene.parallel]) {
          if (!source) continue;
          const body=R.lines(source).join('\n');
          const hits=R.hiddenRanges(body,[enabled]);
          count+=hits.length;
          if (!example && hits.length) example=body.slice(hits[0].start,Math.min(hits[0].end,hits[0].start+120));
        }
      }
      return {count,example};
    }
    function saveBlock(item,group) {
      if (x.noise?.length>=24) err('숨김 양식은 24개까지 등록할 수 있어요.');
      if (x.noise?.some(v=>v.text===item.text && v.slot===item.slot))
        err('이미 등록한 양식이에요. 목록에서 범위를 바꿀 수 있어요.');
      if (!confirmHide(item.text)) return;
      (x.noise ||= []).push(item);
      applied(group);
      reportBlock(item);
    }
    function reportBlock(item) {
      if (!item.enabled) return commit('규칙이 꺼져 있어요. 다시 켜면 적용돼요.');
      const {count}=blockStats(item);
      commit(count ? scopeName(item)+' · '+count+'개 일치 · 원고는 그대로예요.' : noMatch);
    }
    function noisePreview() {
      const out=el('noise-result');
      if (!out) return;
      const text=val('noise').trim(), parts=patternParts(text);
      out.hidden=!text;
      out.classList.remove('px-no-match');
      if (!text) return;
      if (!parts[0] || !parts.at(-1) || (text.includes(slot) && parts.length!==2)) {
        out.textContent='변수 양쪽에 고정된 글자를 넣어 주세요.';
        return;
      }
      const item=hiddenRule(text,val('noise-scope')), {count}=blockStats(item);
      out.classList.toggle('px-no-match', !count);
      out.textContent=scopeName(item)+' · 표시 중인 원고와 '+count+'개 일치'+
        (count?'':' · 숨겨질 내용이 없어요. 양식과 범위를 확인하세요.');
    }
    function speechPattern(pattern) {
      const [prefix, suffix=''] = patternParts(pattern);
      if (!prefix.trim()) return false;
      // Reuse the editor's speaker grammar for comparison, drag and manual input.
      if (PMSyntax.speechLine((prefix+'대사'+suffix).trim())?.name ||
          all.some(r => r.say?.name && r.line.startsWith(prefix))) return true;
      // A colon can also mark ordinary metadata, so let the user decide.
      return /^\s*[\p{L}\p{N}_ -]{1,28}[:：]/u.test(prefix) ||
        (/^\s*\[[^\]]+\]/.test(prefix) && all.some(r =>
          r.line.startsWith(prefix) && /^\s*\[[^\]]+\]\s*[:：]?\s*["“「『]/.test(r.line)));
    }
    function confirmHide(pattern) {
      return !speechPattern(pattern) ||
        confirm('화자 이름과 일치하는 대사가 출력에서 사라질 수 있어요. 이 규칙을 적용할까요?');
    }
    function numericAt(chars,k) {
      const digit = i => /^[0-9]$/.test(chars[i]);
      return digit(k) || (/^[.,]$/.test(chars[k]) && digit(k-1) && digit(k+1));
    }
    const insideNumber = (chars,k) => numericAt(chars,k-1) && numericAt(chars,k);
    function inferPair(a, b) {
      if (!a || !b || a === b) return '';
      if (a.length > 4096 || b.length > 4096) return '';
      const A = Array.from(a), B = Array.from(b);
      let i=0, j=0;
      while (i<Math.min(A.length,B.length) && A[i]===B[i]) i++;
      while (j<Math.min(A.length,B.length)-i && A.at(-j-1)===B.at(-j-1)) j++;
      // Expand both cuts to whole numbers. A sentence-ending dot is not a decimal point.
      while (i && (insideNumber(A,i) || insideNumber(B,i))) i--;
      while (j && (insideNumber(A,A.length-j) || insideNumber(B,B.length-j))) j--;
      if (!i || !A.slice(0,i).join('').trim()) return '';
      return makePattern(A.slice(0,i).join(''), j ? A.slice(-j).join('') : '');
    }
    function scanPatterns() {
      const groups = new Map();
      function add(pattern) {
        if (!pattern || pattern.length > 160 || patternParts(pattern).length !== 2) return;
        if (groups.size < 300 || groups.has(pattern)) groups.set(pattern,(groups.get(pattern)||0)+1);
      }
      for (const s of l.scenes) {
        if (s.hidden) continue;
        const tags = new Map();
        for (const line of R.lines(s.body)) {
          if (!line.trim() || /\[IMG(?:\s|:)/i.test(line)) continue;
          for (const m of line.matchAll(/(<|\[)(\/?)([\p{L}_][\p{L}\d_-]{0,39})(>|\])/gu)) {
            const [,left,end,name,right] = m;
            if (right !== (left==='<'?'>':']')) continue;
            const key = left+name+right;
            if (end) {
              if (tags.get(key)) { add(key+'...'+m[0]); tags.set(key,tags.get(key)-1); }
            } else tags.set(key,(tags.get(key)||0)+1);
          }
          const cue = line.match(/^(?:[\p{L}\d_ -]{1,28}[:：=]\s*|(?:TIP|NOTE|OOC|INFO)\s+|\[(?!IMG\b|HR\d?\]|GAP\]|C\]|접기)[^\]\n]{1,32}\]\s*)(?=\S)/iu);
          if (cue && !line.includes('[/')) add(makePattern(cue[0],''));
          if (/^---.+---$/.test(line.trim())) add('---...---');
        }
      }
      candidates = [...groups].filter(([k,n])=>n>1 || k.includes('...<') || k.includes('...['))
        .sort((a,b)=>b[1]-a[1]).slice(0,18);
      renderCandidates();
      if (!candidates.length) el('candidates').textContent='반복 구문이 없어요. 예문을 직접 넣어보세요.';
    }
    function renderCandidates() {
      el('candidates').innerHTML = candidates.map(([p,n],i)=>btn((speechPattern(p)?'대사 주의 · ':'')+p+' · '+n+'개','candidate',i)).join('');
    }
    function setEasy(id,value) { el(id).value=value; remember(el(id)); }
    function inferSamples(force=false) {
      const a = val('sample').split(/\r?\n/).filter(s=>s.trim());
      let next='';
      if (a.length===2) next=inferPair(a[0],a[1]);
      else if (a.length===1 && !force && a[0].length<=4096) {
        const tag=a[0].match(/^(<|\[)([\p{L}\d_-]+)(>|\]).*?(<|\[)\/\2(>|\])$/u);
        if (tag && tag[1]===tag[4] && tag[3]===tag[5])
          next=tag[1]+tag[2]+tag[3]+'...'+tag[4]+'/'+tag[2]+tag[5];
        else if (a[0].includes(slot)) next=a[0];
      }
      if (next.length>512) next='';
      setEasy('pattern',next);
      if (force && !next) return tell('서로 다른 두 줄과 공통 시작 글자가 필요해요.');
    }
    function easyRule() {
      const raw=val('pattern');
      const pattern=raw.includes(slot) ? raw : raw.replace(/…/g,'...');
      const parts=patternParts(pattern);
      if (pattern.length>512 || parts.length!==2 || !parts[0].trim())
        err('고정된 시작 글자와 변수 한 개가 필요해요. 말줄임표가 있으면 {값}을 쓰세요.');
      const [a,b]=parts, action=val('effect');
      if (action==='choose') err('적용할 처리 방식을 직접 선택하세요.');
      // Do not end a sentence at a decimal point or thousands separator.
      const punctuation=b==='.' || b===',';
      const block=action==='hide' && !!b && !punctuation
        ? hiddenRule(pattern,val('easy-scope')) : null;
      const suffix=fixedText(b)+(punctuation?'(?![0-9])':'');
      const replacement={hide:'',bold:'**$1**',italic:'*$1*',plain:'$1',custom:val('replacement')}[action];
      const rule={find:(b?'':'^')+fixedText(a)+(b?'(.*?)'+suffix:'(.*)$'),flags:'g',replace:replacement};
      return {a,b,pattern,block,rule,punctuation};
    }
    function easyPreview() {
      clearTimeout(easyTimer);
      if (!el('result')) return;
      const output=el('result'), speech=speechPattern(val('pattern'));
      if (!speech && val('pattern') && val('effect')==='choose') setEasy('effect','hide');
      el('replacement').closest('label').hidden=val('effect')!=='custom';
      el('speech-hint').hidden=!speech;
      output.classList.remove('px-no-match');
      el('easy-scope').closest('label').hidden=true;
      el('parts').innerHTML=patternParts(val('pattern'),true)
        .map((s,i)=>i%2?'<mark>변하는 내용</mark>':e(s)).join('') || '양식을 넣으면 고정 글자와 변수가 표시돼요.';
      if (!val('pattern')) {
        output.textContent='감지한 구문을 고르거나 예문을 입력하세요.';
        return;
      }
      try {
        const {a,b,pattern,block,rule,punctuation}=easyRule();
        let count=0, example='', result='';
        if (block) {
          el('easy-scope').closest('label').hidden=false;
          ({count,example}=blockStats(block));
        } else {
          // Scan literals linearly. Only the bounded preview runs here. Full
          // replacements run in the existing time-limited worker on Apply.
          for (const r of all) if (!r.img) {
            const line=r.line;
            let start=b ? line.indexOf(a) : line.startsWith(a) ? 0 : -1;
            while (start!==-1) {
              let end=b ? line.indexOf(b,start+a.length) : line.length;
              while (punctuation && end>=0 && /[0-9]/.test(line[end+1])) end=line.indexOf(b,end+1);
              if (end<0) break;
              count++;
              if (!example) {
                example=line.slice(start,Math.min(end+b.length,start+160));
                result=end+b.length-start>160 ? '긴 일치 구문 · 적용 후 미리보기에서 확인' :
                  example.replace(new RegExp(rule.find),rule.replace).slice(0,180);
              }
              if (!b) break;
              start=line.indexOf(a,end+b.length);
            }
          }
        }
        if (!count) {
          const sample=val('sample').split('\n')[0].slice(0,160);
          const re=new RegExp(rule.find);
          if (re.test(sample)) {
            example=sample;
            result=sample.replace(re,rule.replace).slice(0,180);
          }
        }
        const scope=block ? (block.lineOnly?'같은 줄에서만 숨김':'여러 줄 블록 숨김') : '';
        const warn=!count && !rule.replace.trim();
        output.classList.toggle('px-no-match', warn);
        output.textContent='표시 중인 원고 기준 '+count+'곳'+
          (warn?' · '+(block?scopeName(block)+' · ':'')+'숨겨질 내용이 없어요.':'')+
          (example ? (count?'\n':' · 입력 예문\n')+example+'\n→ '+(scope||result||'숨김'):' · 일치하는 구문이 없어요.');
      } catch (error) {output.textContent=error.message;}
    }
    async function applyEasy() {
      const {block,rule,pattern}=easyRule();
      if (!block && !rule.replace.trim() && !confirmHide(pattern)) return;
      if (rule.replace.length>2048) err('바꿀 문구는 2,048자까지 입력하세요.');
      if (block) {
        saveBlock(block,'easy');
      } else {
        if (drafts.has('regex:rules:')) err('작성 중인 정규식 JSON을 먼저 적용하세요.');
        const rules=[...(x.rules||[])];
        if (rules.some(v=>v.find===rule.find && v.replace===rule.replace && v.flags===rule.flags))
          err('같은 규칙이 이미 있어요.');
        await applyRules([...rules,rule],true);
      }
    }
    function updatePairing() {
      if (!active || !el('original')) return;
      const parallel = val('original');
      const plan = R.pairing(l, { ...active.s, parallel });
      const select = el('pairing'), diff = plan.difference;
      if (!drafts.has(draftKey(select))) {
        select.value = plan.mode;
        initial.set(select, select.value);
      }
      el('pair-choice').hidden = !diff;
      const hint = el('pair-note');
      hint.hidden = !parallel.trim() || (plan.comparable && !diff);
      if (hint.hidden) { hint.textContent = ''; return; }
      if (!diff) {
        hint.textContent = '본문 ' + plan.t.length + '줄 · 원문 ' + plan.originals.length +
          '줄. 줄 수가 달라서 보이는 문단 순서대로 연결해요. 양쪽에서 숨길 내용은 각각 규칙에 등록하세요.';
        return;
      }
      const sample = (text) => {
        const chars = Array.from(text.trim().slice(0, 64));
        return chars.slice(0, 30).join('') + (chars.length > 30 ? '…' : '');
      };
      const candidate = i => i === undefined ? '원문 없음' : (i + 1) + '행 ‘' + sample(plan.originals[i]) + '’';
      const extra = plan.equal ? '' : '본문 ' + plan.t.length + '줄 · 원문 ' + plan.originals.length +
        '줄. 끝에 남는 칸을 비워 두고 같은 줄끼리 연결할 수 있어요.\n';
      hint.textContent = extra + '본문 ' + (diff.i + 1) + '행 ‘' + sample(plan.body[diff.i]) + '’의 짝을 확인하세요.\n' +
        '같은 줄  →  ' + candidate(diff.row) + '\n문단 순서  →  ' + candidate(diff.prose);
    }
    function rulesUI() {
      return (
        ruleBox() + syntaxGuide() +
        box(
          h('원문 병기'),
          select('dual', '출력 방식', x.dual, [
            ['off', '번역문만'],
            ['fold', '원문 접기'],
            ['say', '대사 · 속마음만'],
            ['all', '문단마다'],
          ]),
          note('본문에 번역문을, 여기에 원문을 넣으세요. 마지막 줄바꿈도 한 줄로 세요.'),
          active ? area('original', '장면 ' + (active.n + 1) + ' 원문', '', 5) +
            '<p id="px-pair-note" class="px-example" role="status" hidden></p>' +
            '<div id="px-pair-choice" hidden>' +
            select('pairing', '이 장면의 원문 연결', active.s.parallelMode, [
              ['rows', '같은 줄끼리 · 빈칸 유지'],
              ['prose', '보이는 문단 순서대로'],
            ]) + note('빈칸을 유지하려면 같은 줄끼리, 숨긴 줄과 빈 줄을 건너뛰려면 문단 순서를 고르세요. ‘원문 적용’을 누르면 이 장면에 선택을 저장해요.') +
            '</div>' : '',
          btn('원문 적용', 'dual', '', true),
        ) +
        box(
          h('이름 치환'),
          area(
            'alias',
            '한 줄에 하나씩 · 기존 이름 => 표시할 이름',
            (x.alias || []).map((a) => a.from + ' => ' + a.to).join('\n'),
          ),
          btn('치환 적용', 'alias'),
          note('원고는 유지하고 출력에서 바꿉니다.'),
        ) +
        box(
          h('숨길 블록 · 최대 24개'),
          note('표시 중인 장면의 본문과 원문 병기 칸에서 각각 찾아 합산해요. 숨김은 출력에만 적용돼요.'),
          area('noise', '변수는 ... 로, 말줄임표를 유지할 때는 {값}으로 표시하세요. 예시 <STAT>...</STAT>'),
          scopeChoice('noise-scope'),
          '<div id="px-noise-result" class="px-example" role="status" hidden></div>',
          btn('숨김 양식 추가', 'noise'),
          ...(x.noise || []).map((a,i) => {
            const {count}=blockStats(a);
            return '<div class="px-noise-item">'+
              btn((a.enabled?'✓ ':'')+a.text.slice(0,35)+' · '+count+'개 · '+scopeName(a),'noise-toggle',i,a.enabled)+
              (a.enabled && !count ? '<small class="px-no-match">일치 0개 · 숨긴 내용이 없어요.</small>' : '')+
              row(btn(a.lineOnly?'여러 줄로 변경':'한 줄로 변경','noise-scope',i),btn('제거','noise-drop',i))+
              '</div>';
          }),
        ) +
        box(
          h('정규식 꾸미기'),
          note(
            '한 줄씩 순서대로 적용합니다. replace에는 $1 등 캡처 그룹과 범용 문법을 쓸 수 있어요. 적용 후 바뀐 원고는 다시 적용하세요.',
          ),
          area(
            'rules',
            '규칙 JSON',
            JSON.stringify(x.rules || [{ find: '^TIP (.+)$', replace: '**$1**', flags: 'g' }], null, 2),
            7,
          ),
          row(btn('규칙 적용', 'regex', '', true), btn('효과 끄기', 'clear-regex')),
          file('import', '규칙 가져오기', false, '.json'),
          row(btn('JSON 저장', 'rule-save'), btn('외부 AI용 요청 복사', 'ai')),
          note('AI에 원고가 자동 전송되지 않습니다.'),
        )
      );
    }
    const excerpt = { title: '', fold: false, orig: false, label: '펼쳐 보기' };
    function excerptHtml() {
      let items = R.visible(l, picked());
      if (!items.length) return '';
      const t = theme(),
        content = items
          .map((r) => {
            let html = r.img
              ? '<figure style="margin:15px 0">' +
                pic(r.img).replace('loading="lazy"', 'style="max-width:100%;height:auto"') +
                '</figure>'
              : PMSyntax.parseBody(r.line, 'book', t.accent);
            return (
              html + (excerpt.orig && r.orig ? '<p style="font-size:.9em">' + e(r.orig) + '</p>' : '')
            );
          })
          .join('');
      let inner = (excerpt.title ? '<h2>' + e(excerpt.title) + '</h2>' : '') + content;
      if (excerpt.fold)
        inner =
          '<details><summary>' + e(excerpt.label || '펼쳐 보기') + '</summary>' + inner + '</details>';
      return R.clean(
        `<div style="box-sizing:border-box;max-width:820px;margin:auto;padding:6%;background:${t.card};color:${t.text};font:16px/1.85 serif;overflow-wrap:anywhere;border-top:3px solid ${t.accent}">${inner}</div>`,
      );
    }
    const pairNotice = '<small id="px-pair-warning" class="px-example px-no-match" role="status" hidden></small>';
    function excerptUI() {
      return (
        box(
          h('선택 ' + selected.size + '행'),
          field('et', '발췌 제목', excerpt.title),
          row(check('ef', '접기', excerpt.fold), check('eo', '원문 포함', excerpt.orig)),
          pairNotice,
          field('el', '접기 제목', excerpt.label),
          row(
            btn('발췌 미리보기', 'ep'),
            btn('명대사 컷', 'quote', '', true),
            btn('HTML 복사', 'ec'),
            btn('PNG 저장', 'en'),
          ),
          row(btn('전체 로그 보기', 'view'), btn('해제', 'none')),
          ...picked().map((r) => btn('− ' + (r.img ? '사진' : r.line.slice(0, 45)), 'toggle', r.key)),
        ) + listControls()
      );
    }
    function outputUI() {
      return (
        box(
          h('출력 범위'),
          pairNotice,
          select('range', '대상', 'all', [
            ['all', '표시 중인 전체 로그'],
            ['choose', '체크한 장면만'],
            ['picked', '원고에서 선택한 행만'],
          ]),
          '<details id="px-scene-list"><summary>장면 선택</summary>' +
            l.scenes
              .map((s, i) => (s.hidden ? '' : check('s' + i, i + 1 + ' · ' + s.title, true)))
              .join('') +
            '</details>',
        ) +
        box(
          h('이미지 · 접기 모두 펼침'),
          select('format', '이미지 형식', 'png', [
            ['png', 'PNG'],
            ['jpg', 'JPG'],
          ]),
          grid(
            select('pw', '너비', '820', [
              ['820', '기본 820'],
              ['390', '모바일 390'],
              ['1100', 'PC 1100'],
              ['custom', '직접 입력'],
            ]),
            field('cw', '직접 입력 (px)', 800, 'number', 'min="320" max="1800"'),
          ),
          select('scale', '자동 분할 배율', '2', [
            ['1', '1배 · 작은 파일'],
            ['2', '2배 · 기본'],
            ['3', '3배 · 고해상도'],
          ]),
          note('분할 길이는 배율 적용 전 기준입니다. 기기 한도에 따라 한 장의 길이가 짧아질 수 있어요.'),
          select('ph', '장당 길이', '5500', [
            ['3000', '짧게 · 3,000px'],
            ['5500', '보통 · 5,500px'],
            ['9000', '길게 · 9,000px'],
            ['0', '기기 허용 최대'],
          ]),
          row(btn('한 장 만들기', 'png'), btn('자동 분할', 'pages', '', true)),
          '<div id="px-png"></div>',
        ) +
        box(
          h('HTML 출력 · 호환성 검사'),
          select('type', '대상', 'arca', [
            ['arca', '아카라이브용 본문'],
            ['web', '일반 웹 문서'],
          ]),
          select('fold', '접기', 'keep', [
            ['keep', '기존 설정'],
            ['all', '전부 펼침'],
            ['first', '첫 항목만 펼침'],
            ['none', '전부 접음'],
          ]),
          grid(
            select('split', '분할 기준', 'none', [
              ['none', '한 번에'],
              ['scene', '장면 수'],
              ['chars', '원고 글자 수'],
            ]),
            field('limit', '기준값', 1, 'number', 'min="1"'),
          ),
          check('first', '첫 파트에만 표지와 머리말 포함', true),
          note('글자 수는 본문 기준입니다. 문법과 접기, 긴 문단은 유지하므로 기준을 넘을 수 있습니다.'),
          btn('HTML 생성 및 검사', 'html', '', true),
          '<div id="px-html"></div>',
        )
      );
    }
    function outputRows() {
      const choice = val('range');
      if (choice === 'all') return all;
      if (choice === 'picked') return picked();
      const included = new Set(l.scenes.filter((s, i) => !s.hidden && on('s' + i)));
      return all.filter(r => included.has(r.s));
    }
    function updatePairWarning() {
      const notice = el('pair-warning');
      const message = tab === 'excerpt'
        ? (excerpt.orig ? R.pairingWarning(l, picked(), { excerpt: true }) : '')
        : R.pairingWarning(l, outputRows());
      notice.textContent = message;
      notice.hidden = !message;
    }
    function range() {
      const a = outputRows();
      if (!a.length) err('출력할 장면이나 행을 선택하세요.');
      return a;
    }
    function groups(a) {
      let mode = val('split'),
        max = num('limit', 1, 1e8, 1);
      if (mode === 'none') return [a];
      const chunks = [];
      let batch = [],
        len = 0,
        depth = 0,
        prev = -1,
        fence = '';
      for (let r of a) {
        if (prev !== r.n) {
          depth = 0;
          fence = '';
        }
        let amount = mode === 'scene' ? Number(prev !== r.n) : r.img ? 1 : Array.from(r.line).length + 1;
        if (!depth && !fence && batch.length && len + amount > max && amount) {
          chunks.push(batch);
          batch = [];
          len = 0;
        }
        let f = r.line.trim().match(/^(`{3,}|~{3,})/);
        if (f) {
          if (!fence) fence = f[1];
          else if (f[1][0] === fence[0] && f[1].length >= fence.length) fence = '';
        }
        if (!fence && /^\[접기/.test(r.line.trim())) depth++;
        if (!fence && /^\[\/접기\]/.test(r.line.trim())) depth = Math.max(0, depth - 1);
        batch.push(r);
        len += amount;
        prev = r.n;
      }
      if (batch.length) chunks.push(batch);
      return chunks;
    }
    const keys = (a) => new Set(a.map((r) => r.key));
    const stem = () =>
      String(l.title || '로그')
        .replace(/[\\/:*?"<>|]/g, '_')
        .slice(0, 64);
    const part = (i) => stem() + '_' + String(i + 1).padStart(2, '0');
    function html() {
      let web = val('type') === 'web',
        warnings = new Set(),
        hasContent = false;
      const selectedRows = range();
      const pairingNotice = R.pairingWarning(l, selectedRows);
      code = groups(selectedRows)
        .map((a, i) => {
          const source = R.clean(
            R.render(l, {
              publish: !web,
              excludeEditorControls: web,
              pick: keys(a),
              tail: hasContent && on('first'),
              fold: val('fold'),
            }),
          );
          if (!source.trim()) return '';
          hasContent = true;
          if (!web) {
            for (const issue of checkPost(source)) warnings.add(issue.text + ' ' + issue.fix);
            return source;
          }
          return PM.documentHTML(C.clean(source));
        })
        .filter(Boolean);
      if (!code.length) err('출력할 원고가 없습니다.');
      el('html').innerHTML =
        note(code.length + '개 파트') +
        (pairingNotice ? '<small class="px-example px-no-match">' + e(pairingNotice) + '</small>' : '') +
        (warnings.size
          ? '<details><summary>게시 전 확인 ' +
            warnings.size +
            '건</summary>' +
            [...warnings].map(note).join('') +
            '</details>'
          : '') +
        code
          .map((t, i) =>
            box(
              row(
                btn(i + 1 + ' 복사', 'copy', i),
                btn('파일 저장', 'download', i),
                btn('미리보기', 'html-view', i),
              ),
              area('code' + i, 'HTML · ' + t.length.toLocaleString() + '자', t, 2),
            ),
          )
          .join('') +
        (code.length > 1 ? btn('HTML 일괄 ZIP', 'html-zip') : '');
      el('html')
        .querySelectorAll('textarea')
        .forEach((n) => (n.readOnly = true));
    }
    async function makePng(split) {
      const w = val('pw') === 'custom' ? num('cw', 320, 1800, 820) : +val('pw'),
        src = R.render(l, { pick: keys(range()), excludeEditorControls: true });
      if (!src.trim()) err('출력할 내용이 없어요.');
      const format = val('format');
      tell('이미지를 준비하고 있어요…');
      const results = await LogExport.run(
        { split, scale: +val('scale'), limit: +val('ph') },
        job => LogImage.fromHTML(src, w, theme().card, {
          css: C.reset, embed: C.embed, format, job,
        }),
      );
      if (!dlg.open) return;
      if (!results) return tell('이미지 만들기를 취소했어요.');
      tell('이미지 ' + results.length + '장을 만들었어요.');
      cleanup();
      pages = results;
      for (const page of pages) {
        if (!page.blob) page.blob = await (await fetch(page.src)).blob();
        urls.push(URL.createObjectURL(page.blob));
      }
      const misses = pages.reduce((n, p) => n + p.missingImages, 0);
      el('png').innerHTML =
        (misses ? note('주의 · 외부 이미지 ' + misses + '개가 빠졌어요. 파일로 교체하세요.') : '') +
        row(
          h(
            pages.length +
              '장 · ' +
              (pages.reduce((a, p) => a + p.blob.size, 0) / 1048576).toFixed(2) +
              ' MB',
          ),
          btn('ZIP 저장', 'zip', '', true),
        ) +
        pages
          .map((p, i) =>
            box(
              '<img loading="lazy" alt="페이지 ' + (i + 1) + '" src="' + (p.thumbSrc || urls[i]) + '">',
              row(
                btn('원본 보기', 'page', i),
                btn(i + 1 + '장 저장 · ' + p.width + ' × ' + p.height, 'page-save', i),
              ),
            ),
          )
          .join('');
    }
    async function zip(kind) {
      let z = new JSZip(),
        a = kind === 'html' ? code : pages;
      a.forEach((p, i) => z.file(part(i) + '.' + kind, kind === 'html' ? R.forDownload(p) : p.blob));
      C.save(await z.generateAsync({ type: 'blob' }), stem() + '_' + kind + '.zip');
    }
    async function copy(t) {
      try {
        await navigator.clipboard.writeText(t);
        tell('복사했어요.');
      } catch {
        let a = document.createElement('textarea');
        a.value = t;
        host.prepend(a);
        a.select();
        if (document.execCommand('copy')) {
          a.remove();
          tell('복사했어요.');
        } else tell('선택된 내용을 직접 복사하세요.');
      }
    }
    function showImage(src) {
      const d = document.createElement('dialog');
      d.style.cssText =
        'width:95vw;max-width:95vw;height:91dvh;overflow:auto;padding:0;background:#23222b;border:0';
      d.innerHTML =
        '<button style="position:sticky;left:12px;top:12px;display:block;z-index:1">닫기</button><img alt="원본 이미지" style="display:block;margin:auto;max-width:none">';
      d.querySelector('img').src = src;
      d.querySelector('button').onclick = () => d.close();
      d.onclose = () => d.remove();
      document.body.append(d);
      d.showModal();
    }
    function applyRules(rules = JSON.parse(val('rules')), easy = false) {
      if (
        !Array.isArray(rules) ||
        !rules.every((a) => typeof a.find === 'string' && a.find && typeof a.replace === 'string')
      )
        err('find와 replace를 넣은 JSON 배열이 필요합니다.');
      const raw = [
        ...new Set(
          R.visible({ ...l, plus: { ...x, styled: [] } }, all)
            .filter((r) => !r.img)
            .map((r) => r.line),
        ),
      ];
      return new Promise((resolve, reject) => {
        const u = URL.createObjectURL(
          new Blob(
            [
              `onmessage=({data:{rules,raw}})=>{try{
 let rr=rules.filter(r=>r.enabled!==false).map(r=>[new RegExp(r.find,r.flags||'g'),r.replace])
 let lastChanged=false; const out=[]; for(let line of raw){let t=line
 for(let pair of rr){const [re,rep]=pair,prev=t;t=t.replace(re,rep);if(pair===rr[rr.length-1] && t!==prev)lastChanged=true;if(t.length>Math.max(line.length*10,64000))throw Error('치환 결과가 너무 깁니다.')}
 if(t!==line)out.push({raw:line,text:t})}
 postMessage({out,lastChanged})}catch(e){postMessage({error:e.message})}}`,
            ],
            { type: 'text/javascript' },
          ),
        );
        const w = new Worker(u),
          finish = () => {
            clearTimeout(timer);
            w.terminate();
            URL.revokeObjectURL(u);
          };
        const timer = setTimeout(() => {
          finish();
          reject(Error('규칙 실행 시간이 길어 중단했습니다.'));
        }, 2500);
        w.onerror = () => {
          finish();
          reject(Error('규칙 실행 실패'));
        };
        w.onmessage = ({ data }) => {
          finish();
          if (data.error) return reject(Error(data.error));
          x.rules = rules;
          x.styled = data.out;
          if (easy) applied('easy');
          applied('regex');
          const emptyHide=easy && !rules.at(-1).replace.trim() && !data.lastChanged;
          commit(emptyHide ? noMatch : data.out.length + '개 원고 패턴에 적용했어요.');
          resolve();
        };
        w.postMessage({ rules, raw });
      });
    }
    async function act(k, v) {
      const ref = all.find((r) => r.key === v),
        m = g[index],
        j = Number(v);
      switch (k) {
        case 'tab':
          target = null;
          go(v);
          break;
        case 'mode':
          changeLayout(edit ? 'output' : 'split');
          break;
        case 'solo':
          changeLayout(dlg.querySelector('.px-main').classList.contains('solo') ? 'split' : 'editor');
          break;
        case 'find':
          showFinder(el('finder').hidden);
          break;
        case 'find-close':
          showFinder(false);
          break;
        case 'goto':
          jumpSetting(j);
          break;
        case 'range-mode':
          rangeMode=!rangeMode;
          rangeStart='';
          refreshRows();
          break;
        case 'jump-pick':
          jumpPicked(v==='last');
          break;
        case 'recent':
          recent(Number(v||val('recent')));
          break;
        case 'detect':
          scanPatterns();
          break;
        case 'candidate':
          setEasy('sample','');
          setEasy('pattern',candidates[j][0]);
          if (speechPattern(val('pattern'))) setEasy('effect','choose');
          easyPreview();
          break;
        case 'sample-tip':
          setEasy('sample','<STAT>체력 100</STAT>\n<STAT>체력 85</STAT>');
          inferSamples(true);
          easyPreview();
          break;
        case 'compare':
          inferSamples(true);
          easyPreview();
          break;
        case 'mark': {
          const input=el('sample'), a=input.selectionStart, b=input.selectionEnd;
          if (a===b || input.value.includes('\n')) err('한 줄짜리 예문에서 바뀔 부분을 드래그하세요.');
          setEasy('pattern',makePattern(input.value.slice(0,a),input.value.slice(b)));
          easyPreview();
          break;
        }
        case 'easy-apply':
          await applyEasy();
          break;
        case 'easy-reset':
          applied('easy');
          candidates=[];
          panel(false);
          break;
        case 'size':
          mobile = !mobile;
          dlg.querySelector('[data-do=size]').textContent = mobile ? 'PC' : '모바일';
          view();
          break;
        case 'quote':
          cut(picked());
          break;
        case 'linecut':
          cut([ref]);
          break;
        case 'undo':
          undo(history, future);
          break;
        case 'redo':
          undo(future, history);
          break;
        case 'line':
          pick(ref);
          view();
          break;
        case 'toggle':
          toggle(v);
          break;
        case 'more':
          showLimit += 100;
          refreshRows();
          break;
        case 'pick-all':
          resetAnchor();
          filtered().forEach((r) => selected.add(r.key));
          panel(false);
          view();
          break;
        case 'none':
          resetAnchor();
          selected.clear();
          panel(false);
          view();
          break;
        case 'apply-line': {
          const q = val('line');
          replaceLine(q);
          break;
        }
        case 'meta': {
          l.title = val('title');
          l.subtitle = val('subtitle');
          l.folioArchive = val('archive');
          l.folioPrompt = val('prompt');
          l.folioModel = val('model');
          if (active) {
            active.s.title = val('scene-title');
            if (l.preset.design?.editor && active.s.id === l.primarySceneId) active.s.title = l.title;
          }
          if (!R.folio(l)) x.credits = on('credits');
          if (!l.folioPeople?.length) l.folioPeople = [{}, {}];
          l.folioPeople.forEach((p, i) => {
            p.name = val('person' + i);
            p.note = val('desc' + i);
          });
          applied('meta');
          commit();
          break;
        }
        case 'replace':
        case 'insert':
          target = { replace: k === 'replace', ref: active };
          index = -1;
          go('media');
          break;
        case 'image':
          index = j;
          panel();
          break;
        case 'prev':
        case 'next':
          index = shown[(shown.indexOf(index) + shown.length + (k === 'next' ? 1 : -1)) % shown.length];
          panel();
          break;
        case 'full':
          showImage(m.src);
          break;
        case 'savepic': {
          const a = await C.embed(m.src),
            b = await (await fetch(a)).blob();
          C.save(b, stem() + '.' + (b.type.split('/')[1] || 'png'));
          break;
        }
        case 'piccut':
          cut([{ img: m.src }]);
          break;
        case 'put': {
          const r = target?.ref || active,
            repl = target?.replace;
          target = null;
          tab = 'text';
          if (repl) {
            let s = r.line.includes(r.img)
              ? r.line.replace(r.img, () => m.src)
              : '[IMG ' + m.src + ' @100]';
            replaceLine(s, false, r);
          } else insert(m.src, r);
          break;
        }
        case 'hide-row':
        case 'hide': {
          const src = k === 'hide-row' ? active.img : m.src;
          x.hidden = x.hidden?.includes(src)
            ? x.hidden.filter((o) => o !== src)
            : [...(x.hidden || []), src];
          commit();
          break;
        }
        case 'as-banner':
          tab = 'banner';
          setBanner(m.src);
          break;
        case 'main':
          l.image.src = m.src;
          if (R.mono(l)) l.simpleLog.cover.img = m.src;
          commit();
          break;
        case 'profile': {
          let p = (l.folioPeople ||= []);
          if (!m || !Number.isInteger(j) || j < 0 || j >= Math.max(2, p.length))
            err('사진과 인물을 다시 선택하세요.');
          while (p.length < 2) p.push({});
          Object.assign(p[j], { src: m.src, pngUrl: '', pngFor: '', x: 50, y: 50, zoom: 100 });
          if (!R.folio(l)) x.credits = true;
          // Profile entries precede local files in the gallery. Keep the same picture selected.
          refreshMedia();
          index = shown.find((i) => g[i].src === m.src && g[i].kind === m.kind) ??
            shown.find((i) => g[i].src === m.src) ?? -1;
          commit();
          break;
        }
        case 'jump':
          pick(m.row);
          view();
          break;
        case 'add-url': {
          const src = PM.url(C.imageAddress(val('url')), true);
          if (!src) err('올바른 이미지 주소를 입력하세요.');
          (x.files ||= []).unshift({ name: 'URL 이미지', src });
          applied('url');
          index = -1;
          query = '';
          category = 'local';
          commit();
          index = g.findIndex((a) => a.src === src);
          panel();
          break;
        }
        case 'proof':
        case 'apply-banner': {
          let b = await bake();
          if (!b) return;
          bannerDraft = b;
          if (k === 'proof') {
            C.resetCheck(el('banner-url'));
            el('proof').hidden = false;
            el('proof').innerHTML = pic(b.output || b.src);
          } else {
            x.banner = b;
            applied('banner');
            commit();
          }
          break;
        }
        case 'off-banner':
          if (x.banner) x.banner.enabled = false;
          commit();
          break;
        case 'decorate':
          x.decor = {
            active: on('dec'),
            target: val('scope'),
            border: val('border'),
            radius: num('radius', 0, 32, 0),
            shadow: on('shadow'),
            color: val('edge'),
          };
          applied('decorate');
          commit();
          break;
        case 'color':
        case 'palette':
        case 'store': {
          let c =
            k === 'palette'
              ? palettes()[j].colors
              : { paper: val('paper'), ink: val('ink'), accent: val('accent') };
          if (k === 'store') {
            let name = val('name').trim() || '팔레트 ' + (palettes().length + 1);
            localStorage.setItem(
              'ls.plus.colors',
              JSON.stringify([...palettes().filter((a) => a.name !== name), { name, colors: c }]),
            );
            applied('store');
            panel();
            return;
          }
          if (
            k === 'palette' &&
            [...drafts.keys()].some((key) => key.startsWith('color:')) &&
            !confirm('입력한 색상을 보관한 팔레트로 바꿀까요?')
          )
            return;
          applied('color');
          for (const f of ['paper', 'ink', 'accent']) {
            l.style[f] = rgb(c[f]);
            (l.styleOverrides ||= {})[f] = true;
          }
          if (R.folio(l)) {
            const { paper, ink, accent } = l.style;
            const heading = R.readable(paper, ink);
            const highlight =
              '#' +
              paper
                .slice(1)
                .match(/../g)
                .map((ch, i) =>
                  Math.round(
                    parseInt(ch, 16) * 0.88 + parseInt(accent.slice(1 + i * 2, 3 + i * 2), 16) * 0.12,
                  )
                    .toString(16)
                    .padStart(2, '0'),
                )
                .join('');
            const dialogue =
              R.readable(highlight, accent) === accent && R.readable(paper, accent) === accent
                ? accent
                : R.readable(highlight, heading);
            Object.assign(l.style, { heading, dialogue, highlight });
            Object.assign(l.styleOverrides, { heading: true, dialogue: true, highlight: true });
          }
          if (R.mono(l))
            Object.assign(l.simpleLog.style, {
              solidBg: l.style.paper,
              bgMode: 'solid',
              acc: l.style.accent,
              ink: l.style.ink,
            });
          commit();
          break;
        }
        case 'dual':
          if (active) {
            record(active.s);
            const original = val('original');
            if (R.lines(active.s.parallel).join('\n') !== original) active.s.parallel = original;
            if (!el('pair-choice').hidden) {
              active.s.parallelMode = val('pairing');
              rememberSlots(active.s, R.lines(active.s.body).length, R.lines(original).length);
            } else if (active.s.parallelSlots && active.s.parallelSlots.original !== R.lines(original).length) {
              delete active.s.parallelSlots;
            }
          }
          x.dual = val('dual');
          applied('dual');
          commit();
          break;
        case 'alias':
          x.alias = R.lines(val('alias'))
            .map((v) => v.split('=>'))
            .filter((a) => a.length === 2 && a[0].trim())
            .map(([a, b]) => ({ from: a.trim(), to: b.trim() }));
          applied('alias');
          commit();
          break;
        case 'noise': {
          let t = val('noise').trim();
          const parts=patternParts(t);
          if (!parts[0] || !parts.at(-1)) err('시작과 끝에 고정된 글자가 필요해요.');
          if (t.includes(slot) && parts.length!==2) err('변수 {값}을 한 번만 넣어 주세요.');
          saveBlock(hiddenRule(t,val('noise-scope')),'noise');
          break;
        }
        case 'noise-scope': {
          const item=x.noise[j];
          if (item.enabled && !confirmHide(item.text)) return;
          item.lineOnly=!item.lineOnly;
          reportBlock(item);
          break;
        }
        case 'noise-toggle': {
          const item=x.noise[j];
          if (!item.enabled && !confirmHide(item.text)) return;
          item.enabled=!item.enabled;
          reportBlock(item);
          break;
        }
        case 'noise-drop':
          x.noise.splice(j, 1);
          commit();
          break;
        case 'regex':
          await applyRules();
          break;
        case 'clear-regex':
          x.styled = [];
          commit();
          break;
        case 'rule-save':
          C.save(
            new Blob([JSON.stringify(JSON.parse(val('rules')), null, 2)], { type: 'application/json' }),
            '꾸미기규칙.json',
          );
          break;
        case 'ai':
          await copy(
            '아래 예시처럼 한 줄 단위 JavaScript 정규식 꾸미기 규칙을 JSON 배열로만 작성해 주세요. find는 패턴, flags는 플래그, replace는 $1 같은 캡처 그룹과 **굵게**, *강조*, [C] 등 범용 문법을 사용합니다. HTML은 사용하지 마세요.\n' +
              val('rules') +
              '\n원하는 효과와 예시 원고를 여기에 입력합니다.',
          );
          break;
        case 'view':
          view();
          break;
        case 'ep':
        case 'ec':
        case 'en': {
          let t = excerptHtml();
          if (!t) err('발췌할 문단이나 사진을 선택하세요.');
          if (k === 'ep') frame.srcdoc = PM.documentHTML(t, { interactive: true });
          else if (k === 'ec') await copy(t);
          else {
            let r = await C.png(t, 820, theme().card);
            if (r.missingImages) err('불러올 수 없는 사진은 파일로 교체하세요.');
            C.save(r.blob || (await (await fetch(r.src)).blob()), stem() + '_발췌.png');
          }
          break;
        }
        case 'html':
          html();
          break;
        case 'copy':
          await copy(code[j]);
          break;
        case 'download':
          C.save(new Blob([R.forDownload(code[j])], { type: 'text/html;charset=utf-8' }), part(j) + '.html');
          break;
        case 'html-view':
          frame.srcdoc = code[j].startsWith('<!doctype')
            ? code[j]
            : PM.documentHTML(code[j], { interactive: true });
          break;
        case 'html-zip':
          await zip('html');
          break;
        case 'pages':
        case 'png':
          await makePng(k === 'pages');
          break;
        case 'page':
          showImage(urls[j]);
          break;
        case 'page-save':
          C.save(
            pages[j].blob || (await (await fetch(pages[j].src)).blob()),
            part(j) + (pages[j].blob.type === 'image/jpeg' ? '.jpg' : '.png'),
          );
          break;
        case 'zip':
          await zip(pages[0].blob.type === 'image/jpeg' ? 'jpg' : 'png');
          break;
      }
    }
    dlg.onclick = async (ev) => {
      ev.stopPropagation();
      if (!el('finder').hidden && !el('finder').contains(ev.target)) {
        showFinder(false);
        return;
      }
      if (locked) return;
      if (ev.target.dataset.pick) {
        const key=ev.target.dataset.pick;
        toggle(key,ev.shiftKey);
        if (!ev.detail) [...host.querySelectorAll('[data-pick]')].find(n=>n.dataset.pick===key)?.focus();
        return;
      }
      const b = ev.target.closest('button[data-do]');
      if (!b) return;
      if (b.dataset.do==='line' && (ev.shiftKey || rangeMode)) return toggle(b.dataset.v,ev.shiftKey);
      if (b.dataset.do === 'close') return requestClose();
      if (
        !['close', 'apply-line', 'toggle', 'more', 'size', 'mode', 'solo', 'find', 'find-close', 'goto', 'recent', 'range-mode', 'jump-pick'].includes(b.dataset.do) &&
        !leaveLine()
      )
        return;
      try {
        locked = true;
        b.disabled = true;
        await act(b.dataset.do, b.dataset.v);
      } catch (error) {
        tell(error.message);
        if (['png', 'pages'].includes(b.dataset.do) && el('png')) el('png').textContent = error.message;
      } finally {
        locked = false;
        b.disabled = false;
        // Keep a held Escape inside the editor, where repeated keydowns are ignored.
        if (['png', 'pages'].includes(b.dataset.do) && dlg.open && b.isConnected &&
            document.activeElement === document.body)
          b.focus({ preventScroll: true });
      }
    };
    // Repeated native dialog cancellation may become non-cancelable in Chromium.
    function requestClose() {
      if (!el('finder').hidden) return showFinder(false);
      if (dlg.open && !locked && allowClose()) dlg.close();
    }
    dlg.onkeydown = (ev) => {
      if (ev.isComposing || ev.defaultPrevented) return;
      if(!locked && (ev.ctrlKey||ev.metaKey)&&!ev.altKey&&ev.key.toLowerCase()==='k'){
        ev.preventDefault();showFinder(true);return;
      }
      if (ev.key==='Tab' && !el('finder').hidden) {
        const stops=el('finder').querySelectorAll('input,button');
        const first=stops[0], last=stops[stops.length-1];
        if ((ev.target===first && ev.shiftKey) || (ev.target===last && !ev.shiftKey)) {
          ev.preventDefault(); (ev.shiftKey ? last : first).focus();
        }
        return;
      }
      if (ev.key === 'Enter' && ev.target === el('find')) {
        ev.preventDefault();
        el('matches').querySelector('button')?.click();
        return;
      }
      if (ev.key==='Enter' && ev.target===el('recent')) {
        ev.preventDefault(); recent(Number(val('recent'))); return;
      }
      if (!locked && el('finder').hidden && !ev.repeat && !ev.ctrlKey && !ev.metaKey && !ev.altKey &&
          !ev.target.closest('input,textarea,select,[contenteditable]') && ['[',']'].includes(ev.key)) {
        ev.preventDefault();
        dlg.querySelector(ev.key==='['?'[data-do=mode]':'[data-do=solo]').click();
        return;
      }
      if (ev.key !== 'Escape') return;
      ev.preventDefault();
      ev.stopPropagation();
      if (ev.repeat) return;
      const input = ev.target;
      if (!el('finder').hidden && (input!==el('find') || !input.value)) return showFinder(false);
      if (rangeMode && (tab==='text'||tab==='excerpt') && el('finder').hidden && !input.matches('input[type=search]')) {
        resetAnchor(); refreshRows(); return;
      }
      if (input.matches('input[type="search"]') && input.value) {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        return;
      }
      requestClose();
    };
    dlg.oncancel = (ev) => {
      ev.preventDefault();
      requestClose();
    };
    dlg.onpaste = (ev) => {
      if (!locked && ev.target === el('line')) pastePicture(ev, ev.target, tell);
    };
    dlg.oninput = (ev) => {
      ev.stopPropagation();
      if (ev.target === el('find')) return findSettings();
      if (ev.target === el('recent')) { recentCount=ev.target.value; return; }
      remember(ev.target);
      if (ev.target===el('noise') || ev.target===el('noise-scope')) {
        clearTimeout(noiseTimer);
        if (ev.target===el('noise')) noiseTimer=setTimeout(noisePreview,160);
        else noisePreview();
        return;
      }
      if (ev.target.closest('#px-easy')) {
        if (ev.target===el('sample')) inferSamples();
        clearTimeout(easyTimer);
        if (ev.target===el('effect') || ev.target===el('easy-scope')) easyPreview();
        else easyTimer=setTimeout(easyPreview,160);
        return;
      }
      const id = ev.target.id;
      if (id === 'px-original') updatePairing();
      if (id === 'px-url') C.previewAddress(ev.target);
      if (id === 'px-banner-url') bannerFeedback();
      if (id === 'px-search' || id === 'px-filter') {
        resetAnchor();
        search = val('search');
        filter = val('filter');
        showLimit = 100;
        refreshRows();
      }
      if (['px-other', 'px-query', 'px-category'].includes(id)) {
        other = on('other');
        query = val('query');
        category = val('category');
        index = -1;
        if (id === 'px-query') {
          el('gallery').innerHTML = mediaList();
          host.querySelector('[data-do="full"]')?.closest('.px-box')?.remove();
        } else panel(false);
      }
      if (tab === 'excerpt') {
        Object.assign(excerpt, { title: val('et'), orig: on('eo'), fold: on('ef'), label: val('el') });
        if (id === 'px-eo') updatePairWarning();
      }
      if (tab === 'out') {
        if (
          ['px-range', 'px-fold', 'px-type', 'px-split', 'px-limit', 'px-first'].includes(id) ||
          /^px-s[0-9]+$/.test(id)
        )
          el('html').replaceChildren();
        if (
          ['px-range', 'px-scale', 'px-format', 'px-cw', 'px-pw', 'px-ph'].includes(id) ||
          /^px-s[0-9]+$/.test(id)
        )
          el('png').replaceChildren();
        if (/^px-s[0-9]+$/.test(id)) el('range').value = 'choose';
        if (id === 'px-range' || /^px-s[0-9]+$/.test(id)) updatePairWarning();
      }
      if (id === 'px-range') el('scene-list').open = val('range') === 'choose';
      if (id === 'px-split') el('limit').value = val('split') === 'chars' ? 5000 : 1;
      if (id === 'px-cw') el('pw').value = 'custom';
    };
    dlg.onchange = async (ev) => {
      ev.stopPropagation();
      const t = ev.target;
      if (host.contains(t)) remember(t);
      if (t.dataset.pick) return;
      if (!t.files?.length || locked) return;
      try {
        locked = true;
        if (t === el('import')) {
          if (drafts.has('regex:rules:') && !confirm('작성 중인 규칙을 파일 내용으로 바꿀까요?')) return;
          let f = JSON.parse(await t.files[0].text());
          el('rules').value = JSON.stringify(f.rules || f, null, 2);
          remember(el('rules'));
          return;
        }
        let files = [];
        for (const f of t.files) {
          const src = await C.read(f);
          if (!PM.url(src, true)) err('PNG, JPG, GIF, WebP를 선택하세요.');
          files.push({ name: f.name, src });
        }
        if (t === el('photos')) {
          (x.files ||= []).unshift(...files);
          category = 'local';
          index = -1;
          query = '';
          other = false;
          commit();
          index = g.findIndex((a) => a.src === files[0].src);
          panel();
        }
        if (t === el('banner-file')) {
          bannerDraft = { src: files[0].src };
          drafts.set('banner:file:', { tab: 'banner', value: true });
          drafts.delete('banner:banner-url:');
          el('banner-url').value = '';
          bannerFeedback();
          el('proof').innerHTML = pic(bannerDraft.src);
        }
      } catch (error) {
        tell(error.message);
      } finally {
        locked = false;
      }
    };
    panel();
    view();
    if(start==='pm-find')showFinder(true);
  }
  return { open, pastePicture };
})();
