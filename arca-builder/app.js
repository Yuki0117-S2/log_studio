(async () => {
  'use strict';
  const C=window.ArcaCore,B=window.ArcaComponents,$=id=>document.getElementById(id),e=C.escape;
  const KEY='arca-studio-v1',BACKUPS=KEY+'-backups';
  const THEME_KEY=KEY+'-editor-theme';
  let editorTheme='dark';
  try{if(localStorage.getItem(THEME_KEY)==='light')editorTheme='light';}catch(_){}
  let source=B.starter(),model,analysis,selected=null,mode='edit',width=900,dark=false,scale=1;
  let protectColors=false;
  // Store only a known preset. Older projects and missing values default to shared.
  const targetOf=value=>value==='pc'?'pc':'shared';
  const targetLabel=()=>productionTarget==='pc'?'PC 전용':'PC + 공식 앱';
  let productionTarget='shared';
  let selectedIds=new Set();
  let undo=[],redo=[],historyTime=0,lastEditKind='',collapsed=new Set(),allCollapsed=false,dragged=null;
  let syncTimer=null,saveTimer=null,toastTimer=null,frameObserver=null,frameHeight=500,frameVersion=0;
  let frameScrollRestore=null,search='',filename='나의 기록',saved=false;
  let renderedModel=null,frameReady=false,previewView=null,pendingPreviewScroll=false;
  const code=$('code'),frame=$('preview'),A=window.ArcaAssets,U=window.ArcaUpload;
  const D=window.ArcaDesign;
  const E=window.ArcaEasy;
  const L=window.ArcaLayout.create({context:()=>({source,model,selected,records:selectedRecords(),doc:frameReady?frame.contentDocument:null,position:$('insertPosition').value}),editing:()=>mode==='edit',toast,select:r=>{select(r);frame.focus({preventScroll:true});},saveBlock,
    apply:(next,message,offset=null,keep=false)=>{backup(message+' 전');commit(next,message,'command',offset,0,keep?selectionState():null);highlight(false);}});
  const designHandles=D.attach({container:$('frameSizer'),frame,getState:()=>{
    if(!frameReady||mode!=='edit'||selectedIds.size!==1||!selected)return null;
    const live=frame.contentDocument?.querySelector(`[${model.attr}="${selected.id}"]`);
    return live?{record:selected,live,scale}:null;
  },apply:(record,styles,message)=>{if(selected?.id===record.id)editVisualStyles([selected],styles,message,'command',0);}});
  let assets=new Map(),assetStorageOk=true,uploadBatch=null;
  try{assets=await A.load();}catch(_){assetStorageOk=false;$('saveStatus').textContent='원본 이미지 저장소를 열지 못했어요 · 프로젝트 파일로 저장하세요';}
  const localData=src=>assets.get(A.idOf(src))?.data||null;
  const project=()=>({...A.pack(source,assets,filename),uploadBatch,productionTarget});
  try {const data=JSON.parse(localStorage.getItem(KEY)||'null');if(data&&typeof data.html==='string'){source=data.html;filename=data.name||filename;uploadBatch=U.readBatch(data.uploadBatch);productionTarget=targetOf(data.productionTarget);saved=true;}}catch(_){/* A fresh document remains available when storage is unavailable. */}
  function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3500);}
  function showModal(title,html){$('modalTitle').textContent=title;$('modalBody').innerHTML=html;if(!$('modal').open)$('modal').showModal();}
  function closeModal(){$('modal').close();}
  function backup(reason){
    try {const items=JSON.parse(localStorage.getItem(BACKUPS)||'[]');if(items[0]?.html!==source||targetOf(items[0]?.productionTarget)!==productionTarget){items.unshift({html:source,name:filename,uploadBatch,productionTarget,at:new Date().toISOString(),reason});while(items.length>8||JSON.stringify(items).length>1800000&&items.length>1)items.pop();localStorage.setItem(BACKUPS,JSON.stringify(items));}return true;}
    catch(_){toast('브라우저 백업 공간이 부족해 현재 원본을 파일로 백업했어요.');download(JSON.stringify(project()),'application/json',filename+'-자동백업.arca.json');return false;}
  }
  function scheduleSave(){clearTimeout(saveTimer);$('saveStatus').textContent='저장 중…';saveTimer=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify({version:1,html:source,name:filename,uploadBatch,productionTarget,updatedAt:new Date().toISOString()}));$('saveStatus').innerHTML=assetStorageOk?'<span class="dot"></span>이 브라우저에 자동 저장됨':'HTML 저장됨 · 원본 이미지 보존은 프로젝트로 저장하세요';}catch(_){$('saveStatus').textContent='자동 저장 공간 부족 · 프로젝트를 파일로 저장하세요';}},650);}
  const selectionState=()=>({ids:[...selectedIds],primary:selected?.id||null});
  const selectedRecords=()=>[...selectedIds].map(id=>model.byId.get(id)).filter(r=>r?.el);
  function commit(next,message='수정 내용 반영',kind='command',offset=null,delay=0,selection=null){
    if(next===source)return;
    const now=Date.now();
    if(kind==='command'||kind!==lastEditKind||now-historyTime>800){undo.push({html:source,offset:selected?.start??0,selection:selectionState()});while(undo.length>60||undo.reduce((n,x)=>n+x.html.length,0)>12000000&&undo.length>1)undo.shift();}
    historyTime=now;lastEditKind=kind;redo=[];source=next;
    $('changeSummary').textContent=message;
    clearTimeout(syncTimer);const anchor=offset??selected?.start??0;
    if(delay)syncTimer=setTimeout(()=>{syncTimer=null;sync(anchor,selection);},delay);else sync(anchor,selection);
    scheduleSave();
  }
  function flush(){if(syncTimer){clearTimeout(syncTimer);syncTimer=null;sync(code===document.activeElement?code.selectionStart:selected?.start??0);}}
  function sync(anchor=null,selection=null,forceInspector=false){
    const previous=selected;model=C.parse(source);analysis=C.analyze(model,productionTarget);
    selected=anchor!==null?C.atOffset(model,Math.min(anchor,Math.max(source.length-1,0))):null;
    if(!previous&&anchor===null)selected=null;
    // IDs stay stable for opening-tag-only color edits, and history restores the exact source.
    if(selection){
      selectedIds=new Set(selection.ids.filter(id=>model.byId.get(id)?.el));
      selected=model.byId.get(selection.primary)||model.byId.get([...selectedIds].at(-1))||null;
      if(selected&&!selectedIds.has(selected.id))selected=null;
    }else selectedIds=new Set(selected?[selected.id]:[]);
    if(code.value!==source)code.value=source;
    $('lineNumbers').textContent=Array.from({length:model.lines.length},(_,i)=>i+1).join('\n');
    $('codeStats').textContent=`${model.lines.length.toLocaleString()}줄 · ${(new Blob([source]).size/1024).toFixed(1)} KB`;
    $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
    renderTree();renderIssues();renderFrame();selectionUi(false,forceInspector);
  }
  function visibleRecords(){return model.records.filter(r=>r.el&&model.doc.body.contains(r.el)&&!['body','script','style','template','noscript'].includes(r.tag));}
  function renderTree(){
    const records=visibleRecords(),set=new Set(records.map(x=>x.id));$('elementCount').textContent=`${records.length.toLocaleString()}개 요소`;
    const filtered=search?new Set(records.filter(r=>(r.tag+' '+C.label(r)).toLowerCase().includes(search)).map(r=>r.id)):null;
    if(filtered)for(const r of records.filter(r=>filtered.has(r.id))){let p=r.parentId;while(p){filtered.add(p);p=model.byId.get(p)?.parentId;}}
    const children=new Map();for(const r of records){const p=set.has(r.parentId)?r.parentId:null;if(!children.has(p))children.set(p,[]);children.get(p).push(r);}
    let out='';
    function draw(id,depth){for(const r of children.get(id)||[]){if(filtered&&!filtered.has(r.id))continue;
      const has=children.has(r.id),closed=collapsed.has(r.id)&&!filtered;
      out+=`<div class="tree-row${selectedIds.has(r.id)?' selected':''}" data-id="${r.id}" style="padding-left:${Math.min(depth,14)*12+4}px" draggable="true" tabindex="0" aria-label="${e(r.tag+' '+C.label(r))}${selectedIds.has(r.id)?' · 선택됨':''}"><button class="chevron" data-collapse="${r.id}" aria-label="${closed?'펼치기':'접기'}" ${has?'':'disabled'}>${has?(closed?'▸':'▾'):'·'}</button><span class="tag-chip">${e(r.tag.toUpperCase())}</span><span class="tree-label">${e(C.label(r))}</span></div>`;
      if(has&&!closed)draw(r.id,depth+1);
    }}draw(null,0);$('tree').innerHTML=out||'<p class="muted">표시할 요소가 없어요.<br>블록을 추가하거나 HTML을 불러오세요.</p>';
  }
  function select(rec,{focusCode=false,scrollPreview=false,toggle=false}={}){
    if(toggle&&rec){
      if(selectedIds.has(rec.id)){selectedIds.delete(rec.id);selected=model.byId.get([...selectedIds].at(-1))||null;}
      else{selectedIds.add(rec.id);selected=rec;}
    }else{selected=rec||null;selectedIds=new Set(rec?[rec.id]:[]);}
    if(rec){let p=rec.parentId;while(p){collapsed.delete(p);p=model.byId.get(p)?.parentId;}}
    renderTree();selectionUi(focusCode,true);highlight(scrollPreview);
  }
  function selectionUi(focusCode,force=false){
    const multi=selectedIds.size>1;
    $('noSelection').hidden=!!selected;$('inspector').hidden=!selected;
    $('singleElementActions').hidden=multi;$('innerHtmlSection').hidden=multi;
    $('duplicateFold').hidden=multi||!selected?.el?.closest('details');
    $('mobileImageActions').hidden=multi||C.isStoredPhoto(selected?.el)||!(selected?.tag==='img'&&selected.el?.getAttribute('src'));
    if(!selected){$('selectionPath').textContent='미리보기에서 고칠 부분을 선택하세요';$('selectionLine').textContent='';return;}
    const path=[];let r=selected;while(r){path.unshift(r.tag);r=model.byId.get(r.parentId);}
    $('selectionPath').textContent=multi?`${selectedIds.size}개 요소 선택 · 글자 모양·색상 변경`:path.join(' › ');$('selectionLine').textContent=multi?'Ctrl+클릭으로 추가·해제 · Esc 전체 해제':`${model.lineAt(selected.start)}–${model.lineAt(selected.end)}줄 선택`;
    const inFields=$('inspector').contains(document.activeElement)&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if(force||!inFields)renderInspector();else if(!multi&&selected.tag==='img')refreshImageInspector();
    if(document.activeElement!==code){code.setSelectionRange(selected.start,selected.end);code.scrollTop=Math.max(0,(model.lineAt(selected.start)-3)*21);$('lineNumbers').scrollTop=code.scrollTop;}
    if(focusCode){code.focus({preventScroll:true});code.setSelectionRange(selected.start,selected.end);code.scrollTop=Math.max(0,(model.lineAt(selected.start)-3)*21);$('lineNumbers').scrollTop=code.scrollTop;}
  }
  function renderFrame(){
    L.cancel();
    designHandles.hide();
    if(frameReady&&renderedModel&&frame.contentDocument)previewView={model:renderedModel,details:C.captureDetails(renderedModel,frame.contentDocument)};
    const details=C.restoreDetails(previewView?.model,model,previewView?.details);
    frameObserver?.disconnect();frameReady=false;
    const version=++frameVersion;frameScrollRestore={top:$('canvasArea').scrollTop,left:$('canvasArea').scrollLeft};
    frame.onload=()=>{if(version!==frameVersion)return;bindFrame(details);};
    frame.srcdoc=C.previewHtml(model,analysis,mode,dark,localData);
    $('previewCaption').textContent=(mode==='edit'?'편집 미리보기':'게시 후 예상 · 근사치')+` · ${width}px`;
    $('previewHint').textContent=mode==='edit'?'Ctrl+클릭 = 여러 요소 선택 · 파일 놓기 = 이미지 넣기':(dark?'아카 다크 색상 처리 근사치':'가이드 기준 정리 결과')+(protectColors?' · 색상 보호(시험) 적용':'')+' · 실제 게시 후 확인';
    if(analysis.clean.querySelector('span[class]:not([class^="fr-"])'))$('previewHint').textContent=mode==='edit'?'선택·흐림 효과는 게시 예상에서 확인하세요':'사이트 효과 근사치 · 실제 게시 후 확인';
    layoutFrame();
  }
  function bindFrame(details){
    const doc=frame.contentDocument;if(!doc)return;
    for(const state of details){const el=doc.querySelector(`[${model.attr}="${state.id}"]`);if(el?.localName==='details')el.open=state.open;}
    analysis.issues=analysis.issues.filter(issue=>!issue.darkMode&&!issue.imageSize&&!issue.mobileOverflow);
    for(const issue of window.ArcaDark.inspect(doc,protectColors)){
      const rec=model.byId.get(issue.el.getAttribute(model.attr));if(!rec)continue;
      analysis.issues.push({id:rec.id,offset:rec.start,line:model.lineAt(rec.start),level:'warn',message:issue.message,darkMode:true});
    }
    const checkedSizes=new Set();
    function checkImageWidth(image){
      const rec=model.byId.get(image.getAttribute(model.attr));
      if(!rec||analysis.photoIds.has(rec.id)||checkedSizes.has(rec.id)||!(image.naturalWidth>860))return false;
      const limit=analysis.imageLimits.get(rec.id)||860;
      if(image.naturalWidth<=limit)return false;
      checkedSizes.add(rec.id);
      const advice=limit>860?`표시 너비의 2배인 ${limit}px 이하를 권장해요.`:'가로 약 860px 이하를 권장해요. 고정 너비로 감싼 고해상도 이미지는 표시 너비의 2배까지 허용해요.';
      analysis.issues.push({id:rec.id,offset:rec.start,line:model.lineAt(rec.start),level:'warn',imageSize:true,message:`이미지 원본 너비가 ${image.naturalWidth}px예요. ${advice}`});
      return true;
    }
    for(const image of doc.images)checkImageWidth(image);
    const boundVersion=frameVersion;
    doc.addEventListener('load',event=>{
      if(boundVersion===frameVersion&&event.target.localName==='img'&&checkImageWidth(event.target)){
        analysis.warnings++;renderIssues();
      }
    },true);
    analysis.warnings=analysis.issues.filter(issue=>issue.level==='warn').length;renderIssues();
    if(mode==='final'){
      if(protectColors)window.ArcaDark.protect(doc);
      if(dark)window.ArcaDark.simulate(doc,dark==='#000');
    }
    renderedModel=model;frameReady=true;
    const style=doc.createElement('style');style.textContent=`[data-editor-selected]{outline:2px solid #8888CC!important;outline-offset:2px!important}[data-editor-drop]{outline:2px dashed #f0b64a!important;outline-offset:3px!important}`;doc.head.appendChild(style);
    if(mode==='edit')for(const el of doc.querySelectorAll(`[${model.attr}]`)){if(!['html','head','body','br','video'].includes(el.localName)&&!el.closest('[data-arca-board]'))el.draggable=true;}
    const layoutStyle=doc.createElement('style');layoutStyle.textContent='[data-arca-board]{outline:1px dashed #8888CC55;min-height:30px}[data-arca-item]{touch-action:none;cursor:move}[data-arca-item] video{cursor:auto}';if(mode==='edit')doc.head.append(layoutStyle);
    L.bind(doc);
    doc.addEventListener('click',ev=>{
      $('imageMenu').hidden=true;
      if(ev.target.closest('a,button,input,form'))ev.preventDefault();
      if(mode!=='edit')return;
      const el=window.ArcaLayout.pick(ev.target,model,selected,ev.ctrlKey||ev.metaKey)||ev.target.closest(`[${model.attr}]`);if(!el)return;
      const toggle=ev.ctrlKey||ev.metaKey;if(toggle)ev.preventDefault();
      const id=el.getAttribute(model.attr);select(model.byId.get(id),{toggle});setRight('properties');
    });
    doc.addEventListener('submit',ev=>ev.preventDefault());
    doc.addEventListener('contextmenu',ev=>{
      if(mode!=='edit')return;
      const el=ev.target.closest(`[${model.attr}]`),r=el&&C.imageTarget(model,model.byId.get(el.getAttribute(model.attr)));
      if(r?.tag!=='img'||!r.el.getAttribute('src'))return;
      ev.preventDefault();select(r);setRight('properties');
      const rect=frame.getBoundingClientRect(),menu=$('imageMenu');menu.hidden=false;
      menu.style.left=Math.max(8,Math.min(innerWidth-190,rect.left+ev.clientX*scale))+'px';
      menu.style.top=Math.max(8,Math.min(innerHeight-70,rect.top+ev.clientY*scale))+'px';$('contextDeleteImage').focus({preventScroll:true});
    });
    doc.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&mode==='edit'){ev.preventDefault();select(null);}});
    doc.addEventListener('keydown',deleteKey);
    doc.addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='z'&&!isTextInput(ev.target)&&!$('modal').open){ev.preventDefault();history(ev.shiftKey?'redo':'undo');}});
    doc.addEventListener('dragstart',ev=>{if(mode!=='edit'||selectedIds.size>1){ev.preventDefault();return;}const el=ev.target.closest(`[${model.attr}]`);if(el){dragged=el.getAttribute(model.attr);ev.dataTransfer.setData('text/plain',dragged);ev.dataTransfer.effectAllowed='move';}});
    doc.addEventListener('dragover',ev=>{const files=!dragged&&hasFiles(ev);if(!dragged&&!files)return;ev.preventDefault();for(const x of doc.querySelectorAll('[data-editor-drop]'))x.removeAttribute('data-editor-drop');const el=ev.target.closest(`[${model.attr}]`);if(files){const r=el&&C.imageTarget(model,model.byId.get(el.getAttribute(model.attr)));ev.dataTransfer.dropEffect=mode==='edit'&&r?'copy':'none';if(mode==='edit'&&r)doc.querySelector(`[${model.attr}="${r.id}"]`)?.setAttribute('data-editor-drop','');}else if(el)el.setAttribute('data-editor-drop','');});
    doc.addEventListener('drop',ev=>{ev.preventDefault();for(const x of doc.querySelectorAll('[data-editor-drop]'))x.removeAttribute('data-editor-drop');const el=ev.target.closest(`[${model.attr}]`);if(!dragged&&hasFiles(ev)){dropImageFiles([...ev.dataTransfer.files],el?.getAttribute(model.attr));}else if(el&&dragged)performMove(dragged,el.getAttribute(model.attr),$('insertPosition').value,true);dragged=null;});
    doc.addEventListener('dragleave',ev=>{if(!ev.relatedTarget)for(const x of doc.querySelectorAll('[data-editor-drop]'))x.removeAttribute('data-editor-drop');});
    doc.addEventListener('dragend',()=>{dragged=null;for(const x of doc.querySelectorAll('[data-editor-drop]'))x.removeAttribute('data-editor-drop');});
    let pendingLayout=false;
    const checkLayout=()=>{
      if(boundVersion!==frameVersion||pendingLayout)return;
      pendingLayout=true;
      requestAnimationFrame(()=>{
        pendingLayout=false;if(boundVersion!==frameVersion)return;
        measureFrame();
        if(productionTarget==='shared')checkPreviewOverflow(doc);
      });
    };
    frameObserver?.disconnect();frameObserver=new doc.defaultView.ResizeObserver(checkLayout);frameObserver.observe(doc.body);
    doc.addEventListener('load',checkLayout,true);doc.addEventListener('toggle',checkLayout,true);
    doc.fonts.ready.then(checkLayout);
    checkLayout();
    measureFrame();highlight(false);
    if(selected){
      const active=document.activeElement;
      if(!$('inspector').contains(active)||!active.matches('input,select,textarea'))renderInspector();
      else if(selectedIds.size===1){
        const live=doc.querySelector(`[${model.attr}="${selected.id}"]`);
        const shell=document.createElement('div');shell.innerHTML=window.ArcaVisual.spacing(selected,model,live);
        const current=$('inspectorFields').querySelector('.space-metrics'),fresh=shell.querySelector('.space-metrics');
        if(current&&fresh)current.replaceWith(fresh);
      }
    }
    if(frameScrollRestore){$('canvasArea').scrollTop=frameScrollRestore.top;$('canvasArea').scrollLeft=frameScrollRestore.left;frameScrollRestore=null;}
    if(pendingPreviewScroll){pendingPreviewScroll=false;highlight(true);}
  }
  const hasFiles=ev=>Array.from(ev.dataTransfer?.types||[]).includes('Files')||!!ev.dataTransfer?.files?.length;
  let droppingImage=false;
  async function dropImageFiles(files,targetId){
    if(mode!=='edit'){toast('편집 모드에서 이미지 파일을 놓아주세요.');return;}
    if(droppingImage){toast('앞서 놓은 이미지를 처리 중이에요. 잠시 후 다시 놓아주세요.');return;}
    if(files.length!==1){toast('한 칸에 이미지 한 장씩 놓아주세요. 여러 장 추가는 원본 이미지 창에서 가능해요.');return;}
    if(syncTimer){toast('코드 반영 중이에요. 잠시 후 다시 놓아주세요.');return;}
    const target=C.imageTarget(model,model.byId.get(targetId));
    if(!target){toast('이미지 칸이나 빈 표 셀에 놓아주세요.');return;}
    const before=source;droppingImage=true;
    try{
      const items=await A.fromFiles(files),item=items[0];A.validate([...A.used(source).map(id=>assets.get(id)).filter(Boolean),item]);
      if(source!==before){toast('작업 내용이 바뀌었어요. 원하는 칸에 다시 놓아주세요.');return;}
      try{await A.put(items);}catch(_){assetStorageOk=false;}
      if(source!==before){toast('작업 내용이 바뀌었어요. 원하는 칸에 다시 놓아주세요.');return;}
      backup('이미지 칸 교체 전');assets.set(item.id,item);
      const oldAlt=target.el.getAttribute('alt'),alt=oldAlt&&oldAlt!=='이미지'?oldAlt:'이미지 '+(A.used(source).length+1);
      const change=C.placeImage(model,target,{src:A.PREFIX+item.id,alt,'data-arca-publish':null});
      commit(change.source,'이미지 칸에 원본 넣기','command',change.offset);setRight('properties');highlight(true);
      toast(assetStorageOk?'칸에 원본을 넣었어요. 게시용 주소는 나중에 연결하세요.':'원본을 넣었어요. 이미지 보존을 위해 프로젝트로 저장하세요.');
    }catch(err){toast(err.message);}finally{droppingImage=false;}
  }
  function measureFrame(){const doc=frame.contentDocument;if(!doc)return;frameHeight=Math.max(180,Math.ceil(doc.body.getBoundingClientRect().height),doc.body.scrollHeight);frame.style.height=frameHeight+'px';layoutFrame();}
  function checkPreviewOverflow(doc){
    const viewport=doc.documentElement.clientWidth;
    if(!viewport)return;
    const problems=new Map();
    function report(el,amount){
      // Publishing may introduce a frame around an image.
      const marked=el.hasAttribute(model.attr)?el:el.querySelector('img['+model.attr+']')||el.closest('['+model.attr+']');
      const rec=marked&&model.byId.get(marked.getAttribute(model.attr));
      if(rec)problems.set(rec,Math.max(problems.get(rec)||0,Math.ceil(amount)));
    }
    const extent=rect=>Math.max(0,-rect.left,rect.right-viewport);
    function visibleInPreview(el){
      if(el.checkVisibility?.()===false)return false;
      for(let fold=el.parentElement.closest('details:not([open])');fold;fold=fold.parentElement.closest('details:not([open])')){
        if(!fold.querySelector(':scope > summary')?.contains(el))return false;
      }
      return true;
    }
    if(width===360)for(const el of doc.body.querySelectorAll('*')){
      if(!visibleInPreview(el))continue;
      const rect=el.getBoundingClientRect();
      if(!rect.width&&!rect.height)continue;
      const beyond=extent(rect);
      if(beyond>0.5 && (el.parentElement===doc.body||beyond>extent(el.parentElement.getBoundingClientRect())+0.5))report(el,beyond);
      if(el.scrollWidth>el.clientWidth+1 && doc.documentElement.scrollWidth>viewport){
        for(const node of el.childNodes){
          if(node.nodeType!==3||!node.textContent.trim())continue;
          const range=doc.createRange();range.selectNodeContents(node);
          const textBeyond=extent(range.getBoundingClientRect());
          if(textBeyond>Math.max(0.5,beyond+0.5))report(el,textBeyond);
        }
      }
    }
    const issues=[...problems].map(([rec,px])=>({id:rec.id,offset:rec.start,line:model.lineAt(rec.start),level:'warn',mobileOverflow:px,message:`모바일 ${viewport}px 화면을 가로로 ${px}px 넘어요. 이 요소의 너비와 좌우 여백을 확인하세요.`}));
    // A paragraph can wrap after loading a font or opening a fold. Keep one warning per box.
    const site=window.ArcaSite;
    const staticClips=new Set(analysis.issues.filter(x=>!x.mobileOverflow&&x.message===site.clipMessage).map(x=>x.id));
    for(const el of doc.querySelectorAll('span.overflow-hidden')){
      const rec=model.byId.get(el.getAttribute(model.attr));
      if(!rec||staticClips.has(rec.id)||!visibleInPreview(el)||!site.clipsText(el,true))continue;
      issues.push({id:rec.id,offset:rec.start,line:model.lineAt(rec.start),level:'warn',kind:'compat',
        mobileOverflow:el.scrollHeight-el.clientHeight,message:site.clipMessage});
    }
    const previous=analysis.issues.filter(issue=>issue.mobileOverflow);
    if(issues.length===previous.length&&issues.every((issue,i)=>issue.id===previous[i].id&&issue.mobileOverflow===previous[i].mobileOverflow&&issue.kind===previous[i].kind))return;
    analysis.issues=analysis.issues.filter(issue=>!issue.mobileOverflow).concat(issues);
    analysis.warnings=analysis.issues.filter(issue=>issue.level==='warn').length;
    renderIssues();
  }
  function deleteSelectedImage(){
    $('imageMenu').hidden=true;flush();if(selectedIds.size!==1||selected?.tag!=='img'||!selected.el.getAttribute('src'))return;
    if(C.isStoredPhoto(selected.el)){toast('보관용 원본은 연결된 배경과 함께 관리하세요.');return;}
    backup('칸의 이미지 삭제 전');const change=C.clearImage(model,selected);
    commit(change.source,'이미지 삭제 · 칸 유지 · Ctrl Z로 되돌리기','command',change.offset);toast('이미지만 삭제했어요. 칸은 그대로예요.');
  }
  function layoutFrame(){
    const area=$('canvasArea'),padding=getComputedStyle(area),available=area.clientWidth-parseFloat(padding.paddingLeft)-parseFloat(padding.paddingRight);scale=$('zoom').value==='fit'?Math.min(1,Math.max(.2,available/width)):Number($('zoom').value);
    frame.style.width=width+'px';frame.style.transform=`scale(${scale})`;$('frameSizer').style.width=width*scale+'px';$('frameSizer').style.height=frameHeight*scale+'px';
    designHandles.update();
  }
  function highlight(scroll){
    if(!frameReady){pendingPreviewScroll=pendingPreviewScroll||scroll;return;}
    const doc=frame.contentDocument;if(!doc)return;for(const el of doc.querySelectorAll('[data-editor-selected]'))el.removeAttribute('data-editor-selected');
    designHandles.update();
    if(!selected||mode!=='edit')return;
    for(const id of selectedIds)doc.querySelector(`[${model.attr}="${id}"]`)?.setAttribute('data-editor-selected','');
    const el=doc.querySelector(`[${model.attr}="${selected.id}"]`);if(!el)return;
    if(scroll){for(let p=el.parentElement;p;p=p.parentElement)if(p.localName==='details')p.open=true;measureFrame();const top=el.getBoundingClientRect().top*scale;const area=$('canvasArea');if(top<area.scrollTop||top+el.getBoundingClientRect().height*scale>area.scrollTop+area.clientHeight)area.scrollTop=Math.max(0,top-40);}
  }
  function field(label,attr,value,type='text',help=''){return `<label class="field">${label}<input type="${type}" data-attr="${attr}" value="${e(value||'')}" ${type==='url'?'placeholder="https://…"':''}>${help?`<span class="field-help">${help}</span>`:''}</label>`;}
  function styleField(label,prop,value,placeholder=''){return `<label class="field">${label}<input data-style="${prop}" value="${e(value||'')}" placeholder="${placeholder}"></label>`;}
  function colorField(label,prop,value){const rgb=/^rgba?\(\s*(\d+)[, ]+\s*(\d+)[, ]+\s*(\d+)/i.exec(value||'');const color=/^#[\da-f]{6}$/i.test(value||'')?value:rgb?'#'+rgb.slice(1,4).map(n=>Number(n).toString(16).padStart(2,'0')).join(''):(prop==='background-color'?'#ffffff':'#000000');return `<label class="field">${label}<span class="color-input"><input type="color" data-style="${prop}" value="${color}" aria-label="${label} 선택"><input type="text" data-style="${prop}" value="${e(value||'')}" placeholder="#000000 / transparent"></span></label>`;}
  function sitePanel(el){
    const section=(title,body)=>`<details open class="inspector-section"><summary>${title}</summary>${body}</details>`;
    const field=(key,label,value)=>`<label class="field">${label}<input type="number" id="site-${key}" value="${value}" step="any" required></label>`;
    if(el.matches('span.position-absolute')){
      const right=el.classList.contains('end-0'),center=el.classList.contains('start-50'),bottom=el.classList.contains('bottom-0');
      const x=parseFloat(right?el.style.marginRight:el.style.marginLeft)||0,y=parseFloat(bottom?el.style.marginBottom:el.style.marginTop)||0;
      return section('자유 배치',`<div class="field-row"><label class="field">가로 기준<select id="site-side"><option value="start-0">왼쪽</option><option value="start-50" ${center?'selected':''}>가운데</option><option value="end-0" ${right?'selected':''}>오른쪽</option></select></label><label class="field">세로 기준<select id="site-edge"><option value="top-0">위</option><option value="bottom-0" ${bottom?'selected':''}>아래</option></select></label></div>
        <div class="field-row">${field('x','가로 이동 (px)',x)}${field('y','세로 이동 (px)',y)}</div>
        <button type="button" class="wide" data-site-action="place">위치 적용</button><p class="field-help">가장자리에서는 안쪽으로, 가운데에서는 오른쪽으로 이동해요. 반대 방향은 음수를 쓰세요.</p>`);
    }
    const bar=progressFor(el);
    if(bar){
      const pct=bar.style.width.endsWith('%')?parseFloat(bar.style.width):'';
      return section('진행 막대',`<label class="field">진행률 (%)<input type="number" id="site-percent" value="${pct}" min="0" max="100" required></label><button type="button" class="wide" data-site-action="percent">진행률 적용</button>`);
    }
    if(el.matches('p[data-arca-note]')&&[...el.children].every(n=>n.localName==='br'))return section('기존 노트','<button type="button" class="wide" data-site-action="upgrade">한 번 클릭으로 선택하도록 변경</button>');
    if(el.closest('span.user-select-all'))return '<p class="field-help">게시 예상에서 첫 줄을 한 번 클릭한 뒤 Ctrl+C로 복사해 보세요. 옵션이나 창 너비를 바꾸면 다시 선택하세요.</p>';
    if(el.closest('[data-arca-pair]'))return '<p class="field-help">흐림 문구와 접기 안 문구를 함께 수정해요. 효과는 게시 예상에서 확인하세요.</p>';
    return '';
  }
  function progressFor(el){
    const row=el.closest('span.progress')||el.closest('details')?.querySelector(':scope > span.progress');
    return row?.querySelector(':scope > span.progress-bar');
  }
  function siteAction(action){
    flush();if(!selected?.el||selectedIds.size!==1)return;
    const r=selected,el=r.el;
    let next,message;
    if(action==='place'&&el.matches('span.position-absolute')){
      if(!$('site-x').reportValidity()||!$('site-y').reportValidity())return;
      const side=$('site-side').value,edge=$('site-edge').value;
      const clone=el.cloneNode(false);
      clone.classList.remove('start-0','start-50','end-0','top-0','bottom-0','translate-middle-x');
      clone.classList.add(side,edge);
      if(side==='start-50')clone.classList.add('translate-middle-x');
      clone.style.removeProperty('margin');
      clone.style[side==='end-0'?'marginRight':'marginLeft']=$('site-x').valueAsNumber+'px';
      clone.style[edge==='bottom-0'?'marginBottom':'marginTop']=$('site-y').valueAsNumber+'px';
      next=C.patch(source,r.start,r.openEnd,C.openingWith(r,{class:clone.className,style:clone.style.cssText}));
      message='배치 위치 변경';
    }else if(action==='percent'){
      const bar=progressFor(el),record=model.byId.get(bar?.getAttribute(model.attr));
      if(!record||!$('site-percent').reportValidity())return;
      const clone=bar.cloneNode(false),amount=$('site-percent').valueAsNumber+'%';
      clone.style.width=amount;
      next=C.patch(source,record.start,record.openEnd,C.openingWith(record,{style:clone.style.cssText}));
      const label=bar.parentElement.previousElementSibling,caption=model.byId.get(label?.getAttribute(model.attr));
      if(caption&&caption.end<=record.start&&!label.children.length&&/^진행률 \d+%$/.test(label.textContent))
        next=C.patch(next,caption.openEnd,caption.closeStart,'진행률 '+amount);
      message='진행률 변경';
    }else if(action==='upgrade'&&el.matches('p[data-arca-note]')&&!r.implicit){
      const clone=el.cloneNode(false);
      clone.removeAttribute(model.attr);clone.removeAttribute('data-arca-note');
      clone.classList.add('user-select-all');clone.style.display='block';
      const start=clone.outerHTML.replace(/<\/p>$/,'').replace(/^<p\b/,'<span');
      next=C.patch(source,r.start,r.end,start+source.slice(r.openEnd,r.closeStart)+'</span>');
      message='복사용 노트 선택 방식 변경';
    }else return;
    if(next===source)return;
    backup(message+' 전');commit(next,message,'command',r.start,0,selectionState());
  }
  function noteEdit(r,text){
    if(r.el.hasAttribute('data-arca-caption')){
      const tag=C.openingWith(r,{'data-arca-caption':'manual'});
      return C.patch(source,r.start,r.closeStart,tag+text);
    }
    const group=r.el.closest('[data-arca-pair="hint"]');
    const pair=group?[...group.querySelectorAll(':scope > span.user-recent > span.emoticon.blur, :scope > details > div')]:[];
    const targets=pair.length===2&&pair.includes(r.el)&&pair.every(n=>!n.children.length&&n.textContent===r.el.textContent)
      ?pair.map(n=>model.byId.get(n.getAttribute(model.attr))).filter(Boolean):[r];
    return targets.sort((a,b)=>b.start-a.start).reduce((s,item)=>C.patch(s,item.openEnd,item.closeStart,text),source);
  }
  function renderInspector(){
    if(!selected?.el)return;const el=selected.el,st=el.style,tag=selected.tag;
    const expanded=new Map([...$('inspectorFields').querySelectorAll('details')].map(section=>[section.querySelector('summary')?.textContent,section.open]));
    if(selectedIds.size>1){renderBatchInspector();return;}
    $('selectedTag').textContent='<'+tag+'>';$('selectedLabel').textContent=C.label(selected);
    if(C.isStoredPhoto(el)){
      $('inspectorFields').innerHTML='<p class="field-help">배경에 연결된 보관용 원본입니다. 주소를 변경하려면 원본 코드에서 배경과 img의 주소를 함께 바꾸세요.</p>';
      $('innerHtml').value='';$('innerHtml').disabled=true;$('applyInner').disabled=true;return;
    }
    const live=frameReady&&renderedModel===model?frame.contentDocument.querySelector(`[${model.attr}="${selected.id}"]`):null;
    let html=(D.kind(el)?D.panel(selected,live)+L.panel():L.panel()+D.panel(selected,live))+window.ArcaVisual.spacing(selected,model,live)+window.ArcaVisual.fontPanel(selected,live);
    const note=(el.matches('p[data-arca-note]')||el.matches('span.user-select-all')||el.matches('span.user-select-all > span,span.user-select-all > details > div'))&&[...el.childNodes].every(n=>n.nodeType===3||n.localName==='br');
    if(note){
      const value=[...el.childNodes].map(n=>n.localName==='br'?'\n':n.textContent).join('');
      html=`<label class="field">복사용 본문<textarea id="textValue" data-text="note" rows="6">${e(value).replace(/^\n/,'\n\n')}</textarea><span class="field-help">엔터로 줄을 나눠요. 제목과 안내는 본문에 포함되지 않아요.</span></label>`+html;
    }else if(!C.VOID.has(tag)&&!['video','iframe'].includes(tag)&&!el.hasAttribute('data-arca-board')&&!D.kind(el)&&el.children.length===0)html=`<label class="field">내용<textarea id="textValue" data-text="true" rows="3">${e(el.textContent)}</textarea><span class="field-help">입력하면 코드와 미리보기에 바로 반영돼요.</span></label>${['▶','◀','▲','▼'].includes(el.textContent.trim())?'<div class="design-buttons">'+['◀','▲','▼','▶'].map(x=>`<button type="button" data-symbol="${x}" aria-label="삼각형 ${x} 방향">${x}</button>`).join('')+'</div>':''}`+html;
    else if(!C.VOID.has(tag))html+='<p class="muted">안쪽 글자를 바꾸려면 해당 문장을 선택하세요.<br>이 요소 전체는 아래 ‘내부 HTML’에서 편집해요.</p>';
    if(tag==='img')html+=`<div class="inspector-image"><img id="selectedImageThumb" alt="선택 이미지 미리보기"><span id="selectedImageState" class="muted">주소를 확인하는 중…</span><button id="enlargeSelectedImage" class="wide">이미지 크게 보기</button></div>`+(A.idOf(el.getAttribute('src'))?field('게시용 주소','data-arca-publish',el.getAttribute('data-arca-publish'),'text','원본으로 미리봐요. 이 주소는 게시용 HTML에 들어가요.'):field('이미지 주소','src',el.getAttribute('src'),'text','https:// 또는 //로 시작하는 이미지 주소를 넣어주세요.'))+field('이미지 설명','alt',el.getAttribute('alt'));
    if(tag==='img'&&!C.isStoredPhoto(el)&&!el.hasAttribute('data-arca-item')){
      const legacy=el.getAttribute('data-arca-image-frame')==='paste'||(el.getAttribute('data-arca-image-frame')==='true'&&st.objectFit==='cover'&&st.borderRadius==='50%');
      html+='<label class="field">사진 내보내기<select data-attr="data-arca-image-frame"><option value="html">HTML 모드 · 사진 장식 유지</option><option value="paste" '+(legacy?'selected':'')+'>일반 붙여넣기 · 액자로 옮기기</option></select><span class="field-help">HTML 모드에서는 사진에 모서리와 그림자를 유지해요. 원본 비율을 바꾸는 자르기는 편집 미리보기 전용이에요.</span></label>';
    }
    if(tag==='a')html+=field('링크 주소','href',el.getAttribute('href'),'text')+`<label class="check-row"><input type="checkbox" data-check="target" ${el.target==='_blank'?'checked':''}>새 탭에서 열기</label>`;
    if((tag==='video'||tag==='iframe')&&!media.clipFor(el))html=field('미디어 주소','src',el.getAttribute('src'),'url')+html;
    if(tag==='video'&&!media.clipFor(el))html+=field('대표 이미지 주소','poster',el.getAttribute('poster'),'text')+
      '<label class="check-row"><input type="checkbox" data-media-flag="controls" '+(el.hasAttribute('controls')?'checked':'')+'>재생 조작부 표시</label>'+`<label class="check-row"><input type="checkbox" data-media-flag="loop" ${el.hasAttribute('loop')?'checked':''}>반복 재생</label><label class="check-row"><input type="checkbox" data-media-flag="muted" ${el.hasAttribute('muted')?'checked':''}>처음에는 음소거</label><p class="field-help">같은 글에 업로드한 영상의 전체 주소를 넣고 재생 조작부를 유지하세요. 직접 재생하고 소리가 필요하면 음소거를 해제하세요. 저장 후 반복 재생되거나 포스터 대신 첫 프레임이 보일 수 있어요. ${productionTarget==='shared'?'앱에서는 본문 크기로도 확인하세요.':'PC에서 조작부와 자막을 확인하세요.'}</p>`;
    if(tag==='details')html+=`<label class="check-row"><input type="checkbox" data-check="open" ${el.hasAttribute('open')?'checked':''}>원본에서 펼쳐 놓기</label><p class="field-help">게시 후에는 닫힌 상태로 시작할 수 있어요.</p>`;
    html+=`<details open class="inspector-section"><summary>글자 · 색상</summary><div class="field-row">${styleField('글자 크기','font-size',st.fontSize,'15px')}${styleField('줄 간격','line-height',st.lineHeight,'1.8')}</div><div class="field-row"><label class="field">정렬<select data-style="text-align"><option value="">상속</option>${['left','center','right','justify'].map((x,i)=>`<option value="${x}" ${st.textAlign===x?'selected':''}>${['왼쪽','가운데','오른쪽','양쪽'][i]}</option>`).join('')}</select></label>${styleField('글자 두께','font-weight',st.fontWeight,'400 / 700')}</div>${colorField('글자색','color',window.ArcaDark.inkColor(el)||st.color)}${colorField('배경색','background-color',st.backgroundColor)}${styleField('배경 · 그라데이션','background',st.background,'linear-gradient(…)')}<div class="swatches" aria-label="추천 배경색">${['#8888CC','#DDAACC','#CCAA88','#BB6688'].map(c=>`<button style="background:${c}" data-swatch="${c}" title="배경색 ${c}" aria-label="배경색 ${c}"></button>`).join('')}</div></details>`;
    html+=`<details open class="inspector-section"><summary>크기 · 여백</summary><div class="field-row">${styleField('너비','width',st.width,'100%')}${styleField('최대 너비','max-width',st.maxWidth,'900px')}${styleField('높이','height',st.height,'auto')}${styleField('둥근 모서리','border-radius',st.borderRadius,'8px')}</div>${styleField('안쪽 여백','padding',st.padding,'20px / 20px 24px')}${styleField('바깥 여백','margin',st.margin,'20px 24px')}${styleField('테두리','border',st.border,'1px solid #000000')}${styleField('그림자','box-shadow',st.boxShadow,'0 4px 16px rgba(0,0,0,0.1)')}</details>`;
    if(['td','th'].includes(tag))html+=`<div class="field-row">${field('가로 칸 수','colspan',el.getAttribute('colspan'),'number')}${field('세로 칸 수','rowspan',el.getAttribute('rowspan'),'number')}</div>`;
    // Keep the common text controls above geometry and advanced CSS fields.
    html=html.replace(/<details open class="(inspector-section(?: quick-font| quick-spacing)?)">/g,'<details class="$1">');
    const contentEnd=html.indexOf('</label>');
    if((note||html.startsWith('<label class="field">내용'))&&contentEnd>=0)html=html.slice(0,contentEnd+8)+E.textPanel(selected,live)+html.slice(contentEnd+8);
    else html=E.textPanel(selected,live)+html;
    if(tag==='td'||tag==='th'){
      const options=mergeOptions(el);
      html=`<details open class="inspector-section"><summary>표 칸 합치기</summary>
        <div class="field-row"><button type="button" data-merge="right" ${options.right?'':'disabled'}>오른쪽과 합치기</button><button type="button" data-merge="down" ${options.down?'':'disabled'}>아래와 합치기</button></div>
        <p class="field-help">같은 표 구역에서 맞닿은 변의 길이가 같은 칸끼리 합쳐요. 두 내용은 줄로 나누고 선택한 칸의 서식을 써요.</p></details>`+html;
    }
    $('inspectorFields').innerHTML=media.inspect(el)+sitePanel(el)+E.foldPanel(selected,model)+window.ArcaVisual.imagePanel(selected)+window.ArcaVisual.surfacePanel(selected,live)+window.ArcaEffects.panel(selected)+html;$('innerHtml').value=source.slice(selected.openEnd,selected.closeStart);$('innerHtml').disabled=C.VOID.has(tag);$('applyInner').disabled=C.VOID.has(tag);
    if(tag==='img'&&st.borderRadius==='50%'){
      const note=document.createElement('p');note.className='field-help';
      note.textContent=el.hasAttribute('data-arca-image-frame')?'원형 자르기는 편집 미리보기용이에요. 게시용 HTML에는 원본 비율의 사진이 들어가요.':'기존 원형 이미지의 자르기는 아카라이브에 붙여넣으면 달라질 수 있어요.';
      $('inspectorFields').prepend(note);
    }
    for(const section of $('inspectorFields').querySelectorAll('details')){const key=section.querySelector('summary')?.textContent;if(expanded.has(key))section.open=expanded.get(key);}
    if(tag==='img')refreshImageInspector();
  }
  function renderBatchInspector(){
    const records=selectedRecords();
    $('selectedTag').textContent=records.length+'개 선택';$('selectedLabel').textContent='글씨체 · 크기 · 간격 · 색상 변경';
    const fields=[['글자색','color'],['배경색','background-color']].map(([label,prop])=>{
      const values=records.map(r=>(prop==='color'&&window.ArcaDark.inkColor(r.el))||r.el.style.getPropertyValue(prop)),mixed=new Set(values).size>1;
      return colorField(label,prop,mixed?'':values[0]).replace('placeholder="#000000 / transparent"',`placeholder="${mixed?'서로 다른 색상':'#000000 / transparent'}"`);
    }).join('');
    $('inspectorFields').innerHTML=`<p class="muted">선택한 ${records.length}개 요소에 함께 적용해요.<br>Ctrl+클릭으로 추가·해제할 수 있어요. Mac은 ⌘+클릭.</p><details open class="inspector-section"><summary>색상 일괄 변경</summary>${fields}<div class="swatches" aria-label="추천 배경색">${['#8888CC','#DDAACC','#CCAA88','#BB6688'].map(c=>`<button style="background:${c}" data-swatch="${c}" title="배경색 ${c}" aria-label="배경색 ${c}"></button>`).join('')}</div></details><button id="clearSelection" class="wide">선택 모두 해제</button>`;
    $('clearSelection').onclick=()=>select(null);
    $('inspectorFields').insertAdjacentHTML('afterbegin','<button type="button" class="wide danger-text" data-delete-selection>선택한 요소 삭제 · Delete</button>');
    $('inspectorFields').insertAdjacentHTML('afterbegin',L.panel()+batchTypographyPanel(records)+window.ArcaVisual.fontPanel(records[0],null,true));
  }
  const batchTypographySpecs=[
    {prop:'font-size',label:'글씨 크기 (px)',unit:'px',min:0,example:'예: 16'},
    {prop:'line-height',label:'줄 간격 (배)',unit:'',min:0,example:'예: 1.7'},
    {prop:'letter-spacing',label:'자간 (px)',unit:'px',example:'예: -0.2'},
    {prop:'font-weight',label:'글자 두께',options:[['100','100 · 매우 얇게'],['200','200'],['300','300 · 얇게'],['400','400 · 보통'],['500','500'],['600','600'],['700','700 · 굵게'],['800','800'],['900','900 · 매우 굵게']]},
    {prop:'text-align',label:'정렬',options:[['left','왼쪽'],['center','가운데'],['right','오른쪽'],['justify','양쪽']]}
  ];
  function batchTypographyPanel(records){
    const fields=batchTypographySpecs.map(spec=>{
      const values=records.map(r=>r.el.style.getPropertyValue(spec.prop)),mixed=new Set(values).size>1;
      const current=mixed?'여러 값':values[0]||'상속·기본값';
      const input=spec.options?`<select data-batch-typography="${spec.prop}"><option value="">변경 안 함</option>${spec.options.map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select>`:`<input type="number" step="any" ${spec.min===undefined?'':`min="${spec.min}"`} data-batch-typography="${spec.prop}" placeholder="${mixed?'여러 값':spec.example}">`;
      return `<label class="field">${spec.label}${input}<span class="field-help">현재: ${e(current)}</span></label>`;
    }).join('');
    return `<details open class="inspector-section batch-typography"><summary>글자 모양 일괄 변경</summary><p class="field-help">바꿀 항목만 입력하세요. <b>빈칸은 기존 값을 유지</b>해요.</p><div class="field-row">${fields}</div><label class="check-row"><input id="batchTextDescendants" type="checkbox" checked>선택 구역 안의 글자까지 함께 변경</label><button type="button" data-apply-typography class="wide">선택한 ${records.length}개에 글자 모양 적용</button></details>`;
  }
  function applyBatchTypography(){
    const properties={},descendants=$('batchTextDescendants').checked;
    for(const spec of batchTypographySpecs){
      const input=$('inspectorFields').querySelector(`[data-batch-typography="${spec.prop}"]`),value=input.value.trim();
      if(!input.checkValidity()){toast(spec.label+' 값을 확인해 주세요.');input.reportValidity();return;}
      if(!value)continue;
      if(spec.options){if(!spec.options.some(([option])=>option===value))return;properties[spec.prop]=value;}
      else {const number=Number(value);if(!Number.isFinite(number)){toast(spec.label+' 값을 확인해 주세요.');return;}properties[spec.prop]=number+spec.unit;}
    }
    if(!Object.keys(properties).length){toast('바꿀 글씨 크기나 간격 등을 입력해 주세요.');return;}
    flush();const roots=selectedRecords();if(roots.length<2)return;
    const records=descendants?model.records.filter(r=>r.el&&roots.some(root=>root.el===r.el||root.el.contains(r.el))):roots;
    editVisualStyles(records,properties,`${roots.length}개 요소 · 글자 모양 일괄 변경`,'command',0);
  }
  function setVisualProperties(rec,clone,properties){
    for(const [prop,value] of Object.entries(window.ArcaDark.adaptStyles(rec.el,properties))){
      if(value)clone.style.setProperty(prop,value,clone.style.getPropertyPriority(prop));
      else clone.style.removeProperty(prop);
      if(rec.tag==='img'&&(prop==='width'||prop==='height'))clone.removeAttribute(prop);
    }
  }
  function editVisualStyles(records,properties,message,kind,delay=100){
    const edits=[];
    for(const r of records){
      if(C.isStoredPhoto(r.el))continue;
      const el=r.el.cloneNode(false);
      setVisualProperties(r,el,L.adaptStyles(r,properties));
      const frameEdit=r.tag==='img'&&Object.keys(properties).some(isImageFrameStyle);
      if(el.getAttribute('style')!==r.el.getAttribute('style')||el.getAttribute('width')!==r.el.getAttribute('width')||el.getAttribute('height')!==r.el.getAttribute('height')||(frameEdit&&!r.el.hasAttribute('data-arca-image-frame'))){
        const attrs={style:el.getAttribute('style')};
        if(frameEdit){
          attrs['data-arca-image-frame']=r.el.getAttribute('data-arca-image-frame')||'true';
          for(const axis of ['width','height'])if(axis in properties)attrs[axis]=null;
        }
        edits.push({r,html:C.openingWith(r,attrs)});
      }
    }
    if(!edits.length)return;
    let next=source;
    for(const {r,html} of edits.sort((a,b)=>b.r.start-a.r.start))next=C.patch(next,r.start,r.openEnd,html);
    if(kind==='command'||kind!==lastEditKind||Date.now()-historyTime>800)backup(message+' 전');
    commit(next,message,kind,null,delay,selectionState());
  }
  function easyTextChange(input,report=false){
    const value=input.value.trim(),prop=input.dataset.easyStyle;
    if(!value)return;
    let properties;
    if(input.hasAttribute('data-easy-font')){const font=window.ArcaVisual.fontChoice(value);if(!font)return;properties={'font-family':font[2]};}
    else {
      if(input.type==='number'&&(!input.checkValidity()||!Number.isFinite(Number(value)))){if(report)input.reportValidity();return;}
      const css=value+(input.dataset.unit||'');
      if(!CSS.supports(prop,css)){if(report)toast('색상이나 숫자 형식을 확인해 주세요.');return;}
      properties={[prop]:css};
    }
    flush();if(!selected||selectedIds.size!==1)return;
    editVisualStyles([selected],properties,'글자 모양 변경','easy-'+(prop||'font'),100);
    // Color picker and hex field must show the same value without replacing the focused field.
    if(prop==='color')for(const other of $('inspectorFields').querySelectorAll('[data-easy-style="color"]'))if(other!==input)other.value=value;
  }
  function buildFoldTitle(){
    flush();const root=E.summary(selected);if(!root)return;
    const id=root.getAttribute(model.attr);
    showModal('번호·두 줄 접기 제목','<p>접기 제목 부분을 바꿔요. 안쪽 내용은 그대로 유지돼요.</p>'+[['number','번호','1'],['title','제목',root.textContent.trim()],['subtitle','설명',''],['arrow','화살표','⌵']].map(([key,label,value])=>`<label class="field">${label}<input id="fold-${key}" value="${e(value)}"></label>`).join('')+'<button id="applyFoldTitle" class="primary wide">두 줄 제목 만들기</button>');
    $('applyFoldTitle').onclick=()=>{
      const r=model.byId.get(id);if(!r)return;
      const values=Object.fromEntries(['number','title','subtitle','arrow'].map(key=>[key,$('fold-'+key).value]));
      const el=r.el.cloneNode(false);el.style.display='block';el.style.listStyle='none';el.style.padding='20px 40px';el.style.fontWeight='400';
      const opening=C.openingWith(r,{'data-arca-fold-title':'true',style:el.getAttribute('style')});
      backup('접기 제목 나누기 전');closeModal();
      commit(C.patch(source,r.start,r.closeStart,opening+E.foldContent(values)),'접기 제목 · 번호와 두 줄로 배치','command',r.start,0);
    };
  }
  function designChange(input){
    flush();if(!selected||selectedIds.size!==1)return;
    const live=frame.contentDocument?.querySelector(`[${model.attr}="${selected.id}"]`);
    let styles={},message='모양 변경';
    if(input.hasAttribute('data-design-angle')){
      if(input.value.trim()===''||!Number.isFinite(Number(input.value)))return;
      styles=D.rotationStyles(selected,live,Number(input.value));message='회전 변경';
    }else if(input.dataset.designProp){
      if(input.value.trim()===''||!Number.isFinite(Number(input.value))||Number(input.value)<0)return;
      const prop=input.dataset.designProp;styles[prop]=Number(input.value)+'px';
      if(prop==='border-width'&&Number(input.value)>0&&(!selected.el.style.borderStyle||selected.el.style.borderStyle==='none'))styles['border-style']='solid';
      if(prop==='width'||prop==='height'){
        const circle=/^1(?:\s*\/\s*1)?$/.test(selected.el.style.aspectRatio)&&selected.el.style.borderRadius==='50%';
        if(circle){styles.width=Number(input.value)+'px';styles.height='auto';}else styles['aspect-ratio']='auto';
        if(live&&getComputedStyle(live).display==='inline'&&selected.tag!=='img')styles.display='inline-block';
      }
    }else if(input.hasAttribute('data-design-border')){
      styles['border-style']=input.value;
      if(input.value!=='none'&&!(parseFloat(selected.el.style.borderWidth)>0))styles['border-width']='1px';
    }else{
      styles['border-color']=input.dataset.borderColor||input.value;
      if(!selected.el.style.borderStyle||selected.el.style.borderStyle==='none')styles['border-style']='solid';
      if(!(parseFloat(selected.el.style.borderWidth)>0))styles['border-width']='1px';
    }
    editVisualStyles([selected],styles,message,'command',0);
  }
  function duplicateRecord(r){
    if(!r||!C.canPlace(model,{tag:r.tag,el:r.el,start:-2,end:-1},r,'after')){toast('이 요소만 복제할 수 없는 위치예요. 상위 구역을 선택해 주세요.');return;}
    const end=D.duplicateEnd(source,r);
    if(end===null){toast('접기의 닫는 태그 </details>를 먼저 확인해 주세요.');return;}
    const clone=r.el.cloneNode(true),nodes=[clone,...clone.querySelectorAll('*')];
    const used=new Set([...model.doc.querySelectorAll('[id]')].map(el=>el.id)),ids=new Map();
    for(const el of nodes){
      el.removeAttribute(model.attr);
      if(el.id){const original=el.id;let i=2,next=original+'-copy';while(used.has(next))next=original+'-copy-'+i++;used.add(next);ids.set(original,next);el.id=next;}
    }
    for(const el of nodes){
      for(const attr of ['for','aria-labelledby','aria-describedby','aria-controls','headers'])if(el.hasAttribute(attr))el.setAttribute(attr,el.getAttribute(attr).split(/\s+/).map(id=>ids.get(id)||id).join(' '));
      const href=el.getAttribute('href');if(href?.startsWith('#')&&ids.has(href.slice(1)))el.setAttribute('href','#'+ids.get(href.slice(1)));
    }
    backup('블록 복제 전');commit(C.patch(source,end,end,'\n'+clone.outerHTML),r.tag==='details'?'접기 전체 복제 · 제목과 내용 포함':'요소 복제','command',end+1+(clone.hasAttribute('data-arca-anchor')?clone.outerHTML.indexOf('>')+1:0));
    highlight(true);
  }
  function quickSpacing(input){
    const prop=input.dataset.quickStyle,n=Number(input.value);
    if(input.value===''||!Number.isFinite(n)||(!prop.startsWith('margin')&&n<0))return;
    flush();if(!selected||selectedIds.size!==1)return;
    for(const peer of $('inspectorFields').querySelectorAll(`[data-quick-style="${prop}"]`))if(peer!==input){if(peer.type==='range'){peer.max=Math.max(Number(peer.max),n);peer.min=Math.min(Number(peer.min),n);}peer.value=n;}
    editVisualStyles([selected],{[prop]:n+(prop==='line-height'?'':'px')},'세로 간격 조절','spacing:'+selected.id+':'+prop);
  }
  function applyFont(){
    const choice=window.ArcaVisual.fontChoice($('quickFont').value,$('customFontName').value),descendants=$('fontDescendants').checked;
    if(!choice){toast($('quickFont').value==='custom'?'설치된 글꼴 이름을 입력해 주세요.':'먼저 글씨체를 선택해 주세요.');return;}
    flush();const roots=selectedRecords();
    const records=descendants?model.records.filter(r=>r.el&&roots.some(root=>root.el===r.el||root.el.contains(r.el))):roots;
    editVisualStyles(records,{'font-family':choice[2]},'선택 구역 글씨체 변경','command');
    toast(choice[1]+' 글씨체를 적용했어요.');
  }
  function previewFontChoice(){
    $('customFontField').hidden=$('quickFont').value!=='custom';
    const font=window.ArcaVisual.fontChoice($('quickFont').value,$('customFontName').value);
    $('fontSample').style.fontFamily=font?font[2]:'inherit';
  }
  function updateBatchColor(input){
    const prop=input.dataset.style;if(!['color','background-color'].includes(prop))return;
    const value=input.value.trim(),probe=document.createElement('span');
    if(value){probe.style.setProperty(prop,value);if(!probe.style.getPropertyValue(prop)){toast('올바른 색상 값을 입력해 주세요.');return;}}
    const records=selectedRecords(),selection=selectionState(),edits=[];
    for(const r of records){
      const el=r.el.cloneNode(false),before=el.getAttribute('style');
      setVisualProperties(r,el,{[prop]:value});
      if(prop==='color'&&el.style.getPropertyValue('-webkit-text-fill-color')){
        el.style.setProperty('-webkit-text-fill-color',el.style.color,el.style.getPropertyPriority('-webkit-text-fill-color'));
      }
      if(el.getAttribute('style')!==before)edits.push({r,html:C.openingWith(r,{style:el.getAttribute('style')||null})});
    }
    if(!edits.length)return;
    let next=source;
    // Opening tags are disjoint even when both a parent and its child are selected.
    for(const {r,html} of edits.sort((a,b)=>b.r.start-a.r.start))next=C.patch(next,r.start,r.openEnd,html);
    const kind='batch-color:'+prop+':'+selection.ids.join(',');
    if(kind!==lastEditKind||Date.now()-historyTime>800)backup('색상 일괄 변경 전');
    commit(next,`${records.length}개 요소 · ${prop==='color'?'글자색':'배경색'} 일괄 변경`,kind,null,0,selection);
    for(const field of $('inspectorFields').querySelectorAll(`[data-style="${prop}"]`)){
      if(field===document.activeElement)continue;
      if(field.type!=='color'||/^#[\da-f]{6}$/i.test(value))field.value=value;
      if(field.type!=='color')field.placeholder='#000000 / transparent';
    }
  }
  function refreshImageInspector(){
      if(!selected?.el||!$('selectedImageThumb'))return;
      const el=selected.el,url=localData(el.getAttribute('src'))||C.arcaPath(el.getAttribute('src'))||C.normalizeUrl(el.getAttribute('src')),thumb=$('selectedImageThumb'),status=$('selectedImageState'),expiry=C.expiryInfo(url);
      if(thumb.dataset.loadedUrl===url)return;thumb.dataset.loadedUrl=url;thumb.hidden=false;status.textContent='불러오는 중…';
      thumb.onload=()=>{status.textContent=`${thumb.naturalWidth} × ${thumb.naturalHeight}px`+(expiry?.expired?' · 주소의 만료 시각 지남':'');};
      thumb.onerror=()=>{thumb.hidden=true;status.textContent='불러오지 못했어요 · 만료/접근 제한/주소 확인';};
      thumb.referrerPolicy='no-referrer';
      if(url&&(C.safeUrl(url,'media')||A.validData(url)))thumb.src=url;else{thumb.hidden=true;status.textContent='이미지 주소를 넣어주세요.';}
      $('enlargeSelectedImage').onclick=()=>imageViewer(url,el.getAttribute('alt')||'이미지');
  }
  // Work within a row group. Track occupied columns so earlier rowspans
  // never cause a vertical merge with the wrong neighbour.
  function mergeOptions(cell){
    const group=cell.parentElement?.parentElement;
    if(!group?.matches('thead,tbody,tfoot'))return {};
    const occupied=[],slots=[];
    let current;
    for(const [y,row] of Array.from(group.rows).entries()){
      let x=0;
      for(const node of row.cells){
        while(occupied[x]>y)x++;
        const w=node.colSpan,h=node.rowSpan||group.rows.length-y;
        if(x+w>1000||y+h>group.rows.length)return {};
        for(let i=x;i<x+w;i++){
          if(occupied[i]>y)return {};
          occupied[i]=y+h;
        }
        const rec=model.byId.get(node.getAttribute(model.attr));
        if(!rec||rec.implicit)return {};
        const slot={x,y,w,h,rec};
        slots.push(slot);
        if(node===cell)current=slot;
        x+=w;
      }
    }
    if(!current)return {};
    const {x,y,w,h}=current;
    return {current,
      right:slots.find(s=>s.x===x+w&&s.y===y&&s.h===h),
      down:slots.find(s=>s.x===x&&s.y===y+h&&s.w===w)};
  }
  function mergeCells(direction){
    flush();
    if(selectedIds.size!==1||!selected?.el.matches('td,th'))return;
    const options=mergeOptions(selected.el),other=options[direction];
    if(!other||other.rec.start<selected.end)return;
    const attrs=direction==='right'?{colspan:options.current.w+other.w}:{rowspan:options.current.h+other.h};
    const left=source.slice(selected.openEnd,selected.closeStart);
    const right=source.slice(other.rec.openEnd,other.rec.closeStart);
    const merged=C.openingWith(selected,attrs)+left+(left.trim()&&right.trim()?'<br>':'')+right;
    const next=C.patch(source,other.rec.start,other.rec.end,'');
    backup('표 칸 합치기 전');
    commit(C.patch(next,selected.start,selected.closeStart,merged),'표 칸 합치기 · Ctrl Z로 되돌리기','command',selected.start);
  }
  function updateProperty(input){
    flush();if(!selected)return;if(selectedIds.size>1){updateBatchColor(input);return;}const r=selected;let attrs={},next;
    if(input.dataset.text){
      const text=e(input.value);
      next=noteEdit(r,input.dataset.text==='note'?text.replace(/\r?\n/g,'<br>'):text);commit(next,`${r.tag} 내용 변경`,'text:'+r.start,r.start,120);return;}
    if(input.dataset.attr)attrs[input.dataset.attr]=input.value;
    if(input.dataset.check){const a=input.dataset.check;attrs[a]=input.checked?(a==='target'?'_blank':'open'):null;}
    if(input.dataset.style){
      const prop=input.dataset.style,value=input.value.trim(),el=r.el.cloneNode(false);
      if(value&&!CSS.supports(prop,value)){toast('CSS 값을 확인해 주세요. 크기에는 px 또는 %가 필요해요.');return;}
      setVisualProperties(r,el,{[prop]:value});
      attrs.style=el.getAttribute('style')||null;
      if(r.tag==='img'&&isImageFrameStyle(prop)){
        attrs['data-arca-image-frame']=r.el.getAttribute('data-arca-image-frame')||'true';
        if(['width','height'].includes(prop))attrs[prop]=null;
      }
    }
    if(r.tag==='img'&&['src','data-arca-publish'].includes(input.dataset.attr)&&r.el.getAttribute(input.dataset.attr)!==input.value){
      attrs['data-originalurl']=null;attrs.srcset=null;
    }
    const edits=[{start:r.start,end:r.openEnd,html:C.openingWith(r,attrs)}];
    if(r.tag==='img'&&'alt' in attrs)edits.push(C.captionEdit(model,r,attrs.alt));
    const update=C.applyImageEdits(model,edits,r.start);
    commit(update.source,`${r.tag} · ${input.dataset.style||input.dataset.attr||input.dataset.check} 변경`,'property:'+r.id,update.offset,edits[1]?0:100);
  }
  function isImageFrameStyle(prop){return /^(?:text-align|display|box-shadow|width|max-width|height|aspect-ratio|object-fit|object-position|(?:border|margin|padding)(?:-.+)?)$/.test(prop);}
  function renderIssues(){
    $('productionTarget').value=productionTarget;
    $('targetNote').textContent=productionTarget==='pc'
      ?'PC 전용 · 앱에서만 생기는 주의는 생략해요. PC 라이트·다크와 편집기 저장 조건은 계속 검사해요.'
      :'공용 · PC 웹과 공식 앱의 라이트·다크에서 읽고 조작할 수 있는지 확인하세요.';
    $('issueCount').textContent=analysis.issues.length;
    $('issues').innerHTML=analysis.issues.length?analysis.issues.map((x,i)=>{
      const row=`<button class="issue ${x.level}" data-issue="${i}"><span class="issue-badge">${x.level==='error'?'차단':'주의'}</span><span>${e(x.message)}<small>${x.line}줄 · 누르면 원본 위치로 이동</small></span></button>`;
      if(!x.cover)return row;
      const label=x.cover.updated?'색 분리 + 보관 주소 적용':'그라데이션 분리';
      return `<div class="cover-repair">${row}<button type="button" class="primary" data-fix-cover="${i}" aria-label="${x.line}줄 · R-B로 변환 · ${label}">R-B로 변환 · ${label}</button><small>이 배경만 변경 · 실행 취소 가능</small></div>`;
    }).join(''):'<div class="success-message">✓ 차단 항목을 찾지 못했어요.<br><span class="muted">실제 게시 결과는 복사 후 확인하세요.</span></div>';
  }
  function setLeft(which){document.querySelectorAll('[data-left]').forEach(x=>{const on=x.dataset.left===which;x.classList.toggle('active',on);x.setAttribute('aria-selected',on);});$('treePanel').hidden=which!=='tree';$('libraryPanel').hidden=which!=='library';}
  function setRight(which){document.querySelectorAll('[data-right]').forEach(x=>{const on=x.dataset.right===which;x.classList.toggle('active',on);x.setAttribute('aria-selected',on);});$('propertiesPanel').hidden=which!=='properties';$('issuesPanel').hidden=which!=='issues';}
  function addHtml(html){flush();const mini=C.parse(html),root=mini.records.find(r=>r.el&&r.el.parentElement===mini.doc.body);if(root&&!C.canPlace(model,{tag:root.tag,el:root.el,start:-2,end:-1},selected,$('insertPosition').value)){toast('표·목록·링크 구조에 맞는 위치를 선택해 주세요. 상위 구역을 선택하면 넣을 수 있어요.');return false;}
    const point=C.insertionPoint(model,selected,$('insertPosition').value),block='\n'+html+'\n';commit(C.patch(source,point,point,block),'블록 추가','command',point+1);setRight('properties');highlight(true);}
  function performMove(from,to,position,drop=false){flush();const moving=model.byId.get(from),target=model.byId.get(to);if(!moving||!target||from===to)return;try{const slots=drop&&moving.tag==='img'&&moving.el.getAttribute('src')&&C.imageTarget(model,target);const change=slots?C.swapImages(model,moving,target):C.move(model,moving,target,position);commit(change.source,slots?'이미지 칸 이동 · 채워진 칸끼리는 교환':`${moving.tag} 위치 이동`,'command',change.offset);highlight(true);}catch(err){toast(err.message);}}
  function isTextInput(target){return !!target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])');}
  function deleteKey(ev){
    if(ev.key!=='Delete'||ev.ctrlKey||ev.metaKey||ev.altKey||ev.isComposing||mode!=='edit'||$('modal').open||isTextInput(ev.target)||!selectedIds.size)return;
    ev.preventDefault();deleteSelection();
  }
  function deleteSelection(){
    flush();const candidates=selectedRecords().map(r=>window.ArcaLayout.isItem(r.el)?model.byId.get(r.el.parentElement.getAttribute(model.attr)):r).filter(r=>r&&!['html','head','body'].includes(r.tag));
    const unique=[...new Map(candidates.map(r=>[r.id,r])).values()],roots=unique.filter(r=>!unique.some(p=>p!==r&&p.el.contains(r.el)));
    if(!roots.length)return;let next=source;
    const parent=roots.length===1?model.byId.get(roots[0].parentId):null;
    for(const r of roots.sort((a,b)=>b.start-a.start))next=C.patch(next,r.start,r.end,'');
    backup('선택 요소 삭제 전');commit(next,`${roots.length}개 삭제 · Ctrl Z로 되돌리기`,'command',parent?.start??null);if(!parent)select(null);
  }
  function operation(type){flush();if(type==='delete'){deleteSelection();return;}if(!selected||selectedIds.size>1)return;const r=selected;
    if(type==='outdent'){
      if(window.ArcaLayout.isItem(r.el)){toast('상위 구역을 선택하면 구역 전체를 밖으로 옮길 수 있어요.');return;}
      const parent=model.byId.get(r.parentId);if(!parent||['html','body'].includes(parent.tag)){toast('이미 가장 바깥에 있어요.');return;}
      performMove(r.id,parent.id,'after');return;
    }
    if(window.ArcaLayout.isItem(r.el)&&['up','down','parent'].includes(type)){L.action(type==='up'?'back':type==='down'?'front':'parent');return;}
    if(type==='parent'){select(model.byId.get(r.parentId),{scrollPreview:true});return;}
    if(type==='duplicate'){duplicateRecord(window.ArcaLayout.isItem(r.el)?model.byId.get(r.el.parentElement.getAttribute(model.attr)):r);return;}
    const siblings=model.records.filter(x=>x.el&&x.parentId===r.parentId&&!['head'].includes(x.tag));const i=siblings.indexOf(r),target=type==='up'?siblings[i-1]:siblings[i+1];if(target)performMove(r.id,target.id,type==='up'?'before':'after');else toast('더 이동할 수 없는 위치예요.');
  }
  function history(direction){flush();const from=direction==='undo'?undo:redo,to=direction==='undo'?redo:undo;if(!from.length)return;to.push({html:source,offset:selected?.start??0,selection:selectionState()});const entry=from.pop();source=entry.html;lastEditKind='';sync(entry.offset,entry.selection,true);scheduleSave();$('changeSummary').textContent=direction==='undo'?'이전 상태로 되돌렸어요':'다시 적용했어요';}
  function download(text,type,name){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name.replace(/[<>:"/\\|?*]/g,'_');a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
  async function copy(text){try{await navigator.clipboard.writeText(text);toast('복사했어요.');}catch(_){const t=document.createElement('textarea');t.value=text;t.style.cssText='position:fixed;left:-10000px';($('modal').open?$('modal'):document.body).append(t);t.select();const ok=document.execCommand('copy');t.remove();toast(ok?'복사했어요.':'복사가 차단됐어요. 코드 입력칸에서 직접 복사해 주세요.');}}
  function replaceDocument(html,name,reason,batch=null,target='shared'){flush();backup(reason);productionTarget=targetOf(target);uploadBatch=U.readBatch(batch);filename=name||filename;selected=null;selectedIds.clear();collapsed.clear();previewView=null;renderedModel=null;frameReady=false;pendingPreviewScroll=false;const unchanged=html===source;commit(html,reason,'command',null);if(unchanged)sync();selected=null;selectedIds.clear();selectionUi(false);renderTree();closeModal();scheduleSave();}
  function readFile(accept,callback,maxMB=8){const input=$('fileInput');input.accept=accept;input.value='';input.onchange=async()=>{const file=input.files[0];if(!file)return;if(file.size>maxMB*1024*1024){toast(maxMB+'MB 이하 파일을 열어주세요.');return;}try{await callback(await file.text(),file.name);}catch(err){toast('파일을 읽지 못했어요: '+err.message);}};input.click();}
  function addComponent(type){
    flush();if(type==='music'){musicDialog();return;}
    if(type==='video'){videoDialog();return;}
    if(type==='photoBackground'){photoDialog();return;}
    if(window.ArcaPhotoBlocks.kinds.has(type)){
      window.ArcaPhotoBlocks.open(type,{showModal,closeModal,insert:addHtml,palette:$('palette').value});return;
    }
    if(type==='circleImage')toast('원형 자르기는 편집 미리보기용이에요. 게시용 사진은 원본 비율로 표시돼요.');
    const html=B.make(type,$('palette').value);
    if(!html.includes('data-arca-board')&&L.insert(html)){setRight('properties');return;}
    addHtml(html);
  }
  function photoDialog(){
    showModal('사진 배경 추가',`<p>같은 게시글에 올린 사진의 HTML에서 src 주소를 끝까지 복사하세요. 배경을 유지할 숨김 이미지도 함께 넣어요.</p>
      <label class="field">아카라이브 사진 주소 또는 img 태그<input id="photoUrl" placeholder="//ac.arca.live/…?expires=…&amp;key=…" autocomplete="off" spellcheck="false"></label>
      <label class="field">사진 위 제목<input id="photoTitle" value="사진 위 제목" maxlength="160"></label>
      <p id="photoNotice" class="muted" role="status">같은 글에 올린 사진인지는 직접 확인해 주세요. 주소가 만료되면 사진이 보이지 않을 수 있어요.</p>
      <div class="modal-actions"><button type="button" id="insertPhoto" class="primary">사진 배경 넣기</button></div>`);
    $('insertPhoto').onclick=()=>{
      let image;
      try{image=window.ArcaPhotoBlocks.read($('photoUrl').value,true);}catch{
        $('photoNotice').textContent='ac.arca.live 사진 주소를 expires와 key까지 넣어주세요.';
        $('photoUrl').focus();return;
      }
      const url=e(image.url),title=e($('photoTitle').value.trim())||'&nbsp;';
      const html=`<div style="max-width:860px;margin:0 auto;background:url('${url}') 50% 50% / cover no-repeat;">
  <div style="padding:220px 20px 32px;text-align:center;background:linear-gradient(to top,rgba(20,18,30,0.92),rgba(20,18,30,0.62) 32%,transparent 80%);">
    <div style="font-size:22px;font-weight:700;color:#fff;">${title}</div>
  </div>
  <div style="font-size:0;line-height:0;">${window.ArcaPhotoBlocks.photo(image,'','width:0px;height:0px;')}</div>
</div>`;
      if(addHtml(html)!==false)closeModal();
    };
  }
  const media=window.ArcaMedia;
  function videoDialog(root=null){
    const original=model;
    media.open({showModal,closeModal,apply:(clip,content)=>{
      if(original!==model)throw new Error('문서가 변경됐어요. 동영상 설정을 다시 열어 주세요.');
      if(clip){
        const rec=model.byId.get(clip.getAttribute(model.attr));
        if(!rec||rec.el!==clip)throw new Error('동영상을 다시 선택해 주세요.');
        backup('동영상 설정 전');
        commit(C.patch(source,rec.start,rec.end,content),'동영상 변경','command',rec.start);
        setRight('properties');return true;
      }
      const html='<div style="padding:6px;text-align:center;font-size:0;line-height:0;box-sizing:border-box;">'+content+'</div>';
      const prev=source;
      if(!L.insert(html))addHtml(html);
      setRight('properties');
      return source!==prev;
    }},root);
  }
  function musicDialog(){
    showModal('음악 추가','<p>음악이 담긴 HTTPS MP4 주소를 넣어 주세요. 영상 화면이 필요하면 동영상 버튼을 사용하세요.</p><label class="field">MP4 주소<input id="musicUrl" type="url" placeholder="https://…/음악.mp4"></label><label class="field">곡 제목<input id="musicTitle" value="나의 사운드트랙" maxlength="160"></label><label class="check-row"><input id="musicLoop" type="checkbox" checked>반복 재생</label><p id="musicError" role="alert"></p><div class="modal-actions"><button type="button" id="insertMusic" class="primary">음악 넣기</button></div>');
    $('insertMusic').onclick=()=>{
      const raw=$('musicUrl').value.trim().replace(/&amp;/gi,'&'),url=media.https(raw);
      if(!url){$('musicError').textContent='신뢰하는 HTTPS MP4 주소를 입력해 주세요.';return;}
      if(media.youtubeHost(new URL(url).hostname)){$('musicError').textContent='유튜브 링크는 동영상 버튼에서 넣어 주세요.';return;}
      const html=window.ArcaLayout.music(raw,$('musicTitle').value,$('musicLoop').checked,true);
      closeModal();if(!L.insert(html))addHtml(html);setRight('properties');
    };
  }
  function readBlocks(){try{const items=JSON.parse(localStorage.getItem(KEY+'-blocks')||'[]');return Array.isArray(items)?items.filter(x=>typeof x.name==='string'&&typeof x.html==='string').slice(0,20):[];}catch(_){return [];}}
  function renderSavedBlocks(){
    const blocks=readBlocks();$('savedBlocks').innerHTML=blocks.length?blocks.map((b,i)=>`<div class="saved-block-row"><button type="button" data-saved-block="${i}">${e(b.name)}</button><button type="button" data-remove-block="${i}" aria-label="${e(b.name)} 저장 목록에서 삭제">×</button></div>`).join(''):'<p class="field-help">디자인 구역이나 그룹을 선택해서 자주 쓰는 구성을 저장하세요.</p>';
  }
  function saveBlock(record){
    if(!record?.el)return;
    const clone=record.el.cloneNode(true);for(const el of [clone,...clone.querySelectorAll('*')])el.removeAttribute(model.attr);
    showModal('내 블록으로 저장','<label class="field">이름<input id="blockName" value="나의 디자인" maxlength="50"></label><p>이 브라우저에 저장돼요. 다른 컴퓨터로 옮길 때는 프로젝트도 저장해 주세요.</p><div class="modal-actions"><button type="button" id="confirmBlock" class="primary">저장</button></div>');
    $('confirmBlock').onclick=()=>{const name=$('blockName').value.trim();if(!name)return;const blocks=readBlocks();if(blocks.length>=20){toast('내 블록은 최대 20개예요. 필요 없는 저장 항목을 지워주세요.');return;}blocks.push({name,html:clone.outerHTML});try{localStorage.setItem(KEY+'-blocks',JSON.stringify(blocks));}catch(_){toast('저장 공간이 부족해요. 프로젝트로 저장해 주세요.');return;}closeModal();renderSavedBlocks();toast('내 블록에 저장했어요.');};
  }
  function uniqueSavedHtml(html){
    const d=new DOMParser().parseFromString(html,'text/html'),used=new Set([...model.doc.querySelectorAll('[id]')].map(x=>x.id)),ids=new Map();
    for(const el of d.body.querySelectorAll('[id]')){const old=el.id;let n=1,next=old;while(used.has(next))next=old+'-saved-'+n++;used.add(next);ids.set(old,next);el.id=next;}
    for(const el of d.body.querySelectorAll('*')){for(const attr of ['for','aria-labelledby','aria-describedby','aria-controls','headers'])if(el.hasAttribute(attr))el.setAttribute(attr,el.getAttribute(attr).split(/\s+/).map(id=>ids.get(id)||id).join(' '));const href=el.getAttribute('href');if(href?.startsWith('#')&&ids.has(href.slice(1)))el.setAttribute('href','#'+ids.get(href.slice(1)));}
    return d.body.innerHTML;
  }
  function importDialog(){
    let importName=null;
    showModal('HTML 불러오기','<p>기존 HTML을 그대로 붙여넣으세요. 현재 문서는 교체 전에 백업돼요.</p><button id="chooseHtml" class="drop-file">＋ HTML 파일 선택</button><textarea id="importValue" class="modal-code" aria-label="불러올 HTML" spellcheck="false" placeholder="&lt;div style=…&gt;…&lt;/div&gt;"></textarea><div class="modal-actions"><button id="importAppend">선택 위치에 추가</button><button id="importReplace" class="primary">문서로 불러오기</button></div>');
    $('chooseHtml').onclick=()=>readFile('.html,.htm,.txt',(text,name)=>{$('importValue').value=text;importName=name.replace(/\.[^.]+$/,'');});
    $('importReplace').onclick=()=>{const val=$('importValue').value;if(!val.trim()){toast('HTML을 먼저 넣어주세요.');return;}replaceDocument(val,importName,'HTML 불러오기 전',null,productionTarget);};
    $('importAppend').onclick=()=>{const val=$('importValue').value;if(!val.trim())return;if(addHtml(val)!==false)closeModal();};
  }
  function exportDialog(){flush();
    const unresolved=model.records.filter(r=>r.el&&['video','iframe'].includes(r.tag)&&!media.https(r.el.getAttribute('src')));
    if(unresolved.length){
      const rec=unresolved[0],root=media.clipFor(rec.el);
      showModal('영상 주소 연결',`<p>영상 ${unresolved.length}개에 게시용 HTTPS 주소가 필요합니다. 기기 파일 자체는 게시되지 않습니다.</p><div class="modal-actions"><button class="primary" id="connectClip">${root?'첫 영상에 주소 연결':'주소를 입력할 요소 선택'}</button></div>`);
      $('connectClip').onclick=()=>{
        select(rec,{scrollPreview:true});setRight('properties');
        if(root)videoDialog(root);else closeModal();
      };
      return;
    }
    const missing=model.records.filter(r=>r.tag==='img'&&A.idOf(r.el?.getAttribute('src'))&&(!C.normalizeUrl(r.el.getAttribute('data-arca-publish'))||!C.safeUrl(r.el.getAttribute('data-arca-publish'),'media')));
    if(missing.length){showModal('게시용 주소 연결이 필요해요',`<p><strong>${missing.length}개 이미지</strong>에 게시용 주소가 없거나 올바르지 않아요. 배치는 보존돼 있어요.</p><div class="modal-actions"><button id="connectBeforeExport" class="primary">원본 이미지 · 주소 연결</button></div>`);$('connectBeforeExport').onclick=localImagesDialog;return;}
    const changes=analysis.issues.filter(x=>x.kind==='compat'||x.level==='error'||/제외|출력|남겨|사라|바뀔 수|바꿔 출력|controls|투명 글자|충돌|목적지|조작부|스크롤|복사 순서|말줄임|화살표|시계 눈금|모바일에서 가로 넘침|포스터|음소거|전체 화면|반복 재생|자동 재생/.test(x.message));
    const joiners=analysis.issues.filter(issue=>issue.kind==='zwj');
    showModal('게시용 HTML 내보내기',`<p><strong>${targetLabel()} · 편집 중인 원본은 유지해요.</strong> 아래 결과만 아카라이브에 붙여넣으세요.</p><div class="export-summary">차단 ${analysis.errors}건 · 주의 ${analysis.warnings}건${changes.length?'<ul>'+changes.slice(0,30).map(x=>'<li>'+e(x.message)+'</li>').join('')+'</ul>':analysis.warnings?'':'<br>가이드 기준 차단 요소를 찾지 못했어요.'}${analysis.issues.length>Math.min(30,changes.length)?'<p>나머지 주의 사항과 원본 위치는 검사 탭에서 확인하세요.</p>':''}</div><textarea id="exportValue" class="modal-code output" readonly aria-label="게시용 HTML"></textarea><p class="muted" style="margin-top:12px">게시 후 실제 모양을 확인해 주세요. ‘프로젝트 저장’은 나중에 이어서 편집할 원본을 보관해요.</p><div class="modal-actions"><button id="exportDownload">HTML 파일 저장</button><button id="exportCopy" class="primary">게시용 HTML 복사</button></div>`);
    $('exportValue').insertAdjacentHTML('beforebegin','<label class="check-row"><input id="exportProtectColors" type="checkbox">색상 보호(시험) · 원본은 유지</label><p id="protectStatus" class="muted">밝은 종이 위의 본문은 투명 글자와 같은 위치의 그림자로 보호해요. 접기 제목과 링크는 직접 확인하세요.</p>');
    $('exportProtectColors').checked=protectColors;
    const coverIssue=analysis.issues.find(x=>x.cover);
    if(coverIssue){
      const jump=document.createElement('button');
      jump.type='button';
      jump.textContent='R-C 배경 사진 · 호환성에서 분리하기';
      jump.onclick=()=>{
        closeModal();setRight('issues');goToIssue(coverIssue);
        $('issues').querySelector('[data-fix-cover]')?.focus();
      };
      $('modalBody').querySelector('.export-summary').prepend(jump);
    }
    if(joiners.length){
      const notice=document.createElement('p');
      notice.textContent=`등록 주의 · 조합형 이모지 연결 문자(ZWJ) ${joiners.length}곳. 원본 위치를 확인하고 이모지를 바꿔주세요.`;
      const jump=document.createElement('button');
      jump.textContent=`첫 위치로 이동 · ${joiners[0].line}줄`;
      jump.onclick=()=>{closeModal();setRight('issues');goToIssue(joiners[0]);};
      notice.append(' ',jump);
      $('modalBody').querySelector('.export-summary').prepend(notice);
    }
    let request=0;
    const updateExport=async()=>{
      const current=++request,enabled=$('exportProtectColors').checked;
      protectColors=enabled;$('protectColors').checked=enabled;renderFrame();
      const output=$('exportValue'),status=$('protectStatus'),copyButton=$('exportCopy'),downloadButton=$('exportDownload');
      copyButton.disabled=downloadButton.disabled=true;
      try{
        const result=enabled?await window.ArcaDark.exportProtected(analysis.html):{html:analysis.html};
        if(current!==request||!output.isConnected)return;
        output.value=result.html;
        status.textContent=enabled?`밝은 배경 ${result.surfaces}개 · 글자 보호 ${result.colors}개 보정. 저장 후 ${targetLabel()} 라이트·다크에서 확인하세요.`:'보호 꺼짐 · 기존 게시용 HTML을 그대로 내보내요.';
        copyButton.disabled=downloadButton.disabled=false;
      }catch(error){if(current===request&&output.isConnected){output.value='';status.textContent=error.message+' 보호를 끄고 다시 확인하세요.';}}
    };
    $('exportProtectColors').onchange=updateExport;
    $('exportCopy').onclick=()=>copy($('exportValue').value);
    $('exportDownload').onclick=()=>download($('exportValue').value,'text/html',filename+'-게시용.html');
    updateExport();
  }
  function imageViewer(url,alt){
    if(!url||!(C.safeUrl(url,'media')||A.validData(url))){toast('이미지 주소를 먼저 확인해 주세요.');return;}
    showModal('이미지 미리보기',`<div class="image-large"><img id="largeImage" alt="${e(alt)}"></div><p id="largeImageState" class="muted">불러오는 중…</p>`);
    const img=$('largeImage'),status=$('largeImageState');img.referrerPolicy='no-referrer';img.onload=()=>status.textContent=`${img.naturalWidth} × ${img.naturalHeight}px`;img.onerror=()=>status.textContent='불러오지 못했어요. 만료·접근 제한·주소를 확인해 주세요.';img.src=url;
  }
  function localImagesDialog(){
    flush();
    const records=model.records.filter(r=>r.tag==='img'&&A.idOf(r.el?.getAttribute('src')));
    const ids=[...new Set(records.map(r=>A.idOf(r.el.getAttribute('src'))))].sort((a,b)=>(assets.get(a)?.addedAt||0)-(assets.get(b)?.addedAt||0));
    let candidates=[];
    showModal('원본 이미지 · 게시용 주소 연결',`<p><strong>원본으로 배치 → 사용한 이미지 ZIP 저장 → 업로드 → 주소 연결</strong><br>긴 파일명 대신 썸네일과 번호를 보고 골라주세요.</p><label class="drop-file local-file-label">＋ PC 원본 이미지 추가<input id="localImageFiles" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" multiple></label><p id="localImageNotice" class="muted">원본은 프로젝트 저장에 포함돼요. 한 장 20MB · 프로젝트 이미지 합계 100MB.</p>${ids.length?`<section class="upload-bundle-box"><button id="saveUploadBundle" class="primary">↓ 사용한 원본 ${ids.length}장 ZIP 저장</button><p id="uploadBundleState" class="muted"></p><label class="check-row"><input id="confirmUploadOrder" type="checkbox">ZIP의 images 폴더를 001부터 번호순으로 업로드했어요</label></section><label class="field">아카라이브 이미지 HTML 또는 주소 목록<textarea id="publishImageInput" rows="3" placeholder="&lt;img src=&quot;…&quot;&gt; 여러 개를 한 번에 붙여넣으세요."></textarea></label><div class="image-review-toolbar"><button id="extractPublishImages">주소 목록 읽기</button><button id="matchPublishOrder" disabled>같은 업로드 순서로 연결</button></div><p id="publishCandidatesState" class="muted">원본을 추가한 순서로 표시해요. 파일명으로 추측하지 않으니, 아카라이브에도 같은 순서로 올렸을 때만 순서 연결을 사용하세요.</p><div class="local-asset-grid">${ids.map((id,i)=>{const a=assets.get(id),rec=records.find(r=>A.idOf(r.el.getAttribute('src'))===id);return `<article class="image-review-card"><strong>${e(rec.el.getAttribute('alt')||'이미지 '+(i+1))}</strong><button class="image-thumb" data-local-enlarge="${i}" aria-label="원본 이미지 ${i+1} 크게 보기"><img ${a?`src="${e(a.data)}"`:''} alt="이미지 ${i+1} 원본"><span>크게 보기</span></button><strong class="upload-copy-name" data-copy-name="${i}"></strong><small class="asset-filename" title="${e(a?.name||'원본 파일 없음')}">${e(a?.name||'원본이 없어 프로젝트 파일로 다시 열어주세요.')}</small><label class="field">게시용 주소<input data-publish-url="${i}" value="${e(rec.el.getAttribute('data-arca-publish')||'')}" placeholder="https://… 또는 //…"></label><label class="field">붙여넣은 주소에서 선택<select data-publish-pick="${i}"><option value="">주소 목록을 먼저 읽어주세요</option></select></label><small data-publish-status="${i}" class="muted"></small></article>`;}).join('')}</div><div class="modal-actions"><button id="applyPublishUrls" class="primary">주소 연결 적용</button></div>`:'<p>이미지를 넣으면 이곳에 썸네일과 게시용 주소 입력칸이 나타나요.</p>'}`);
    $('localImageFiles').onchange=async ev=>{
      const input=ev.target;if(!input.files.length)return;input.disabled=true;$('localImageNotice').textContent='원본 이미지를 읽고 저장하는 중…';
      try{
        const items=await A.fromFiles(input.files);
        A.validate([...A.used(source).map(id=>assets.get(id)).filter(Boolean),...items]);
        let durable=true;try{await A.put(items);}catch(_){durable=false;assetStorageOk=false;}
        for(const item of items)assets.set(item.id,item);
        const start=ids.length;
        const html=items.map((a,i)=>`<p style="margin:16px 0;"><img src="${A.PREFIX+a.id}" alt="이미지 ${start+i+1}" style="${C.imageStyle}"></p>`).join('\n');
        if(addHtml(html)!==false)closeModal();
        if(!durable)toast('자동 보관 공간이 부족해요. 원본 보존을 위해 프로젝트를 저장하세요.');else toast('원본 이미지를 넣었어요. 배치 후 이 창에서 게시용 주소를 연결하세요.');
      }catch(err){$('localImageNotice').textContent=err.message;input.disabled=false;}
    };
    if(!ids.length)return;
    const inputAt=i=>$('modalBody').querySelector(`[data-publish-url="${i}"]`);
    function refreshBundleInfo(){
      const batch=U.readBatch(uploadBatch),ready=batch&&batch.ids.length===ids.length&&ids.every(id=>batch.ids.includes(id));
      $('uploadBundleState').textContent=ready?'ZIP을 풀어 images 폴더의 파일만 번호순으로 업로드하세요. 대응 정보는 프로젝트 저장에도 포함돼요.':'원본 파일은 그대로 두고, 사용한 원본의 복사본만 001·002… 이름으로 저장해요.';
      $('confirmUploadOrder').disabled=!ready;
      ids.forEach((id,i)=>{$('modalBody').querySelector('[data-copy-name="'+i+'"]').textContent=ready?'업로드 복사본 · '+batch.names[batch.ids.indexOf(id)]:'';});
    }
    function autoMatchBundle(){
      if(!$('confirmUploadOrder').checked)return;
      const result=U.match(uploadBatch,ids,candidates);
      if(!result.ok){$('publishCandidatesState').textContent=result.reason;return;}
      ids.forEach((id,i)=>{inputAt(i).value=result.urls.get(id);describe(i);});
      $('publishCandidatesState').textContent='ZIP 번호순으로 자동 연결안을 채웠어요. 업로드 순서와 이미지를 확인한 뒤 적용하세요.';
    }
    refreshBundleInfo();
    $('confirmUploadOrder').onchange=()=>{if(candidates.length)autoMatchBundle();};
    $('saveUploadBundle').onclick=async()=>{
      const button=$('saveUploadBundle');button.disabled=true;button.textContent='복사본 ZIP 만드는 중…';
      try{await new Promise(resolve=>requestAnimationFrame(resolve));const result=U.bundle(source,assets);uploadBatch=result.batch;scheduleSave();download(result.blob,'application/zip',filename+'-업로드이미지-'+uploadBatch.id.slice(0,8)+'.zip');$('confirmUploadOrder').checked=false;refreshBundleInfo();toast('복사본 ZIP을 저장했어요. 원본 파일과 배치는 그대로예요.');}
      catch(err){toast(err.message);}finally{button.disabled=false;button.textContent='↓ 사용한 원본 '+ids.length+'장 ZIP 저장';}
    };
    function describe(i){const url=C.normalizeUrl(inputAt(i).value),status=$('modalBody').querySelector(`[data-publish-status="${i}"]`),expiry=C.expiryInfo(url);status.textContent=!url?'미연결 · 편집 가능 / 게시 전 연결 필요':!C.safeUrl(url,'media')?'HTTP(S) 이미지 주소를 확인해 주세요.':expiry?(expiry.expired?'주소의 만료 시각 지남':'만료 시각 있음')+' · '+new Date(expiry.at).toLocaleString('ko-KR'):'연결 준비됨 · 게시 후 이미지 표시 확인';}
    ids.forEach((_,i)=>{describe(i);inputAt(i).oninput=()=>describe(i);});
    document.querySelectorAll('[data-local-enlarge]').forEach(b=>b.onclick=()=>{const img=b.querySelector('img');if(!img.getAttribute('src')){toast('이 원본은 프로젝트 파일에서 다시 불러와 주세요.');return;}const large=b.classList.toggle('local-expanded');b.style.height=large?'360px':'145px';b.querySelector('span').textContent=large?'작게 보기':'크게 보기';});
    $('publishImageInput').oninput=()=>{candidates=[];$('applyPublishUrls').disabled=!!$('publishImageInput').value.trim();$('matchPublishOrder').disabled=true;document.querySelectorAll('[data-publish-pick]').forEach(sel=>sel.innerHTML='<option value="">주소 목록 읽기를 다시 눌러주세요</option>');};
    $('extractPublishImages').onclick=()=>{
      const found=C.extractImages($('publishImageInput').value);candidates=found.images;
      $('publishCandidatesState').textContent=`주소 ${candidates.length}개 · 원본 ${ids.length}개. 목록 번호는 붙여넣은 순서예요. 원본과 같은 이미지인지 확인해 주세요.`;
      document.querySelectorAll('[data-publish-pick]').forEach(sel=>{sel.innerHTML='<option value="">연결할 주소 선택</option>'+candidates.map((x,j)=>`<option value="${j}" ${x.valid?'':'disabled'}>주소 ${j+1} · ${e(x.alt)}${x.valid?'':' · 지원 안 됨'}</option>`).join('');sel.onchange=()=>{if(sel.value==='')return;const i=Number(sel.dataset.publishPick);inputAt(i).value=candidates[Number(sel.value)].url;describe(i);};});
      $('matchPublishOrder').disabled=candidates.length!==ids.length||candidates.some(x=>!x.valid);$('applyPublishUrls').disabled=false;autoMatchBundle();
    };
    $('matchPublishOrder').onclick=()=>{ids.forEach((_,i)=>{inputAt(i).value=candidates[i].url;describe(i);});$('publishCandidatesState').textContent='업로드 순서대로 채웠어요. 아래 연결을 확인한 뒤 적용하세요.';};
    $('applyPublishUrls').onclick=()=>{
      const urls=ids.map((_,i)=>inputAt(i).value.trim());
      if(urls.some(url=>url&&!C.safeUrl(url,'media'))){toast('지원하지 않는 주소가 있어요. HTTP(S) 주소로 바꿔주세요.');return;}
      backup('이미지 주소 연결 전');let next=source;
      for(const r of [...records].reverse()){
        const url=urls[ids.indexOf(A.idOf(r.el.getAttribute('src')))];
        const item=candidates.find(c=>c.valid&&c.url===url);
        const attrs={'data-arca-publish':url||null};
        if(item||url!==r.el.getAttribute('data-arca-publish')){
          attrs.class=item?.className||null;
          attrs['data-originalurl']=item?.originalUrl||null;
        }
        next=C.patch(next,r.start,r.openEnd,C.openingWith(r,attrs));
      }
      commit(next,'원본 이미지의 게시용 주소 연결','command',selected?.start??0);closeModal();toast('주소를 연결했어요. 이미지 배치는 그대로예요.');
    };
  }

  function imagesDialog(){
    let candidates=[];
    showModal('여러 이미지 넣기','<p>아카라이브 HTML이나 이미지 주소를 붙여넣고 <strong>이미지 확인</strong>을 눌러주세요.<br><code>//ac.arca.live/…</code>도 읽어요. 주소의 key·expires는 보존해요.</p><textarea id="imageValues" class="modal-code" style="height:110px" placeholder="&lt;img src=&quot;//ac.arca.live/…&quot;&gt; 또는 이미지 주소 목록" aria-label="이미지 주소 또는 HTML"></textarea><div class="image-review-toolbar"><button id="reviewImages" class="wide">이미지 확인</button><span id="imageReviewCount" role="status"></span></div><div id="imageImportNotices" class="muted"></div><div id="imageReviewGrid" class="image-review-grid"></div><section id="imageLargePreview" hidden><div class="image-review-toolbar"><strong id="imageLargeLabel"></strong><button id="closeImageLarge">크게 보기 닫기</button></div><div class="image-large"><img id="importLargeImage" alt="이미지 크게 보기"></div><p id="importLargeState" class="muted"></p></section><div class="field-row"><label class="field">배치<select id="imageColumns"><option value="2">2열</option><option value="1">1열</option><option value="3">3열 · 짧은 이미지용</option></select></label><label class="field">묶기<select id="imageGrouping"><option value="0">접기 없이 추가</option><option value="4">4장씩 접기로 묶기</option><option value="8">8장씩 접기로 묶기</option></select></label></div><div class="modal-actions"><button id="selectAllImages" disabled>전체 선택</button><button id="insertImages" class="primary" disabled>선택한 이미지 추가</button></div>');
    const updateCount=()=>{const chosen=candidates.filter(x=>x.checked).length;$('imageReviewCount').textContent=`${candidates.length}개 발견 · ${chosen}개 선택`;$('insertImages').disabled=!chosen;};
    $('imageValues').oninput=()=>{candidates=[];$('imageReviewGrid').replaceChildren();$('imageImportNotices').textContent='입력이 바뀌었어요. 이미지 확인을 다시 눌러주세요.';$('imageReviewCount').textContent='';$('imageLargePreview').hidden=true;$('insertImages').disabled=true;$('selectAllImages').disabled=true;};
    $('reviewImages').onclick=()=>{
      const result=C.extractImages($('imageValues').value);candidates=result.images.map(x=>({...x,checked:x.valid}));
      $('imageImportNotices').textContent=result.notices.join(' ')+ (candidates.some(x=>x.expiry?.expired)?' 주소의 만료 시각이 지난 이미지가 있어요. 실제 로딩 결과를 확인하세요.':'');
      $('imageReviewGrid').innerHTML=candidates.map((x,i)=>`<article class="image-review-card"><label class="image-choice"><input type="checkbox" data-image-check="${i}" ${x.checked?'checked':''} ${x.valid?'':'disabled'}>이미지 ${i+1}</label><button class="image-thumb" data-image-enlarge="${i}" ${x.valid?'':'disabled'} aria-label="이미지 ${i+1} 크게 보기"><img data-image-thumb="${i}" alt="${e(x.alt)}"><span>크게 보기</span></button><div class="image-load-state" data-image-state="${i}">${x.valid?'불러오는 중…':'지원하지 않는 이미지 주소'}</div>${x.expiry?`<small class="image-expiry">${x.expiry.expired?'만료 시각 지남':'만료 예정'} · ${e(new Date(x.expiry.at).toLocaleString('ko-KR'))}</small>`:''}</article>`).join('');
      for(const thumb of $('imageReviewGrid').querySelectorAll('[data-image-thumb]')){
        const i=Number(thumb.dataset.imageThumb),item=candidates[i],state=$('imageReviewGrid').querySelector(`[data-image-state="${i}"]`);thumb.referrerPolicy='no-referrer';
        thumb.onload=()=>{state.textContent=`불러옴 · ${thumb.naturalWidth} × ${thumb.naturalHeight}px`;state.dataset.state='loaded';};
        thumb.onerror=()=>{thumb.hidden=true;state.textContent='불러오지 못함 · 주소/만료/접근 확인';state.dataset.state='failed';};
        if(item.valid)thumb.src=C.normalizeUrl(item.url);else thumb.hidden=true;
      }
      $('imageLargePreview').hidden=true;$('selectAllImages').disabled=!candidates.some(x=>x.valid);updateCount();
      if(!candidates.length)$('imageImportNotices').textContent='이미지 주소를 찾지 못했어요. img 태그 또는 src 주소를 붙여넣어 주세요.';
    };
    $('imageReviewGrid').onchange=ev=>{if(ev.target.matches('[data-image-check]')){candidates[Number(ev.target.dataset.imageCheck)].checked=ev.target.checked;updateCount();}};
    $('imageReviewGrid').onclick=ev=>{const button=ev.target.closest('[data-image-enlarge]');if(!button)return;const i=Number(button.dataset.imageEnlarge),item=candidates[i];if(!item.valid)return;const img=$('importLargeImage'),status=$('importLargeState');$('imageLargePreview').hidden=false;$('imageLargeLabel').textContent=`이미지 ${i+1}`;status.textContent='불러오는 중…';img.referrerPolicy='no-referrer';img.onload=()=>status.textContent=`${img.naturalWidth} × ${img.naturalHeight}px`;img.onerror=()=>status.textContent='불러오지 못했어요. 만료·접근 제한·주소를 확인해 주세요.';img.src=C.normalizeUrl(item.url);$('imageLargePreview').scrollIntoView({block:'nearest'});};
    $('closeImageLarge').onclick=()=>$('imageLargePreview').hidden=true;
    $('selectAllImages').onclick=()=>{const all=candidates.filter(x=>x.valid).every(x=>x.checked);for(const x of candidates)x.checked=x.valid&&!all;for(const box of $('imageReviewGrid').querySelectorAll('[data-image-check]'))box.checked=candidates[Number(box.dataset.imageCheck)].checked;updateCount();};
    $('insertImages').onclick=()=>{
      const chosen=candidates.filter(x=>x.checked&&x.valid);if(!chosen.length)return;
      const columns=Number($('imageColumns').value),group=Number($('imageGrouping').value),p=B.palettes[$('palette').value];let html='';
      if(group){for(let i=0;i<chosen.length;i+=group){const batch=chosen.slice(i,i+group);html+=`<details style="margin:18px 0;border:1px solid ${p.border};border-radius:8px;"><summary style="padding:14px;background:rgba(128,128,128,0.10);font-weight:700;">${i/group+1}일차</summary>${B.gallery(batch.map(x=>x.url),columns,p,batch.map(x=>x.alt),batch)}</details>\n`;}}
      else html=B.gallery(chosen.map(x=>x.url),columns,p,chosen.map(x=>x.alt),chosen);if(addHtml(html)!==false)closeModal();
    };
  }
  function backupsDialog(){let items=[];try{items=JSON.parse(localStorage.getItem(BACKUPS)||'[]');}catch(_){}
    showModal('이전 문서 백업',`<p>불러오기·새 문서·삭제 전의 원본을 최대 8개 보관해요.<br>중요한 작업은 프로젝트 파일로도 저장해 주세요.</p>${items.length?items.map((x,i)=>`<div class="backup-row"><span>${e(new Date(x.at).toLocaleString('ko-KR'))}<br><small class="muted">${e(x.reason)} · ${(x.html.length/1024).toFixed(1)} KB</small></span><button data-restore="${i}">복원</button></div>`).join(''):'<p>아직 이전 백업이 없어요.</p>'}<div class="modal-actions"><button id="backupNow">현재 문서 백업</button></div>`);
    $('backupNow').onclick=()=>{backup('직접 보관');backupsDialog();};document.querySelectorAll('[data-restore]').forEach(button=>button.onclick=()=>{const item=items[Number(button.dataset.restore)];replaceDocument(item.html,item.name,'백업 복원 전',item.uploadBatch,item.productionTarget);toast('백업을 복원했어요.');});
  }
  function helpDialog(){showModal('보고, 고치고, 바로 확인하기','<div class="help-steps"><strong>1</strong><div>미리보기에서 고칠 부분을 클릭하세요.<small>해당 HTML이 선택되고 오른쪽 속성이 열려요. 닫힌 접기는 구성 트리에서 안쪽 요소를 고르면 펼쳐져요.</small></div><strong>2</strong><div>내용·색상·여백을 바꾸세요.<small>코드도 함께 바뀌어요. 아래 HTML을 직접 수정해도 미리보기가 갱신돼요. 코드에서 커서를 놓으면 해당 요소가 표시돼요.</small></div><strong>3</strong><div>왼쪽에서 블록을 추가하거나 끌어 옮기세요.<small>오른쪽 아래에서 앞·뒤·안쪽 위치를 선택할 수 있어요. 표의 행·셀은 구조에 맞게 이동해요.</small></div><strong>4</strong><div>게시 예상 확인 → 게시용 HTML 내보내기.<small>미리보기 위의 제작 대상에서 PC + 공식 앱 또는 PC 전용을 선택하세요. 이 선택은 검사에 쓰이며 PC·모바일 너비와 독립적이에요. 실제 게시 결과는 다를 수 있어요. 원본은 프로젝트 파일로 저장해 두세요.</small></div></div><p style="margin-top:22px">Ctrl+클릭 여러 개 선택 · Mac은 ⌘+클릭 · Esc 선택 해제<br>Ctrl S 저장 · Ctrl Z 되돌리기 · Ctrl Shift Z 다시 실행<br>미리보기 안에서 접기를 펼쳐보는 동작은 원본의 기본 펼침 상태를 바꾸지 않아요. ‘처음부터 펼쳐 놓기’ 속성으로 설정하세요.</p>');}
  // UI bindings
  $('contextDeleteImage').onclick=deleteSelectedImage;$('mobileDeleteImage').onclick=deleteSelectedImage;
  document.addEventListener('pointerdown',ev=>{if(!$('imageMenu').contains(ev.target))$('imageMenu').hidden=true;});
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){$('imageMenu').hidden=true;if(!$('modal').open){select(null);}}});
  $('canvasArea').addEventListener('scroll',()=>$('imageMenu').hidden=true);
  document.addEventListener('dragover',ev=>{if(hasFiles(ev)){ev.preventDefault();ev.dataTransfer.dropEffect='none';}});
  document.addEventListener('drop',ev=>{if(hasFiles(ev)){ev.preventDefault();toast('가운데 미리보기의 이미지 칸에 파일을 놓아주세요.');}});
  function applyEditorTheme(){
    const light=editorTheme==='light';
    document.documentElement.dataset.editorTheme=editorTheme;
    $('editorThemeToggle').textContent=light?'☼ 편집기 · 라이트':'☾ 편집기 · 다크';
    $('editorThemeToggle').setAttribute('aria-pressed',String(light));
    $('editorThemeToggle').title=light?'편집기 다크 테마로 전환':'편집기 라이트 테마로 전환';
  }
  applyEditorTheme();
  $('editorThemeToggle').onclick=()=>{
    editorTheme=editorTheme==='light'?'dark':'light';applyEditorTheme();
    try{localStorage.setItem(THEME_KEY,editorTheme);}catch(_){toast('테마는 바뀌었지만 브라우저 설정 때문에 기억하지 못했어요.');}
  };
  document.querySelectorAll('[data-left]').forEach(x=>x.onclick=()=>setLeft(x.dataset.left));
  document.querySelectorAll('[data-right]').forEach(x=>x.onclick=()=>setRight(x.dataset.right));
  document.querySelectorAll('[data-mode]').forEach(x=>x.onclick=()=>{flush();mode=x.dataset.mode;document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b===x));renderFrame();});
  document.querySelectorAll('[data-width]').forEach(x=>x.onclick=()=>{width=Number(x.dataset.width);document.querySelectorAll('[data-width]').forEach(b=>b.classList.toggle('active',b===x));renderFrame();});
  $('themeToggle').onclick=()=>{dark=!dark?'#222':dark==='#222'?'#000':false;$('themeToggle').textContent=!dark?'☼ 라이트':dark==='#222'?'☾ 다크':'☾ 블랙';renderFrame();};
  $('protectColors').onchange=()=>{protectColors=$('protectColors').checked;renderFrame();};$('zoom').onchange=layoutFrame;
  $('treeSearch').oninput=ev=>{search=ev.target.value.toLowerCase();renderTree();};
  $('collapseTree').onclick=()=>{allCollapsed=!allCollapsed;collapsed=allCollapsed?new Set(model.records.map(r=>r.id)):new Set();$('collapseTree').textContent=allCollapsed?'모두 펼치기':'모두 접기';renderTree();};
  $('tree').onclick=ev=>{flush();const collapse=ev.target.closest('[data-collapse]');if(collapse){const id=collapse.dataset.collapse;if(collapsed.has(id))collapsed.delete(id);else collapsed.add(id);renderTree();return;}const row=ev.target.closest('[data-id]');if(row){select(model.byId.get(row.dataset.id),{scrollPreview:true,toggle:ev.ctrlKey||ev.metaKey});setRight('properties');}};
  $('tree').onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){const row=ev.target.closest('[data-id]');if(row){ev.preventDefault();select(model.byId.get(row.dataset.id),{scrollPreview:true,toggle:ev.ctrlKey||ev.metaKey});}}};
  $('tree').ondragstart=ev=>{flush();if(selectedIds.size>1){ev.preventDefault();return;}const row=ev.target.closest('[data-id]');if(row){dragged=row.dataset.id;ev.dataTransfer.setData('text/plain',dragged);ev.dataTransfer.effectAllowed='move';}};
  $('tree').ondragover=ev=>{if(!dragged)return;ev.preventDefault();document.querySelectorAll('.drag-over').forEach(x=>x.classList.remove('drag-over'));ev.target.closest('[data-id]')?.classList.add('drag-over');};
  $('tree').ondrop=ev=>{ev.preventDefault();const row=ev.target.closest('[data-id]');if(row&&dragged)performMove(dragged,row.dataset.id,$('insertPosition').value,true);dragged=null;document.querySelectorAll('.drag-over').forEach(x=>x.classList.remove('drag-over'));};
  $('tree').ondragend=()=>{dragged=null;document.querySelectorAll('.drag-over').forEach(x=>x.classList.remove('drag-over'));};
  $('productionTarget').onchange=event=>{
    const next=targetOf(event.target.value);
    flush();
    if(next===productionTarget)return;
    productionTarget=next;
    // No source edits or frame reload. Keep the open panels, selection and playback.
    const liveIssues=analysis.issues.filter(x=>x.darkMode||x.imageSize);
    analysis=C.analyze(model,productionTarget);
    analysis.issues.push(...liveIssues);
    analysis.warnings+=liveIssues.length;
    if(frameReady&&productionTarget==='shared')checkPreviewOverflow(frame.contentDocument);
    renderIssues();
    if(selected?.tag==='video')renderInspector();
    scheduleSave();
    toast(targetLabel()+' 기준으로 검사했어요. 미리보기 너비는 그대로예요.');
  };
  code.oninput=()=>commit(code.value,'코드 수정 → 미리보기 갱신','code',code.selectionStart,260);
  code.onscroll=()=>$('lineNumbers').scrollTop=code.scrollTop;
  const codeSelect=()=>{if(syncTimer)return;const rec=C.atOffset(model,code.selectionStart);if(rec?.id!==selected?.id||selectedIds.size>1)select(rec,{scrollPreview:true});};
  code.onclick=codeSelect;code.onkeyup=ev=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(ev.key))codeSelect();};
  code.onkeydown=ev=>{if(ev.key==='Tab'){ev.preventDefault();const start=code.selectionStart,end=code.selectionEnd;code.setRangeText('  ',start,end,'end');code.dispatchEvent(new Event('input'));}};
  $('inspectorFields').addEventListener('click',ev=>{
    const button=ev.target.closest('[data-effect]');if(!button)return;
    const color=$('effectColor')?.value||'#8888CC';
    flush();if(!selected||selectedIds.size!==1||selected.tag==='a')return;
    const properties=window.ArcaEffects.styles(button.dataset.effect,color);if(!properties)return;
    editVisualStyles([selected],properties,'효과 프리셋 적용','command',0);
  });
  $('inspectorFields').addEventListener('input',ev=>{if(ev.target.matches('[data-text],[data-style],[data-attr]')&&ev.target.type!=='checkbox')updateProperty(ev.target);});
  $('inspectorFields').addEventListener('change',ev=>{
    if(!ev.target.matches('[data-surface-color],[data-surface-alpha]'))return;
    const panel=ev.target.closest('details'),color=panel.querySelector('[data-surface-color]').value,field=panel.querySelector('[data-surface-alpha]');
    if(field.value.trim()===''||!field.checkValidity())return;
    const alpha=Number(field.value)/100;if(!Number.isFinite(alpha))return;
    const rgb=[1,3,5].map(n=>parseInt(color.slice(n,n+2),16));
    flush();if(selectedIds.size===1&&selected)editVisualStyles([selected],{'background-color':`rgba(${rgb.join(',')},${alpha})`},'배경 색과 투명도 변경','command',0);
  });
  $('inspectorFields').addEventListener('click',ev=>{
    const button=ev.target.closest('[data-image-align]');if(!button)return;
    flush();if(selectedIds.size!==1||selected?.tag!=='img')return;
    const align=button.dataset.imageAlign;
    if(window.ArcaLayout.isItem(selected.el)){L.action(align);return;}
    editVisualStyles([selected],{display:'block','margin-left':align==='left'?'0':'auto','margin-right':align==='right'?'0':'auto'},'이미지 정렬','command',0);
  });
  $('inspectorFields').addEventListener('change',ev=>{if(ev.target.matches('[data-easy-style],[data-easy-font]'))easyTextChange(ev.target,true);});
  $('inspectorFields').addEventListener('input',ev=>{if(ev.target.matches('input[data-easy-style]'))easyTextChange(ev.target);});
  $('inspectorFields').addEventListener('click',ev=>{if(ev.target.closest('[data-build-fold]'))buildFoldTitle();});
  $('inspectorFields').addEventListener('input',ev=>{if(ev.target.matches('[data-quick-style]'))quickSpacing(ev.target);});
  $('inspectorFields').addEventListener('change',ev=>{if(ev.target.id==='quickFont')previewFontChoice();});
  $('inspectorFields').addEventListener('input',ev=>{if(ev.target.id==='customFontName')previewFontChoice();});
  $('inspectorFields').addEventListener('click',ev=>{
    if(ev.target.closest('#editClip')){flush();const root=media.clipFor(selected?.el);if(root)videoDialog(root);return;}
    const site=ev.target.closest('[data-site-action]');
    if(site){siteAction(site.dataset.siteAction);return;}
    const merge=ev.target.closest('[data-merge]');
    if(merge){mergeCells(merge.dataset.merge);return;}
    const target=ev.target.closest('[data-space-target]');
    if(target){flush();select(model.byId.get(target.dataset.spaceTarget),{scrollPreview:true});return;}
    if(ev.target.closest('[data-apply-font]')){applyFont();return;}
    if(ev.target.closest('[data-apply-typography]')){applyBatchTypography();return;}
    if(ev.target.closest('[data-auto-height]')){flush();if(selected&&selectedIds.size===1)editVisualStyles([selected],{height:'auto','min-height':'0'},'고정·최소 높이 풀기','command');}
  });
  $('inspectorFields').addEventListener('change',ev=>{if(ev.target.matches('[data-check],select[data-style],select[data-attr]'))updateProperty(ev.target);});
  $('inspectorFields').addEventListener('click',ev=>{const b=ev.target.closest('[data-swatch]');if(b)updateProperty({dataset:{style:'background-color'},value:b.dataset.swatch});});
  document.querySelectorAll('[data-operation]').forEach(x=>x.onclick=()=>operation(x.dataset.operation));
  $('duplicateFold').onclick=()=>{flush();if(selectedIds.size!==1)return;const fold=selected?.el?.closest('details');if(fold)duplicateRecord(model.byId.get(fold.getAttribute(model.attr)));};
  $('inspectorFields').addEventListener('change',ev=>{if(ev.target.matches('[data-design-prop],[data-design-angle],[data-design-border],[data-design-color]'))designChange(ev.target);});
  $('inspectorFields').addEventListener('change',ev=>{
    if(ev.target.matches('[data-layout-value]')){flush();L.numeric(ev.target);}
    if(ev.target.matches('[data-media-flag]')){flush();if(selected?.tag!=='video')return;const attr=ev.target.dataset.mediaFlag;commit(C.patch(source,selected.start,selected.openEnd,C.openingWith(selected,{[attr]:ev.target.checked?attr:null})),'재생 설정 변경','command',selected.start);}
  });
  $('inspectorFields').addEventListener('click',ev=>{const button=ev.target.closest('[data-layout-action]');if(button){flush();L.action(button.dataset.layoutAction);}});
  $('inspectorFields').addEventListener('click',ev=>{const button=ev.target.closest('[data-symbol]');if(button){updateProperty({dataset:{text:'true'},value:button.dataset.symbol});flush();}});
  const changeShapeColor=value=>{flush();if(selectedIds.size!==1||!selected||!D.kind(selected.el))return;editVisualStyles([selected],{[D.kind(selected.el)==='symbol'?'color':'background-color']:value},'도형 색 변경','command',0);};
  $('inspectorFields').addEventListener('change',ev=>{if(ev.target.matches('[data-shape-color]'))changeShapeColor(ev.target.value);});
  $('inspectorFields').addEventListener('click',ev=>{const button=ev.target.closest('[data-shape-swatch]');if(button)changeShapeColor(button.dataset.shapeSwatch);});
  $('inspectorFields').addEventListener('click',ev=>{if(ev.target.closest('[data-delete-selection]'))deleteSelection();});
  $('inspectorFields').addEventListener('click',ev=>{
    const shape=ev.target.closest('[data-shape]'),border=ev.target.closest('[data-border-color]'),reset=ev.target.closest('[data-reset-angle]');
    if(!shape&&!border&&!reset)return;flush();if(!selected||selectedIds.size!==1)return;
    if(border){designChange(border);return;}
    if(selected.tag==='img'&&shape?.dataset.shape==='circle')toast('원형 자르기는 편집 미리보기용이에요. 게시용 사진은 원본 비율로 표시돼요.');
    const live=frame.contentDocument?.querySelector(`[${model.attr}="${selected.id}"]`);
    editVisualStyles([selected],reset?D.rotationStyles(selected,live,0):D.shapeStyles(shape.dataset.shape,selected,live),reset?'회전 초기화':'모양 변경','command',0);
  });
  $('applyInner').onclick=()=>{const val=$('innerHtml').value;flush();if(selectedIds.size===1&&selected&&!C.VOID.has(selected.tag)){backup('내부 HTML 교체 전');commit(C.patch(source,selected.openEnd,selected.closeStart,val),'내부 HTML 변경','command',selected.start);}};
  function goToIssue(issue){
    if($('toggleCode').getAttribute('aria-expanded')==='false')$('toggleCode').click();
    select(model.byId.get(issue.id)||C.atOffset(model,issue.offset),{focusCode:true,scrollPreview:true});
    if(issue.end!==undefined){
      code.focus();
      code.setSelectionRange(issue.offset,issue.end);
      code.scrollTop=Math.max(0,(issue.line-3)*21);
      $('lineNumbers').scrollTop=code.scrollTop;
    }
  }
  $('issues').onclick=ev=>{
    const fix=ev.target.closest('[data-fix-cover]');
    if(!fix){
      const row=ev.target.closest('[data-issue]');
      if(row)goToIssue(analysis.issues[Number(row.dataset.issue)]);
      return;
    }
    const before=model,issue=analysis.issues[Number(fix.dataset.fixCover)];
    flush();
    if(before!==model||!issue?.cover||!analysis.issues.includes(issue)){
      toast('원문이 바뀌었어요. 새 검사 목록에서 배경을 다시 선택하세요.');return;
    }
    const next=C.splitCover(model,issue);
    if(!next)return;
    // Verify the proposed edit against the same publishing rules before writing a history entry.
    const checked=C.analyze(C.parse(next),productionTarget);
    const card=checked.clean.querySelector(`[${model.attr}="${issue.id}"]`);
    if(checked.errors>=analysis.errors||!card?.style.backgroundImage.startsWith('url(')||
       !card.firstElementChild?.style.backgroundImage.startsWith('linear-gradient(')){
      toast('분리 결과를 확인할 수 없어 원본을 유지했어요. 배경과 보관용 사진을 확인하세요.');return;
    }
    commit(next,'R-B · 사진과 그라데이션 분리','command',issue.offset);
    highlight(true);
    toast(issue.cover.updated?'색을 분리하고 보관 주소도 적용했어요.':'사진과 그라데이션을 분리했어요.');
    const focus=$('issues').querySelector('button')||document.querySelector('[data-right="issues"]');
    focus?.focus({preventScroll:true});
  };
  const groups={site:'아카라이브 · 선택과 효과',design:'직접 디자인하기',structure:'구성',text:'글',content:'사진 · 콘텐츠',detail:'꾸미기'};
  $('library').innerHTML=Object.entries(groups).map(([key,label])=>`<h3 class="library-group">${label}</h3><div class="component-grid">${B.specs.filter(s=>s[0]===key).map(s=>`<button class="component-button" data-component="${s[1]}"><span>${e(s[2])}</span>${s[3]}</button>`).join('')}</div>`).join('');
  $('library').onclick=ev=>{const b=ev.target.closest('[data-component]');if(!b)return;addComponent(b.dataset.component);};
  document.querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>addComponent(b.dataset.quick));
  renderSavedBlocks();
  $('savedBlocks').onclick=ev=>{
    const insert=ev.target.closest('[data-saved-block]'),remove=ev.target.closest('[data-remove-block]'),blocks=readBlocks();
    if(insert){flush();const entry=blocks[Number(insert.dataset.savedBlock)];if(!entry)return;const html=uniqueSavedHtml(entry.html);if(html.includes('data-arca-board')||!L.insert(html))addHtml(html);setRight('properties');}
    if(remove){blocks.splice(Number(remove.dataset.removeBlock),1);try{localStorage.setItem(KEY+'-blocks',JSON.stringify(blocks));renderSavedBlocks();}catch(_){toast('저장 목록을 변경하지 못했어요.');}}
  };
  $('toggleCode').onclick=()=>{const panel=document.querySelector('.code-panel'),closed=panel.classList.toggle('code-collapsed');$('toggleCode').textContent=closed?'코드 펼치기':'코드 접기';$('toggleCode').setAttribute('aria-expanded',String(!closed));};
  $('quickLocalImages').onclick=localImagesDialog;
  $('localImages').onclick=localImagesDialog;
  $('images').onclick=imagesDialog;$('help').onclick=helpDialog;$('importHtml').onclick=importDialog;$('exportHtml').onclick=exportDialog;$('backups').onclick=backupsDialog;
  $('newDoc').onclick=()=>{showModal('새 문서 시작하기','<p>지금 작업은 교체 전에 백업돼요.</p><div class="new-options"><button id="newBlank"><b>빈 문서</b><small>처음부터 자유롭게 구성하기</small></button><button id="newSample"><b>예시 문서</b><small>나의 작은 기록실에서 시작하기</small></button></div>');$('newBlank').onclick=()=>replaceDocument(B.blank(),'새 문서','새 문서 시작 전');$('newSample').onclick=()=>replaceDocument(B.starter('decorated'),'나의 기록','예시 문서 시작 전');};
  $('openProject').onclick=()=>readFile('.json',async(text,name)=>{const raw=JSON.parse(text),data=A.unpack(raw);try{await A.put(data.assets);}catch(_){assetStorageOk=false;toast('이미지는 이번 작업에서 사용할 수 있지만 자동 보관은 실패했어요. 프로젝트로 저장하세요.');}for(const item of data.assets)assets.set(item.id,item);replaceDocument(data.html,data.name||name.replace(/\.json$/,''),'프로젝트 열기 전',U.remapBatch(raw.uploadBatch,data.assetIdMap),raw.productionTarget);},150);
  $('saveProject').onclick=()=>{flush();backup('프로젝트 저장');download(JSON.stringify(project()),'application/json',filename+'.arca.json');toast(model.doc.querySelector('[data-arca-local-video]')?'프로젝트 저장 완료 · 기기 영상은 파일로 저장되지 않아요.':'원본 이미지를 포함해 프로젝트를 저장했어요.');};
  $('copySource').onclick=()=>{flush();copy(source);};$('downloadSource').onclick=()=>{flush();download(source,'text/html',filename+'-원본.html');};
  $('undo').onclick=()=>history('undo');$('redo').onclick=()=>history('redo');
  $('findCode').onclick=()=>{showModal('코드에서 찾기','<label class="field">찾을 내용<input id="findValue" placeholder="문장, 태그, 이미지 주소…"></label><div class="modal-actions"><button id="findNext" class="primary">찾기</button></div>');$('findNext').onclick=()=>{const q=$('findValue').value;if(!q)return;let i=source.indexOf(q,code.selectionEnd);if(i<0)i=source.indexOf(q);if(i<0){toast('일치하는 내용을 찾지 못했어요.');return;}closeModal();select(C.atOffset(model,i),{scrollPreview:true});code.focus();code.setSelectionRange(i,i+q.length);code.scrollTop=Math.max(0,(model.lineAt(i)-3)*21);};$('findValue').focus();};
  document.addEventListener('keydown',deleteKey);
  document.addEventListener('keydown',ev=>{if(!(ev.ctrlKey||ev.metaKey))return;const key=ev.key.toLowerCase();if(key==='s'){ev.preventDefault();$('saveProject').click();}if(key==='z'&&!$('modal').open&&(document.activeElement===code||!/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))){ev.preventDefault();history(ev.shiftKey?'redo':'undo');}if(key==='y'&&document.activeElement===code){ev.preventDefault();history('redo');}});
  let resizeStart=null;$('codeResizer').onpointerdown=ev=>{resizeStart={y:ev.clientY,height:document.querySelector('.code-panel').getBoundingClientRect().height};ev.target.setPointerCapture(ev.pointerId);};$('codeResizer').onpointermove=ev=>{if(resizeStart)document.documentElement.style.setProperty('--code-height',Math.max(110,Math.min(innerHeight*.6,resizeStart.height+resizeStart.y-ev.clientY))+'px');};$('codeResizer').onpointerup=()=>resizeStart=null;$('codeResizer').onkeydown=ev=>{if(ev.key==='ArrowUp'||ev.key==='ArrowDown'){ev.preventDefault();const current=document.querySelector('.code-panel').getBoundingClientRect().height;document.documentElement.style.setProperty('--code-height',Math.max(110,Math.min(innerHeight*.6,current+(ev.key==='ArrowUp'?25:-25)))+'px');}};
  let layoutRequest=0;
  new ResizeObserver(()=>{
    if(!layoutRequest)layoutRequest=requestAnimationFrame(()=>{layoutRequest=0;layoutFrame();});
  }).observe($('canvasArea'));
  window.addEventListener('beforeunload',()=>{try{localStorage.setItem(KEY,JSON.stringify({version:1,html:source,name:filename,uploadBatch,productionTarget}));}catch(_){}});
  sync();if(saved)$('changeSummary').textContent='이전에 편집하던 문서를 복원했어요';
})();
