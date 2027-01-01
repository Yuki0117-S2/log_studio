(() => {
  'use strict';
  const P=window.PM,$=id=>document.getElementById(id),e=P.esc;
  let mediaScene='',state,route='library',libraryTab='presets',filter='all',query='',editorTab='content',currentId='',device='pc',mobilePreview=false,maker=null,selectedNode=null,findOpen=false,imageSlot='main',saveTimer,saveQueue=Promise.resolve(),saveRevision=0,toastTimer;
  const app=$('app'),dialog=$('dialog');
  const current=()=>state.logs.find(x=>x.id===currentId);
  const timeline=PMWorkshop.history();
  const mediaData=l=>l.preset.design?.editor&&mediaScene?window.PMEditors.sceneData(l,l.scenes.find(s=>s.id===mediaScene)||l.scenes[0]):l;
  const activeImage=source=>{const l=mediaData(source);if(imageSlot.startsWith('film:'))return window.PMEditors.collection(source,l).find(p=>p.id===imageSlot.slice(5))?.image||l.image;return imageSlot==='main'||!source.preset.design?l.image:((l.designImages||={})[imageSlot]||=({src:'',ratio:source.preset.design.images.find(i=>i.id===imageSlot)?.ratio||'1/1',width:100,x:50,y:50}));};
  const button=(label,action,extra='',cls='')=>`<button class="${cls}" data-action="${action}" ${extra}>${label}</button>`;
  const field=(label,bind,value,type='text',attrs='')=>`<label class="field"><span>${e(label)}</span><input type="${type}" data-bind="${bind}" value="${e(value)}" ${attrs}></label>`;
  function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3200);}
  function status(message){$('saveStatus').textContent=message;}
  let pendingSave = false, recoveryTimer, recoveryRevision = -1;
  const legacyKey='preset-maker-recovery', owner=P.uid(), recoveryKey=legacyKey+':'+owner;
  const sessionKey='pm-last-writer';
  let baseline='unread', inFlight='', queuedRevision=-1, conflict=false, draftRevision=-1, previousOwner='';
  let recoveredKey='', recoveredText='';
  try {
    previousOwner=sessionStorage.getItem(sessionKey)||'';
    // sessionStorage may be inherited on Duplicate tab. Rotate it before any async reads.
    sessionStorage.setItem(sessionKey,owner);
  } catch {}
  const conflictBar=$('pmConflict'), resumeBar=$('pmResume');
  const revisionOf=P.storeVersion;
  const draftKey=id=>['pm-draft',id];
  // Only the emergency copy uses references. The workspace, HTML and backups
  // keep the original data URLs. Never rely on an image that only exists in RAM.
  const imageKeys=new Map(), staging=new Map(), drains=new Map(), savedImages=new Map();
  const reloadImages=new Set();
  let stagingTimer;
  const imagePattern = /(data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=]+)/gi;
  function imageParts(value) {
    return typeof value === 'string' && value.length > 131072 &&
      /data:image\//i.test(value) ? value.split(imagePattern) : null;
  }
  function largeImages(value, images = new Set()) {
    if (value && typeof value === 'object') {
      for (const item of Object.values(value)) largeImages(item, images);
    } else {
      const parts = imageParts(value);
      if (parts) for (let i = 1; i < parts.length; i += 2)
        if (parts[i].length > 131072) images.add(parts[i]);
    }
    return images;
  }
  async function imageKey(src) {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(src));
    return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
  }
  async function indexSavedImages(images) {
    for (const src of images) {
      if(!savedImages.has(src))savedImages.set(src,await imageKey(src));
    }
  }
  // One short-lived record per newly pasted large image covers even a reload
  // before the first full autosave. Wait for commit before allowing a reference.
  async function imageRecord(key, operation, value, tab=owner) {
    const db = await P.openStore();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('workspace', operation === 'get' ? 'readonly' : 'readwrite');
        const store = tx.objectStore('workspace'), id = tab ? ['recovery-image', tab, key] : ['recovery-image', key];
        const request = operation === 'put' ? store.put(value, id) : store[operation](id);
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = () => reject(tx.error);
      });
    } finally { db.close(); }
  }
  async function stageImage(src){
    const key=savedImages.get(src)||await imageKey(src);
    if(drains.has(key))await drains.get(key);
    await imageRecord(key,'put',src);
    imageKeys.set(src,key);
  }
  async function prepareRecovery(tags){
    try {
      await Promise.all([...largeImages(tags)].map(src=>{
        if(imageKeys.has(src))return;
        if(!staging.has(src))staging.set(src,stageImage(src).finally(()=>staging.delete(src)));
        return staging.get(src);
      }));
    } catch { /* A full JSON copy and beforeunload guard remain available. */ }
  }
  function releaseImage(src,key){
    if(imageKeys.get(src)!==key)return;
    imageKeys.delete(src);
    const done=imageRecord(key,'delete').catch(()=>{}).finally(()=>{
      if(drains.get(key)===done)drains.delete(key);
    });
    drains.set(key,done);
  }
  function scheduleStaging(){
    if(stagingTimer!=null)return;
    stagingTimer=setTimeout(async()=>{
      stagingTimer=undefined;
      if(!pendingSave)return;
      const before=new Set(imageKeys.keys()), version=saveRevision;
      const images=largeImages(state);
      if(!images.size)return;
      await prepareRecovery([...images]);
      if(pendingSave && version===saveRevision){
        recoveryRevision=-1;saveRecovery();
      }else if(!pendingSave){
        for(const src of images)if(!before.has(src)&&imageKeys.has(src))releaseImage(src,imageKeys.get(src));
      }
    },0);
  }
  function recoveryText() {
    if (!imageKeys.size) return JSON.stringify(state);
    const token = P.uid();
    let compact = false;
    const json = JSON.stringify(state, (_, value) => {
      const parts = imageParts(value);
      if (!parts || parts.length < 3) return value;
      let changed = false;
      for (let i = 1; i < parts.length; i += 2) {
        const key = imageKeys.get(parts[i]);
        if (key) {
          parts[i] = { key };
          compact = changed = true;
        }
      }
      return changed ? { [token]: parts } : value;
    });
    if (!compact) return json;
    return '{"format":"pm-image-recovery-1","token":' + JSON.stringify(token) +
      ',"data":' + json + '}';
  }
  async function restoreRecovery(record, tab, track=false) {
    const compact = record?.format === 'pm-image-recovery-1';
    const copy = compact ? record.data : record;
    if (!copy || !Array.isArray(copy.logs) || !Array.isArray(copy.presets)) throw Error('복구본이 비어 있어요.');
    if (!compact) return copy;
    const sources = new Map(Array.from(savedImages, ([src, key]) => [key, src]));
    for(const [src,key] of imageKeys)sources.set(key,src);
    let triedDraft=false;
    async function expand(obj) {
      for (const [name, item] of Object.entries(obj)) {
        if (!item || typeof item !== 'object') continue;
        const parts = item[record.token];
        if (!Array.isArray(parts)) { await expand(item); continue; }
        for (let i = 1; i < parts.length; i += 2) {
          if (typeof parts[i] === 'string') continue;
          const key = parts[i].key;
          if(track && tab)reloadImages.add(key);
          if (!sources.has(key)) {
            let src = await imageRecord(key, 'get', undefined, tab);
            if (!src && !triedDraft) {
              triedDraft=true;
              for(const image of largeImages(await P.readStore()))sources.set(await imageKey(image),image);
              if(tab)for(const image of largeImages(await P.readStore(draftKey(tab))))sources.set(await imageKey(image),image);
            }
            src=src || sources.get(key);
            if (!src || await imageKey(src) !== key) throw Error('사진 복구본을 확인할 수 없습니다.');
            sources.set(key, src);
            // The record belongs to its original writer, even across a reload.
          }
          parts[i] = sources.get(key);
        }
        obj[name] = parts.join('');
      }
    }
    await expand(copy);
    return copy;
  }
  function saveRecovery() {
    clearTimeout(recoveryTimer);
    recoveryTimer = undefined;
    if (!pendingSave || recoveryRevision === saveRevision) return;
    try {
      const header={base:baseline,writing:inFlight,version:revisionOf(state),stamp:state.savedAt};
      localStorage.setItem(recoveryKey, JSON.stringify(header)+'\n'+recoveryText());
      try {sessionStorage.setItem(sessionKey,owner);} catch {}
      recoveryRevision = saveRevision;
    } catch {
      // A large photo may exceed localStorage. IndexedDB still saves the full log.
    }
  }
  function dirty(touchLog = true, batchRecovery = false) {
    state.lastLogId = currentId;
    state.maker = maker;
    state.savedAt = Math.max(Date.now(), (Number(state.savedAt) || 0) + 1);
    if (touchLog && route==='editor' && current()) {
      timeline.record(current());current().updatedAt=Date.now();
    }
    state.pmCommit=P.uid();
    saveRevision++;
    pendingSave = true;
    scheduleStaging();
    // Bound the number of synchronous copies while typing next to large images.
    // Use a fixed interval so continuous input cannot postpone recovery indefinitely.
    if (batchRecovery) recoveryTimer ??= setTimeout(saveRecovery, 150);
    else saveRecovery();
    status(conflict?'작업 사본 저장 중…':'저장 중…');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 180);
  }
  function parseRecovery(raw,legacy=false){
    if(!raw)return null;
    if(legacy) {
      const record=JSON.parse(raw), data=record?.format==='pm-image-recovery-1'?record.data:record;
      return {stamp:data?.savedAt,record:()=>record};
    }
    const at=raw.indexOf('\n');
    if(at<0)throw Error('복구 정보가 올바르지 않아요.');
    return {...JSON.parse(raw.slice(0,at)),record:()=>JSON.parse(raw.slice(at+1))};
  }
  async function resumeOwnEdit(saved) {
    // A duplicated browser tab may inherit sessionStorage but never writes to that owner's key.
    const reload=performance.getEntriesByType('navigation')[0]?.type==='reload';
    for (const key of [reload && previousOwner && legacyKey+':'+previousOwner,legacyKey]) {
      if(!key)continue;
      const raw=localStorage.getItem(key), legacy=key===legacyKey;
      const emergency=parseRecovery(raw,legacy);
      if(!emergency)continue;
      if(legacy){
        if(saved && (saved.pmCommit || !(emergency.stamp>=Number(saved.savedAt||0))))continue;
      }else{
        if(emergency.version===baseline || ![emergency.base,emergency.writing].includes(baseline))continue;
        if(await P.readStore(draftKey(previousOwner)))continue;
      }
      const restored=await restoreRecovery(emergency.record(),legacy?'':previousOwner,true);
      recoveredKey=key;recoveredText=raw;
      return restored;
    }
    return saved;
  }
  async function draftList(){
    const drafts=new Map();
    try {
      for (const key of await P.readStore(null)) {
        if(Array.isArray(key) && key[0]==='pm-draft' && key[1]!==owner)
          drafts.set(key[1],{id:key[1],type:'draft'});
      }
    } catch {}
    try {
      for(let i=0;i<localStorage.length;i++){
        const key=localStorage.key(i),legacy=key===legacyKey;
        if(!key || (!legacy&&!key.startsWith(legacyKey+':')) || key===recoveryKey || key===recoveredKey)continue;
        const id=legacy?'legacy':key.slice(legacyKey.length+1);
        try{
          const info=parseRecovery(localStorage.getItem(key),legacy);
          if(!info || info.version===baseline)continue;
          if(legacy && baseline!=='empty' && baseline!=='unread' && !(info.stamp>Number(state.savedAt||0)))continue;
          drafts.set('local-'+id,{id,type:'local',stamp:info.stamp});
        } catch {}
      }
    } catch {}
    return [...drafts.values()];
  }
  let foldedRecoveries=false,knownDrafts='';
  async function countRecoveries(){
    const rows=await draftList();
    const signature=rows.map(r=>r.type+'-'+r.id).sort().join('|');
    if(knownDrafts!==signature)foldedRecoveries=false;
    knownDrafts=signature;
    resumeBar.hidden=!rows.length||foldedRecoveries;
    if($('pmReviewAll'))$('pmReviewAll').hidden=!rows.length;
    resumeBar.querySelector('span').textContent='다른 탭 또는 중단된 작업의 사본 '+rows.length+'개';
  }
  async function showRecoveries(){
    const rows=await draftList();
    if(!rows.length){resumeBar.hidden=true;return toast('현재 남아 있는 사본이 없어요.');}
    modal('보관된 작업 사본',`<p class="muted">최근 저장본은 그대로 유지돼요. 사본에서 필요한 로그와 프리셋만 골라 가져오거나 백업 파일을 저장하세요. 임시 복구본은 다른 탭에서 저장을 마치면 사라질 수 있어요.</p><div class="pm-list">${rows.map((row,i)=>`<div class="pm-item"><b>${row.type==='draft'?'저장 충돌 사본':'임시 복구본'} ${i+1}</b> ${row.stamp?e(new Date(row.stamp).toLocaleString('ko-KR')):''} ${button('살펴보기','review-draft',`data-id="${e(row.id)}" data-value="${row.type}"`)}</div>`).join('')}</div>`);
  }
  async function openRecovery(id,type){
    let copy;
    if(type==='draft')copy=await P.readStore(draftKey(id));
    else {
      const legacy=id==='legacy', raw=localStorage.getItem(legacy?legacyKey:legacyKey+':'+id);
      if(raw)copy=await restoreRecovery(parseRecovery(raw,legacy).record(),legacy?'':id);
    }
    if(!copy)return toast('사본이 갱신되었어요. 다시 확인해 주세요.');
    chooseImport({format:'log-studio-preset-maker',version:1,type:'backup',data:copy},true);
  }
  function flush() {
    clearTimeout(saveTimer);
    if (recoveryTimer != null) saveRecovery();
    if (!pendingSave) return Promise.resolve(!conflict);
    if (queuedRevision===saveRevision) return saveQueue;
    const revision=saveRevision, snapshot=P.clone(state);
    queuedRevision=revision;
    saveQueue = saveQueue.catch(()=>{}).then(async () => {
      // A queue can contain several snapshots from this tab. Always use the last committed base.
      inFlight=revisionOf(snapshot);
      if(revision!==saveRevision){recoveryRevision=-1;saveRecovery();}
      const result=await P.writeStore(snapshot, conflict?'conflict':baseline, owner);
      conflict=result.conflict;
      if (conflict) {
        draftRevision=revision;
        conflictBar.hidden=false;
        status('충돌 · 작업 사본 저장됨');
      } else {
        baseline=inFlight;
      }
      inFlight='';
      if(revision!==saveRevision){
        recoveryRevision=-1;
        saveRecovery();
      }
      const images=largeImages(snapshot);
      try { await indexSavedImages(images); } catch { /* Keep the full recovery path. */ }
      if (revision === saveRevision) {
        pendingSave=false;
        try {
          localStorage.removeItem(recoveryKey);
          if(recoveredKey && localStorage.getItem(recoveredKey)===recoveredText){
            localStorage.removeItem(recoveredKey);
            if(recoveredKey!==legacyKey)for(const key of reloadImages)imageRecord(key,'delete',undefined,previousOwner).catch(()=>{});
            reloadImages.clear();
          }
          recoveredKey=recoveredText='';
        } catch {}
        if(!conflict)status('● 자동 저장됨 · '+new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'}));
        // Newly pasted but not yet attached pictures belong to the next save.
        for(const src of savedImages.keys())if(!images.has(src))savedImages.delete(src);
        for(const [src,key] of imageKeys)if(images.has(src))releaseImage(src,key);
      }
      return !conflict;
    }).catch(err=>{
      inFlight='';
      if(queuedRevision===revision)queuedRevision=-1;
      status('저장 실패 · 백업을 내려받아 주세요');
      toast('저장하지 못했어요. 전체 백업으로 작업을 보관해 주세요.');
      console.error(err);
      return false;
    });
    return saveQueue;
  }
  function download(name,content,type='application/json'){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name.replace(/[<>:"/\\|?*]/g,'_');a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  const packageOf=(type,data)=>JSON.stringify({format:'log-studio-preset-maker',version:1,type,data},null,2);
  function modal(title,body){$('dialogTitle').textContent=title;$('dialogBody').innerHTML=body;if(!dialog.open)dialog.showModal();}
  function closeModal(){dialog.close();}
  function pickFile(accept,callback){const input=$('fileInput');input.accept=accept;input.value='';input.onchange=async()=>{const file=input.files[0];if(!file)return;try{if(file.size>40*1024*1024)throw new Error('40MB 이하 파일을 선택해 주세요.');await callback(file);}catch(err){toast(err.message);}};input.click();}
  function setRoute(next){const changed=next!==route;route=next;if(next==='editor'&&!current()){currentId=state.lastLogId||state.logs[0]?.id||'';if(!current())newLog(state.presets[0],false);}location.hash=next;render();if(changed)window.scrollTo({top:0,behavior:'instant'});}
  function newLog(preset,navigate=true){const log=P.createLog(preset);imageSlot='main';mediaScene='';state.logs.unshift(log);currentId=log.id;dirty();if(navigate)setRoute('editor');}
  function render(){if(route==='editor'&&current()?.preset.kind==='custom'&&editorTab==='images'&&!current().preset.fields.some(f=>f.role==='image'))editorTab='content';document.querySelectorAll('.main-nav button').forEach(b=>{b.classList.toggle('active',b.dataset.value===route);b.setAttribute('aria-current',b.dataset.value===route?'page':'false');});app.innerHTML=route==='library'?library():route==='maker'?makerView():editor();
    // HTML parsing drops the first line break just inside a textarea.
    // Populate every scene from the stored manuscript after creating the form.
    if (route === 'editor' && current()) {
      const fields = app.querySelectorAll('textarea[data-scene-body]');
      if (fields.length) {
        const scenes = new Map(current().scenes.map(s => [s.id, s.body]));
        for (const field of fields) {
          field.value = scenes.get(field.dataset.sceneBody) ?? '';
          field.setSelectionRange(0, 0);
        }
      }
    }
    if(route==='library')hydrateThumbs();else if($('simpleEditor')){
      const log=current();
      window.PMSimple.mount($('simpleEditor'),log,()=>{
        $('editorHeading').textContent=log.title||'제목 없는 로그';
        dirty();
      },mobilePreview,chooseImport);
    }else{adaptCustomUI();updatePreview();}
    if(route==='editor')timeline.watch(current());
  }
  function adaptCustomUI(){const log=current();if(route!=='editor'||log?.preset.kind!=='custom')return;const has=role=>log.preset.fields.some(f=>f.role===role);if(!has('image'))document.querySelector('[data-action="editor-tab"][data-value="images"]')?.remove();if(!has('subtitle'))document.querySelector('[data-bind="subtitle"]')?.closest('.field')?.remove();if(!has('title')){const label=document.querySelector('[data-bind="title"]')?.previousElementSibling;if(label)label.textContent='작업 이름';}document.querySelector('[data-bind="note"]')?.closest('details')?.remove();if(!has('body')&&$('bodyInput')){const notice=document.createElement('div');notice.className='note sand';notice.textContent='이 틀에는 전체 본문 입력칸이 없어요. 아래 원고는 보관되며, 별도 입력칸으로 내용을 작성할 수 있어요.';$('bodyInput').before(notice);}}
  function library(){const presets=state.presets.filter(p=>(filter!=='favorite'||p.favorite)&&(filter==='all'||filter==='favorite'||p.category===filter)&&(!query||(p.name+' '+p.description).toLowerCase().includes(query.toLowerCase())));const logs=state.logs.filter(x=>!query||x.title.toLowerCase().includes(query.toLowerCase()));
    return `<div class="library-shell"><aside class="library-nav" aria-label="프리셋 분류"><div class="eyebrow">PRESETS</div>${[['all','전체'],['favorite','즐겨찾기'],['문서','# 문서'],['대화','# 대화'],['기록','# 기록'],['장르','# 장르'],['내 프리셋','# 내 프리셋']].map(([value,label])=>button(label+'<small>'+state.presets.filter(p=>value==='all'||(value==='favorite'?p.favorite:p.category===value)).length+'</small>','filter',`data-value="${value}"`,filter===value?'active':'')).join('')}<div class="nav-backup">${button('전체 백업 내려받기','backup')}${button('백업에서 복원','import')}<button id="pmReviewAll" data-action="review-drafts" ${knownDrafts?'':'hidden'}>작업 사본 확인</button></div></aside><div class="library"><div class="library-tabs">${button(`프리셋 <span class="badge">${state.presets.length}</span>`,'library-tab','data-value="presets"',libraryTab==='presets'?'active':'')}${button(`작성한 로그 <span class="badge pink">${state.logs.length}</span>`,'library-tab','data-value="logs"',libraryTab==='logs'?'active':'')}</div><div class="library-toolbar"><input id="librarySearch" class="search" placeholder="이름·태그로 찾기" aria-label="보관함 검색" value="${e(query)}"><span class="spacer"></span>${libraryTab==='presets'?button('순서 변경','preset-order'):''}${button('파일 가져오기','import')}${button(libraryTab==='presets'?'프리셋 내보내기':'전체 백업','export-library')}${button('+ HTML로 새 프리셋','route','data-value="maker"','primary')}</div>${libraryTab==='presets'?`<div class="preset-grid">${presets.map(p=>presetCard(p)).join('')}</div>${!presets.length?'<div class="empty"><h3>조건에 맞는 프리셋이 없어요</h3><p>다른 이름이나 태그로 찾아보세요.</p></div>':''}<div class="row recent-heading"><h2>최근 작성한 로그</h2><span class="badge pink">${state.logs.length}</span>${button('모두 보기 →','library-tab','data-value="logs"','text-button spacer')}</div>${logsView(state.logs.slice(0,3))}`:logsView(logs)}<div class="library-foot"><span><i class="dot"></i>이 브라우저에 자동 저장됩니다.</span><span>작업을 옮기거나 보관하려면 전체 백업을 내려받으세요.</span>${button('전체 백업','backup','','text-button')}${button('복원','import','','text-button')}</div></div></div>`;
  }
  function presetCard(p){return `<article class="preset-card"><button class="thumbnail" data-action="new-log" data-id="${e(p.id)}" aria-label="${e(p.name)} 프리셋으로 로그 쓰기"><iframe tabindex="-1" title="${e(p.name)} 디자인 썸네일" data-thumb="${e(p.id)}" sandbox=""></iframe></button><div class="card-name"><h3>${e(p.name)}</h3>${button(p.favorite?'★':'☆','favorite',`data-id="${e(p.id)}" aria-label="${e(p.name)} 즐겨찾기" aria-pressed="${!!p.favorite}"`,'star '+(p.favorite?'on':''))}</div><div class="card-meta">${e(p.description||'내 HTML 프리셋')}</div><div class="card-footer">${button('로그 쓰기 ↗','new-log',`data-id="${e(p.id)}"`,'text-button small')}${button('복제','duplicate-preset',`data-id="${e(p.id)}"`,'text-button small')}${button('⋯','preset-menu',`data-id="${e(p.id)}" aria-label="${e(p.name)} 관리"`,'text-button small')}</div></article>`;}
  function logsView(logs){if(!logs.length)return `<div class="empty"><div class="empty-symbol">✧</div><h3>첫 번째 이야기를 기다리고 있어요</h3><p>프리셋에서 ‘로그 쓰기’를 누르면 새 작업이 시작돼요.</p>${button('기본 프리셋으로 시작','new-log',`data-id="${e(state.presets[0]?.id||'')}"`,'soft')}</div>`;return `<div class="log-grid">${logs.map(l=>`<article class="log-card"><div class="row between"><h3>${e(l.title||'제목 없는 로그')}</h3>${button('⋯','log-menu',`data-id="${e(l.id)}" aria-label="로그 관리"`,'icon-button')}</div><p>${e(l.preset.name)} · ${new Date(l.updatedAt).toLocaleDateString('ko-KR')}</p><div class="row between"><span class="badge"><i class="dot"></i>저장한 작업</span>${button('이어서 쓰기 →','open-log',`data-id="${e(l.id)}"`,'text-button small')}</div></article>`).join('')}</div>`;}
  function hydrateThumbs(){document.querySelectorAll('[data-thumb]').forEach(frame=>{const p=state.presets.find(x=>x.id===frame.dataset.thumb);const sample=P.createLog(p);const html=p.design?window.PMDesign.render(sample,{placeholders:true}):P.render(sample);frame.srcdoc=P.documentHTML('<style>html,body{overflow:hidden}</style>'+html);const scale=frame.parentElement.clientWidth/640;frame.style.transform=`scale(${scale})`;});}
  const folioLog = l=>window.PMFolio.isFolio(l.preset.kind);
  // Profiles belong to the log and survive a change of layout.
  function folioSelect(label,key,value,choices){
    return '<label class="field"><span>'+e(label)+'</span><select data-bind="'+key+'">'+
      choices.map(([k,name])=>'<option value="'+e(k)+'" '+(k===value?'selected':'')+'>'+e(name)+'</option>').join('')+'</select></label>';
  }
  function folioOptions(l){
    const check=(key,label,on)=>`<label class="field row"><input type="checkbox" data-bind="${key}" ${on?'checked':''}> ${label}</label>`;
    return `<details id="folioOptions" class="special"><summary>아카이브 · 태그 · 접기 설정</summary>
      ${field('아카이브 표기','folioArchive',l.folioArchive,'text','placeholder="No. 01 · Selected Archive"')}
      ${field('태그 (쉼표로 구분)','folioTags',l.folioTags,'text','placeholder="판타지, 로맨스"')}
      ${folioSelect('처음 펼칠 장면','folioOpen',l.folioOpen||'default',[['default','디자인 기본'],['all','모두 펼침'],['first','첫 장면만 펼침'],['none','모두 접음']])}
      <p class="field-hint">디자인 기본은 Reading Page에서 첫 장면만, 나머지는 모두 펼칩니다.</p>
      ${check('folioNumbers','번호 표시',l.folioNumbers!==false)}
      ${check('folioSpeakers','접기 제목에 화자 표시',l.folioSpeakers)}
      ${check('folioTitles','접기 제목에 장면 이름 표시',l.folioTitles)}
    </details>`;
  }
  function folioScene(l,i){
    if(!folioLog(l))return '';
    const s=l.scenes[i],key='scenes.'+i+'.';
    const roles=[['auto','미지정'],['char','캐릭터'],['user','페르소나']];
    (l.folioPeople||[]).slice(2).forEach((p,j)=>roles.push(['cast-'+j,'추가 인물 '+(j+1)]));
    roles.push(['other','직접 입력']);
    return `<div style="padding:10px 4px">
      <div class="field-grid">${folioSelect('장면 화자',key+'folioRole',s.folioRole||'auto',roles)}
      ${field('화자 이름 (선택)',key+'folioSpeaker',s.folioSpeaker,'text','placeholder="프로필 이름 사용"')}</div>
      ${field('접기 제목 (선택)',key+'folioCaption',s.folioCaption,'text','placeholder="비우면 공통 설정 사용"')}
      ${folioSelect('처음 표시 상태',key+'folioOpen',s.folioOpen||'inherit',[['inherit','공통 설정 사용'],['open','펼침'],['closed','접음']])}
    </div>`;
  }
  function portraitControls(p,key){
    return [['zoom','확대',100,200,100],['x','가로 위치',0,100,50],['y','세로 위치',0,100,25]].map(([k,label,min,max,base])=>
      `<label class="range-row"><span>${label}</span><input type="range" min="${min}" max="${max}" step="${k==='zoom'?5:1}" data-bind="${key+k}" value="${e(p[k]??base)}"><output data-range-value="${key+k}">${e(p[k]??base)}%</output></label>`).join('');
  }
  const folioAPI=window.PMFolio;
  function portraitStatus(log,index){
    const result=folioAPI.publishedPhoto(log,index);
    return result.message||(result.url?'게시용 HTML에 가공된 사진을 사용합니다. 편집할 때는 원본이 유지됩니다.':'');
  }
  function showPortraitStatus(log){
    document.querySelectorAll('[data-png-status]').forEach(el=>{
      const i=Number(el.dataset.pngStatus);
      const message=portraitStatus(log,i);
      el.textContent=message;el.hidden=!message;
      const button=el.closest('[data-person]').querySelector('[data-action="folio-png"]');
      button.disabled=!P.url(log.folioPeople[i].src,true)||button.dataset.busy==='1';
    });
  }
  function resetOriginal(person){
    if(person.pngUrl)person.photoRevision=P.uid();
  }
  async function savePortrait(log,index,btn){
    const p=log.folioPeople[index];
    const name=['캐릭터','페르소나'][index]||'추가인물'+(index-1);
    const filename=log.preset.name+'-'+name+'.png';
    const msg=btn.closest('[data-person]').querySelector('[data-png-status]');
    btn.dataset.busy='1';btn.disabled=true;
    msg.hidden=false;msg.textContent='사진을 만드는 중입니다.';
    try{
      const blob=await folioAPI.portraitPng(log,index);
      download(filename,blob,'image/png');
      msg.textContent='PNG를 아카라이브에 올린 뒤 아래 칸에 이미지 주소를 붙여넣으세요.';
    }catch(error){
      msg.textContent=error.message;
    }finally{
      delete btn.dataset.busy;
      btn.disabled=!P.url(p.src,true);
    }
  }
  function photoNotice(log,doc,html){
    if(!folioLog(log))return /data:image/.test(html)?'<div class="note sand" style="margin-bottom:12px">파일 이미지를 포함하고 있어요. 게시판이 파일 이미지 주소를 요구하면 먼저 이미지 탭에서 게시용 주소로 교체해 주세요.</div>':'';
    const tips=[];
    let embedded=0,stale=0;
    for(const [i,p] of (log.folioPeople||[]).entries()){
      const pub=folioAPI.publishedPhoto(log,i);
      if(pub.message)stale++;
      if(!pub.url&&/^data:image\//i.test(P.url(p.src,true)))embedded++;
    }
    if(stale)tips.push('가공 PNG 주소 '+stale+'개를 적용하지 못했습니다. 내용 → 프로필에서 변경된 설정과 주소를 확인하세요.');
    if(embedded)tips.push('프로필 사진 '+embedded+'장이 파일로 포함돼 있습니다. 아카 게시 전 내용 → 프로필 · PROMPT · MODEL에서 사진 주소를 입력하세요. 자른 모양을 유지하려면 PNG를 저장하고 업로드한 뒤 가공 PNG 게시 주소를 연결하세요.');
    if(doc.querySelectorAll('img[src^="data:image/" i]').length>embedded)
      tips.push('본문이나 미디어에 파일 이미지가 포함돼 있습니다. 미디어 탭 또는 원고에서 게시용 주소로 교체하세요.');
    return tips.length?'<div class="note sand" style="margin-bottom:12px">'+tips.join('<br>')+'</div>':'';
  }
  function profilePanel(l){
    const people=l.folioPeople??=[{},{}];
    const photo=(p,i)=>{
      const key='folioPeople.'+i+'.',src=P.url(p.src,true),file=src.startsWith('data:'),notice=portraitStatus(l,i);
      const label=i===0?'캐릭터':i===1?'페르소나':'추가 인물 '+(i-1);
      return `<div style="border-top:1px solid #88888844;padding:14px 0" data-person="${i}">
        <div class="row between"><h3>${label}</h3>${i>1?button('인물 삭제','folio-remove','data-index="'+i+'"','text-button small'):''}</div>
        <div class="row wrap" style="margin:10px 0">
          <img data-portrait="${i}" ${src?'src="'+e(src)+'"':'hidden'} alt="${label} 사진" style="width:54px;height:64px;object-fit:cover;border-radius:4px">
          ${button(src?'사진 교체':'사진 선택','folio-upload','data-index="'+i+'"','soft')}
          ${button('사진 비우기','folio-clear','data-index="'+i+'"','text-button small')}
        </div>
        ${field('사진 주소 (파일 대신 사용)',key+'src',file?'':src,'url','placeholder="https://…"')}
        ${portraitControls(p,key)}
        <div style="margin:10px 0 14px">
          ${button('자른 사진 PNG 저장','folio-png','data-index="'+i+'"'+(src?'':' disabled'),'soft')}
          <p class="field-hint" data-png-status="${i}" role="status" ${notice?'':'hidden'}>${e(notice)}</p>
          ${field('가공 PNG 게시 주소 (선택)',key+'pngUrl',p.pngUrl||'','url','placeholder="https://… 또는 //ac.arca.live/…"')}
        </div>
        ${field('이름',key+'name',p.name)}
        <label class="field"><span>소개</span><textarea rows="2" data-bind="${key}note">${e(p.note)}</textarea></label>
      </div>`;
    };
    return `<details id="folioProfiles" class="special"><summary>프로필 · PROMPT · MODEL</summary>
      <p class="field-hint">입력한 항목만 표시합니다. Reading Page에서 로그 제목을 비우면 두 인물의 이름을 제목으로 사용합니다.</p>
      <p class="field-hint">아카라이브에서 모양과 확대 위치를 유지하려면 자른 사진을 PNG로 저장한 뒤 해당 글에 업로드하세요. 가공 PNG 게시 주소에 업로드한 이미지 주소를 넣으면 원본에 다시 확대를 적용하지 않습니다.</p>
      ${people.map(photo).join('')}
      ${button('+ 인물 추가','folio-add','','soft')}
      <div style="margin-top:18px">${field('PROMPT','folioPrompt',l.folioPrompt)}${field('MODEL','folioModel',l.folioModel)}</div>
    </details>`;
  }
  function updatePeople(l,index){
    const panel=$('folioProfiles');
    dirty();
    if(!panel||current()!==l)return;
    panel.outerHTML=profilePanel(l);
    l.scenes.forEach((scene,i)=>{
      const select=document.querySelector('select[data-bind="scenes.'+i+'.folioRole"]');
      if(select){
        const temp=document.createElement('div');
        temp.innerHTML=folioScene(l,i);
        select.replaceWith(temp.querySelector('select'));
      }
    });
    $('folioProfiles').open=true;
    if(index!=null)$('folioProfiles').querySelector('[data-person="'+index+'"] input[data-bind$=".name"]')?.focus();
    updatePreview();
  }
  async function uploadPortrait(l,person,file){
    if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)||file.size>10*1024*1024)
      return toast('10MB 이하 PNG·JPEG·WebP·GIF 파일을 선택해 주세요.');
    const data=await new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result);
      reader.onerror=()=>reject(new Error('사진을 읽지 못했어요.'));
      reader.readAsDataURL(file);
    });
    if(!l.folioPeople.includes(person))return;
    resetOriginal(person);
    person.src=data;
    updatePeople(l);
  }
  function folioMedia(l){
    const v=l.values;
    const modes=[['image','이미지'],['youtube','유튜브 영상'],['none','없음']];
    const picker='<label class="field"><span>제목 아래에 표시할 미디어</span><select data-bind="values.mode">'+modes.map(([id,name])=>`<option value="${id}" ${v.mode===id?'selected':''}>${name}</option>`).join('')+'</select></label>';
    if(v.mode==='none')return picker+'<p class="field-hint">이미지와 영상, 설명을 모두 숨깁니다. 입력한 내용은 유지됩니다.</p>';
    const caption=field('미디어 설명 (선택)','values.caption',v.caption);
    if(v.mode==='image')return picker+caption+imagesPanel(l);
    return picker+field('유튜브 주소','values.youtube',v.youtube,'url','placeholder="https://youtu.be/…"')+
      '<p class="field-hint" id="folioHint" aria-live="polite">'+folioHint(v.youtube)+'</p>'+caption;
  }
  function folioHint(url){
    if(url&&!window.PMFolio.videoId(url))return '영상 ID를 확인할 수 없어 내보내기에서 제외됩니다. 유튜브 영상 링크를 확인해 주세요.';
    return '일반 영상, 공유 링크, Shorts 주소를 지원합니다. 게시판이 iframe을 차단하면 재생되지 않습니다.';
  }
  function folioStyle(l){
    const s=l.style;
    const fonts=['Noto Serif KR','Pretendard','Gowun Batang','Nanum Pen Script','Gaegu','Jua','Black Han Sans','Nanum Gothic Coding','JetBrains Mono'];
    return '<datalist id="folioFonts">'+fonts.map(name=>'<option value="'+name+'"></option>').join('')+'</datalist>'+
      field('제목 폰트','style.titleFont',s.titleFont,'text','list="folioFonts"')+
      '<div class="field-grid">'+field('제목 크기 (px)','style.titleSize',s.titleSize,'number','min="9" max="96"')+
      field('제목 색','style.heading',s.heading,'color')+field('대사 색','style.dialogue',s.dialogue,'color')+
      field('대사 강조 배경','style.highlight',s.highlight,'color')+'</div>'+
      field('본문 폰트','style.font',s.font,'text','list="folioFonts"');
  }
  function editor(){const l=current();if(!l)return '';return `<div class="work-titlebar"><div><h1 id="editorHeading">${e(l.title||'제목 없는 로그')}</h1><div class="meta"><span id="presetLabel">${e(l.preset.name)}</span> ${button('교체','switch-preset','','text-button small')}<span class="badge">이 로그에만 적용</span></div><div class="pm-rail" role="group" aria-label="작업 도구"><button data-action="pm-undo" title="실행 취소 (Ctrl+Z)">↶ 실행 취소</button><button data-action="pm-redo" title="다시 실행 (Ctrl+Shift+Z)">↷ 다시 실행</button><button data-action="pm-find" title="설정 찾기 (Ctrl+K)">설정 찾기</button><button data-action="pm-transfer">장면 복사</button></div></div><div class="work-actions"><button data-action="plus" class="soft">편집 · 발췌</button><button data-action="quote">명대사 컷</button><button data-action="publish">이미지 · 분할</button>${button('새 로그','new-log',`data-id="${e(l.preset.id)}"`)}${button('프로젝트 저장 ↓','export-project')}${button('게시용 HTML','export-html','','primary')}</div></div><div class="mobile-switch">${button('입력','mobile-view','data-value="input"',mobilePreview?'':'soft')}${button('미리보기','mobile-view','data-value="preview"',mobilePreview?'soft':'')}</div>${l.preset.kind==='simple-log'?'<div id="simpleEditor"></div>':editorWorkspace(l)}`;}
  function stepHistory(direction){
    const log=current(),root=$('simpleEditor')?.shadowRoot;
    if(!log)return;
    const active=root?.querySelector('.tabs .on')?.dataset.tab;
    const page=active==='content'?root?.querySelector('.parts .on')?.dataset.tab:active;
    const offset=root?.querySelector('.ed')?.scrollTop||0;
    if(!timeline.step(log,direction))return toast('이 탭에서 더 이상 바꿀 기록이 없어요.');
    PMSimple.leave(log);mediaScene='';imageSlot='main';editorTab=editorTab||'content';
    dirty();render();
    const next=$('simpleEditor')?.shadowRoot;
    if(page && next){
      next.querySelector('[data-tab="'+page+'"]')?.click();
      next.querySelector('.ed').scrollTop=offset;
    }
    toast(direction==='undo'?'변경을 되돌렸어요.':'변경을 다시 실행했어요.');
  }
  function showStyle(key) {
    if(typeof key==='object'){
      editorTab='content';mobilePreview=false;render();
      if(!PMWorkshop.focusTarget(current(),key.field))toast('이 프리셋에 표시된 설정을 확인해 주세요.');
      return;
    }
    editorTab='style';
    mobilePreview=false;
    render();
    const input=app.querySelector('[data-bind="style.'+key+'"]');
    input?.focus({preventScroll:true});
    input?.scrollIntoView({block:'center'});
  }
  function editorWorkspace(l){return `<div class="workspace ${mobilePreview?'show-preview':''}"><section class="editor-panel"><div class="panel-tabs">${[['content','내용'],['images',folioLog(l)?'미디어':'이미지'],['style','모양']].map(([value,label])=>button(label,'editor-tab',`data-value="${value}"`,editorTab===value?'active':'')).join('')}</div><div class="panel-content">${editorTab==='content'?contentPanel(l):editorTab==='images'?(folioLog(l)?folioMedia(l):imagesPanel(l)):stylePanel(l)}</div></section>${previewPanel('editor-preview')}</div>`;}
  // An embedded photo is an independent manuscript row, not millions of letters.
  // Count its optional caption but leave both the source and export intact.
  function bodyLength(body) {
    if (!/data:image\//i.test(body)) return body.length;
    let total = 0, rows = 0;
    for (let line of body.split('\n')) {
      if (/^\s*\[IMG(?:\s+|:)data:image\//i.test(line) && line.trimEnd().endsWith(']')) {
        const bar = line.indexOf('|');
        if (bar < 0) continue;
        line = line.slice(bar + 1, line.lastIndexOf(']')).trim();
        if (!line) continue;
      }
      total += line.length + (rows++ ? 1 : 0);
    }
    return total;
  }
  function contentPanel(l){return `<div class="field-grid">${field(l.preset.design?.editor?.titleLabel||'로그 제목','title',l.title)}${!l.preset.design||l.preset.design.config.subtitle?field(l.preset.design?.editor?.subtitleLabel||'부제','subtitle',l.subtitle):''}</div>${folioLog(l)?profilePanel(l)+folioOptions(l):''}<div class="row between section-heading"><h3>로그 원고</h3><span class="badge">통째로 붙여넣기</span></div><p class="field-hint" style="margin-bottom:12px">서술과 대사를 한 번에 넣으세요. 화자가 있는 대사도 함께 읽어드려요.</p>${findOpen?findPanel():''}<div class="format-toolbar">${button('<b>B</b>','format','data-format="bold" title="굵게"')}${button('<i>강조</i>','format','data-format="em"')}${button('구분선','format','data-format="hr"')}${button('접기','format','data-format="fold"')}${button('화자','format','data-format="speaker"')}${button('찾기·바꾸기','find','','spacer')}</div><textarea id="bodyInput" class="body-input" data-scene-body="${e(l.scenes[0].id)}" aria-label="전체 로그 원고" spellcheck="false"></textarea><div class="source-summary"><span id="charCount">${l.scenes.reduce((n,s)=>n+bodyLength(s.body),0).toLocaleString()}자 · ${l.scenes.length}개 장면</span>${button('문법 안내','syntax','','text-button small')}</div><div class="row between"><h3>${e(l.preset.design?.editor?.unit||'장면')}</h3>${button('+ '+(l.preset.design?.editor?.unit||'장면')+' 추가','add-scene','','text-button small')}</div><div class="scene"><div class="scene-bar"><span class="badge">01</span><input aria-label="첫 장면 이름" data-scene-title="${e(l.scenes[0].id)}" value="${e(l.scenes[0].title)}">${sceneButtons(l.scenes[0],0)}</div>${folioScene(l,0)}${l.scenes[0].hidden?'<div class="note">이 장면은 출력에서 숨겨져 있어요.</div>':''}</div>${l.scenes.slice(1).map((s,i)=>`<details class="scene ${s.hidden?'hidden-scene':''}"><summary class="scene-bar"><span class="badge">${String(i+2).padStart(2,'0')}</span><span>${e(s.title)}</span><span class="spacer muted">${bodyLength(s.body)}자 ${s.hidden?'· 숨김':''}</span></summary><div class="scene-body"><div class="row">${field('장면 이름','',s.title,'text',`data-scene-title="${e(s.id)}"`)}${sceneButtons(s,i+1)}</div>${folioScene(l,i+1)}<textarea data-scene-body="${e(s.id)}" aria-label="${e(s.title)} 원고"></textarea></div></details>`).join('')}${(l.preset.design?.editor&&l.preset.design.config.subtitle||l.preset.fields?.some(f=>f.role==='scene-subtitle'))?l.scenes.map((s,i)=>field((i+1)+'번 장면 부제','scenes.'+i+'.subtitle',s.subtitle||'')).join(''):''}${specialPanel(l)}${customPanel(l)}<details class="special"><summary>추가 링크 · 메모</summary>${field('추가 참고 링크','link',l.link,'url')}<label class="field"><span>추가 메모</span><textarea data-bind="note" rows="3">${e(l.note)}</textarea></label></details>${l.orphaned?.length?`<details class="special"><summary>보관 항목 <span class="badge pink">${l.orphaned.length}</span></summary><p class="field-hint">이전 프리셋의 전용 설정을 보존했어요. 같은 틀로 돌아가면 다시 연결돼요.</p>${l.orphaned.map(x=>`<div class="note" style="margin-top:8px">${e(x.name)} · 전용 설정 ${Object.keys(x.values||{}).length}개</div>`).join('')}</details>`:''}`;}
  function sceneButtons(s,i){return `<span class="row spacer">${button('↑','move-scene',`data-id="${e(s.id)}" data-value="-1" aria-label="장면 위로" ${i===0?'disabled':''}`,'text-button small')}${button('↓','move-scene',`data-id="${e(s.id)}" data-value="1" aria-label="장면 아래로" ${i===current().scenes.length-1?'disabled':''}`,'text-button small')}${button('복제','duplicate-scene',`data-id="${e(s.id)}"`,'text-button small')}${button(s.hidden?'보이기':'숨기기','hide-scene',`data-id="${e(s.id)}"`,'text-button small')}</span>`;}
  function specialPanel(l){const fields=l.preset.special||[];if(!fields.length)return '';if(l.preset.design?.editor)return `<label class="field"><span>설정을 바꿀 ${e(l.preset.design.editor.unit)}</span><select id="mediaScene">${l.scenes.map(s=>`<option value="${e(s.id)}" ${(mediaScene||l.primarySceneId||l.scenes[0].id)===s.id?'selected':''}>${e(s.title)}${s.hidden?' (숨김)':''}</option>`).join('')}</select></label>`+[...new Set(fields.map(f=>f.group||'설정'))].map(group=>`<details class="special" open><summary>${e(group)}</summary>${fields.filter(f=>(f.group||'설정')===group).map(f=>specialField(f,mediaData(l).values[f.key])).join('')}</details>`).join('');return `<details class="special" ${l.preset.design?'':'open'}><summary>${e(l.preset.name)} ${l.preset.design?'디자인 문구':'설정'} <span class="badge pink">프리셋 전용</span></summary>${fields.map(f=>specialField(f,l.values[f.key])).join('')}</details>`;}
  function specialField(f,value){const bind='values.'+f.key;if(f.type==='textarea')return `<label class="field"><span>${e(f.label)}</span><textarea data-bind="${bind}" rows="3">${e(value)}</textarea></label>`;if(f.type==='list'||f.type==='checklist'){return `<div class="field"><span>${e(f.label)}</span>${(value||[]).map((item,i)=>`<div class="row-list-item">${f.type==='checklist'?`<input type="checkbox" aria-label="목표 완료" data-list-check="${e(f.key)}" data-index="${i}" ${item.done?'checked':''}>`:''}<input type="text" aria-label="${e(f.label)} ${i+1}" data-list-text="${e(f.key)}" data-index="${i}" value="${e(f.type==='list'?item:item.text)}">${button('↑','list-move',`data-key="${e(f.key)}" data-index="${i}" ${i===0?'disabled':''} aria-label="항목 위로"`,'text-button')}${button('×','list-remove',`data-key="${e(f.key)}" data-index="${i}" aria-label="항목 삭제"`,'text-button')}</div>`).join('')}${button('+ 항목 추가','list-add',`data-key="${e(f.key)}"`,'text-button small')}</div>`;}
    if(f.type==='checkbox')return `<label class="field row"><input type="checkbox" data-bind="${bind}" ${value?'checked':''}> ${e(f.label)}</label>`;
    if(f.type==='select')return `<label class="field"><span>${e(f.label)}</span><select data-bind="${bind}">${f.options.map(o=>`<option ${o===value?'selected':''}>${e(o)}</option>`).join('')}</select></label>`;
    if(f.type==='range')return `<label class="field"><span>${e(f.label)} <output data-range-value="${bind}">${e(value)}%</output></span><input type="range" min="0" max="100" data-bind="${bind}" value="${e(value)}"></label>`;
    return field(f.label,bind,value,f.type, f.type==='number'?`min="${f.min??0}" max="${f.max??999999}"`:'');
  }
  function customPanel(l){if(l.preset.kind!=='custom')return '';const fields=l.preset.fields.filter(f=>['text','link','image'].includes(f.role)&&!(f.role==='image'&&l.preset.fields.filter(x=>x.role==='image').length===1));return fields.length?`<details class="special" open><summary>이 HTML의 입력칸</summary>${fields.map(f=>field(f.name,'custom.'+f.id,l.custom[f.id]||'',f.role==='link'?'url':'text')).join('')}</details>`:'';}
  function collectionPanel(l){
    if(!l.preset.design?.editor?.collection)return '';
    const photos=window.PMEditors.collection(l,mediaData(l));
    return `<details class="special" open><summary>필름 사진 ${photos.filter(p=>!p.hidden).length}장</summary>${photos.map((p,i)=>`<div class="film-row"><span>${i+1}</span><input aria-label="사진 ${i+1} 설명" data-film-caption="${e(p.id)}" value="${e(p.caption)}">${button('편집','film-select',`data-id="${e(p.id)}"`)}${button('복제','film-copy',`data-id="${e(p.id)}"`)}${button('↑','film-up',`data-id="${e(p.id)}" ${i===0?'disabled':''} aria-label="사진 ${i+1} 위로"`)}${button('↓','film-down',`data-id="${e(p.id)}" ${i===photos.length-1?'disabled':''} aria-label="사진 ${i+1} 아래로"`)}${button(p.hidden?'보이기':'숨기기','film-hide',`data-id="${e(p.id)}"`)}</div>`).join('')}${button('+ 사진 추가','film-add','','soft')}</details>`;
  }
  function imageChoices(l){return [...(l.preset.design?.images||[]),...window.PMEditors.collection(l,mediaData(l)).map((p,i)=>({id:'film:'+p.id,label:'필름 '+(i+1)+' · '+p.caption+(p.hidden?' (숨김)':'')}))];}
  function imagesPanel(l){const framed=['cheki','polaroid','photocard'].includes(l.preset.kind),img=activeImage(l),imageBind='activePhoto';return `<h3 style="margin-bottom:14px">이미지</h3>${l.preset.design?.editor?`<label class="field"><span>이미지를 넣을 ${e(l.preset.design.editor.unit)}</span><select id="mediaScene">${l.scenes.map(s=>`<option value="${e(s.id)}" ${(mediaScene||l.primarySceneId||l.scenes[0].id)===s.id?'selected':''}>${e(s.title)}${s.hidden?' (숨김)':''}</option>`).join('')}</select></label>`:''}${l.preset.design?`<label class="field"><span>바꿀 이미지</span><select id="imageSlot">${imageChoices(l).map(i=>`<option value="${i.id}" ${i.id===imageSlot?'selected':''}>${e(i.label)}</option>`).join('')}</select></label>`:''}${collectionPanel(l)}<div class="note" style="margin-bottom:18px">이미지가 없으면 해당 공간도 함께 숨겨져요.</div>${img.src?`<img class="image-preview" src="${e(P.url(img.src,true))}" alt="현재 대표 이미지"><div class="row" style="margin-bottom:15px">${button('이미지 교체','image-file','','soft')}${button('이미지 삭제','image-clear','','text-button')}</div>`:`<div class="image-drop" id="imageDrop" role="button" tabindex="0" data-action="image-file"><strong>이미지를 여기에 놓으세요</strong><small>파일 선택 · 끌어놓기 · Ctrl+V 붙여넣기</small></div>`}<div style="margin-top:20px">${field('이미지 주소',imageBind+'.src',img.src.startsWith('data:')?'':img.src,'url','placeholder="https://…"')}</div><label class="field"><span>비율</span><select data-bind="${imageBind}.ratio">${[['auto','원본'],[img.ratio,img.ratio==='auto'?'원본':img.ratio.replace(/\s*\/\s*/g,':')],['16/9','16:9'],['4/3','4:3'],['1/1','1:1'],['3/4','3:4'],['46/62','체키 사진 46:62']].map(([v,t])=>`<option value="${v}" ${v===img.ratio?'selected':''}>${t}</option>`).join('')}</select></label>${[['width','크기',10,100],['x','가로 위치',0,100],['y','세로 위치',0,100]].map(([k,t,min,max])=>`<label class="range-row"><span>${t}</span><input type="range" min="${min}" max="${max}" value="${img[k]}" data-bind="${imageBind}.${k}"><output data-range-value="${imageBind}.${k}">${img[k]}%</output></label>`).join('')}<p class="field-hint">위치는 비율에 맞춰 잘린 사진에서 보이는 부분을 조절해요.</p>${button(framed?'프레임 포함 한 장 PNG 저장':'사진 영역만 PNG 저장',framed?'card-png':'photo-only','','soft')}${l.preset.kind==='photocard'?button('뒷면 PNG 저장','card-back-png','','soft'):''}<p class="field-hint">${framed?'사진·프레임·안의 글씨·스티커를 함께 저장해요. 체키는 테이프와 기울기 없이 반듯하게 저장돼요. 바깥 제목·본문은 제외해요.':'현재 비율과 위치로 사진 영역만 저장해요.'}</p>`;}
  function stylePanel(l){return `<h3 style="margin-bottom:15px">글과 여백</h3><div class="note" style="margin-bottom:20px">변경한 모양은 현재 로그에만 저장돼요.</div>${folioLog(l)?folioStyle(l):field('폰트 이름 직접 입력','style.font',l.style.font)}<p class="field-hint" style="margin-top:-10px;margin-bottom:18px">설치된 폰트 이름을 쓸 수 있어요. 다른 기기에는 대체 글꼴이 표시될 수 있어요.</p><div class="field-grid">${field('글자 크기 (px)','style.size',l.style.size,'number','min="9" max="64" step="1"')}${field('줄 간격','style.line',l.style.line,'number','min="1" max="3" step="0.1"')}${field('안쪽 여백 (px)','style.padding',l.style.padding,'number','min="0" max="100" step="2"')}</div><div class="section-heading"><h3>색상</h3></div><div class="field-grid">${field('본문','style.ink',l.style.ink,'color')}${field('배경','style.paper',l.style.paper,'color')}${field('강조','style.accent',l.style.accent,'color')}</div><div class="row" style="margin:10px 0 22px">${P.palette.map(c=>button('', 'accent',`data-value="${c}" style="background:${c};width:33px;height:33px;padding:0" aria-label="강조색 ${c}"`)).join('')}</div><details class="special"><summary>특정 장면만 조절</summary><label class="field"><span>장면</span><select id="styleScene">${l.scenes.map(s=>`<option value="${e(s.id)}">${e(s.title)}</option>`).join('')}</select></label><div class="field-grid"><label class="field"><span>글자 크기</span><input id="sceneSize" type="number" min="9" max="64" value="${l.style.size}"></label><label class="field"><span>본문 색</span><input id="sceneInk" type="color" value="${l.style.ink}"></label></div>${button('선택 장면에 적용','scene-style','','soft')}</details>${button('현재 모양을 새 프리셋으로 저장','save-styled-preset','','soft')}`;}
  function previewPanel(cls=''){return `<section class="preview-panel ${cls}"><div class="preview-toolbar"><span>미리보기 <span style="opacity:.6">· 누르면 입력칸으로 이동</span></span><div class="segmented">${button('PC','device','data-value="pc"',device==='pc'?'active':'')}${button('모바일','device','data-value="mobile"',device==='mobile'?'active':'')}</div></div><div class="preview-scroll"><iframe id="previewFrame" title="로그 실시간 미리보기" class="preview-frame ${device==='mobile'?'mobile':''}" sandbox="allow-scripts"></iframe></div><div class="preview-note">디자인의 색을 그대로 볼 수 있도록 중립 배경을 사용해요.</div></section>`;}
  function findPanel(){return `<div class="find-box"><div class="row"><input id="findText" aria-label="찾을 내용" placeholder="찾을 내용"><input id="replaceText" aria-label="바꿀 내용" placeholder="바꿀 내용"></div><div class="row"><label style="font-size:11px"><input id="includeHidden" type="checkbox"> 숨긴 장면 포함</label>${button('모두 바꾸기','replace-all','','small spacer')}${button('닫기','find','','text-button small')}</div></div>`;}
  function makerView(){if(!maker?.html)return `<div class="import-start"><div class="import-hero"><div class="eyebrow">MAKE YOUR OWN PRESET</div><h1>좋아하는 디자인을, 나만의 틀로.</h1><p>HTML을 가져와 바꿔 쓸 부분을 골라 주세요.</p></div><div class="panel-card"><div class="row between" style="margin-bottom:14px"><h3>원본 HTML</h3>${button('HTML 파일 열기','html-file','','small')}</div><textarea id="htmlSource" class="code-input" aria-label="가져올 HTML" placeholder="&lt;div style=…&gt;\n  HTML 코드를 여기에 붙여넣으세요.\n&lt;/div&gt;">${e(maker?.original||'')}</textarea><div class="import-bottom"><span class="muted" style="font-size:12px">자동으로 찾지 못한 부분도 원본에 남겨둡니다.</span><span class="spacer"></span>${button('예시 HTML로 시작','sample-html','','soft')}${button('분석하고 부분 지정 →','analyze','','primary')}</div></div></div>`;
    const fieldSelected=maker.fields.find(f=>f.id===selectedNode?.id),confirmed=maker.fields.filter(f=>f.confirmed);return `<div class="maker-heading"><div><div class="eyebrow">HTML → YOUR PRESET</div><h1>바꿔 쓸 부분을 골라주세요</h1></div><div class="steps"><span class="step">1 가져오기 ✓</span><span class="step active">2 후보 확인 · 부분 지정</span><span class="step">3 이름 붙여 등록</span></div></div><div class="maker-layout"><aside class="maker-left"><div class="panel-card"><div class="row between"><h3>원본 HTML</h3><small>${maker.original.length.toLocaleString()}자</small></div><textarea id="makerSource" class="code-input" aria-label="원본 HTML">${e(maker.original)}</textarea><div class="row" style="margin-top:10px">${button('다시 분석','reanalyze','','small soft')}${button('파일 열기','html-file','','small')}</div></div><div class="panel-card"><h3>자동으로 찾은 것</h3>${[['title','제목'],['body','긴 본문'],['image','이미지'],['link','링크'],['repeat','반복 구역'],['text','짧은 글']].map(([r,t])=>`<div class="detect-row"><span>${t}</span><span class="badge">${maker.fields.filter(f=>f.role===r).length}</span></div>`).join('')}<p class="field-hint" style="margin-top:14px">후보를 누르고 역할을 확인해 주세요.<br>다른 부분은 미리보기에서 직접 고를 수 있어요.</p></div></aside>${previewPanel('maker-preview')}<aside class="maker-right"><div class="unassigned"><b>미확인 후보 ${maker.fields.filter(f=>!f.confirmed).length}개</b><br>지정하지 않은 부분은 원래 HTML에 남아요.</div>${selectedNode?`<div class="panel-card selection-card"><div class="row between"><h3>선택한 부분</h3><small>${e(selectedNode.tag||'')}</small></div><p class="field-hint" style="margin-bottom:13px;max-height:65px;overflow:auto">${e(selectedNode.text||fieldSelected?.default||'')}</p><label class="field"><span>역할</span><select id="fieldRole">${Object.entries(P.fieldNames).map(([r,t])=>`<option value="${r}" ${fieldSelected?.role===r?'selected':''}>${t}</option>`).join('')}</select></label><label class="field"><span>입력칸 이름</span><input id="fieldName" value="${e(fieldSelected?.name||'새 입력칸')}"></label><label class="field"><span>기본값</span><textarea id="fieldDefault" rows="2">${e(fieldSelected?.default||selectedNode.text||'')}</textarea></label>${button('이 역할로 지정','assign-field','','primary')}</div>`:''}<div class="panel-card"><div class="row between" style="margin-bottom:12px"><h3 style="margin:0">입력칸 후보 <span class="badge">${maker.fields.length}</span></h3>${button('모두 확인','confirm-fields','','text-button small')}</div><div class="field-list">${maker.fields.map(f=>`<button class="field-item ${selectedNode?.id===f.id?'active':''}" data-action="select-field" data-id="${e(f.id)}"><b>${f.confirmed?'✓ ':''}${e(f.name)}</b><span>${e(f.role)} · ${e(f.default||'비어 있음')}</span></button>`).join('')}</div></div>${button(`프리셋 등록 → (${confirmed.length}개 지정)`,'register-preset','','primary maker-register')}</aside></div>`;}
  let picturePreviewTimer;
  function updateAfterInput(log, input) {
    // Delay only expensive preview rebuilds during continuous typing.
    // Manuscript updates stay synchronous and the normal autosave interval is unchanged.
    const heavy = input.dataset.sceneBody && log.scenes.some(s =>
      s.body.length > 100000 && /data:image\//i.test(s.body));
    dirty(true, heavy);
    if (heavy) {
      clearTimeout(picturePreviewTimer);
      const frame = $('previewFrame');
      picturePreviewTimer = setTimeout(() => {
        if (frame?.isConnected && current() === log && route === 'editor') updatePreview();
      }, 180);
    } else updatePreview();
  }
  function updatePreview(){clearTimeout(picturePreviewTimer);const frame=$('previewFrame');if(!frame)return;if(route==='maker'){frame.srcdoc=P.documentHTML(maker.html,{interactive:true,mapping:true,fields:maker.fields});}else if(current())frame.srcdoc=P.documentHTML(PlusRender.main(current()),{interactive:true});}
  function selectNode(node){selectedNode=node;render();}
  function showSwitch(){const l=current();modal('내용은 그대로, 틀만 바꾸기',`<p class="muted" style="margin-bottom:17px">새 틀에서 쓰지 않는 전용 설정도 보관합니다.</p><div class="choice-grid">${state.presets.map(p=>`<button class="choice ${l.preset.id===p.id?'active':''}" data-action="apply-preset" data-id="${e(p.id)}"><b>${e(p.name)}</b><small>${e(p.description)}</small></button>`).join('')}</div>`);}
  function applyPreset(id){const l=current(),p=state.presets.find(x=>x.id===id);if(!p)return;if(id===l.preset.id&&l.preset.version===p.version){closeModal();return;}if(l.preset.kind==='simple-log')window.PMSimple.leave(l);
    if(p.kind==='simple-log')window.PMSimple.enter(l,p);
    if(l.preset.kind==='simple-log' && p.kind!=='simple-log' && !l.image?.src && l.simpleLog){
      const cover=PMEditionSettings.mainURL(l.simpleLog,l.preset.edition,false)||PMEditionSettings.mainURL(l.simpleLog,l.preset.edition,true);
      if(cover&&!PMWorkshop.hiddenURLs(l).has(cover))l.image.src=cover;
    }
    const upgrading=id===l.preset.id&&l.preset.version!==p.version;if(upgrading){const backup=P.clone(l);backup.id=P.uid();backup.title+=' · 이전 프리셋 백업';state.logs.unshift(backup);}const old={presetId:l.preset.id,name:l.preset.name,values:P.clone(l.values),custom:P.clone(l.custom),style:P.clone(l.style),styleOverrides:P.clone(l.styleOverrides||{}),designImages:P.clone(l.designImages||{})};l.orphaned=l.orphaned||[];const previous=upgrading?old:l.orphaned.find(x=>x.presetId===id);l.orphaned=l.orphaned.filter(x=>x.presetId!==id&&x.presetId!==old.presetId);l.orphaned.push(old);const fresh=P.createLog(p);imageSlot='main';mediaScene='';l.primarySceneId||=l.scenes[0].id;l.designImages={...(fresh.designImages||{}),...(previous?.designImages||{})};l.preset=fresh.preset;l.values={...fresh.values,...(previous?.values||{})};l.custom={...fresh.custom,...(previous?.custom||{})};l.style=previous?.style||fresh.style;l.styleOverrides=previous?.styleOverrides||{};closeModal();dirty();render();toast(upgrading?'새 형식을 적용하고 이전 로그는 백업 사본으로 보관했어요.':'내용을 보존하고 프리셋을 교체했어요.');}
  function showPresetOrder(focusId='',direction=''){
    const scrollTop=$('presetOrderList')?.scrollTop||0;
    modal('프리셋 순서 변경',`<p class="field-hint">왼쪽 ≡를 잡고 원하는 위치로 끌어 옮기세요. 자동 저장돼요.</p><ol id="presetOrderList" class="preset-order-list">${state.presets.map((p,i)=>`<li data-preset-id="${e(p.id)}">${button('≡','',`data-id="${e(p.id)}" aria-label="${e(p.name)} 끌어서 이동" title="잡고 끌어서 이동"`,'preset-drag-handle')}<span class="preset-order-number">${i+1}</span><span class="preset-order-name">${e(p.name)}</span>${button('↑','move-preset',`data-id="${e(p.id)}" data-value="-1" aria-label="${e(p.name)} 위로" ${i===0?'disabled':''}`)}${button('↓','move-preset',`data-id="${e(p.id)}" data-value="1" aria-label="${e(p.name)} 아래로" ${i===state.presets.length-1?'disabled':''}`)}</li>`).join('')}</ol><div class="dialog-actions">${button('완료','close-dialog','','primary')}</div>`);
    $('presetOrderList').scrollTop=scrollTop;
    if(focusId){const controls=[...$('presetOrderList').querySelectorAll('button')].filter(b=>b.dataset.id===focusId&&!b.disabled);const target=controls.find(b=>b.dataset.value===direction)||controls[0];target?.focus({preventScroll:true});target?.closest('li').scrollIntoView({block:'nearest'});}
  }
  function movePreset(id,direction){
    const from=state.presets.findIndex(p=>p.id===id),to=from+Number(direction);
    if(from<0||![-1,1].includes(Number(direction))||to<0||to>=state.presets.length)return;
    state.presets.splice(to,0,state.presets.splice(from,1)[0]);state.presetOrderCustomized=true;
    dirty(false);render();showPresetOrder(id,direction);
    toast(`${state.presets[to].name}: ${to+1}번째로 이동했어요.`);
  }
  let presetDrag=null;
  function updatePresetDrag(){
    const d=presetDrag;if(!d)return;
    const bounds=d.list.getBoundingClientRect();
    const rows=[...d.list.children].filter(row=>row!==d.row);
    const before=rows.find(row=>{const box=row.getBoundingClientRect();return d.y<box.top+box.height/2;});
    if(before!==d.row.nextElementSibling)d.list.insertBefore(d.row,before||null);
    [...d.list.children].forEach((row,i)=>row.querySelector('.preset-order-number').textContent=i+1);
    const speed=d.y<bounds.top+48?-Math.min(14,(bounds.top+48-d.y)/3):d.y>bounds.bottom-48?Math.min(14,(d.y-bounds.bottom+48)/3):0;
    d.list.scrollTop+=speed;
    d.frame=requestAnimationFrame(updatePresetDrag);
  }
  function finishPresetDrag(commit,refresh=true){
    const d=presetDrag;if(!d)return;
    presetDrag=null;cancelAnimationFrame(d.frame);
    if(d.list.hasPointerCapture(d.pointerId))d.list.releasePointerCapture(d.pointerId);
    d.row.classList.remove('dragging');d.list.classList.remove('is-dragging');
    if(commit&&d.started){
      const ids=[...d.list.children].map(row=>row.dataset.presetId);
      const to=ids.indexOf(d.id),from=state.presets.findIndex(p=>p.id===d.id);
      if(to!==from){
        const byId=new Map(state.presets.map(p=>[p.id,p]));state.presets=ids.map(id=>byId.get(id));state.presetOrderCustomized=true;
        dirty(false);render();toast(`${state.presets[to].name}: ${to+1}번째로 이동했어요.`);
      }
    }
    if(refresh&&dialog.open)showPresetOrder(d.id);
  }
  document.addEventListener('pointerdown',event=>{
    const handle=event.target.closest('.preset-drag-handle');
    if(!handle||event.button!==0||!event.isPrimary||presetDrag)return;
    const list=$('presetOrderList'),row=handle.closest('li');
    event.preventDefault();handle.focus({preventScroll:true});
    presetDrag={id:row.dataset.presetId,row,list,pointerId:event.pointerId,startY:event.clientY,y:event.clientY,started:false,frame:0};
    list.setPointerCapture(event.pointerId);
  });
  document.addEventListener('pointermove',event=>{
    const d=presetDrag;if(!d||event.pointerId!==d.pointerId)return;
    d.y=event.clientY;
    if(!d.started&&Math.abs(d.y-d.startY)>4){d.started=true;d.row.classList.add('dragging');d.list.classList.add('is-dragging');updatePresetDrag();}
  });
  document.addEventListener('pointerup',event=>{if(presetDrag?.pointerId===event.pointerId)finishPresetDrag(true);});
  document.addEventListener('pointercancel',event=>{if(presetDrag?.pointerId===event.pointerId)finishPresetDrag(false);});
  document.addEventListener('lostpointercapture',event=>{if(presetDrag?.pointerId===event.pointerId)finishPresetDrag(false);});
  dialog.addEventListener('cancel',()=>finishPresetDrag(false,false));
  dialog.addEventListener('close',()=>finishPresetDrag(false,false));
  function showPresetMenu(id){const p=state.presets.find(x=>x.id===id);modal(p.name,`<label class="field"><span>프리셋 이름</span><input id="renamePreset" value="${e(p.name)}" maxlength="80"></label><div class="row wrap">${button('이름 저장','rename-preset',`data-id="${e(id)}"`,'primary')}${button('파일로 내보내기','export-preset',`data-id="${e(id)}"`)}${p.kind==='custom'?button('입력칸 편집','edit-preset',`data-id="${e(id)}"`):''}</div><p class="field-hint" style="margin-top:17px">이 프리셋으로 이미 만든 로그는 바뀌지 않아요.</p>`);}
  async function exportHTML(){const l=current();const body=PlusRender.main(l,true),doc=new DOMParser().parseFromString(body,'text/html');doc.querySelectorAll('*').forEach(n=>[...n.attributes].filter(a=>a.name.startsWith('data-pm-')||['data-scene','data-line','data-field'].includes(a.name)).forEach(a=>n.removeAttribute(a.name)));const html=doc.head.innerHTML+doc.body.innerHTML;
    const warning=PlusRender.pairingWarning(l);
    modal('게시용 HTML',`${warning?'<p class="note sand" role="status">'+e(warning)+'</p>':''}<p class="muted" style="margin-bottom:13px">아래 코드를 게시판의 HTML 편집 화면에 붙여넣으세요.</p>${l.preset.kind==='simple-log'?'<p class="muted" style="white-space:pre-line">'+e($('simpleEditor').shadowRoot.getElementById('warn').textContent)+'</p>':photoNotice(l,doc,html)}<div class="note sand"><b>일반 모드용 · 실험 기능</b><p>‘그림까지 복사’는 보관함의 게시 주소를 우선 사용하고, 파일 그림은 정지 PNG로 변환해요. 표지 글자는 그림과 분리될 수 있어요. 움직이는 그림은 게시 주소가 필요해요. 붙여넣은 뒤 업로드와 배치를 확인하세요.</p><button data-action="pm-rich">그림까지 복사</button><div id="pmCopyReport" role="status"></div></div><textarea id="exportCode" class="output-code" aria-label="게시용 HTML" readonly>${e(html)}</textarea><div class="dialog-actions">${button('HTML 복사 → 아카 편집기','open-editor')}${button('HTML 복사 → 이미지 변환','open-image-tool')}${button('HTML 파일 저장','download-html')}${button('HTML 복사','copy-html','','primary')}</div>`);}
  function validatePreset(p){
    if(p?.edition!=null && (p.kind!=='simple-log'||!PMEditions.row(p.edition)))throw Error('지원하지 않는 테마 정보가 있어요.');
    const fieldList=xs=>Array.isArray(xs)&&xs.every(f=>f&&typeof f==='object'&&!Array.isArray(f));
    if(p?.kind==='custom'&&!fieldList(p.fields))throw Error('직접 만든 프리셋의 입력칸을 확인해 주세요.');
    if(p?.design){
      const d=p.design;
      if(typeof d.html!=='string'||!fieldList(d.fields)||!fieldList(d.images)||!d.templates||
         typeof d.templates!=='object'||Object.values(d.templates).some(t=>typeof t!=='string'))
         throw Error('디자인 템플릿 정보가 불완전해요.');
    }
    if(!p||typeof p.name!=='string'||p.name.length>100||!['custom','letter',...P.seeds().map(x=>x.kind)].includes(p.kind))throw new Error('올바른 프리셋 파일이 아니에요.');if(p.kind==='custom'){if(typeof p.html!=='string'||!Array.isArray(p.fields)||p.fields.length>500)throw new Error('입력칸 정보를 읽을 수 없어요.');p.html=P.sanitize(p.html).html;p.fields=p.fields.filter(f=>/^n\d+$/.test(f.id)&&P.fieldRoles.includes(f.role));p.special=[];}else{const base=P.seeds().find(x=>x.kind===p.kind);if(base&&!p.design)p.special=base.special;if(p.design){if(!p.design.html||!Array.isArray(p.design.fields)||!Array.isArray(p.design.images)||!p.design.templates)throw new Error('디자인 정보를 읽을 수 없어요.');p.design.html=P.sanitize(p.design.html).html;for(const key of Object.keys(p.design.templates))p.design.templates[key]=P.sanitize(p.design.templates[key]).html;p.special=p.design.fields;}}return p;}
  let lastBatch=null;
  async function importFile(file){chooseImport(PMWorkshop.parse(await file.text()));}
  function refreshBatch(){
    const bar=$('pmBatch');
    bar.hidden=!lastBatch;
    if(lastBatch)bar.querySelector('span').textContent=`프리셋 ${lastBatch.presets.length}개 · 로그 ${lastBatch.logs.length}개를 사본으로 가져왔어요.${lastBatch.local?' 이 탭에서만 되돌릴 수 있어요.':''}`;
  }
  async function undoImport(){
    if(!lastBatch)return;
    const changed=new Set();
    // Opening a scene can create its default photo controls. Ignore those exact
    // defaults and measured image sizes, keeping all actual edits and timestamps.
    function comparable(item){
      const editor=item.preset?.design?.editor;
      if(!item.simpleLog&&!editor?.repeat)return JSON.stringify(item);
      const copy=P.clone(item);
      if(editor?.repeat && copy.scenes.length>1){
        const key=copy.preset.id;
        const initial=PMEditors.sceneData(copy,{id:''});
        const defaults=[JSON.stringify(initial)];
        if(editor.collection){
          PMEditors.collection(copy,initial);
          defaults.push(JSON.stringify(initial));
        }
        for(const scene of copy.scenes){
          const states=scene.designStates;
          if(!states||scene.id===copy.primarySceneId)continue;
          if(defaults.includes(JSON.stringify(states[key])))delete states[key];
          if(!Object.keys(states).length)delete scene.designStates;
        }
      }
      if(copy.simpleLog){
        for(const img of copy.simpleLog.images||[]){delete img.w;delete img.h;delete img.iconSrc;delete img.liveSig;}
        const cover=copy.simpleLog.cover;
        if(cover){delete cover.iw;delete cover.ih;delete cover.iwSrc;}
      }
      return JSON.stringify(copy);
    }
    for(const key of ['logs','presets']){
      const items=new Map(lastBatch[key].map(item=>[item.id,item]));
      const keep=state[key].filter(item=>{
        if(!items.has(item.id))return true;
        if(comparable(item)!==comparable(items.get(item.id))){
          changed.add(item.id);return true;
        }
        if(key==='presets' && (state.logs.some(log=>log.preset.id===item.id)||maker?.editingId===item.id)){
          changed.add(item.id);return true;
        }
        return false;
      });
      state[key]=keep;
    }
    if(!current())currentId=state.logs.some(l=>l.id===lastBatch.previous)?lastBatch.previous:'';
    lastBatch=null;refreshBatch();dirty(false);setRoute('library');
    if(!await flush() && pendingSave)return;
    toast(changed.size?`가져온 뒤 수정했거나 사용 중인 ${changed.size}개는 보존했어요.`:'방금 가져온 사본만 되돌렸어요.');
  }
  function chooseImport(pack,recovery=false){
    const {rows,notices}=PMWorkshop.catalog(pack);
    const defaultPick=row=>!recovery && (pack.type!=='backup' || row.kind==='log' || !String(row.value.id||'').startsWith('builtin-'));
    const list=rows.map((row,i)=>{
      const val=row.value;
      const info=row.kind==='log'?`${val.preset?.name||''} · 장면 ${val.scenes?.length||0}개${val.simpleLog?' · 보관함 그림 '+(val.simpleLog.images?.length||0)+'장':''}`:val.description||'프리셋';
      return `<label class="pm-item"><input type="checkbox" value="${i}" ${defaultPick(row)?'checked':''}><span><small>${e(row.source || (row.kind==='log'?'로그':'프리셋'))}</small><b>${e(row.name||'제목 없음')}</b><small>${e(info)}</small>${row.warnings.slice(0,8).map(w=>`<small class="pm-caution">${e(w)}</small>`).join('')}${row.warnings.length>8?`<small>외 ${row.warnings.length-8}건</small>`:''}</span></label>`;
    }).join('');
    modal(recovery?'작업 사본에서 복원':pack.format==='GIM-ALL'?'GIM-ALL에서 가져오기':'골라 가져오기',
      `<p class="muted">선택한 항목은 새 사본으로 추가돼요. 기존 원고와 설정은 그대로 유지돼요. 최근 가져오기 한 묶음은 이 탭에서 되돌릴 수 있어요.</p>
      ${recovery?'<p class="note sand">작성 중인 HTML 설계와 모든 원본 데이터는 전체 백업으로 보관할 수 있어요.</p>':''}
      ${notices.length?`<p class="note sand">${notices.map(e).join('<br>')}</p>`:''}
      <div class="pm-picks"><button id="pmAll">모두 선택</button><button id="pmNone">선택 해제</button><span role="status" id="pmCount"></span></div>
      <div class="pm-list" id="pmImports">${list}</div>
      <p class="pm-caution" id="pmImportError" role="alert"></p>
      <div class="dialog-actions">${recovery?'<button id="pmSaveDraft">이 사본 전체 백업</button>':''}<button data-action="close-dialog">취소</button><button id="pmRestore" class="primary">선택한 항목 가져오기</button></div>`);
    const all=[...$('pmImports').querySelectorAll('input')], submit=$('pmRestore');
    const selected=()=>all.filter(el=>el.checked).map(el=>rows[Number(el.value)]);
    function count(){
      const size=selected().length;
      $('pmCount').textContent=`${size} / ${rows.length} 선택`;submit.disabled=!size;
    }
    $('pmImports').onchange=count;
    $('pmAll').onclick=()=>{all.forEach(el=>el.checked=true);count();};
    $('pmNone').onclick=()=>{all.forEach(el=>el.checked=false);count();};
    if(recovery)$('pmSaveDraft').onclick=()=>download('프리셋제조기-저장사본.json',packageOf('backup',pack.data));
    count();
    submit.onclick=async()=>{
      submit.disabled=true;
      try{
        const {logs,presets}=PMWorkshop.prepare(selected(),validatePreset);
        if(!logs.length&&!presets.length)return;
        const batch=P.clone({logs,presets,previous:currentId,local:true});
        state.presets=state.presets.concat(presets);state.logs=logs.concat(state.logs);
        lastBatch=batch;refreshBatch();
        libraryTab=logs.length?'logs':'presets';filter='all';query='';
        closeModal();dirty(false);setRoute('library');
        if(await flush())toast('선택한 사본을 저장했어요.');
      }catch(err){
        if(submit.isConnected){$('pmImportError').textContent=err.message;count();}
        else toast(err.message);
      }
    };
  }
  function analyzeSource(source){if(!source.trim()||!/<[a-z][\s\S]*>/i.test(source))return toast('HTML 코드를 넣어 주세요.');maker=P.analyze(source);selectedNode=null;dirty();setRoute('maker');}
  async function loadImage(file){if(!/^image\/(png|jpeg|gif|webp)$/.test(file.type))return toast('PNG·JPEG·GIF·WebP 이미지를 선택해 주세요.');if(file.size>10*1024*1024)return toast('이미지는 10MB 이하로 넣어 주세요.');const reader=new FileReader();reader.onload=()=>{activeImage(current()).src=reader.result;dirty();render();};reader.onerror=()=>toast('이미지를 읽지 못했어요.');reader.readAsDataURL(file);}
  function help(syntax=false){modal(syntax?'익숙한 문법으로, 한 번에':'프리셋 제조기 사용법',`<div class="help-content">${syntax?'':`<p><b>1. 보관함</b><br>프리셋을 고르고 ‘로그 쓰기’를 누르세요. 작성한 로그는 별도로 저장돼요.</p><p><b>2. 내 HTML로 만들기</b><br>HTML을 가져와 미리보기의 제목·본문 등을 클릭하고 입력칸 역할을 지정하세요.</p><p><b>3. 로그 작성</b><br>원고를 통째로 붙여넣고 이미지·모양·프리셋 전용 설정을 조절하세요.</p>`}<pre>서술을 그대로 붙여넣으세요.\n\n&lt;&lt;세린&gt;&gt; "문이 열렸어."\n**카엘** "안으로 들어가자."\n\n*강조* · **굵게** · '속마음'\n&gt;&gt;"캐릭터 대사"\n&lt;&lt;"유저 대사"\n[C] 가운데 · [|] 가운데 · [&gt;] 오른쪽\n# 큰 제목 · #### 작은 제목\n&gt; 인용문\n[HR] · [HR2] · [HR3] · [GAP]\n[IMG https://example.com/photo.jpg @60 | 캡션]\n[IMG:https://example.com/photo.jpg:60]\n[FN:단어]주석[/FN]\n[접기 회상]\n접어서 보관할 내용\n[/접기]</pre><p class="muted">조각로그·로그 다이어리 개조판의 공통 입력 문법을 지원해요. 문법 표시는 각각 한 줄에 입력하세요. 지원하지 않는 문법은 원문으로 남아요.</p><p>화자가 없는 대사는 이름을 추측하지 않아요. 프리셋을 바꿔도 원고와 연결되지 않은 설정은 보존해요.</p><p class="muted">자동 저장은 이 브라우저 안에 저장돼요. 전체 백업이나 프로젝트 파일로도 보관해 주세요.</p></div>`);}
  document.addEventListener('click',async event=>{const b=event.target.closest('[data-action]');if(!b||b.disabled)return;const a=b.dataset.action,id=b.dataset.id,val=b.dataset.value,l=current();try{switch(a){
    case 'route':setRoute(val);break;
    case 'library-tab':libraryTab=val;query='';render();break;
    case 'filter':filter=val;render();break;
    case 'preset-order':showPresetOrder();break;
    case 'move-preset':movePreset(id,val);break;
    case 'favorite':{const p=state.presets.find(x=>x.id===id);p.favorite=!p.favorite;dirty();render();break;}
    case 'new-log':{const p=state.presets.find(x=>x.id===id)||l?.preset||state.presets[0];if(p)newLog(p);break;}
    case 'open-log':mediaScene='';imageSlot='main';currentId=id;setRoute('editor');break;
    case 'duplicate-preset':{const p=P.clone(state.presets.find(x=>x.id===id));p.id=P.uid();p.name+=' 사본';state.presets.push(p);dirty();render();toast('프리셋을 복제했어요.');break;}
    case 'preset-menu':showPresetMenu(id);break;
    case 'rename-preset':{const name=$('renamePreset').value.trim();if(!name)return;state.presets.find(x=>x.id===id).name=name;dirty();closeModal();render();break;}
    case 'export-preset':download(state.presets.find(x=>x.id===id).name+'.lspreset',packageOf('preset',state.presets.find(x=>x.id===id)));break;
    case 'edit-preset':{const p=state.presets.find(x=>x.id===id);maker={original:p.original,html:p.html,fields:P.clone(p.fields),editingId:p.id};selectedNode=null;closeModal();setRoute('maker');break;}
    case 'export-library':if(libraryTab==='presets')download('프리셋-보관함.json',packageOf('presets',state.presets));else download('프리셋제조기-전체백업.json',packageOf('backup',state));break;
    case 'undo-import':await undoImport();break;
    case 'fold-drafts':foldedRecoveries=true;resumeBar.hidden=true;break;
    case 'review-drafts':await showRecoveries();break;
    case 'review-draft':await openRecovery(id,val);break;
    case 'reload-latest':{
      const ok=await flush();
      if((!ok && draftRevision!==saveRevision)||pendingSave) return toast('먼저 이 탭의 전체 백업을 저장해 주세요.');
      location.reload();break;
    }
    case 'backup':download('프리셋제조기-전체백업-'+new Date().toISOString().slice(0,10)+'.json',packageOf('backup',state));toast('전체 백업을 내려받았어요.');break;
    case 'import':pickFile('.json,.lspreset,.lsproject',importFile);break;
    case 'export-project':download((l.title||'로그')+'.lsproject',packageOf('project',l));break;
    case 'log-menu':modal('로그 관리',`<div class="row">${button('로그 복제','duplicate-log',`data-id="${e(id)}"`)}${button('프로젝트 저장','export-log',`data-id="${e(id)}"`,'primary')}</div>`);break;
    case 'duplicate-log':{
      const source=state.logs.find(log=>log.id===id);
      if(!source) throw Error('복제할 로그를 찾지 못했어요.');
      const copy=PMWorkshop.copyLog(source);
      copy.title+=' 사본';
      if(copy.simpleLog?.cover)copy.simpleLog.cover.title=copy.title;
      state.logs.unshift(copy);dirty(false);closeModal();render();toast('선택한 로그를 복제했어요.');break;
    }
    case 'export-log':{const log=state.logs.find(x=>x.id===id);download(log.title+'.lsproject',packageOf('project',log));break;}
    case 'editor-tab':editorTab=val;render();break;
    case 'device':device=val;$('previewFrame')?.classList.toggle('mobile',device==='mobile');document.querySelectorAll('[data-action="device"]').forEach(x=>x.classList.toggle('active',x.dataset.value===device));break;
    case 'mobile-view':mobilePreview=val==='preview';
      if($('simpleEditor')){
        $('simpleEditor').toggleAttribute('preview',mobilePreview);
        document.querySelectorAll('[data-action="mobile-view"]').forEach(x=>x.classList.toggle('soft',x.dataset.value===val));
      }else render();break;
    case 'switch-preset':showSwitch();break;
    case 'apply-preset':applyPreset(id);break;
    case 'add-scene':l.scenes.push({id:P.uid(),title:(l.preset.design?.editor?.unit||'장면')+' '+(l.scenes.length+1),subtitle:'',body:'',hidden:false});dirty();render();break;
    case 'duplicate-scene':{const i=l.scenes.findIndex(s=>s.id===id),copy=P.clone(l.scenes[i]);copy.id=P.uid();copy.title+=' 사본';l.scenes.splice(i+1,0,copy);dirty();render();break;}
    case 'hide-scene':{const s=l.scenes.find(s=>s.id===id);s.hidden=!s.hidden;dirty();render();break;}
    case 'move-scene':{const i=l.scenes.findIndex(s=>s.id===id),j=i+Number(val);if(j>=0&&j<l.scenes.length){[l.scenes[i],l.scenes[j]]=[l.scenes[j],l.scenes[i]];dirty();render();}break;}
    case 'format':{const t=$('bodyInput'),start=t.selectionStart,end=t.selectionEnd,selected=t.value.slice(start,end)||'내용';const formats={bold:`**${selected}**`,em:`*${selected}*`,hr:'\n[HR]\n',fold:`\n[접기 제목]\n${selected}\n[/접기]\n`,speaker:`<<화자>> "${selected}"`};t.setRangeText(formats[b.dataset.format],start,end,'select');l.scenes[0].body=t.value;dirty();updatePreview();t.focus();break;}
    case 'find':findOpen=!findOpen;render();break;
    case 'replace-all':{const find=$('findText').value,replacement=$('replaceText').value,hidden=$('includeHidden').checked;if(!find)return;let n=0;l.history=(l.history||[]).slice(-4);l.history.push({at:Date.now(),scenes:P.clone(l.scenes)});for(const s of l.scenes){if(s.hidden&&!hidden)continue;n+=s.body.split(find).length-1;s.body=s.body.split(find).join(replacement);}dirty();render();toast(`${n}곳을 바꿨어요. 이전 원고는 프로젝트 기록에 보관했어요.`);break;}
    case 'list-add':{const key=b.dataset.key,f=l.preset.special.find(f=>f.key===key);mediaData(l).values[key].push(f.type==='list'?'새 항목':{text:'새 목표',done:false});dirty();render();break;}
    case 'list-remove':{const values=mediaData(l).values,i=Number(b.dataset.index);values[b.dataset.key].splice(i,1);if(b.dataset.key==='choiceList'){if(values.choiceSelected===i+1)values.choiceSelected=0;else if(values.choiceSelected>i+1)values.choiceSelected--;}dirty();render();break;}
    case 'list-move':{const arr=mediaData(l).values[b.dataset.key],i=Number(b.dataset.index);if(i>0){[arr[i],arr[i-1]]=[arr[i-1],arr[i]];if(b.dataset.key==='choiceList'){const values=mediaData(l).values;if(values.choiceSelected===i+1)values.choiceSelected=i;else if(values.choiceSelected===i)values.choiceSelected=i+1;}}dirty();render();break;}
    case 'card-back-png':case 'card-png':{if(b.disabled)break;b.disabled=true;const oldText=b.textContent;b.textContent='한 장으로 저장 중…';try{const blob=await window.PMPhoto.cardPNG(P.clone(l),b.dataset.action==='card-back-png'?'back':imageSlot,l.preset.design?.editor?(mediaScene||l.primarySceneId||l.scenes[0].id):'');download((l.title||'체키')+'-프레임포함.png',blob,'image/png');toast('사진과 프레임 안의 글씨·장식을 함께 저장했어요.');}finally{b.disabled=false;b.textContent=oldText;}break;}
    case 'photo-only':{const blob=await window.PMPhoto.png(activeImage(l));download((l.title||'사진')+'-사진만.png',blob,'image/png');toast('현재 비율과 위치로 사진만 저장했어요.');break;}
    case 'film-add':{const photos=window.PMEditors.collection(l,mediaData(l)),photo={id:P.uid(),caption:'새 사진',hidden:false,image:{src:'',ratio:'3/2',width:100,x:50,y:50}};photos.push(photo);imageSlot='film:'+photo.id;dirty();render();break;}
    case 'film-select':imageSlot='film:'+id;render();break;
    case 'film-copy':case 'film-up':case 'film-down':case 'film-hide':{const photos=window.PMEditors.collection(l,mediaData(l)),i=photos.findIndex(p=>p.id===id);if(i<0)break;const action=b.dataset.action;if(action==='film-copy'){const copy=P.clone(photos[i]);copy.id=P.uid();photos.splice(i+1,0,copy);imageSlot='film:'+copy.id;}else if(action==='film-hide')photos[i].hidden=!photos[i].hidden;else{const to=i+(action==='film-up'?-1:1);if(to>=0&&to<photos.length)[photos[i],photos[to]]=[photos[to],photos[i]];}dirty();render();break;}
    case 'folio-add':l.folioPeople.push({});updatePeople(l,l.folioPeople.length-1);break;
    case 'folio-remove':{
      const index=Number(b.dataset.index);
      if(index>=2){
        l.folioPeople.splice(index,1);
        for(const s of l.scenes){
          if(!/^cast-\d+$/.test(s.folioRole||''))continue;
          const n=Number(s.folioRole.slice(5))+2;
          if(n===index)s.folioRole='other';
          if(n>index)s.folioRole='cast-'+(n-3);
        }
        updatePeople(l);
      }
      break;
    }
    case 'folio-png':await savePortrait(l,Number(b.dataset.index),b);break;
    case 'folio-clear':{
      const person=l.folioPeople[Number(b.dataset.index)];
      person.src='';person.pngUrl='';person.pngFor='';updatePeople(l);break;
    }
    case 'folio-upload':{
      const person=l.folioPeople[Number(b.dataset.index)];
      pickFile('image/png,image/jpeg,image/webp,image/gif',file=>uploadPortrait(l,person,file));
      break;
    }
    case 'image-file':pickFile('image/png,image/jpeg,image/webp,image/gif',loadImage);break;
    case 'image-clear':activeImage(l).src='';dirty();render();break;
    case 'accent':l.style.accent=val;l.styleOverrides={...l.styleOverrides,accent:true};dirty();render();break;
    case 'scene-style':l.scenes.find(s=>s.id===$('styleScene').value).style={size:Number($('sceneSize').value),ink:$('sceneInk').value};dirty();updatePreview();toast('선택 장면에 적용했어요.');break;
    case 'save-styled-preset':{const p=P.clone(l.preset);p.id=P.uid();p.name+=' · 내 모양';p.font=l.style.font;p.paper=l.style.paper;p.ink=l.style.ink;p.accent=l.style.accent;p.savedStyle=P.clone(l.style);p.savedStyleOverrides=P.clone(l.styleOverrides||{});state.presets.push(p);dirty();toast('새 프리셋으로 보관함에 저장했어요.');break;}
    case 'pm-rich':{
      const note=$('pmCopyReport');b.disabled=true;
      note.textContent='공개 장면과 그림을 준비하고 있어요…';
      try{await PMRich.copy(l,message=>{note.textContent=message;toast('일반 모드에 붙여 넣을 내용을 복사했어요.');});}
      catch(error){note.textContent=error.message;}
      finally{b.disabled=false;}
      break;
    }
    case 'pm-transfer':PMWorkshop.chooseScenes(l,state,modal,({log,warnings,images})=>{
      state.logs.unshift(log);currentId=log.id;imageSlot='main';mediaScene='';editorTab='content';mobilePreview=false;
      closeModal();dirty();setRoute('editor');toast('새 사본을 만들었어요. 연결 그림 '+images+'장'+(warnings.length?' · '+warnings.join(' · '):''));
    });break;
    case 'pm-undo':stepHistory('undo');break;
    case 'pm-redo':stepHistory('redo');break;
    case 'pm-find':case 'plus':case 'publish':case 'quote':PMPlus.open({log:current(),logs:state.logs,save:dirty,render,toast,showStyle},a);break;
    case 'export-html':await exportHTML();break;
    case 'open-editor':case 'open-image-tool':{try{await navigator.clipboard.writeText($('exportCode').value);window.open(a==='open-editor'?'../arca-builder/':'../html-to-image/','_blank','noopener');toast('HTML을 복사했어요. 열린 도구의 HTML 입력칸에 붙여넣으세요.');}catch{toast('복사하지 못했어요. HTML 파일로 저장해서 기존 편집기에서 열어 주세요.');}break;}
    case 'download-html':download((l.title||'로그')+'.html',P.documentHTML(PlusRender.forDownload($('exportCode').value)),'text/html');break;
    case 'copy-html':try{await navigator.clipboard.writeText($('exportCode').value);toast('게시용 HTML을 복사했어요.');}catch{$('exportCode').select();toast('Ctrl+C로 선택된 HTML을 복사해 주세요.');}break;
    case 'sample-html':analyzeSource(P.sampleHTML);break;
    case 'analyze':analyzeSource($('htmlSource').value);break;
    case 'reanalyze':analyzeSource($('makerSource').value);break;
    case 'html-file':pickFile('.html,.htm,.txt',async file=>analyzeSource(await file.text()));break;
    case 'select-field':{const f=maker.fields.find(f=>f.id===id);selectNode({id,text:f.default});break;}
    case 'assign-field':{const role=$('fieldRole').value,name=$('fieldName').value.trim()||'입력칸',value=$('fieldDefault').value;let f=maker.fields.find(f=>f.id===selectedNode.id);if(!f){f={id:selectedNode.id};maker.fields.push(f);}Object.assign(f,P.describeField(maker.html,f.id,role)||{},{role,name,default:value,confirmed:true});if(['title','subtitle','body'].includes(role))maker.fields.forEach(other=>{if(other!==f&&other.role===role){other.role='text';other.confirmed=false;}});dirty();render();break;}
    case 'confirm-fields':maker.fields.forEach(f=>f.confirmed=true);dirty();render();break;
    case 'register-preset':if(!maker.fields.some(f=>f.confirmed&&f.role!=='fixed')){toast('입력칸을 하나 이상 확인해 주세요.');break;}modal('새 프리셋 이름',`<label class="field"><span>이름</span><input id="newPresetName" value="${e(maker.suggestedName||'나의 HTML 프리셋')}" maxlength="80"></label><p class="muted">확인한 입력칸만 연결해요. 나머지는 원본 모양으로 남아요.</p><div class="dialog-actions">${button('보관함에 저장','finish-preset','','primary')}</div>`);break;
    case 'finish-preset':{const name=$('newPresetName').value.trim();if(!name)return;const p={id:P.uid(),kind:'custom',name,description:'직접 만든 HTML · '+maker.fields.filter(f=>f.confirmed).length+'개 입력칸',category:'내 프리셋',font:"'Gowun Batang',serif",paper:'#ffffff',ink:'#38333c',accent:'#8888CC',original:maker.original,html:maker.html,fields:P.clone(maker.fields.filter(f=>f.confirmed)),special:[],favorite:false,version:1,createdAt:Date.now()};state.presets.push(p);maker=null;selectedNode=null;dirty();closeModal();filter='all';libraryTab='presets';setRoute('library');toast('프리셋을 보관함에 등록했어요.');break;}
    case 'syntax':help(true);break;
    case 'help':help();break;
    case 'close-dialog':closeModal();break;
  }}catch(err){console.error(err);toast('처리하지 못했어요: '+err.message);}});
  document.addEventListener('input',event=>{const t=event.target,l=current();if(t.id==='mediaScene'){mediaScene=t.value;imageSlot='main';render();return;}if(t.id==='imageSlot'){imageSlot=t.value;render();return;}if(t.id==='librarySearch'){query=t.value;const pos=t.selectionStart;render();$('librarySearch').focus();$('librarySearch').setSelectionRange(pos,pos);return;}if(t.id==='htmlSource'){maker={original:t.value};state.maker=maker;dirty();return;}if(route!=='editor'||!l)return;
    if (/^(activePhoto\.src|folioPeople\.\d+\.(src|pngUrl))$/.test(t.dataset.bind || ''))
      LogCut.previewAddress(t);
    if(t.dataset.filmCaption){const p=window.PMEditors.collection(l,mediaData(l)).find(p=>p.id===t.dataset.filmCaption);if(p)p.caption=t.value;}
    else if(t.dataset.sceneBody){l.scenes.find(s=>s.id===t.dataset.sceneBody).body=t.value;const count=$('charCount');if(count)count.textContent=l.scenes.reduce((n,s)=>n+bodyLength(s.body),0).toLocaleString()+'자 · '+l.scenes.length+'개 장면';}
    else if(t.dataset.sceneTitle){const scene=l.scenes.find(s=>s.id===t.dataset.sceneTitle);scene.title=t.value;if(l.preset.design?.editor&&scene.id===l.primarySceneId){l.title=t.value;$('editorHeading').textContent=t.value;}}
    else if(t.dataset.listText){const f=l.preset.special.find(f=>f.key===t.dataset.listText),i=Number(t.dataset.index);if(f.type==='checklist')mediaData(l).values[f.key][i].text=t.value;else mediaData(l).values[f.key][i]=t.value;}
    else if(t.dataset.listCheck){mediaData(l).values[t.dataset.listCheck][Number(t.dataset.index)].done=t.checked;}
    else if(t.dataset.bind){const path=t.dataset.bind.split('.');const activePhoto=path[0]==='activePhoto';if(activePhoto)path.shift();if(path.some(k=>['__proto__','constructor','prototype'].includes(k)))return;let target=activePhoto?activeImage(l):/^(image|designImages|values)\./.test(t.dataset.bind)?mediaData(l):l;for(const k of path.slice(0,-1))target=target[k];let value=t.type==='checkbox'?t.checked:['number','range'].includes(t.type)?Number(t.value):t.value;if(t.type==='number'&&t.value==='')return;if(t.type==='number'){if(t.min!=='')value=Math.max(Number(t.min),value);if(t.max!=='')value=Math.min(Number(t.max),value);}target[path.at(-1)]=value;if(t.dataset.bind==='title'){$('editorHeading').textContent=value||'제목 없는 로그';if(l.preset.design?.editor)(l.scenes.find(s=>s.id===l.primarySceneId)||l.scenes[0]).title=value;}if(t.dataset.bind==='subtitle'&&l.preset.design?.editor)(l.scenes.find(s=>s.id===l.primarySceneId)||l.scenes[0]).subtitle=value;if(/^scenes\.\d+\.subtitle$/.test(t.dataset.bind)&&l.scenes[Number(path[1])]?.id===l.primarySceneId)l.subtitle=value;document.querySelectorAll('[data-range-value]').forEach(o=>{if(o.dataset.rangeValue===t.dataset.bind)o.textContent=value+'%';});}
    else return;
    const portrait=t.dataset.bind?.match(/^folioPeople\.(\d+)\.src$/);
    if(portrait){
      resetOriginal(l.folioPeople[Number(portrait[1])]);
      const img=document.querySelector('[data-portrait="'+portrait[1]+'"]');
      const src=P.url(t.value,true);
      img.hidden=!src;
      if(src)img.src=src;else img.removeAttribute('src');
    }
    if(folioLog(l)){
      const binding=t.dataset.bind||'';
      const png=binding.match(/^folioPeople\.(\d+)\.pngUrl$/);
      if(png){
        const i=Number(png[1]);
        l.folioPeople[i].pngFor=folioAPI.portraitSpec(l,i).key;
      }
      if(binding==='title'||binding.startsWith('folioPeople.'))showPortraitStatus(l);
    }
    if(t.dataset.bind==='values.mode'&&folioLog(l)){dirty();render();return;}
    if(t.dataset.bind==='values.youtube'&&folioLog(l)&&$('folioHint'))$('folioHint').textContent=folioHint(t.value);
    if(t.dataset.bind?.startsWith('style.')){l.styleOverrides=l.styleOverrides||{};l.styleOverrides[t.dataset.bind.split('.')[1]]=true;}updateAfterInput(l,t);
  });
  window.addEventListener('message',event=>{const frame=$('previewFrame');if(!frame||event.source!==frame.contentWindow||!event.data)return;const d=event.data;if(d.type==='pm-height'&&Number.isFinite(d.height)){frame.style.height=Math.min(60000,Math.max(650,d.height))+'px';return;}if(d.type!=='pm-pick')return;if(route==='maker'&&/^n\d+$/.test(d.node)){selectNode({id:d.node,text:String(d.text||''),tag:d.tag});return;}if(route==='editor'){if(current().preset.design?.editor&&d.scene)mediaScene=d.scene;if(d.focus==='image'){imageSlot=current().preset.design&&d.field?d.field:'main';editorTab='images';mobilePreview=false;render();return;}editorTab='content';mobilePreview=false;render();let target;if(d.focus==='body'){const scene=current().scenes.find(s=>s.id===d.scene)||current().scenes[0];target=document.querySelector(`[data-scene-body="${scene.id}"]`);if(target){target.closest('details')?.setAttribute('open','');const line=Number(d.line)||0,start=scene.body.split('\n').slice(0,line).join('\n').length+(line?1:0);target.focus();target.setSelectionRange(start,start+(scene.body.split('\n')[line]?.length||0));}}else if(d.focus==='scene-title'){target=document.querySelector(`[data-scene-title="${d.scene||current().scenes[0].id}"]`);target?.closest('details')?.setAttribute('open','');}else target=document.querySelector(`[data-bind="${['title','subtitle','note'].includes(d.focus)?d.focus:d.focus==='value'?'values.'+d.field:'custom.'+d.field}"]`);target?.closest('details')?.setAttribute('open','');target?.focus();target?.scrollIntoView({behavior:'smooth',block:'center'});}});
  document.addEventListener('paste', event => {
    if (route !== 'editor') return;
    const field = event.composedPath()[0];
    if (field.matches?.('textarea[data-scene-body]') ||
        (field.getRootNode().host === $('simpleEditor') && field.matches?.('textarea.body,textarea.pvedit')))
      PMPlus.pastePicture(event, field, toast, prepareRecovery);
  }, true);
  document.addEventListener('paste',event=>{if(event.defaultPrevented||event.target.closest('#pm-plus,#lf-quote-studio')||route!=='editor'||editorTab!=='images'||$('simpleEditor'))return;const image=[...(event.clipboardData?.files||[])].find(f=>f.type.startsWith('image/'));if(image){event.preventDefault();loadImage(image);}});
  document.addEventListener('dragover',event=>{if(event.target.closest('#imageDrop'))event.preventDefault();});
  document.addEventListener('drop',event=>{if(event.target.closest('#imageDrop')){event.preventDefault();const file=event.dataTransfer.files[0];if(file)loadImage(file);}});
  document.addEventListener('keydown',event=>{
    if(route!=='editor'||event.isComposing||event.defaultPrevented||event.altKey||!(event.ctrlKey||event.metaKey)||
      document.querySelector('dialog[open]')||$('simpleEditor')?.shadowRoot?.querySelector('#dlg:not([hidden]),dialog[open]'))return;
    const key=event.key.toLowerCase(),node=event.composedPath()[0];
    if(key==='k'){event.preventDefault();if(!event.repeat)app.querySelector('[data-action="pm-find"]')?.click();return;}
    if((key!=='z'&&key!=='y')||node.isContentEditable||node.matches?.('textarea,input:not([type=checkbox],[type=radio],[type=range],[type=color],[type=button])'))return;
    event.preventDefault();
    if(!event.repeat)stepHistory(event.shiftKey||key==='y'?'redo':'undo');
  });
  document.addEventListener('keydown',event=>{if(event.target.id==='imageDrop'&&['Enter',' '].includes(event.key)){event.preventDefault();pickFile('image/*',loadImage);}if((event.ctrlKey||event.metaKey)&&event.key==='s'){event.preventDefault();flush().then(ok=>{if(ok)toast('현재 작업을 저장했어요.');});}});
  window.addEventListener('hashchange',()=>{const next=location.hash.slice(1);if(['library','maker','editor'].includes(next)&&next!==route)setRoute(next);});
  window.addEventListener('resize',()=>{if(route==='library')document.querySelectorAll('[data-thumb]').forEach(f=>f.style.transform=`scale(${f.parentElement.clientWidth/640})`);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&state)flush();});
  window.addEventListener('pagehide',()=>{if(state)flush();});
  window.addEventListener('beforeunload',event=>{if(pendingSave){saveRecovery();if(recoveryRevision===saveRevision)return;event.preventDefault();event.returnValue='';}});
  async function init(){
    let recovered = false;
    try {
      state = await P.readStore();
      baseline=revisionOf(state);
      try { await indexSavedImages(largeImages(state)); } catch { /* Full recovery still works. */ }
      const restored = await resumeOwnEdit(state);
      recovered = restored !== state;
      state = restored;
    } catch (err) {
      status('저장 공간에 연결하지 못했어요');
      toast('복구본을 불러오지 못했어요. 마지막으로 저장된 원고를 확인해 주세요.');
      console.error(err);
    }
    if(!state)state={presets:P.seeds(),logs:[],lastLogId:'',maker:null};const newPresets=P.seeds();if(state.presets.some(p=>p.id.startsWith('builtin-')&&(p.version||1)<3)){try{if(!localStorage.getItem('preset-maker-before-original-design'))localStorage.setItem('preset-maker-before-original-design',JSON.stringify(state));}catch{}}
    for(const preset of newPresets){const at=state.presets.findIndex(p=>p.id===preset.id);if(at<0)state.presets.push(preset);else if((state.presets[at].version||1)<preset.version){const old=state.presets[at];state.presets[at]={...preset,name:old.name,favorite:old.favorite,savedStyle:old.savedStyle,savedStyleOverrides:old.savedStyleOverrides};}}
    if(state.lastLogId){const log=state.logs.find(l=>l.id===state.lastLogId);if(log?.preset.design&&!log.designImages)log.designImages=P.createLog(log.preset).designImages;}
    const originalIndex=state.presets.findIndex(p=>p.id==='builtin-original-html');if(originalIndex>0&&!state.presetOrderCustomized)state.presets.unshift(state.presets.splice(originalIndex,1)[0]);
    maker=state.maker||null;currentId=state.lastLogId||'';const next=location.hash.slice(1);setRoute(['maker','editor'].includes(next)?next:'library');
    if (recovered){dirty(false);flush();}
    countRecoveries();
    window.addEventListener('pageshow',countRecoveries);
    let draftTimer;
    window.addEventListener('storage',event=>{
      if(!event.key?.startsWith(legacyKey))return;
      clearTimeout(draftTimer);draftTimer=setTimeout(countRecoveries,800);
    });
  }
  init();
})();
