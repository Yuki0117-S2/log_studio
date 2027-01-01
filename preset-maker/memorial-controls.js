// Memorial Log (GIM) · 07 adapter for editable decoration fields.
// Reference: https://github.com/memorial-log/logloglogloglog/tree/051f1f3ce4b52ab68f32a2bc4067023b3a34a89e
window.PMMemorialUI=(()=>{
  'use strict';
  const names={play:'PLAYLOG',netlog:'NETLOG',nova:'TP LOG',post:'POSTLOG'};
  const deck=id=>id==='play'||id==='netlog';
  const str=x=>typeof x==='string'?x:'';
  const valid=x=>/^#[\da-f]{6}$/i.test(str(x));
  const num=(x,min,max,v)=>x!==''&&x!=null&&Number.isFinite(+x)?Math.max(min,Math.min(max,+x)):v;
  const one=(x,keys,d)=>keys.includes(x)?x:d;
  const attr=x=>str(x).replace(/[&"'<>]/g,ch=>({'&':'&amp;','"':'&quot;',"'":'&#39;','<':'&lt;','>':'&gt;'}[ch]));
  const looks={
    play:[['파랑','#1118c8','#ffffff','#505aba'],['흑백','#19191e','#ffffff','#666677'],['야간','#edf1ff','#111532','#a9b3df']],
    netlog:[['기본','#15182a','#ffffff','#505aba','mono'],['흑백','#19191e','#ffffff','#666677','mono'],
      ['파랑','#1118c8','#ffffff','#505aba','custom'],['파스텔','#15182a','#ffffff','#505aba','pastel'],['야간','#edf1ff','#111532','#a9b3df','mono']],
    post:[['아이보리','#faf9f5'],['백색','#ffffff'],['안개빛','#eff3f7'],['오트밀','#f3ede4'],['연분홍','#f8eff0']]
  };
  const bars={mono:['#050505','#8f8f8f',false],pastel:['#657eaa','#a9c8e8',true],custom:['#333b80','#a299df',true]};
  const fonts={sans:'프리텐다드',krSans:'Noto Sans KR',malgun:'맑은 고딕',nanumGothic:'나눔고딕',nanumSquare:'나눔스퀘어',nanumRound:'나눔스퀘어라운드',suit:'SUIT',nexon:'넥슨 Lv.2 고딕',serif:'Noto Serif KR',nanumMj:'나눔명조',iropke:'이롭게 바탕',batang:'바탕',times:'Times New Roman',georgia:'Georgia',bodoni:'Bodoni',elephant:'Elephant',butler:'Butler',palace:'Palace Script MT',kunstler:'Kunstler Script',vladimir:'Vladimir Script',edwardian:'Edwardian Script ITC',freestyle:'Freestyle Script',courier:'Courier New',gulim:'굴림체'};
  const fontKey=k=>({nanum:'nanumMj',book:'georgia',pretendard:'sans',malgunGothic:'malgun',batangOnly:'batang',d2:'courier'})[k]||k;
  const extra={
    play:{same:false,stacked:true,shine:true,shadow:true,outer:3,titlePx:70,titleMin:33,poemPx:14,heroGap:28},
    netlog:{floating:true,ornament:'stars',ornSize:95,dots:true,barFade:false,barAuto:false,barStart:'#050505',barEnd:'#8f8f8f',ornColor:'#171717',outer:3,titlePx:20,titleMin:14,poemPx:17},
    nova:{layout:'clip',font:'bodoni',useAccent:false,ink:'#da1719',weight:97,leading:.72,photoFit:'contain',placement:'bottom',shade:60,zoom:123,aspect:'native'},
    post:{cardMode:'two',cardType:'classic',stampStyle:'photo',extraX:65,aspect:'66.66667',photoWidth:65,dividerType:'diamond',stationery:true,bodyWidth:85,overGap:true,overLine:false,overShade:20,dateLabel:'DATE',cardInk:'#132c4a',useBodyInk:false}
  };
  const choices={
    theme:{mono:'흑백',pastel:'파스텔 · 창별 색상',custom:'직접 설정'},
    bodyFont:fonts,align:{left:'왼쪽',center:'가운데',right:'오른쪽',justify:'양쪽'},
    imageAlign:{left:'왼쪽',center:'가운데',right:'오른쪽'},
    iconShape:{square:'정사각형',circle:'원형',portrait:'세로 3:4',landscape:'가로 4:3'},
    bodyMode:{auto:'종이색에 맞춤',custom:'직접 선택'},say:{bold:'굵게',plain:'기본'},thought:{italic:'기울임',plain:'기본'}
  };
  const bounds={pcSize:[10,26],mobileSize:[10,26],lineSpace:[1.2,2.6,.05],paraGap:[0,40],firstIndent:[0,3,.5],tracking:[-1,2,.1],mobileLH:[1.3,2.5,.05],mobileGap:[0,32],iconSize:[28,100],iconMobile:[24,80]};
  function defaults(id){
    const net=id==='netlog',post=id==='post';
    const common={original:false,showInfo:true,showPeople:true,bodyFont:post?'nanumMj':net?'sans':'serif',pcSize:15,mobileSize:14,lineSpace:1.85,paraGap:14};
    if(deck(id))return {...common,inkText:looks[id][0][1],paper:'#ffffff',toneText:'#505aba',theme:net?'mono':'custom',
      pcSize:net?17:14,mobileSize:net?15:14,lineSpace:net?1.78:1.7,paraGap:net?15:10,
      bold:true,customSpeech:false,speechInk:'#1118c8',italicSpeech:false,wide:false,breakText:'✦',align:'left',tracking:0,
      separate:false,mobileLH:1.7,mobileGap:10,dialogIcons:false,thoughtIcons:false,iconNames:true,iconSize:52,iconMobile:40,
      iconBorder:false,iconShape:'square',imageAlign:'center',showPhoto:true,reuse:true,sharedPic:'',follow:true};
    return {...common,autoLeading:true,bodyMode:'auto',bodyInk:'#282324',say:'bold',thought:'italic',showDate:true,
      paper:post?'#faf9f5':'#f7f6f3',spot:'#485f96',clearBody:false,firstIndent:0};
  }
  function normalize(id,raw={}){
    const m=defaults(id);
    for(const [key,f] of Object.entries(m)){
      const v=raw?.[key];
      if(Object.hasOwn(choices,key))m[key]=one(v,Object.keys(choices[key]),f);
      else if(Object.hasOwn(bounds,key))m[key]=num(v,bounds[key][0],bounds[key][1],f);
      else if(typeof f==='boolean')m[key]=typeof v==='boolean'?v:f;
      else if(valid(f))m[key]=valid(v)?v:f;
      else m[key]=typeof v==='string'?v:f;
    }
    return m;
  }
  function start(id,o,sample){
    Object.assign(o,extra[id]);o.mem={...defaults(id),original:true};
    if(id==='play'&&sample){o.same=true;o.poem='저녁의 파도를 녹음했다.\n모래 위로 작은 소리가 밀려왔다.';}
    if(id==='netlog'&&sample)o.issue='cloud.jpg';
    if(id==='nova'&&sample)o.mem.autoLeading=true;
    if(id==='post'&&sample){o.origin='동해 우체국';o.signoff='여름';}
    return o;
  }
  function seed(s,id){
    const o=s.editions[id];
    s.cover.x=id==='nova'?91:id==='post'?76:50;s.cover.y=id==='nova'?44:id==='post'?50:28;
    s.cover.markL=id==='play'?'CD Album Booklet':id==='netlog'?o.date:'';
    s.cover.markR='';s.cover.lines=id==='netlog'?'새 쪽지가 도착했습니다':'';
    s.infoLayout='zigzag';s.infoTitle=id==='nova'?'Information':id==='post'?'Postcard':'INFO';
    const a=id==='post'?o.by:'미라',b=id==='post'?o.issue:'솔';
    s.info=[{pmPerson:'character',k:id==='post'?'From':'Character',v:a,d:'파도 소리를 모으는 사람.',sub:id==='post'?'Character':''},
      {pmPerson:'persona',k:id==='post'?'To':'Persona',v:b,d:'그날의 빛을 기억하는 사람.',sub:id==='post'?'Persona':''}];
    if(deck(id)){
      s.info.push({k:'CHARACTER',v:a,pmBind:'who'},{k:'PERSONA',v:b,pmBind:'you'});
      if(id==='play'){s.info.push({k:'ARTIST',v:o.by},{k:'DATE',v:o.date});o.by='';o.date='';}
      else{o.by='';o.date='';s.logs[0].open=true;}
    }else{
      s.info.push({k:'LOCATION',v:id==='nova'?o.by:'동해'},{k:'NO.',v:id==='nova'?o.issue:'08'});
      if(id==='nova'){o.by=o.issue='';s.cover.title='오후의\n표본';}
      const [a,b]=s.logs;
      s.logs=[{...a,title:id==='nova'?'창 너머의 빛':'바다 건너 네게',date:'',body:a.body+'\n[HR]\n'+b.body}];
    }
    s.footText='';s.cover.ph=false;
  }
  function fromGIM(id,d,artNames){
    const full=deck(id),f=defaults(id);
    return normalize(id,{...d,original:true,sharedPic:artNames[2]||'',bodyFont:fontKey(full?d.font:d.bodyFont),
      inkText:d.blue,toneText:d.tone,speechInk:d.speech,say:d.speech,showPeople:d.showPeople!==false&&d.peopleOn!==false,
      showInfo:d.showInfo!==false&&d.metaOn!==false,pcSize:full?d.fs:d.pcSize,mobileSize:full?d.ms:d.mobileSize,
      lineSpace:full?d.lh:d.lineSpace,paraGap:full?d.gap:d.paraGap,autoLeading:d.autoLeading??(d.leading==null),
      theme:d.theme||((d.barStart||d.barEnd)?'custom':f.theme)});
  }
  function importFields(id,d,s,ed,artNames,find,add,body){
    const o=ed,m=o.mem,full=deck(id),net=id==='netlog',post=id==='post';
    const people=[],rows=[];
    if(full){
      const ids=Array.isArray(d.roster)?[...new Set(d.roster.filter(n=>Number.isSafeInteger(n)&&n>=0))]:[0,1];
      if(m.showPeople)for(const n of ids){
        const key=n===0?'who':n===1?'you':'actor'+n,sub=n===0?'job':n===1?'role':'subtitle'+n,txt=n===0?'bio':n===1?'story':'intro'+n;
        const get=name=>d[txt+name];
        if(get('Enabled')===false)continue;
        const p=typeof get('Photo')==='string'?get('Photo'):':off';
        let img='',pic='off';
        if(!net&&p!==':off'){
          if(p===':direct')img=add(str(get('File')),str(get('Url')),'소개 사진');
          else if(p)img=find(p)||add('',p,'소개 사진');
          if(img)pic='gallery';
          else if(!p)pic='auto';
        }
        const person={k:typeof get('Label')==='string'?get('Label'):(n===1?'Persona':'Character'),v:str(d[key]),sub:str(d[sub]),d:body(str(d[txt])),
          pmPerson:n===0?'character':n===1?'persona':'other',pmSide:get('Side')==='left'?'left':'right',pmOpen:get('Open')===true,
          pmSize:num(get('Size')??d.size,15,55,24),crop:{x:num(get('X')??d.px,0,100,50),y:num(get('Y')??d.py,0,100,30),zoom:100},img,pmPic:pic};
        if(person.v||person.sub||person.d||img||Array.isArray(d.roster))people.push(person);
      }
      if(net)m.follow=!['creditWho','creditYou'].some(k=>typeof d[k]==='string');
      const dataRows=Array.isArray(d.rows)?d.rows:['who','you','model','prompt'].map((bind,i)=>({bind,label:['CHARACTER','PERSONA','MODEL','PROMPT'][i]}));
      if(m.showInfo)for(const r of dataRows){
        if(!r||r.enabled===false)continue;
        const bind=one(r.bind,['who','you','model','prompt'],'');
        const human=bind==='who'||bind==='you';
        // The original has independent checkboxes for credit lines and biographies.
        // Legacy backups without a rows array should not infer a public credit from a hidden profile.
        const isCredit=human&&Array.isArray(d.rows)&&r.enabled===true;
        if(human&&!isCredit&&(!m.showPeople||d[(bind==='who'?'bio':'story')+'Enabled']===false))continue;
        const alt=net&&!m.follow&&human?(bind==='who'?'creditWho':'creditYou'):bind;
        rows.push({k:str(r.label),v:str(bind?(d[alt]??d[bind]):r.value),pmBind:bind,...(isCredit?{pmCredit:true}:{}),...(bind&&!human?{pmPrivate:true}:{})});
      }
      s.cover.markL=str(d.book);s.cover.markR=net?str(d.num):'';
      o.issue=str(net?d.filename:d.num);o.by='';o.date='';
      if(net&&m.theme!=='custom')[o.barStart,o.barEnd,o.barFade]=bars[m.theme];
      if(!net&&typeof d.poem==='string')o.poem=d.poem;
      s.footText=body(str(d.footer));o.description=body(str(d.description));
      s.logs.forEach((l,i)=>{const old=d.logs[i]||{};l.open=old.open===true;l.pmIcon=find(str(old.icon))||'';if(!l.pmIcon)l.icon=PMWorkshop.safeURL(old.icon);});
    }else{
      const person=(p,a,k,t,v,sub)=>({pmPerson:p,k:typeof d[k]==='string'?d[k]:a,v:str(d[v]),d:str(d[t]),sub:str(d[sub])});
      if(m.showPeople)people.push(person('character',post?'From':'Character','t4','t7','t14','t16'),person('persona',post?'To':'Persona','t6','t8','t15','t17'));
      if(m.showInfo){
        for(const [k,v] of [['t12','t9'],['t13','t11'],...(post?[['key1','item1'],['key2','item2'],['key3','item3']]:[])]){
          if(str(d[k])||str(d[v]))rows.push({k:str(d[k]),v:str(d[v]),...(k.startsWith('t')?{pmPrivate:true}:{})});
        }
      }
      s.infoTitle=str(post?d.infoLabel:d.t5);
      if(post){o.by='';o.issue='';}
      if(o.layout==='journal'&&d.layout==null)o.layout='clip';
    }
    s.info=[...people,...rows];s.infoLayout='zigzag';
  }

  const choiceHTML=values=>Object.entries(values).map(([key,label])=>'<option value="'+attr(key)+'">'+attr(label)+'</option>').join('');
  function controls(id){
    const field=k=>'pmOrigin-'+k;
    const props=k=>'id="'+field(k)+'" data-k="editions.'+id+'.mem.'+k+'"';
    const row=(k,title,body,unit)=>'<div class="edField"><label class="t" for="'+field(k)+'">'+title+(unit==null?'':'<output data-origin-val="'+k+'" data-unit="'+unit+'"></output>')+'</label>'+body+'</div>';
    const tick=(k,title)=>'<label class="edTick"><input type="checkbox" '+props(k)+'> '+title+'</label>';
    const sel=(k,title)=>row(k,title,'<select '+props(k)+'>'+choiceHTML(choices[k])+'</select>');
    const color=(k,title)=>row(k,title,'<input type="color" '+props(k)+'>');
    const range=(k,title,unit='px')=>{const [min,max,step=1]=bounds[k];return row(k,title,'<input type="range" '+props(k)+' min="'+min+'" max="'+max+'" step="'+step+'">',unit);};
    const fields=(...items)=>'<div class="edFields">'+items.join('')+'</div>';
    const fold=(title,html)=>'<details class="edGroup"><summary>'+title+'</summary><div>'+html+'</div></details>';
    const hint=s=>'<p class="hint">'+s+'</p>';
    const full=deck(id),net=id==='netlog',post=id==='post';
    const chips=(looks[id]||[]).map(([name,...colors],i)=>'<button type="button" class="ghost mini" data-palette="'+i+'"><span style="display:inline-flex">'+colors.filter(valid).map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>'+name+'</button>').join('');
    const colors=full?
      fields(color('inkText','글자색'),color('paper','바탕색'),color('toneText','속마음 · 부제색'),...(net?[sel('theme','창 색상')]:[])):
      fields(color('paper','종이색'),...(post?[color('spot','선과 항목명'),tick('clearBody','본문 배경 투명')]:[]),sel('bodyMode','본문색 맞춤'),color('bodyInk','본문 글자색'));
    const para=sel('bodyFont','본문 글꼴')+fields(range('pcSize','PC 글자 크기'),range('mobileSize','모바일 크기'),range('lineSpace','줄 간격',''),range('paraGap','문단 간격'))+
      (full?fields(sel('align','정렬'),range('tracking','자간'),tick('separate','모바일 간격 따로'),tick('wide','로그 전체 너비'))+
        '<div data-origin-if="separate">'+fields(range('mobileLH','모바일 줄 간격',''),range('mobileGap','모바일 문단 간격'))+'</div>'+
        fields(tick('bold','대사 굵게'),tick('italicSpeech','대사 기울임'),tick('customSpeech','별도 대사색'),color('speechInk','대사색'))+
        fields(row('breakText','[HR] 장식','<input type="text" '+props('breakText')+'>'),sel('imageAlign','삽화 기본 정렬')):
        fields(sel('say','대사'),sel('thought','속마음'))+(post?range('firstIndent','첫 줄 들여쓰기','자'):tick('autoLeading','제목에 맞춰 행간 자동 조절')));
    const icons=full?fold('대사와 아이콘',fields(tick('dialogIcons','이미지와 대사 묶기'),tick('thoughtIcons','속마음도 묶기'),
      tick('iconNames','이름 표시'),tick('iconBorder','아이콘 테두리'),sel('iconShape','아이콘 모양'),range('iconSize','PC 너비'),range('iconMobile','모바일 너비'))+
      hint('보관함의 그림별 설정에서 이름, 구도, 아이콘 제외 여부를 정해요.')):'';
    const info=fields(tick('showPeople','인물 표시'),tick('showInfo','정보 항목 표시'),...(net?[tick('follow','인물 이름 연동')]:[]),...(!full?[tick('showDate','날짜 표시')]:[]))+
      (id==='play'?fields(tick('showPhoto','공통 소개 사진'),tick('reuse','재킷 사진 재사용'))+'<div data-origin-if="shared">'+row('sharedPic','공통 사진 · 보관함','<select '+props('sharedPic')+'></select>')+'</div>':'')+
      hint(full?'정보 탭에서 인물과 항목을 추가하고, 로그 탭에서 장별 펼침과 아이콘을 정해요. 공개 크레딧은 인물 소개와 별도로 숨길 수 있어요.':(post?'정보 탭에서 From · To와 우편 정보를, 로그 제목에서 본문 첫 문구를 편집해요.':'정보 탭에서 양쪽 인물과 중앙 타원 문구를, 로그 제목에서 펼침 문구를 편집해요.'));
    return {head:'<div class="originSwitch">'+tick('original',names[id]+' · 원본 꾸밈')+
        '<small data-origin-caption></small></div>',
      panel:'<div data-origin-only><div class="originChips">'+chips+'</div>'+
        fold('원본 색상과 정보',colors+info)+fold('본문과 모바일 서식',para)+icons+
        (net?hint('번호를 비우고 그림 창과 도트를 켜면 짧은 제목을 픽셀로 그려요. 삽화는 [IMG:이름:60:창-40]처럼 위치도 지정할 수 있어요.'):'')+'</div>'};
  }
  const css=
    '.originSwitch{padding:10px 12px;margin:6px 0 14px;background:var(--acc);border:1px solid var(--line);border-radius:10px;color:var(--accText)}'+
    '.originSwitch .edTick{font-weight:700;margin:0;min-height:26px}.originSwitch small{display:block;line-height:1.6;margin-top:3px}'+
    '.originChips{display:flex;gap:5px;flex-wrap:wrap;margin:6px 0}.originChips button{display:flex;align-items:center;gap:4px}'+
    '.originChips i{display:block;width:11px;height:14px;box-shadow:inset 0 0 0 1px #8885}.originChips button[aria-pressed=true]{outline:1px solid currentColor}'+
    '.originRow{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;margin:4px 0 10px;font-size:12px;line-height:1.55}'+
    '.originRow label{display:flex;align-items:center;min-width:0;gap:5px;flex:1 1 auto}.originRow select{flex:1;min-width:65px;max-width:100%;font-size:12px}'+
    '.originRow input[type=range]{min-width:48px;max-width:160px;flex:1}.originRow output{min-width:30px}'+
    '[data-origin-only][hidden],.pmEdition [hidden],.originRow [hidden],.originRow[hidden]{display:none!important}'+
    ':host(.memorialMode) [data-origin-studio],:host(:not(.memorialMode)) [data-origin-only]{display:none!important}'+
    ':host(.memorialMode) .noZZ .kvx{display:block}:host(.memorialMode) .kvx:not(.originPerson){display:none}'+
    ':host(.memorialMode) .kvx .infoAdjust{display:none}:host(.memorialMode) [data-page=style]>.card:not(.pmEdition){display:none}';
  function syncMenu(menu,images,value){
    if(!menu)return;
    if(menu.length!==images.length+1||images.some((im,i)=>menu.options[i+1]?.value!==im.name)){
      menu.replaceChildren(new Option('선택 안 함',''));
      for(const im of images)menu.add(new Option(im.name,im.name));
    }
    menu.value=value||'';
  }
  function refresh(root,s,id){
    const get=k=>root.getElementById(k),o=s.editions[id],m=o.mem,on=m.original,full=deck(id);
    const host=root.host;
    host?.classList.toggle('memorialMode',on);
    root.querySelector('[data-origin-caption]').textContent=on?'메모리얼로그의 표지·정보·본문 서식이 적용돼요. 끄면 07 스튜디오 배치로 돌아가요.':'기존 스튜디오 배치를 사용 중이에요. 원본 꾸밈을 켜면 본문을 유지하며 모양을 바꿔요.';
    const conditions={separate:m.separate,shared:m.showPhoto&&!m.reuse};
    root.querySelectorAll('[data-origin-if]').forEach(n=>n.hidden=!conditions[n.dataset.originIf]);
    root.querySelectorAll('[data-origin-val]').forEach(n=>n.textContent=get('pmOrigin-'+n.dataset.originVal).value+n.dataset.unit);
    syncMenu(get('pmOrigin-sharedPic'),s.images,m.sharedPic);
    root.querySelectorAll('[data-origin-icon]').forEach(n=>syncMenu(n,s.images,s.logs[n.dataset.originIcon]?.pmIcon));
    root.querySelectorAll('[data-palette]').forEach(n=>{
      const [,a,b,c,theme]=looks[id][+n.dataset.palette];
      n.setAttribute('aria-pressed',String(full?m.inkText===a&&m.paper===b&&m.toneText===c&&(!theme||m.theme===theme&&(theme!=='custom'||o.barStart===bars.custom[0]&&o.barEnd===bars.custom[1]&&o.barFade)):m.paper===a));
    });
    const hide=(field,h)=>{if(field)field.hidden=!!h;};
    for(const key of ['stacked','floating'])hide(get('pmEd-'+key)?.closest('label'),on);
    for(let i=0;i<3;i++)hide(get('pmEdition'+i)?.parentNode,on&&(i===0||i===1&&!full||i===2&&full));
    const meta=get('pmEdition1')?.parentNode.querySelector('label');
    if(meta&&full)meta.textContent=id==='play'?'앨범 번호':'그림 창 제목';
    for(const [key,opt] of [['layout','journal'],['cardMode','studio'],['dividerType','inherit'],['aspect','auto']]){
      const target=get('pmEd-'+key)?.querySelector('option[value="'+opt+'"]');
      if(target){target.disabled=on;target.hidden=on;}
    }
    if(on)hide(get('coverH')?.parentNode,true);
    relabel(root,id,on);
    if(id==='nova'){
      const clip=root.querySelector('[data-ed-when="clip"]');
      if(on&&clip){clip.hidden=false;hide(get('pmEd-tone')?.parentNode,o.layout!=='clip');hide(get('pmEd-zoom')?.parentNode,o.layout!=='clip');}
      else for(const k of ['tone','zoom'])hide(get('pmEd-'+k)?.parentNode,false);
    }
    if(id==='post'&&on){
      const group=get('pmEd-cardInk')?.closest('[data-ed-when]');
      if(group)group.hidden=false;
    }
    if(get('pmEd-leading'))get('pmEd-leading').disabled=on&&m.autoLeading;
  }
  function bind(root,s,id,save){
    const o=s.editions[id];
    root.querySelectorAll('[data-palette]').forEach(el=>el.onclick=()=>{
      const [,a,b,c,theme]=looks[id][+el.dataset.palette];
      if(id==='post')o.mem.paper=a;
      else Object.assign(o.mem,{inkText:a,paper:b,toneText:c});
      if(theme){o.mem.theme=theme;setBar(o);}
      updateInputs(root,o);refresh(root,s,id);save();
    });
  }
  function updateInputs(root,o){
    for(const el of root.querySelectorAll('.pmEdition [data-k]')){
      const path=el.dataset.k.split('.').slice(2);
      const v=path.reduce((p,k)=>p?.[k],o);if(v==null)continue;
      if(el.type==='checkbox')el.checked=v;
      else {el.value=v;if(el.type==='color'&&el.nextElementSibling?.classList.contains('hex'))el.nextElementSibling.value=el.value.toUpperCase();}
    }
  }
  function setBar(o){
    [o.barStart,o.barEnd,o.barFade]=bars[o.mem.theme];o.barAuto=false;
  }
  function changed(root,s,id,el){
    const o=s.editions[id],m=o.mem,k=el.dataset.k.split('.').at(-1);
    if(k==='original'&&m.original){
      if(o.layout==='journal')o.layout='clip';
      if(o.cardMode==='studio')o.cardMode='two';
      if(o.aspect==='auto')o.aspect=id==='post'?'66.66667':'native';
      if(o.dividerType==='inherit')o.dividerType='diamond';
    }
    if(k==='theme')setBar(o);
    if(['barStart','barEnd','barAuto','barFade'].includes(k))m.theme='custom';
    if(k==='speechInk')m.customSpeech=true;
    if(k==='bodyInk')m.bodyMode='custom';
    if(['theme','barStart','barEnd','barAuto','barFade','original','speechInk','bodyInk'].includes(k))updateInputs(root,o);
  }

  function setup(root,id){
    const get=k=>root.getElementById(k),mark=n=>{if(n)n.dataset.originStudio='';};
    for(const k of ['coverIn','coverLines']){
      if(k==='coverLines'&&id==='netlog')continue;
      mark(get(k));mark(get(k)?.previousElementSibling);
    }
    mark(get('coverPh').parentElement);mark(get('coverPh').parentElement.nextElementSibling);
    mark(get('adjB')?.closest('.card'));mark(get('infoLayout').closest('.row'));
    root.querySelectorAll('.coverColors,.zzOnly').forEach(mark);
    if(id!=='netlog')mark(get('coverMarkR').parentElement);
    if(!deck(id))mark(get('coverMarkL').parentElement);
    if(deck(id)){mark(get('infoTitle'));mark(get('infoTitle').previousElementSibling);}
    const pane=root.querySelector('[data-page=style]');
    const origin=document.createElement('div');
    origin.className='pmEdition card';origin.dataset.originOnly='';
    origin.innerHTML='<h2>'+names[id]+' · 원본 서식</h2>';
    const fields=root.querySelector('.pmEdition > [data-origin-only]');
    origin.append(fields);pane.prepend(origin);
    fields.querySelector('details').open=true;
    const help=document.createElement('p');help.className='hint';help.dataset.originOnly='';
    help.textContent='원본의 색상, 정보 표시, 본문 글꼴과 간격은 모양 탭에서 조절해요.';
    root.querySelector('[data-page=cover] .originSwitch').after(help);
    if(deck(id)){
      const area=document.createElement('textarea');
      area.rows=3;area.id='footText';area.dataset.k='footText';get('footText').replaceWith(area);
    }
    const title=get('coverMarkL').previousElementSibling;
    title.dataset.studioLabel=title.textContent;
    const mount=root.querySelector('#addInfo');
    const b=document.createElement('button');b.type='button';b.className='ghost mini';b.dataset.originOnly='';b.id='pmOriginAddPerson';b.textContent='+ 인물 추가';
    mount.after(b);
  }
  function relabel(root,id,on){
    const label=(key,name)=>{
      const l=root.querySelector('label[for="'+key+'"]');
      if(!l)return;
      l.dataset.studioLabel??=l.textContent;
      l.textContent=on?name:l.dataset.studioLabel;
    };
    label('coverMarkL',id==='play'?'우측 작은 문구':'시간 · 짧은 문구');
    label('coverMarkR','제목 번호 · 비워 두면 도트 제목 사용');
    label('infoTitle',id==='nova'?'가운데 타원 문구':'우편 정보 제목');
    if(id==='netlog')label('coverLines','정보 창 메모');
    if(deck(id))label('footText',id==='play'?'하단 문구 · 삽화 가능':'note.txt · 삽화 가능');
    if(id==='post')label('coverTitle','보관함 제목 · 엽서에 인쇄하지 않음');
  }
  function editorRow(parent,values,save,origin=true){
    const el=document.createElement('div');el.className='originRow';
    if(origin)el.dataset.originOnly='';
    parent.append(el);
    const add=(k,label,tag,init,opts)=>{
      const wrap=document.createElement('label');wrap.textContent=label;
      const field=document.createElement(tag==='select'?'select':'input');
      field.dataset.originField=k;
      if(tag==='select'){if(opts)field.innerHTML=choiceHTML(opts);field.value=values[k]||init||'';}
      else if(tag==='check'){field.type='checkbox';field.checked=values[k]??init;}
      else {field.type='range';[field.min,field.max,field.step]=opts;field.value=values[k]??init;}
      const out=document.createElement('output');out.textContent=field.value+'%';
      if(tag==='check')wrap.prepend(field);else wrap.append(field);
      if(tag==='range')wrap.append(out);
      el.append(wrap);
      field.oninput=field.onchange=()=>{
        values[k]=tag==='select'?field.value:tag==='check'?field.checked:+field.value;
        if(tag==='range')out.textContent=field.value+'%';
        save(k,values[k]);
      };
      return field;
    };
    return {el,add};
  }
  const roleOf=r=>r.pmPerson||(!r.pmBind&&(r.d||r.sub||r.img)?'other':'');
  function info(d,x,r,id,save,redraw,addFile){
    const full=deck(id),play=id==='play',p=roleOf(r);
    x.classList.toggle('originPerson',!!p);
    const area=editorRow(d.parentElement,r,k=>{
      if(k==='pmPerson'){
        if(!r.pmPerson)r.pmPerson='field';
        if(r.pmPerson!=='field')delete r.pmBind;
        redraw();
      }
      if(k==='pmBind'){r.pmCredit=!!r.pmBind;r.pmPrivate=['prompt','model'].includes(r.pmBind);}
      if(k==='pmPic')redraw();
      save();
    });
    d.after(area.el);
    const roles=full?{field:'정보',character:'인물 ①',persona:'인물 ②',other:'인물'}:{field:'정보',character:id==='post'?'From':'왼쪽 인물',persona:id==='post'?'To':'오른쪽 인물',other:'추가 인물'};
    area.add('pmPerson','구분','select',p||'field',roles);
    area.add('pmHide','숨김','check',false);
    if(!p||p==='field'){
      x.classList.remove('originPerson');
      if(full)area.add('pmBind','값 연결','select','',{who:'인물 ①',you:'인물 ②',model:'모델',prompt:'프롬프트','':'직접 입력'});
      return;
    }
    if(full)area.add('pmOpen','게시할 때 펼치기','check',false);
    const photo=x.querySelector('[data-x=img]'),sub=x.querySelector('[data-x=sub]');
    if(!play)photo.dataset.originStudio='';
    if(id==='netlog'||id==='nova')sub.dataset.originStudio='';
    if(play){
      const pic=area.add('pmPic','사진','select',r.img?'gallery':'off',{off:'없음',auto:'공통',gallery:'보관함'});
      if(pic.value!=='gallery')photo.dataset.originStudio='';
      const button=document.createElement('button');button.type='button';button.className='mini ghost';button.textContent='사진 추가';
      button.onclick=()=>addFile(name=>{r.img=name;r.pmPic='gallery';redraw();save();});
      area.el.append(button);
      if(pic.value!=='off'){
        area.add('pmSide','위치','select','right',{left:'왼쪽',right:'오른쪽'});
        area.add('pmSize','너비','range',24,[15,55,1]);
        const crop={...r.crop},tools=editorRow(area.el,crop,()=>{r.crop={...crop,zoom:100};save();});
        tools.add('x','가로','range',50,[0,100,1]);tools.add('y','세로','range',30,[0,100,1]);
      }
    }
  }
  function logRow(parent,l,i,s,id,save){
    const row=editorRow(parent,l,k=>{if(k==='pmIcon'&&l.pmIcon)l.icon='';save();});
    parent.querySelector('.head').after(row.el);
    if(deck(id)){
      row.add('open','게시할 때 펼치기','check',false);
      const sel=row.add('pmIcon','제목 아이콘','select','');
      sel.dataset.originIcon=i;syncMenu(sel,s.images,l.pmIcon);
    }else{
      row.el.textContent=id==='post'?'제목은 편지 첫 문구로 들어가요.':'제목은 본문 펼침 문구로 들어가요.';
    }
  }
  function imageRow(parent,it,id,save){
    const row=editorRow(parent,it,save);
    row.add('pmAlign','삽화 정렬','select','',{'':'기본',...choices.imageAlign});
    row.add('pmWidth','삽화 너비','range',num(it.width||100,10,100,100),[10,100,1]);
    if(deck(id))row.add('pmExclude','아이콘 묶기 제외','check',false);
    if(id==='netlog'){
      row.add('pmFramed','플로팅 창','check',false);
      row.add('pmShift','좌우 위치','range',75,[-100,100,1]);
    }
  }
  return {controls,css,setup,relabel,refresh,bind,changed,normalize,start,seed,fromGIM,importFields,info,logRow,imageRow,roleOf,fonts,fontKey};
})();
