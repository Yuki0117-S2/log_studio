// Adapted from Log Folio R 1.0.0. Shared by the standalone page and preset editor.
window.LogCut = (() => {
  'use strict';
  const mediaAccept = 'image/png,image/jpeg,image/webp,image/gif',
    mediaEl = (id) => document.getElementById('lf-' + id);
  const uiState = { customQuoteCutTemplates: [] },
    storageKey = 'logstudio.quote.templates.1';
  let theme = {}, savedDesigns;
  function getColorTheme() {
    return theme;
  }
  function escapeHtml(v) {
    let n = document.createElement('div');
    n.textContent = String(v ?? '');
    return n.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function readDesigns() {
    try {
      savedDesigns = localStorage.getItem(storageKey);
      return normalizeQuoteCuts(JSON.parse(savedDesigns));
    } catch {
      return [];
    }
  }
  function saveDesigns(list) {
    // 07 and 10 share the same library. An older tab must not replace a newer list.
    try {
      if (localStorage.getItem(storageKey) !== savedDesigns) {
        alert('다른 창에서 디자인 목록이 바뀌었어요. 명대사 컷을 다시 열고 시도해 주세요.');
        return false;
      }
      const next = JSON.stringify(list);
      localStorage.setItem(storageKey, next);
      savedDesigns = next;
    } catch {
      alert('디자인 저장 공간이 부족합니다. JSON 파일을 저장해 주세요.');
    }
    uiState.customQuoteCutTemplates = list;
    return true;
  }
  function triggerBlobDownload(blob, name) {
    let a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name.replace(/[\\/:*?"<>|]/g, '_');
    (document.querySelector('dialog:modal:last-of-type') || document.body).append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return true;
  }
  // The image picker, gallery and banner use the same address checks. A delayed
  // load must not replace a later paste, a local file, or a different dialog.
  const checks = new WeakMap();
  function imageAddress(value, secure = false) {
    const s = value.trim();
    if (/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(s)) return s;
    if (!/^(?:https?:)?\/\/[^/]/i.test(s) || /[\s"'<>\\]/.test(s)) return '';
    try {
      const u = new URL(s.startsWith('//') ? 'https:' + s : s);
      if (!u.hostname || u.username || u.password || (secure && u.protocol !== 'https:')) return '';
      return s;
    } catch {
      return '';
    }
  }
  function resetCheck(input) {
    const prev = checks.get(input);
    if (prev) {
      clearTimeout(prev.timer);
      prev.box.remove();
      checks.delete(input);
    }
    input.removeAttribute('aria-invalid');
  }
  function previewAddress(input, apply) {
    resetCheck(input);
    const value = input.value.trim();
    if (!value) return;
    const box = document.createElement('div');
    box.className = 'ls-url-preview';
    box.setAttribute('role', 'status');
    box.style.cssText = 'margin:6px 0;font:13px/1.55 system-ui,sans-serif;overflow-wrap:anywhere;color:#55516c';
    (input.closest('.px-grid') || input.closest('label') || input).after(box);
    const state = { box };
    checks.set(input, state);
    const current = () => checks.get(input) === state && input.isConnected && input.value.trim() === value;
    function error(text) {
      if (!current()) return;
      box.textContent = text;
      box.style.color = '#a33147';
      input.setAttribute('aria-invalid', 'true');
    }
    const src = imageAddress(value, !!apply);
    if (!src) return error('이미지 주소를 확인하세요. https://로 시작하는 주소를 권장해요.');
    box.textContent = '사진을 확인하고 있어요…';
    state.timer = setTimeout(() => {
      if (!current()) return;
      const img = new Image();
      img.alt = '입력한 주소의 이미지 미리보기';
      img.referrerPolicy = 'no-referrer';
      img.style.cssText = 'display:block;max-width:100%;max-height:128px;border-radius:6px;object-fit:contain;margin:0';
      img.onerror = () => error('사진을 불러오지 못했어요. 주소와 접근 권한을 확인하거나 파일을 선택하세요.');
      img.onload = () => {
        if (!current()) return;
        if (apply) return apply(src);
        box.replaceChildren(img, img.naturalWidth + ' × ' + img.naturalHeight + ' px');
      };
      img.src = src.startsWith('//') ? 'https:' + src : src;
    }, 300);
  }
  function readFileAsDataUri(f) {
    return new Promise((ok, no) => {
      let r = new FileReader();
      r.onload = () => ok(r.result);
      r.onerror = () => no(Error('파일 읽기 실패'));
      r.readAsDataURL(f);
    });
  }
  async function urlToDataUri(url) {
    if (/^data:image\//i.test(url)) return url;
    const res = await fetch(url, { credentials: 'omit', signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw Error('이미지를 불러올 수 없습니다.');
    let u = await readFileAsDataUri(await res.blob());
    if (!safeCutImage(u)) throw Error('지원하지 않는 이미지입니다.');
    return u;
  }
  function loadImage$1(src) {
    return new Promise((ok, no) => {
      let i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(Error('이미지 변환 실패 · 외부 이미지는 파일로 등록해 주세요.'));
      i.src = src;
    });
  }
  async function readCutImageFile(file, label) {
    // Validate the same data URL used by the preview and export before replacing a good image.
    try {
      const src = safeCutImage(await readFileAsDataUri(file));
      if (src) {
        const image = new Image();
        image.src = src;
        await image.decode();
        if (image.naturalWidth && image.naturalHeight) return src;
      }
    } catch {
      // Reading and decoding failures both need a file-specific message.
    }
    throw Error(label + ' 파일을 읽을 수 없어요. PNG, JPG, WebP 또는 GIF 이미지를 선택해 주세요.');
  }
  var QUOTE_CUT_EXPORT_KIND = 'log-folio-quote-cut',
    CUSTOM_QUOTE_CUT_LIMIT = 12;
  var cutStyles = {
    ticket: ['극장 티켓', '가로형', '세로형'],
    anime: ['애니 자막', '레터박스 켜짐', '레터박스 꺼짐'],
    letterpress: ['엽서', '코튼지 (라이트)', '먹지 (다크)'],
    cover: ['매거진', '풀 화보', '화이트 프레임'],
    spread: ['잡지 펼침'],
  };
  var cutStampDefs = [
    ['none', '없음'],
    ['hanko', '사각 낙관'],
    ['roundseal', '원형 직인'],
    ['postmark', '우편 소인'],
    ['lotus', '연화문'],
    ['lattice', '팔각 꽃창살'],
    ['plum', '매화 인장'],
    ['swirl', '삼파문'],
    ['wax', '밀랍 인장'],
    ['astrolabe', '천체 문양'],
    ['gothic', '고딕 장미창'],
    ['deco', '아르데코'],
  ];
  var cutStampCache = Object.create(null);
  function cutStampSvg(id, sealChar) {
    if (!id || id === 'none') return '';
    if (cutStampCache[id]) return cutStampCache[id];
    function poly(r, sides, off) {
      var pts = [],
        i,
        a;
      for (i = 0; i < sides; i++) {
        a = (((i * 360) / sides + (off || 0) - 90) * Math.PI) / 180;
        pts.push((50 + r * Math.cos(a)).toFixed(2) + ',' + (50 + r * Math.sin(a)).toFixed(2));
      }
      return pts.join(' ');
    }
    var body = '',
      i;
    if (id === 'hanko') {
      var chars = Array.from(String(sealChar || '').trim() || '印').slice(0, 2);
      var fs = chars.length === 2 ? 26 : 44,
        ls = chars.length === 2 ? ' letter-spacing="1"' : '';
      return (
        '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor"><rect x="14" y="14" width="72" height="72" rx="5" stroke-width="3.4"/><rect x="20" y="20" width="60" height="60" rx="2" stroke-width="1.4"/></g>' +
        '<text x="50" y="52" text-anchor="middle" dominant-baseline="central" font-family="serif" font-size="' +
        fs +
        '" font-weight="700" fill="currentColor"' +
        ls +
        '>' +
        escapeHtml(chars.join('')) +
        '</text></svg>'
      );
    } else if (id === 'roundseal') {
      body =
        '<g fill="none" stroke="currentColor"><circle cx="50" cy="50" r="44" stroke-width="3"/><circle cx="50" cy="50" r="38" stroke-width="1.2"/><path d="M15 36H85 M15 64H85" stroke-width="1.6"/></g>' +
        '<text x="50" y="51" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-size="11" font-weight="700" letter-spacing="2.2" fill="currentColor">ARCHIVE</text><path d="M50 21l3 3-3 3-3-3Z M50 73l3 3-3 3-3-3Z" fill="currentColor"/>';
    } else if (id === 'postmark') {
      body =
        '<g fill="none" stroke="currentColor"><circle cx="36" cy="50" r="26" stroke-width="2.2"/><circle cx="36" cy="50" r="22" stroke-width="1.1"/><path d="M16 41H56 M16 59H56" stroke-width="1.3"/>' +
        '<path d="M64 40q8-6 16 0t16 0 M64 50q8-6 16 0t16 0 M64 60q8-6 16 0t16 0" stroke-width="2" stroke-linecap="round"/></g>' +
        '<text x="36" y="50" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-size="10" font-weight="700" letter-spacing="1" fill="currentColor">FOLIO</text>';
    } else if (id === 'wax') {
      var rim = '';
      for (i = 0; i < 120; i++) {
        var angle = (i * Math.PI) / 60,
          radius = 44 + 1.6 * Math.cos(12 * angle) + 0.7 * Math.sin(5 * angle);
        rim +=
          (i ? 'L' : 'M') +
          (50 + radius * Math.cos(angle)).toFixed(2) +
          ' ' +
          (50 + radius * Math.sin(angle)).toFixed(2);
      }
      body =
        '<g fill="none" stroke="currentColor"><path d="' +
        rim +
        'Z" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="50" r="32" stroke-width="1.6"/><circle cx="50" cy="50" r="28" stroke-width=".9"/></g>' +
        '<path d="M50 31 L54 46 L69 50 L54 54 L50 69 L46 54 L31 50 L46 46 Z" fill="currentColor" opacity=".8"/>';
    } else if (id === 'lotus') {
      for (i = 0; i < 8; i++)
        body +=
          '<g transform="rotate(' +
          i * 45 +
          ' 50 50)"><path d="M50 11 C57 20 57 32 50 38 C43 32 43 20 50 11 Z" fill="none" stroke="currentColor" stroke-width="2.1"/><path d="M50 17 C53 23 53 30 50 34 C47 30 47 23 50 17 Z" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M50 11 L50 5.5" stroke="currentColor" stroke-width="1.4"/></g><g transform="rotate(' +
          (i * 45 + 22.5) +
          ' 50 50)"><path d="M50 14 Q55 24 50 34 Q45 24 50 14 Z" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".85"/></g>';
      body =
        '<circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="1.2"/>' +
        body +
        '<circle cx="50" cy="50" r="11" fill="none" stroke="currentColor" stroke-width="2.1"/><circle cx="50" cy="50" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="50" cy="50" r="2.2" fill="currentColor"/>';
    } else if (id === 'lattice') {
      for (i = 0; i < 8; i++)
        body +=
          '<g transform="rotate(' +
          i * 45 +
          ' 50 50)"><path d="M50 8 L50 22 M43 13 L50 20 L57 13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="miter"/><path d="M44 25 L50 19 L56 25 L50 34 Z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M38 11 L38 18 L44 18 M62 11 L62 18 L56 18" fill="none" stroke="currentColor" stroke-width="1.5"/></g>';
      body =
        '<polygon points="' +
        poly(46, 8, 22.5) +
        '" fill="none" stroke="currentColor" stroke-width="2.6"/><polygon points="' +
        poly(41.5, 8, 22.5) +
        '" fill="none" stroke="currentColor" stroke-width="1.4"/><polygon points="' +
        poly(25, 8, 0) +
        '" fill="none" stroke="currentColor" stroke-width="1.6"/>' +
        body +
        '<rect x="43" y="43" width="14" height="14" transform="rotate(45 50 50)" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="50" cy="50" r="3.2" fill="currentColor"/>';
    } else if (id === 'plum') {
      for (i = 0; i < 5; i++)
        body +=
          '<g transform="rotate(' +
          i * 72 +
          ' 50 50)"><path d="M50 38 C36 33 34 15 50 12 C66 15 64 33 50 38 Z" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M50 35 C41 31 40 20 50 18 C60 20 59 31 50 35" fill="none" stroke="currentColor" stroke-width="1.1"/><line x1="50" y1="41" x2="50" y2="27" stroke="currentColor" stroke-width="1.2"/><circle cx="50" cy="25.5" r="1.6" fill="currentColor"/></g><g transform="rotate(' +
          (i * 72 + 36) +
          ' 50 50)"><line x1="50" y1="40" x2="50" y2="33" stroke="currentColor" stroke-width="1.2"/><circle cx="50" cy="31.5" r="1.4" fill="currentColor"/></g>';
      body =
        '<circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="50" cy="50" r="41.5" fill="none" stroke="currentColor" stroke-width="1.1" stroke-dasharray="3 2.5"/>' +
        body +
        '<circle cx="50" cy="50" r="7.5" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="50" cy="50" r="2.6" fill="currentColor"/>';
    } else if (id === 'swirl') {
      for (i = 0; i < 3; i++)
        body +=
          '<g transform="rotate(' +
          i * 120 +
          ' 50 50)"><path d="M50 50 C50 33 66 23 81 32 C92 38 92 55 83 66" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M50 50 C54 38 66 32 76 38" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".75"/><circle cx="64" cy="34" r="3" fill="none" stroke="currentColor" stroke-width="1.5"/></g>';
      body =
        '<circle cx="50" cy="50" r="45.5" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="50" cy="50" r="40.5" fill="none" stroke="currentColor" stroke-width="1.2"/>' +
        body +
        '<circle cx="50" cy="50" r="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/>';
    } else if (id === 'astrolabe') {
      for (i = 0; i < 12; i++)
        body +=
          '<line x1="50" y1="6" x2="50" y2="' +
          (i % 3 === 0 ? 17 : 12) +
          '" stroke="currentColor" stroke-width="' +
          (i % 3 === 0 ? 1.8 : 1.1) +
          '" transform="rotate(' +
          i * 30 +
          ' 50 50)"/>';
      body =
        '<circle cx="50" cy="50" r="45.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="50" cy="50" r="39" fill="none" stroke="currentColor" stroke-width="1.1"/><circle cx="50" cy="50" r="24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2.2 2.4"/><ellipse cx="50" cy="50" rx="38" ry="15" transform="rotate(-28 50 50)" fill="none" stroke="currentColor" stroke-width="1.3"/><ellipse cx="50" cy="50" rx="38" ry="15" transform="rotate(28 50 50)" fill="none" stroke="currentColor" stroke-width="1.3"/>' +
        body +
        '<path d="M50 22 L54.5 45.5 L78 50 L54.5 54.5 L50 78 L45.5 54.5 L22 50 L45.5 45.5 Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="miter"/><path d="M56 32 A15 15 0 1 0 56 68 A11 11 0 1 1 56 32 Z" fill="currentColor" opacity=".35"/><circle cx="50" cy="50" r="3.2" fill="currentColor"/>';
    } else if (id === 'gothic') {
      for (i = 0; i < 8; i++)
        body +=
          '<g transform="rotate(' +
          i * 45 +
          ' 50 50)"><path d="M43 36 L43 18 Q50 9 57 18 L57 36" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M46.5 34 L46.5 21 Q50 15 53.5 21 L53.5 34" fill="none" stroke="currentColor" stroke-width="1.1"/><circle cx="50" cy="18.5" r="2.2" fill="none" stroke="currentColor" stroke-width="1.2"/></g>';
      body =
        '<circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="50" cy="50" r="41" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="50" cy="50" r="15" fill="none" stroke="currentColor" stroke-width="2"/>' +
        body +
        '<polygon points="' +
        poly(12, 8, 22.5) +
        '" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="50" cy="50" r="3" fill="currentColor"/>';
    } else if (id === 'deco') {
      for (i = 0; i < 4; i++)
        body +=
          '<g transform="rotate(' +
          i * 90 +
          ' 50 50)"><path d="M50 7 L58 22 L50 36 L42 22 Z" fill="none" stroke="currentColor" stroke-width="1.8"/><line x1="50" y1="12" x2="50" y2="32" stroke="currentColor" stroke-width="1.2"/><path d="M29 29 L38 29 L38 38" fill="none" stroke="currentColor" stroke-width="1.4"/></g>';
      body =
        '<polygon points="' +
        poly(46, 8, 0) +
        '" fill="none" stroke="currentColor" stroke-width="2.4"/><polygon points="' +
        poly(41, 8, 0) +
        '" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="24" y="24" width="52" height="52" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="24" y="24" width="52" height="52" transform="rotate(45 50 50)" fill="none" stroke="currentColor" stroke-width="1.3"/>' +
        body +
        '<circle cx="50" cy="50" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="50" cy="50" r="2.4" fill="currentColor"/>';
    }
    return body
      ? (cutStampCache[id] = '<svg viewBox="0 0 100 100" aria-hidden="true">' + body + '</svg>')
      : '';
  }
  function cutHex6(c, fb) {
    var s = String(c || '').trim();
    if (/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(s)) return s.slice(0, 7).toLowerCase();
    if (/^#[0-9a-f]{3,4}$/i.test(s)) return '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
    var m = s.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*[\d.]+)?\s*\)$/i);
    if (m)
      return (
        '#' +
        [m[1], m[2], m[3]]
          .map(function (n) {
            return Math.max(0, Math.min(255, parseInt(n, 10) || 0))
              .toString(16)
              .padStart(2, '0');
          })
          .join('')
      );
    return fb ? cutHex6(fb) : '#111111';
  }
  function cutMixHex(a, b, t) {
    a = cutHex6(a, '#f6f3eb');
    b = cutHex6(b, '#24211b');
    var r = Math.round(parseInt(a.slice(1, 3), 16) * (1 - t) + parseInt(b.slice(1, 3), 16) * t);
    var g = Math.round(parseInt(a.slice(3, 5), 16) * (1 - t) + parseInt(b.slice(3, 5), 16) * t);
    var bl = Math.round(parseInt(a.slice(5, 7), 16) * (1 - t) + parseInt(b.slice(5, 7), 16) * t);
    return (
      '#' +
      [r, g, bl]
        .map(function (n) {
          return Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
        })
        .join('')
    );
  }
  function renderCutStampHtml(state, sealChar) {
    if (!state || !state.stampId || state.stampId === 'none') return '';
    var inner =
      state.stampId === 'custom'
        ? safeCutImage(state.stampImage)
          ? '<img class="wm-img" src="' + escapeHtml(state.stampImage) + '" alt="">'
          : ''
        : cutStampSvg(state.stampId, sealChar);
    if (!inner) return '';
    var pos = state.stampPos || 'br',
      op = (Math.max(4, Math.min(35, Number(state.stampOpacity) || 10)) / 100).toFixed(3);
    var sz = Math.max(70, Math.min(260, Number(state.stampSize) || 156));
    var posCss =
      pos === 'center'
        ? 'left:50%;top:50%;transform:translate(-50%,-50%);'
        : pos === 'tr'
          ? 'right:18px;top:22px;'
          : 'right:18px;bottom:22px;';
    return (
      '<div class="wm" style="' +
      posCss +
      'width:' +
      sz +
      'px;height:' +
      sz +
      'px;opacity:' +
      op +
      ';">' +
      inner +
      '</div>'
    );
  }
  var activeCut = null;
  function defaultCoverMasthead() {
    var t = String(uiState.title || '').trim();
    if (t && t.length <= 14 && !/[\r\n]/.test(t)) return t.toUpperCase();
    return 'FOLIO';
  }
  function builtInQuoteCut(id, alt) {
    var colors = {
      bg: '#f6f3eb',
      surface: '#eee8dc',
      text: '#24211b',
      muted: '#726b5f',
      accent: '#9b3830',
      border: '#c9c0b0',
    };
    var width = 820,
      stageBg = '',
      html,
      css;
    var art =
      '<div class="art">{{#image}}<img src="{{imageUrl}}" alt="">{{/image}}{{^image}}<div class="night"></div>{{/image}}';
    var words =
      '<div class="words"><div class="main">{{quote}}</div>{{#subQuote}}<div class="sub">{{subQuote}}</div>{{/subQuote}}</div>';
    var base = `
.cut{position:relative;isolation:isolate;overflow:hidden;background:{{bg}};color:{{text}};font-family:"Noto Serif KR","Nanum Myeongjo","KoPub Batang","AppleMyungjo","Batang",Georgia,serif;font-size:17px;line-height:1.72;word-break:keep-all;overflow-wrap:anywhere}
.cut small,.cut header,.cut footer,.cut aside,.cut .eyebrow,.cut .issue-tag,.cut .v-edge{font-family:Pretendard,"Apple SD Gothic Neo","Malgun Gothic",Arial,sans-serif;font-weight:600;font-size:10px;line-height:1.5;letter-spacing:.16em}
.cut header,.cut footer{display:flex;justify-content:space-between;gap:8px;align-items:center}
.cut section,.cut aside{display:flex;flex-direction:column;justify-content:space-between;min-height:0;min-width:0}
.art{position:relative;overflow:hidden;background:#111113}
.art img,.night{display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:{{imagePos}}}
.night{background:radial-gradient(ellipse at 76% 78%,rgba(196,132,96,.24),transparent 46%)}
.words{position:relative;z-index:2;min-height:0}.sub{margin-top:10px;color:{{muted}};font-size:.78em;font-style:italic;line-height:1.6}
.cut b{color:{{accent}}}.cut footer{color:{{muted}}}
.wm{position:absolute;pointer-events:none;z-index:1;color:{{accent}}}.wm svg,.wm-img{display:block;width:100%;height:100%;object-fit:contain}`;
    if (id === 'ticket') {
      stageBg = 'transparent';
      if (alt) {
        width = 400;
        html =
          '<div class="grain" aria-hidden="true"></div>' +
          art +
          '<header><span>{{speaker}}</span><em>{{number}}</em></header></div><section>{{stamp}}' +
          words +
          '<footer><span>{{dateLine}}EXCERPT</span><b>✳</b></footer></section>';
        css = `.cut{min-height:560px;display:grid;grid-template-rows:332px minmax(228px,auto);border-radius:3px;-webkit-mask-image:radial-gradient(circle at 0 332px,transparent 10.5px,#000 11px),radial-gradient(circle at 100% 332px,transparent 10.5px,#000 11px);-webkit-mask-composite:source-in;mask-image:radial-gradient(circle at 0 332px,transparent 10.5px,#000 11px),radial-gradient(circle at 100% 332px,transparent 10.5px,#000 11px);mask-composite:intersect}
.cut .grain{position:absolute;inset:0;z-index:2;opacity:.45;pointer-events:none;background-image:radial-gradient(rgba(0,0,0,.04) 1px,transparent 0);background-size:3px 3px}
.art header{position:absolute;inset:auto 0 0;color:#fff;padding:82px 24px 20px;background:linear-gradient(180deg,transparent 0%,rgba(8,9,14,.82) 100%);align-items:flex-end}
.art header span{font-family:"Noto Serif KR","Nanum Myeongjo","Batang",Georgia,serif;font-size:20px;font-weight:700;letter-spacing:.03em;line-height:1.25}
.art header em{font-style:normal;opacity:.86;border:1px solid rgba(255,255,255,.45);padding:1px 7px}
.cut section{position:relative;padding:24px 26px 20px;gap:16px}
.cut section:before{content:"";position:absolute;top:-2px;left:14px;right:14px;height:4px;background:radial-gradient(circle,{{muted}} 1.35px,transparent 1.6px) center/7.5px 4px repeat-x;opacity:.65}
.cut section:after{content:"";position:absolute;inset:10px;border:1px solid {{border}};opacity:.6;pointer-events:none}
.main{font-size:17px;line-height:1.72;color:{{text}}}
.cut footer{position:relative;z-index:2;border-top:1px solid {{border}};padding-top:10px;font-size:10px}`;
      } else {
        html =
          '<div class="grain" aria-hidden="true"></div>' +
          art +
          '</div><section>{{stamp}}<header><b>ORIGINAL TICKET</b><span>{{number}}</span></header>' +
          words +
          '<footer><strong>{{speaker}}</strong><span>{{date}}</span></footer></section><aside><small>ADMIT ONE</small><span class="vlabel">EXCERPT · {{number}}</span><div class="emblem">◇<span>SEC A</span></div></aside>';
        css = `.cut{min-height:324px;display:grid;grid-template-columns:45% 37% 18%;border-radius:3px;-webkit-mask-image:radial-gradient(circle at 82% 0,transparent 10.5px,#000 11px),radial-gradient(circle at 82% 100%,transparent 10.5px,#000 11px);-webkit-mask-composite:source-in;mask-image:radial-gradient(circle at 82% 0,transparent 10.5px,#000 11px),radial-gradient(circle at 82% 100%,transparent 10.5px,#000 11px);mask-composite:intersect}
.cut:before{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;background:linear-gradient(122deg,rgba(255,255,255,.32) 0%,rgba(255,255,255,.04) 38%,transparent 48%,rgba(70,58,44,.04) 100%)}
.cut .grain{position:absolute;inset:0;z-index:2;opacity:.45;pointer-events:none;background-image:radial-gradient(rgba(0,0,0,.04) 1px,transparent 0);background-size:3px 3px}
.cut section{position:relative;padding:24px 24px 22px 26px;gap:14px}
.cut section:after{content:"";position:absolute;inset:9px 8px 9px 10px;border:1px solid {{border}};opacity:.6;pointer-events:none}
.cut section header,.cut section footer{position:relative;z-index:2}
.main{font-size:17.5px;line-height:1.7;color:{{text}}}
.cut footer{border-top:1px solid {{border}};padding-top:10px}.cut footer strong{color:{{text}};font-weight:700;letter-spacing:.09em}
.cut aside{position:relative;align-items:center;padding:24px 10px;background:{{surface}};color:{{muted}}}
.cut aside:before{content:"";position:absolute;left:-2px;top:14px;bottom:14px;width:4px;background:radial-gradient(circle,{{muted}} 1.35px,transparent 1.6px) center/4px 7.5px repeat-y;opacity:.68}
.cut aside:after{content:"";position:absolute;inset:9px 9px 9px 10px;border:1px solid {{border}};opacity:.55;pointer-events:none}
.cut aside .vlabel{writing-mode:vertical-rl;letter-spacing:.26em;color:{{text}};font-weight:600;opacity:.82}
.cut aside .emblem{display:flex;flex-direction:column;align-items:center;gap:2px;width:58px;padding:5px 0;border-block:1px solid {{border}};color:{{accent}};font-size:13px;line-height:1}
.cut aside .emblem span{font-size:8px;letter-spacing:.18em;color:{{muted}}}`;
      }
    } else if (id === 'anime') {
      colors.bg = '#000000';
      colors.text = '#ffffff';
      colors.muted = '#f2ece0';
      colors.accent = '#e2d6bc';
      html = art + '<div class="vignette"></div>{{stamp}}' + words + '</div>';
      css = `.cut{min-height:462px}.art{min-height:462px;display:flex;align-items:flex-end;justify-content:center;padding:${alt ? 30 : 62}px 7.5% ${alt ? 30 : 62}px}
.vignette{position:absolute;inset:0;z-index:1;pointer-events:none;background:radial-gradient(ellipse 84% 78% at 50% 48%,transparent 54%,rgba(4,6,14,.42) 100%),linear-gradient(180deg,transparent 48%,rgba(4,6,14,.74) 100%);border-block:${alt ? 0 : 38}px solid #000}
.words{z-index:3;text-align:center;max-width:90%}.main{font-size:21px;font-weight:600;line-height:1.58;letter-spacing:.04em;color:{{text}};text-shadow:0 2px 14px rgba(0,0,0,.95),0 0 3px rgba(0,0,0,.98),0 1px 2px rgba(0,0,0,.96)}
.sub{margin-top:6px;font-size:13.5px;font-weight:400;color:{{muted}};text-shadow:0 1px 10px rgba(0,0,0,.95)}.wm{z-index:2}`;
    } else if (id === 'letterpress') {
      width = 680;
      if (alt)
        Object.assign(colors, {
          bg: '#1e1f1e',
          surface: '#272826',
          text: '#f2eee6',
          muted: '#9e998e',
          border: '#474642',
          accent: '#cf8a74',
        });
      else
        Object.assign(colors, {
          bg: '#f8f6f1',
          surface: '#efece5',
          text: '#1e1c19',
          muted: '#78736a',
          border: '#d9d4c9',
          accent: '#8c3a32',
        });
      html =
        '{{stamp}}<header><span class="pc-kicker"><i></i>POSTCARD</span><span>{{number}}</span></header>' +
        words +
        '<footer><strong>{{speaker}}</strong><span>{{date}}</span></footer>';
      css = `.cut{min-height:414px;display:flex;flex-direction:column;justify-content:space-between;padding:40px 48px 36px;border-radius:2px}
.cut:before{content:"";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(${alt ? 'rgba(255,255,255,.032)' : 'rgba(0,0,0,.028)'} 1px,transparent 0);background-size:3px 3px;opacity:.55}
.cut header{position:relative;z-index:2;font-size:9.5px;color:{{muted}};letter-spacing:.28em}
.pc-kicker{display:inline-flex;align-items:center;gap:8px}
.pc-kicker i{display:inline-block;width:15px;height:1px;background:{{accent}}}
.words{position:relative;z-index:2;margin:auto 0;padding:18px 0}
.main{font-size:20.5px;font-weight:500;line-height:1.92;letter-spacing:.015em;color:{{text}}}
.sub{margin-top:12px;font-size:13px;line-height:1.72;color:{{muted}}}
.cut footer{position:relative;z-index:2;padding-top:15px;border-top:1px solid {{border}};font-size:11px;letter-spacing:.14em;color:{{muted}}}
.cut footer strong{color:{{text}};font-weight:600;letter-spacing:.08em}`;
    } else if (id === 'cover') {
      width = 440;
      if (alt) {
        colors.bg = '#faf8f3';
        colors.text = '#141416';
        colors.muted = '#68655e';
        colors.border = '#dbd6cb';
        colors.accent = '#9b3830';
        html =
          '<div class="print-fx"></div><div class="top-meta"><span>{{meta}}</span><span>SPECIAL ARCHIVE</span></div><h1 class="masthead">{{masthead}}</h1>' +
          art +
          '</div><section>{{stamp}}<div class="eyebrow">EXCLUSIVE QUOTE</div>' +
          words +
          '<footer><strong>{{speaker}}</strong><span class="issue-tag">{{number}}</span></footer></section>';
        css = `.cut{min-height:596px;display:flex;flex-direction:column;padding:22px 24px 24px 28px;border:1px solid {{border}}}
.print-fx{position:absolute;inset:0;z-index:3;pointer-events:none;background:linear-gradient(90deg,rgba(25,20,14,.14) 0%,rgba(25,20,14,.03) 1.5%,rgba(255,255,255,.72) 2.2%,rgba(25,20,14,.12) 2.8%,transparent 4.6%)}
.top-meta{position:relative;z-index:2;display:flex;justify-content:space-between;gap:8px;padding-bottom:8px;border-bottom:1.2px solid {{text}};font-family:Pretendard,"Malgun Gothic",sans-serif;font-size:9.5px;font-weight:700;letter-spacing:.18em;color:{{muted}}}
.masthead{position:relative;z-index:2;margin:10px 0 14px;text-align:center;font-family:Georgia,"Times New Roman","Noto Serif KR",serif;font-size:50px;font-weight:700;letter-spacing:.08em;line-height:1;color:{{text}};word-break:break-word}
.art{height:296px;flex:none;border:1px solid {{border}};box-shadow:0 2px 8px rgba(0,0,0,.06)}
.cut section{position:relative;flex:1;padding-top:16px;gap:12px}
.eyebrow{position:relative;z-index:2;color:{{accent}};letter-spacing:.2em}
.main{font-size:18px;font-weight:700;line-height:1.62;color:{{text}}}
.sub{margin-top:7px;font-size:12.5px}
.cut footer{position:relative;z-index:2;margin-top:auto;padding-top:10px;border-top:1px solid {{border}};color:{{muted}}}
.cut footer strong{color:{{text}};letter-spacing:.12em}
.issue-tag{padding:2px 7px;border:1px solid {{text}};color:{{text}};letter-spacing:.14em}`;
      } else {
        colors.bg = '#121215';
        colors.text = '#ffffff';
        colors.muted = '#e4dfd4';
        colors.border = '#5e5b56';
        colors.accent = '#eb8d9c';
        html =
          art +
          '<div class="scrim"></div><div class="print-fx"></div><div class="v-edge">SPECIAL ARCHIVE EDITION</div>{{stamp}}<div class="cover-ui"><div class="cover-top"><div class="top-meta"><span>{{meta}}</span><span>SPECIAL ARCHIVE</span></div><h1 class="masthead">{{masthead}}</h1></div><div class="cover-bottom"><div class="eyebrow">EXCLUSIVE QUOTE</div>' +
          words +
          '<footer><strong>{{speaker}}</strong><span class="issue-tag">{{number}}</span></footer></div></div></div>';
        css = `.cut{min-height:590px;display:grid}
.art{min-height:590px;display:flex;flex-direction:column}
.scrim{position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(180deg,rgba(8,9,12,.72) 0%,rgba(8,9,12,.22) 27%,transparent 46%,rgba(8,9,12,.45) 69%,rgba(8,9,12,.91) 100%)}
.print-fx{position:absolute;inset:0;z-index:3;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.38) 0%,rgba(0,0,0,.06) 1.4%,rgba(255,255,255,.28) 2.2%,rgba(0,0,0,.22) 2.8%,rgba(255,255,255,.12) 3.4%,transparent 5.2%),linear-gradient(118deg,rgba(255,255,255,.13) 0%,rgba(255,255,255,.03) 34%,transparent 35.5%,transparent 100%)}
.v-edge{position:absolute;right:11px;top:50%;transform:translateY(-50%);z-index:3;writing-mode:vertical-rl;font-size:8.5px;letter-spacing:.28em;color:rgba(255,255,255,.66);text-shadow:0 1px 6px rgba(0,0,0,.6);pointer-events:none}
.cover-ui{position:relative;z-index:2;flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:20px 26px 24px 30px;min-height:590px}
.top-meta{display:flex;justify-content:space-between;gap:8px;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.45);font-family:Pretendard,"Malgun Gothic",sans-serif;font-size:9.5px;font-weight:600;letter-spacing:.18em;color:rgba(255,255,255,.9);text-shadow:0 1px 6px rgba(0,0,0,.5)}
.masthead{margin:10px 0 0;text-align:center;font-family:Georgia,"Times New Roman","Noto Serif KR",serif;font-size:58px;font-weight:700;letter-spacing:.08em;line-height:1;color:{{text}};text-shadow:0 4px 24px rgba(0,0,0,.5);word-break:break-word}
.cover-bottom{padding-top:120px}
.eyebrow{color:{{accent}};letter-spacing:.22em;margin-bottom:7px;text-shadow:0 1px 8px rgba(0,0,0,.72)}
.main{font-size:19.5px;font-weight:600;line-height:1.62;color:{{text}};text-shadow:0 2px 14px rgba(0,0,0,.68)}
.sub{margin-top:8px;font-size:12.5px;color:{{muted}};text-shadow:0 1px 8px rgba(0,0,0,.74)}
.cut footer{margin-top:16px;padding-top:10px;border-top:1px solid rgba(255,255,255,.32);color:{{muted}}}
.cut footer strong{color:{{text}};letter-spacing:.14em;font-weight:600}
.issue-tag{padding:2px 8px;border:1px solid rgba(255,255,255,.55);color:{{text}};letter-spacing:.16em;background:rgba(0,0,0,.25)}.wm{z-index:2}`;
      }
    } else {
      width = 856;
      stageBg = 'transparent';
      colors.bg = '#fcfbf9';
      colors.surface = '#f3f0e9';
      colors.text = '#19191b';
      colors.muted = '#66645e';
      colors.border = '#ddd9d0';
      colors.accent = '#9b3830';
      html =
        '<div class="spread-book">' +
        art +
        '<div class="art-vignette"></div><small>{{dateLine}}{{number}}</small></div><section>{{stamp}}<header><span>LOG FOLIO MAGAZINE</span><span>INTERVIEW</span></header><div class="article"><span class="drop-q" aria-hidden="true">“</span><div class="eyebrow"><b>FEATURED LINE · {{number}}</b></div>' +
        words +
        '</div><footer><strong>{{speaker}}</strong><span>{{number}}</span></footer></section></div>';
      css = `.cut{padding:0 13px;background:transparent;overflow:visible}
.spread-book{position:relative;display:grid;grid-template-columns:50% 50%;min-height:506px;background:{{bg}};color:{{text}};box-shadow:-3px 0 0 {{surface}},-4px 0 0 rgba(30,24,18,.18),-7px 0 0 {{surface}},-8px 0 0 rgba(30,24,18,.15),-11px 0 0 {{border}},-12px 0 0 rgba(30,24,18,.12),3px 0 0 {{surface}},4px 0 0 rgba(30,24,18,.18),7px 0 0 {{surface}},8px 0 0 rgba(30,24,18,.15),11px 0 0 {{border}},12px 0 0 rgba(30,24,18,.12)}
.spread-book:after{content:"";position:absolute;inset:0;left:42.5%;right:42.5%;z-index:4;pointer-events:none;background:linear-gradient(90deg,transparent 0%,rgba(20,16,12,.06) 34%,rgba(16,12,9,.32) 49.4%,rgba(255,255,255,.58) 50.6%,rgba(20,16,12,.15) 54%,rgba(20,16,12,.04) 68%,transparent 100%)}
.art-vignette{position:absolute;inset:auto 0 0;height:30%;background:linear-gradient(180deg,transparent,rgba(8,9,14,.62));pointer-events:none}
.art small{position:absolute;bottom:20px;left:22px;z-index:1;color:rgba(255,255,255,.92);letter-spacing:.18em;text-shadow:0 1px 6px rgba(0,0,0,.65)}
.spread-book section{position:relative;padding:28px 34px 26px 44px;gap:26px;background:{{bg}}}
.spread-book header,.spread-book footer{position:relative;z-index:2}
.spread-book header{padding-bottom:10px;border-bottom:1.2px solid {{text}};color:{{muted}}}
.article{position:relative;z-index:2;margin:auto 0}
.drop-q{position:absolute;top:-54px;left:-6px;font-family:Georgia,serif;font-size:92px;line-height:1;color:{{accent}};opacity:.14;pointer-events:none}
.eyebrow{position:relative;z-index:1;margin-bottom:12px}
.main{position:relative;z-index:1;padding:18px 0;border-top:1px solid {{text}};border-bottom:1px solid {{border}};font-size:21px;font-weight:700;line-height:1.64;color:{{text}}}
.sub{position:relative;z-index:1;margin-top:16px;font-family:"Noto Serif KR","Nanum Myeongjo","Batang",serif;font-size:13.5px;font-style:normal;line-height:1.85;color:{{muted}}}
.spread-book footer{border-top:1px solid {{border}};padding-top:10px;color:{{muted}}}.spread-book footer strong{color:{{text}};letter-spacing:.14em}`;
    }
    var out = {
      kind: QUOTE_CUT_EXPORT_KIND,
      version: 1,
      id: id,
      name: cutStyles[id][0],
      width: width,
      colors: colors,
      css: base + css,
      html: '<div class="cut">' + html + '</div>',
    };
    if (stageBg) out.stageBg = stageBg;
    return out;
  }
  function quoteCutArtCss(styleId, artBg, artFx) {
    if (!Object.hasOwn(cutStyles, styleId) || styleId === 'letterpress') return '';
    var extra = '';
    var bgMode = artBg || 'black';
    if (bgMode === 'card') {
      extra +=
        '\n.cut .art{background:{{bg}}!important}\n.cut .spread-book .art small{color:{{muted}}!important;text-shadow:none!important}';
    } else if (bgMode === 'glow') {
      extra +=
        '\n.cut .art{background:radial-gradient(ellipse at 22% 8%,#6b635a,transparent 68%),linear-gradient(150deg,#2d363e,#11141d 82%)!important}';
    } else {
      extra += '\n.cut .art{background:#111113!important}';
    }
    if (!artFx) {
      extra +=
        '\n.cut .art-vignette,.cut .print-fx,.cut .grain,.cut .night{display:none!important}\n.cut .vignette{background:none!important}\n.cut .spread-book:after{display:none!important}';
    }
    return extra;
  }
  // A v1 design stores photo settings as a CSS suffix, without a separate
  // layout field. Match our own markup even after an import changed the ID.
  const knownLayouts = new Map();
  function importedLayout(tpl) {
    if (!knownLayouts.size) {
      for (const id of Object.keys(cutStyles)) {
        for (const alt of [false, true]) knownLayouts.set(builtInQuoteCut(id, alt).html, id);
      }
    }
    return knownLayouts.get(tpl.html);
  }
  function importedArt(tpl, layout) {
    if (!layout || layout === 'letterpress') return null;
    for (const bg of ['black', 'card', 'glow']) {
      for (const fx of [false, true]) {
        const suffix = quoteCutArtCss(layout, bg, fx);
        if (tpl.css.endsWith(suffix)) return { bg, fx, css: tpl.css.slice(0, -suffix.length) };
      }
    }
    return null;
  }
  // Only covers and postcards switch between light and dark palettes.
  function logPaletteKey(state, id) {
    return (id === 'cover' || id === 'letterpress') && state.variants[id] ? 'logAlt' : 'log';
  }
  function exportQuoteCutJson(styleId, includeArtOpts) {
    var tpl = uiState.customQuoteCutTemplates.find(function (t) {
      return t.id === styleId;
    });
    if (!tpl && !Object.hasOwn(cutStyles, styleId)) throw Error('디자인을 찾을 수 없습니다.');
    var baseTpl = tpl
      ? JSON.parse(JSON.stringify(tpl))
      : builtInQuoteCut(styleId, activeCut && activeCut.variants[styleId]);
    const edits = activeCut?.palettes.get(styleId);
    if (edits) {
      const log = edits[logPaletteKey(activeCut, styleId)];
      var colors = baseTpl.colors;
      ['bg', 'text', 'accent', 'muted'].forEach(function (k) {
        colors[k] = log?.[k] || edits[k] || colors[k];
      });
      if (edits.touched || log?.touched) {
        colors.surface = cutMixHex(colors.bg, colors.text, 0.06);
        colors.border = cutMixHex(colors.bg, colors.text, 0.24);
      }
    }
    if (includeArtOpts && activeCut) {
      const art = tpl ? activeCut.importedOptions.get(styleId) : activeCut.defaultArt;
      if (art) baseTpl.css = (art.css ?? baseTpl.css) +
        quoteCutArtCss(tpl ? importedLayout(tpl) : styleId, art.bg, art.fx);
    }
    return baseTpl;
  }
  function cleanCutCss(css) {
    return String(css || '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/@import[^;{}]*(?:;|$)/gi, '')
      .replace(
        /[^{};]*(?:\\|@|expression\s*\(|javascript\s*:|url\s*\((?!#[\w-]+\))|image-set\s*\(|-moz-binding|behavior\s*:|:host|::slotted|position\s*:\s*fixed)[^;{}]*/gi,
        '',
      );
  }
  function safeCutImage(url) {
    var s = String(url || '').trim();
    if (s.indexOf('//') === 0) s = 'https:' + s;
    return /^(?:https:\/\/[^\s"<>]+|data:image\/(?:png|jpeg|jpg|webp|gif|avif);base64,[a-z0-9+/=\s]+|blob:[^\s"<>]+)$/i.test(
      s,
    )
      ? s
      : '';
  }
  function sanitizeQuoteCutHtml(html) {
    var root = document.createElement('template');
    root.innerHTML = String(html);
    var tags =
      'div section article main header footer aside figure figcaption picture img span p br hr strong b em i small h1 h2 h3 h4 h5 h6 blockquote cite q time ul ol li table tbody thead tr td th sup sub u s pre code svg defs filter feturbulence fecolormatrix lineargradient radialgradient stop g path rect circle ellipse line polyline polygon text tspan'.split(
        ' ',
      );
    root.content.querySelectorAll('*').forEach(function (node) {
      if (!tags.includes(node.localName.toLowerCase())) {
        node.remove();
        return;
      }
      Array.from(node.attributes).forEach(function (attr) {
        var k = attr.name.toLowerCase(),
          v = attr.value;
        if (k === 'style') {
          node.setAttribute('style', cleanCutCss(v));
          return;
        }
        if (k === 'src' && node.localName === 'img' && (v === '{{imageUrl}}' || safeCutImage(v))) return;
        if (
          !/^(?:class|id|title|alt|aria-hidden|width|height|viewbox|preserveaspectratio|x|y|x1|x2|y1|y2|cx|cy|rx|ry|r|d|points|fill|stroke|stroke-width|stroke-dasharray|stroke-linecap|stroke-linejoin|fill-rule|fill-opacity|stroke-opacity|opacity|filter|transform|type|basefrequency|numoctaves|stitchtiles|seed|values|offset|stop-color|stop-opacity|gradientunits|gradienttransform|font-family|font-size|font-weight|text-anchor|dominant-baseline|letter-spacing|dx|dy)$/.test(
            k,
          ) ||
          /javascript\s*:|\\|url\s*\((?!#[\w-]+\))/i.test(v)
        )
          node.removeAttribute(attr.name);
      });
    });
    return root.innerHTML;
  }
  function normalizeQuoteCut(raw) {
    if (
      !raw ||
      raw.kind !== QUOTE_CUT_EXPORT_KIND ||
      typeof raw.name !== 'string' ||
      !raw.name.trim() ||
      typeof raw.html !== 'string' ||
      !raw.html.trim()
    )
      throw Error('명대사 컷 JSON의 종류, 이름과 HTML을 확인하세요.');
    var html = sanitizeQuoteCutHtml(raw.html).trim();
    if (!html) throw Error('표시할 수 있는 HTML이 없습니다.');
    var id = String(raw.id || '').trim();
    if (!/^[a-z0-9_-]{1,90}$/i.test(id) || id in Object.prototype)
      id = 'design-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    if (Object.hasOwn(cutStyles, id)) id = 'custom-' + id;
    var colors = builtInQuoteCut('ticket').colors;
    Object.keys(colors).forEach(function (k) {
      var v = raw.colors && raw.colors[k];
      if (
        typeof v === 'string' &&
        /^(?:#[0-9a-f]{3,4}|#[0-9a-f]{6}|#[0-9a-f]{8}|[a-z]+|rgba?\([\d.,% ]+\))$/i.test(v)
      )
        colors[k] = v;
    });
    var out = {
      kind: QUOTE_CUT_EXPORT_KIND,
      version: 1,
      id: id,
      name: raw.name.trim().slice(0, 60),
      width: Math.max(120, Math.min(2400, Math.round(Number(raw.width) || 820))),
      colors: colors,
      css: cleanCutCss(raw.css),
      html: html,
    };
    if (raw.stageBg === 'transparent') out.stageBg = 'transparent';
    return out;
  }
  function normalizeQuoteCuts(list) {
    var map = new Map();
    if (Array.isArray(list))
      list.forEach(function (raw) {
        try {
          var t = normalizeQuoteCut(raw);
          if (map.size < CUSTOM_QUOTE_CUT_LIMIT || map.has(t.id)) map.set(t.id, t);
        } catch (error) {
          console.warn('[log-folio-r] 명대사 디자인 불러오기 실패', error);
        }
      });
    return Array.from(map.values());
  }
  function importQuoteCutJson(rawText) {
    const tpl = normalizeQuoteCut(JSON.parse(rawText));
    const list = uiState.customQuoteCutTemplates;
    // Compare the sanitized fields, ignoring only the ID/name suffix we assign
    // to a copy. This also works after a previous copy was deleted.
    const copyName = n => {
      const tail = ' (' + n + ')';
      return tpl.name.slice(0, 60 - tail.length).trimEnd() + tail;
    };
    const same = list.find(t => {
      const n = t.name.match(/ \((\d+)\)$/)?.[1];
      if (t.name !== tpl.name && !(n && copyName(n) === t.name)) return false;
      return t.width === tpl.width && t.stageBg === tpl.stageBg && t.html === tpl.html &&
        t.css === tpl.css && JSON.stringify(t.colors) === JSON.stringify(tpl.colors);
    });
    if (same) {
      // An explicit re-import may target an edited draft in a different tab
      // of this editor. Never discard its colors or effects silently.
      const current = exportQuoteCutJson(same.id, true);
      if (current.css !== same.css || JSON.stringify(current.colors) !== JSON.stringify(same.colors)) {
        if (!window.confirm('“' + same.name + '”에 편집 중인 설정이 있어요. 이 디자인의 색상과 사진 효과를 가져온 파일대로 되돌릴까요?'))
          return null;
        activeCut.palettes.delete(same.id);
        activeCut.importedOptions.delete(same.id);
      }
      activeCut?.select(same.id);
      return same;
    }
    if (list.length >= CUSTOM_QUOTE_CUT_LIMIT)
      throw Error('디자인은 12개까지 저장할 수 있어요. 기존 디자인은 그대로 두었어요.');
    const baseId = tpl.id;
    for (let n = 2; list.some(t => t.id === tpl.id); n++) {
      const tail = '-' + n;
      tpl.id = baseId.slice(0, 90 - tail.length) + tail;
    }
    if (list.some(t => t.name === tpl.name)) {
      let n = 2;
      while (list.some(t => t.name === copyName(n))) n++;
      tpl.name = copyName(n);
    }
    if (!saveDesigns([...list, tpl])) return null;
    if (activeCut) activeCut.select(tpl.id);
    return tpl;
  }
  function renderCustomQuoteCutTemplate(tpl, data, isBuiltIn) {
    var values = Object.assign({}, tpl.colors, data);
    values.imageUrl = safeCutImage(data.imageUrl);
    values.image = !!values.imageUrl;
    var html = tpl.html;
    if (!data.number) {
      html = html.replace(/ · \{\{number\}\}/g, '')
        .replace('<em>{{number}}</em>', '')
        .replace('<span class="issue-tag">{{number}}</span>', '');
    }
    for (var pass = 0; pass < 4; pass++) {
      html = html.replace(
        /\{\{([#^])(image|subQuote)\}\}([\s\S]*?)\{\{\/\2\}\}/g,
        function (_, type, key, inner) {
          return !!values[key] === (type === '#') ? inner : '';
        },
      );
    }
    html = html.replace(
      /\{\{(quote|subQuote|speaker|meta|date|dateLine|number|masthead|seal|imageUrl|imagePos|bg|surface|text|muted|accent|border)\}\}/g,
      function (_, key) {
        var str = escapeHtml(String(values[key] || ''));
        return key === 'quote' || key === 'subQuote' ? str.replace(/\r?\n/g, '<br>') : str;
      },
    );
    var stampHtml = values.stampHtml || '';
    if (html.indexOf('{{stamp}}') >= 0)
      html = html.replace(/\{\{stamp\}\}/g, function () {
        return stampHtml;
      });
    else if (stampHtml)
      html = html.replace(/<\/div>\s*$/, function () {
        return stampHtml + '</div>';
      });
    return isBuiltIn ? html : sanitizeQuoteCutHtml(html);
  }
  function quoteCutCard(state, opts) {
    var forExport = !!(opts && opts.forExport);
    var isBuiltIn = Object.hasOwn(cutStyles, state.id);
    var tpl = exportQuoteCutJson(state.id, true),
      meta = String(mediaEl('qc-meta').value || '').trim(),
      parts = meta ? meta.split(/\s*·\s*/).filter(Boolean) : [];
    var number = parts[0] || '',
      date = parts.length > 1 ? parts.slice(1).join(' · ') : '';
    var mhEl = mediaEl('qc-masthead'),
      masthead = (mhEl && mhEl.value.trim()) || defaultCoverMasthead();
    var sealEl = mediaEl('qc-seal'),
      seal = (sealEl && sealEl.value.trim()) || '印';
    var colors = tpl.colors;
    var rawQuote = mediaEl('qc-quote').value,
      rawSub = mediaEl('qc-subquote').value;
    var showPlaceholder = !forExport && !String(rawQuote || '').trim() && !String(rawSub || '').trim();
    var values = Object.assign({}, colors, {
      quote: showPlaceholder ? '“대사를 입력하면 이곳에 표시됩니다.”' : rawQuote,
      subQuote: rawSub,
      speaker: mediaEl('qc-speaker').value,
      meta: meta,
      number: number,
      date: date,
      dateLine: date ? date + ' · ' : '',
      masthead: masthead,
      seal: seal,
      stampHtml: renderCutStampHtml(state, seal),
      imagePos: mediaEl('qc-img-x').value + '% ' + mediaEl('qc-img-y').value + '%',
      imageUrl: state.imageUrl,
    });
    var css = tpl.css.replace(
      /\{\{(bg|surface|text|muted|accent|border|imagePos)\}\}/g,
      function (_, k) {
        return values[k];
      },
    );
    if (showPlaceholder) css += '\n.cut .main{opacity:.38;font-style:italic}';
    if (masthead.length > 6 && state.layout === 'cover')
      css +=
        '\n.masthead{font-size:' +
        Math.max(26, Math.round(52 - (masthead.length - 6) * 2.8)) +
        'px!important;letter-spacing:.05em!important}';
    return {
      html: renderCustomQuoteCutTemplate(tpl, values, isBuiltIn),
      css: isBuiltIn ? css : cleanCutCss(css),
      width: tpl.width,
      bg: tpl.stageBg || values.bg,
      transparent: tpl.stageBg === 'transparent',
      name: tpl.name,
      colors: colors,
    };
  }
  function downloadCutBlob(blob, name) {
    return triggerBlobDownload(blob, name);
  }
  var cutReset =
    '*,*::before,*::after{box-sizing:border-box;animation:none!important;transition:none!important}summary::-webkit-details-marker{display:none}summary{list-style:none}img{max-width:100%;height:auto}';
  function quoteStudioMarkup() {
    return `<div class="qc-shell">
    <div id="lf-qc-stage"><div id="lf-qc-paper"></div></div>
    <div class="qc-panel">
      <header><strong id="lf-qc-title">명대사 컷</strong><button type="button" id="lf-qc-close" aria-label="닫기">×</button></header>
      <div class="qc-scroll">
        <div id="lf-qc-styles" class="qc-row"></div>
        <div id="lf-qc-variant-row" class="qc-row"></div>
        <label id="lf-qc-masthead-wrap" hidden>표지 타이틀 (마스트헤드)<input id="lf-qc-masthead" maxlength="28" placeholder="FOLIO"></label>
        <label id="lf-qc-seal-wrap" hidden>인장 글자 (1~2글자)<input id="lf-qc-seal" maxlength="2" placeholder="印"></label>
        <label>메인 대사<textarea id="lf-qc-quote" rows="3" placeholder="대사를 입력하세요"></textarea></label>
        <label>원문 · 보조 줄 (선택)<textarea id="lf-qc-subquote" rows="2"></textarea></label>
        <div class="qc-pair"><label>화자 / 크레딧<input id="lf-qc-speaker"></label><label>번호 · 날짜<input id="lf-qc-meta" placeholder="NO.02 · 2026.01.01"></label></div>
        <div id="lf-qc-image-section"><input type="url" id="lf-qc-url" aria-label="이미지 주소" placeholder="이미지 주소 https://…">
          <div class="qc-row"><button type="button" id="lf-qc-picker">갤러리</button><button type="button" id="lf-qc-local">파일 선택</button><button type="button" id="lf-qc-clear">비우기</button></div>
          <input type="file" id="lf-qc-file" accept="${mediaAccept}" hidden>
          <div id="lf-qc-media-filter" class="lf-picker-filter" role="tablist" aria-label="이미지 종류" hidden></div>
          <div id="lf-qc-media-picker" hidden></div>
          <label>상하 위치<input id="lf-qc-img-y" type="range" min="0" max="100" value="35"></label>
          <label>좌우 위치<input id="lf-qc-img-x" type="range" min="0" max="100" value="50"></label>
          <div class="qc-opt-row"><span>사진 배경</span><div class="qc-seg" id="lf-qc-art-bg" role="group" aria-label="사진 배경"><button type="button" data-art-bg="black" aria-pressed="true">블랙</button><button type="button" data-art-bg="card" aria-pressed="false">카드색</button><button type="button" data-art-bg="glow" aria-pressed="false">조명</button></div></div>
          <div class="qc-opt-row"><span>비네트·효과</span><div class="qc-seg" id="lf-qc-art-fx" role="group" aria-label="비네트·질감 효과"><button type="button" data-art-fx="on" aria-pressed="false">켜짐</button><button type="button" data-art-fx="off" aria-pressed="true">꺼짐</button></div></div>
        </div>
        <div id="lf-qc-color-section">
          <div class="qc-sec-head"><span>색상</span><div class="qc-sec-acts"><button type="button" id="lf-qc-col-log" title="현재 로그 강조색 적용">로그 색</button><button type="button" id="lf-qc-col-reset">초기화</button></div></div>
          <div class="qc-colors">
            <label><input type="color" id="lf-qc-col-bg"><span>배경</span></label>
            <label><input type="color" id="lf-qc-col-text"><span>글자</span></label>
            <label><input type="color" id="lf-qc-col-accent"><span>강조</span></label>
            <label><input type="color" id="lf-qc-col-muted"><span>보조</span></label>
          </div>
        </div>
        <div id="lf-qc-stamp-section">
          <div class="qc-sec-head"><span>문양 도장</span><button type="button" id="lf-qc-stamp-upload">이미지 도장</button><input type="file" id="lf-qc-stamp-file" accept="${mediaAccept}" hidden></div>
          <div id="lf-qc-stamps"></div>
          <div id="lf-qc-stamp-opts" hidden>
            <label id="lf-qc-stamp-seal-wrap" hidden>낙관 글자<input id="lf-qc-stamp-seal" maxlength="2" placeholder="印"></label>
            <div class="qc-row" id="lf-qc-stamp-pos">
              <button type="button" data-spos="br" aria-pressed="true">우하단</button>
              <button type="button" data-spos="center" aria-pressed="false">중앙</button>
              <button type="button" data-spos="tr" aria-pressed="false">우상단</button>
            </div>
            <label>투명도<input id="lf-qc-stamp-op" type="range" min="4" max="32" value="10"><span id="lf-qc-stamp-op-val">10%</span></label>
            <label>크기<input id="lf-qc-stamp-size" type="range" min="80" max="250" step="5" value="156"><span id="lf-qc-stamp-size-val">156</span></label>
          </div>
        </div>
        <div id="lf-qc-json-bar" class="qc-row">
          <button type="button" id="lf-qc-json-copy">JSON 복사</button><button type="button" id="lf-qc-json-download">JSON 저장</button><button type="button" id="lf-qc-json-import-toggle">JSON 가져오기</button>
        </div>
        <div id="lf-qc-json-import-box" hidden>
          <textarea id="lf-qc-json-input" rows="4" aria-label="디자인 JSON" placeholder="log-folio-quote-cut JSON을 붙여넣으세요"></textarea>
          <button type="button" id="lf-qc-apply">적용</button> <button type="button" id="lf-qc-import-file">.json 파일</button>
          <input type="file" id="lf-qc-json-file" accept=".json,application/json" hidden>
          <small id="lf-qc-hint" role="status">디자인만 공유됩니다. 대사와 사진은 포함되지 않습니다.</small>
        </div>
      </div>
      <footer><button type="button" id="lf-qc-banner-btn" title="현재 로그에 상단 이미지로 적용">배너 적용</button><button type="button" id="lf-qc-insert">본문 삽입</button><button type="button" id="lf-qc-export-btn">PNG 저장</button></footer>
    </div>
    <span id="lf-qc-toast" role="status" hidden></span>
  </div>`;
  }
  function openQuoteCutStudio(prefill) {
    if (activeCut) activeCut.close();
    // The standalone editor lives in the page. Only the preset editor needs a modal.
    var mount = prefill?.mount;
    var modal = document.createElement(mount ? 'section' : 'dialog');
    modal.id = 'lf-quote-studio';
    modal.addEventListener('input', (e) => e.stopPropagation());
    modal.addEventListener('change', (e) => e.stopPropagation());
    modal.addEventListener('click', (e) => e.stopPropagation());
    if (!mount) {
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
    }
    modal.setAttribute('aria-labelledby', mount ? 'qc-title' : 'lf-qc-title');
    modal.innerHTML = quoteStudioMarkup();
    (mount || document.body).appendChild(modal);
    function el(id) {
      return mediaEl('qc-' + id);
    }
    var data = prefill || {};
    var initialImg = safeCutImage(data.imageUrl);
    uiState.title = data.title || '';
    uiState.customQuoteCutTemplates = readDesigns();
    theme = data.theme || {};
    var state = (activeCut = {
      id: 'ticket',
      variants: Object.create(null),
      imageUrl: initialImg,
      layout: 'ticket',
      defaultArt: { bg: 'black', fx: false },
      importedOptions: new Map(),
      palettes: new Map(),
      stampId: 'none',
      stampPos: 'br',
      stampOpacity: 10,
      stampSize: 156,
      stampImage: '',
      select: select,
      close: close,
    });
    var stage = el('stage'),
      paper = el('paper'),
      root = paper.attachShadow({ mode: 'open' }),
      box = document.createElement('div');
    root.appendChild(box);
    var card,
      loadId = 0,
      timer,
      rafId = 0;
    const uploads = { photo: null, stamp: null };
    var observer = new ResizeObserver(fit);
    function scheduleRender() {
      if (rafId) return;
      rafId = requestAnimationFrame(function () {
        rafId = 0;
        render();
      });
    }
    function patchImgPos() {
      var img = box.querySelector('.art img, img:not(.wm-img)');
      if (!img) {
        scheduleRender();
        return;
      }
      img.style.objectPosition = el('img-x').value + '% ' + el('img-y').value + '%';
    }
    function patchStampStyle() {
      state.stampOpacity = Number(el('stamp-op').value) || 10;
      state.stampSize = Number(el('stamp-size').value) || 156;
      el('stamp-op-val').textContent = state.stampOpacity + '%';
      el('stamp-size-val').textContent = String(state.stampSize);
      var wm = box.querySelector('.wm');
      if (!wm) {
        scheduleRender();
        return;
      }
      wm.style.opacity = (state.stampOpacity / 100).toFixed(3);
      wm.style.width = state.stampSize + 'px';
      wm.style.height = state.stampSize + 'px';
    }
    function syncColorInputsUi(colors) {
      el('col-bg').value = cutHex6(colors.bg, '#f6f3eb');
      el('col-text').value = cutHex6(colors.text, '#24211b');
      el('col-accent').value = cutHex6(colors.accent, '#9b3830');
      el('col-muted').value = cutHex6(colors.muted, '#726b5f');
    }
    function renderStampButtons(curTpl) {
      curTpl = curTpl || exportQuoteCutJson(state.id);
      var hasCardSeal = /\{\{seal\}\}/.test(curTpl.html || '');
      el('seal-wrap').hidden = !hasCardSeal;
      el('stamp-seal-wrap').hidden = !(state.stampId === 'hanko' && !hasCardSeal);
      var wrap = el('stamps');
      wrap.replaceChildren();
      (state.stampImage ? cutStampDefs.concat([['custom', '내 도장']]) : cutStampDefs).forEach(
        function (pair) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'qc-stamp-btn';
          b.setAttribute('aria-pressed', String(state.stampId === pair[0]));
          b.title = pair[1];
          b.innerHTML =
            (pair[0] === 'custom'
              ? '<img alt="" style="width:28px;height:28px;object-fit:contain" src="' +
                escapeHtml(state.stampImage) +
                '">'
              : pair[0] === 'none'
                ? '<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="9.5" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".45"/><line x1="7.5" y1="20.5" x2="20.5" y2="7.5" stroke="currentColor" stroke-width="1.5" opacity=".45"/></svg>'
                : cutStampSvg(pair[0])) +
            '<small>' +
            pair[1] +
            '</small>';
          b.onclick = function () {
            uploads.stamp = null;
            state.stampId = pair[0];
            renderStampButtons();
            render();
          };
          wrap.appendChild(b);
        },
      );
      el('stamp-opts').hidden = state.stampId === 'none';
      el('stamp-pos')
        .querySelectorAll('button')
        .forEach(function (b) {
          b.setAttribute('aria-pressed', String(b.dataset.spos === state.stampPos));
        });
    }
    function fit() {
      if (!card || !modal.isConnected) return;
      var w = Math.max(card.width, box.scrollWidth),
        h = Math.max(1, box.offsetHeight, box.scrollHeight);
      var scale = Math.min(1, (stage.clientWidth - 26) / w, (stage.clientHeight - 26) / h);
      paper.style.transform = 'translate(-50%,-50%) scale(' + Math.max(0.001, scale) + ')';
    }
    function render() {
      if (activeCut !== state) return;
      card = quoteCutCard(state);
      paper.style.width = card.width + 'px';
      paper.classList.toggle('qc-cutout', !!card.transparent);
      box.style.cssText = 'display:flow-root;width:' + card.width + 'px;background:' + card.bg;
      var style = document.createElement('style');
      style.textContent = cutReset + card.css;
      box.innerHTML = card.html;
      box.prepend(style);
      fit();
    }
    function toast(message) {
      clearTimeout(timer);
      el('toast').textContent = message;
      el('toast').hidden = false;
      timer = setTimeout(function () {
        if (activeCut === state) el('toast').hidden = true;
      }, 2800);
    }
    function fail(error) {
      console.warn('[log-folio-r] 명대사 컷', error);
      if (activeCut === state) toast(error.message || '처리하지 못했습니다.');
    }
    function close() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      clearTimeout(timer);
      observer.disconnect();
      if (activeCut === state) activeCut = null;
      if (!mount) modal.close();
      modal.remove();
      if (data.onClose) data.onClose();
    }
    function pill(parent, label, on, click) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.onclick = click;
      if (on != null) b.setAttribute('aria-pressed', String(on));
      parent.appendChild(b);
      return b;
    }
    function select(id) {
      state.id = id;
      var styles = el('styles'),
        row = el('variant-row');
      styles.replaceChildren();
      row.replaceChildren();
      Object.keys(cutStyles).forEach(function (k) {
        pill(styles, cutStyles[k][0], k === id, function () {
          select(k);
        });
      });
      uiState.customQuoteCutTemplates.forEach(function (t) {
        var group = document.createElement('span');
        styles.appendChild(group);
        pill(group, t.name, id === t.id, function () {
          select(t.id);
        });
        pill(group, '×', null, function () {
          if (!window.confirm('“' + t.name + '” 디자인을 삭제할까요?')) return;
          if (!saveDesigns(uiState.customQuoteCutTemplates.filter(v => v.id !== t.id))) return;
          state.palettes.delete(t.id);
          state.importedOptions.delete(t.id);
          select(id === t.id ? 'ticket' : id);
        }).setAttribute('aria-label', t.name + ' 삭제');
      });
      (cutStyles[id] || []).slice(1).forEach(function (label, i) {
        pill(row, label, !!state.variants[id] === !!i, function () {
          state.variants[id] = !!i;
          select(id);
        });
      });
      row.hidden = !row.childElementCount;
      var curTpl = exportQuoteCutJson(id);
      const builtin = Object.hasOwn(cutStyles, id);
      state.layout = builtin ? id : importedLayout(curTpl);
      if (!builtin && !state.importedOptions.has(id))
        state.importedOptions.set(id, importedArt(curTpl, state.layout));
      state.art = builtin ? state.defaultArt : state.importedOptions.get(id);
      for (const key of ['art-bg', 'art-fx'])
        el(key).closest('.qc-opt-row').hidden = !state.art;
      syncQcArtOpts();
      syncColorInputsUi(curTpl.colors || {});
      el('masthead-wrap').hidden = id !== 'cover' && !/\{\{masthead\}\}/.test(curTpl.html || '');
      el('image-section').hidden = state.layout === 'letterpress';
      renderStampButtons(curTpl);
      render();
    }
    modal.oncancel = function (e) {
      e.preventDefault();
      close();
    };

    el('close').onclick = close;
    el('masthead').value = data.masthead || defaultCoverMasthead();
    el('seal').value = '印';
    el('stamp-seal').value = '印';
    el('quote').value = data.quote || '';
    el('subquote').value = data.subQuote || '';
    el('speaker').value = data.speaker || '';
    el('meta').value =
      data.meta || 'NO.02 · ' + new Date().toLocaleDateString('sv-SE').replace(/-/g, '.');
    ['masthead', 'quote', 'subquote', 'speaker', 'meta'].forEach(function (k) {
      el(k).oninput = scheduleRender;
    });
    el('seal').oninput = function () {
      el('stamp-seal').value = this.value;
      scheduleRender();
    };
    el('stamp-seal').oninput = function () {
      el('seal').value = this.value;
      scheduleRender();
    };
    ['img-x', 'img-y'].forEach(function (k) {
      el(k).oninput = patchImgPos;
      el(k).onchange = render;
    });
    ['bg', 'text', 'accent', 'muted'].forEach(function (k) {
      el('col-' + k).oninput = function () {
        // Retain just the edited swatches. Unedited colors follow the variant.
        const edits = state.palettes.get(state.id) || {};
        edits[k] = cutHex6(this.value);
        // A new manual choice overrides this swatch in both variants.
        delete edits.log?.[k];
        delete edits.logAlt?.[k];
        edits.touched = true;
        state.palettes.set(state.id, edits);
        scheduleRender();
      };
    });
    el('col-log').onclick = function () {
      var logTheme = getColorTheme();
      const edits = state.palettes.get(state.id) || {};
      const key = logPaletteKey(state, state.id);
      const fullCover = state.id === 'cover'
        ? !state.variants.cover
        : state.layout === 'cover' && exportQuoteCutJson(state.id).html === builtInQuoteCut('cover', false).html;
      if (state.id === 'anime' || fullCover) {
        edits[key] = { accent: cutHex6(logTheme.accent, exportQuoteCutJson(state.id).colors.accent) };
      } else {
        edits[key] = {
          bg: cutHex6(logTheme.card, '#faf9f7'),
          text: cutHex6(logTheme.text, '#24211b'),
          accent: cutHex6(logTheme.accent, '#9b3830'),
          muted: cutHex6(logTheme.italic, '#726b5f'),
          touched: true,
        };
      }
      state.palettes.set(state.id, edits);
      syncColorInputsUi(exportQuoteCutJson(state.id).colors);
      render();
    };
    el('col-reset').onclick = function () {
      state.palettes.delete(state.id);
      syncColorInputsUi(exportQuoteCutJson(state.id).colors || {});
      render();
    };
    el('stamp-pos').onclick = function (e) {
      var b = e.target.closest('[data-spos]');
      if (!b) return;
      state.stampPos = b.dataset.spos;
      renderStampButtons();
      render();
    };
    ['stamp-op', 'stamp-size'].forEach(function (k) {
      el(k).oninput = patchStampStyle;
    });
    el('stamp-upload').onclick = function () {
      el('stamp-file').click();
    };
    function bindUpload(input, key, label, apply) {
      input.onchange = async () => {
        const file = input.files[0];
        input.value = '';
        if (!file) return;
        // A pending URL must not replace the current photo during file validation.
        if (key === 'photo' && checks.has(el('url')) && !el('url').hasAttribute('aria-invalid'))
          syncImageAddress(state.imageUrl);
        const task = readCutImageFile(file, label);
        uploads[key] = task;
        try {
          const uri = await task;
          if (activeCut === state && uploads[key] === task) apply(uri);
        } catch (e) {
          if (uploads[key] === task) fail(e);
        } finally {
          if (uploads[key] === task) uploads[key] = null;
        }
      };
    }
    bindUpload(el('stamp-file'), 'stamp', '도장', (uri) => {
      state.stampImage = uri;
      state.stampId = 'custom';
      renderStampButtons();
      render();
    });
    function syncQcArtOpts() {
      if (!state.art) return;
      var bgWrap = el('art-bg'),
        fxWrap = el('art-fx');
      if (bgWrap)
        bgWrap.querySelectorAll('[data-art-bg]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b.dataset.artBg === state.art.bg));
        });
      if (fxWrap)
        fxWrap.querySelectorAll('[data-art-fx]').forEach(function (b) {
          b.setAttribute('aria-pressed', String((b.dataset.artFx === 'on') === state.art.fx));
        });
    }
    el('art-bg').onclick = function (e) {
      var b = e.target.closest('[data-art-bg]');
      if (!b || !state.art) return;
      state.art.bg = b.dataset.artBg;
      syncQcArtOpts();
      render();
    };
    el('art-fx').onclick = function (e) {
      var b = e.target.closest('[data-art-fx]');
      if (!b || !state.art) return;
      state.art.fx = b.dataset.artFx === 'on';
      syncQcArtOpts();
      render();
    };
    function syncQcPickerActive() {
      var grid = el('media-picker');
      if (!grid) return;
      var curKey = state.selectedPickerKey || '';
      grid.querySelectorAll('.qc-media-tile').forEach(function (tile) {
        var matched = !!(curKey && tile.dataset.tileFp && tile.dataset.tileFp === curKey);
        if (
          !matched &&
          !curKey &&
          state.imageUrl &&
          tile._lfItem &&
          tile._lfItem.kind === 'url' &&
          tile._lfItem.url === state.imageUrl
        )
          matched = true;
        tile.setAttribute('aria-pressed', String(matched));
      });
    }
    function syncImageAddress(url) {
      resetCheck(el('url'));
      el('url').value = url.startsWith('https:') ? url : '';
      loadId++;
    }
    function useImage(src, keepOpen, pickedKey) {
      var url = safeCutImage(src);
      if (src && !url) throw Error('지원하는 이미지 형식인지 확인해 주세요.');
      syncImageAddress(url);
      state.imageUrl = url;
      state.selectedPickerKey = pickedKey || '';
      if (!keepOpen) {
        el('media-picker').hidden = true;
        el('media-filter').hidden = true;
        el('picker').setAttribute('aria-pressed', 'false');
      }
      syncQcPickerActive();
      render();
    }
    el('local').onclick = function () {
      el('file').click();
    };
    bindUpload(el('file'), 'photo', '사진', useImage);
    el('clear').onclick = function () {
      uploads.photo = null;
      useImage('');
    };

    el('url').oninput = () => {
      uploads.photo = null;
      const input = el('url');
      const id = ++loadId;
      if (!input.value.trim()) return useImage('');
      previewAddress(input, (src) => {
        if (activeCut === state && id === loadId) useImage(src);
      });
    };
    el('picker').hidden = !data.images?.length;
    el('picker').onclick = () => {
      const grid = el('media-picker');
      grid.hidden = !grid.hidden;
      if (grid.hidden) return;
      grid.replaceChildren();
      for (const src of data.images) {
        const b = document.createElement('button'),
          im = new Image();
        b.type = 'button';
        b.className = 'qc-media-tile qc-ready';
        im.className = 'qc-loaded';
        im.loading = 'lazy';
        im.alt = '사진 선택';
        im.src = src;
        b.append(im);
        b.onclick = () => {
          uploads.photo = null;
          useImage(src);
        };
        grid.append(b);
      }
    };
    function json() {
      return JSON.stringify(exportQuoteCutJson(state.id, true), null, 2);
    }
    el('json-copy').onclick = async function () {
      try {
        var text = json();
        try {
          await navigator.clipboard.writeText(text);
        } catch (e) {
          var field = document.createElement('textarea');
          field.value = text;
          modal.appendChild(field);
          field.select();
          try {
            if (!document.execCommand('copy')) throw Error('클립보드 권한을 확인하세요.');
          } finally {
            field.remove();
          }
        }
        if (activeCut === state) toast('명대사 컷 디자인 JSON을 복사했습니다.');
      } catch (e) {
        fail(e);
      }
    };
    el('json-download').onclick = function () {
      var ok = downloadCutBlob(
        new Blob([json()], { type: 'application/json' }),
        'log-folio-r-cut-' + state.id + '.json',
      );
      toast(ok ? '명대사 컷 디자인 JSON을 저장했습니다.' : 'JSON 저장을 시작할 수 없습니다.');
    };
    el('json-import-toggle').onclick = function () {
      var panel = el('json-import-box');
      panel.hidden = !panel.hidden;
      if (!panel.hidden) {
        el('json-input').focus();
        panel.scrollIntoView({ block: 'nearest' });
      }
    };
    function apply() {
      try {
        var tpl = importQuoteCutJson(el('json-input').value);
        el('hint').textContent = tpl ? tpl.name + ' 적용 완료' : '기존 디자인을 유지했어요.';
      } catch (error) {
        el('hint').textContent =
          error instanceof SyntaxError ? 'JSON 형식을 확인하세요.' : error.message;
      }
    }
    el('apply').onclick = apply;
    el('import-file').onclick = function () {
      el('json-file').click();
    };
    el('json-file').onchange = async function () {
      var file = this.files[0];
      this.value = '';
      try {
        if (file) {
          var text = await file.text();
          if (activeCut === state) {
            el('json-input').value = text;
            apply();
          }
        }
      } catch (e) {
        fail(e);
      }
    };

    el('col-log').hidden = !data.theme;
    el('banner-btn').hidden = el('insert').hidden = !data.onApply;
    for (let action of ['banner-btn', 'insert', 'export-btn']) {
      el(action).onclick = async () => {
        if (state.busy) return;
        if (uploads.photo || uploads.stamp)
          return toast('이미지 파일을 확인하고 있어요. 확인이 끝나면 다시 눌러 주세요.');
        const input = el('url');
        if (checks.has(input)) {
          input.focus();
          return toast(input.hasAttribute('aria-invalid')
            ? '사진 주소를 수정하거나 비운 후 다시 시도하세요.'
            : '사진을 확인하고 있어요. 미리보기가 바뀌면 다시 눌러 주세요.');
        }
        state.busy = true;
        const lastNotice = timer;
        try {
          const c = quoteCutCard(state, { forExport: true });
          const page = await snapshotLogHtmlToPng(c.html, c.width, c.bg, c.css);
          if (page.missingImages) throw Error('사진이나 도장을 읽지 못했어요. 이미지 파일이나 주소를 확인해 주세요.');
          const blob = page.blob || (await (await fetch(page.src)).blob());
          if (activeCut !== state) return;
          if (action === 'export-btn') {
            triggerBlobDownload(blob, '명대사컷_' + c.name + '.png');
            // Keep a newer upload warning visible if this earlier export just finished.
            if (lastNotice === timer || el('toast').hidden) toast('PNG 저장을 시작했습니다.');
          } else {
            const uri = await readFileAsDataUri(blob);
            if (activeCut === state) {
              await data.onApply(action === 'insert' ? 'body' : 'banner', uri);
              close();
            }
          }
        } catch (e) {
          if (e.message?.startsWith('한 장으로 저장하기에는 너무 길어요.'))
            fail(Error('명대사 컷 한 장에 담기엔 너무 길어요. 대사나 보조 줄을 줄여 주세요.'));
          else fail(e);
        } finally {
          state.busy = false;
        }
      };
    }
    if (!mount) modal.showModal();
    observer.observe(stage);
    observer.observe(box);
    select('ticket');
    if (!mount && !data.quote) el('quote').focus({ preventScroll: true });
  }
  async function snapshotLogHtmlToPng(html, width, bg, extraCss) {
    return (
      await LogImage.fromHTML(html, width, bg, {
        css: cutReset + (extraCss || ''),
        embed: urlToDataUri,
        scale: extraCss !== undefined ? 2 : undefined,
      })
    )[0];
  }
  function snapshotLogHtmlToPngPages(html, width, bg, limit) {
    return LogImage.fromHTML(html, width, bg, { css: cutReset, embed: urlToDataUri, limit: limit || 0 });
  }
  function cleanStandardWebHtml(html) {
    return String(html || '').replace(/\bstyle="([^"]*)"/gi, function (_all, st) {
      var Q = '\uE000';
      var out = st
        .replace(/&quot;/gi, Q)
        .replace(
          /(^|;)\s*background-color\s*:\s*rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\.004\s*\)\s*;?/gi,
          '$1',
        )
        .replace(
          /(^|;)(\s*background\s*:\s*)linear-gradient\(\s*(?:(?:180|0|90|270)deg\s*,\s*)?(#[0-9a-f]{3,8})\s*,\s*\3\s*\)/gi,
          '$1$2$3',
        )
        .replace(/(^|;)\s*font-family\s*:([^;"]*)/gi, function (_m, pre, val) {
          var seen = Object.create(null),
            names = [],
            generics = [];
          var parts = String(val || '').match(/(?:\uE000[^\uE000]*\uE000|'[^']*'|[^,])+/g) || [];
          parts.forEach(function (part) {
            var p = part.trim();
            if (!p) return;
            var key = p
              .replace(/\uE000|["']/g, '')
              .trim()
              .toLowerCase();
            if (!key || seen[key]) return;
            seen[key] = true;
            if (
              /^(?:sans-serif|serif|monospace|cursive|fantasy|system-ui|ui-sans-serif|ui-serif|ui-monospace)$/.test(
                key,
              )
            )
              generics.push(p);
            else names.push(p);
          });
          return pre + 'font-family:' + names.concat(generics).join(',');
        })
        .replace(/;{2,}/g, ';')
        .replace(/^;/, '')
        .replace(/\uE000/g, '&quot;');
      return 'style="' + out + '"';
    });
  }

  return {
    imageAddress,
    previewAddress,
    resetCheck,
    reset: cutReset,
    open: openQuoteCutStudio,
    save: triggerBlobDownload,
    read: readFileAsDataUri,
    embed: urlToDataUri,
    load: loadImage$1,
    png: snapshotLogHtmlToPng,
    pages: snapshotLogHtmlToPngPages,
    clean: cleanStandardWebHtml,
  };
})();
