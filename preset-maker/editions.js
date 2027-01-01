// Four original layouts sharing the Simple Log manuscript and crop controls.
window.PMEditions=(()=>{
  'use strict';
  const rows={
    play:{
      name:'Side A · CD 트랙',description:'PLAYLOG · CD와 재킷, 세로글, 프로필과 트랙',
      palette:['#1c3956','#152a40','#e8eff1','#f6f7f5','#d0e2de'],
      labels:['아티스트','카탈로그 번호','발매일'],values:['MIRA & SOL','SA–021','04 / 19'],
      title:'조수의 시간',marks:['SIDE A','STEREO'],lines:'LOW TIDE RECORDS\n파도가 지나간 자리에서',list:'TRACK LIST',footer:'END OF SIDE A',
      stories:[['파도 채집','03:32','*이어폰 한쪽을 내게 건넸다. 녹음기 너머에서 작은 물결이 일었다.*\n“어제 우리가 들었던 바다야.”'],['끝나지 않은 여름','04:07','버스 창문을 조금 열었다. 멀어지는 해변이 마지막 트랙에 섞여 들어갔다.']]
    },
    netlog:{
      name:'Pixel Inbox · Y2K',description:'NETLOG · 도트 제목, 픽셀 장식 14종과 메모장',
      palette:['#403699','#25244a','#e4e5ff','#f7f6ff','#bdc8fa'],
      labels:['접속 이름','파일 이름','접속 시각'],values:['cloud_09','evening.txt','21:16'],
      title:'구름 우체통',marks:['MY DESKTOP','ONLINE'],lines:'새 쪽지가 도착했습니다',list:'MESSAGES',footer:'CONNECTION CLOSED',
      stories:[['첫 접속','21:16','“거기도 비가 내려?”\n답장을 쓰려는 순간, 메신저에 작은 우산 하나가 떠올랐다.'],['자리 비움','21:31','*키보드를 두드리는 소리가 잠깐 멈췄다.*\n“창밖 좀 봐. 비가 그쳤어.”']]
    },
    nova:{
      name:'Still · 비주얼 일지',description:'TP LOG · 글자 속 사진, 프로필과 읽기 카드',
      palette:['#804520','#32251c','#f5f0e8','#faf7f3','#f4dcb2'],
      labels:['장소','기록 번호','날짜'],values:['SEONGSU, SEOUL','VOL. 08','10. 24.'],
      title:'오후의 표본',marks:['STILL','FIELD NOTES'],lines:'가을이 머무는 창가에서',list:'JOURNAL',footer:'A DAY IN OCTOBER',
      stories:[['창 너머의 빛','14:30','햇빛이 한 뼘씩 테이블 끝으로 옮겨 갔다. 둘은 식어 가는 커피를 사이에 두고 앉아 있었다.'],['마지막 한 장','16:52','“여기, 잠시만 그대로 있어 줄래?”\n*셔터가 한 번 더 울렸다.*']]
    },
    post:{
      name:'Postmark · 사진 엽서',description:'POSTLOG · 한 장과 두 장 엽서, 우표와 편지지',
      palette:['#843a36','#402f2c','#fff9eb','#faf0dd','#b9d8c8'],
      labels:['보내는 이','받는 이','소인 날짜'],values:['여름','가을','08. 31.'],
      title:'바다 건너 네게',marks:['PAR AVION','POST CARD'],lines:'먼 바다에서 부치는 작은 안부',list:'LETTERS',footer:'WITH LOVE',
      stories:[['첫 번째 엽서','8월 31일','잘 지내고 있어?\n우체국으로 오는 길에 하늘이 너무 파래서 이 엽서를 골랐어.'],['뒷면에 남긴 말','9월 2일','*엽서 모서리에 모래 한 알이 붙어 있었다.*\n다음 여름에는 함께 걷자.']]
    }
  };
  const row=id=>Object.hasOwn(rows,id)?rows[id]:null;
  function seeds(){
    return Object.entries(rows).map(([edition,r])=>({...PMSimple.preset(),version:1,id:'builtin-studio-'+edition,
      edition,name:r.name,description:r.description,accent:r.palette[0],ink:r.palette[1],paper:r.palette[2]}));
  }
  function configure(s,id,sample=false){
    const r=row(id);
    if(!r)return;
    s.editions||={};
    const first=!Object.hasOwn(s.editions,id);
    if(sample||first)s.editions[id]=Object.fromEntries(['by','issue','date'].map((key,i)=>[key,sample?r.values[i]:'']));
    s.editions[id]=PMEditionSettings.init(id,s.editions[id],sample,first);
    if(!sample)return;
    const [acc,ink,paperA,paperB]=r.palette;
    Object.assign(s.style,{acc,ink,paperA,paperB,measure:560,shadow:false,fs:15,lh:19});
    Object.assign(s.cover,{title:r.title,markL:r.marks[0],markR:r.marks[1],lines:r.lines,h:id==='nova'?137:102});
    if(id==='post')Object.assign(s.cover.colors.title,{bg:'#fff9eb',on:true});
    s.info=[];s.useIcons=false;s.logsTitle=r.list;s.footText=r.footer;s.endText='';s.showEnd=false;
    s.logs=r.stories.map(([title,date,body])=>({title,date,body,icon:''}));
    if(s.editions[id].mem.original)PMMemorialUI.seed(s,id);
  }
  function controls(id){
    return row(id)?PMEditionSettings.controls(id,row(id)):'';
  }
  function dark(hex){
    const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    return .2126*r+.7152*g+.0722*b<.179?'#ffffff':'#000000';
  }
  function hero(id,ctx){
    return row(id)?PMEditionArt.hero(id,{...ctx,id,accent:row(id).palette[4]}):'';
  }
  function entry(id,ctx){
    const {name,date,n,acc,pa,font,icon,offset,rule,o}=ctx;
    const panel=id==='post'?PMEditionArt.letter(o,ctx,ctx.panel):ctx.panel;
    const showDate=!(id==='post'&&o.stationery&&o.recordDate);
    const open=o?.opened==='open'?' open':'';
    if(!row(id))return '';
    const labelled={play:'▶ &nbsp;'+n,netlog:'▸ &nbsp;'+n+'.txt',nova:'N° '+n,post:'✉ &nbsp;'+n}[id];
    const border={play:'border-bottom:1px solid '+acc+';',netlog:'border:1px solid '+acc+';box-shadow:2px 2px 0 '+acc+';',nova:'border-top:2px solid '+acc+';',post:'border-top:1px dashed '+acc+';'}[id];
    const tab=id==='netlog'?'background:'+acc+';color:'+dark(acc)+';padding:3px 5px;':'';
    return `<div style="${border}margin-bottom:10px;color:${acc};">${icon}<details${open} style="${offset?'margin-top:-48px;':''}"><summary style="list-style:none;padding:13px 6px 13px ${offset||6}px;font-family:${font};font-size:17px;line-height:1.5;word-break:keep-all;overflow-wrap:anywhere;${rule}"><span style="${tab}font:bold 11px/1.6 Arial,sans-serif;letter-spacing:1px;">${labelled}</span> &nbsp; <b>${name}</b>${date&&showDate?`<span style="display:inline-block;padding-left:12px;font:12px Arial,sans-serif;">${date}</span>`:''}</summary><div style="padding:0 9px;">${panel}</div></details></div>`;
  }
  return {seeds,row,configure,controls,hero,entry};
})();
