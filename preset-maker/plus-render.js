// Edits belong to the manuscript. Hiding, name changes, translations and decoration
// are projections on a copy. Every displayed line carries its original location.
window.PlusRender = (() => {
  'use strict';
  const e = PM.esc,
    lines = (t) => String(t ?? '').split(/\r\n?|\n/),
    parse = (h) => new DOMParser().parseFromString(h, 'text/html');
  const valid = (s) => PM.url(s, true),
    mono = (l) => l.preset.kind === 'simple-log',
    folio = (l) => PMFolio.isFolio(l.preset.kind);
  const speech = (t) =>
    PMSyntax.speechLine(
      t.trim().replace(/^(?:(?:\{#[\da-f]{3,6}\}|\[C\]|\[\|\]|\[<\]|\[>\])\s*){1,3}/i, ''),
    );
  function photo(t, l) {
    const m = t.match(/\[IMG(?:\s+|:)(.+?)\]\s*$/i);
    if (!m) return '';
    const key = m[1]
      .split('|')[0]
      .trim()
      .replace(/(?:\s+@|:)\d{1,3}$/, '');
    const it = mono(l) && l.simpleLog?.images?.find((x) => x.name === key);
    return valid(key) || valid(it?.src || it?.arca);
  }
  const stamp = (s, i) => s.id + ':' + i;
  const marker = /^\[(?:HR\d?|GAP|\/?접기[^\]]*)\]$/i;
  const originalProse = (v, l) => v.trim() && !marker.test(v.trim()) && !photo(v, l);
  // Only the extra physical lines on the longer side may be ignored.
  // Inspect the raw lines: a hidden block is not an empty line.
  function comparableRows(t, o, saved) {
    // Filling an already confirmed blank slot must not shift earlier pairs.
    // A change in either line count invalidates the saved layout.
    if (t.length > o.length && saved?.body === t.length && saved.original === o.length) return true;
    const longer = t.length > o.length ? t : o;
    for (let i = Math.min(t.length, o.length); i < longer.length; i++)
      if (longer[i].trim()) return false;
    return true;
  }
  function alignedRows(t, o, l) {
    // A trailing blank can make counts match when a photo has no matching slot.
    return comparableRows(t, o) && !t.some((v, i) =>
      v.includes('[') && o[i]?.trim() && !photo(o[i], l) && photo(v, l));
  }
  function pairingMode(t, o, l, preferred, saved) {
    if (preferred === 'rows' || preferred === 'prose')
      return comparableRows(t, o, saved) ? preferred : 'prose';
    return alignedRows(t, o, l) ? 'rows' : 'prose';
  }
  // Pair the complete scene before any row selection. Only positions matter:
  // different languages need not share a single character.
  function pairing(l, s) {
    const t = lines(s.body), o = lines(s.parallel);
    const body = maskLines(t, l.plus?.noise);
    const originals = maskLines(o, l.plus?.noise);
    const equal = t.length === o.length;
    const confirmed = s.parallelMode === 'rows' || s.parallelMode === 'prose';
    const comparable = comparableRows(t, o, confirmed && s.parallelSlots);
    const pairs = [], pending = [];
    let difference = null;
    const mode = pairingMode(t, o, l, s.parallelMode, s.parallelSlots);
    const fallback = s.parallelMode === 'rows' && mode === 'prose';
    if (s.parallel) {
      const slots = [], byRow = [];
      for (let i = 0; i < originals.length; i++)
        if (originals[i] && originalProse(originals[i], l)) {
          slots.push(i);
          byRow[i] = i;
        }
      let j = 0;
      for (let i = 0; i < body.length; i++) {
        if (!body[i] || !originalProse(body[i], l)) continue;
        const prose = slots[j++];
        const row = byRow[i];
        if (comparable && row !== prose) {
          difference ??= { i, row, prose };
          if (!confirmed) pending[i] = true;
        }
        // Flag only affected lines. The saved choice and actual pair stay untouched.
        if (fallback && row !== prose) pending[i] = 'fallback';
        const source = mode === 'prose' ? prose : row;
        if (source !== undefined) pairs[i] = originals[source];
      }
    }
    return { t, body, originals, pairs, mode, difference, equal, comparable, pending };
  }
  function rows(l, includeHidden = false) {
    let out = [];
    l.scenes.forEach((s, n) => {
      if (!includeHidden && s.hidden) return;
      const { t, body, pairs, pending } = pairing(l, s);
      for (let i = 0; i < t.length; i++) {
        const line = t[i],
          img = photo(line, l),
          key = stamp(s, i),
          say = img ? null : speech(line);
        const item = { key, n, i, s, line, img, say, orig: pairs[i] || '', shown: body[i] };
        if (pending[i]) item.checkPair = pending[i];
        out.push(item);
      }
    });
    return out;
  }
  // Use the same scene and row scope as the export. Never embed the notice in the output.
  function pairingWarning(l, items, { excerpt = false } = {}) {
    const dual = l.plus?.dual;
    if (!excerpt && !['all', 'fold', 'say'].includes(dual)) return '';
    const scenes = new Set(), fallback = new Set();
    // Excerpts include selected originals independently of the main output filters.
    const display = excerpt ? null : lineFormatter(l.plus);
    for (const r of items ?? rows(l)) {
      if (!r.checkPair || r.s.hidden) continue;
      if (display) {
        const line = display(r);
        if (!line?.trim() || !includeOriginal(dual, r, line)) continue;
      }
      (r.checkPair === 'fallback' ? fallback : scenes).add(r.n + 1);
    }
    const notices = [];
    if (fallback.size)
      notices.push('원문 연결 변경 · 장면 ' + [...fallback].join(', ') +
        '\n줄 수가 달라 ‘같은 줄끼리’ 대신 문단 순서로 연결 중이에요. 규칙 → 원문 병기에서 본문과 줄 수를 맞춘 뒤 ‘원문 적용’을 눌러 주세요. 원문이 없는 자리는 빈 줄로 두세요.');
    if (scenes.size)
      notices.push('원문 연결 확인 · 장면 ' + [...scenes].join(', ') +
        '\n짝이 달라질 수 있어요. 규칙 → 원문 병기에서 연결 방식을 확인하고 ‘원문 적용’을 눌러 주세요.');
    return notices.join('\n\n');
  }
  function gallery(l) {
    let a = [];
    function add(src, name, kind, extra = {}) {
      if (valid(src)) a.push({ src, name, kind, ...extra });
    }
    add(l.image?.src, '대표 이미지', 'main');
    add(l.plus?.banner?.src, '상단 배너', 'banner');
    l.folioPeople?.forEach((p, i) =>
      add(p.src, p.name || ['캐릭터', '유저'][i] || '인물', 'profile', { person: i }),
    );
    for (const r of rows(l, true))
      if (r.img)
        add(r.img, (r.s.title || '장면 ' + (r.n + 1)) + ' · ' + (r.i + 1) + '행', 'body', { row: r });
    for (const v of l.plus?.files || []) add(v.src, v.name, 'local');
    const seen = new Set(a.map((x) => x.src));
    function collect(x, path, depth = 0) {
      if (!x || depth > 8) return;
      if (typeof x === 'object')
        for (const [k, v] of Object.entries(x)) {
          if (
            typeof v === 'string' &&
            ['src', 'arca', 'img', 'image', 'iconSrc', 'url', 'pngUrl'].includes(k) &&
            valid(v) &&
            !seen.has(v)
          ) {
            add(v, x.name || path, 'local');
            seen.add(v);
          } else if (typeof v === 'object') collect(v, path, depth + 1);
        }
    }
    collect(l.collections, '사진 모음');
    collect(l.designImages, '디자인');
    collect(l.simpleLog, '심플로그');
    collect(l.values, '프리셋');
    collect(l.custom, '사용자 이미지');
    collect(l.scenes, '장면 이미지');
    return a;
  }
  function pairedTag(first, last) {
    const tag = first.match(/^<([\p{L}\d_.:-]+)(?:\s[^<>]*)?>$/u);
    if (tag) return !/\/\s*>$/.test(first) && last.toLowerCase() === '</' + tag[1].toLowerCase() + '>';
    for (const [open, close] of ['[]', '【】', '〔〕', '《》', '{}', '（）', '()', '┌┘', '╔╝', '┏┛']) {
      if (!first.startsWith(open) || !first.endsWith(close)) continue;
      const name = first.slice(1, -1).toLowerCase();
      if (!name.trim() || name.includes(open) || name.includes(close)) return false;
      return last.toLowerCase() === open + '/' + name + close ||
        last.toLowerCase() === open + name + ' 끝' + close;
    }
    return false;
  }
  function nestedRanges(chunk, first, last, offset, intervals) {
    // Scan the two literal delimiters independently, once each. A matched outer
    // pair replaces its children. An unclosed opener leaves only complete pairs hidden.
    const stack = [];
    let start = chunk.indexOf(first), end = chunk.indexOf(last);
    while (end !== -1) {
      if (start !== -1 && start < end) {
        stack.push({ start, count: intervals.length });
        start = chunk.indexOf(first, start + first.length);
      } else {
        const open = stack.pop();
        if (open) {
          intervals.length = open.count;
          intervals.push({ start: offset + open.start, end: offset + end + last.length });
        }
        end = chunk.indexOf(last, end + last.length);
      }
    }
  }
  function hiddenRanges(body, patterns) {
    const intervals = [];
    let rows;
    for (const item of patterns || []) {
      if (item.enabled === false || !item.text) continue;
      // Only newly marked rules reserve {값}. Existing rules can contain it literally.
      const pieces = item.text.replace(/\r\n?/g, '\n').split(item.slot === '{값}' ? item.slot : /\.\.\.|…/),
        first = pieces[0],
        last = pieces.at(-1);
      if (!first || !last) continue;
      // Keep scene-relative positions for row selection and parallel text.
      // A missing closing delimiter in one row cannot consume the next row.
      const paired = pieces.length === 2 && pairedTag(first, last);
      const chunks = item.lineOnly ? (rows ??= body.split('\n')) : [body];
      let offset = 0;
      for (const chunk of chunks) {
        if (paired) {
          nestedRanges(chunk, first, last, offset, intervals);
          offset += chunk.length + 1;
          continue;
        }
        let start = 0;
        while ((start = chunk.indexOf(first, start)) !== -1) {
          let end = start + first.length;
          for (let i = 1; i < pieces.length; i++) {
            const part = pieces[i];
            if (!part) continue;
            const k = chunk.indexOf(part, end);
            if (k < 0) { end = -1; break; }
            end = k + part.length;
          }
          if (end < 0) break;
          intervals.push({ start: offset + start, end: offset + end });
          start = end;
        }
        offset += chunk.length + 1;
      }
    }
    return intervals.sort((a, b) => a.start - b.start);
  }
  // Resolve a complete scene before picking rows or matching the two languages.
  // null marks a hidden line, distinct from an intentional blank line.
  function maskLines(input, patterns) {
    if (!patterns?.length) return input;
    const ranges = hiddenRanges(input.join('\n'), patterns);
    if (!ranges.length) return input;
    let start = 0, first = 0;
    return input.map(line => {
      const end = start + line.length;
      while (first < ranges.length && ranges[first].end <= start) first++;
      let cursor = start, text = '';
      for (let i = first; i < ranges.length && ranges[i].start < end; i++) {
        const span = ranges[i];
        if (span.start > cursor) text += line.slice(cursor - start, span.start - start);
        cursor = Math.max(cursor, span.end);
        if (cursor >= end) break;
      }
      text += line.slice(cursor - start);
      const removed = cursor !== start && !text.trim();
      start = end + 1;
      return removed ? null : text;
    });
  }
  // Keep the pre-export notice in sync with alias, style and dialogue filters.
  function lineFormatter(x) {
    const rules = new Map((x.styled || []).map((a) => [a.raw, a.text]));
    const names = new Map((x.alias || []).filter((a) => a.from).map((a) => [a.from, a.to || '']));
    const pattern = names.size
      ? new RegExp(
          [...names.keys()]
            .sort((a, b) => b.length - a.length)
            .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
            .join('|'),
          'g',
        )
      : null;
    return r => {
      let line = r.shown;
      if (line === null || r.img) return line;
      if (pattern) line = line.replace(pattern, (name) => names.get(name));
      return rules.has(line) ? rules.get(line) : line;
    };
  }
  function includeOriginal(dual, r, line) {
    return dual === 'fold' || dual === 'all' || (dual === 'say' && (r.say || /["“「『‘']/.test(line)));
  }
  function project(l, all = rows(l), opt = {}) {
    const x = l.plus || {},
      groups = new Map(),
      refs = new Map(),
      display = lineFormatter(x);
    const allowed = opt.pick, hidden = opt.mediaToHide || PMWorkshop.hiddenURLs(l);
    for (const r of all) {
      let g = groups.get(r.s);
      if (!g) {
        g = { data: [], orig: [] };
        groups.set(r.s, g);
      }
      if (allowed && !allowed.has(r.key)) continue;
      if (r.img && hidden.has(r.img)) continue;
      const line = display(r);
      if (line === null) continue;
      let add = (t, kind = 'source') => {
        for (let part of lines(t)) {
          refs.set(stamp(r.s, g.data.length), { ...r, kind, shown: part });
          g.data.push(part);
        }
      };
      add(line);
      if (!r.orig.trim() || r.img || !line.trim()) continue;
      if (x.dual === 'fold') g.orig.push([r, r.orig]);
      else if (includeOriginal(x.dual, r, line)) add(r.orig, 'original');
    }
    const scenes = [];
    for (const [s, g] of groups) {
      if (!g.data.length) continue;
      if (g.orig.length) {
        for (const [r, t] of [
          [g.orig[0][0], '[접기 원문 보기]'],
          ...g.orig,
          [g.orig.at(-1)[0], '[/접기]'],
        ]) {
          refs.set(stamp(s, g.data.length), { ...r, kind: 'original' });
          g.data.push(t);
        }
      }
      scenes.push({ ...s, body: g.data.join('\n') });
    }
    return { scenes, refs };
  }
  function visible(l, items) {
    const lookup = new Map();
    for (const r of project(l).refs.values())
      if (r.kind === 'source') {
        const prior = lookup.get(r.key);
        if (prior) prior.line += '\n' + r.shown;
        else lookup.set(r.key, { ...r, line: r.shown, say: r.img ? null : speech(r.shown) });
      }
    return items.map((r) => lookup.get(r.key)).filter(Boolean);
  }
  const safeColor = (c, fallback) => (/^#[0-9a-f]{6}$/i.test(c) ? c : fallback);
  function luminance(c) {
    return safeColor(c, '#ffffff')
      .slice(1)
      .match(/../g)
      .reduce((sum, ch, i) => {
        const v = parseInt(ch, 16) / 255;
        return (
          sum + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
        );
      }, 0);
  }
  function readable(bg, fg) {
    const a = luminance(bg),
      b = luminance(fg);
    if (safeColor(fg, '') && (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5) return fg;
    return a > 0.179 ? '#000000' : '#ffffff';
  }
  function core(l, publish) {
    if(publish && mono(l))return PMSimple.output(l,true);
    return publish && folio(l) ? PMFolio.render(l, true) : PM.render(l);
  }
  function render(l, opt = {}) {
    const x = l.plus || {},
      pub = !!opt.publish;
    const hidden=PMWorkshop.hiddenURLs(l);
    const { scenes, refs } = project(l, rows(l), {...opt,mediaToHide:hidden});
    if (!scenes.length) return '';
    const v = { ...l, scenes, primarySceneId: l.primarySceneId || l.scenes[0]?.id };
    if (!mono(v) && hidden.size && hidden.has(String(v.image?.src || '').trim())) v.image = { ...v.image, src: '' };
    if (v.preset.design?.editor?.repeat && scenes.length === 1 && l.scenes.length > 1) {
      const s = scenes[0];
      if (!v.preset.design.editor.sharedTitle) v.title = s.title;
      if (s.id !== v.primarySceneId) v.subtitle = s.subtitle ?? v.subtitle;
    }
    if (opt.tail) {
      v.title = '';
      v.subtitle = '';
      v.image = { ...l.image, src: '' };
      v.folioPeople = [];
      v.folioArchive = '';
      v.folioTags = '';
      v.folioPrompt = '';
      v.folioModel = '';
      v.values = { ...v.values, youtube: '', caption: '' };
    }
    if (mono(v)) {
      v.simpleLog = PM.clone(l.simpleLog);
      v.simpleLog.pmHidden = [...hidden];
      PMSimple.enter(v);
      // A tray picture may have a local original, an upload address and an icon address.
      // Hiding it must also suppress copies used as CSS backgrounds or as a cover.
      if(hidden.size){
        for(const image of v.simpleLog.images||[]){
          if([image.src,image.arca,image.iconArca].some(u=>u&&hidden.has(String(u).trim()))){
            image.src=image.arca=image.iconArca='';image.pmSkip=true;
          }
        }
        const withheld=u=>hidden.has(String(u||'').trim());
        if(withheld(v.simpleLog.cover.img))v.simpleLog.cover.img='';
        for(const ed of Object.values(v.simpleLog.editions||{})){
          if(ed && withheld(ed.extraURL))ed.extraURL='';
        }
        for(const item of v.simpleLog.logs)if(withheld(item.icon))item.icon='';
      }
      if (opt.tail) {
        v.simpleLog.info = [];
        v.simpleLog.pmNoCover = true;
        v.simpleLog.cover.img = '';
        v.simpleLog.cover.pick = '';
        v.simpleLog.cover.lines = '';
      }
    }
    const html = mono(v) && opt.rich ? PMSimple.rich(v) : mono(v) && !pub ? PMSimple.forPreview(v) : core(v, pub);
    const doc = parse(html),
      root = doc.body;
    if (mono(v)) {
      // Web documents and images use the preview's photos without its append controls.
      if (opt.excludeEditorControls) root.querySelectorAll('[data-pend]').forEach(node => node.remove());
      for (const node of root.querySelectorAll('[data-pl],[data-pi],[data-card]')) {
        let [j, i] = (node.dataset.pl || node.dataset.pi || node.dataset.card).split(':');
        if (!scenes[j]) continue;
        Object.assign(node.dataset, { scene: scenes[j].id, line: i, pmFocus: 'body' });
      }
    }
    for (const node of root.querySelectorAll('[data-scene][data-line]')) {
      const r = refs.get(node.dataset.scene + ':' + node.dataset.line);
      if (!r) continue;
      node.dataset.line = r.i;
      if (r.kind === 'original') {
        node.style.fontSize = '0.88em';
        const color = readable(l.style.paper, l.style.ink);
        node.style.color =
          'rgba(' +
          color
            .slice(1)
            .match(/../g)
            .map((ch) => parseInt(ch, 16))
            .join(',') +
          ',0.83)';
        node.dataset.pmFocus = 'original';
      }
      if (opt.select?.has(r.key)) {
        node.style.outline = '2px solid #8888cc';
        node.style.outlineOffset = '2px';
      }
    }
    const decor = x.decor || {};
    const colors = mono(l) ? l.simpleLog?.style : null;
    const paper = colors ? (colors.bgMode === 'solid' ? colors.solidBg : colors.paperA) : l.style.paper;
    const ink = colors?.ink || l.style.ink;
    // Imported HTML has a typography wrapper around the actual paper.
    const outer = root.firstElementChild;
    const sheet =
      outer?.style.maxWidth ||
      (l.preset.kind === 'custom' && outer?.firstElementChild?.style.maxWidth) ||
      '100%';
    const panel =
      'background-color:' + safeColor(paper, '#ffffff') + ';color:' + readable(paper, ink) + ';';
    for (const im of root.querySelectorAll('img')) {
      if (hidden.has(im.getAttribute('src'))) {
        im.remove();
        continue;
      }
      const inBody = !!im.closest('[data-line],figure[data-scene],[data-pl],[data-pi]');
      if (!decor.active || (decor.target === 'body' && !inBody) || (decor.target === 'rest' && inBody))
        continue;
      if (
        !inBody &&
        (im.style.borderRadius === '50%' ||
          im.parentElement?.style.borderRadius === '50%' ||
          (folio(l) &&
            l.folioPeople?.some(
              (p) => p.src === im.getAttribute('src') && im.parentElement?.style.aspectRatio,
            )))
      )
        continue;
      let c = /^#[a-f0-9]{6}$/i.test(decor.color) ? decor.color : '#a8a5a0';
      Object.assign(im.style, {
        boxSizing: 'border-box',
        borderRadius: Math.max(0, Math.min(32, +decor.radius || 0)) + 'px',
        border: { thin: '1px solid ', double: '4px double ', frame: '10px solid ' }[decor.border]
          ? { thin: '1px solid ', double: '4px double ', frame: '10px solid ' }[decor.border] + c
          : '0',
        boxShadow: decor.shadow ? '0 4px 16px rgba(0,0,0,.16)' : 'none',
      });
    }
    if (opt.tail) {
      // Only the first part carries the cover. Keep subsequent scene markup and its ancestors.
      let el = root.querySelector('[data-line],[data-pm-focus="body"],details');
      if (el) {
        while (el && el !== root) {
          if (el.matches('details,section:not([data-pm-unit])')) break;
          el = el.parentElement;
        }
        if (!el || el === root) el = root.querySelector('[data-line],[data-pm-focus="body"]');
        while (el && el !== root) {
          while (
            el.previousElementSibling &&
            !el.previousElementSibling.matches('[data-line]') &&
            !el.previousElementSibling.querySelector('[data-line]')
          )
            el.previousElementSibling.remove();
          el = el.parentElement;
        }
      }
    }
    let b = x.banner;
    if (!opt.tail && b?.enabled && !hidden.has(b.src) && !hidden.has(b.output) && valid(b.output || b.src)) {
      root.querySelectorAll('article').forEach((a) => (a.style.minHeight = '0'));
      let fig = doc.createElement('figure');
      fig.dataset.pmFocus = 'banner';
      const percent = Math.max(10, Math.min(+b.width || 100, 100));
      fig.style.cssText = 'text-align:center;margin:0 auto 18px;width:' + percent + '%';
      // Both the fluid width and the fixed paper cap use the same percentage.
      fig.style.maxWidth = /^\d+(?:\.\d+)?px$/.test(sheet)
        ? (parseFloat(sheet) * percent) / 100 + 'px'
        : sheet;
      fig.innerHTML =
        '<img src="' +
        e(b.output || b.src) +
        '" alt="' +
        e(b.caption || '') +
        '" style="width:100%;max-width:100%;height:auto">' +
        (b.caption
          ? '<figcaption style="font-size:13px;' + panel + '">' + e(b.caption) + '</figcaption>'
          : '');
      root.prepend(fig);
    }
    if (!opt.tail && !folio(l) && x.credits) {
      root.querySelectorAll('article').forEach((a) => (a.style.minHeight = '0'));
      const head = doc.createElement('div');
      head.style.cssText = 'text-align:center;margin:16px auto;line-height:1.7;font-size:13px';
      head.style.cssText += ';' + panel;
      head.style.maxWidth = sheet;
      head.innerHTML =
        (l.folioPeople || [])
          .map(
            (p, i) =>
              '<span data-pm-focus="person" data-field="' +
              i +
              '" style="display:inline-block;vertical-align:top;padding:6px 12px;max-width:100%">' +
              (valid(p.src) && !hidden.has(p.src)
                ? '<img src="' +
                  e(p.src) +
                  '" style="display:block;width:74px;height:74px;object-fit:cover;border-radius:50%;margin:auto">'
                : '') +
              e(p.name) +
              '<br>' +
              e(p.note) +
              '</span>',
          )
          .join('') +
        '<div>' +
        [
          l.folioArchive,
          l.folioPrompt && 'PROMPT · ' + l.folioPrompt,
          l.folioModel && 'MODEL · ' + l.folioModel,
        ]
          .filter(Boolean)
          .map(e)
          .join('　') +
        '</div>';
      root.insertBefore(
        head,
        root.firstChild?.dataset?.pmFocus === 'banner' ? root.children[1] || null : root.firstChild,
      );
    }
    if (opt.interactive && folio(l)) {
      for (const el of root.querySelectorAll('img')) {
        let i = l.folioPeople?.findIndex((p) => p.src && el.getAttribute('src') === p.src);
        if (i >= 0 && !el.closest('[data-line]'))
          Object.assign(el.dataset, { pmFocus: 'person', field: i });
      }
      for (const el of root.querySelectorAll('div,span,b,strong,p'))
        if (!el.closest('[data-pm-focus]') && !el.children.length && el.textContent.trim()) {
          let i = l.folioPeople?.findIndex(
            (p) => p.name === el.textContent.trim() || p.note === el.textContent.trim(),
          );
          if (i >= 0) Object.assign(el.dataset, { pmFocus: 'person', field: i });
          else if (l.folioArchive === el.textContent.trim()) el.dataset.pmFocus = 'archive';
        }
    }
    if (opt.fold && opt.fold !== 'keep')
      root
        .querySelectorAll('details')
        .forEach((n, i) => (n.open = opt.fold === 'all' || (opt.fold === 'first' && i === 0)));
    if (opt.interactive && mono(l)) {
      for (const n of root.querySelectorAll('span,div,h1,h2,strong,b,p'))
        if (!n.children.length && l.title && n.textContent.trim() === l.title.trim())
          n.dataset.pmFocus = 'title';
    }
    return doc.head.innerHTML + root.innerHTML;
  }
  function main(l, publish = false, rich = false) {
    if(rich)return render(l,{publish,rich:true});
    const x = l.plus;
    if (
      !x ||
      !(
        x.banner?.enabled ||
        x.credits ||
        x.decor?.active ||
        x.noise?.length ||
        x.alias?.length ||
        x.hidden?.length ||
        x.styled?.length ||
        (x.dual && x.dual !== 'off')
      )
    )
      return core(l, publish);
    return render(l, { publish, rich });
  }
  // Resolve protocol-relative media only in the downloaded copy. A file:// page
  // cannot inherit https from the editor. Do not rewrite prose, links or code.
  function forDownload(html) {
    if (!html.includes('//')) return html;
    const full = /^<!doctype html>/i.test(html);
    const template = document.createElement('template');
    if (!full) template.innerHTML = html;
    const doc = full ? parse(html) : template.content;
    let changed = false;
    const absolute = (v) => v.replace(/^(\s*)\/\/(?=[^/\s])/, '$1https://');
    function css(value) {
      // Consume an entire url() or literal each time, including both quotes.
      // Replacing just the prefix would leave a closing quote for the next match.
      const token = /\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\burl\(\s*(?:"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|(?:\\[\s\S]|[^"'()\\])*)\s*\)/gi;
      return value.replace(token, (part) =>
        part.replace(/^(url\(\s*["']?)\/\/(?=[^/\s])/i, '$1https://'),
      );
    }
    for (const node of doc.querySelectorAll('img[src],source[src],video[src],audio[src],video[poster],input[type=image],[style],style')) {
      for (const attr of ['src', 'poster', 'style']) {
        const value = node.getAttribute(attr);
        if (!value || !value.includes('//') || (attr === 'src' && !node.matches('img,source,video,audio,input[type=image]'))) continue;
        const next = attr === 'style' ? css(value) : absolute(value);
        if (next !== value) {
          node.setAttribute(attr, next);
          changed = true;
        }
      }
      if (node.localName === 'style') {
        const next = css(node.textContent);
        if (next !== node.textContent) {
          node.textContent = next;
          changed = true;
        }
      }
    }
    if (!changed) return html;
    return full ? '<!doctype html>' + doc.documentElement.outerHTML : template.innerHTML;
  }
  function clean(h) {
    const d = parse(h);
    d.querySelectorAll('*').forEach((n) =>
      [...n.attributes].forEach((a) => {
        if (/^data-(pm-|scene$|line$|field$|pl$|pi$|card$|rk$|k$)|^on/i.test(a.name))
          n.removeAttribute(a.name);
      }),
    );
    return d.head.innerHTML + d.body.innerHTML;
  }
  return {
    visible,
    readable,
    render,
    main,
    clean,
    forDownload,
    rows,
    pairing,
    pairingMode,
    pairingWarning,
    alignedRows,
    photo,
    gallery,
    hiddenRanges,
    mono,
    folio,
    lines,
    speech,
  };
})();
