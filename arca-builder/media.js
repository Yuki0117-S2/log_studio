/* Arca Studio · media blocks. Keep local File objects out of markup and project JSON. */
(() => {
  'use strict';
  const C=window.ArcaCore, e=C.escape, $=id=>document.getElementById(id);
  const ratios=['16x9','4x3','1x1','21x9'];
  const local=new Map();
  const youtubeHost=host=>/^(?:(?:www|m|music)\.)?(?:youtube\.com|youtube-nocookie\.com|youtu\.be)$/i.test(host);
  const https=C.mediaUrl;
  function parseLink(input){
    const raw=String(input||'').trim();
    const value=https(/^(?:(?:www|m|music)\.)?(?:youtube\.com|youtube-nocookie\.com|youtu\.be)\//i.test(raw)?'https://'+raw:raw);
    if(!value)throw Error('신뢰하는 HTTPS 영상 주소 또는 아카라이브 영상 HTML을 넣어 주세요.');
    const url=new URL(value);
    if(!youtubeHost(url.hostname)){
      if(/\.(?:html?|jpe?g|webp|png|gif|svg|txt|pdf)$/i.test(url.pathname))throw Error('영상 파일의 직접 주소가 필요합니다.');
      return {url:value,type:'video'};
    }
    const path=url.pathname, q=url.searchParams;
    const id=url.hostname.endsWith('youtu.be')?path.split('/')[1]:path==='/watch'?q.get('v'):path.match(/^\/(?:embed|shorts|live)\/([\w-]+)\/?$/)?.[1];
    if(!/^[\w-]{11}$/.test(id||''))throw Error('유튜브 영상 ID를 찾지 못했습니다. 개별 영상의 공유 링크를 넣어 주세요.');
    const start=String(q.get('start')||q.get('t')||'').match(/^(?:(\d+)h)?(?:(\d+)m)?(\d+)?s?$/);
    const seconds=start?Number(start[1]||0)*3600+Number(start[2]||0)*60+Number(start[3]||0):0;
    return {type:'youtube',id,url:'https://'+(url.hostname.endsWith('youtube-nocookie.com')?'www.youtube-nocookie.com':'www.youtube.com')+'/embed/'+id,
      loop:q.get('loop')==='1',muted:q.get('mute')==='1',seconds};
  }
  function sources(input){
    const text=String(input||'').trim();
    if(!text.startsWith('<'))return [parseLink(text)];
    // Inert template: never insert pasted nodes, event handlers or scripts into the document.
    const t=document.createElement('template');t.innerHTML=text;
    const clips=[];
    for(const node of t.content.querySelectorAll('video,iframe,source')){
      if(node.localName==='source'&&node.closest('video'))continue;
      const candidates=[node,...node.querySelectorAll('source')];
      for(const child of candidates){
        const raw=child.getAttribute('src')||child.getAttribute('data-src');
        if(!raw)continue;
        let item;
        try{item=parseLink(raw);}catch{continue;}
        if(node.localName==='iframe'&&item.type!=='youtube')continue;
        clips.push({...item,loop:node.hasAttribute('loop')||item.loop,muted:node.hasAttribute('muted')||item.muted});
        break;
      }
    }
    if(!clips.length)throw Error('HTML에서 사용 가능한 영상이 없습니다. video의 src 또는 유튜브 링크를 확인해 주세요.');
    return clips;
  }
  function embed(item,loop,muted){
    const url=new URL(item.url);
    if(item.seconds)url.searchParams.set('start',item.seconds);
    if(loop){url.searchParams.set('loop','1');url.searchParams.set('playlist',item.id);}
    if(muted)url.searchParams.set('mute','1');
    return url.href;
  }
  function build({item,localId,title,ratio,max,loop,muted},root){
    const yt=item?.type==='youtube';
    const titleAttr=e(title||(yt?'YouTube 영상':'동영상'));
    const common='title="'+titleAttr+'" style="display:block;width:100%;height:100%;border:0;"';
    const player=yt?
      '<iframe src="'+e(embed(item,loop,muted))+'" '+common+' allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>':
      '<video controls playsinline preload="none"'+(item?' src="'+e(item.url)+'"':'')+(localId?' data-arca-local-video="'+e(localId)+'"':'')+
      (loop?' loop':'')+(muted?' muted':'')+' '+common+'>이 브라우저에서 동영상을 재생할 수 없습니다.</video>';
    const wrap=document.createElement('span');
    wrap.style.cssText=root?.getAttribute('style')||'display:inline-block;width:100%;vertical-align:top;font-size:0;line-height:0;';
    wrap.style.maxWidth=max+'px';
    return '<span data-arca-clip="true" style="'+e(wrap.style.cssText)+'">'+
      '<span class="ratio ratio-'+ratio+'">'+player+'</span></span>';
  }
  const clipFor=el=>el?.closest('[data-arca-clip]')||el?.querySelector(':scope > [data-arca-clip]');
  function inspect(el){
    const root=clipFor(el),player=root?.querySelector('video,iframe');
    if(!player)return '';
    const temp=player.dataset.arcaLocalVideo;
    return '<button type="button" id="editClip" class="wide">동영상 설정 · 주소 연결</button>'+
      (temp&&!player.getAttribute('src')?'<p class="field-help">게시 전 아카라이브 영상 HTML 또는 HTTPS 주소를 연결하세요.</p>':'');
  }
  function open(api,root=null){
    const player=root?.querySelector('video,iframe'),ref=player?.dataset.arcaLocalVideo||'';
    let fileId=ref,temporary='',options=[],lastInput='',flagsEdited=false;
    const old=player?.getAttribute('src')||'';
    const size=parseInt(root?.style.maxWidth)||640;
    const ratio=ratios.find(x=>player?.parentElement.classList.contains('ratio-'+x))||'16x9';
    const title=player?.title||'';
    api.showModal(root?'동영상 설정':'동영상 추가',`
      <section id="clipPanel">
        <label class="field">영상 주소 또는 아카라이브 HTML
          <textarea id="clipSource" rows="3" spellcheck="false" placeholder="유튜브 링크, HTTPS MP4 주소 또는 &lt;video …&gt; HTML" style="resize:vertical;min-height:68px">${e(old)}</textarea>
        </label>
        <div id="clipChoices" hidden><label class="field">가져올 영상<select id="clipChoice"></select></label></div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <input type="file" id="clipFile" accept="video/*" hidden>
          <button type="button" id="clipChoose">기기에서 영상 선택</button>
          <button type="button" id="clipClear" hidden>파일 연결 해제</button>
        </div>
        <p id="clipStatus" role="status" style="overflow-wrap:anywhere;margin:6px 0"></p>
        <div id="clipView" style="margin:8px auto;max-width:100%;text-align:center"></div>
        <label class="field">영상 설명 (선택)<input id="clipTitle" maxlength="160" placeholder="플레이어의 접근성 제목" value="${e(['동영상','YouTube 영상'].includes(title)?'':title)}"></label>
        <div class="field-row" style="grid-template-columns:repeat(2,minmax(0,1fr))">
          <label class="field">화면 비율<select id="clipRatio">${ratios.map(x=>'<option value="'+x+'" '+(x===ratio?'selected':'')+'>'+x.replace('x',':')+'</option>').join('')}</select></label>
          <label class="field">최대 너비 (px)<input type="number" id="clipWidth" min="1" step="1" value="${size}"></label>
        </div>
        <div class="field-row">
          <label class="check-row"><input type="checkbox" id="clipLoop">반복 재생</label>
          <label class="check-row"><input type="checkbox" id="clipMuted">처음 음소거</label>
        </div>
        ${root?.closest('[data-arca-item]')?'<p class="field-help">디자인 구역에서는 배치 칸의 너비 안에서 영상이 커집니다. 비율을 바꾼 뒤에는 칸의 크기와 위치도 확인하세요.</p>':''}
        <p id="clipHelp" class="muted">기기 파일은 현재 탭의 미리보기 전용입니다. 프로젝트에 파일 자체는 저장되지 않아요. 게시할 때 업로드한 영상의 주소를 연결하세요.</p>
        <div id="clipError" role="alert" style="overflow-wrap:anywhere"></div>
        <div class="modal-actions" style="flex-wrap:wrap"><button type="button" id="clipPreview">재생 확인</button><button type="button" id="clipAdd" class="primary">${root?'변경 적용':'동영상 넣기'}</button></div>
      </section>`);
    const input=$('clipSource'),view=$('clipView'),error=$('clipError'),choice=$('clipChoice'),loop=$('clipLoop'),muted=$('clipMuted');
    const originalHelp=$('clipHelp').textContent;
    const report=message=>{error.textContent=message;};
    function release(){
      if(temporary){URL.revokeObjectURL(local.get(temporary)?.url);local.delete(temporary);temporary='';}
    }
    function cleanup(){view.replaceChildren();release();$('modal').removeEventListener('close',cleanup);}
    $('modal').addEventListener('close',cleanup);
    function current(){return options[Number(choice.value)||0];}
    function refresh(flags=false){
      view.replaceChildren();report('');
      const item=current(),file=local.get(fileId);
      if(flags&&!root&&!fileId&&!flagsEdited){loop.checked=!!item?.loop;muted.checked=!!item?.muted;}
      $('clipClear').hidden=!fileId;
      const label=item?.type==='youtube'?'YouTube':item?'직접 영상 주소':'';
      $('clipStatus').textContent=[file?'기기 파일 · '+file.name:fileId?'이 탭에 원본이 없습니다. 파일을 다시 선택하거나 게시용 주소를 넣으세요.':'',label].filter(Boolean).join(' / ');
      $('clipHelp').textContent=item?.type==='youtube'?'유튜브는 재생 확인을 누르면 연결됩니다. 편집 화면에는 영상 위치만 표시합니다. 실제 게시 후 재생과 음소거를 확인하세요.':file&&item?'편집 화면과 재생 확인에는 기기 파일을 사용합니다. 게시 예상에서는 연결한 주소로 재생하세요.':originalHelp;
    }
    function parse(){
      options=[];lastInput=input.value;
      let message='';
      if(input.value.trim())try{options=sources(input.value);}catch(err){message=err.message;}
      choice.replaceChildren(...options.map((item,i)=>new Option((i+1)+' · '+(item.id||new URL(item.url).pathname.split('/').pop()||'영상').slice(0,55),String(i))));
      $('clipChoices').hidden=options.length<2;
      refresh(input.value.trim().startsWith('<')||current()?.type==='youtube');
      report(message);
    }
    function get(){
      if(input.value!==lastInput)parse();
      const item=current();
      if(!item&&input.value.trim())throw Error('유튜브 링크, 신뢰하는 HTTPS 파일 주소 또는 영상 HTML을 확인해 주세요.');
      if(!item&&!local.has(fileId))throw Error('영상 주소를 넣거나 기기 파일을 선택하세요.');
      if(item?.type==='youtube'&&fileId)throw Error('유튜브로 교체하려면 먼저 파일 연결을 해제하세요.');
      const max=Number($('clipWidth').value);
      if(!Number.isSafeInteger(max)||max<1)throw Error('최대 너비를 양의 정수로 입력하세요.');
      return {item,localId:fileId,title:$('clipTitle').value.trim(),ratio:$('clipRatio').value,max,loop:loop.checked,muted:muted.checked};
    }
    function preview(){
      report('');
      try{
        const data=get(),file=local.get(fileId),yt=data.item?.type==='youtube';
        const el=document.createElement(yt?'iframe':'video');
        el.style.cssText='display:block;width:100%;margin:auto;border:0;background:#15151b;max-width:'+data.max+'px;aspect-ratio:'+data.ratio.replace('x','/')+';max-height:320px';
        el.title=data.title||'영상 미리보기';
        if(yt){
          el.referrerPolicy='strict-origin-when-cross-origin';el.allowFullscreen=true;
          el.src=embed(data.item,data.loop,data.muted);
        }else{
          el.controls=true;el.playsInline=true;el.muted=data.muted;el.loop=data.loop;el.preload='metadata';
          el.onerror=()=>{if(view.contains(el))report('재생할 수 없습니다. 영상 형식과 주소 만료 또는 접근 제한을 확인하세요.');};
          el.src=file?.url||data.item.url;
        }
        view.replaceChildren(el);
      }catch(err){report(err.message);}
    }
    input.oninput=parse;choice.onchange=()=>refresh(true);
    $('clipChoose').onclick=()=>{$('clipFile').value='';$('clipFile').click();};
    $('clipFile').onchange=event=>{
      const file=event.target.files[0];if(!file)return;
      if(!file.type.startsWith('video/')&&!(!file.type&&/\.(mp4|webm|mov|m4v|ogv)$/i.test(file.name)))return report('영상 파일을 선택하세요.');
      if(current()?.type==='youtube')return report('기기 영상을 쓰려면 유튜브 주소를 먼저 지워 주세요.');
      release();temporary=fileId=crypto.randomUUID?.()||crypto.getRandomValues(new Uint32Array(4)).join('-');
      local.set(fileId,{url:URL.createObjectURL(file),name:file.name});
      refresh();preview();
    };
    $('clipClear').onclick=()=>{release();fileId='';refresh();};
    $('clipPreview').onclick=preview;
    for(const id of ['clipLoop','clipMuted','clipWidth','clipRatio'])$(id).onchange=()=>{
      if(id==='clipLoop'||id==='clipMuted')flagsEdited=true;
      const el=view.querySelector('video');
      if(el){el.muted=muted.checked;el.loop=loop.checked;el.style.aspectRatio=$('clipRatio').value.replace('x','/');el.style.maxWidth=Number($('clipWidth').value)+'px';}
      else view.replaceChildren();
    };
    $('clipAdd').onclick=()=>{
      try{
        const data=get();
        if(api.apply(root,build(data,root))===false)return report('표나 목록 밖의 삽입 위치를 선택하세요.');
        temporary='';api.closeModal();
      }catch(err){report(err.message);}
    };
    parse();
    if(player?.localName==='video'){loop.checked=player.hasAttribute('loop');muted.checked=player.hasAttribute('muted');}
    if(player?.localName==='iframe'){loop.checked=!!current()?.loop;muted.checked=!!current()?.muted;}
  }
  window.ArcaMedia={open,inspect,clipFor,https,youtubeHost,sources,localUrl:id=>local.get(id)?.url||''};
})();
