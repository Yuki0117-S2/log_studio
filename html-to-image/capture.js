// 06, 07 and 10 share one computed-style snapshot. Only the visible SVG window
// changes between pages. The foreignObject keeps the full document dimensions.
window.LogImage = (() => {
  'use strict';
  const toData = (blob) =>
    new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => reject(r.error);
      r.readAsDataURL(blob);
    });
  const family = (s) => s.replace(/["']/g, '').trim().toLowerCase();
  const key = (name, weight, style, range) =>
    [
      family(name),
      weight === 'bold' ? '700' : !weight || weight === 'normal' ? '400' : weight,
      style || 'normal',
      range || 'U+0-10FFFF',
    ]
      .join('|')
      .replace(/\s/g, '')
      .toLowerCase();
  async function fonts(node) {
    const doc = node.ownerDocument;
    node.getBoundingClientRect();
    await doc.fonts.ready;
    const used = new Set();
    for (const el of [node, ...node.querySelectorAll('*')]) {
      const css = doc.defaultView.getComputedStyle(el);
      if (css.display !== 'none') css.fontFamily.split(',').forEach((f) => used.add(family(f)));
    }
    // Embed only faces the browser actually loaded, including Korean unicode-range subsets.
    const wanted = new Set(
      [...doc.fonts]
        .filter((f) => f.status === 'loaded' && used.has(family(f.family)))
        .map((f) => key(f.family, f.weight, f.style, f.unicodeRange)),
    );
    if (!wanted.size) return '';
    let css = [],
      files = new Map();
    async function file(url) {
      if (url.startsWith('data:')) return url;
      if (!files.has(url))
        files.set(
          url,
          fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer' }).then(async (r) => {
            if (!r.ok) throw Error('글꼴 파일을 읽지 못했어요.');
            return toData(await r.blob());
          }),
        );
      return files.get(url);
    }
    async function walk(sheet) {
      let rules;
      try {
        rules = sheet.cssRules;
      } catch {
        try {
          const r = await fetch(sheet.href, { credentials: 'omit', referrerPolicy: 'no-referrer' });
          if (!r.ok) return;
          const parsed = new CSSStyleSheet();
          parsed.replaceSync(await r.text());
          rules = parsed.cssRules;
        } catch {
          return;
        }
      }
      for (const rule of rules) {
        if (!wanted.size) break;
        if (rule.type === 3 && rule.styleSheet) {
          await walk(rule.styleSheet);
          continue;
        }
        if (rule.type !== 5) continue;
        const prop = (k) => rule.style.getPropertyValue(k);
        const id = key(
          prop('font-family'),
          prop('font-weight'),
          prop('font-style'),
          prop('unicode-range'),
        );
        if (!wanted.has(id)) continue;
        const src = prop('src'),
          urls = [...src.matchAll(/url\(["']?([^"')]+)["']?\)\s*(?:format\(["']?([^"')]+)["']?\))?/gi)];
        const source = urls.find((m) => m[2] === 'woff2') || urls[0];
        if (!source) {
          if (/local\(/.test(src)) wanted.delete(id);
          continue;
        }
        const url = new URL(source[1], sheet.href || doc.baseURI).href;
        wanted.delete(id);
        css.push(async () =>
          rule.cssText
            .replace(/font-display:\s*[^;]+;/g, 'font-display:block;')
            .replace(src, 'url("' + (await file(url)) + '")'),
        );
      }
    }
    for (const sheet of doc.styleSheets) {
      if (!wanted.size) break;
      await walk(sheet);
    }
    if (wanted.size)
      throw Error(
        '사용 중인 웹폰트를 이미지에 포함할 수 없어요. 글꼴 연결을 확인한 뒤 다시 시도하세요.',
      );
    return (await Promise.all(css.map((f) => f()))).join('\n');
  }
  // The 06 preview frame grows with the document. Its height cannot be the
  // viewport reference for vh. Both entry points resolve author CSS at the same size.
  function resolveUnits(css, width, height = window.innerHeight) {
    const units = {
      vw: width,
      vh: height,
      vmin: Math.min(width, height),
      vmax: Math.max(width, height),
    };
    return css.replace(
      /\/\*[\s\S]*?\*\/|url\((?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^)])*\)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|(-?(?:\d*\.)?\d+)(vw|vh|vmin|vmax)\b/gi,
      (token, value, unit) => (unit ? (Number(value) * units[unit.toLowerCase()]) / 100 + 'px' : token),
    );
  }

  const pixels = (n) => Math.max(1, Math.ceil(n - 1e-7));
  function limits(opt) {
    const mobile =
      /iPhone|iPad|Android/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return { side: opt.maxSide || 14000, area: mobile ? 15000000 : opt.maxArea || 64000000 };
  }
  function fitScale(w, h, requested, opt = {}) {
    const { side, area } = limits(opt);
    const fits = (r) =>
      pixels(w * r) <= side && pixels(h * r) <= side && pixels(w * r) * pixels(h * r) <= area;
    let hi = Math.min(requested, side / w, side / h, Math.sqrt(area / (w * h)));
    if (fits(hi)) return hi;
    // Account for pixel rounding at BOTH edges, including the area limit.
    let lo = 0;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) lo = mid;
      else hi = mid;
    }
    return lo;
  }
  // html-to-image fixes computed block heights and omits empty images. Measure
  // its actual foreignObject, isolated from editor CSS and with scripts disabled.
  async function exportRanges(body, w, h, limit, cap, wait) {
    if (h <= limit) return [{ y: 0, h }];
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-same-origin');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText =
      'position:fixed;top:0;left:-100000px;border:0;pointer-events:none;width:' +
      w +
      'px;height:' +
      Math.min(h, 1000) +
      'px';
    const ready = new Promise((resolve) => (frame.onload = resolve));
    frame.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:"><body style="margin:0">`;
    document.body.appendChild(frame);
    try {
      await wait(ready);
      const d = frame.contentDocument;
      const svg = new DOMParser().parseFromString(
        '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '">' + body,
        'image/svg+xml',
      ).documentElement;
      if (svg.localName !== 'svg' || svg.querySelector('parsererror'))
        throw Error('저장 이미지의 분할 위치를 읽지 못했어요.');
      const copy = d.importNode(svg, true);
      d.body.append(copy);
      await wait(Promise.all([...copy.querySelectorAll('img')].map((im) => im.decode().catch(() => {}))));
      copy.getBoundingClientRect();
      await wait(d.fonts.ready);
      return ranges(copy, h, limit, cap);
    } finally {
      frame.remove();
    }
  }
  function ranges(node, height, limit, cap) {
    if (!limit || height <= limit) return [{ y: 0, h: height }];
    const d = node.ownerDocument,
      origin = node.getBoundingClientRect().top;
    const blocked = new Uint8Array(height + 1),
      blocks = new Uint8Array(height + 1),
      text = new Uint8Array(height + 1);
    function avoid(r, mask, pad = 0) {
      if (r.height && r.width)
        mask.fill(
          1,
          Math.max(0, Math.floor(r.top - origin) - pad + 1),
          Math.max(0, Math.ceil(r.bottom - origin) + pad),
        );
    }
    const tree = d.createTreeWalker(node, NodeFilter.SHOW_TEXT),
      range = d.createRange();
    for (let t = tree.nextNode(); t; t = tree.nextNode()) {
      if (!t.data.trim()) continue;
      range.selectNodeContents(t);
      for (const r of range.getClientRects()) {
        avoid(r, blocked, 2);
        avoid(r, text);
      }
    }
    for (const n of node.querySelectorAll(
      'img,svg,figure,p,[data-line],blockquote,summary,h1,h2,h3,details',
    )) {
      for (const r of n.getClientRects()) {
        if (n.matches('img,svg')) avoid(r, blocked);
        if (r.height < limit * 0.57) avoid(r, blocks, 2);
      }
    }
    let pages = [];
    for (let y = 0; y < height;) {
      let end = Math.min(height, y + limit);
      // Absorb a few trailing pixels when the canvas still has room.
      if (height - end <= 16 && height - y <= cap) end = height;
      if (end < height) {
        // Move a near-final boundary back before picking a safe line gap.
        const minTail = Math.min(96, Math.floor(limit / 5));
        if (height - end < minTail) end = height - minTail;
        let at = end;
        while (at > y + limit * 0.56 && (blocked[at] || blocks[at])) at--;
        if (blocked[at] || blocks[at]) {
          at = end;
          while (at > y + limit * 0.35 && blocked[at]) at--;
          if (blocked[at]) {
            at = end;
            while (at > y + 1 && blocked[at]) at--;
            if (blocked[at] || at - y < 32) {
              // An oversized illustration can cross a page. Keep adjacent text intact.
              at = end;
              while (at > y && text[at]) at--;
              if (at <= y)
                throw Error('글자를 자르지 않고 나눌 지점이 없어요. 분할 길이를 늘려 주세요.');
            }
          }
        }
        end = at;
      }
      pages.push({ y, h: end - y });
      y = end;
    }
    return pages;
  }
  // Apply the hints to the serialized snapshot, including 06's iframe path.
  // WebKit can discard a decoded photo before a later page is drawn. Request
  // synchronous painting in the actual page, without editing the live preview.
  function syncPhotos(body) {
    return body.replace(/<img(?=[\s/>])(?:[^">]|"[^"]*")*>/g, tag =>
      '<img loading="eager" decoding="sync"' + tag.slice(4).replace(/\s(?:loading|decoding)="[^"]*"/g, ''));
  }
  // Backgrounds don't have an HTML decoding hint. Let the same SVG paint
  // them synchronously before the foreignObject. The filter discards all
  // sample pixels, including over transparent margins. Use a fresh filter
  // per export so a cached transparent layer cannot skip the next decode.
  let photoRun = 0;
  function backgroundLayer(body, width) {
    const urls = new Set();
    const photo = /url\(\s*(?:&quot;|["'])?(data:image\/[\w.+-]+;base64,[a-z0-9+/=]+)/gi;
    for (const match of body.matchAll(photo)) urls.add(match[1]);
    if (!urls.size) return '';
    let id;
    do { id = 'log-photo-' + ++photoRun; } while (body.includes(id));
    const images = [...urls].map((src, i) =>
      '<image width="1" height="1" x="' + (i % width) +
      '" preserveAspectRatio="none" decoding="sync" href="' + src + '"/>',
    ).join('');
    return '<defs><filter id="' + id + '" color-interpolation-filters="sRGB">' +
      '<feComponentTransfer><feFuncA type="linear" slope="0"/></feComponentTransfer>' +
      '</filter></defs><g filter="url(#' + id + ')">' + images + '</g>';
  }
  async function capture(node, opt = {}) {
    const job = opt.job, wait = job?.wait || ((task) => task);
    let fontEmbedCSS;
    try {
      fontEmbedCSS = await wait(fonts(node));
    } catch {
      job?.signal.throwIfAborted();
      throw Error('웹폰트를 이미지에 포함하지 못했어요. 글꼴 연결을 확인하고 다시 시도하세요.');
    }
    const size = () => [
      Math.ceil(Math.max(node.offsetWidth, node.scrollWidth)),
      Math.ceil(Math.max(node.scrollHeight, node.getBoundingClientRect().height)),
    ];
    const [w, h] = size();
    if (!w || !h) throw Error('이미지로 만들 내용이 없어요.');
    const { side, area } = limits(opt);
    const requested = opt.scale || (opt.limit != null ? 2 : h > 5000 ? 1 : h > 2400 ? 1.5 : 2);
    const fitted = fitScale(w, h, requested, opt);
    if (job && !job.split && fitted < requested) {
      const splitWidth = pixels(w * job.scale);
      await job.choose({
        width: pixels(w * requested), height: pixels(h * requested),
        fitWidth: pixels(w * fitted), fitHeight: pixels(h * fitted),
        canSplit: splitWidth <= side && Math.min(side, Math.floor(area / splitWidth)) >= 64 * job.scale,
      });
      if (!node.isConnected || size().join() !== [w, h].join())
        throw Error('원고 크기가 바뀌었어요. 다시 시도하세요.');
    }
    // Interactive exports keep the selected split settings. Other clients
    // (quote cards and clipboard) retain their own scale and fit policy.
    const split = job ? job.split : opt.limit != null;
    const ratio = split ? (job?.scale ?? requested) : (job || opt.fit ? fitted : requested);
    const pixelWidth = pixels(w * ratio);
    const maxRows = Math.min(side, Math.floor(area / pixelWidth));
    const cap = Math.floor((maxRows + 1e-7) / ratio);
    if (split && (pixelWidth > side || cap < 64))
      throw Error('너비가 너무 커서 세로로 나눌 수 없어요. 원고의 너비나 배율을 줄여 주세요.');
    if (!split && (pixelWidth > side || pixels(h * ratio) > maxRows))
      throw Error('한 장으로 저장하기에는 너무 길어요. 자동 분할을 사용해 주세요.');
    const jpg = opt.format === 'jpg';
    const uri = await wait(htmlToImage.toSvg(node, {
      width: w,
      height: h,
      fontEmbedCSS,
      style: { margin: '0' },
      imagePlaceholder: opt.placeholder,
      fetchRequestInit: { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', signal: job?.signal },
      filter: (n) =>
        !(n.localName === 'img' && !n.getAttribute('src')?.trim()) &&
        !['script', 'link', 'style'].includes(n.localName),
    }));
    if (!node.isConnected || size().join() !== [w, h].join())
      throw Error('저장 중 화면 크기가 바뀌었어요. 다시 시도하세요.');
    const xml = decodeURIComponent(uri.slice(uri.indexOf(',') + 1));
    const body = syncPhotos(xml
      .slice(xml.indexOf('<foreignObject'))
      .replace(/^<foreignObject[^>]*>/, (tag) =>
        tag.replace('width="100%"', 'width="' + w + '"').replace('height="100%"', 'height="' + h + '"'),
      ));
    if (!body.startsWith('<foreignObject') || !body.endsWith('</svg>'))
      throw Error('이미지 배치를 읽지 못했어요.');
    const slices = split
      ? await exportRanges(body, w, h, Math.min(cap, (job?.limit ?? opt.limit) || cap), cap, wait)
      : [{ y: 0, h }];
    const layer = backgroundLayer(body, w);
    const results = [];
    for (const { y, h: height } of slices) {
      if (job && split) {
        job.status((results.length + 1) + ' / ' + slices.length + '장 만드는 중…');
        // Give touch, keyboard and cancel events a turn between large pages.
        await wait(new Promise((resume) => setTimeout(resume, 0)));
      }
      const canvas = document.createElement('canvas');
      const im = new Image();
      try {
        canvas.width = pixelWidth;
        canvas.height = pixels(height * ratio);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw Error('이미지를 만들 메모리가 부족해요. 배율을 낮춰 주세요.');
        const xml =
          '<svg xmlns="http://www.w3.org/2000/svg" width="' +
          w +
          '" height="' +
          height +
          '" viewBox="0 ' +
          y +
          ' ' +
          w +
          ' ' +
          height +
          '">' +
          (layer ? '<g transform="translate(0 ' + y + ')">' + layer + '</g>' : '') +
          body;
        im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
        await wait(im.decode());
        // First paint can schedule embedded font decoding even after SVG decode().
        // Warm the image before reading the final pixels on a cold browser profile.
        if (fontEmbedCSS) {
          ctx.drawImage(im, 0, 0, 1, 1);
          await wait(new Promise((resolve) => setTimeout(resolve, 120)));
          ctx.clearRect(0, 0, 1, 1);
        }
        if (jpg) {
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        if (opt.bg) {
          ctx.fillStyle = opt.bg;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
        const blob = await wait(new Promise((r) => canvas.toBlob(r, jpg ? 'image/jpeg' : 'image/png', 0.92)));
        if (!blob || !blob.size) throw Error('이미지 저장에 실패했어요. 배율을 낮춰 주세요.');
        results.push({ blob, width: canvas.width, height: canvas.height, missingImages: 0 });
      } finally {
        canvas.width = canvas.height = 0;
        im.removeAttribute('src');
      }
    }
    return results;
  }
  async function fromHTML(html, width, bg, options = {}) {
    const wait = options.job?.wait || ((task) => task);
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-30000px;top:0;pointer-events:none;width:' + width + 'px';
    host.setAttribute('aria-hidden', 'true');
    const shadow = host.attachShadow({ mode: 'open' }),
      box = document.createElement('div'),
      template = document.createElement('template');
    box.style.cssText =
      'display:flow-root;color:#000;font:16px "Times New Roman",serif;letter-spacing:normal;width:' +
      width +
      'px';
    box.style.background = bg;
    template.innerHTML = html;
    const content = template.content;
    content.querySelectorAll('script,source,object,embed,link,base,meta').forEach((n) => n.remove());
    for (const n of content.querySelectorAll('*'))
      for (const a of [...n.attributes]) if (/^on/i.test(a.name)) n.removeAttribute(a.name);
    for (const n of content.querySelectorAll('iframe,video')) {
      const label = document.createElement('div');
      label.textContent = '▶ ' + (n.title || '동영상');
      n.replaceWith(label);
    }
    for (const n of content.querySelectorAll('details')) {
      n.open = true;
      n.removeAttribute('data-lf-keep-closed');
    }
    // Resolve viewport units once at the chosen paper width, never per exported page.
    const freeze = (s) => resolveUnits(s, width);
    for (const n of content.querySelectorAll('[style]'))
      n.setAttribute('style', freeze(n.getAttribute('style')));
    for (const n of content.querySelectorAll('style')) n.textContent = freeze(n.textContent);
    const style = document.createElement('style');
    style.textContent = freeze(options.css || '');
    let missing = 0;
    for (const img of content.querySelectorAll('img')) {
      img.removeAttribute('srcset');
      // Keep these hints in the SVG copy. In WebKit the outer SVG can finish
      // decoding before a large embedded photo is painted on its first page.
      img.setAttribute('loading', 'eager');
      img.setAttribute('decoding', 'sync');
      const src = img.getAttribute('src')?.trim();
      if (!src) continue;
      if (!/^data:/i.test(src))
        try {
          img.src = await wait(options.embed(src));
        } catch {
          options.job?.signal.throwIfAborted();
          img.removeAttribute('src');
          missing++;
        }
    }
    shadow.append(style, box);
    box.append(content);
    document.body.append(host);
    try {
      await wait(Promise.all(
        [...box.querySelectorAll('img[src]')].map(async (im) => {
          if (!im.getAttribute('src').trim()) return;
          try {
            await im.decode();
          } catch {
            missing++;
            im.removeAttribute('src');
          }
        }),
      ));
      const pages = await capture(box, { ...options, bg });
      pages[0].missingImages = missing;
      return pages;
    } finally {
      host.remove();
    }
  }
  return { capture, fromHTML, resolveUnits, fitScale, pixels };
})();
