// Use a fresh controller for every export. A late result cannot publish an older job.
window.LogExport = (() => {
  'use strict';

  function panel(title, cancel) {
    const d = document.createElement('dialog');
    d.className = 'log-export';
    d.setAttribute('aria-label', title);
    const heading = document.createElement('h2');
    heading.textContent = title;
    d.append(heading);
    d.oncancel = (event) => {
      event.preventDefault();
      cancel();
    };
    d.onkeydown = (event) => {
      event.stopPropagation();
      if (event.key === 'Escape' && !event.isComposing) {
        event.preventDefault();
        if (!event.repeat) cancel();
      }
    };
    document.body.append(d);
    return d;
  }
  function button(d, label, action, detail) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.onclick = action;
    if (detail) {
      const note = document.createElement('span');
      note.textContent = detail;
      b.append(note);
    }
    d.append(b);
    return b;
  }
  const dims = (w, h) => w.toLocaleString('ko-KR') + ' × ' + h.toLocaleString('ko-KR') + ' px';

  async function run({ split, scale, limit, zip = false }, render) {
    const controller = new AbortController();
    const signal = controller.signal;
    const cancel = () => controller.abort();
    let d, progress;
    function close() {
      if (d?.open) d.close();
      d?.remove();
      d = null;
    }
    // Stop waiting for in-flight decodes or third-party promises. Their results
    // are ignored after abort, even if the user has already started another job.
    function wait(task) {
      return new Promise((resolve, reject) => {
        const stop = () => reject(signal.reason);
        signal.addEventListener('abort', stop, { once: true });
        Promise.resolve(task).then(resolve, reject).finally(() => signal.removeEventListener('abort', stop));
        if (signal.aborted) stop();
      });
    }
    function startSplit() {
      d = panel('이미지 분할 중', cancel);
      progress = document.createElement('p');
      progress.setAttribute('role', 'status');
      progress.textContent = '원고와 이미지를 준비하고 있어요.';
      d.append(progress);
      button(d, '분할 취소', cancel).dataset.cancelSplit = '';
      d.showModal();
    }
    async function choose({ width, height, fitWidth, fitHeight, canSplit }) {
      d = panel('한 장으로 저장하기엔 너무 커요', cancel);
      const info = document.createElement('p');
      info.textContent = '요청 크기 ' + dims(width, height) + '가 한 장 저장 한도를 넘어요.';
      d.append(info);
      const choice = await wait(new Promise((resolve) => {
        const detail = canSplit
          ? scale + '배로 나눠 ' + (zip ? 'ZIP 파일로 저장해요.' : '페이지별로 미리 볼 수 있어요.')
          : '너비가 너무 커요. 너비나 분할 배율을 줄여 주세요.';
        const pages = button(d, '여러 장으로 분할' + (canSplit ? ' · 권장' : ''), () => resolve('split'), detail);
        pages.dataset.choice = 'split';
        pages.disabled = !canSplit;
        button(d, '한 장으로 축소', () => resolve('fit'),
          dims(fitWidth, fitHeight) + '로 줄여요. 글자가 흐릿해질 수 있어요.').dataset.choice = 'fit';
        button(d, '취소', cancel).dataset.choice = 'cancel';
        d.showModal();
      }));
      close();
      job.split = choice === 'split';
      if (job.split) startSplit();
    }
    const job = {
      split, scale, limit, signal, wait, choose,
      status(text) { if (progress) progress.textContent = text; },
    };
    try {
      if (split) startSplit();
      return await render(job);
    } catch (error) {
      if (signal.aborted) return null;
      throw error;
    } finally {
      close();
    }
  }
  return { run };
})();
