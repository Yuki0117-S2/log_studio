/* Source-aware editing. This file never rewrites the source during inspection. */
(() => {
  'use strict';
  const VOID = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
  const ALLOWED = new Set('strong em u s del ins sub sup pre a img video iframe span div br hr p h1 h2 h3 h4 h5 h6 blockquote details summary ul ol li table thead tbody tr th td ruby rt time'.split(' '));
  const DROP = new Set('script style link meta base object embed template noscript input select textarea button audio source picture svg math'.split(' '));
  const BLOCK_PROP = /^(position|top|right|bottom|left|inset(?:-.*)?|z-index|overflow(?:-.*)?|rotate|translate|scale|(?:min-|max-)?(?:inline|block)-size|scroll-(?:snap|padding|margin)(?:-.*)?|scrollbar-(?:color|width)|line-break|tab-size|image-rendering|object-position|justify-items|justify-self|gap|row-gap|column-gap|grid(?:-.*)?|transform(?:-.*)?|animation(?:-.*)?|transition(?:-.*)?|opacity|filter|backdrop-filter|clip-path|mask(?:-.*)?|-webkit-.*|cursor|pointer-events|user-select|resize|writing-mode|content|mix-blend-mode|isolation|outline(?:-.*)?|flex(?:-.*)?|justify-content|align-items|align-content|place-.*)$/i;
  const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const imageStyle = 'max-width:100%;border:0;';
  function tagEnd(source, start) {
    let quote = null;
    for (let i = start; i < source.length; i++) {
      const c = source[i];
      if (quote) { if (c === quote) quote = null; }
      else if (c === '"' || c === "'") quote = c;
      else if (c === '>') return i + 1;
    }
    return source.length;
  }
  function parse(source) {
    let attr = 'data-arca-studio-node';
    while (source.includes(attr)) attr += 'x';
    const records = [], stack = [], inserts = [], diagnostics = [];
    let i = 0;
    const closeImplicit = (tags, stopTags, at) => {
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stopTags.includes(stack[k].tag)) return;
        if (tags.includes(stack[k].tag)) {
          while (stack.length > k) { const r = stack.pop(); r.closeStart = r.end = at; r.implicit = true; }
          return;
        }
      }
    };
    while (i < source.length) {
      const start = source.indexOf('<', i); if (start < 0) break;
      if (source.startsWith('<!--', start)) { const end = source.indexOf('-->', start + 4); i = end < 0 ? source.length : end + 3; continue; }
      const match = /^<\s*(\/?)\s*([a-zA-Z][\w:-]*)\b/.exec(source.slice(start));
      if (!match) { i = start + 1; continue; }
      const end = tagEnd(source, start + match[0].length), tag = match[2].toLowerCase();
      if (match[1]) {
        const k = stack.map(r => r.tag).lastIndexOf(tag);
        if (k >= 0) {
          while (stack.length - 1 > k) { const r = stack.pop(); r.closeStart = r.end = start; r.implicit = true; }
          const r = stack.pop(); r.closeStart = start; r.end = end;
        }
        i = end; continue;
      }
      if (/^(div|figure|figcaption|p|h[1-6]|table|ul|ol|blockquote|details|pre|hr)$/.test(tag)) closeImplicit(['p'], ['td','th','div','body'], start);
      if (tag === 'li') closeImplicit(['li'], ['ul','ol'], start);
      if (tag === 'tr') closeImplicit(['tr'], ['table','tbody','thead','tfoot'], start);
      if (tag === 'td' || tag === 'th') closeImplicit(['td','th'], ['tr'], start);
      const rec = { id:'n' + records.length, marker:attr, tag, start, openEnd:end, closeStart:end, end, implicit:false };
      if(tag==='a'&&stack.some(open=>open.tag==='a'))diagnostics.push({rec,message:'링크가 겹쳐 있어 브라우저가 카드를 나눌 수 있어요. 두 번째 링크를 카드 밖으로 옮겨주세요.'});
      records.push(rec);
      let point = end - 1; if (source[point - 1] === '/') point--;
      inserts.push({point, text:` ${attr}="${rec.id}"`});
      i = end;
      if (VOID.has(tag)) continue;
      if (/^(script|style|textarea|title|xmp|iframe|noembed|noframes)$/.test(tag)) {
        const re = new RegExp('</\\s*' + tag + '\\s*>','ig'); re.lastIndex = end;
        const close = re.exec(source);
        rec.closeStart = close ? close.index : source.length; rec.end = close ? re.lastIndex : source.length; i = rec.end; continue;
      }
      stack.push(rec);
    }
    while (stack.length) { const r = stack.pop(); r.closeStart = r.end = source.length; r.implicit = true; }
    let annotated = '', last = 0;
    for (const insert of inserts) { annotated += source.slice(last,insert.point) + insert.text; last = insert.point; }
    annotated += source.slice(last);
    const doc = new DOMParser().parseFromString(annotated,'text/html');
    const byId = new Map(records.map(r => [r.id,r]));
    for (const el of doc.querySelectorAll(`[${attr}]`)) {
      const rec = byId.get(el.getAttribute(attr)); if (!rec) continue;
      rec.el = el;
      const parent = el.parentElement?.closest(`[${attr}]`);
      rec.parentId = parent?.getAttribute(attr) || null;
    }
    const lines = [0]; for (let p = 0; p < source.length; p++) if (source[p] === '\n') lines.push(p+1);
    function lineAt(offset) { let lo=0,hi=lines.length; while(lo+1<hi){const mid=(lo+hi)>>1;if(lines[mid]<=offset)lo=mid;else hi=mid;}return lo+1; }
    return {source,attr,records,byId,doc,lines,lineAt,diagnostics};
  }
  function label(rec) {
    if (!rec.el) return rec.tag;
    const foldPart=rec.el.getAttribute('data-arca-fold-part');
    if(foldPart)return '접기 '+({number:'번호',title:'제목',subtitle:'설명',arrow:'화살표'}[foldPart]||foldPart)+' · '+rec.el.textContent.trim().slice(0,30);
    if(rec.el.matches('span.d-block.d-md-none'))return '좁은 창 · '+rec.el.textContent.slice(0,24);
    if(rec.el.matches('span.d-none.d-md-block'))return '넓은 창 · '+rec.el.textContent.slice(0,24);
    if(rec.el.matches('span.progress-bar'))return '진행 막대 · '+rec.el.style.width;
    if(rec.el.matches('span.position-absolute')&&!rec.el.textContent.trim())return '자유 배치 · 장식';
    if(rec.el.hasAttribute('data-arca-board'))return '디자인 구역';
    if(rec.el.hasAttribute('data-arca-group'))return '묶은 그룹';
    if(rec.el.hasAttribute('data-arca-anchor'))return '배치 칸';
    if(rec.tag==='video')return rec.el.closest('[data-arca-clip]')?'동영상':rec.el.style.height==='54px'?'음악':'동영상 · MP4';
    if(rec.tag==='iframe'&&rec.el.closest('[data-arca-clip]'))return '동영상 · YouTube';
    if (rec.tag === 'img') return rec.el.getAttribute('alt') || '이미지';
    const text = rec.el.textContent.trim().replace(/\s+/g,' ');
    return text.slice(0,45) || ({hr:'구분선',br:'줄바꿈',td:'빈 셀',div:'빈 구역',iframe:'임베드',video:'동영상'}[rec.tag] || rec.tag);
  }
  function atOffset(model, offset) {
    let found = null;
    for (const r of model.records) if (r.el && r.start <= offset && offset < r.end && (!found || r.end-r.start <= found.end-found.start)) found = r;
    return found;
  }
  function patch(source, start, end, replacement) { return source.slice(0,start) + replacement + source.slice(end); }
  function openingWith(rec, attrs) {
    const el = rec.el.cloneNode(false);
    for (const key of Object.keys(attrs)) { if (attrs[key] === null || attrs[key] === '') el.removeAttribute(key); else el.setAttribute(key,attrs[key]); }
    if(attrs.style){
      const original=rec.el.getAttribute('style')||'';
      const keepWrap=restoreWrapFallback(rec.el,el);
      restoreLayoutSpelling(el,!keepWrap&&/\bword-wrap\s*:/i.test(original),/\bflex-(?:wrap|direction)\s*:/i.test(original)&&!/\bflex-flow\s*:/i.test(original));
    }
    el.removeAttribute(rec.marker);
    const html = el.outerHTML; return html.slice(0,tagEnd(html,1));
  }
  function canPlace(model, moving, target, position) {
    if (!target) return !/^(html|head|body|summary|figcaption|tr|td|th|thead|tbody|tfoot|li|rt)$/.test(moving.tag);
    if (moving.start <= target.start && target.start < moving.end) return false;
    if (/^(html|head|body)$/.test(moving.tag)) return false;
    const parent = position === 'inside' ? target.el : target.el.parentElement;
    if (!parent || VOID.has(parent.localName)) return false;
    const pt = parent.localName, tag = moving.tag;
    if(tag==='figcaption')return pt==='figure'&&![...parent.children].some(n=>n.localName==='figcaption'&&n!==moving.el);
    const blockCard=tag==='a'&&moving.el?.querySelector('div,p,table,ul,ol,details,h1,h2,h3,h4,h5,h6,blockquote,pre,figure');
    if((tag==='figure'||blockCard)&&parent.closest('a,p,span,summary,pre,strong,em,h1,h2,h3,h4,h5,h6'))return false;
    if(parent.closest('a')&&(tag==='a'||tag==='summary'||tag==='details'||moving.el?.querySelector('a,details,summary')))return false;
    if (pt === 'table') return /^(thead|tbody|tfoot|tr)$/.test(tag);
    if (/^(thead|tbody|tfoot)$/.test(pt)) return tag === 'tr';
    if (pt === 'tr') return tag === 'td' || tag === 'th';
    if (pt === 'ul' || pt === 'ol') return tag === 'li';
    if (/^(td|th|tr|thead|tbody|tfoot|li|summary|rt)$/.test(tag)) return tag === 'summary' && pt === 'details' && !parent.querySelector(':scope > summary') || tag === 'rt' && pt === 'ruby';
    if(parent.closest('a')){
      if(pt==='a'&&tag==='div')return !parent.parentElement?.closest('p,span,summary,strong,em,pre,h1,h2,h3,h4,h5,h6');
    }
    if(pt==='span'&&tag==='details'&&parent.classList.contains('user-select-all'))return true;
    if (/^(img|br|hr|summary|p|h[1-6]|span|strong|em|a|pre)$/.test(pt) && /^(div|p|table|ul|ol|details|h[1-6]|blockquote|pre)$/.test(tag)) return false;
    return true;
  }
  function insertionPoint(model, target, position) {
    if (!target) { const body = model.records.find(r=>r.tag==='body'); return body ? body.closeStart : model.source.length; }
    return position === 'before' ? target.start : position === 'inside' ? target.closeStart : target.end;
  }
  function move(model, moving, target, position) {
    if (!canPlace(model,moving,target,position)) throw new Error('이 위치에는 옮길 수 없어요. 표·목록 구조 또는 하위 요소를 확인해 주세요.');
    let point = insertionPoint(model,target,position);
    const chunk = model.source.slice(moving.start,moving.end);
    let source = patch(model.source,moving.start,moving.end,'');
    if (point >= moving.end) point -= moving.end-moving.start;
    source = patch(source,point,point,chunk);
    return {source,offset:point};
  }
  function imageTarget(model,record){
    if(!record?.el)return null;
    if(record.tag==='img')return isStoredPhoto(record.el)?null:record;
    const card=record.el.closest('[data-arca-gallery-item]');
    if(card){
      const image=[...card.querySelectorAll('img')].find(el=>!isStoredPhoto(el));
      return image ? model.byId.get(image.getAttribute(model.attr)) : null;
    }
    if(!['td','th'].includes(record.tag))return null;
    const all=record.el.querySelectorAll('img'),imgs=[...all].filter(el=>!isStoredPhoto(el));
    if(imgs.length===1)return model.byId.get(imgs[0].getAttribute(model.attr))||null;
    if(!all.length&&!record.el.textContent.trim()&&[...record.el.children].every(el=>el.localName==='br'))return record;
    return null;
  }
  function isStoredPhoto(el){
    return el?.localName==='img'&&el.style.width==='0px'&&el.style.height==='0px'&&!!arcaPhoto(el.getAttribute('src'));
  }
  // CSS23 H3/T8: controls and the source can be identical to the visible player.
  function isStoredVideo(el){
    const zero=axis=>/^0(?:\.0+)?(?:px)?$/i.test((el.style.getPropertyValue(axis)||el.getAttribute(axis)||'').trim());
    return zero('width')&&zero('height');
  }
  function mediaClasses(el){
    return [...el.classList].filter(c=>/^fr-[a-z0-9_-]+$/i.test(c)).join(' ');
  }
  function captionEdit(model,r,alt){
    const box=r.el.closest('[data-arca-gallery-item],figure,[data-arca-photo-box]');
    if(!box||[...box.querySelectorAll('img')].filter(el=>!isStoredPhoto(el)).length!==1)return null;
    const p=box.matches('[data-arca-gallery-item]')?box.querySelector(':scope > div > p'):
      box.querySelector(':scope > [data-arca-caption="auto"]');
    if(!p||p.children.length||p.textContent!==(r.el.getAttribute('alt')||'이미지')||p.getAttribute('data-arca-caption')==='manual')return null;
    const rec=model.byId.get(p.getAttribute(model.attr));
    return rec?{start:rec.openEnd,end:rec.closeStart,html:escape(alt||'이미지')}:null;
  }
  function applyImageEdits(model,edits,offset){
    let source=model.source;
    for(const edit of edits.filter(Boolean).sort((a,b)=>b.start-a.start)){
      source=patch(source,edit.start,edit.end,edit.html);
      if(edit.start<offset)offset+=edit.html.length-(edit.end-edit.start);
    }
    return {source,offset};
  }
  function placeImage(model,record,attrs){
    const target=imageTarget(model,record);if(!target)throw new Error('이미지 칸이나 빈 표 셀에 놓아주세요.');
    if(target.tag==='img')return applyImageEdits(model,[
      {start:target.start,end:target.openEnd,html:openingWith(target,{'data-originalurl':null,class:null,title:null,...attrs,srcset:null})},
      captionEdit(model,target,attrs.alt)
    ],target.start);
    const html='<img '+Object.entries(attrs).filter(([,v])=>v!==null).map(([k,v])=>k+'="'+escape(v)+'"').join(' ')+' style="'+imageStyle+'">';
    return {source:patch(model.source,target.openEnd,target.closeStart,html),offset:target.openEnd};
  }
  function swapImages(model,from,to){
    const target=imageTarget(model,to);
    if(from?.tag!=='img'||isStoredPhoto(from.el)||!from.el?.getAttribute('src')||!target)throw new Error('옮길 이미지와 대상 이미지 칸을 확인해 주세요.');
    if(from.id===target.id)return {source:model.source,offset:from.start};
    const keys=['src','srcset','alt','title','data-arca-publish','data-originalurl','class'];
    const read=el=>Object.fromEntries(keys.map(k=>[k,el?.getAttribute(k)??null]));
    const incoming=read(from.el),outgoing=target.tag==='img'?read(target.el):{...read(null),alt:'이미지'};
    const edits=[{start:from.start,end:from.openEnd,html:openingWith(from,outgoing)}];
    if(target.tag==='img')edits.push({start:target.start,end:target.openEnd,html:openingWith(target,incoming)});
    else edits.push({start:target.openEnd,end:target.closeStart,html:'<img '+Object.entries(incoming).filter(([,v])=>v!==null).map(([k,v])=>k+'="'+escape(v)+'"').join(' ')+' style="'+imageStyle+'">'});
    edits.push(captionEdit(model,from,outgoing.alt));
    if(target.tag==='img')edits.push(captionEdit(model,target,incoming.alt));
    return applyImageEdits(model,edits,target.tag==='img'?target.start:target.openEnd);
  }
  function clearImage(model,record){
    const target=imageTarget(model,record);if(target?.tag!=='img')throw new Error('일반 이미지를 선택해 주세요. 배경 원본은 배경과 함께 관리하세요.');
    return placeImage(model,target,{src:null,'data-arca-publish':null,alt:'이미지'});
  }
  function normalizeUrl(value){const v=String(value||'').trim();return v.startsWith('//')?'https:'+v:v;}
  // Keep relative paths intact for the post. Only previews need an Arca base.
  function arcaPath(value){
    const raw=String(value||'').trim();
    if(!/^(?:\/(?!\/)|\.\.?\/)/.test(raw)||/[\x00-\x1f\x7f\\]/.test(raw))return '';
    try{
      const url=new URL(raw,'https://arca.live/');
      return url.origin==='https://arca.live'&&!url.username&&!url.password?url.href:'';
    }catch(_){return '';}
  }
  // Validate without reserializing the signed query or changing its parameter order.
  function arcaPhoto(value){
    const src=normalizeUrl(value);
    if(!/^https:\/\/ac\.arca\.live\/[^?#]+[?]/i.test(src)||/[\s"'<>\\#\x00-\x1f\x7f]/.test(src))return '';
    try{
      const {hostname,searchParams:q}=new URL(src);
      return hostname==='ac.arca.live'&&q.getAll('expires').length===1&&/^\d+$/.test(q.get('expires'))&&
        q.getAll('key').length===1&&q.get('key')?.trim()?src:'';
    }catch(_){return '';}
  }
  // CSS18 R-C → R-B. Split at top-level commas only (gradients and signed URLs can contain commas).
  function layers(value){
    const parts=[];
    mapDeclarations(value,(_,part)=>{parts.push(part.trim());},',');
    return parts;
  }
  function frontCover(value){
    const parts=layers(value);
    if(parts.length!==2||!/^linear-gradient\(/i.test(parts[0]))return null;
    const url=/^url\((["'])([^"']+)\1\)$/i.exec(parts[1]);
    const src=url&&arcaPhoto(url[2]);
    return src?{src,gradient:parts[0]}:null;
  }
  function photoIdentity(src){
    // Do not guess between different files, crop options or other query parameters.
    const at=src.indexOf('?');
    return src.slice(0,at+1)+src.slice(at+1).split('&').filter(p=>!/^(?:key|expires)=/.test(p)).join('&');
  }
  function planCoverSplit(model,rec,cover,hiddenPhotos){
    const el=rec.el,st=el.style;
    const reason='이 배치는 직접 분리하세요. 바깥에는 사진을 두고 안쪽에 그라데이션을 넣어 주세요.';
    if(!['div','span'].includes(rec.tag)||rec.implicit||rec.closeStart<rec.openEnd||
       el.closest('pre,code,summary,svg,math')||el.classList.length||
       !['block','inline-block',...(rec.tag==='div'?['']:[])].includes(st.display))return {reason};
    const key=photoIdentity(cover.src);
    const candidates=[...hiddenPhotos.keys()].filter(src=>photoIdentity(src)===key);
    if(candidates.length!==1)return {reason:candidates.length?
      '같은 파일에 보관 주소가 여러 개예요. 사용할 0×0 원본을 확인하고 주소를 하나로 맞추세요.':
      '같은 사진의 보관용 img가 필요해요. 같은 글의 현재 src를 사용하고 너비·높이를 모두 0px로 지정하세요.'};
    const src=candidates[0];
    const stored=hiddenPhotos.get(src).find(r=>isStoredPhoto(r.el)&&arcaPhoto(r.el.getAttribute('src'))===src);
    if(!stored)return {reason:'보관용 사진의 원본 주소를 먼저 연결해 주세요.'};
    const current=stored.el.getAttribute('src').trim();
    const updated=cover.src!==src;
    const raw=el.getAttribute('style')||'';
    if(!st.backgroundImage||frontCover(st.backgroundImage)?.src!==cover.src||
       /(?:\b(?:var|env)\s*\(|\b(?:background-blend-mode|padding-inline|padding-block|writing-mode|aspect-ratio|all)\s*:)/i.test(raw)||
       [...st].some(p=>/^padding-(?:inline|block)(?:-|$)/.test(p))||
       st.position||st.height==='0px'||st.maxHeight||st.minHeight&&st.minHeight!=='0px'||
       st.height&&!/^(?:auto|[\d.]+px)$/.test(st.height))return {reason};
    const padded=side=>st['padding'+side]&&st['padding'+side]!=='0px';
    const explicitHeight=st.height&&st.height!=='auto';
    if(st.boxSizing!=='border-box'&&(
       (st.width&&st.width!=='auto'||st.maxWidth||st.minWidth)&&(padded('Left')||padded('Right'))||
       explicitHeight&&(padded('Top')||padded('Bottom'))))return {reason};
    // The test card already has a full-width inner div providing its aspect ratio.
    // Reuse that plain box, otherwise wrap the original body without reserializing it.
    const child=el.firstElementChild;
    const reuse=child&&rec.tag==='div'&&child.localName==='div'&&el.childElementCount===1&&
      ![...el.childNodes].some(n=>n!==child&&n.textContent.trim())&&
      !explicitHeight&&!['Top','Bottom','Left','Right'].some(padded)&&
      !child.classList.length&&[...child.style].every(p=>/^(?:padding-.+|line-height|font-size)$/.test(p));
    const inside=reuse?model.byId.get(child.getAttribute(model.attr)):null;
    if(reuse&&(!inside||inside.implicit||inside.start<rec.openEnd||inside.end>rec.closeStart))return {reason};
    const outer=el.ownerDocument.createElement('div').style;
    const inner=el.ownerDocument.createElement('div').style;
    if(!inside&&rec.tag==='span')inner.display='block';
    if(explicitHeight){inner.height='100%';inner.boxSizing='border-box';}
    const moved=/^(?:background(?:-(?:image|position(?:-x|-y)?|size|repeat|attachment|origin|clip|color))?|padding(?:-top|-left|-right|-bottom)?)$/;
    for(const prop of st){
      const value=st.getPropertyValue(prop),priority=st.getPropertyPriority(prop);
      if(/^border-.+-radius$/.test(prop))inner.setProperty(prop,value,priority);
      if(!moved.test(prop))continue;
      if(prop==='background-image'){
        outer.setProperty(prop,'url("'+current+'")',priority);
        inner.setProperty(prop,cover.gradient,priority);
      }else if(prop==='background-color')outer.setProperty(prop,value,priority);
      else if(prop.startsWith('padding-')){
        // Keep an explicit zero on the outer box. It must not reset the reused child's ratio padding.
        (inside?outer:inner).setProperty(prop,value,priority);
      }else{
        const parts=layers(value);
        if(parts.length>2||parts.some(v=>/^(?:inherit|unset|revert|initial)$/.test(v)))return {reason};
        outer.setProperty(prop,parts[1]||parts[0],priority);
        inner.setProperty(prop,parts[0],priority);
      }
    }
    if(!inner.backgroundImage||!outer.backgroundImage)return {reason};
    const keep=mapDeclarations(raw,(name,part)=>moved.test(name)?'':part);
    const join=(original,css)=>original.trim().replace(/;?$/,original.trim()?';':'')+css;
    const photo=join(keep,outer.cssText);
    const paint=join(inside?.el.getAttribute('style')||'',inner.cssText);
    return {updated,photo,paint,inside:inside?.id};
  }
  function splitCover(model,issue){
    const rec=model.byId.get(issue.id),plan=issue.cover;
    if(!rec||!plan)return null;
    const open=openingWith(rec,{style:plan.photo});
    const inner=plan.inside&&model.byId.get(plan.inside);
    const body=inner?
      model.source.slice(rec.openEnd,inner.start)+openingWith(inner,{style:plan.paint})+model.source.slice(inner.openEnd,rec.closeStart):
      '<'+rec.tag+' style="'+escape(plan.paint)+'">'+model.source.slice(rec.openEnd,rec.closeStart)+'</'+rec.tag+'>';
    return patch(model.source,rec.start,rec.closeStart,open+body);
  }
  function backgroundPhoto(el){
    if(!['div','span','summary'].includes(el.localName))return '';
    // The only two-layer exception is the CSS18-D1 door on a details title.
    // Match CSSOM's full, normalized layer list, including both opaque stops.
    const image=el.style.backgroundImage;
    const match=/^url\((["'])([^"']+)\1\)$/i.exec(image);
    if(match)return arcaPhoto(match[2]);
    if(!el.matches('details > summary:first-of-type'))return '';
    const door=/^url\((["'])([^"']+)\1\),\s*linear-gradient\((rgb\(\d{1,3},\s*\d{1,3},\s*\d{1,3}\)),\s*\3\)$/i.exec(image);
    return door?arcaPhoto(door[2]):'';
  }
  // CSS21 E2/E3. Check inline longhands. An explicit initial outset also means zero.
  function borderPhoto(el){
    const s=el.style;
    if(el.localName!=='div'||s.boxSizing!=='border-box'||s.width!=='100%'||
       s.borderStyle!=='solid'||s.borderWidth!=='30px 26px'||
       !['transparent','rgba(0, 0, 0, 0)'].includes(s.borderColor)||
       s.borderImageSlice!=='60 52 fill'||s.borderImageWidth!=='30px 26px'||
       s.borderImageRepeat!=='stretch'||!['','0','0px','initial'].includes(s.borderImageOutset)||
       /(?:url|image-set)\s*\(/i.test(s.backgroundImage))return '';
    const match=/^url\((["'])([^"']+)\1\)$/i.exec(s.borderImageSource);
    return match?arcaPhoto(match[2]):'';
  }
  function tableLayout(el){
    for(let p=el;p;p=p.parentElement)if(/^(inline-)?table$/.test(p.style.display))return true;
    return false;
  }
  function imageLimit(image){
    const parent=image.parentElement;
    if(!parent||parent.localName!=='span'||parent.style.display!=='inline-block'||parent.style.maxWidth!=='100%'||
       !/^\d+(?:\.\d+)?px$/.test(parent.style.width)||image.style.maxWidth!=='100%'||
       image.closest('td,th')||tableLayout(parent))return 860;
    return Math.max(860,2*parseFloat(parent.style.width));
  }
  function checkPhotoLayout(el,rec,add,shared){
    if(shared&&(el.closest('table')||tableLayout(el)))add(rec,'warn','표나 display:table 안의 배경 사진은 모바일에서 잘릴 수 있어요. 표 밖에서 배치하고 폭을 확인하세요.');
    // CSS16 uses inline icons, ratio boxes and a separate title strip, not a cover overlay.
    if(el.localName==='span'){
      if(!['block','inline-block'].includes(el.style.display))
        add(rec,'warn','배경 아이콘은 span을 inline-block이나 block으로 두고 너비와 높이 또는 비율 여백을 확인하세요.');
      return;
    }
    if(el.localName==='summary'){
      if(el.parentElement?.localName!=='details'||!el.textContent.trim())
        add(rec,'warn','배경 그림이 없어도 여닫을 수 있게 details 안의 summary에 제목 글자를 남기세요.');
      return;
    }
    const layers=[...el.children].filter(child=>/^(?:linear|radial)-gradient\(/.test(child.style.backgroundImage));
    if([...el.childNodes].some(node=>node.textContent.trim()&&!layers.includes(node)))
      add(rec,'warn','사진 위 글자는 안쪽에 그라데이션을 넣고 그 안에 배치하세요.');
    const outer=el.parentElement;
    const corners=node=>['TopLeft','TopRight','BottomLeft','BottomRight'].map(k=>node.style['border'+k+'Radius']||'0px').join('|');
    const outerPaint=outer&&(outer.style.backgroundColor||outer.style.backgroundImage);
    const zeroOrUnset=value=>!value||value==='0px';
    const insetRing=outerPaint&&outer.localName==='div'&&corners(outer)==='26px|26px|26px|26px'&&
      corners(el)==='24px|24px|24px|24px'&&['Top','Right','Bottom','Left'].every(side=>
        outer.style['padding'+side]==='2px'&&zeroOrUnset(el.style['margin'+side])&&
        (outer.style['border'+side+'Style']==='none'||zeroOrUnset(outer.style['border'+side+'Width'])));
    if(layers.some(layer=>corners(layer)!==corners(el))||
       (outerPaint&&outer.children.length===1&&!insetRing&&corners(outer)!==corners(el)))
      add(rec,'warn','사진과 안쪽 그라데이션, 바깥 배경의 둥근 모서리 값을 맞춰 주세요.');
  }
  function isFloatLayer(el){
    const st=el?.style;
    return st?.cssFloat==='left'&&st.width==='100%'&&st.marginRight==='-100%';
  }
  function checkFloat(el,rec,add,shared){
    if(el.style.cssFloat==='none'||el.closest('summary'))return;
    const nextFold=el.nextElementSibling;
    if(nextFold?.matches('details')&&parseFloat(nextFold.querySelector(':scope > summary + *')?.style.marginBottom)<0){
      add(rec,'warn','역방향 접기 앞에 float가 있어요. 본문이 숨지 않을 수 있으니 앞 요소를 일반 블록으로 바꿔 보세요.','compat');
      return;
    }
    if(isFloatLayer(el)){
      // Report a two-state pair once, on its first layer.
      const next=el.nextElementSibling,prev=el.previousElementSibling;
      if(next?.localName==='details'&&isFloatLayer(next.querySelector(':scope > summary + *'))){
        add(rec,'warn','float로 두 화면을 겹칠 때는 글자 크기를 키운 뒤에도 제목을 눌러 두 상태를 오갈 수 있는지 확인하세요.');
        return;
      }
      if(prev?.localName==='summary'&&el.parentElement.localName==='details'&&isFloatLayer(el.parentElement.previousElementSibling))return;
      const fold=prev?.previousElementSibling;
      if(fold?.localName==='details'&&parseFloat(fold.querySelector(':scope > summary + *')?.style.marginBottom)<0){
        add(rec,'warn','큰 음수 여백과 float로 숨긴 장식은 요소 순서나 글 길이에 따라 위치가 달라질 수 있어요. 펼친 뒤와 닫은 뒤를 확인하세요.');
        return;
      }
    }
    if(shared)add(rec,'warn','접기 제목 밖의 float 배치는 모바일에서 줄바꿈과 겹침을 확인하세요.');
  }
  function checkSummaryOverlap(el,rec,add){
    if(el.parentElement?.localName!=='details'||el.previousElementSibling?.localName!=='summary')return;
    // Compare explicit lengths only. Percentage margins and heights have different bases.
    const height=el.previousElementSibling.style.height,margin=el.style.marginTop;
    const size=/^([\d.]+)([a-z]+)$/i.exec(height),overlap=/^-([\d.]+)([a-z]+)$/i.exec(margin);
    if(size&&overlap&&size[2]===overlap[2]&&Number(size[1])>0&&Number(overlap[1])>=Number(size[1]))
      add(rec,'warn','겹친 표시가 접기 제목의 터치를 가릴 수 있어요. 닫기 글자를 겹치지 않는 곳에 두고 표시와 제목을 각각 눌러 보세요.','compat');
  }
  function expiryInfo(value,now=Date.now()){
    try{const raw=new URL(normalizeUrl(value)).searchParams.get('expires');if(!raw||!/^\d+$/.test(raw))return null;const at=Number(raw)*1000;if(!Number.isFinite(at)||at>8640000000000000)return null;return {at,expired:at<=now};}catch(_){return null;}
  }
  function extractImages(input){
    const notices=[];
    let text=String(input).trim();
    const unescaped=text.replace(/\\([<>/_])/g,'$1');
    if(unescaped!==text){notices.push('복사 과정의 \\<, \\/, \\_ 이스케이프를 정리했어요.');text=unescaped;}
    if(!/<img\b/i.test(text)&&/&lt;\s*img\b/i.test(text)){const decoder=document.createElement('textarea');decoder.innerHTML=text;text=decoder.value;notices.push('텍스트로 표시된 HTML을 읽었어요.');}
    const items=[];
    if(/^(?:class|alt|data-originalurl|style|width|height)\s*=/i.test(text)&&/^[^<>]*\ssrc\s*=[^<>]*>/i.test(text)){
      text='<img '+text;notices.push('첫 img 태그의 잘린 시작 부분을 복구했어요.');
    }
    const leading=/^src\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(text);
    // Only decode complete entity references in plain URLs. For instance,
    // &copy= or &not= can be literal keys in an uploaded file's query.
    const rawUrl=value=>value.replace(/&(?:amp|#38|#x26);/gi,'&');
    if(leading){
      if(text.includes('>'))text='<img '+text;
      else items.push({raw:rawUrl(leading[1]??leading[2]??leading[3]),alt:''});
      notices.push('첫 부분의 <img가 잘려 있어 첫 src 주소도 함께 복구했어요.');
    }
    if(/<img\b/i.test(text)){
      const doc=new DOMParser().parseFromString(text,'text/html');
      for(const img of doc.querySelectorAll('img'))items.push({raw:img.getAttribute('src')||'',alt:img.getAttribute('alt')||'',className:mediaClasses(img),originalUrl:img.getAttribute('data-originalurl')||''});
    }else if(!leading){for(const line of text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)){items.push({raw:rawUrl(line),alt:''});}}
    const images=items.map((item,i)=>{const url=item.raw.trim();return {url,className:item.className||'',originalUrl:item.originalUrl||'',alt:item.alt||'이미지 '+(i+1),valid:!!url&&safeUrl(url,'media'),expiry:expiryInfo(url)};});
    const relative=items.filter(x=>x.raw.trim().startsWith('//')).length;
    if(relative)notices.push(`//로 시작한 주소 ${relative}개는 원래 표기와 key·expires 값을 유지해요.`);
    return {images,notices};
  }
  function safeUrl(value, kind='link') {
    const v = normalizeUrl(value).replace(/[\u0000-\u0020\u007f]+/g,'');
    if (!v) return true;
    if (/^(https?:\/\/)/i.test(v)) {try{const parsed=new URL(v);return !!parsed.hostname&&!parsed.username&&!parsed.password&&!v.includes('\\');}catch(_){return false;}}
    if (kind === 'link' && /^(#|mailto:|tel:)/i.test(v)) return true;
    return false;
  }
  function blockedVideo(raw){
    try{return /(?:^|\/)blocked\.mp4$/i.test(new URL(String(raw),'https://arca.live/').pathname);}catch(_){return false;}
  }
  function mediaUrl(raw){
    const value=normalizeUrl(raw);
    if(!/^https:\/\//i.test(value)||/[\s<>"\\\x00-\x1f\x7f]/.test(value)||!safeUrl(value,'media'))return '';
    return blockedVideo(value)?'':value;
  }
  // Keep direct HTML-mode photo decoration separate from spacing on its frame.
  function publishPhoto(image){
    if(isStoredPhoto(image))return;
    const style=image.style,mode=image.getAttribute('data-arca-image-frame');
    const crop=style.borderRadius==='50%'&&style.objectFit==='cover';
    if(mode==='paste'||image.hasAttribute('data-arca-item')||(mode==='true'&&crop)){
      publishImageFrame(image);return;
    }
    image.removeAttribute('data-arca-image-frame');
    for(const prop of ['object-fit','object-position','aspect-ratio'])style.removeProperty(prop);
    if(!style.maxWidth)style.maxWidth='100%';
    if(!['Top','Right','Bottom','Left'].some(k=>style['border'+k+'Width']||style['border'+k+'Style']))style.border='0';
    if(!style.height&&!image.hasAttribute('height'))style.height='auto';
    if(![...style].some(p=>/^(padding|margin)(-|$)/.test(p))&&style.display!=='block')return;
    const doc=image.ownerDocument;
    const box=doc.createElement(image.parentElement.matches('div,body,figure,details,li,td,th,blockquote')?'div':'span');
    box.style.cssText='display:block;box-sizing:border-box;max-width:100%;';
    const left=style.marginLeft==='auto',right=style.marginRight==='auto';
    if(left||right)box.style.textAlign=left?(right?'center':'right'):'left';
    for(const key of [...style]){
      if(!/^(margin|padding)(-|$)/.test(key))continue;
      if(style.getPropertyValue(key)!=='auto')box.style.setProperty(key,style.getPropertyValue(key),style.getPropertyPriority(key));
      style.removeProperty(key);
    }
    if(style.display==='block')style.removeProperty('display');
    image.before(box);box.append(image);
  }
  function publishImageFrame(image){
    const doc=image.ownerDocument, style=image.style;
    const inFlow=image.parentElement.matches('body,div,td,th,li,section,article,main,figure,blockquote,details');
    const tag=inFlow?'div':'span';
    const fixed=/^\d+(?:\.\d+)?px$/.test(style.width)&&(!style.maxWidth||style.maxWidth==='100%');
    const frame=doc.createElement(fixed?'span':tag);
    frame.style.cssText=style.cssText;
    for(const prop of ['object-fit','object-position','aspect-ratio'])frame.style.removeProperty(prop);
    for(const prop of ['width','height']){
      const dimension=image.getAttribute(prop);
      if(dimension&&/^\d+$/.test(dimension)&&!frame.style[prop])frame.style[prop]=dimension+'px';
      image.removeAttribute(prop);
    }
    frame.style.maxWidth=frame.style.maxWidth||'100%';
    frame.style.boxSizing='border-box';
    frame.style.display=frame.style.display||'inline-block';
    const align=style.display==='block'&&(style.marginLeft==='auto'||style.marginRight==='auto');
    image.before(frame);
    if(align){
      const row=doc.createElement(tag);
      row.style.display='block';
      row.style.textAlign=style.marginLeft==='auto'?(style.marginRight==='auto'?'center':'right'):'left';
      frame.before(row);row.append(frame);
      frame.style.display='inline-block';
      frame.style.removeProperty('margin-left');frame.style.removeProperty('margin-right');
    }
    frame.append(image);
    image.removeAttribute('data-arca-image-frame');
    image.setAttribute('style',imageStyle);
  }
  // Inspect declarations before CSSOM expands grid/flow shorthands and aliases.
  // Only split at the top level. A string, URL or comment may contain delimiters.
  function mapDeclarations(css,visit,delimiter=';'){
    let from=0,depth=0,quote='',result='';
    for(let i=0;i<=css.length;i++){
      const c=css[i];
      if(i===css.length||(!quote&&!depth&&c===delimiter)){
        const part=css.slice(from,i);
        const plain=part.replace(/\/\*[\s\S]*?\*\//g,'');
        const name=plain.slice(0,Math.max(0,plain.indexOf(':'))).trim().toLowerCase();
        const mapped=visit(name,part);
        if(mapped)result+=mapped+(c===delimiter?delimiter:'');
        from=i+1;
      }else if(c==='\\')i++;
      else if(quote){if(c===quote)quote='';}
      else if(c==='"'||c==="'")quote=c;
      else if(c==='/'&&css[i+1]==='*'){
        const end=css.indexOf('*/',i+2);
        if(end<0)return result+css.slice(from);
        i=end+1;
      }else if(c==='('||c==='['||c==='{')depth++;
      else if(c===')'||c===']'||c==='}')depth=Math.max(0,depth-1);
    }
    return result;
  }
  function prepareLayout(el,rec,add){
    const css=el.getAttribute('style')||'';
    if(!/(?:grid|flex-flow|word-wrap|overflow-wrap)/i.test(css))return false;
    let wordWrap=false;
    const kept=mapDeclarations(css,(name,part)=>{
      if(/^(?:grid|grid-template|grid-(?:row-|column-)?gap|flex-flow)$/.test(name)){
        add(rec,'error',name+' 단축 표기나 별칭은 게시용 출력에서 제외해요. 행·열, 간격, 방향과 줄바꿈을 각각 지정하세요.');
        return '';
      }
      if(name==='overflow-wrap'){
        add(rec,'error','overflow-wrap은 게시용 출력에서 제외해요. 긴 단어는 word-wrap:break-word를 사용하세요.');
        return '';
      }
      if(name==='word-wrap')wordWrap=true;
      return part;
    });
    if(kept!==css)el.setAttribute('style',kept);
    return wordWrap;
  }
  // CSSOM keeps just one value for the two aliases. Keep the authored cascade
  // in the editor when an unrelated edit leaves the effective wrap unchanged.
  function restoreWrapFallback(original,edited){
    const css=original.getAttribute('style')||'';
    if(!/word-wrap/i.test(css)||!/overflow-wrap/i.test(css))return false;
    const prop='overflow-wrap';
    if(!original.style.getPropertyValue(prop)||
       original.style.getPropertyValue(prop)!==edited.style.getPropertyValue(prop)||
       original.style.getPropertyPriority(prop)!==edited.style.getPropertyPriority(prop))return false;
    const aliases=new Set(['word-wrap',prop]),parts=[],names=new Set();
    mapDeclarations(css,(name,part)=>{
      if(aliases.has(name)){parts.push(part);names.add(name);}
    });
    if(names.size!==2)return false;
    let restored=false;
    const next=mapDeclarations(edited.getAttribute('style')||'',(name,part)=>{
      if(!aliases.has(name))return part;
      if(restored)return '';
      restored=true;
      return parts.join(';');
    });
    if(restored)edited.setAttribute('style',next);
    return restored;
  }
  // CSSOM also folds pairs of longhands into shorthands stripped by the site.
  function restoreLayoutSpelling(el,wrap=true,flow=true){
    const css=el.getAttribute('style')||'';
    if(!/(?:overflow-wrap|flex-flow|place-content)\s*:/i.test(css))return;
    const next=mapDeclarations(css,(name,part)=>{
      if(wrap&&name==='overflow-wrap')return part.replace(/overflow-wrap/i,'word-wrap');
      if((flow&&name==='flex-flow')||name==='place-content'){
        const props=name==='place-content'?['align-content','justify-content']:['flex-direction','flex-wrap'];
        if(props.every(p=>el.style.getPropertyValue(p)))
          return props.map(p=>p+':'+el.style.getPropertyValue(p)+(el.style.getPropertyPriority(p)?' !important':'')).join(';');
      }
      return part;
    });
    if(next!==css)el.setAttribute('style',next);
  }
  function layoutRule(el,prop){
    const parent=el.parentElement;
    const flex=node=>node&&(node.style.display==='inline-flex'||(node.matches('div,span')&&node.style.display==='flex')||node.matches('span.d-flex'));
    const grid=node=>node&&node.matches('div,span')&&(node.style.display==='grid'||node.matches('span.d-grid'));
    if(prop==='display')return el.matches('div,span')&&/^(?:grid|flex)$/.test(el.style.display);
    if(prop==='justify-content'&&el.matches('span.icon-link')&&el.querySelector(':scope > span.bi'))return true;
    if(/^(?:gap|row-gap|column-gap|justify-content|align-content|align-items)$/.test(prop))return flex(el)||grid(el);
    if(/^grid-template-(?:columns|rows)$/.test(prop))return grid(el);
    if(/^(?:flex-direction|flex-wrap)$/.test(prop))return flex(el);
    if(/^(?:flex|flex-grow|flex-shrink|flex-basis)$/.test(prop))return flex(parent);
    return false;
  }
  function checkPersistence(el,tag,rec,add){
    const warn=message=>add(rec,'warn',message);
    if(el.hasAttribute('hidden'))warn('hidden 속성이 사라져 숨긴 내용이 게시될 수 있어요. 공개하지 않을 내용은 원본에서 빼세요.');
    if(el.hasAttribute('contenteditable'))warn('contenteditable은 재편집 시 사라질 수 있어요. 복사할 본문은 별도 문단에 넣으세요.');
    if(tag==='details'&&(el.hasAttribute('open')||el.hasAttribute('name')))warn('접기의 open·name이 사라지면 처음에 닫히거나 여러 개가 함께 열릴 수 있어요.');
    if((tag==='ol'&&el.matches('[start],[reversed],[type]'))||(tag==='li'&&el.hasAttribute('value'))||
        (['ol','li'].includes(tag)&&el.style.listStyleType))warn('목록 번호나 기호가 바뀔 수 있어요. 꼭 필요한 번호는 본문에 적으세요.');
    if(tag==='th'&&el.hasAttribute('scope'))warn('표 머리글의 scope는 재편집 시 사라질 수 있어요.');
    const st=el.style;
    if([...st].some(prop=>prop.startsWith('--')))warn('CSS 변수 선언이 사라질 수 있어요. 중요한 크기와 색은 직접 지정하세요.');
    if(['pre-wrap','pre-line'].includes(st.whiteSpace))warn(tag==='pre'?'pre 내용은 남아도 white-space가 사라져 긴 줄이 넘칠 수 있어요.':'white-space가 사라질 수 있어요. 줄바꿈은 <br>, 들여쓰기는 <pre>를 쓰세요.');
    if(st.containerType||st.containerName)warn('크기 기준인 container-type·container-name이 사라질 수 있어요. 카드 폭을 다시 확인하세요.');
    if(st.columnCount||st.columnWidth)warn('다단 설정이 사라져 한 단으로 보일 수 있어요. 반응형 카드를 사용해 보세요.');
    if(st.backgroundBlendMode)warn('background-blend-mode가 사라질 수 있어요. 혼합할 색을 직접 지정하세요.');
    if(st.getPropertyValue('padding-inline-start')||st.getPropertyValue('padding-inline-end')||st.getPropertyValue('border-inline-start-width')||st.getPropertyValue('margin-inline-start')||st.getPropertyValue('margin-inline-end'))warn('가로 여백이나 테두리가 사라질 수 있어요. 좌우 방향을 직접 지정하세요.');
    if(tag==='table'&&st.tableLayout==='fixed')warn('table-layout:fixed가 사라지면 칸 너비가 달라질 수 있어요.');
  }
  // CSS16 A2 and CSS17-I4 move the check, handle and rail by the same distance.
  // A displaced ordinary text shadow must still reach the contrast checker.
  function switchMark(el){
    if(!el?.matches('span')||el.children.length||el.textContent.trim()!=='✓'||el.style.height!=='24px')return null;
    const rail=el.parentElement, layer=rail?.parentElement, title=layer?.previousElementSibling;
    if(!title?.matches('details > summary')||layer.style.height!=='0px'||rail.style.height!=='30px')return null;
    const pad=title.style.paddingBottom;
    if(pad!=='10px'&&pad!=='12px')return null;
    const offset='-'+(30+parseInt(pad,10))+'px';
    const moves=shadow=>{
      // CSSOM normalizes a single shadow to a color and 2–4 lengths.
      // Allow an explicit named color, never an inherited or transparent one.
      const parts=shadow.match(/rgb\([^)]*\)|\S+/g)||[];
      const ink=parts[0]==='0px'?parts.pop():parts.shift();
      if(!ink||!/^(?:rgb\(\d{1,3},\s*\d{1,3},\s*\d{1,3}\)|[a-z]+)$/i.test(ink)||
         /^(?:currentcolor|inset|transparent|none|inherit|unset|revert|initial)$/i.test(ink))return false;
      return parts.length>=2&&parts.length<=4&&parts[0]==='0px'&&parts[1]===offset&&parts.slice(2).every(v=>v==='0px');
    };
    return moves(el.style.textShadow)&&moves(el.style.boxShadow)&&moves(rail.style.boxShadow)?title:null;
  }
  function checkInteraction(el,rec,compat,layeredSteps){
    if(el.localName==='span'&&el.style.textShadow){
      const title=switchMark(el);
      if(title)compat(rec,title.querySelector('br')?
        '두 줄 스위치에서 켜짐과 꺼짐 손잡이가 함께 보일 수 있어요. 제목을 한 줄로 줄이거나 일반 접기를 사용하세요.':
        '그림자 스위치는 제목이 두 줄로 바뀌면 손잡이가 겹칠 수 있어요. 한 줄 높이와 아래 여백을 확인하세요.');
    }
    if(el.localName!=='details')return;
    const outer=[];
    for(let p=el.parentElement?.closest('details');p&&outer.length<9;p=p.parentElement?.closest('details'))outer.push(p);
    // Document order lets the root index each layer once, even through layout wrappers.
    if(!outer.length&&el.querySelector('details')){
      let overlaps=false;
      for(const layer of el.querySelectorAll('[style]')){
        if(!isFloatLayer(layer))continue;
        const step=layer.closest('details,summary');
        if(step?.localName!=='details'||!step.querySelector('details'))continue;
        layeredSteps.add(step);
        overlaps=true;
      }
      if(overlaps)compat(rec,'겹친 단계에서 가려진 문구까지 복사될 수 있어요. 복사할 결과는 별도 문단에 두고 평문으로 확인하세요.');
    }
    if(outer.length===8&&outer.some(p=>layeredSteps.has(p)))
      compat(rec,'9겹 접기에서 단계를 겹쳐 배치하면 PC 다크에서 체크가 다른 칸을 가릴 수 있어요. 체크와 단계명을 다른 줄에 두세요.');
  }
  function checkPhotoEffects(el,rec,src,compat,shared){
    if(shared&&el.localName!=='img'&&el.style.backgroundAttachment.split(',').some(v=>v.trim()==='fixed'))
      compat(rec,'고정 배경은 PC 웹에서만 확인했어요. 공식 앱에서는 배경이 본문과 함께 이동할 수 있어요.');
    if(!src||!el.closest('details')||el.closest('summary'))return;
    try{
      if(!/\.webp$/i.test(new URL(src,'https://arca.live/').pathname))return;
    }catch(_){return;}
    // A visible image can be presented as a player. Only the background
    // samples tested the one-shot END frame and transparent cover.
    if(el.localName==='img'){
      compat(rec,'접기 안의 일반 WebP 이미지는 재생 버튼이나 정지 화면이 먼저 보일 수 있어요. 펼칠 때마다 자동으로 처음부터 재생된다고 안내하지 마세요.');
      return;
    }
    const layer=el.style.marginTop.startsWith('-')?el:el.parentElement;
    const height=layer?.style.height;
    if(height&&height!=='0px'&&layer.style.marginTop==='-'+height&&layer.previousElementSibling?.textContent.trim()){
      compat(rec,shared?
        'WebP 덮개보다 결과 문구가 먼저 보인 공식 앱 사례가 있어요. 정답이나 반전은 덮개 아래에 두지 마세요.':
        'WebP 덮개가 처음부터 결과를 완전히 가린다는 보장은 없어요. 먼저 보여도 되는 문구에만 사용하세요.');
    }
    compat(rec,'접기 안의 WebP가 1회형이면 중간에 닫고 다시 열 때 END가 보일 수 있어요. 일시 정지나 재시작을 보장하지 않아요.');
  }
  // CSS19 G1/G2 only. Normalize using this browser, not a broad function allowlist.
  const staticWheels=new Set([
    'conic-gradient(#00B7D3 0 16.66%,#F54480 16.66% 33.33%,#FFCF30 33.33% 50%,#17222B 50% 66.66%,#FFF9E9 66.66% 83.33%,#1E7185 83.33%)',
    'conic-gradient(transparent 0deg 230deg,rgba(0,183,211,0.2) 230deg,#00b7d3 360deg)'
  ].map(input=>{
    const probe=document.createElement('span').style;
    probe.backgroundImage=input;
    return probe.backgroundImage;
  }).filter(Boolean));
  function staticWheel(el,value){
    const s=el.style;
    return el.localName==='span'&&!el.classList.length&&!el.childElementCount&&el.textContent==='\u00a0'&&
      s.display==='inline-block'&&s.boxSizing==='border-box'&&s.width==='62px'&&s.height==='62px'&&
      s.borderRadius==='50%'&&staticWheels.has(value);
  }
  // CSS20/21 C1 and CSS23 K1 C4. Read the winning declarations in author order.
  function mixedFlex(el){
    const raw=el.getAttribute('style')||'';
    if(!/flex-basis/i.test(raw)||!/(?:max|calc|clamp|min)\s*\(/i.test(raw))return '';
    const probe=document.createElement('span').style;
    let previous='',order='',important=false;
    mapDeclarations(raw,(name,part)=>{
      if(name!=='flex'&&name!=='flex-basis')return;
      probe.cssText=part;
      const value=probe.flexBasis,priority=!!probe.getPropertyPriority('flex-basis');
      if(!value||important&&!priority)return;
      important=priority;
      const fixed=name==='flex'&&/^[\d.]+px$/i.test(value);
      const calculated=name==='flex-basis'&&/^(?:max|calc|clamp|min)\(/i.test(value);
      const current=fixed?'fixed':calculated?'calculated':'';
      if(!current||current!==previous)order=current&&previous?current:'';
      previous=current;
    });
    return order;
  }
  // CSS22 B1/B2 and CSS23 K4. A width-dependent card alone is not a text switch.
  function widthTextSide(el){
    if(!el?.style?.fontSize?.includes('vw')||el.style.display==='none'||!el.textContent.trim())return 0;
    function side(value){
      const zeroFloor=/(?:max|clamp)\(\s*0(?:px)?\s*,/.test(value)||
        (value.includes('max(')&&/,\s*0(?:px)?\s*\)/.test(value));
      if(!zeroFloor||!/\dvw\b/.test(value))return 0;
      // CSSOM can flatten (700px - 100vw) * 999. B2 subtracts the entire ramp.
      const falling=/-\s*[\d.]+vw\b/.test(value);
      const complement=/^calc\(\s*[\d.]+px\s*-\s*(?:max|min|clamp)\(/.test(value);
      return falling!==complement?-1:1;
    }
    const direction=side(el.style.fontSize);
    return direction&&side(el.style.height)===direction?direction:0;
  }
  function analyze(model,target='shared') {
    const shared=target!=='pc';
    const issues = [];
    let videoNotice=false;
    const warnedRows={fixed:new WeakSet(),calculated:new WeakSet()};
    const warnedFolds=new WeakSet(),pairedTexts=new WeakSet(),layeredSteps=new WeakSet();
    const photos=[],covers=[],hiddenPhotos=new Map(),photoIds=new Set(),imageLimits=new Map();
    const add = (r,level,message,kind) => issues.push({id:r?.id,offset:r?.start||0,level,message,line:model.lineAt(r?.start||0),...(kind?{kind}:{})});
    const compat=(r,message)=>add(r,'warn',message,'compat');
    for(const {rec,message} of model.diagnostics)add(rec,'warn',message);
    // Scan authored text so even entity spellings and text outside an element have exact locations.
    for(const match of model.source.matchAll(/\u200d|&zwj;|&#0*8205(?!\d);?|&#[xX]0*200[dD](?![\da-fA-F]);?/g)){
      const offset=match.index;
      issues.push({kind:'zwj',level:'warn',offset,end:offset+match[0].length,line:model.lineAt(offset),
        message:'조합형 이모지 연결 문자(ZWJ)가 있어 글 등록이 실패할 수 있어요. 해당 이모지를 단일 이모지나 글자로 바꿔주세요.'});
    }
    const clean = model.doc.cloneNode(true),layoutTargets=[];
    const comments = clean.createTreeWalker(clean,128), remove = []; while(comments.nextNode())remove.push(comments.currentNode);
    for(const comment of remove){add(null,'error','HTML 주석은 게시용 출력에서 제거돼요.');comment.remove();}
    const normalize = {b:'strong',i:'em',strike:'s',tfoot:'tbody'};
    for (let el of [...clean.querySelectorAll('*')]) {
      if (!el.isConnected) continue;
      const id = el.getAttribute(model.attr), rec = model.byId.get(id);
      let tag = el.localName;
      if (!rec) continue;
      if (['html','head'].includes(tag)) continue;
      if (tag==='body') tag='div';
      // `12-11 retained these specific structures. Do not unwrap their text
      // (in particular, ruby fallback parentheses) or claim general support.
      const observed=tag==='figure'||(tag==='figcaption'&&el.parentElement?.localName==='figure')||
        (tag==='rp'&&el.parentElement?.localName==='ruby');
      if(observed&&tag==='rp')add(rec,'warn',`<${tag}>는 재편집 사례에 남았어요. 게시 후 표시를 확인하세요.`);
      if (!ALLOWED.has(tag)&&!observed) {
        if (normalize[tag]) {
          add(rec,'warn',`<${tag}>를 <${normalize[tag]}>로 바꿔 출력해요.`);
          const next = clean.createElement(normalize[tag]); for(const a of [...el.attributes]) next.setAttribute(a.name,a.value);
          next.append(...el.childNodes); el.replaceWith(next); el=next;tag=next.localName;
        } else {
          add(rec,'error',`<${tag}>는 가이드의 허용 태그가 아니에요.${DROP.has(tag)?' 게시용 출력에서 제거돼요.':' 태그를 풀고 내용만 남겨요.'}`);
          if(DROP.has(tag)) el.remove(); else el.replaceWith(...el.childNodes);
          continue;
        }
      }
      if(tag==='img'&&el.getAttribute('src')?.startsWith('arca-local:')){
        const url=(el.getAttribute('data-arca-publish')||'').trim();
        if(url&&safeUrl(url,'media'))el.setAttribute('src',url);
        else {el.removeAttribute('src');add(rec,'warn','원본 이미지에 게시용 주소를 연결해 주세요.');}
      }
      el.removeAttribute('data-arca-publish');
      if(tag==='video'||tag==='iframe'){
        const src=mediaUrl(el.getAttribute('src'));
        if(tag==='video'){
          if(isStoredVideo(el)){
            if(el.hasAttribute('autoplay'))compat(rec,'0×0 보관용 영상에 자동 재생이 켜져 있어요. 숨긴 영상의 재생과 소리를 확인하세요.');
          }else{
            const fold=el.closest('details');
            if(fold&&!warnedFolds.has(fold)){
              warnedFolds.add(fold);
              compat(rec,'접기를 닫아도 영상이 계속 재생될 수 있어요. 닫기 전에 일시정지하도록 접기 밖에서 안내하세요.');
            }
            if(!el.hasAttribute('controls'))add(rec,'warn','영상에 controls가 없어요. 게시 후 수동으로 재생할 수 있도록 재생 조작부를 켜세요.');
            if(el.hasAttribute('autoplay'))add(rec,'warn','자동 재생은 보장되지 않아요. 재생 버튼으로 시작할 수 있게 안내하세요.');
            if(!el.hasAttribute('loop'))add(rec,'warn','저장 후 loop가 다시 붙어 반복 재생될 수 있어요.');
            if(!el.hasAttribute('muted'))add(rec,'warn','저장 후 muted가 다시 붙을 수 있어요. 소리가 필요하면 재생 후 음소거를 해제하도록 안내하세요.');
            if(el.hasAttribute('poster'))add(rec,'warn','지정한 포스터 대신 첫 프레임이 보일 수 있어요. 필수 대표 그림은 영상 밖에도 넣으세요.');
            if(shared&&!videoNotice){videoNotice=true;compat(rec,'앱에서는 전체 화면 버튼이 비활성화될 수 있어요. 본문 폭에서 자막을 확인하고 재생·음소거 해제 방법을 안내하세요.');}
          }
          if(src&&!/(^|\.)arca\.live$/i.test(new URL(src).hostname))add(rec,'warn','외부 MP4는 차단될 수 있어요. 같은 글에 영상을 올리고 전체 주소를 사용하세요.');
          const poster=el.getAttribute('poster');
          if(poster&&(!mediaUrl(poster)||expiryInfo(poster)?.expired))add(rec,'warn','대표 이미지 주소와 만료 시각을 확인하세요.');
        }
        if(blockedVideo(el.getAttribute('src'))){
          add(rec,'error','blocked.mp4로 교체된 주소예요. 같은 글에 올린 원본 영상 주소를 다시 연결하세요.');
          el.removeAttribute('src');
        }else if(!src){
          add(rec,'error','게시용 영상에는 신뢰하는 HTTPS 주소가 필요해요. 주소를 연결한 뒤 내보내세요.');
          el.removeAttribute('src');
        }else if(expiryInfo(src)?.expired)add(rec,'warn','영상 주소의 만료 시각이 지났어요. 게시용 주소를 확인하세요.');
      }
      el.removeAttribute('data-arca-local-video');
      el.removeAttribute('data-arca-clip');
      el.removeAttribute('data-arca-gallery-item');
      el.removeAttribute('data-arca-caption');
      el.removeAttribute('data-arca-photo-box');
      el.removeAttribute('data-arca-note');
      el.removeAttribute('data-arca-pair');
      const parent=el.parentElement;
      if(shared&&parent&&el.style.flexBasis&&layoutRule(el,'flex-basis')){
        const order=mixedFlex(rec.el);
        if(order&&!warnedRows[order].has(parent)){
          warnedRows[order].add(parent);
          compat(rec,order==='fixed'?
            '계산한 flex-basis 뒤에 flex로 크기를 다시 고정한 예제에서 폰에 따라 첫 줄의 카드 수가 달랐어요. 원하는 기준을 한 번만 지정하세요.':
            '고정 flex 뒤에 계산한 flex-basis를 쓰면 앱에서 열 수가 달라진 사례가 있어요. 계산식을 flex 한 줄에 넣거나 세 속성을 각각 지정하세요.');
        }
      }
      const side=pairedTexts.has(el)?0:widthTextSide(el);
      if(side){
        let next=el.nextSibling;
        while(next?.nodeType===3&&!next.textContent.trim())next=next.nextSibling;
        if(widthTextSide(next)===-side){
          pairedTexts.add(next);
          compat(rec,'창 너비에 따라 한쪽 문구를 숨겨도 두 문구가 함께 복사될 수 있어요. 복사할 글은 한 번만 넣고 평문으로 붙여넣어 확인하세요.');
        }
      }
      const authoredWrap=prepareLayout(el,rec,add);
      if(authoredWrap||(el.style.flexDirection&&el.style.flexWrap)||(el.style.alignContent&&el.style.justifyContent))layoutTargets.push(el);
      checkPersistence(el,tag,rec,add);
      checkInteraction(el,rec,compat,layeredSteps);
      for(const a of [...el.attributes]) {
        const name=a.name.toLowerCase(),value=a.value;
        if(name===model.attr)continue;
        if(((tag==='a'&&name==='href')||(tag==='img'&&name==='src'))&&arcaPath(value))continue;
        if(name.startsWith('on') || ['srcdoc','formaction','action','srcset','ping','background'].includes(name)) {add(rec,'error',`${name} 속성을 게시용 출력에서 제거해요.`);el.removeAttribute(name);}
        if(['href','src','poster'].includes(name)&&!safeUrl(value,name==='href'?'link':'media')){add(rec,'error',`${name}: 공개 HTTP(S) 주소가 필요해요. 임시 파일·data 주소와 실행 주소는 내보내지 않아요.`);el.removeAttribute(name);}
        else if(name==='href'&&value.trim().startsWith('//'))el.setAttribute(name,normalizeUrl(value));
        else if(['src','href'].includes(name)&&/^http:/i.test(value))add(rec,'warn','외부 주소에는 HTTPS 사용을 권장해요.');
        if(name==='class')window.ArcaSite.filter(el,rec,add,target);
      }
      if(tag==='img') {
        if(el.closest('td,th'))add(rec,'warn','표 안의 이미지가 화면을 밀어낼 수 있어요. 표 밖에 배치하세요.');
        else if(shared&&tableLayout(el.parentElement))add(rec,'warn','display:table 안의 이미지가 모바일 화면 밖으로 나갈 수 있어요. 일반 div로 감싸세요.');
        const imageBox=el.style;
        const hiddenSrc=isStoredPhoto(el)&&arcaPhoto(el.getAttribute('src'));
        if(hiddenSrc)el.removeAttribute('data-arca-image-frame');
        if(hiddenSrc){
          if(!hiddenPhotos.has(hiddenSrc))hiddenPhotos.set(hiddenSrc,[]);
          hiddenPhotos.get(hiddenSrc).push(rec);
        }
        if(!hiddenSrc){
          if(imageBox.width!=='0px'&&imageBox.height!=='0px'&&el.getAttribute('width')!=='0'&&el.getAttribute('height')!=='0')
            checkPhotoEffects(el,rec,el.getAttribute('src'),compat,shared);
          const frame=el.getAttribute('data-arca-image-frame');
          for(const axis of ['width','height']){
            const raw=el.getAttribute(axis);
            if(!raw)continue;
            if(axis==='width'&&raw.includes('%'))add(rec,'warn','HTML width의 백분율은 사라질 수 있어요. CSS width에만 비율을 넣으세요.');
            if(imageBox[axis]&&imageBox[axis]!==raw+'px')add(rec,'warn',axis+' 속성과 CSS 크기가 충돌해요. 같은 방향의 크기는 한 곳에만 지정하세요.');
          }
          if(!frame&&!imageBox.maxWidth)add(rec,'warn','사진에 max-width:100%를 권장해요. 일반 모드 붙여넣기에서는 크기와 모양이 달라질 수 있어요.');
          if(shared&&imageBox.minWidth&&parseFloat(imageBox.minWidth)>0)add(rec,'warn','사진의 최소 너비가 모바일 안쪽 폭을 넘지 않는지 확인하세요.');
          if(imageBox.aspectRatio&&imageBox.aspectRatio!=='auto'||imageBox.objectFit&&imageBox.objectFit!=='fill'||(imageBox.height&&imageBox.height!=='auto')||el.hasAttribute('height'))
            add(rec,'warn','사진 비율과 고정 높이를 확인하세요. object-fit은 사라질 수 있어요. 정사각형은 바깥 액자에 적용하고 사진은 원본 비율로 두세요.');
          if(el.hasAttribute('usemap')||el.hasAttribute('loading'))add(rec,'warn','사진의 usemap·loading은 저장 후 유지되지 않을 수 있어요.');
          if(el.closest('summary'))add(rec,'warn','접기 제목의 사진을 누르면 확대될 수 있어요. 여닫는 방법을 글자로 남기세요.');
          if(!frame&&(imageBox.margin||imageBox.padding))add(rec,'warn','사진의 여백은 바깥 액자에서 조절하는 편이 안전해요.');
        }
        if(!el.getAttribute('src'))add(rec,'warn','이미지 주소가 비어 있어요.');
        if(!hiddenSrc&&!el.getAttribute('alt'))add(rec,'warn','이미지 대체 텍스트를 넣어주세요.');
        const expiry=expiryInfo(el.getAttribute('src')||'');
        if(expiry?.expired)add(rec,'warn','주소의 만료 시각이 지났어요. 원본 글에서 현재 이미지 주소를 다시 가져와 주세요. 실제 로딩 결과도 확인하세요.');
        else if(/[?&](expires|expire|token|signature)=/i.test(el.getAttribute('src')||''))add(rec,'warn','만료될 수 있는 이미지 주소예요. 게시 후 실제 주소를 확인하세요.');
      }
      if(tag==='iframe')add(rec,'warn','임베드는 미리보기에서 실행하지 않아요. 실제 게시 결과를 확인하세요.');
      // Check authored values before CSS parsing drops unresolved tokens.
      const token=/\{[A-Z][A-Z0-9_]*\}/;
      const attrs=[...rec.el.attributes].filter(a=>a.name!==model.attr);
      const ownText=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('');
      if(attrs.some(a=>token.test(a.value))||(!el.closest('pre,code')&&token.test(ownText)))add(rec,'warn','치환되지 않은 디자인 토큰이 있어요.');
      if(tag==='a'){
        const href=(el.getAttribute('href')||'').trim();
        if(/^#.+/.test(href))compat(rec,'같은 글의 이동 링크는 저장할 때 목적지 id가 사라질 수 있어요. 제목만으로도 내용을 찾을 수 있게 하세요.');
        if(!el.textContent.trim())add(rec,'warn','링크 안에 목적지를 알리는 글자를 넣으세요. 사진의 alt만으로는 저장 후 설명이 남지 않을 수 있어요.');
        if(el.querySelector('details,summary,a,video[controls]'))add(rec,'warn','카드 안의 다른 링크나 조작부를 링크 밖으로 옮기세요.');
        if(el.querySelector('img')&&el.parentElement?.style.padding&&!el.querySelector(':scope > div'))add(rec,'warn','카드 전체를 누르려면 안쪽 여백을 링크 안의 div에 주세요.');
        if(!href||href==='#'||/^https?:\/\/(?:www\.)?example\.(?:com|org|net)(?:[/?#]|$)/i.test(href))add(rec,'warn','링크 주소가 비어 있거나 예시 주소예요. 실제 주소로 바꿔주세요.');
      }
      if(tag==='table'){
        const rows=[...el.querySelectorAll('tr')].filter(row=>row.closest('table')===el);
        const crowded=rows.some(row=>{
          const cells=[...row.cells],columns=cells.reduce((sum,cell)=>sum+cell.colSpan,0);
          return columns>4||(columns>2&&cells.some(cell=>cell.textContent.trim().length>40));
        });
        if(shared&&crowded)add(rec,'warn','모바일에서 표가 좁을 수 있어요. 긴 본문은 1열, 텍스트 카드는 1~2열을 권장해요.');
        if(el.style.borderSpacing&&el.style.borderCollapse!=='separate')add(rec,'warn','칸 간격을 쓰는 표에는 border-collapse:separate를 지정하세요.');
      }
      if(tag==='a'&&el.target==='_blank')el.setAttribute('rel','noopener noreferrer');
      const style=el.style;
      for(const prop of [...style]) {
        const value=style.getPropertyValue(prop);
        if(prop==='background-image'&&/(?:url|image-set)\s*\(/i.test(value)){
          const src=backgroundPhoto(el);
          if(src)photos.push({el,rec,src});
          else{
            const cover=frontCover(value);
            if(cover){
              add(rec,'error','R-C 배경 사진을 제외했어요. 그라데이션이 앞에 있으면 PC 강력 새로고침(Shift+F5) 후 사진이 사라진 사례가 있어요. 사진은 바깥에, 색은 안쪽에 두세요.','cover');
              covers.push({rec,cover,issue:issues[issues.length-1]});
            }
            else if(layers(value).filter(layer=>/^url\(/i.test(layer)).length>1)
              add(rec,'error','여러 배경 사진을 제외했어요. 나중에 첫 배경 뒤의 사진이 사라진 사례가 있어요. 요소마다 사진을 한 장씩 두고 색은 안쪽에 넣으세요.');
            else
              add(rec,'error','배경 사진을 제외했어요. div, span, summary에 같은 글의 ac.arca.live 주소를 expires와 key까지 넣어주세요. 배경에는 url() 하나만 사용하세요. 세로 문은 첫 summary의 사진 뒤에만 동일한 불투명 RGB 두 색의 선형 그라데이션을 둘 수 있어요.');
            style.removeProperty(prop);
          }
          continue;
        }
        // Chromium exposes authored border-spacing as two internal WebKit longhands.
        // Inspect the authored declaration rather than flagging browser internals.
        if(/^(-webkit-border-horizontal-spacing|-webkit-border-vertical-spacing)$/.test(prop)&&!new RegExp('(?:^|;)\\s*'+prop+'\\s*:','i').test(rec.el.getAttribute('style')||''))continue;
        const layout=BLOCK_PROP.test(prop)||(prop==='display'&&/^(flex|grid|inline-grid)$/i.test(value.trim()));
        const conic=/(?:^|[^\w-])conic-gradient\s*\(/i.test(value);
        if(prop==='background-image'&&conic&&staticWheel(el,value)){
          compat(rec,'19차에서 확인한 정지 무늬예요. 원형 무늬와 회전은 별개이므로 의미를 글자로도 표시하세요.');
          continue;
        }
        if(prop==='border-image-source'&&/(?:url|image-set)\s*\(/i.test(value)){
          const src=borderPhoto(el);
          if(src)photos.push({el,rec,src,border:true});
          else{
            add(rec,'error','그림 테두리를 제외했어요. 가이드 C-8의 E2·E3 div 형식과 같은 글의 첨부 주소를 사용하세요. 사진 배경은 다른 요소에 두세요.');
            style.removeProperty(prop);
          }
          continue;
        }
        const keepWrap=prop==='overflow-wrap'&&authoredWrap&&/^(?:normal|break-word)$/i.test(value.trim());
        if((layout&&!keepWrap&&!layoutRule(el,prop))||/url\s*\(/i.test(value)||conic){
          add(rec,'error',`${prop}: ${value} — 게시용 출력에서 제외돼요.`);style.removeProperty(prop);continue;
        }
        if(/(?:^|[^\w-])repeating-conic-gradient\s*\(/i.test(value))add(rec,'warn','반복 원뿔 그라데이션은 시계 눈금 예제에서 확인했어요. 다른 모양은 게시 후 확인하세요.');
        if(prop==='display'&&value==='grid'&&(!style.gridTemplateColumns||el.localName==='span'))add(rec,'warn',shared?'격자 열 너비와 간격을 지정하고 모바일에서 가로 넘침을 확인하세요.':'격자 열 너비와 간격, 가로 넘침을 확인하세요.');
        if(tag==='a'&&!/^text-decoration(?:-(?:line|style|color|thickness))?$/.test(prop)){add(rec,'warn',`링크의 ${prop} 스타일을 제외해요. 모양은 링크 안쪽 span에 넣으세요.`);style.removeProperty(prop);continue;}
        if(/var\s*\(/i.test(value))add(rec,'warn',`${prop}의 var()는 변수 선언이 사라지면 대체값을 쓰거나 무효가 돼요.`);
        else if(/calc\s*\(|clamp\s*\(/i.test(value))add(rec,'warn',`${prop}의 함수 값은 실제 게시 환경에서 확인이 필요해요.`);
        if(prop==='float')checkFloat(el,rec,add,shared);
        if(prop==='margin-top'&&value.startsWith('-'))checkSummaryOverlap(el,rec,add);
        if(tag==='td'&&prop==='min-height')add(rec,'warn','빈 이미지 셀은 min-height보다 height를 사용하세요.');
      }
      if(tag==='blockquote'&&el.hasAttribute('style')){add(rec,'warn','blockquote 스타일은 안쪽 div로 옮겨주세요. 게시용 출력에서 제외해요.');el.removeAttribute('style');}
      if(style.borderImageSource&&!/^(none|initial|inherit|unset)$/i.test(style.borderImageSource)&&style.borderRadius)add(rec,'warn','border-image와 border-radius의 조합을 확인하세요.');
      if(['table','tr','td','th'].includes(tag)&&!style.border)add(rec,'warn','표·셀의 기본 테두리가 나타날 수 있어요. border를 직접 지정하세요.');
      if(['span','div'].includes(tag)&&!el.children.length&&el.textContent==='')add(rec,'warn',el.closest('span.user-select-all')?'복사 영역의 빈 장식은 배경으로 넣어주세요. 장식 공백도 복사될 수 있어요.':'빈 장식 요소는 지워질 수 있어요. 공백(&nbsp;)을 넣어주세요.');
      if(shared&&el.style.display==='inline-block'&&el.style.width.endsWith('%')){
        const prev=el.previousElementSibling;
        if(prev?.style.display==='inline-block'&&prev.style.width.endsWith('%')&&parseFloat(prev.style.width)+parseFloat(el.style.width)>=99&&el.parentElement.style.fontSize!=='0px')
          add(rec,'warn','두 칸 사이의 공백으로 앱에서 줄이 바뀔 수 있어요. inline-flex와 자식 min-width:0을 권장해요.');
      }
      if(tag==='img'&&el.hasAttribute('data-arca-image-frame'))publishPhoto(el);
      if(tag==='img')imageLimits.set(id,imageLimit(el));
      if(!el.getAttribute('style'))el.removeAttribute('style');
    }
    // Match after cleanup: a removed subtree or an unpublished local asset cannot supply the image.
    for(const {rec,cover,issue} of covers){
      const plan=planCoverSplit(model,rec,cover,hiddenPhotos);
      if(plan.reason)issue.message+=' '+plan.reason;
      else{
        issue.cover=plan;
        if(plan.updated)issue.message+=' 분리할 때 같은 파일의 0×0 보관용 src로 주소도 맞춰요.';
      }
    }
    for(const {el,rec,src,border} of photos){
      const matches=hiddenPhotos.get(src);
      if(!matches){
        if(border){
          el.style.removeProperty('border-image-source');
          add(rec,'error','그림 테두리를 제외했어요. 같은 글의 0×0 보관용 img를 남기고 src 전체를 테두리 주소와 일치시키세요.');
          continue;
        }
        el.style.removeProperty('background-image');
        add(rec,'error','배경 사진을 제외했어요. 같은 글에서 복사한 img의 src 전체를 배경 주소와 일치시키고 img에 width:0px;height:0px를 남겨주세요.');
        continue;
      }
      for(const match of matches)photoIds.add(match.id);
      if(border){
        compat(rec,'21차 E2·E3 조건에 맞는 그림 테두리예요. 같은 글의 원본인지 확인하고 게시 후 네 모서리와 중앙 글자를 따로 확인하세요.');
        continue;
      }
      checkPhotoLayout(el,rec,add,shared);
      checkPhotoEffects(el,rec,src,compat,shared);
    }
    for(const records of hiddenPhotos.values())for(const rec of records){
      if(!photoIds.has(rec.id))add(rec,'warn','배경이나 그림 테두리에 연결되지 않은 숨김 이미지예요. 주소와 크기를 확인하세요.');
    }
    for(const el of layoutTargets)restoreLayoutSpelling(el);
    const body=clean.body;
    let output=body.innerHTML;
    if(body.hasAttribute('style')){const wrapper=clean.createElement('div');wrapper.setAttribute('style',body.getAttribute('style'));wrapper.innerHTML=output;output=wrapper.outerHTML;}
    return {issues,clean,photoIds,imageLimits,html:stripMarks(output,model.attr),errors:issues.filter(x=>x.level==='error').length,warnings:issues.filter(x=>x.level==='warn').length};
  }
  function stripMarks(html,attr){return html.replace(new RegExp(' '+attr+'="[^"]*"','g'),'');}
  function captureDetails(model,doc){
    return model.records.filter(r=>r.tag==='details'&&r.el).map(r=>({start:r.start,title:r.el.querySelector(':scope > summary')?.textContent.trim()||'',authorId:r.el.getAttribute('id')||'',sourceOpen:r.el.hasAttribute('open'),open:doc.querySelector(`[${model.attr}="${r.id}"]`)?.open??r.el.hasAttribute('open')}));
  }
  function restoreDetails(previous,next,states){
    if(!previous||!states?.length)return [];
    let prefix=0;const before=previous.source,after=next.source;while(prefix<before.length&&prefix<after.length&&before[prefix]===after[prefix])prefix++;
    let oldEnd=before.length,newEnd=after.length;while(oldEnd>prefix&&newEnd>prefix&&before[oldEnd-1]===after[newEnd-1]){oldEnd--;newEnd--;}
    const shift=after.length-before.length,details=next.records.filter(r=>r.tag==='details'&&r.el),used=new Set(),restored=[];
    for(let i=0;i<details.length;i++){
      const r=details[i],title=r.el.querySelector(':scope > summary')?.textContent.trim()||'',authorId=r.el.getAttribute('id')||'';
      const available=states.filter(s=>!used.has(s));let match;
      if(authorId){const candidates=available.filter(s=>s.authorId===authorId);if(candidates.length===1)match=candidates[0];}
      if(!match&&title){const candidates=available.filter(s=>s.title===title);if(candidates.length===1&&details.filter(x=>x.el.querySelector(':scope > summary')?.textContent.trim()===title).length===1)match=candidates[0];}
      if(!match)match=available.find(s=>s.start<=prefix?s.start===r.start:s.start>=oldEnd?s.start+shift===r.start:false);
      if(!match&&states.length===details.length&&!used.has(states[i]))match=states[i];
      if(match){used.add(match);restored.push({id:r.id,open:match.sourceOpen===r.el.hasAttribute('open')?match.open:r.el.hasAttribute('open')});}
    }
    return restored;
  }
  function previewHtml(model, result, mode, dark, localImage=()=>null) {
    const doc=(mode==='final'?result.clean:model.doc).cloneNode(true);
    for(const el of [...doc.querySelectorAll('script,link,meta,base,object,embed,template,noscript')])el.remove();
    for(const el of [...doc.querySelectorAll('iframe,audio')]) {const div=doc.createElement('div');div.setAttribute(model.attr,el.getAttribute(model.attr)||'');div.style.cssText='padding:24px;border:1px dashed #666666;color:#666666;text-align:center';if(el.closest('span.ratio')){
        div.style.cssText+=';display:flex;align-items:center;justify-content:center;box-sizing:border-box;background:#171921;color:white;font:14px/1.5 sans-serif;overflow:hidden;padding:4px;';
        div.textContent=(el.getAttribute('src')||'').includes('youtube')?'▶ YouTube · 설정에서 재생 확인':'외부 영상';
      }else div.textContent='미디어 미리보기 · '+(el.getAttribute('src')||'주소 없음');el.replaceWith(div);}
    for(const el of doc.querySelectorAll('video')){el.removeAttribute('autoplay');el.setAttribute('preload','none');if(mode!=='final')el.setAttribute('controls','');el.setAttribute('playsinline','');
      if(el.hasAttribute('poster')){const poster=mediaUrl(el.getAttribute('poster'));if(poster)el.setAttribute('poster',poster);else el.removeAttribute('poster');}}
    for(const el of doc.querySelectorAll('*')) {
      for(const a of [...el.attributes])if(a.name.startsWith('on')||['action','formaction','srcdoc','srcset','ping'].includes(a.name))el.removeAttribute(a.name);
      if(['input','button','select','textarea'].includes(el.localName))el.setAttribute('disabled','');
      if(el.hasAttribute('src')){
        const raw=el.getAttribute('src'),url=(el.localName==='img'&&arcaPath(raw))||normalizeUrl(raw);
        if(!safeUrl(url,'media'))el.removeAttribute('src');else el.setAttribute('src',url);
      }
      if(el.localName==='a'&&el.hasAttribute('href')){
        const raw=el.getAttribute('href'),path=arcaPath(raw);
        if(path)el.setAttribute('href',path);
        else if(!safeUrl(raw))el.removeAttribute('href');
      }
      if(el.localName==='video'){
        const record=model.byId.get(el.getAttribute(model.attr));
        const id=record?.el?.getAttribute('data-arca-local-video');
        const url=id&&window.ArcaMedia?.localUrl(id);
        if(url&&mode==='edit')el.setAttribute('src',url);
        el.removeAttribute('data-arca-local-video');
      }
      const photo=backgroundPhoto(el);
      if(photo)el.style.setProperty('background-image',el.style.backgroundImage.replace(/^url\((["'])[^"']+\1\)/i,()=>'url("'+photo+'")'),el.style.getPropertyPriority('background-image'));
      const border=borderPhoto(el);
      if(border)el.style.setProperty('border-image-source','url("'+border+'")',el.style.getPropertyPriority('border-image-source'));
      if(el.localName==='img'){const rec=model.byId.get(el.getAttribute(model.attr));const data=localImage(rec?.el?.getAttribute('src')||'');if(typeof data==='string'&&/^data:image\/(png|jpeg|webp|gif|avif);base64,[A-Za-z0-9+/]+={0,2}$/.test(data))el.setAttribute('src',data);}
      el.removeAttribute('data-arca-publish');
      el.removeAttribute('autofocus');el.removeAttribute('contenteditable');el.removeAttribute('draggable');
      if(el.localName==='img'){
        el.setAttribute('loading','lazy');el.setAttribute('referrerpolicy','no-referrer');
        if(!el.getAttribute('src')?.trim()){
          const label=mode==='edit'?'이미지를 여기에 놓으세요':'빈 이미지 칸';
          const svg='<svg xmlns="http://www.w3.org/2000/svg" width="600" height="120" viewBox="0 0 600 120"><text x="300" y="66" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#666666">'+label+'</text></svg>';
          el.setAttribute('src','data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));el.setAttribute('data-editor-empty-image','');el.setAttribute('alt',label);el.setAttribute('title',label);
        }
      }
    }
    // The iframe has no script capability, navigation capability, or network APIs.
    const csp="default-src 'none'; img-src https: http: data:; style-src 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src https://fonts.gstatic.com https://cdn.jsdelivr.net; frame-src 'none'; media-src https: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'";
    const headStyles=window.ArcaSite.preview(mode)+(window.ArcaVisual?.fontLinks||'')+(mode==='edit'?[...doc.head.querySelectorAll('style')].map(x=>x.outerHTML).join(''):'');
    const bodyAttrs=[...doc.body.attributes].map(a=>' '+a.name+'="'+escape(a.value)+'"').join('');
    return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><style>html{min-height:100%;background:${dark==='#000'?'#000':dark?'#222':'#fff'}}body{margin:0;padding:0;color:${dark?'#eee':'#24212d'};font-family:Arial,'Malgun Gothic',sans-serif;font-size:15px;line-height:1.7;overflow-wrap:anywhere}img{max-width:100%;height:auto}img[data-editor-empty-image]{display:inline-block;min-width:min(80px,100%);min-height:70px;background:#f5f5f5;border:1px dashed #aaaaaa;color:#666666;object-fit:contain;box-sizing:border-box}body{min-height:120px}</style>${headStyles}</head><body${bodyAttrs}>${doc.body.innerHTML}</body></html>`;
  }
  window.ArcaCore={VOID,restoreLayoutSpelling,captionEdit,applyImageEdits,mediaClasses,isStoredPhoto,blockedVideo,imageStyle,escape,parse,label,atOffset,patch,openingWith,canPlace,insertionPoint,move,imageTarget,placeImage,swapImages,clearImage,normalizeUrl,arcaPath,arcaPhoto,imageLimit,expiryInfo,extractImages,safeUrl,mediaUrl,analyze,splitCover,switchMark,captureDetails,restoreDetails,previewHtml};
})();
