/* v8.5 §§1-10, 6L–6M, 8-1B, 12-56. Only the published spans use host classes.
   The stylesheet below belongs exclusively to the builder's preview frame. */
(() => {
  'use strict';
  const permitted = new Set((
    'user-select-all user-select-none d-block d-none d-md-block d-md-none '+
    'd-flex flex-column flex-md-row d-grid ratio ratio-1x1 ratio-4x3 ratio-16x9 ratio-21x9 '+
    'position-relative position-absolute top-0 bottom-0 start-0 end-0 start-50 translate-middle-x pe-none '+
    'overflow-hidden overflow-y-auto overflow-x-auto overflow-auto position-sticky sticky-top '+
    'text-nowrap text-truncate icon-link icon-link-hover bi '+
    'spinner-border spinner-grow spinner-border-sm spinner-grow-sm progress progress-bar progress-bar-striped progress-bar-animated '+
    'user-recent emoticon blur'
  ).split(' '));
  const narrow='span.d-block.d-md-none',wide='span.d-none.d-md-block';
  const scrollParent='span.overflow-y-auto';
  const isBounded=v=>parseFloat(v)>0||/^(?:calc|clamp|min|max)\(/.test(v);
  // CSS23 A0–A2. Before layout, only count explicit lines with a known line height.
  const clipMessage='높이가 제한된 글이 overflow-hidden으로 잘릴 수 있어요. 폰에서 아래 글과 겹치지 않도록 높이 제한을 풀거나 접기로 나누세요.';
  function clipsText(el,rendered=false){
    if(!el.matches('span.overflow-hidden')||el.matches('.overflow-auto,.overflow-y-auto,.text-truncate')||
       (el.matches('.text-nowrap')&&['clip','ellipsis'].includes(el.style.textOverflow))||
       ![el.style.height,el.style.maxHeight].some(isBounded)||!el.textContent.trim()||
       el.querySelector('.position-absolute,.overflow-hidden,.text-truncate'))return false;
    if(rendered)return el.clientHeight>0&&el.scrollHeight>el.clientHeight+1;
    if(!['block','inline-block'].includes(el.style.display)&&!el.matches('.d-block'))return false;
    const px=value=>/^[\d.]+px$/.test(value)?parseFloat(value):NaN;
    const limit=Math.min(...[el.style.height,el.style.maxHeight].map(px).filter(Number.isFinite));
    if(!Number.isFinite(limit)||el.style.minHeight)return false;
    const child=el.firstElementChild;
    const body=child&&el.childElementCount===1&&child.textContent.trim()===el.textContent.trim()?child:el;
    if(body.style.display==='none'||!body.querySelector('br')||body.querySelector(':not(br)'))return false;
    const line=px(body.style.lineHeight||el.style.lineHeight);
    const last=body.lastElementChild;
    const tail=last.nextSibling?.textContent.trim()?1:0;
    return (body.childElementCount+tail)*line>limit+1;
  }
  // CSS15 C. Equal or increasing order values leave source order intact.
  function copyOrderRisk(root){
    for(const row of [root,...root.querySelectorAll('[style],span.d-flex,span.d-grid')]){
      if(!['flex','inline-flex','grid'].includes(row.style.display)&&!row.matches('span.d-flex,span.d-grid'))continue;
      const reverse=/-reverse$/.test(row.style.flexDirection)||row.style.flexWrap==='wrap-reverse';
      let previous;
      for(const node of row.childNodes){
        if(node.nodeType===3?!node.textContent.trim():node.nodeType!==1||node.style.display==='none')continue;
        // Non-empty text forms an anonymous flex item with order 0.
        const order=Number(node.style?.order||0);
        if(previous!==undefined&&(reverse||!Number.isFinite(order)||!Number.isFinite(previous)||order<previous))return true;
        previous=order;
      }
    }
    return false;
  }
  function filter(el,rec,add,target='shared'){
    const shared=target!=='pc';
    const compat=msg=>add(rec,'warn',msg,'compat');
    const warn=msg=>add(rec,'warn',msg);
    const kept=new Set(),removed=[];
    const fade=el.matches('span.progress > span.progress-bar.progress-bar-animated.fadeIn:not(.progress-bar-striped)');
    for(const name of el.classList){
      if(/^fr-/.test(name)||(el.localName==='span'&&permitted.has(name))||(name==='fadeIn'&&fade))kept.add(name);
      else removed.push(name);
    }
    const has=name=>kept.has(name);
    const discard=(...names)=>{for(const name of names)if(kept.delete(name))removed.push(name);};
    const parent=el.parentElement;
    if(el.localName==='span'){
      if(has('position-absolute')){
        const frame=parent?.closest('span.position-relative');
        if(!frame){
          warn('절대 배치에는 바깥 span.position-relative가 필요해요.');
          discard('position-absolute');
        }else if(frame.style.width==='0px'||frame.style.height==='0px'){
          warn('기준 상자의 크기가 0이라 안쪽 그림이 사라질 수 있어요.');
        }else if(!frame.classList.contains('overflow-hidden')&&!frame.classList.contains('overflow-y-auto')){
          warn('배치 요소가 상자 밖의 글이나 링크를 가리지 않는지 확인하세요.');
        }
      }
      if(has('overflow-x-auto')||has('overflow-auto')){
        const grid=(el.style.display==='grid'||has('d-grid'))&&el.style.gridTemplateColumns&&el.style.gridTemplateColumns!=='none';
        if(!grid)discard('overflow-x-auto');
        if(!grid&&![el.style.height,el.style.maxHeight].some(isBounded))discard('overflow-auto');
      }
      if(shared&&(has('overflow-y-auto')||has('overflow-x-auto')||has('overflow-auto')))
        compat('앱에서는 스크롤 창 밖으로 내용이 넘칠 수 있어요. 중요한 글은 높이 제한을 풀거나 접기에 넣으세요.');
      if(!has('overflow-hidden')||!['clip','ellipsis'].includes(el.style.textOverflow))discard('text-nowrap');
      if(shared&&(has('text-truncate')||has('text-nowrap')))
        compat('앱에서는 말줄임이나 잘림이 풀려 여러 줄로 보일 수 있어요. 아래 내용과 겹치지 않는지 확인하세요.');
      else if(shared&&has('overflow-hidden')&&clipsText(el))compat(clipMessage);
      if(!has('icon-link')||!has('icon-link-hover')||!el.querySelector(':scope > span.bi'))discard('icon-link','icon-link-hover');
      if(!parent?.matches('span.icon-link.icon-link-hover'))discard('bi');
      if(shared&&has('icon-link'))compat('앱에서는 터치해도 화살표가 움직이지 않을 수 있어요. 링크의 목적을 글자로도 알려 주세요.');
      if(has('position-sticky')||has('sticky-top')){
        const box=parent?.closest(scrollParent);
        if(!box||![box.style.height,box.style.maxHeight].some(isBounded)){
          warn('고정 제목에는 높이를 지정한 span.overflow-y-auto가 필요해요.');
          discard('position-sticky','sticky-top');
        }
      }
      if(!has('position-absolute')&&!has('position-sticky'))discard('top-0','bottom-0','start-0','end-0','start-50','translate-middle-x');
      if(!has('start-50'))discard('translate-middle-x');
      if(has('pe-none')&&(el.textContent.trim()||el.querySelector('a,summary,details,img,video')))discard('pe-none');
      if(has('user-select-none')&&!parent?.closest('summary'))discard('user-select-none');
      if(has('user-select-all')){
        if(shared)compat('PC 웹에서 짧게 끌어 전체 선택한 사례예요. 앱에서는 길게 눌러 직접 범위를 선택하도록 안내하세요. 복사는 별도 동작이에요.');
        if(copyOrderRisk(el))compat('화면과 복사 순서가 다를 수 있어요. 본문을 읽는 순서대로 배치하고 평문으로 붙여넣어 확인하세요.');
        if(el.querySelector('details details,span.user-select-all'))compat('중첩 선택은 닫힌 내용까지 복사될 수 있어요. 같은 깊이의 접기로 나누세요.');
        if(el.textContent.includes('\u00a0'))warn('복사 영역의 장식 공백이 평문에 남을 수 있어요.');
        if(el.querySelector('summary')&&[...el.querySelectorAll('summary')].some(s=>!s.querySelector('span.user-select-none')))warn('옵션 제목이 복사될 수 있어요. 제목 글자를 span.user-select-none으로 감싸세요.');
      }
      if(has('d-block')||has('d-none')||has('d-md-block')||has('d-md-none')){
        const small=el.matches(narrow)&&el.nextElementSibling?.matches(wide);
        const large=el.matches(wide)&&el.previousElementSibling?.matches(narrow);
        if(!small&&!large||small&&large){
          warn('창 너비별 문구는 좁은 창과 넓은 창용 span을 순서대로 나란히 두세요.');
          discard('d-block','d-none','d-md-block','d-md-none');
        }else if(small){
          if(shared)compat('창 너비별 문구가 공식 앱의 라이트·다크에서 둘 다 보였어요. 공용 글은 안내를 한 번만 쓰세요. 같은 내용을 재배치하려면 3열 ↔ 1열 카드를 사용하세요.');
          discard('d-none','d-md-block');
        }
        else discard('d-block','d-md-none');
      }
      if(!has('d-flex'))discard('flex-column','flex-md-row');
      if(!has('ratio'))discard('ratio-1x1','ratio-4x3','ratio-16x9','ratio-21x9');
      if(!has('spinner-border'))discard('spinner-border-sm');
      else if(shared)compat('spinner-border 바늘과 굵은 고리는 PC 웹에서 돌았지만 폰에서는 관찰하는 동안 멈춰 보였어요. 앱에서도 상태를 알 수 있도록 글자를 함께 넣어 주세요.');
      if(!has('spinner-grow'))discard('spinner-grow-sm');
      if(!parent?.matches('span.progress'))discard('progress-bar');
      if(!has('progress-bar'))discard('progress-bar-striped','progress-bar-animated');
      if(!has('progress-bar-striped')&&!fade)discard('progress-bar-animated');
      if(shared&&has('progress-bar-animated'))compat('진행 막대의 '+(fade?'밝기 변화는':'줄무늬 이동은')+' PC에서 보였지만 폰에서는 관찰하는 동안 보이지 않았어요. 앱에서도 알 수 있도록 진행 수치를 글자로 넣어 주세요.');
      if(!has('emoticon')||!has('blur')||!parent?.closest('span.user-recent'))discard('emoticon','blur');
      if(shared&&has('blur')&&!parent.closest('span.user-recent').parentElement?.querySelector('details'))warn('터치 화면에서도 읽을 수 있도록 흐림 효과 옆에 접기를 추가하세요.');
    }
    if(removed.length){
      const tips=[];
      if(removed.includes('w-100'))tips.push('폭을 채우려면 블록에 width:100%를 지정하세요.');
      if(removed.includes('rounded-circle'))tips.push('원형은 가로와 세로를 맞추고 border-radius:50%를 지정하세요.');
      if(removed.some(name=>/^(?:pe-auto|pe-none|z-[123])$/.test(name)))
        tips.push('겹친 곳에서 눌리는 대상이 달라질 수 있어요.'+(el.closest('details')?' 겹치지 않는 곳에도 닫을 수 있는 제목을 남기세요.':''));
      warn('이 위치에서 지원하지 않는 클래스는 게시용 출력에서 제외돼요. '+removed.join(' ')+(tips.length?' · '+tips.join(' '):''));
    }
    if(kept.size)el.setAttribute('class',[...kept].join(' '));else el.removeAttribute('class');
  }

  const css=`
    span.user-select-all{user-select:all!important}
    span.user-select-none{user-select:none!important}
    span.d-block{display:block!important}span.d-none{display:none!important}
    span.d-flex{display:flex!important}span.d-grid{display:grid!important}
    span.flex-column{flex-direction:column!important}
    @media(min-width:768px){
      span.d-md-block{display:block!important}span.d-md-none{display:none!important}
      span.flex-md-row{flex-direction:row!important}
    }
    span.ratio{position:relative;display:block;width:100%;aspect-ratio:1}
    span.ratio-4x3{aspect-ratio:4/3}span.ratio-16x9{aspect-ratio:16/9}span.ratio-21x9{aspect-ratio:21/9}
    span.ratio>*{position:absolute;inset:0;width:100%;height:100%}
    span.position-relative{position:relative!important}
    span.position-relative span.position-absolute{position:absolute!important;max-width:100%}
    span.top-0,span.sticky-top{top:0!important}span.bottom-0{bottom:0!important}
    span.start-0{left:0!important}span.end-0{right:0!important}span.start-50{left:50%!important}
    span.translate-middle-x{transform:translateX(-50%)!important}
    span.overflow-hidden{overflow:hidden!important}span.overflow-y-auto{overflow-y:auto!important}
    span.overflow-x-auto{overflow-x:auto!important}span.overflow-auto{overflow:auto!important}
    span.text-truncate{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    span.overflow-hidden.text-nowrap{white-space:nowrap!important}
    span.icon-link.icon-link-hover{display:inline-flex;align-items:center;gap:.375rem}
    @media(hover:hover) and (prefers-reduced-motion:no-preference){
      span.icon-link.icon-link-hover>span.bi{transition:transform .15s ease-in-out}
      span.icon-link.icon-link-hover:hover>span.bi{transform:translateX(.25em)}
    }
    span.overflow-y-auto :is(span.position-sticky,span.sticky-top){position:sticky!important;z-index:1}
    span.progress{display:flex;height:16px;border-radius:8px;overflow:hidden;background-color:#e7e6f0}
    span.progress>span.progress-bar{display:block;height:100%;background-color:#8888CC}
    span.progress-bar-striped{background-image:linear-gradient(45deg,#ffffff45 25%,transparent 25% 50%,#ffffff45 50% 75%,transparent 75%);background-size:16px 16px}
    span.spinner-border,span.spinner-grow{display:inline-block;vertical-align:middle;width:2em;height:2em;border-radius:50%;box-sizing:border-box}
    span.spinner-border{border:.2em solid currentColor;border-right-color:transparent}
    span.spinner-grow{background:currentColor}
    span.spinner-border-sm,span.spinner-grow-sm{width:1em;height:1em}
    @keyframes arcaStripe{to{background-position:16px 0}}
    @keyframes arcaFade{from{opacity:0}to{opacity:1}}
    @keyframes arcaSpin{to{transform:rotate(360deg)}}
    @keyframes arcaPulse{from{transform:scale(.2);opacity:0}to{transform:scale(1);opacity:1}}
    @media(prefers-reduced-motion:no-preference){
      span.progress-bar-animated{animation:arcaStripe 1s linear infinite}
      span.progress>span.progress-bar.progress-bar-animated.fadeIn:not(.progress-bar-striped){animation:arcaFade 1s linear infinite}
      span.spinner-border{animation:arcaSpin .8s linear infinite}
      span.spinner-grow{animation:arcaPulse .8s ease infinite alternate}
    }
  `;
  function preview(mode){
    return '<style>'+css+(mode==='final'?
      'span.pe-none{pointer-events:none!important}span.user-recent:not(:hover) span.emoticon.blur{filter:blur(5px)}':
      'span.user-select-all,span.user-select-none{user-select:text!important}')+'</style>';
  }
  window.ArcaSite={filter,preview,clipsText,clipMessage};
})();
