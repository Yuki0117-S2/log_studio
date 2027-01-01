// Edition-specific settings. Only structured values are stored. Photos live in the existing gallery.
window.PMEditionSettings=(()=>{
  'use strict';
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const text=v=>typeof v==='string'?v:'';
  const colour=v=>/^#[0-9a-f]{6}$/i.test(v);
  const limit=(v,a,b,f)=>v!==''&&v!=null&&Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):f;
  const marks={stars:'겹별',hearts:'겹하트',wings:'날개 하트',orbit:'궤도',comet:'유성',net:'지구본',rings:'겹링',cross:'교차 링',world:'위성',halo:'헤일로',binary:'별빛',checker:'체크',arrows:'화살표',speed:'사선',off:'없음'};
  const titles={base:'표지 글꼴',sans:'Pretendard',krSans:'Noto Sans KR',malgun:'맑은 고딕',nanumGothic:'나눔고딕',nanumSquare:'나눔스퀘어',nanumRound:'나눔스퀘어라운드',suit:'SUIT',nexon:'넥슨 Lv.2 고딕',serif:'Noto Serif KR',nanumMj:'나눔명조',iropke:'이롭게 바탕',batang:'바탕',times:'Times New Roman',georgia:'Georgia',bodoni:'Bodoni',elephant:'Elephant',butler:'Butler',palace:'Palace Script MT',kunstler:'Kunstler Script',vladimir:'Vladimir Script',edwardian:'Edwardian Script ITC',freestyle:'Freestyle Script',courier:'Courier New',gulim:'굴림체',uniScript:'영문 필기체',uniBold:'영문 굵은 필기체',uniItalic:'영문 이탤릭'};
  const edges={original:'기본 톱니',fine:'얇은 톱니',paper:'밝은 종이 여백',double:'가는 이중선',bold:'굵은 톱니'};
  const ratioNames={auto:'표지 높이 사용',native:'원본 비율','66.66667':'엽서 3:2','80':'가로 5:4','100':'정사각 1:1','125':'세로 4:5','56.25':'와이드 16:9',custom:'직접 지정'};
  const fillTypes={middle:'가운데만 윤곽선',sides:'양옆만 윤곽선',outline:'모두 윤곽선',solid:'모두 채우기'};
  const titleStyle={normal:'기본 글꼴',uniScript:'영문 필기체',uniBold:'영문 굵은 필기체',uniItalic:'영문 이탤릭'};
  const paperTypes={plain:'기존 표지 글꼴',classic:'클래식 · 명조',modern:'담백한 고딕',hand:'손글씨',old:'타자기'};
  const postcardFonts=Object.fromEntries(Object.entries(titles).filter(([k])=>!k.startsWith('uni')));
  for(const [k,v] of Object.entries(postcardFonts))if(k!=='base')paperTypes['f:'+k]=v;
  const themeKeys=['play','netlog','nova','post'];
  const shared={by:'',issue:'',date:'',showCover:true};
  const extra={extraPick:'',extraURL:'',extraX:50,extraY:50,extraZoom:100,extraW:0,extraH:0};
  const picture={aspect:'auto',aspectW:3,aspectH:2,photoWidth:100,photoFit:'cover',photoZoom:100,opened:'closed'};
  const defaults={
    play:{...shared,...extra,stacked:false,same:false,shine:true,shadow:false,showRunning:true,description:'',video:'',showMusic:true,
      titleShape:'normal',titleMin:18,titlePx:26,poem:'',poemPx:13,columnDir:'auto',heroGap:0,outer:0},
    netlog:{...shared,...extra,floating:false,titlePx:26,titleMin:17,outer:0,poemPx:13,description:'',ornament:'off',ornAuto:true,ornColor:'#403699',ornSize:95,starsFill:'middle',heartsFill:'sides',dots:false,
      barStart:'#403699',barEnd:'#a299df',barFade:false,barAuto:true,artChoice:'main',shine:false,showRunning:true,shadow:true,tilts:{}},
    nova:{...shared,...picture,layout:'journal',fitLines:'equal',alternating:true,font:'base',weight:96,leading:1,placement:'middle',
      titleInk:'#fffaf2',shade:44,frameCover:false,zoom:100,tone:'사진 + 잉크',ink:'#804520',useAccent:true},
    post:{...shared,...picture,...extra,cardMode:'studio',stampStyle:'blank',stampEdge:'original',postStyle:'postal',
      cardShadow:true,dateLabel:'',cardInk:'#402f2c',useBodyInk:true,overShade:44,overInk:'#ffffff',overGap:false,overLine:true,cardType:'plain',
      stationery:false,origin:'',recordDate:true,written:'',ruled:true,signoff:'',bodyWidth:100,dividerType:'inherit',ornament:'❦',
      fHead:'base',fSub:'base',fName:'base',fDesc:'base',fInfo:'base',fKey:'base',fVal:'base',fPlace:'base',fDate:'base'}
  };
  const limits={extraW:[0,99999],extraH:[0,99999],extraX:[0,100],extraY:[0,100],extraZoom:[100,350],titlePx:[14,90],titleMin:[10,50],poemPx:[10,18],outer:[0,10],heroGap:[0,50],ornSize:[50,160],
    weight:[50,105],leading:[.5,1.4],shade:[0,90],zoom:[10,350],aspectW:[1,99999],aspectH:[1,99999],photoWidth:[10,100],photoZoom:[10,350],overShade:[0,80],bodyWidth:[40,100]};
  const allowed={
    titleShape:titleStyle,columnDir:{auto:'자동',ltr:'왼쪽부터',rtl:'오른쪽부터'},starsFill:fillTypes,heartsFill:fillTypes,
    artChoice:{main:'대표 그림',alt:'보조 그림'},aspect:ratioNames,photoFit:{cover:'빈틈없이 채우기',contain:'사진 전체 보기'},
    layout:{journal:'기존 일지 · 제목과 사진',clip:'글자 안에 사진',photo:'사진만',over:'사진 위에 제목'},
    fitLines:{equal:'줄마다 폭 맞춤',same:'같은 글자 크기'},font:titles,tone:{'사진 + 잉크':'사진 + 잉크','원본 사진':'원본 사진','잉크 단색':'잉크 단색'},
    placement:{top:'상단',middle:'중앙',bottom:'하단'},opened:{closed:'접어 두기',open:'펼쳐 두기'},
    cardMode:{studio:'기존 엽서 · 사진과 주소',two:'두 장 · 사진과 엽서',one:'한 장 · 사진 위에 글'},
    stampStyle:{blank:'빈 우표',photo:'윗사진으로 우표 만들기',custom:'별도 사진 사용',none:'숨기기'},stampEdge:edges,
    postStyle:{postal:'우편 엽서',duet:'필기체와 이탤릭',script:'얇은 필기체',italic:'클래식 이탤릭',classic:'기본 인쇄체'},
    cardType:paperTypes,dividerType:{inherit:'모양 탭의 본문 구분선',diamond:'반짝이 ✦',plus:'＋　＋　＋',space:'여백만',custom:'직접 입력'}
  };
  const tilt=k=>k==='stars'?-10:k==='hearts'?-9:0;
  function normalize(id,values={}){
    if(!own(defaults,id))return null;
    const out={};
    for(const [k,fallback] of Object.entries(defaults[id])){
      const v=values?.[k];
      let choices=k==='ornament'&&id==='netlog'?marks:allowed[k];
      if(/^f[A-Z]/.test(k))choices=postcardFonts;
      if(k==='tilts'){
        out.tilts={};
        for(const kind of Object.keys(marks))out.tilts[kind]=limit(v?.[kind],-35,35,tilt(kind));
      }else if(choices)out[k]=own(choices,String(v))?String(v):fallback;
      else if(own(limits,k))out[k]=limit(v,...limits[k],fallback);
      else if(typeof fallback==='boolean')out[k]=typeof v==='boolean'?v:fallback;
      else if(colour(fallback))out[k]=colour(text(v))?v:fallback;
      else if(k==='extraURL')out[k]=PMWorkshop.safeURL(v);
      else out[k]=typeof v==='string'?v:fallback;
    }
    if(!values?.mem?.original&&'titleMin' in out)out.titleMin=Math.min(out.titleMin,out.titlePx);
    out.mem=PMMemorialUI.normalize(id,values?.mem);
    return out;
  }
  function init(id,values,sample=false,first=false){
    const row=normalize(id,values);
    if(!sample&&!first)return row;
    return PMMemorialUI.start(id,row,sample);
  }
  function videoId(address){
    const value=text(address).trim();
    if(!value||!/^(?:https?:\/\/)?(?:(?:www|m|music)\.)?(?:youtube(?:-nocookie)?\.com|youtu\.be)\//i.test(value))return '';
    try{
      const u=new URL(/^https?:/i.test(value)?value:'https://'+value);
      if(u.username||u.password||u.port)return '';
      const host=u.hostname.replace(/^(?:www|m|music)\./,'');
      const code=host==='youtu.be'?u.pathname.slice(1).replace(/\/$/,''):u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)\/?$/)?.[1];
      return /^[\w-]{11}$/.test(code||'')?code:'';
    }catch{return '';}
  }
  function foreignFont(raw){
    if(own(titles,raw))return raw;
    if(typeof raw!=='string')return 'base';
    const v=raw.replace(/^f:/,'');
    if(own(titles,v))return v;
    if(v==='nanum')return 'nanumMj';
    if(v==='book')return 'georgia';
    if(/Cambria Math/.test(raw))return /^402\b/.test(v)?'uniItalic':/^401\b/.test(v)?'uniBold':'uniScript';
    const family=v.replace(/^.*?\d+px\s+/,'').split(',')[0].replace(/['"]/g,'').toLowerCase().trim();
    const aliases={batang:'batang',nanummyeongjo:'nanumMj',nanumgothic:'nanumGothic',nanumsquare:'nanumSquare',
      'nanumsquareround regular':'nanumRound','nanumsquareround':'nanumRound','nexon lv2 gothic':'nexon',
      'iropke batang medium':'iropke','iropke batang':'iropke','bodoni mt':'bodoni','nanumsquare regular':'nanumSquare'};
    if(own(aliases,family))return aliases[family];
    if(family==='malgun gothic')return 'malgun';
    if(family==='gulimche')return 'gulim';
    return Object.keys(titles).find(k=>titles[k].toLowerCase()===family)||'base';
  }
  // Map only typed fields. Never insert imported strings into declarations or event handlers.
  function fromGIM(id,d,artNames,labels){
    const v={...d,by:labels.by,issue:labels.issue,date:labels.date,extraPick:'',extraURL:''};
    for(const k of ['extraX','extraY','extraZoom'])delete v[k];
    if(id==='play'||id==='netlog'){
      const aux=d.art?.[1]||{};
      Object.assign(v,{extraPick:artNames[1]||'',extraX:aux.x,extraY:aux.y,extraZoom:aux.zoom});
      if(id==='play'){
        v.stacked=true;v.poem=text(d.poem);v.description=text(d.description);
        v.video=videoId(d.video)?text(d.video).trim():'';
        if(d.showMusic===false)v.showMusic=false;
      }else{
        v.description=text(d.description);v.floating=true;v.barAuto=false;
        if(typeof d.ornAuto!=='boolean'&&colour(text(d.ornColor)))v.ornAuto=false;
        if(d.theme==='mono')Object.assign(v,{barStart:'#050505',barEnd:'#8f8f8f',barFade:false});
        else if(d.theme && d.theme!=='custom')Object.assign(v,{barStart:'#657eaa',barEnd:'#a9c8e8',barFade:true});
        if(!d.artChoice&&d.theme==='mono'&&!d.same&&artNames[1])v.artChoice='alt';
      }
    }else{
      v.aspect=d.aspect|| (id==='post'?'66.66667':'native');
      if(id==='nova'){
        v.font=foreignFont(d.font);
        v.layout=d.layout||'journal';
        if(!colour(text(d.ink)))delete v.ink;
      }else{
        v.useBodyInk=!colour(text(d.ink));
        if(colour(text(d.ink)))v.cardInk=text(d.ink);else delete v.cardInk;
        v.cardMode=d.cardMode||'two';v.dividerType=d.dividerType||'diamond';
        if(text(d.cardType).startsWith('f:'))v.cardType='f:'+foreignFont(d.cardType);
        v.extraPick=artNames[1]||'';
        v.stampStyle=d.stampStyle||(v.extraPick?'custom':'blank');
        if(d.stampX!=null&&d.stampX!=='')v.extraX=d.stampX;
        if(d.stampY!=null&&d.stampY!=='')v.extraY=d.stampY;
        if(d.stampZoom!=null&&d.stampZoom!=='')v.extraZoom=d.stampZoom;
        v.origin=text(d.origin);v.written='';
        for(const k of Object.keys(defaults.post))if(/^f[A-Z]/.test(k))v[k]=foreignFont(d[k]);
      }
    }
    v.mem=PMMemorialUI.fromGIM(id,d,artNames);
    const base=PMMemorialUI.start(id,{},false);
    for(const [k,val] of Object.entries(base))if(k!=='mem'&&!(k in v))v[k]=val;
    if(id==='nova'){
      if(!d.font||v.font==='base')v.font='bodoni';
      if(!d.layout)v.layout='clip';
      v.useAccent=false;
    }else if(id==='post'){
      v.useBodyInk=false;
      if(!d.stampStyle&&!v.extraPick)v.stampStyle='photo';
    }
    return normalize(id,v);
  }
  function rename(s,before,after){
    for(const log of s.logs||[])if(log.pmIcon&&(before==null||log.pmIcon===before))log.pmIcon=after;
    for(const id of themeKeys){
      const v=s.editions?.[id];
      if(v?.mem?.sharedPic&&(before==null||before===v.mem.sharedPic))v.mem.sharedPic=after;
      if(v && (before==null || v.extraPick===before) && v.extraPick)v.extraPick=after;
    }
  }
  function usesExtra(id,v){
    if(!v||!v.showCover)return false;
    return (id==='play'&&!v.same)||(id==='post'&&v.cardMode!=='one'&&v.stampStyle==='custom')||(id==='netlog'&&v.artChoice==='alt');
  }
  function photoURL(s,id,preview,rich){
    const v=s.editions?.[id];
    return v?.extraPick?PMWorkshop.pictureURL(s.images.find(x=>x.name===v.extraPick),preview,rich):PMWorkshop.safeURL(v?.extraURL);
  }
  function mainURL(s,id,preview,rich){
    const v=s.editions?.[id];
    if(v?.showCover===false||id==='nova'&&v?.layout==='clip'&&v.tone==='잉크 단색')return '';
    if(id==='netlog'&&v?.artChoice==='alt')return photoURL(s,id,preview,rich);
    return PMWorkshop.coverURL(s,preview,rich);
  }
  const ctrl=k=>'pmEd-'+k;
  const escape=PM.esc;
  function controls(id,row){
    const path=k=>'editions.'+id+'.'+k;
    const label=(k,name,html,unit=null)=>`<div class="edField"><label class="t" for="${ctrl(k)}">${name}${unit==null?'':`<output data-for="${k}" data-unit="${unit}"></output>`}</label>${html}</div>`;
    const pair=(...cells)=>'<div class="edFields">'+cells.join('')+'</div>';
    const attrs=k=>`id="${ctrl(k)}" data-k="${path(k)}"`;
    const opts=(k,name,values=allowed[k])=>label(k,name,`<select ${attrs(k)}>${Object.entries(values).map(([value,title])=>`<option value="${escape(value)}">${escape(title)}</option>`).join('')}</select>`);
    const input=(k,name,placeholder='')=>label(k,name,`<input type="text" ${attrs(k)} placeholder="${escape(placeholder)}">`);
    const area=(k,name)=>label(k,name,`<textarea ${attrs(k)} rows="3"></textarea>`);
    const color=(k,name)=>label(k,name,`<input type="color" ${attrs(k)}>`);
    const range=(k,name,unit='%',step=1)=>label(k,name,`<input type="range" ${attrs(k)} min="${limits[k][0]}" max="${limits[k][1]}" step="${step}">`,unit);
    const number=(k,name)=>label(k,name,`<input type="number" ${attrs(k)} min="1" max="99999" step="1">`);
    const tick=(k,name)=>`<label class="edTick" for="${ctrl(k)}"><input type="checkbox" ${attrs(k)}> ${name}</label>`;
    const group=(title,html,opened=false)=>`<details class="edGroup" ${opened?'open':''}><summary>${title}</summary><div>${html}</div></details>`;
    const show=(when,html)=>`<div data-ed-when="${when}">${html}</div>`;
    const hint=text=>'<p class="hint">'+text+'</p>';
    const metadata=row.labels.map((title,i)=>`<div class="edField"><label class="t" for="pmEdition${i}">${title}</label><input id="pmEdition${i}" type="text" data-k="${path(['by','issue','date'][i])}"></div>`).join('');
    const aux=(name)=>label('extraPick',name+' · 보관함',`<div class="edPicker"><select ${attrs('extraPick')}></select><button type="button" class="ghost mini" id="edFile">파일 추가</button></div>`)+
      input('extraURL',name+' · 직접 주소','https://…')+'<p class="hint" id="edMediaStatus" role="status"></p>';
    const crop=(name)=>pair(range('extraX',name+' 가로 위치'),range('extraY',name+' 세로 위치'))+range('extraZoom',name+' 확대');
    const shape=()=>pair(opts('aspect','사진 비율'),opts('photoFit','사진 맞춤'))+
      show('customFrame',pair(number('aspectW','가로 비율'),number('aspectH','세로 비율')))+
      pair(range('photoWidth',id==='post'?'엽서 너비':'사진 표시 크기'),range('photoZoom','사진 확대'))+
      '<button class="ghost mini" type="button" id="edFit">사진 전체로 맞추기</button>';
    const original=PMMemorialUI.controls(id);
    let html='';
    if(id==='play'){
      html=group('재킷과 CD',pair(tick('showCover','앨범 이미지 표시'),tick('same','재킷 그림을 CD에도 사용'))+
        tick('stacked','정사각 재킷 뒤로 CD 겹치기')+show('ownDisc',aux('CD 그림'))+crop('CD')+pair(tick('shine','CD 반사광'),tick('shadow','재킷과 CD 그림자'))+
        hint('재킷 사진과 구도는 아래 표지에서 정해요. 같은 사진을 써도 CD 구도는 따로 맞출 수 있어요.'),true)+
        group('앨범명과 세로글',opts('titleShape','영문 제목 모양')+pair(range('titleMin','모바일 제목 크기','px'),range('titlePx','PC 제목 크기','px'))+
          area('poem','세로글 · 줄바꿈으로 열 구분')+pair(opts('columnDir','세로글 열 순서'),range('poemPx','세로글 글자 크기','px'))+
          pair(range('outer','앨범 바깥 여백'),range('heroGap','재킷 위 여백'))+tick('showRunning','오른쪽 작은 문구 표시'))+
        group('앨범 설명과 유튜브',area('description','앨범 설명')+input('video','YouTube 동영상 주소','https://youtu.be/…')+
          tick('showMusic','게시용 HTML에 플레이어 넣기')+'<p class="hint" id="edVideoStatus" role="status"></p>'+
          hint('주소를 직접 입력한 경우에만 연결해요. 미리보기는 재생하지 않으며 그림까지 복사에는 영상 링크가 들어가요.'));
    }else if(id==='netlog'){
      const tiles=Object.entries(marks).map(([kind,name])=>`<button type="button" class="edMark" data-ed-mark="${kind}" aria-pressed="false" aria-label="${name}"><span class="edSymbol" aria-hidden="true">${kind==='off'?'×':PMEditionArt.pixel(kind,'currentColor',0,'solid',31)}</span>${name}</button>`).join('');
      html=group('픽셀 장식',opts('ornament','장식 모양',marks)+'<div class="edTiles" role="group" aria-label="픽셀 장식 선택">'+tiles+'</div>'+
        show('marked',pair(range('ornSize','장식 크기'),label('angle','기울기',`<input type="range" id="${ctrl('angle')}" data-ed-angle min="-35" max="35" step="1">`,'°'))+
          '<div class="edTilt"><button type="button" class="ghost mini" id="edStraight">수직</button><button type="button" class="ghost mini" id="edDefaultAngle">기본 기울기</button></div>'+
          show('stars',opts('starsFill','겹별 채우기'))+show('hearts',opts('heartsFill','겹하트 채우기'))+
          pair(color('ornColor','장식 색상'),tick('ornAuto','창 색상에 맞추기'))),true)+
        group('그림 창과 제목줄',tick('floating','그림 창 위에 제목 창 겹치기')+pair(tick('showCover','그림 창 표시'),tick('shine','주사선 효과'))+
          opts('artChoice','그림 창에 사용할 사진')+show('auxPhoto',aux('보조 그림')+crop('보조 그림'))+
          pair(color('barStart','창 줄 왼쪽'),color('barEnd','창 줄 오른쪽'))+
          pair(tick('barAuto','강조색으로 시작'),tick('barFade','제목줄 그라데이션'))+
          pair(tick('dots','도트 제목과 체크 무늬'),tick('shadow','창 그림자'))+tick('showRunning','작은 시간 문구 표시'))+
        group('창 제목과 설명',pair(range('titleMin','모바일 제목 크기','px'),range('titlePx','PC 제목 크기','px'))+
          area('description','창 설명')+pair(range('poemPx','설명 크기','px'),range('outer','창 바깥 여백')));
    }else if(id==='nova'){
      html=group('메인 비주얼',opts('layout','표시 방식')+
        show('lettering',pair(opts('fitLines','제목 줄 맞춤'),opts('font','비주얼 제목 글꼴'))+
          pair(range('weight','제목 크기'),range('leading','제목 줄 간격','',.01))+
          tick('alternating','짝수 줄 이탤릭')+hint('제목에서 Enter로 줄을 나눠요. 사진에 맞춰 줄별 제목 크기가 조절돼요.'))+
        show('clip',pair(opts('tone','글자 안 채우기'),range('zoom','글자 안 사진 확대'))+
          pair(color('ink','잉크색'),tick('useAccent','강조색을 잉크로 사용')))+
        show('over',pair(opts('placement','제목 위치'),color('titleInk','사진 위 제목 색'))+range('shade','사진 어둡게'))+
        pair(tick('frameCover','비주얼 테두리'),tick('showCover','비주얼 표시')),true)+
        show('novaPhoto',group('사진 비율과 크기',shape(),true))+opts('opened','게시할 때 본문');
    }else if(id==='post'){
      html=group('사진 엽서',opts('cardMode','엽서 구성')+pair(opts('postStyle','주소와 서명 글꼴'),opts('cardType','엽서 글꼴'))+
        pair(tick('cardShadow','엽서 그림자'),tick('showCover','엽서 표시'))+show('postPhoto',input('dateLabel','날짜 항목 이름','DATE'))+
        show('twoCards',pair(color('cardInk','엽서 글자색'),tick('useBodyInk','본문색 사용')))+
        show('oneCard',pair(color('overInk','사진 위 글자색'),range('overShade','사진 어둡게'))+
          pair(tick('overGap','우표 자리 비우기'),tick('overLine','기입란 선 표시'))+hint('한 장 구성은 사진 위에 정보를 표시하고 우표는 생략해요.')),true)+
        show('twoCards',group('우표와 테두리',pair(opts('stampStyle','우표 칸'),opts('stampEdge','우표 테두리'))+
          show('ownStamp',aux('우표 사진'))+show('stampPhoto',crop('우표')),true))+
        show('postPhoto',group('사진 비율과 크기',shape()))+
        group('우편 기록과 편지지',tick('stationery','우편 기록과 편지지 서식')+
          show('letter',pair(input('origin','발행지'),input('written','작성일','로그 날짜 또는 소인 날짜'))+pair(tick('recordDate','작성일 표시'),tick('ruled','글줄 아래 괘선'))+input('signoff','마지막 서명'))+
          range('bodyWidth','본문 너비')+opts('dividerType','본문 구분선')+show('customDivider',input('ornament','구분 장식'))+opts('opened','게시할 때 본문'))+
        group('부분별 글꼴',[['fHead','엽서 제목'],['fSub','엽서 부제'],['fName','인물 이름'],['fDesc','인물 설명'],['fInfo','정보 제목'],['fKey','항목 이름'],['fVal','항목 내용'],['fPlace','발행지'],['fDate','작성일']].map(([k,name])=>opts(k,name,postcardFonts)).join(''));
    }
    return `<div class="card pmEdition"><h2>${escape(row.name)}</h2>${original.head}<div class="edFields edMeta">${metadata}</div>${html}${original.panel}</div>`;
  }
  const styles=`
  .pmEdition .edFields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:12px;align-items:end}
  .pmEdition .edMeta{grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:0 8px;margin-bottom:14px}
  .pmEdition .edField{min-width:0;margin:0 0 8px}
  .pmEdition label.t{font-size:12px;margin:7px 0 4px;display:block;overflow-wrap:anywhere}
  .pmEdition .edField output{color:var(--accText);font-weight:600;float:right;font-variant-numeric:tabular-nums}
  .pmEdition .edGroup{margin:6px 0;border-top:1px solid var(--line);padding:0}
  .pmEdition .edGroup summary{color:var(--accText);font-size:13px;font-weight:700;cursor:pointer;padding:10px 0 8px}
  .pmEdition .edGroup>div{padding-bottom:8px}
  .pmEdition .edTick{display:flex;align-items:center;min-height:36px;font-size:12px;gap:5px;margin:2px 0 5px;cursor:pointer}
  .pmEdition .edTick input,.pmEdition input[type=color]{flex:none}
  .pmEdition .edTiles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:9px 0 14px}
  .pmEdition .edMark{display:flex;align-items:center;flex-direction:column;justify-content:center;gap:5px;padding:6px 1px;min-height:60px;font-size:11px;color:var(--text);background:var(--field);border:1px solid var(--line);word-break:keep-all}
  .pmEdition .edMark:is(:hover,[aria-pressed=true]){background:var(--acc);border-color:var(--ctl);color:var(--accText)}
  .pmEdition .edMark[aria-pressed=true]{box-shadow:inset 0 0 0 1px var(--ctl)}
  .edSymbol{width:31px;height:25px;font-size:22px;display:grid;place-items:center;line-height:1}
  .pmEdition .edTilt,.pmEdition .edPicker{display:flex;align-items:center;gap:8px;margin:6px 0}
  .pmEdition .edPicker select{flex:1;min-width:0}
  .pmEdition button.mini{width:auto;flex:none;padding:6px 10px}
  .pmEdition [hidden]{display:none!important}
  .pmEdition :is(select,textarea,input[type=text],input[type=number]){min-width:0;max-width:100%;width:100%;margin:0}
  .pmEdition input[type=number]{padding:7px;color:var(--text);background:var(--field);border:1px solid var(--line)}
  .pmEdition input[type=range]{width:100%;margin:4px 0}
  .pmEdition .hex{max-width:calc(100% - 48px)}
  .pmEdition .hint{margin:4px 0 7px}
  @media(max-width:365px){.pmEdition .edTiles{grid-template-columns:repeat(4,minmax(0,1fr))}}
  `;
  function refresh(root,s,id){
    if(!id)return;
    const v=s.editions?.[id],get=k=>root.getElementById(k),slot=get(ctrl('extraPick'));
    if(!v||!get('pmEdition0'))return;
    if(slot){
      if(slot.length!==s.images.length+1||s.images.some((im,i)=>im.name!==slot.options[i+1]?.value)){
        slot.replaceChildren(new Option('선택 안 함 / 직접 주소',''));
        for(const im of s.images)slot.add(new Option(im.name,im.name));
      }
      slot.value=v.extraPick;
      const pic=s.images.find(im=>im.name===v.extraPick);
      get('edMediaStatus').textContent=pic?PMWorkshop.pictureURL(pic,false)?'게시할 때는 보관함의 게시 주소를 사용해요.':'파일 그림은 그림까지 복사로 옮기거나 보관함에서 게시 주소를 연결하세요.':
        v.extraPick?'보관함에 없어요. 그림을 다시 선택하세요.':v.extraURL&&!PMWorkshop.safeURL(v.extraURL)?'사진 주소를 확인하세요.':'보관함에서 고르거나 주소를 직접 넣으세요.';
    }
    if(id==='play')get('edVideoStatus').textContent=!v.video.trim()?'연결된 영상 없음':!videoId(v.video)?'주소 형식을 확인하세요. 이 주소는 출력하지 않아요.':v.showMusic?'주소 확인 완료 · 게시용 플레이어 사용':'플레이어 숨김';
    const visible={postPhoto:v.cardMode!=='studio',ownDisc:!v.same,marked:v.ornament!=='off',stars:v.ornament==='stars',hearts:v.ornament==='hearts',
      auxPhoto:v.artChoice==='alt',customFrame:v.aspect==='custom',lettering:['clip','over'].includes(v.layout),
      clip:v.layout==='clip',over:v.layout==='over',novaPhoto:v.layout!=='clip',
      oneCard:v.cardMode==='one',twoCards:v.cardMode!=='one',ownStamp:v.stampStyle==='custom',
      stampPhoto:['custom','photo'].includes(v.stampStyle),letter:v.stationery,customDivider:v.dividerType==='custom'};
    root.querySelectorAll('[data-ed-when]').forEach(n=>{n.hidden=!visible[n.dataset.edWhen];});
    if(id==='netlog'){
      get(ctrl('angle')).value=v.tilts[v.ornament]||0;
      root.querySelectorAll('[data-ed-mark]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.edMark===v.ornament)));
    }
    root.querySelectorAll('.pmEdition output[data-for]').forEach(n=>{n.textContent=get(ctrl(n.dataset.for)).value+n.dataset.unit;});
    const journal=id==='nova'&&v.layout==='journal'&&v.aspect==='auto'&&v.photoWidth===100&&v.photoZoom===100&&v.photoFit==='cover';
    const legacy=id==='post'&&v.cardMode==='studio';
    if(id==='nova'||id==='post')get('coverZ').parentElement.hidden=!(legacy||journal);
    if(id==='netlog')get('coverZ').parentElement.hidden=v.artChoice==='alt';
    get('coverH').parentElement.hidden=id==='play'?v.stacked:id==='netlog'?v.floating:
      !legacy&&!journal&&!(v.aspect==='auto'&&(id==='post'||v.layout!=='clip'));
    PMMemorialUI.refresh(root,s,id);
  }
  function onInput(root,s,id,el){
    if(!id||!el.closest('.pmEdition'))return;
    const v=s.editions[id],key=el.dataset.k.split('.').at(-1);
    const set=(name,value)=>{
      v[name]=value;
      const field=root.getElementById(ctrl(name));
      if(!field)return;
      if(field.type==='checkbox')field.checked=value;else field.value=value;
    };
    if(el.type==='number')v[key]=limit(el.value,...limits[key],defaults[id][key]);
    if(key==='extraURL'||key==='extraPick')v.extraW=v.extraH=0;
    if(key==='cardInk')set('useBodyInk',false);
    if(key==='extraPick'&&v.extraPick)set('extraURL','');
    if(key==='extraURL'&&v.extraURL.trim())set('extraPick','');
    if(key==='ornColor')set('ornAuto',false);
    if(key==='ink')set('useAccent',false);
    if(key==='barStart')set('barAuto',false);
    if(key==='barEnd')set('barFade',true);
    PMMemorialUI.changed(root,s,id,el);
    if(!v.mem.original&&key==='titleMin' && v.titlePx<v.titleMin)set('titlePx',v.titleMin);
    if(!v.mem.original&&key==='titlePx' && v.titlePx<v.titleMin)set('titleMin',v.titlePx);
    refresh(root,s,id);
  }
  function bind(root,s,id,{addFile,save}){
    const get=k=>root.getElementById(k);
    if(!s.editions?.[id]||!get('pmEdition0'))return;
    function update(key,value){
      const field=get(ctrl(key));
      field.value=value;
      field.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
    }
    PMMemorialUI.bind(root,s,id,save);
    if(get('edFile'))get('edFile').onclick=()=>addFile(name=>update('extraPick',name));
    if(id==='netlog'){
      const tiltInput=get(ctrl('angle'));
      const setAngle=n=>{const v=s.editions[id];v.tilts[v.ornament]=limit(n,-35,35,0);refresh(root,s,id);save();};
      tiltInput.oninput=()=>setAngle(tiltInput.value);
      get('edStraight').onclick=()=>setAngle(0);
      get('edDefaultAngle').onclick=()=>setAngle(tilt(s.editions[id].ornament));
      root.querySelectorAll('[data-ed-mark]').forEach(n=>n.onclick=()=>update('ornament',n.dataset.edMark));
    }
    if(get('edFit'))get('edFit').onclick=()=>{
      const v=s.editions[id];
      Object.assign(v,{photoFit:'contain',photoZoom:100,photoWidth:100,aspect:'native'});
      Object.assign(s.cover,{x:50,y:50});
      for(const k of ['photoFit','photoZoom','photoWidth','aspect'])get(ctrl(k)).value=v[k];
      for(const k of ['coverX','coverY']){get(k).value=50;get(k+'v').textContent='50%';}
      refresh(root,s,id);save();
    };
    refresh(root,s,id);
  }
  return {normalize,init,fromGIM,rename,usesExtra,photoURL,mainURL,videoId,controls,styles,bind,refresh,onInput,marks,titles};
})();
