// Local, non-destructive import and scene tools shared by the editors in 07.
window.PMWorkshop=(()=>{
  'use strict';
  const P=window.PM, e=P.esc, byId=id=>document.getElementById(id);
  function copyLog(source) {
    if(!source?.scenes?.length)throw Error('복제할 장면이 없어요.');
    const copy=P.clone(source),ids=new Map();
    copy.id=P.uid();copy.updatedAt=Date.now();
    // designStates live inside each scene and are keyed by preset ID, not scene ID.
    copy.scenes.forEach(scene=>{
      const id=P.uid();
      if(scene.id && ids.has(scene.id))throw Error('장면 ID가 겹쳐요. 원본 파일을 확인해 주세요.');
      if(scene.id)ids.set(scene.id,id);
      scene.id=id;
    });
    if(Array.isArray(copy.simpleLog?.logs))copy.simpleLog.logs.forEach((row,i)=>{
      row.pmScene=ids.get(row.pmScene)||copy.scenes[i]?.id||P.uid();
    });
    if(copy.primarySceneId || copy.preset.design?.editor || copy.simpleLog)
      copy.primarySceneId=ids.get(copy.primarySceneId)||copy.scenes[0].id;
    copy.values||={};copy.custom||={};
    return copy;
  }

  const string=v=>typeof v==='string'?v:'';
  const isMap=o=>o && typeof o==='object' && !Array.isArray(o);
  function parse(text){
    return JSON.parse(text.replace(/^\uFEFF/,''),(key,value)=>{
      if(['__proto__','constructor','prototype'].includes(key))throw Error('파일에 사용할 수 없는 속성이 있어요.');
      return value;
    });
  }
  function safeURL(value,allowFile=false){
    const text=string(value).trim();
    if(!text)return '';
    if(allowFile && /^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+=*$/i.test(text))return text;
    if(!/^(?:https?:)?\/\/[^/]/i.test(text) || /[\s"'<>\\\u0000-\u001f]/.test(text))return '';
    try {
      const u=new URL(text,'https://example.org/');
      return u.hostname && !u.username && !u.password && ['https:','http:'].includes(u.protocol)?text:'';
    }catch{return '';}
  }
  function pictureURL(item,preview=false,rich=false){
    const remote=safeURL(item?.arca)||safeURL(item?.src);
    return preview?(safeURL(item?.src,true)||remote):remote||(rich?safeURL(item?.src,true):'');
  }
  function coverURL(s,preview=false,rich=false){
    if(s.cover.pick)return pictureURL(s.images.find(im=>im.name===s.cover.pick),preview,rich);
    return safeURL(s.cover.img,preview||rich);
  }
  // A gallery entry may be referenced by a local file, a hosted URL or an icon.
  // Follow aliases in both directions, independent of the order in the gallery.
  function hiddenURLs(log){
    const hidden=new Set(),links=new Map();
    const variants=value=>{
      const url=string(value).trim();
      if(!url)return [];
      const list=url===value?[url]:[url,value];
      if(url.startsWith('//'))list.push('https:'+url);
      else if(url.startsWith('https://'))list.push(url.slice(6));
      return list;
    };
    for(const value of log.plus?.hidden||[])for(const url of variants(value))hidden.add(url);
    // A switch keeps the original gallery. Its aliases still apply to an existing album slot.
    if(!hidden.size||!log.simpleLog?.images?.length)return hidden;
    for(const item of log.simpleLog?.images||[]){
      const urls=[item.src,item.arca,item.iconArca].flatMap(variants);
      for(const u of urls){
        if(!links.has(u))links.set(u,new Set());
        for(const v of urls)links.get(u).add(v);
      }
    }
    for(const u of hidden)for(const v of links.get(u)||[])hidden.add(v);
    return hidden;
  }
  function addresses(text){
    // Never attach pasted HTML to a document. Ignore style, script and comment bodies.
    const list=[],invalid=[];
    const markup=text.replace(/<!--[\s\S]*?(?:-->|$)|<(script|style)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi,' ');
    for(const match of markup.matchAll(/<(?:[^>"']|"[^"]*"|'[^']*')*>|[^\s<>]+/gi)){
      const raw=match[0],tag=/^<img\b/i.test(raw);
      if(!tag&&raw.startsWith('<'))continue;
      let value=tag?'':raw;
      if(tag){
        const attrs=raw.slice(4).replace(/\/?>$/,'');
        for(const field of attrs.matchAll(/\s+([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)){
          if(field[1].toLowerCase()!=='src')continue;
          value=field[2]||field[3]||field[4]||'';break;
        }
      }
      const url=safeURL(value.replace(/&(?:amp|#38|#x26);/gi,'&'));
      if(url)list.push(url);
      else if(tag || /^(?:(?:https?|data|blob|file|javascript|ftp):|\/\/)/i.test(raw))invalid.push(raw.slice(0,70));
    }
    return {list,invalid};
  }
  function bulk(s,ask,toast,finish){
    const images=s.images.filter(im=>!string(im.arca).trim());
    if(!images.length)return toast('게시 주소가 빈 그림이 없어요.');
    const container=document.createElement('div');
    container.innerHTML=`<textarea rows="4" style="width:100%" aria-label="그림 주소 또는 이미지 태그" placeholder="주소를 한 줄에 하나씩, 또는 여러 개의 &lt;img&gt; 태그를 붙여 넣으세요."></textarea><p class="hint" role="status"></p><div style="max-height:35vh;overflow:auto"></div>`;
    const input=container.querySelector('textarea'),report=container.querySelector('p'),rows=container.lastElementChild;
    let plan=[];
    const refresh=()=>{
      const {list,invalid}=addresses(input.value);
      plan=[];
      const duplicates=list.length-new Set(list).size, gap=list.length-images.length;
      report.textContent=`빈칸 ${images.length}장 · 주소 ${list.length}개${gap>0?' · 남는 '+gap+'개 제외':gap<0?' · 부족한 '+(-gap)+'칸 유지':''}${duplicates?' · 중복 '+duplicates+'개 확인':''}${invalid.length?' · 잘못된 주소 '+invalid.length+'개를 고쳐 주세요.':''}`;
      rows.replaceChildren();
      images.forEach((img,i)=>{
        const label=document.createElement('label');
        label.style.cssText='display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--line)';
        const box=document.createElement('input');box.type='checkbox';box.checked=!!list[i];box.disabled=!list[i];
        const tile=document.createElement('img');tile.width=40;tile.height=40;tile.style.objectFit='cover';tile.alt='';
        if(safeURL(img.src,true))tile.src=img.src;
        const info=document.createElement('span');info.style.cssText='min-width:0;overflow-wrap:anywhere;text-align:left;font-size:12px';
        info.textContent=`${i+1}. ${img.name} → ${list[i]||'그대로 두기'}`;
        label.append(box,tile,info);rows.append(label);
        if(list[i])plan.push({img,url:list[i],box});
      });
      const toggle=()=>{input.getRootNode().getElementById('dlgOk').disabled=!!invalid.length||!plan.some(x=>x.box.checked);};
      rows.onchange=toggle;toggle();
    };
    ask('주소를 검토하고 연결할 그림을 선택하세요. 기존 주소는 유지돼요.',()=>{
      let done=0;
      for(const {img,url,box} of plan)if(box.checked && s.images.includes(img) && !string(img.arca).trim()){
        img.arca=url;if(!img.src)img.w=img.h=0;done++;
      }
      if(done)finish();
      toast(`${done}장에 주소를 연결했어요.`);
    },{ok:'선택한 주소 연결',body:container});
    input.oninput=refresh;refresh();input.focus();
  }
  function tagParts(tag){
    let key=tag.trim(),flags=[];
    for(let i=0;i<8;i++){
      const m=/^(.*\S):(이미지|img|일반|창[+-]?\d{0,3}|왼쪽|가운데|오른쪽|\d{2,3})$/i.exec(key);
      if(!m || /^(?:https?:)?\/\/[^/]*$/.test(m[1]))break;
      flags.unshift(m[2]);key=m[1].trim();
    }
    return {key,flags};
  }
  function mapTags(body,resolve,convert=false,hidden){
    // Code fences and ordinary prose are never subject to automatic word replacements.
    let fence='';
    return body.split(/(\r\n?|\n)/).map(line=>{
      const mark=line.trim().match(/^(`{3,}|~{3,})/)?.[1];
      if(mark){if(!fence)fence=mark;else if(mark[0]===fence[0]&&mark.length>=fence.length)fence='';return line;}
      if(fence)return line;
      if(hidden){
        const plain=line.match(/^\s*\[IMG\s+([^\]\n]+)\]\s*$/i);
        if(plain && hidden(plain[1].split('|')[0].trim().replace(/\s+@\d{1,3}$/,'')))return '';
      }
      return line.replace(/^(\s*)\[IMG:([^\]\r\n]+)\](\s*)$/i,(full,left,inside,right)=>{
        const {key,flags}=tagParts(inside);
        const replacement=resolve(key,flags);
        if(replacement===null)return '';
        if(replacement===undefined)return full;
        if(!convert && replacement===key)return full;
        const rest=convert?flags.filter(x=>!x.startsWith('창')).map(x=>x==='일반'?'이미지':x):flags;
        return left+'[IMG:'+[replacement,...rest].join(':')+']'+right;
      });
    }).join('');
  }
  function cleanImage(image,i,warnings){
    if(!isMap(image))throw Error('그림 정보가 불완전해요.');
    const name=string(image.name).trim()||'그림'+(i+1);
    const file=safeURL(image.src,true), link=safeURL(image.arca||image.url);
    const arca=link||safeURL(file),iconArca=safeURL(image.iconArca);
    if((image.src&&!file)||((image.arca||image.url)&&!link)||(image.iconArca&&!iconArca))warnings.push(name+'의 지원하지 않는 주소를 제외했어요.');
    if(!file&&!arca&&!iconArca)warnings.push('그림 파일 또는 주소 없음 · '+name);
    const result={...image,name,src:file,arca,iconArca};
    delete result.iconSrc;delete result.liveSig;
    return result;
  }
  function simpleInput(d,warnings){
    if(!isMap(d)||!isMap(d.cover)||!Array.isArray(d.logs)||d.logs.some(l=>!isMap(l)||typeof l.body!=='string'))throw Error('Simple Log 원고를 확인해 주세요.');
    for(const k of ['images','info','rep'])if(d[k]!=null&&(!Array.isArray(d[k])||!d[k].every(isMap)))throw Error('Simple Log의 '+k+' 항목을 읽을 수 없어요.');
    const cover={...d.cover,title:string(d.cover.title),img:safeURL(d.cover.img,true),pick:string(d.cover.pick)};
    if(d.cover.img&&!cover.img)warnings.push('지원하지 않는 표지 주소를 제외했어요.');
    if(!isMap(cover.adj))cover.adj={};
    if(cover.lines==null && !cover.line1 && !cover.line2)cover.lines='';
    delete cover.iwSrc;
    for(const k of ['lines','markL','markR','mark','line1','line2'])if(k in cover)cover[k]=string(cover[k]);
    const images=(d.images||[]).map((im,i)=>cleanImage(im,i,warnings));
    const names=new Set(images.map(im=>im.name));
    if(names.size!==images.length)warnings.push('이름이 같은 그림은 첫 번째 항목에 연결돼요.');
    if(cover.pick&&!names.has(cover.pick))warnings.push('표지 그림 없음 · '+cover.pick);
    const check=body=>mapTags(body,key=>{if(!names.has(key)&&!safeURL(key,true))warnings.push('연결할 그림 없음 · '+key.slice(0,60));});
    const logs=d.logs.map(l=>({...l,pmAliases:Array.isArray(l.pmAliases)?l.pmAliases.filter(p=>isMap(p)&&string(p.who)).map(p=>({who:p.who,name:string(p.name)})):[],title:string(l.title),date:string(l.date),body:check(l.body),icon:safeURL(l.icon,true),hidden:!!l.hidden}));
    if(!logs.length){logs.push({title:'',body:'',icon:'',date:''});warnings.push('빈 장면을 한 개 추가했어요.');}
    const info=(d.info||[]).map(r=>({...r,k:string(r.k),v:string(r.v),sub:string(r.sub),d:check(string(r.d)),img:string(r.img)}));
    for(const r of info)if(r.img&&!names.has(r.img))warnings.push('정보 그림 없음 · '+r.img);
    const editions={};
    for(const [id,values] of Object.entries(d.editions||{}))if(PMEditions.row(id)&&isMap(values)){
      const item=editions[id]=PMEditionSettings.normalize(id,values);
      if(item.extraPick&&!names.has(item.extraPick))warnings.push('보조 그림 없음 · '+item.extraPick);
      if(values.extraURL&&!item.extraURL)warnings.push('지원하지 않는 보조 그림 주소를 제외했어요.');
    }
    delete d.pmNoCover;
    delete d.pmHidden;
    return {...d,images,logs,cover,info,editions,comment:check(string(d.comment)),style:isMap(d.style)?d.style:{},mobile:isMap(d.mobile)?d.mobile:{}};
  }

  // The foreign backup contains five different schemas, not five variants of cover/logs.
  const gimNames={simple:'Simple Log',play:'PLAYLOG',netlog:'NETLOG',nova:'TP LOG',post:'POSTLOG'};
  const part=(v,min,max,fallback)=>v!=null && v!=='' && Number.isFinite(+v)?Math.max(min,Math.min(max,+v)):fallback;
  function convertGIM(id,data,warnings){
    const simple=id==='simple', single=id==='nova'||id==='post';
    const preset=simple?PMSimple.preset():PMEditions.seeds().find(p=>p.edition===id);
    if(!preset||!isMap(data))throw Error('지원하지 않는 양식이에요.');
    const log=P.createLog(preset);
    let s;
    if(simple)s=PMSimple.normalize({...simpleInput(P.clone(data),warnings),pmGimSimple:true});
    else{
      if(single?typeof data.log!=='string':!Array.isArray(data.logs)||!data.logs.every(row=>isMap(row)&&typeof row.body==='string'))throw Error('본문을 확인할 수 없어요.');
      s=log.simpleLog;
      if(!single&&!data.logs.length)warnings.push('빈 장면을 한 개 추가했어요.');
      const raw=(single?data.assets:data.images)??[];
      if(!Array.isArray(raw))throw Error('그림 목록을 확인할 수 없어요.');
      s.images=raw.map((a,i)=>{
        if(!isMap(a))throw Error('그림 정보가 불완전해요.');
        const image=cleanImage({name:a.name,src:a.src,url:a.url,iconArca:a.iconArca},i,warnings);
        image.width=a.w?String(part(a.w,10,100,100)):'';
        image.dname=string(a.speaker);image.border=(a.frame||a.border)?'on':'off';
        image.pmFramed=a.framed===true;image.pmShift=part(a.shift??75,-100,100,75);
        image.pmAlign=['left','center','right'].includes(a.align)?a.align:'';
        image.pmExclude=a.exclude===true;
        if(!single)image.crop={x:part(a.cx??50,0,100,50),y:part(a.cy??30,0,100,30),zoom:part(a.zoom??100,100,300,100)};
        return image;
      });
      const byID=new Map(),byName=new Map(),originals=new Map(),taken=new Set();
      const explicit=new Set(raw.map(item=>string(item.name).trim()).filter(Boolean));
      s.images.forEach((im,i)=>{
        const item=raw[i],base=im.name;
        const named=!!string(item.name).trim();
        if(named&&!byName.has(base))byName.set(base,im);
        if(item.id!=null&&!byID.has(String(item.id)))byID.set(String(item.id),im);
        originals.set(im,item);
        let n=1;
        while(taken.has(im.name)||((!named||n>1)&&explicit.has(im.name)))im.name=base+'_'+(++n);
        if(!byName.has(im.name))byName.set(im.name,im);
        if(im.name!==base)warnings.push('같은 그림 이름을 구분했어요 · '+base+' → '+im.name);
        taken.add(im.name);
      });
      function convertBody(body){
        return mapTags(body,(key,flags)=>{
          const item=(single&&/^\d+$/.test(key)&&byID.get(key))||byName.get(key);
          if(!item){if(!safeURL(key,true))warnings.push('그림 없음 · '+key.slice(0,60));return key;}
          const original=originals.get(item);
          if(single && ['left','right'].includes(original.align)&&!flags.some(x=>/^(왼쪽|가운데|오른쪽)$/.test(x)))flags.push(original.align==='left'?'왼쪽':'오른쪽');
          return item.name;
        },id!=='netlog');
      }
      const author=string(single?data.t14:data.who),persona=string(single?data.t15:data.you);
      const title=string(single?data.mainTitle:data.title);
      const date=string(data.t0)||string(data.date)||string(data.recordDate);
      s.cover.title=title;
      s.cover.lines=string(single?data.t1:id==='play'?'':data.poem);
      s.cover.markL=data.metaOn===false||id==='post'&&data.stationery?'':string(data.book||data.origin);s.cover.markR=string(data.num);
      if(typeof data.logsTitle==='string')s.logsTitle=data.logsTitle;
      s.footText=string(data.footer||(id==='post'?'':data.signoff));s.comment='';s.commentOn=false;
      const people=data.showPeople!==false && data.peopleOn!==false;
      if(data.showInfo===false||!people||data.metaOn===false||Array.isArray(data.rows)&&data.rows.some(r=>r?.enabled===false))
        warnings.push('비공개로 설정한 정보는 표시하지 않아요.');
      const labels=s.editions[id];
      labels.by=single?(id==='post'?(people?author:''):string(data.origin)):'';
      labels.issue=id==='post'?(people?persona:''):string(data.filename||data.num);
      if(id!=='post' && data.metaOn===false)labels.by='';
      labels.date=data.showDate===false?'':date;
      if(single&&data.showCover===false){
        s.cover.lines=s.cover.markL=s.cover.markR='';
        labels.by=labels.issue=labels.date='';
      }
      s.logs=(single?[{title:string(data.t10),body:data.log}]:data.logs).map(l=>({
        title:string(l.title),date:string(l.date),body:convertBody(l.body),hidden:!!l.hidden,icon:''
      }));
      if(!s.logs.length)s.logs=[{title:'',body:'',date:'',icon:''}];
      const arts=data.showCover===false?[]:single?[{src:data.src,url:data.url,x:data.x,y:data.y,zoom:data.photoZoom}]:Array.isArray(data.art)?data.art:[];
      if(data.showCover!==false&&id==='post'&&(data.stampLocal||data.stampURL))arts.push({src:data.stampLocal,url:data.stampURL});
      // Hiding the record sleeve does not disable an explicitly selected profile photo.
      if(id==='play'&&data.showCover===false&&data.showPhoto===true&&people&&Array.isArray(data.art)){
        const profileArt=data.art[data.reuse===false?2:0];
        const usesShared=(Array.isArray(data.roster)?data.roster:[0,1]).some(n=>{
          if(!Number.isSafeInteger(n)||n<0)return false;
          const [name,sub,k]=n===0?['who','job','bio']:n===1?['you','role','story']:['actor'+n,'subtitle'+n,'intro'+n];
          return data[k+'Enabled']!==false&&data[k+'Photo']===''&&[name,sub,k].some(key=>string(data[key]).trim());
        });
        if(profileArt&&usesShared)arts[2]=profileArt;
      }
      const artNames=[];
      arts.forEach((art,i)=>{
        if(!isMap(art)||(!art.src&&!art.url))return;
        const name=uniqueName(id==='post'&&i===1?'우표':'표지'+(i+1),s.images);
        const image=cleanImage({name,src:art.src,url:art.url},i,warnings);
        if(!image.src&&!image.arca)return;
        s.images.push(image);artNames[i]=name;
        if(i===0){
          s.cover.pick=name;s.cover.img='';
          s.cover.x=part(art.x,0,100,50);s.cover.y=part(art.y,0,100,50);s.cover.zoom=part(art.zoom,100,300,100);
        }
      });
      const ed=s.editions[id]=PMEditionSettings.fromGIM(id,data,artNames,labels);
      if(id==='play'&&data.video&&!ed.video)warnings.push('형식이 맞지 않는 영상 주소는 연결하지 않았어요.');
      if(data.showCover===false){
        if(id==='play'&&artNames[2])ed.mem.reuse=false;
        if(id==='post')ed.origin='';
        if('extraPick' in ed)ed.extraPick=ed.extraURL='';
      }
      if(id==='post'&&data.metaOn===false&&!data.stationery)ed.origin='';
      if(id==='post'&&ed.stationery&&ed.recordDate&&data.showCover!==false&&date&&!ed.date)ed.written=date;
      const addPortrait=(file,url,base)=>{
        if(!file&&!url)return '';
        const image=cleanImage({name:uniqueName(base,s.images),src:file,url},s.images.length,warnings);
        if(!image.src&&!image.arca)return '';
        s.images.push(image);return image.name;
      };
      PMMemorialUI.importFields(id,data,s,ed,artNames,name=>byName.get(name)?.name||'',addPortrait,convertBody);
      const validColor=v=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v);
      if(validColor(data.paper))s.style.paperA=s.style.paperB=data.paper;
      if(validColor(data.bodyInk)&&data.bodyMode!=='auto')s.style.ink=data.bodyInk;
      else if(single&&validColor(data.ink))s.style.ink=data.ink;
      else if(!single&&validColor(data.blue))s.style.ink=data.blue;
      if(data.clearBody===true)s.style.bgMode='none';
      const family=single?data.bodyFont:data.font;
      const fonts=['serif','krSans','nanum','nanumGothic','nanumSquare','nanumRound','suit','nexon','iropke'];
      s.style.textFont=fonts.includes(family)?family:'pretendard';
      if(!single)s.style.headingFont=s.style.coverFont=s.style.textFont;
      if(data.gap!=null)s.style.ps=part(data.gap,0,28,14);
      if(data.separate===true){
        s.mobile||={};
        if(+data.ms)s.mobile['style.fs']=part(data.ms,11,30,s.style.fs);
        if(data.mobileGap!=null)s.mobile['style.ps']=part(data.mobileGap,0,28,s.style.ps);
      }
      const tint=string(single?data.spot||data.ink:data.blue||data.barStart);
      if(/^#[\da-f]{6}$/i.test(tint))s.style.acc=tint;
      if(+data.fs)s.style.fs=part(data.fs,11,30,15);
      if(+data.lh)s.style.lh=part(+data.lh*10,12,30,19);
      s.rep=Array.isArray(data.rules)?data.rules.filter(isMap).map(v=>({from:string(v.a),to:string(v.b)})):[];
      if(!s.rep.length)s.rep=[{from:'',to:''}];
      warnings.push('표지·꾸밈을 07 형식으로 옮겼어요. 글꼴과 줄바꿈, 이미지 구도는 미리보기에서 확인하세요.');
      if(s.rep.some(r=>r.from))warnings.push('치환 규칙을 보관했어요. 원문은 그대로 두고 출력에 적용해요.');
    }
    s.logs.forEach(l=>{delete l.pmScene;});
    PMSimple.sync(log,s);
    log.updatedAt=Date.now();
    return log;
  }
  function catalog(pack){
    const rows=[], notices=[];
    const add=(kind,value,source='',warnings=[])=>{
      const name=kind==='log'?value?.title:value?.name;
      if(!isMap(value)||typeof name!=='string')return notices.push('이름이나 구성이 잘못된 항목 한 개를 제외했어요.');
      rows.push({kind,value,name,source,warnings:[...new Set(warnings)]});
    };
    if(pack?.format==='GIM-ALL'){
      if((pack.version!=null&&pack.version!==1)||!isMap(pack.makers))throw Error('지원하는 GIM-ALL 백업은 버전 1이에요.');
      for(const [id,d] of Object.entries(pack.makers)){
        if(!Object.hasOwn(gimNames,id)){notices.push('지원하지 않는 양식 · '+id.slice(0,60));continue;}
        if(!d){notices.push(gimNames[id]+'의 자료가 비어 있어요.');continue;}
        const warnings=[];
        try {add('log',convertGIM(id,d,warnings),gimNames[id],warnings);}
        catch(err){notices.push(gimNames[id]+' · '+err.message);}
      }
    }else if(pack?.format==='log-studio-preset-maker'&&pack.version===1){
      const p=pack.data;
      if(pack.type==='backup'&&Array.isArray(p?.presets)&&Array.isArray(p?.logs)){
        p.logs.forEach(v=>add('log',v));p.presets.forEach(v=>add('preset',v));
      }else if(pack.type==='presets'&&Array.isArray(p))p.forEach(v=>add('preset',v));
      else if(pack.type==='project')add('log',p);
      else if(pack.type==='preset')add('preset',p);
      else throw Error('백업의 자료 구성을 확인해 주세요.');
    }else if(isMap(pack?.cover)&&Array.isArray(pack.logs)){
      const warnings=[];
      add('log',convertGIM('simple',pack,warnings),'Simple Log',warnings);
    }else throw Error('07 프로젝트·프리셋·전체 백업, Simple Log 또는 GIM-ALL JSON을 선택해 주세요.');
    if(!rows.length)throw Error(notices[0]||'가져올 자료가 없어요.');
    return {rows,notices};
  }
  function prepare(rows,validatePreset){
    const presets=[],logs=[],mapping=new Map();
    // Validate every selected item before modifying any live object.
    for(const row of rows)if(row.kind==='preset'){
      const p=validatePreset(P.clone(row.value)),id=P.uid();
      if(p.id)mapping.set(p.id,id);
      p.id=id;presets.push(p);
    }
    for(const row of rows)if(row.kind==='log'){
      const raw=row.value;
      if(!Array.isArray(raw.scenes)||!raw.scenes.length||!raw.scenes.every(s=>isMap(s)&&typeof s.body==='string')||
        !isMap(raw.style)||!isMap(raw.image)||!isMap(raw.preset))throw Error('“'+row.name+'”의 로그가 불완전해요.');
      const l=copyLog(raw);
      validatePreset(l.preset);
      if(l.simpleLog){
        l.simpleLog=PMSimple.normalize(simpleInput(l.simpleLog,[]));
        if(l.preset.kind==='simple-log')PMSimple.enter(l);
      }else if(l.preset.kind==='simple-log')PMSimple.enter(l);
      if(mapping.has(l.preset.id))l.preset.id=mapping.get(l.preset.id);
      function remap(obj){
        if(!isMap(obj))return;
        for(const [id,value] of Object.entries(obj))if(mapping.has(id)){
          obj[mapping.get(id)]=value;delete obj[id];
        }
      }
      remap(l.collections);
      for(const scene of l.scenes){
        remap(scene.designStates);
        for(const saved of Object.values(scene.designStates||{}))remap(saved?.collections);
      }
      if(l.orphaned!=null&&(!Array.isArray(l.orphaned)||l.orphaned.some(old=>!isMap(old))))throw Error('이전 프리셋 정보가 불완전해요.');
      for(const old of l.orphaned||[])if(mapping.has(old.presetId))old.presetId=mapping.get(old.presetId);
      function verifyPicture(item){
        if(!isMap(item))return;
        if(item.src && !safeURL(item.src,true))throw Error('“'+row.name+'”에 지원하지 않는 사진 주소가 있어요.');
      }
      function media(item){
        if(!isMap(item))return;
        verifyPicture(item.image);
        for(const slot of Object.values(item.designImages||{}))verifyPicture(slot);
        for(const group of Object.values(item.collections||{})){
          if(!Array.isArray(group))throw Error('필름 사진 목록이 잘못되었어요.');
          for(const photo of group)verifyPicture(photo?.image);
        }
      }
      // Match the editor's initial empty slots before capturing the undo baseline.
      if(l.preset.design?.editor){
        l.collections??={};
        if(l.preset.design.editor.collection)PMEditors.collection(l);
      }
      if(PMFolio.isFolio(l.preset.kind))l.folioPeople??=[{},{}];
      media(l);
      for(const scene of l.scenes){media(scene);for(const entry of Object.values(scene.designStates||{}))media(entry);}
      for(const person of l.folioPeople||[])verifyPicture(person);
      logs.push(l);
    }
    return {logs,presets};
  }
  function uniqueName(base,images){
    let name=base,c=1;
    while(images.some(im=>im.name===name))name=base+'_'+(++c);
    return name;
  }

  function transfer(source,target,selected,options={}){
    const into=options.append?copyLog(target):P.createLog(target);
    const mono=into.preset.kind==='simple-log',origin=source.preset.kind==='simple-log'?source.simpleLog:null;
    const originals=source.scenes.filter(scene=>selected.has(scene.id));
    if(!originals.length)throw Error('장면을 한 개 이상 골라 주세요.');
    const warnings=new Set(),picked=[],hidden=hiddenURLs(source);
    const s=mono?into.simpleLog:null;
    if(!options.append){
      into.title=source.title||'제목 없는 로그';into.subtitle='';into.scenes=[];
      if(s){
        s.logs=[];s.images=[];s.info=[];s.cover.title=into.title;s.cover.img='';s.cover.pick='';
        s.cover.lines='';s.cover.markL='';s.cover.markR='';s.comment='';s.commentOn=false;
        s.editions={};PMEditions.configure(s,into.preset.edition);
      }
    }else into.title=(into.title||'제목 없는 로그')+' · 합본';
    const assigned=new Map();
    const allowed=im=>!im.hidden && ![im.src,im.arca,im.iconArca].some(v=>v&&hidden.has(v));
    function place(im){
      if(!im)return '';
      if(assigned.has(im))return assigned.get(im);
      if(!allowed(im)){warnings.add('숨긴 그림 제외');return '';}
      let name=safeURL(im.arca)||safeURL(im.src,true);
      if(s){
        const match=s.images.find(x=>x.name===im.name && (im.src||im.arca) && (im.src||'')===(x.src||'') && (im.arca||'')===(x.arca||'') && (im.iconArca||'')===(x.iconArca||''));
        if(match)name=match.name;
        else{
          name=uniqueName(im.name||'그림',s.images);
          if(name!==im.name)warnings.add('겹치는 그림 이름 조정');
          s.images.push({...P.clone(im),name});
        }
      }
      assigned.set(im,name);return name;
    }
    function moveBody(body,aliases=null,prior=[]){
      function excluded(url){
        if(!hidden.has(url))return false;
        warnings.add('숨긴 그림 제외');return true;
      }
      const moved=mapTags(body,(key,flags)=>{
        if(excluded(key))return null;
        const im=origin?.images.find(x=>x.name===key);
        if(!im&&!safeURL(key,true)){
          warnings.add('일부 그림 연결 확인 필요');
          return undefined;
        }
        const name=im?place(im):key;
        if(!name){warnings.add('표시할 수 없는 그림 제외');return null;}
        if(!mono){
          if(/^data:/i.test(name))warnings.add('본문에 파일 그림 포함');
          const width=flags.find(f=>/^\d{2,3}$/.test(f))||im?.width;
          flags.splice(0,flags.length);
          if(width)flags.push(String(width));
        }
        return name;
      },!mono,excluded);
      if(origin && s && aliases && origin.style?.dlgAuto!==false){
        let previous='',fence='';
        for(const line of body.split(/\r\n?|\n/)){
          const marker=line.trim().match(/^(`{3,}|~{3,})/)?.[1];
          if(marker){if(!fence)fence=marker;else if(marker[0]===fence[0]&&marker.length>=fence.length)fence='';previous='';continue;}
          if(fence)continue;
          const speech=PMSyntax.speechLine(line.trim()),who=speech&&(speech.name||previous.match(/^\|([^|]+)\|$/)?.[1]?.trim());
          previous=line.trim();
          if(!who)continue;
          const mapped=prior.find(pair=>pair.who===who);
          const im=mapped?origin.images.find(item=>item.name===mapped.name):(origin.images.find(item=>item.name===who)||origin.images.find(item=>item.dname===who));
          if(im&&im.dlg!=='off'){
            const placed=place(im);
            if(!aliases.some(a=>a.who===who))aliases.push({who,name:placed});
          }
        }
      }
      return moved;
    }
    for(const old of originals){
      const row=origin?.logs?.find(r=>r.pmScene===old.id),pmAliases=[];
      const scene={id:P.uid(),title:old.title||'',subtitle:old.subtitle||'',hidden:!!old.hidden,body:moveBody(old.body,pmAliases,row?.pmAliases||[])};
      const media=source.preset.design?.editor?(old.id===(source.primarySceneId||source.scenes[0].id)?source:old.designStates?.[source.preset.id]):old;
      const photos=[];
      if(media?.image?.src)photos.push(media.image);
      if(source.preset.design?.editor){
        for(const photo of Object.values(media?.designImages||{}))if(photo?.src)photos.push(photo);
        for(const photo of media?.collections?.[source.preset.id]||[])if(!photo.hidden&&photo.image?.src)photos.push(photo.image);
      }
      for(const [i,photo] of photos.entries()){
        if(!safeURL(photo.src,true)||hidden.has(photo.src))continue;
        if(mono){
          const key=place({name:'장면'+(picked.length+1)+'_사진'+(i+1),src:photo.src,arca:safeURL(photo.src),border:'auto',width:''});
          if(key)scene.body+=(scene.body?'\n':'')+'[IMG:'+key+':이미지]';
        }else if(!scene.image){
          scene.image=P.clone(photo);
          if(!options.append&&!picked.length)into.image=P.clone(photo);
          else if(into.preset.design?.editor)scene.designStates={[into.preset.id]:{image:P.clone(photo),values:P.clone(into.values),designImages:P.clone(into.designImages||{}),collections:{}}};
        }else{
          if(/^data:/i.test(photo.src))warnings.add('본문에 파일 그림 포함');
          scene.body+=(scene.body?'\n':'')+'[IMG:'+photo.src+']';
        }
      }
      const iconItem=s&&row?.pmIcon&&origin.images.find(im=>im.name===row.pmIcon);
      if(s)s.logs.push({pmScene:scene.id,pmAliases,pmIcon:iconItem?place(iconItem):'',open:row?.open===true,title:scene.title,body:scene.body,hidden:scene.hidden,date:row?.date||'',icon:hidden.has(row?.icon)?'':safeURL(row?.icon,true)});
      picked.push(scene);
    }
    into.scenes.push(...picked);
    if(!options.append)into.primarySceneId=picked[0].id;
    if(options.cover){
      const cover=origin?.cover,id=source.preset.edition,art=origin&&PMEditionSettings.normalize(id,origin.editions?.[id]);
      const alt=id==='netlog'&&art?.artChoice==='alt';
      const slot=alt?art.extraPick:cover?.pick;
      const image=slot&&origin.images.find(im=>im.name===slot);
      const address=image&&!allowed(image)?'':origin?(PMEditionSettings.mainURL(origin,id,false)||PMEditionSettings.mainURL(origin,id,true)):safeURL(source.image?.src,true);
      if(s && cover){
        const show=address&&!hidden.has(address);
        s.cover={...P.clone(cover),title:into.title,pick:show&&image?place(image):'',img:show&&!image?address:''};
        delete s.cover.iwSrc;
        if(alt)Object.assign(s.cover,{x:art.extraX,y:art.extraY,zoom:Math.min(300,art.extraZoom)});
        if(art&&into.preset.edition===id){
          if(alt){
            // Preserve the selected slot only. Do not copy a dormant cover or disc.
            s.cover.pick=s.cover.img='';
          }
          const needs=PMEditionSettings.usesExtra(id,art);
          const item=needs&&art.extraPick&&origin.images.find(im=>im.name===art.extraPick);
          if('extraURL' in art){
            art.extraURL=needs&&!art.extraPick&&!hidden.has(art.extraURL)?art.extraURL:'';
            art.extraPick=item?place(item):'';
          }
          if(id==='play'&&!art.showMusic)art.video='';
          if(art.mem?.sharedPic){
            const portrait=options.info&&origin.images.find(im=>im.name===art.mem.sharedPic);
            art.mem.sharedPic=portrait?place(portrait):'';
          }
          if(art.description)art.description=options.info?moveBody(art.description):'';
          if(!options.info){
            art.by=art.issue=art.date='';
            if(id==='post')art.origin=art.written=art.signoff='';
          }
          s.editions||={};s.editions[id]=art;
        }
      }else if(address&&!hidden.has(address)){
        if(s){s.cover.img=address;s.cover.pick='';}
        else if(into.image?.src && into.image.src!==address){
          // Several templates use the primary scene's photo as the only cover slot.
          // Keep it intact and attach the requested cover to the first copied scene.
          if(/^data:/i.test(address))warnings.add('본문에 파일 그림 포함');
          picked[0].body='[IMG:'+address+']'+(picked[0].body?'\n'+picked[0].body:'');
          warnings.add('기존 사진을 유지하고 표지를 첫 복사 장면에 추가');
        }else into.image.src=address;
      }
    }
    if(s){
      s.cover.title=into.title;
      if(origin&&(options.info||options.prompt)){
        for(const data of origin.info||[]){
          const sensitive=!!data.pmPrivate||/prompt|프롬|모델|model|지침|시스템/i.test(data.k||'');
          if(sensitive?!options.prompt:!options.info)continue;
          const info=P.clone(data);
          if(info.img)info.img=place(origin.images.find(i=>i.name===info.img));
          if(info.d)info.d=moveBody(info.d);
          s.info.push(info);
        }
        if(options.info&&origin.infoLayout==='zigzag')s.infoLayout='zigzag';
      }else if(!origin && options.prompt){
        for(const [k,v] of [['model',source.folioModel],['prompt',source.folioPrompt]])if(v)s.info.push({k,v});
      }
    }else if(options.prompt && PMFolio.isFolio(into.preset.kind)){
      const text=(rule,other)=>{
        const row=origin?.info?.find(r=>rule.test(r.k));
        return [row?.v,row?.d,other].find(v=>string(v).trim());
      };
      const prompt=text(/prompt|프롬|지침|시스템/i,source.folioPrompt);
      const model=text(/model|모델/i,source.folioModel);
      if(prompt)into.folioPrompt=prompt;
      if(model)into.folioModel=model;
    }
    into.updatedAt=Date.now();
    return {log:into,warnings:[...warnings],images:assigned.size};
  }
  function chooseScenes(source,state,modal,finish){
    const options=state.presets.map((p,i)=>`<option value="p${i}" ${p.id===source.preset.id?'selected':''}>${e(p.name)}</option>`);
    const logs=state.logs.flatMap((l,i)=>l.id!==source.id?[`<option value="l${i}">${e(l.title||'제목 없음')} · ${e(l.preset.name)}</option>`]:[]);
    modal('선택 장면으로 새 로그 만들기',`<p class="muted">원본은 유지해요. 선택한 장면의 원문과 연결된 그림만 복사하며 치환·번역·개별 꾸밈은 적용하지 않아요. 숨긴 장면을 체크하면 사본에서도 숨김으로 유지해요.</p>
      <label class="field"><span>새 로그의 프리셋 또는 합칠 로그의 사본</span><select id="pmTarget"><optgroup label="새 로그">${options.join('')}</optgroup>${logs.length?`<optgroup label="기존 로그를 복제한 뒤 이어 붙이기">${logs.join('')}</optgroup>`:''}</select></label>
      <div class="pm-picks"><button id="pmShown">공개 장면</button><button id="pmClear">선택 해제</button><span id="pmSceneCount" role="status"></span></div>
      <div class="pm-list" id="pmScenes">${source.scenes.map((s,i)=>`<label class="pm-item"><input type="checkbox" value="${i}" ${s.hidden?'':'checked'}><span><b>${i+1}. ${e(s.title||'제목 없는 장면')}</b><small>${s.hidden?'숨김 · ':''}${e(s.body.replace(/\[IMG[^\]]*\]/gi,'[그림]').slice(0,72))}</small></span></label>`).join('')}</div>
      <div class="pm-picks"><label><input type="checkbox" id="pmTakeCover"> 표지</label><label><input type="checkbox" id="pmTakeInfo"> 정보</label><label><input type="checkbox" id="pmTakePrompt"> 모델·프롬프트</label></div>
      <p class="muted" id="pmSceneNote"></p>
      <div class="dialog-actions"><button data-action="close-dialog">취소</button><button id="pmMake" class="primary">새 사본 만들기</button></div>`);
    const boxes=[...byId('pmScenes').querySelectorAll('input')],target=byId('pmTarget');
    function values(){
      const append=target.value[0]==='l',item=(append?state.logs:state.presets)[+target.value.slice(1)];
      const chosen=new Set(boxes.filter(b=>b.checked).map(b=>source.scenes[+b.value].id));
      return {append,item,chosen,preset:append?item.preset:item};
    }
    function update(){
      const {chosen,append,preset}=values(), simple=preset.kind==='simple-log';
      byId('pmSceneCount').textContent=chosen.size+'개 선택';byId('pmMake').disabled=!chosen.size;
      byId('pmTakeInfo').disabled=!simple||source.preset.kind!=='simple-log';
      byId('pmTakePrompt').disabled=!simple&&!PMFolio.isFolio(preset.kind);
      const sameEdition=simple&&source.preset.edition&&source.preset.edition===preset.edition;
      byId('pmSceneNote').textContent=(sameEdition?'표지 선택 시 표지 꾸밈과 사용 중인 보조 그림, 연결된 영상도 함께 옮겨요. ':'')+(append?'합본은 대상 로그 전체를 복제해요. 표지를 선택하면 합본의 표지를 바꿔요. ':'')+
        (simple?'정보와 모델·프롬프트는 선택 사항이에요.': '일반 프리셋은 주소가 없는 파일 그림을 원고에 직접 포함해요. 표지 칸이 사용 중이면 복사한 장면 앞에 그림을 넣어요.');
    }
    target.onchange=update;byId('pmScenes').onchange=update;
    byId('pmShown').onclick=()=>{boxes.forEach((b,i)=>b.checked=!source.scenes[i].hidden);update();};
    byId('pmClear').onclick=()=>{boxes.forEach(b=>b.checked=false);update();};
    const take=id=>!byId('pmTake'+id).disabled&&byId('pmTake'+id).checked;
    byId('pmMake').onclick=()=>{
      const {append,item,chosen}=values();
      try{finish(transfer(source,item,chosen,{append,cover:take('Cover'),info:take('Info'),prompt:take('Prompt')}));}
      catch(err){byId('pmSceneNote').textContent=err.message;}
    };
    update();
  }

  const tabNames={cover:'표지',info:'정보',logs:'로그',images:'이미지',style:'모양',data:'데이터'};
  function destinations(log){
    const root=byId('simpleEditor')?.shadowRoot;
    if(log.preset.kind!=='simple-log'){
      return (log.preset.special||[]).filter(f=>f.key&&f.label).map(f=>['work',f.key,f.label,(f.group||'')+' 전용 설정']);
    }
    if(!root)return [];
    const choices=new Map([
      ['coverH',['표지 높이','세로 길이 크기']],['coverPick',['표지 그림 선택','사진 보관함 이미지 파일']],
      ['coverImg',['표지 이미지 주소','URL 링크']],['coverX',['표지 가로 위치','크롭 자르기']],['coverY',['표지 세로 위치','크롭 자르기']],
      ['coverZ',['표지 확대','크롭 줌']],['dlgAuto',['대사 아이콘 자동 묶기','화자 말풍선 대화']],
      ['dlgShape',['대사 아이콘 모양','비율 화자']],['dlgS',['대사 아이콘 크기','화자 가로']],
      ['bulkLinks',['주소 한 번에 연결','그림 이미지 일괄 여러 URL 태그']],['addImg',['그림 보관함에 추가','사진 업로드']],
      ['imgW',['본문 그림 기본 크기','삽화 폭 이미지']],['useIcons',['로그 아이콘 표시','제목']],
      ['importBtn',['데이터 가져오기','GIM-ALL JSON 백업 복원']],['commentOn',['코멘트 칸','후기 댓글']],
      ['fs',['본문 글자 크기','글씨 폰트']],['lh',['본문 줄 간격','행간']],['ps',['문단 간격','여백']],
    ]);
    for(const [key,title,extra] of [
      ['angle','장식 기울기','픽셀 각도 Y2K'],['ornament','장식 모양','픽셀 Y2K 겹별 겹하트 날개 궤도 유성 지구본 헤일로 위성 링'],
      ['layout','표시 방식','사진 글자 제목 메인 비주얼 타이포그래피'],['stampStyle','우표 칸','우표 사진 보관함'],
      ['cardMode','엽서 구성','한 장 두 장'],['same','재킷 그림을 CD에도 사용','같은 사진 앨범'],
      ['video','YouTube 동영상 주소','음악 유튜브 링크 영상']
    ])if(key!=='ornament'||log.preset.edition==='netlog')choices.set('pmEd-'+key,[title,extra]);
    // Read static form labels only. Never index values, raw prose or addresses.
    for(const node of root.querySelectorAll('[data-page] [data-k][id]')){
      if(choices.has(node.id))continue;
      const label=node.labels?.[0]||node.parentElement.querySelector('label.t');
      const text=label&&[...label.childNodes].filter(t=>t.nodeType===3).map(t=>t.textContent).join(' ').trim();
      if(text)choices.set(node.id,[text,'']);
    }
    return Array.from(choices).flatMap(([id,[title,extra]])=>{
      const node=root.getElementById(id),page=node?.closest('[data-page]')?.dataset.page;
      return !page?[]:[['work',id,title,tabNames[page]+' '+extra]];
    });
  }
  function focusTarget(log,id){
    const root=log.preset.kind==='simple-log'&&byId('simpleEditor')?.shadowRoot;
    let node;
    if(root){
      node=root.getElementById(id);
      const page=node?.closest('[data-page]')?.dataset.page;
      if(page)root.querySelector('[data-tab="'+page+'"]')?.click();
    }else{
      node=[...document.querySelectorAll('#app [data-bind],#app [data-list-text],#app [data-action="list-add"]')].find(el=>
        el.dataset.bind==='values.'+id||el.dataset.listText===id||el.dataset.key===id);
    }
    if(!node)return false;
    if(root&&node.closest('.pmEdition')){
      const gates={ownDisc:'same',marked:'ornament',hearts:'ornament',stars:'ornament',auxPhoto:'artChoice',
        customFrame:'aspect',lettering:'layout',clip:'layout',over:'layout',novaPhoto:'layout',postPhoto:'cardMode',oneCard:'cardMode',
        twoCards:'cardMode',ownStamp:'stampStyle',stampPhoto:'stampStyle',letter:'stationery',customDivider:'dividerType'};
      let gate;
      while((gate=node.closest('[data-ed-when][hidden]'))){
        const choice=root.getElementById('pmEd-'+gates[gate.dataset.edWhen]);
        if(!choice||gate.contains(choice))break;
        node=choice;
      }
    }
    for(let p=node.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
    node.focus({preventScroll:true});node.scrollIntoView({block:'center',inline:'nearest'});
    node.animate?.([{outline:'3px solid #887cc8',outlineOffset:'4px'},{outline:'3px solid transparent',outlineOffset:'1px'}],{duration:1450});
    return true;
  }

  // Share unchanged branches and strings between revisions, particularly embedded photos.
  function snapshot(value,previous,top=false){
    if(value===previous || value==null || typeof value!=='object')return value;
    if(typeof previous!=='object'||!previous||Array.isArray(value)!==Array.isArray(previous))previous=null;
    const out=Array.isArray(value)?[]:{};
    const keys=Object.keys(value).filter(k=>!top||k!=='updatedAt');
    let equal=previous&&keys.length===Object.keys(previous).length;
    for(const k of keys){
      if(k==='__proto__')continue;
      out[k]=snapshot(value[k],previous?.[k]);
      if(equal&&(!Object.hasOwn(previous,k)||out[k]!==previous[k]))equal=false;
    }
    return equal?previous:out;
  }
  function history(){
    const recent=new Map();
    let lastInput=null;
    // An action can restore focus to a text field on dialog close. Coalesce actual input only.
    document.addEventListener('input',event=>{
      const field=lastInput=event.composedPath()[0];
      setTimeout(()=>{if(lastInput===field)lastInput=null;},0);
    },true);
    function refresh(log){
      const h=recent.get(log?.id);
      for(const side of ['undo','redo']){
        const b=document.querySelector('#app [data-action="pm-'+side+'"]');
        if(b)b.disabled=!h?.[side].length;
      }
    }
    function watch(log){
      if(!log)return;
      if(!recent.has(log.id)){
        if(recent.size>=3)recent.delete(recent.keys().next().value);
        recent.set(log.id,{value:snapshot(log,null,true),undo:[],redo:[],at:0,field:null});
      }
      refresh(log);
    }
    function record(log){
      const h=recent.get(log?.id);
      if(!h)return;
      const next=snapshot(log,h.value,true);
      if(next===h.value)return;
      const active=document.activeElement;
      const node=active?.shadowRoot?.activeElement||active;
      const field=node===lastInput&&node?.matches?.('textarea,input:not([type=checkbox],[type=radio],[type=button],[type=file])')?node:null;
      if(!field||h.field!==field||h.value.preset.id!==next.preset.id||performance.now()-h.at>850)h.undo.push(h.value);
      h.at=performance.now();h.field=field;h.value=next;h.redo.length=0;
      if(h.undo.length>24)h.undo.shift();
      const seen=new Set(),strings=new Set();
      let size=0;
      function measure(item){
        if(typeof item==='string'&&item.length>2048&&!strings.has(item)){
          size+=item.length;strings.add(item);
        }else if(item && typeof item==='object'&&!seen.has(item)){
          seen.add(item);Object.values(item).forEach(measure);
        }
      }
      measure(next);
      const limit=size+24*1024*1024;
      for(let i=h.undo.length-1;i>=0;i--){
        measure(h.undo[i]);
        if(size>limit && i<h.undo.length-1){h.undo.splice(0,i+1);break;}
      }
      refresh(log);
    }
    function step(log,direction){
      const h=recent.get(log?.id);
      if(!h?.[direction].length)return false;
      h[direction==='undo'?'redo':'undo'].push(h.value);
      h.value=h[direction].pop();h.at=0;h.field=null;
      const previous=P.clone(h.value);
      for(const key of Object.keys(log))if(key!=='updatedAt'&&!Object.hasOwn(previous,key))delete log[key];
      Object.assign(log,previous);refresh(log);return true;
    }
    return {watch,record,step,refresh};
  }
  return {parse,safeURL,pictureURL,coverURL,hiddenURLs,copyLog,bulk,addresses,simpleInput,convertGIM,catalog,prepare,transfer,chooseScenes,destinations,focusTarget,history};
})();
