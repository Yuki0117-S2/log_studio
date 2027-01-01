// Four original layouts sharing the Simple Log manuscript and crop controls.
window.PMEditions=(()=>{
  'use strict';
  const rows={
    play:{
      name:'Side A · CD 트랙',description:'재킷과 디스크 · 트랙별로 펼치는 앨범',
      palette:['#1c3956','#152a40','#e8eff1','#f6f7f5','#d0e2de'],
      labels:['아티스트','카탈로그 번호','발매일'],values:['MIRA & SOL','SA–021','04 / 19'],
      title:'조수의 시간',marks:['SIDE A','STEREO'],lines:'LOW TIDE RECORDS\n파도가 지나간 자리에서',list:'TRACK LIST',footer:'END OF SIDE A',
      stories:[['파도 채집','03:32','*이어폰 한쪽을 내게 건넸다. 녹음기 너머에서 작은 물결이 일었다.*\n“어제 우리가 들었던 바다야.”'],['끝나지 않은 여름','04:07','버스 창문을 조금 열었다. 멀어지는 해변이 마지막 트랙에 섞여 들어갔다.']]
    },
    netlog:{
      name:'Pixel Inbox · Y2K',description:'창 테두리와 파일 탭 · 그 시절의 채팅 기록',
      palette:['#403699','#25244a','#e4e5ff','#f7f6ff','#bdc8fa'],
      labels:['접속 이름','파일 이름','접속 시각'],values:['cloud_09','evening.txt','21:16'],
      title:'구름 우체통',marks:['MY DESKTOP','ONLINE'],lines:'새 쪽지가 도착했습니다',list:'MESSAGES',footer:'CONNECTION CLOSED',
      stories:[['첫 접속','21:16','“거기도 비가 내려?”\n답장을 쓰려는 순간, 메신저에 작은 우산 하나가 떠올랐다.'],['자리 비움','21:31','*키보드를 두드리는 소리가 잠깐 멈췄다.*\n“창밖 좀 봐. 비가 그쳤어.”']]
    },
    nova:{
      name:'Still · 비주얼 일지',description:'한 장의 풍경 · 큰 제목과 날짜를 담은 기록',
      palette:['#804520','#32251c','#f5f0e8','#faf7f3','#f4dcb2'],
      labels:['장소','기록 번호','날짜'],values:['SEONGSU, SEOUL','VOL. 08','10. 24.'],
      title:'오후의 표본',marks:['STILL','FIELD NOTES'],lines:'가을이 머무는 창가에서',list:'JOURNAL',footer:'A DAY IN OCTOBER',
      stories:[['창 너머의 빛','14:30','햇빛이 한 뼘씩 테이블 끝으로 옮겨 갔다. 둘은 식어 가는 커피를 사이에 두고 앉아 있었다.'],['마지막 한 장','16:52','“여기, 잠시만 그대로 있어 줄래?”\n*셔터가 한 번 더 울렸다.*']]
    },
    post:{
      name:'Postmark · 사진 엽서',description:'사진과 소인 · 보내는 이와 받는 이의 편지',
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
    if(sample||!Object.hasOwn(s.editions,id))s.editions[id]=Object.fromEntries(['by','issue','date'].map((key,i)=>[key,sample?r.values[i]:'']));
    if(!sample)return;
    const [acc,ink,paperA,paperB]=r.palette;
    Object.assign(s.style,{acc,ink,paperA,paperB,measure:560,shadow:false,fs:15,lh:19});
    Object.assign(s.cover,{title:r.title,markL:r.marks[0],markR:r.marks[1],lines:r.lines,h:id==='nova'?137:102});
    if(id==='post')Object.assign(s.cover.colors.title,{bg:'#fff9eb',on:true});
    s.info=[];s.useIcons=false;s.logsTitle=r.list;s.footText=r.footer;s.endText='';s.showEnd=false;
    s.logs=r.stories.map(([title,date,body])=>({title,date,body,icon:''}));
  }
  function controls(id){
    const r=row(id);if(!r)return '';
    return `<div class="card"><h2>${r.name}</h2><div class="row">${r.labels.map((label,i)=>
      `<div style="min-width:84px;flex:1"><label class="t" for="pmEdition${i}">${label}</label><input id="pmEdition${i}" type="text" data-k="editions.${id}.${['by','issue','date'][i]}"></div>`).join('')}</div></div>`;
  }
  function dark(hex){
    const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    return .2126*r+.7152*g+.0722*b<.179?'#ffffff':'#000000';
  }
  function hero(id,ctx){
    const r=row(id);if(!r)return '';
    const {s,c,acc,ink,pa,pb,font,title,lines,left,right,bg,over,under,h,pad,ht}=ctx;
    const {by,issue,date}=s.editions?.[id]||{}, esc=v=>PM.esc(String(v??'').replace(/\u200d/g,''));
    const accent=r.palette[4],on=dark(acc),edge='1px solid '+acc, small='font: bold 10px/1.55 Arial,sans-serif;letter-spacing:1.6px;';
    const tbl=(a,b,w='56%',bb='')=>`<div style="display:table;width:100%;table-layout:fixed;"><div style="display:table-cell;vertical-align:middle;width:${w};">${a}</div><div style="display:table-cell;vertical-align:middle;${bb}">${b}</div></div>`;
    const bar=(a,b,css='')=>`<div style="${small}color:${acc};${css}">${tbl(a,b,'54%','text-align:right;')}</div>`;
    const tag=ht(title, id==='nova'?35:26,'font-family:'+font+';font-weight:800;letter-spacing:-1.1px;line-height:1.35;word-break:keep-all;overflow-wrap:anywhere;','title');
    const panel=(inner,graphic,extra='')=>{
      const skin=c.img?bg:(c.ph===false?'':graphic);
      return `<div style="${skin}${extra}">${over}<div style="padding:${h} 10px;text-align:center;line-height:1.4;">${inner||'&nbsp;'}</div>${under}</div>`;
    };
    let out='';
    if(id==='play'){
      const disc=`<div style="margin:10px auto;width:95%;max-width:204px;border-radius:50%;border:1px solid ${ink};background:radial-gradient(circle,${pa} 0%,${pa} 8%,${ink} 8.5%,${accent} 10%,${pa} 21%,${acc} 22%,transparent 23%,transparent 63%,${pa} 64%,${ink} 68%,${ink} 70%),conic-gradient(from 60deg,#9fb3c4,#faf9ea,#a5dbd7,#cac8f3,#ffffff,#b4c9da,#e9d6d2,#ffffff,#9fb3c4),linear-gradient(135deg,#8da7bf,#ffffff,#bbdbd1);"><div style="height:0;padding-bottom:100%;font-size:0;">&nbsp;</div></div>`;
      const sleeve=panel(tag,'background:linear-gradient(155deg,transparent 68%,#577b8c 68.5%,#274962 83%,#162f45 83.5%),linear-gradient(32deg,#82adbc 24%,#c5e1dd 24.5%,#faf3cc);','border:'+edge+';');
      out=bar(left,right,'border-top:3px solid '+acc+';padding:7px 0;')+
        tbl(sleeve,disc+`<div style="${small}text-align:center;color:${acc};">${esc(issue)}</div>`,'57%','padding:0 2%;border-right:'+edge+';background:linear-gradient(115deg,'+pa+','+accent+');')+
        bar(esc(by),esc(date),'border-bottom:'+edge+';padding:9px 0;margin-bottom:9px;')+lines;
    }else if(id==='netlog'){
      const top=bar('✧ &nbsp;'+esc(issue),'_ &nbsp; □ &nbsp; ×','padding:6px 10px;letter-spacing:1px;color:'+on+';background:linear-gradient(90deg,'+acc+','+acc+');');
      const pane=panel(tag+'<div style="height:6px;"></div>'+lines,'background:radial-gradient(circle at 15% 24%,#fff 0 2%,transparent 2.4%),radial-gradient(circle at 85% 60%,#fff 0 3%,transparent 3.5%),linear-gradient(145deg,#b8d4ff,#e6defc 50%,#f8cce1);','border:2px inset '+accent+';');
      out=`<div style="padding:4px;border:2px solid ${acc};box-shadow:4px 4px 0 ${acc};background:${pa};">${top}${bar(left,right,'padding:7px;')}${pane}${bar('● &nbsp;'+esc(by),esc(date),'margin-top:5px;padding:4px 7px;border:'+edge+';')}</div>`;
    }else if(id==='nova'){
      const photo=panel('','background:radial-gradient(circle at 72% 32%,#fff5d7 0%,#fff5d7 9%,transparent 9.4%),linear-gradient(160deg,transparent 59%,#935f43 59.5%,#bb7751 78%,#503d34 78.4%),linear-gradient(25deg,#a59769 29%,transparent 29.4%),linear-gradient(150deg,#bdbba3,#f6deb7 65%,#eeaf71);');
      out=bar(left,right,'padding:7px 0;border-bottom:'+edge+';')+
        tbl(`<div style="padding:16px 8px 16px 0;">${tag}</div>`,`<div style="font:italic bold 21px/1.3 Georgia,serif;color:${acc};">${esc(date)}</div>`,'67%','text-align:right;')+photo+
        bar(esc(issue),esc(by),'border-bottom:'+edge+';padding:9px 0;margin-bottom:10px;')+lines;
    }else{
      const photo=panel(tag,'background:linear-gradient(170deg,transparent 81%,#f2deb1 82%),linear-gradient(180deg,#abcfd3,#f8eed7 63%,#458084 64%,#89b6a7);','border:6px solid #fff;box-shadow:0 1px 4px #53352433;');
      const stamp=`<div style="display:inline-block;padding:5px;border:2px dashed ${acc};"><div style="border:${edge};padding:7px 5px;${small}text-align:center;color:${acc};">✷<br>${esc(date)}</div></div>`;
      const address=(k,v)=>`<div style="padding:8px 0 3px;border-bottom:1px dotted ${acc};font-family:Georgia,serif;color:${ink};"><em>${k}</em> &nbsp; ${esc(v)}</div>`;
      out=`<div style="height:5px;background:repeating-linear-gradient(125deg,${acc} 0 14px,${pa} 14px 25px,#38627c 25px 39px,${pa} 39px 50px);"></div>`+bar(left,right,'padding:8px 0;')+photo+
        tbl(address('To',issue)+address('From',by),stamp,'65%','text-align:right;padding:12px 0;')+lines;
    }
    return `<div style="padding:${pad};word-break:keep-all;overflow-wrap:anywhere;color:${ink};background:linear-gradient(180deg,${pa},${pb});">${out}</div>`;
  }
  function entry(id,{name,date,n,panel,acc,pa,font,icon,offset,rule}){
    if(!row(id))return '';
    const labelled={play:'▶ &nbsp;'+n,netlog:'▸ &nbsp;'+n+'.txt',nova:'N° '+n,post:'✉ &nbsp;'+n}[id];
    const border={play:'border-bottom:1px solid '+acc+';',netlog:'border:1px solid '+acc+';box-shadow:2px 2px 0 '+acc+';',nova:'border-top:2px solid '+acc+';',post:'border-top:1px dashed '+acc+';'}[id];
    const tab=id==='netlog'?'background:'+acc+';color:'+dark(acc)+';padding:3px 5px;':'';
    return `<div style="${border}margin-bottom:10px;color:${acc};">${icon}<details style="${offset?'margin-top:-48px;':''}"><summary style="cursor:pointer;list-style:none;padding:13px 6px 13px ${offset||6}px;font-family:${font};font-size:17px;line-height:1.5;word-break:keep-all;overflow-wrap:anywhere;${rule}"><span style="${tab}font:bold 11px/1.6 Arial,sans-serif;letter-spacing:1px;">${labelled}</span> &nbsp; <b>${name}</b>${date?`<span style="display:inline-block;padding-left:12px;font:12px Arial,sans-serif;">${date}</span>`:''}</summary><div style="padding:0 9px;">${panel}</div></details></div>`;
  }
  return {seeds,row,configure,controls,hero,entry};
})();
