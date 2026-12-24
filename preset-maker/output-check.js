// Output checks from Log Folio R 1.0.0. Advisory only.
window.checkPost = (() => {
  var ARCA_BLOCKED_PROPS = [
    'position',
    'z-index',
    'overflow',
    'gap',
    'transform',
    'animation',
    'transition',
    'opacity',
    'filter',
    'backdrop-filter',
    'clip-path',
    'mask',
    'cursor',
    'pointer-events',
    'user-select',
    'resize',
    'writing-mode',
    'content',
    'mix-blend-mode',
    'isolation',
    'outline',
    'outline-offset',
  ];
  var ARCA_BLOCKED_TAGS = [
    'style',
    'script',
    'link',
    'code',
    'button',
    'form',
    'input',
    'select',
    'textarea',
    'mark',
    'small',
    'big',
    'kbd',
    'samp',
    'var',
    'tt',
    'audio',
    'object',
    'picture',
    'source',
    'svg',
    'math',
    'template',
    'noscript',
    'dl',
    'dt',
    'dd',
    'abbr',
    'cite',
    'dfn',
    'q',
    'data',
    'bdi',
    'bdo',
    'wbr',
  ];
  function parseStyleDecls(text) {
    var out = [];
    String(text || '')
      .split(';')
      .forEach(function (decl) {
        var at = decl.indexOf(':');
        if (at < 0) return;
        var prop = decl.slice(0, at).trim().toLowerCase();
        if (prop)
          out.push({
            prop: prop,
            value: decl
              .slice(at + 1)
              .replace(/!important/i, '')
              .trim()
              .toLowerCase(),
          });
      });
    return out;
  }
  function parseCssRules(css) {
    var rules = [];
    var atRules = {};
    var source = String(css || '').replace(/\/\*[\s\S]*?\*\//g, '');
    var i = 0;
    while (i < source.length) {
      var open = source.indexOf('{', i);
      if (open < 0) break;
      var head = source.slice(i, open).trim();
      var depth = 1;
      var j = open + 1;
      while (j < source.length && depth > 0) {
        if (source.charAt(j) === '{') depth += 1;
        else if (source.charAt(j) === '}') depth -= 1;
        j += 1;
      }
      if (head.charAt(0) === '@') {
        var name = (head.match(/^@([a-z-]+)/i) || [])[1];
        if (name) atRules[name.toLowerCase()] = true;
      } else if (head) {
        rules.push({
          selector: head,
          decls: parseStyleDecls(source.slice(open + 1, j - 1)),
          body: source.slice(open + 1, j - 1),
        });
      }
      i = j;
    }
    return { rules: rules, atRules: atRules };
  }
  var ARCA_FIX_LAYOUT =
    '가로 배치: 부모 display:table + 자식 display:table-cell. 비율 분할: 부모 font-size:0 + 자식 display:inline-block;width:40% 등 % 지정. 가운데 정렬: text-align:center 또는 margin:0 auto';
  var ARCA_PROP_FIXES = {
    position:
      '겹치기 배치는 음수 margin을 사용하세요. 뒤 요소에 margin-top:-40% 등을 주면 위로 겹쳐집니다(%는 가로 폭 기준). 이미지는 나중에 작성한 요소가 위에 표시됩니다.',
    'z-index':
      '겹치는 순서는 HTML 작성 순서로 결정됩니다. 위에 보일 이미지를 나중에 배치하세요(이미지는 항상 텍스트보다 위에 표시됨).',
    overflow:
      '둥근 이미지는 <img> 태그에 직접 border-radius를 지정하세요. 넘치는 영역을 잘라내는(hidden) 대체 방법은 없습니다.',
    gap: '요소 간격은 자식 요소에 margin을 지정하세요.',
    transform:
      '회전·기울이기는 지원하지 않습니다. 제거하거나 줄마다 padding-left를 다르게 주는 방식, 사선 그라데이션 등으로 대체하세요.',
    animation: '애니메이션은 작동하지 않습니다. 제거하거나 필요한 경우 GIF 이미지를 사용하세요.',
    transition: '전환 효과는 작동하지 않으므로 제거해도 무방합니다.',
    opacity:
      '반투명 효과는 색상 값에 rgba()를 사용하세요. 예: color:rgba(0,0,0,.5), background:rgba(255,255,255,.6)',
    filter: '흐림·밝기 필터는 지원하지 않습니다. 그림자 효과는 box-shadow나 text-shadow를 사용하세요.',
    'backdrop-filter': '배경 흐림 효과는 지원하지 않습니다. 반투명 rgba() 배경색으로 대체하세요.',
    'clip-path': '도형 자르기는 지원하지 않으며 border-radius(둥근 모서리, 원형)만 사용할 수 있습니다.',
    mask: '마스크는 지원하지 않으며 border-radius(둥근 모서리, 원형)만 사용할 수 있습니다.',
    cursor: '표시 모양에 영향이 없으므로 제거하세요.',
    'pointer-events': '표시 모양에 영향이 없으므로 제거하세요.',
    'user-select': '표시 모양에 영향이 없으므로 제거하세요.',
    resize: '표시 모양에 영향이 없으므로 제거하세요.',
    'writing-mode': '세로쓰기는 글자마다 <br>을 넣어 줄바꿈하세요.',
    content: '::before/::after 가상 요소 대신 본문 HTML에 직접 텍스트나 기호를 작성하세요.',
    'mix-blend-mode': '블렌드 모드는 지원하지 않으므로 제거하세요.',
    isolation: '표시 모양에 영향이 없으므로 제거하세요.',
    outline: '테두리는 border 또는 box-shadow:0 0 0 2px 색상으로 대체하세요.',
    'outline-offset': '테두리 간격은 다중 box-shadow(0 0 0 2px 배경색, 0 0 0 4px 선색)로 대체하세요.',
  };
  var ARCA_TAG_FIXES = {
    style: '<style> 내부의 CSS 규칙을 각 태그의 인라인 style="..." 속성에 직접 작성하세요.',
    script: '제거하세요. 아카라이브에서는 스크립트가 작동하지 않습니다.',
    mark: '<span style="background:색상">텍스트</span>로 변경하세요.',
    small: '<span style="font-size:0.85em">텍스트</span>로 변경하세요.',
    big: '<span style="font-size:1.2em">텍스트</span>로 변경하세요.',
    code: '<span style="font-family:monospace">텍스트</span>로 변경하세요.',
    kbd: '<span style="font-family:monospace">텍스트</span>로 변경하세요.',
    samp: '<span style="font-family:monospace">텍스트</span>로 변경하세요.',
    tt: '<span style="font-family:monospace">텍스트</span>로 변경하세요.',
    button:
      '버튼 모양은 <span style="display:inline-block;padding:8px 16px;border-radius:8px;background:색상">텍스트</span>로 만들고, 접기/펼치기 동작은 <details>/<summary>를 사용하세요.',
    svg: 'SVG는 PNG 등의 이미지로 변환해 <img>로 넣거나 "이미지로 렌더링해 넣기"를 사용하세요.',
    picture: '단일 <img> 태그로 변경하세요.',
    source: '단일 <img> 태그로 변경하세요.',
    audio: '오디오는 첨부할 수 없으므로 제거하세요.',
    dl: '<div>로 변경하세요.',
    dt: '<div style="font-weight:700">로 변경하세요.',
    dd: '<div style="margin-left:1.5em">로 변경하세요.',
  };
  var ARCA_TAG_FIX_DEFAULT =
    '<span>이나 <div>로 바꾸고 인라인 style="..."로 스타일을 지정하세요. 입력창·폼 태그는 사용할 수 없습니다.';
  function arcaHasBorderDecl(attrs) {
    var style = String(attrs || '').match(/\sstyle\s*=\s*("([^"]*)"|'([^']*)')/i);
    if (!style) return false;
    return parseStyleDecls(style[2] != null ? style[2] : style[3]).some(function (decl) {
      return /^border(-(width|style))?$/.test(String(decl.prop || '').toLowerCase());
    });
  }
  function lintArcaHtml(html) {
    var issues = [];
    function add(message, fix) {
      for (var i = 0; i < issues.length; i += 1) if (issues[i].text === message) return;
      issues.push({ text: message, fix: fix || '' });
    }
    var source = String(html || '');
    if (source.indexOf('<!--') >= 0)
      add(
        'HTML 주석(<!-- -->)은 제거됩니다',
        '표시 결과에는 영향이 없으므로 그대로 두거나 삭제해도 됩니다.',
      );
    var tagPattern = /<\s*([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/g;
    var tag;
    while ((tag = tagPattern.exec(source))) {
      var tagName = tag[1].toLowerCase();
      var attrs = tag[2] || '';
      if (ARCA_BLOCKED_TAGS.indexOf(tagName) >= 0)
        add(
          '<' + tagName + '> 태그는 아카라이브에서 제거됩니다',
          ARCA_TAG_FIXES[tagName] || ARCA_TAG_FIX_DEFAULT,
        );
      if (/\son[a-z]+\s*=/i.test(attrs))
        add(
          'onclick 등 이벤트 속성은 제거됩니다',
          '제거하세요. 클릭해 펼치는 연출은 <details>/<summary>를 사용할 수 있습니다(summary 내부에 이미지는 넣지 마세요).',
        );
      if (/\s(href|src)\s*=\s*["']?\s*javascript:/i.test(attrs))
        add(
          'javascript: 주소는 차단됩니다',
          'https:// 주소를 사용하세요. 클릭해 펼치는 연출은 <details>/<summary>를 사용할 수 있습니다.',
        );
      if (/\sclass\s*=/i.test(attrs))
        add(
          'class 속성은 아카라이브에서 직접 작동하지 않습니다',
          '클래스에 지정한 스타일을 해당 태그의 인라인 style="..."로 옮기세요.',
        );
      if ((tagName === 'td' || tagName === 'th') && !arcaHasBorderDecl(attrs))
        add(
          '표 셀(td/th)에 border를 지정하지 않으면 아카라이브 기본 테두리(흰 선)가 표시됩니다',
          '테두리가 필요 없다면 각 셀의 style에 border:0을 추가하세요. 표 대신 div에 display:table / display:table-cell을 쓰면 기본 선이 생기지 않습니다.',
        );
      if (tagName === 'img' && /\ssrc\s*=\s*["']?\s*data:/i.test(attrs))
        add(
          '내장 이미지는 게시판에서 사라질 수 있어요.',
          '게시 전에 업로드한 이미지 주소(https://…)로 교체하세요.',
        );
      var style = attrs.match(/\sstyle\s*=\s*("([^"]*)"|'([^']*)')/i);
      if (style) parseStyleDecls(style[2] != null ? style[2] : style[3]).forEach(checkDecl);
    }
    var styleBlock = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
    var block;
    while ((block = styleBlock.exec(source))) {
      var css = parseCssRules(block[1]);
      css.rules.forEach(function (rule) {
        if (/:(hover|focus|active|nth-child)|::?(before|after)/i.test(rule.selector))
          add(
            '<style> 내부의 :hover, ::before, :nth-child 등 가상 선택자는 제거됩니다',
            '대체할 방법이 없으므로 마우스 오버나 순서 기반 스타일은 제외하세요.',
          );
        rule.decls.forEach(checkDecl);
      });
      if (css.atRules.media || css.atRules.keyframes)
        add(
          '<style> 내부의 @media, @keyframes 규칙은 제거됩니다',
          '반응형 미디어 쿼리와 애니메이션은 지원하지 않으므로 제외하세요.',
        );
    }
    return issues;
    function checkDecl(decl) {
      var prop = decl.prop;
      var value = decl.value;
      if (ARCA_BLOCKED_PROPS.indexOf(prop) >= 0) add(prop + ' 속성은 제거됩니다', ARCA_PROP_FIXES[prop]);
      if (prop.indexOf('-webkit-') === 0)
        add(
          '-webkit- 접두사 속성은 제거됩니다',
          '표준 속성명을 사용하세요. 글자 테두리(-webkit-text-stroke)는 8방향 text-shadow로 대체할 수 있습니다.',
        );
      if (prop.indexOf('grid-template') === 0) add(prop + ' 속성은 제거됩니다', ARCA_FIX_LAYOUT);
      if (prop === 'display' && /^(flex|grid|inline-grid)\b/.test(value))
        add('display:' + value + '는 제거됩니다', ARCA_FIX_LAYOUT);
      if (value.indexOf('url(') >= 0)
        add(
          'CSS 내부의 url()은 제거됩니다',
          '배경 이미지는 <img> 태그로 넣고, 위에 올릴 요소는 음수 margin으로 겹쳐 배치하세요.',
        );
      if (value.indexOf('conic-gradient') >= 0)
        add('conic-gradient는 제거됩니다', 'linear-gradient 또는 radial-gradient로 변경하세요.');
    }
  }
  return lintArcaHtml;
})();
