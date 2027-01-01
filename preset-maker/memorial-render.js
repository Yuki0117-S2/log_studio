// Memorial Log · GIM, decorative layout and pixel geometry adapted for Log Studio 07.
// https://github.com/memorial-log/logloglogloglog/tree/051f1f3ce4b52ab68f32a2bc4067023b3a34a89e
// This module renders inert markup from typed 07 state. No sample media or editable documents are embedded.
window.PMMemorial=(()=>{
'use strict';
const titleFaces={
  "sans": "900 500px 'Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif",
  "krSans": "900 500px 'Noto Sans KR','Malgun Gothic',Arial",
  "malgun": "bold 500px 'Malgun Gothic','Apple SD Gothic Neo',sans-serif",
  "nanumGothic": "bold 500px 'NanumGothic','나눔고딕','Nanum Gothic','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif",
  "nanumSquare": "bold 500px 'NanumSquare','NanumSquare Regular','나눔스퀘어','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif",
  "nanumRound": "bold 500px 'NanumSquareRound Regular','NanumSquareRound','나눔스퀘어라운드','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif",
  "suit": "900 500px 'SUIT','SUIT Variable','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif",
  "nexon": "bold 500px 'NEXON Lv2 Gothic','NEXON Lv2 Gothic OTF','넥슨Lv2고딕','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif",
  "serif": "900 500px 'Noto Serif KR','NanumMyeongjo','나눔명조','Nanum Myeongjo','AppleMyungjo','Batang',serif",
  "nanumMj": "bold 500px 'NanumMyeongjo','나눔명조','Nanum Myeongjo','Noto Serif KR','AppleMyungjo','Batang',serif",
  "iropke": "bold 500px 'Iropke Batang Medium','Iropke Batang','이롭게 바탕체 Medium','Noto Serif KR','NanumMyeongjo','AppleMyungjo','Batang',serif",
  "batang": "bold 500px 'Batang',serif",
  "times": "bold 500px 'Times New Roman','Batang',serif",
  "georgia": "bold 500px Georgia,'Batang',serif",
  "bodoni": "900 500px 'Bodoni MT','Bodoni 72','Bodoni 72 Oldstyle','Didot','Elephant',Georgia,'Batang',serif",
  "elephant": "500px Elephant,'BodoniSvtyTwoITCTT-Bold','BodoniSvtyTwoOSITCTT-Bold','Bodoni 72','Bodoni 72 Oldstyle','serif-bold',Georgia,'Batang',serif",
  "butler": "900 500px Butler,'Bodoni 72','Bodoni 72 Oldstyle','Didot',Georgia,'Batang',serif",
  "palace": "400 500px 'Palace Script MT','Kunstler Script','Edwardian Script ITC','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif",
  "kunstler": "400 500px 'Kunstler Script','Edwardian Script ITC','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif",
  "vladimir": "400 500px 'Vladimir Script','Kunstler Script','Edwardian Script ITC','Savoye LET','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif",
  "edwardian": "400 500px 'Edwardian Script ITC','Kunstler Script','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif",
  "freestyle": "400 500px 'Freestyle Script','Kunstler Script','Edwardian Script ITC','Bradley Hand','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif",
  "courier": "bold 500px 'Courier New',Consolas,monospace",
  "gulim": "bold 500px 'GulimChe','굴림체','Gulim','굴림','Malgun Gothic','Menlo',monospace",
  "uniScript": "400 500px 'Cambria Math','STIX Two Math','Noto Sans Math','Apple Symbols','Batang',serif",
  "uniBold": "401 500px 'Cambria Math','STIX Two Math','Noto Sans Math','Apple Symbols','Batang',serif",
  "uniItalic": "402 500px 'Cambria Math','STIX Two Math','Noto Sans Math','Apple Symbols','Batang',serif"
};
const families={...{"krSans": "'Noto Sans KR','Pretendard','Apple SD Gothic Neo','Malgun Gothic',sans-serif", "nanumGothic": "'NanumGothic','나눔고딕','Nanum Gothic','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif", "nanumSquare": "'NanumSquare','NanumSquare Regular','나눔스퀘어','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif", "nanumRound": "'NanumSquareRound Regular','NanumSquareRound','나눔스퀘어라운드','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif", "suit": "'SUIT','SUIT Variable','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif", "nexon": "'NEXON Lv2 Gothic','NEXON Lv2 Gothic OTF','넥슨Lv2고딕','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif", "iropke": "'Iropke Batang Medium','Iropke Batang','이롭게 바탕체 Medium','Noto Serif KR','NanumMyeongjo','AppleMyungjo','Batang',serif", "batang": "'Batang','바탕','AppleMyungjo','Noto Serif KR',serif", "times": "'Times New Roman','Batang',serif", "bodoni": "'Bodoni MT','Bodoni 72','Bodoni 72 Oldstyle','Didot','Elephant',Georgia,'Batang',serif", "elephant": "Elephant,'BodoniSvtyTwoITCTT-Bold','BodoniSvtyTwoOSITCTT-Bold','Bodoni 72','Bodoni 72 Oldstyle','serif-bold',Georgia,'Batang',serif", "butler": "Butler,'Bodoni 72','Bodoni 72 Oldstyle','Didot',Georgia,'Batang',serif", "palace": "'Palace Script MT','Kunstler Script','Edwardian Script ITC','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif", "kunstler": "'Kunstler Script','Edwardian Script ITC','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif", "vladimir": "'Vladimir Script','Kunstler Script','Edwardian Script ITC','Savoye LET','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif", "edwardian": "'Edwardian Script ITC','Kunstler Script','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif", "freestyle": "'Freestyle Script','Kunstler Script','Edwardian Script ITC','Bradley Hand','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif", "courier": "'Courier New',Consolas,monospace", "gulim": "'GulimChe','굴림체','Gulim','굴림','Malgun Gothic','Menlo',monospace"},serif:"'Noto Serif KR','Batang','AppleMyungjo',serif",sans:"'Pretendard','Malgun Gothic',sans-serif",malgun:"'Malgun Gothic','Apple SD Gothic Neo',sans-serif",nanum:"'NanumMyeongjo','Nanum Myeongjo','Batang',serif",book:"Georgia,'Batang',serif",mono:"'D2Coding',Consolas,monospace"}
families.georgia=families.book;families.nanumMj=families.nanum;
const UNI_SETS={uniScript:[0x1d49c,{B:'ℬ',E:'ℰ',F:'ℱ',H:'ℋ',I:'ℐ',L:'ℒ',M:'ℳ',R:'ℛ',e:'ℯ',g:'ℊ',o:'ℴ'}],uniBold:[0x1d4d0,{}],uniItalic:[0x1d434,{h:'ℎ'}]}
function uniText(t,k){const u=Object.hasOwn(UNI_SETS,k)?UNI_SETS[k]:null;return !u?t:t.replace(/[A-Za-z]/g,c=>u[1][c]||String.fromCodePoint(u[0]+c.charCodeAt(0)-(c<'a'?65:71)))}
const PHONE_GAP={'pretendard':-.03,'malgun gothic':.03,'suit':-.04,'nexon lv2 gothic':-.03}
function phoneStyle(css){const last=r=>[...css.matchAll(r)].pop()?.[1].trim();let f=last(/(?:^|;)\s*font-family\s*:\s*([^;]+)/gi)||last(/(?:^|;)\s*font\s*:\s*[^;]*?\d[^\s;]*\s+([^;\d][^;]*)/gi);return [f&&f.split(',')[0].replace(/['"]/g,'').trim().toLowerCase(),last(/(?:^|;)\s*letter-spacing\s*:\s*([^;]+)/gi)]}
// 부모 상태 [맞출 값, 원래 자간]에서 이 요소에 적을 자간을 구한다. 적을 것이 없으면 ''
function phoneNext(css,up,fix){
 const [f,own]=phoneStyle(css),g=f===undefined?up[0]:PHONE_GAP[f]||0,base=own===undefined?up[1]:/^(normal|0\w*|inherit)$/.test(own)?'':own
 let add=''
 if(own!==undefined?g:g!==up[0]&&!/em/.test(base)){const k=fix?g+'em':g<0?'clamp('+g+'em,(100vw - 640px)*9,0em)':g?'clamp(0em,(640px - 100vw)*9,'+g+'em)':'0em';add=base?'calc('+base+' + '+k+')':k}
 return [add,[own===undefined&&g!==up[0]&&/em/.test(base)?up[0]:g,base]]
}
// 속이 빈 <span>과 <div>에 크기 0인 공백을 넣는다. 보이는 모양은 그대로다
function holdEmpty(html){
 return html.replace(/<(span|div)((?:[^>"']|"[^"]*"|'[^']*')*)><\/\1>/gi,(all,tag,rest)=>{
  const st=rest.match(/\sstyle="([^"]*)"/),add='font-size:0;line-height:0;'
  const head=st?rest.replace(st[0],()=>' style="'+(st[1].trim()?st[1].replace(/;?\s*$/,';'):'')+add+'"'):rest+' style="'+add+'"'
  return '<'+tag+head+'>&nbsp;</'+tag+'>'
 })
}
function phoneGap(html){
 html=holdEmpty(html)
 const stack=[[0,'']]
 return html.replace(/<(\/?)([a-z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/gi,(all,end,tag,rest)=>{
  if(end){if(stack.length>1)stack.pop();return all}
  const open=!/^(br|img|hr|input|wbr|col|source|meta|link)$/i.test(tag)&&!/\/$/.test(rest),up=stack.at(-1),m=rest.match(/\sstyle="([^"]*)"/)
  if(!m){if(open)stack.push(up);return tag==='div'&&!rest.trim()?'<div style="margin:0;">':all}
  const [add,now]=phoneNext(m[1].replace(/&quot;|&#39;|&#34;/g,"'").replace(/&amp;/g,'&'),up);if(open)stack.push(now)
  if(tag==='div'&&!m[1].trim())return all.replace(m[0],' style="margin:0;'+(add?'letter-spacing:'+add+';':'')+'"')
  return add?all.replace(m[0],()=>m[0].slice(0,-1).replace(/;?\s*$/,';')+'letter-spacing:'+add+';"'):all
 })
}
function keepInk(html){
 const lum=h=>{h=h.slice(1);if(h.length===3)h=h.replace(/./g,'$&$&');return [0,2,4].map(i=>{const x=parseInt(h.slice(i,i+2),16)/255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4}).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0)}
 const hex='#(?:[\\da-f]{6}|[\\da-f]{3})',flat=new RegExp('((?:^|;)background:(?:[^;]*,)?)('+hex+')(?=;|$)','i')
 return html.replace(/ style="([^"]*)"/g,(all,st)=>{
  let t=st.replace(flat,(m,a,c)=>lum(c)>.34?a+'linear-gradient('+c+','+c+')':m)
  const ink=t.match(/(?:^|;)color:(#[\da-f]{3,6})/i)
  if(ink&&lum(ink[1])<.15&&!/background-color:/.test(t)&&!new RegExp('(?:^|;)background:(?:[^;]*,)?'+hex+'(?:;|$)','i').test(t))t+=(t.endsWith(';')?'':';')+'background-color:rgba(0,0,0,.004);'
  return ' style="'+t+'"'
 })
}
function responsive(a,b,unit='px'){
 if(a===b)return a+unit
 return 'clamp('+Math.min(a,b)+'px,calc('+b+'px + (100vw - 340px) * '+((a-b)/380).toFixed(6)+'),'+Math.max(a,b)+'px)'
}
const above=(html,css='')=>'<div style="font-size:0;line-height:0;"><sup>'+(css?'<div style="'+css+'">'+html+'</div>':html)+'</sup></div>'
const serif="font-family:'Bodoni MT','Baskerville Old Face',Garamond,'Bodoni 72','Bodoni 72 Oldstyle','Didot','Times New Roman',serif;"
const italic="font-family:Garamond,'Times New Roman',serif;font-style:italic;"
const cell='display:table-cell;vertical-align:top;'
const row=(a,b,w)=>d('display:table;width:100%;',d(cell+'width:'+w+'%;',a)+d(cell,b))

const str=v=>typeof v==='string'?v:'';
const limit=(value,a,b,f)=>value!==''&&value!=null&&Number.isFinite(+value)?Math.min(b,Math.max(a,+value)):f;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,+n));
const safe=v=>String(v??'').replaceAll('\u200d','').replace(/[&<>"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const safeText=v=>safe(v).replace(/\r?\n/g,'<br>');
const d=(css,b='')=>'<div style="'+css+'">'+b+'</div>';
const span=(css,b='')=>'<span style="'+css+'">'+b+'</span>';
const indexOfTrack=i=>String(i+1).padStart(2,'0');
const local=u=>/^data:image\//i.test(u||'');
const ratio=(w,h)=>+w>0&&+h>0&&Number.isFinite(+w/+h)?+w/+h:0;
const isPerson=r=>['character','persona','other'].includes(PMMemorialUI.roleOf(r));
const fixedCSS=(s,w)=>w?s.replace(/font-size:clamp\(([\d.]+)px,([\d.]+)vw,([\d.]+)px\)/g,(_,a,n,b)=>'font-size:clamp('+a+'px,'+(n*w/100).toFixed(3)+'px,'+b+'px)'):s;
// Measure only inert type and box geometry. A measurement never requests images.
function measure(html,width,read){
  const box=document.createElement('div'),tmpl=document.createElement('template');
  box.style.cssText='position:absolute;left:-100000px;top:0;visibility:hidden;overflow-wrap:anywhere;text-align:center;font:12px/1.2 Arial,sans-serif;width:'+Math.max(1,width)+'px;';
  tmpl.innerHTML=html.replace(/url\('[^']*'\)/gi,'linear-gradient(transparent,transparent)');
  // A local stamp hasn't been rasterized yet. Reserve its 4:5 box before measuring the reverse side.
  tmpl.content.querySelectorAll('img[data-pm-art="memorial"][data-pm-face]').forEach(img=>{
    const job=JSON.parse(img.getAttribute('data-pm-face'));
    if(job.kind!=='crop'||!(job.ratio>0&&job.ratio<=10))return;
    const space=document.createElement('div');
    space.style.cssText='height:0;padding-top:'+(100*job.ratio)+'%;';
    img.replaceWith(space);
  });
  tmpl.content.querySelectorAll('img,iframe').forEach(n=>n.removeAttribute('src'));
  box.append(tmpl.content);document.body.append(box);
  try{return read(box);}finally{box.remove();}
}
const reach=(at,v0,v1,size)=>{const p=n=>n/(1-size)*100;return +(at<50?p(v0)+(50-p(v0))*at/50:50+(p(v1-size)-50)*(at-50)/50).toFixed(3)}
// 그림이 칸과 딱 맞으면 움직일 틈이 없어서 최대 3%만 키운다
const slack=(at,v0,v1,size)=>{const d=v0<=0&&v1>=1?0:.03*Math.min(1,Math.abs(at-50)/10);return d&&Math.abs(size-1)<d?(1+d)/size:1}
// 그림 창 아래쪽은 로그 창에 가려진다. 보이는 데까지의 비율을 미리보기(PC)에서 잰다
function windowShot(a,r,h,shotEnd){
 const z=Math.max(100,+a.zoom||100)/100,y=+a.y
 if(!r||y<=50||shotEnd>.995)return {y,css:''}
 const w=Math.max(1,r*h)*z,t=Math.max(1,1/(r*h))*z,k=slack(y,0,shotEnd,t)
 return {y:reach(y,0,shotEnd,t*k),z:z*k*100,css:r>1/h?'auto '+(z*k*100).toFixed(2)+'%':(z*k*100).toFixed(2)+'% auto'}
}

function render(id,ctx){
  const {s,c,aux,other,rich,preview,width,skip,warnings}=ctx;
  const o=PMEditionSettings.normalize(id,ctx.o),m=o.mem;
  const net=id==='netlog',play=id==='play',post=id==='post',deck=net||play;
  const cover=!skip&&o.showCover,mode=preview?'preview':rich?'paste':'post';
  const url=(v,label)=>ctx.hidden.has(String(v||'').trim())?'':ctx.imageURL(v,label);
  const tag=(i,k,image=false)=>preview&&i!=null&&i!==-1?' data-'+(image?'pi':'pl')+'="'+i+':'+k+'"':'';
  const selected=(item,label='삽화')=>{
    if(!item||item.pmSkip)return '';
    const u=PMWorkshop.pictureURL(item,preview,rich);
    if(!u&&item.src&&!preview)warnings.push(label+' · 보관함의 게시 주소를 연결하거나 그림까지 복사를 이용하세요.');
    if(rich&&!u)throw Error(label+'의 파일 또는 주소를 확인해 주세요.');
    return url(u,label);
  };
  const byName=name=>name&&s.images.find(im=>im.name===name);
  const profileRows=skip||!m.showPeople?[]:s.info.filter(r=>isPerson(r)&&!r.pmHide);
  const picked=[profileRows.find(r=>r.pmPerson==='character'),profileRows.find(r=>r.pmPerson==='persona')];
  const spare=profileRows.filter(r=>!picked.includes(r));
  if(!picked[0])picked[0]=spare.shift();
  if(!picked[1])picked[1]=spare.shift();
  const meta=skip||!m.showInfo?[]:s.info.filter(r=>!isPerson(r)&&!r.pmHide).map(r=>{
    const index=r.pmBind==='who'?0:r.pmBind==='you'?1:-1;
    const person=index<0?null:profileRows.find(p=>p.pmPerson===(index?'persona':'character'));
    const hidden=index>=0&&!r.pmCredit&&(!m.showPeople||s.info.some(p=>p.pmHide&&p.pmPerson===(index?'persona':'character')));
    const linked=person||r.pmCredit&&s.info.find(v=>v.pmPerson===(index?'persona':'character'));
    const val=hidden?'':(index>=0&&linked&&(!net||m.follow)?linked.v:r.v);
    return {label:str(r.k),value:str(val),bind:str(r.pmBind)};
  });
  const logs=s.logs.flatMap((l,i)=>l.hidden?[]:[{...l,index:i,title:str(l.title),body:str(l.body),open:l.open===true}]);
  const gallery=new Map(s.images.map(im=>[im.name,im]));
  const cssImage=u=>safe(ctx.cssUrl(u));
  const mainDim=ratio(c.iw,c.ih),extraDim=ratio(other?.w||o.extraW,other?.h||o.extraH);
  const images=new Map([[c.img,mainDim],[aux,extraDim]]);
  const ratioOf=src=>images.get(src)||0;
  const art=[{src:c.img,x:limit(c.x,0,100,50),y:limit(c.y,0,100,50),zoom:limit(c.zoom,100,350,100)},
    {src:aux,x:o.extraX,y:o.extraY,zoom:o.extraZoom}];
  function framed(src,settings,alt='',second=''){
    const pair=second?' data-pm-second="'+safe(second)+'"':'';
    return '<img data-pm-art="memorial" data-pm-face="'+safe(JSON.stringify(settings))+'"'+pair+' class="fr-fic fr-dii" style="display:block;width:100%;height:auto;max-width:100%;margin:0;" alt="'+safe(alt)+'" src="'+safe(src)+'">';
  }
  function lines(raw){
    const list=[];
    str(raw).replace(/\r\n?/g,'\n').split('\n').forEach((line,k)=>{
      const prev=list.at(-1);
      if(prev?.text.endsWith('↵'))prev.text=prev.text.slice(0,-1)+'\n'+line;
      else list.push({text:line,k});
    });
    return list;
  }
  function pick(tagText){
    const a=ctx.parseImgTag(tagText),key=a.key,im=gallery.get(key);
    const direct=PMWorkshop.safeURL(key,true),masked=im?.pmSkip||ctx.hidden.has(key)||ctx.hidden.has(direct);
    const src=masked?'':im?selected(im,im.name):url(direct,'삽화');
    if(!src&&!masked){
      if(rich)throw Error('삽화 파일 또는 주소를 확인해 주세요.');
      warnings.push('올바른 그림을 찾을 수 없어요 · '+(direct?'삽화':key.slice(0,24)));
    }
    const w=limit(a.w||im?.pmWidth||im?.width,10,100,100);
    const al=a.al||(['left','center','right'].includes(im?.pmAlign)?im.pmAlign:m.imageAlign||'center');
    const windowed=!!a.window||(!a.noCard&&im?.pmFramed===true);
    const shift=limit(a.window?.slice(1)||im?.pmShift,-100,100,75);
    return {key,src,im,masked,al,w,windowed,shift,noCard:a.noCard||!!a.al||!!a.w};
  }
  function illustration(p,single){
    const edge=p.im?.border==='on',caption=p.im?p.im.name:'삽화';
    const style=(rich?'margin:0;':'')+'max-width:100%;border:'+(edge?'1px solid '+(single?inkColor:m.inkText):'0')+';'+(single?'':'box-sizing:border-box;');
    const image='<img '+(rich?'class="fr-fic fr-dii" ':'')+'style="'+style+'" alt="'+safe(caption)+'" src="'+safe(p.src)+'">';
    return span('display:inline-block;width:'+p.w+'%;'+(single?'max-width:100%;line-height:0;box-sizing:border-box;'+(edge?'padding:0 1px;':''):''),image);
  }
  const inkColor=deck?m.inkText:post?(o.useBodyInk?ctx.ink:o.cardInk):(o.useAccent?ctx.accent:o.ink);
  const accentText=preview||rich?false:ctx.allowEmbed;
  const warn=x=>warnings.push(x);
  const extraNotes=()=>{
    let h='';
    if(s.commentOn&&str(s.comment).trim())h+=d('padding:16px 4%;font-size:14px;line-height:1.6;',d('font-weight:700;',safeText(s.commentTitle))+safeText(s.comment));
    if(s.showFooterEnd!==false&&str(s.endText).trim())h+=d('font-size:12px;text-align:center;padding:12px;',safeText(s.endText));
    return h;
  };
  const commonSyntax=v=>/^(?:#{1,4}\s|>\s|---$|\[(?:HR2|HR3|GAP)\]$|\[(?:C|\||<|>)\]|\{#[\da-fA-F]{3}(?:[\da-fA-F]{3})?\}|\[\s+.+\|.+\s+\]$|\[IMG\s+)/.test(v);
  function sharedSyntax(v,i,k){
    if(/^\[IMG\s+/i.test(v)){
      const direct=v.slice(5,-1).split('|')[0].trim().replace(/\s+@\d{1,3}$/,'');
      if(ctx.hidden.has(direct)||!url(direct,'삽화'))return '';
    }
    return PMSyntax.parseBody(v,'book',inkColor,'',{themeOnly:true})
      .replace(/ data-pm-focus="body" data-scene="" data-line="0"/g,tag(i,k));
  }
  const html=deck?record():sheet();
  const clean=html.replace(/\u200d|&(?:zwj|#0*8205|#x0*200d);/gi,'');
  return preview?clean:phoneGap(clean);


  function record(){
    const S={...o,...m,title:skip?'':str(c.title),num:skip?'':play?o.issue:str(c.markR),book:skip?'':str(c.markL),
      poem:skip?'':play?o.poem:str(c.lines),showCover:cover,description:skip?'':o.description,footer:str(s.footText),
      logsTitle:str(s.logsTitle),filename:o.issue,art,blue:m.inkText,tone:m.toneText,font:m.bodyFont,
      fs:m.pcSize,ms:m.mobileSize,gap:m.paraGap,lh:m.lineSpace,speech:m.speechInk,roster:[],barStart:o.barAuto?ctx.accent:o.barStart};
    const blue=S.blue,ink='color:'+blue+';'+(net?'':'background-color:rgba(0,0,0,.004);'),esc=safe,person=k=>safeText(S[k].trim());
    const personKeys=n=>({name:'name'+n,sub:'sub'+n,text:'bio'+n});
    profileRows.forEach((r,n)=>{
      const {name,sub,text}=personKeys(n);
      const choice=r.pmPic||(r.img?'gallery':'off');
      // A shared jacket is a fallback for an existing profile, never a reason to create one.
      if(play&&choice!=='gallery'&&![r.v,r.sub,r.d].some(v=>str(v).trim()))return;
      let src='';
      if(play&&choice==='gallery')src=selected(byName(r.img),'인물 사진');
      if(play&&choice==='auto'&&m.showPhoto){
        if(!m.reuse)src=selected(byName(m.sharedPic),'공통 사진');
        else if(cover)src=c.img;
        else if(!skip)src=s.cover.pick?selected(byName(s.cover.pick),'공통 사진'):url(PMWorkshop.coverURL(s,preview,rich),'공통 사진');
      }
      Object.assign(S,{[name]:str(r.v),[sub]:str(r.sub),[text]:str(r.d),[text+'Photo']:src,
        [text+'Open']:r.pmOpen===true,[text+'Label']:str(r.k),[text+'Enabled']:true,[text+'Side']:r.pmSide==='left'?'left':'right',
        [text+'Size']:limit(r.pmSize,15,55,24),[text+'X']:limit(r.crop?.x,0,100,50),[text+'Y']:limit(r.crop?.y,0,100,30)});
      S.roster.push(n);
    });
    const profilePicture=k=>S[k+'Photo'];
    const zoomed=(z,u,h=1,more)=>z===100?'cover':(ratioOf(u)||ratioOf(more))>1/h?'auto '+z+'%':z+'% auto';
    const bodyFamily=()=>Object.hasOwn(moreFonts,S.font)?moreFonts[S.font]:S.font==='sans'?"'Pretendard','Apple SD Gothic Neo','Malgun Gothic',sans-serif":"'Noto Serif KR','AppleMyungjo','Batang',serif";
    const swapWords=v=>{for(const r of s.rep||[])if(str(r.from))v=v.replaceAll(r.from,()=>str(r.to));return v;};
    function illustrationOrText(t,i,k,extra=false){
      const gap=m.separate?responsive(m.paraGap,m.mobileGap):m.paraGap+'px';
      const raw=t.trim(),attr=tag(i,k);
      if(/^\[HR\]$/i.test(raw))return '<div'+attr+' style="text-align:center;'+(extra?'margin:.65em 0;':'letter-spacing:.25em;margin:1.6em 0;'+ink)+'">'+safeText(m.breakText||'✦')+'</div>';
      const match=raw.match(/^\[IMG:(.+?)\]$/i);
      if(match){
        const p=pick(match[1]);if(p.masked)return '';
        const at=tag(i,k,true);
        if(net&&p.windowed&&i>=0)return illustrationWindow(p.key,safe(p.src),p.w,p.shift,gap,at);
        return '<div'+at+' style="text-align:'+p.al+';margin:'+gap+' 0;">'+(p.src?illustration(p,false):safeText('이미지 누락 · '+p.key.slice(0,42)))+'</div>';
      }
      if(extra)return d(k?'margin-top:.4em;':'margin:0;',format(t)||'&nbsp;');
      const size=responsive(S.fs,S.ms),h=m.separate?responsive(S.fs*S.lh,S.ms*m.mobileLH):S.lh;
      return '<div'+attr+' style="font-family:'+bodyFamily()+';line-height:'+h+';text-align:'+m.align+';letter-spacing:'+m.tracking+'px;font-size:'+size+';margin:'+gap+' 0;'+ink+'">'+(format(t)||'&nbsp;')+'</div>';
    }
    const richText=k=>S[k].trim()?lines(S[k].trim()).map(({text,k})=>illustrationOrText(text,-1,k,true)).join(''):'';
    function albumIcon(im,i,k,small=false){
      const src=selected(im,'아이콘');if(!src)return '';
      const w=small?'28px':responsive(m.iconSize,m.iconMobile),shape=small?'square':m.iconShape;
      const h=shape==='portrait'?1.3333:shape==='landscape'?.75:1,x=limit(im.crop?.x,0,100,50),y=limit(im.crop?.y,0,100,30),z=limit(im.crop?.zoom,100,300,100);
      images.set(src,ratio(im.w,im.h));
      const edge=(shape==='circle'?'border-radius:50%;':'')+(m.iconBorder?'box-shadow:inset 0 0 0 1px '+blue+';':'');
      const face=rich&&local(src)?framed(src,{kind:'crop',deck:true,x,y,z,ratio:h,css:small?28:m.iconSize,round:shape==='circle',rim:m.iconBorder?blue:''}):
        span("display:block;height:0;padding-bottom:"+(h*100)+"%;background:url('"+cssImage(src)+"') "+x+"% "+y+"% / "+zoomed(z,src,h)+" no-repeat;"+edge);
      return '<span'+(small?'':tag(i,k,true))+' style="display:inline-block;vertical-align:middle;width:'+w+';margin-right:8px;">'+face+'</span>';
    }
    function logIcon(l){
      const item=byName(l.pmIcon);
      if(item)return albumIcon(item,l.index,0,true);
      const direct=PMWorkshop.safeURL(l.icon,true);
      return direct&&!ctx.hidden.has(direct)?albumIcon({name:'아이콘',src:direct},l.index,0,true):'';
    }
    function renderLines(l){
      const entry=lines(l.body);
      let out='',fence='',folds=0;
      for(let j=0;j<entry.length;j++){
        const {text,k}=entry[j],v=text.trim(),mark=v.match(/^(\x60{3,}|~{3,})/)?.[0];
        if(mark||fence){
          if(!fence)fence=mark;else if(mark?.[0]===fence[0]&&mark.length>=fence.length)fence='';
          out+='<pre'+tag(l.index,k)+' style="white-space:pre-wrap;margin:0">'+safeText(text)+'</pre>';continue;
        }
        if(!v)continue;
        const fold=v.match(/^\[접기(?::([^\]]+))?\]$/);
        if(fold){out+='<details><summary'+tag(l.index,k)+'>'+safeText(fold[1]||'펼치기')+'</summary>';folds++;continue;}
        if(v==='[/접기]'&&folds){out+='</details>';folds--;continue;}
        if(commonSyntax(v)){out+=sharedSyntax(text,l.index,k);continue;}
        const speech=PMSyntax.speechLine(v);
        if(speech?.name){
          const alias=l.pmAliases?.find(r=>r.who===speech.name);
          const item=alias?byName(alias.name):byName(speech.name)||s.images.find(im=>im.dname===speech.name);
          const use=item&&item.dlg!=='off'&&!item.pmSkip&&s.style.dlgAuto!==false;
          const label=d('font-size:12px;font-weight:bold;',safeText(speech.name));
          const words=illustrationOrText(speech.speech,l.index,k);
          out+=use?d('display:table;width:100%;margin:10px 0;',d(cell+'width:1%;',albumIcon(item,l.index,k))+d(cell,label+words)):label+words;
          continue;
        }
        const key=m.dialogIcons&&v.match(/^\[IMG:([^:\]]+)\]$/i)?.[1];
        const im=key&&gallery.get(key);
        if(im&&!(net&&im.pmFramed)&&!im.pmExclude&&im.dlg!=='off'&&!im.pmSkip){
          let next=j+1;while(next<entry.length&&!entry[next].text.trim())next++;
          const quote=entry[next]?.text.trim()||'';
          if(/^["“]/.test(quote)||m.thoughtIcons&&/^['‘]/.test(quote)){
            const label=(im.nm==='show'||(im.nm!=='hide'&&m.iconNames))?d('font-size:12px;font-weight:bold;',safeText(im.dname||im.name)):'';
            out+=d('display:table;width:100%;margin:10px 0;',d(cell+'width:1%;',albumIcon(im,l.index,k))+d(cell,label+illustrationOrText(entry[next].text,l.index,entry[next].k)));
            j=next;continue;
          }
        }
        out+=illustrationOrText(text,l.index,k);
      }
      return (out||illustrationOrText('',l.index,0))+'</details>'.repeat(folds);
    }
const moreFonts={d2:"'Courier New',Consolas,monospace","krSans": "'Noto Sans KR','Pretendard','Apple SD Gothic Neo','Malgun Gothic',sans-serif", "malgun": "'Malgun Gothic','Apple SD Gothic Neo',sans-serif", "nanumGothic": "'NanumGothic','나눔고딕','Nanum Gothic','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif", "nanumSquare": "'NanumSquare','NanumSquare Regular','나눔스퀘어','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif", "nanumRound": "'NanumSquareRound Regular','NanumSquareRound','나눔스퀘어라운드','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif", "suit": "'SUIT','SUIT Variable','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif", "nexon": "'NEXON Lv2 Gothic','NEXON Lv2 Gothic OTF','넥슨Lv2고딕','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif", "nanumMj": "'NanumMyeongjo','나눔명조','Nanum Myeongjo','Noto Serif KR','AppleMyungjo','Batang',serif", "iropke": "'Iropke Batang Medium','Iropke Batang','이롭게 바탕체 Medium','Noto Serif KR','NanumMyeongjo','AppleMyungjo','Batang',serif", "batang": "'Batang','바탕','AppleMyungjo','Noto Serif KR',serif", "times": "'Times New Roman','Batang',serif", "georgia": "Georgia,'Batang',serif", "bodoni": "'Bodoni MT','Bodoni 72','Bodoni 72 Oldstyle','Didot','Elephant',Georgia,'Batang',serif", "elephant": "Elephant,'BodoniSvtyTwoITCTT-Bold','BodoniSvtyTwoOSITCTT-Bold','Bodoni 72','Bodoni 72 Oldstyle','serif-bold',Georgia,'Batang',serif", "butler": "Butler,'Bodoni 72','Bodoni 72 Oldstyle','Didot',Georgia,'Batang',serif", "palace": "'Palace Script MT','Kunstler Script','Edwardian Script ITC','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif", "kunstler": "'Kunstler Script','Edwardian Script ITC','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif", "vladimir": "'Vladimir Script','Kunstler Script','Edwardian Script ITC','Savoye LET','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif", "edwardian": "'Edwardian Script ITC','Kunstler Script','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif", "freestyle": "'Freestyle Script','Kunstler Script','Edwardian Script ITC','Bradley Hand','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif", "courier": "'Courier New',Consolas,monospace", "gulim": "'GulimChe','굴림체','Gulim','굴림','Malgun Gothic','Menlo',monospace"}
function format(t){
 t=swapWords(t)
 const tok=/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|https?:\/\/[^\s<>"]+|\*\*[^*\n]+\*\*|\*[^*\n]+\*|"[^"\n]+"|“[^”\n]+”|‘[^’\n]+’|(?<![a-z0-9])'[^'\n]+'(?![a-z0-9])/gi
 let prev=0,res=''
 for(const m of t.matchAll(tok)){
  res+=safeText(t.slice(prev,m.index));const v=m[0],f=safeText(v);prev=m.index+v.length
  if(m[2]||/^https?:/i.test(v)){res+='<a href="'+esc(m[2]||v)+'" target="_blank" rel="noopener noreferrer">'+safeText(m[1]||v)+'</a>'}
  else if(v.startsWith('**'))res+='<strong>'+safeText(v.slice(2,-2))+'</strong>'
  else if(v.startsWith('*'))res+='<em>'+safeText(v.slice(1,-1))+'</em>'
  else if(/^['‘]/.test(v))res+=span('color:'+S.tone+';background-color:rgba(0,0,0,.004);',f)
  else {let q=S.bold?'<strong>'+f+'</strong>':f
  if(S.italicSpeech)q='<em>'+q+'</em>'
  res+=S.customSpeech?span('color:'+S.speech+';background-color:rgba(0,0,0,.004);',q):q}
 }
 return res+safeText(t.slice(prev))
}
function windowParts(){
 const mono=S.theme==='mono'
 const type="font-family:'Courier New','Malgun Gothic',monospace;"
 const chrome='color:#101010;background:linear-gradient(105deg,#ddd,#c4c4c4);'
 const bevel='border:2px solid;border-color:#fff #505050 #505050 #fff;'
 const inset='border:2px solid;border-color:#777 #fff #fff #777;'
 const shell=chrome+bevel+'padding:2px;box-sizing:border-box;box-shadow:0 0 0 1px #353535,inset 0 0 0 1px #ccc;'+(S.shadow?'box-shadow:0 0 0 1px #353535,2px 3px 0 rgba(0,0,0,.23);':'')
 const px='clamp(12px,2.4vw,17px)'
 const controls=['−','□','×'].map(t=>span('display:inline-block;vertical-align:middle;'+chrome+bevel+'text-align:center;width:clamp(10px,2.2vw,16px);font:bold clamp(11px,2.3vw,16px)/1 Arial;',t)).join('')
 function bar(t,i=0){
 const custom=S.theme==='custom'
 const color=custom?(S.barFade?'linear-gradient(90deg,'+S.barStart+','+S.barEnd+')':S.barStart):mono?'#050505':['linear-gradient(90deg,#657eaa,#a9c8e8)','linear-gradient(90deg,#738aba,#c4c5ee)','linear-gradient(90deg,#7779b4,#b7b0de)'][i]
 const light=[.299,.587,.114].reduce((v,k,j)=>v+k*parseInt(S.barStart.slice(1+j*2,3+j*2),16),0)
 const textColor=custom&&light>148?'#101010':'#fff'
 return span('display:table;table-layout:fixed;width:100%;background:'+color+';color:'+textColor+';font-size:'+px+';line-height:1.25;font-weight:bold;'+type,
 span('display:table-cell;vertical-align:middle;padding:4px 2px 4px 6px;text-shadow:1px 1px #0003;',t)+span('display:table-cell;width:clamp(43px,8.8vw,61px);padding-right:3px;vertical-align:middle;text-align:right;white-space:nowrap;font-size:0;',controls))
 }
 return {type,chrome,bevel,inset,shell,bar}
}
function illustrationWindow(key,src,w,shift,gap,attr=''){
 const {shell,inset,bar}=windowParts()
 const direct=/^(?:https?:)?\/\//i.test(key)
 const caption=direct?'image':key
 const file=/\.(jpe?g|png|gif|webp|avif)$/i.test(caption)?caption:caption+'.jpg'
 const width=clamp(w,40,100)
 const side=S.wide?0:shift<0?4:2
 const travel=(100-width)/2+5+side+S.outer
 const dx=+(travel*clamp(shift,-100,100)/100).toFixed(3)
 const img='<img '+(rich&&local(src)?'class="fr-fic fr-dii" ':'')+'style="'+(rich&&local(src)?'margin:0;':'')+'display:block;width:100%;max-width:100%;height:auto;" alt="'+esc(caption)+'" src="'+src+'">'
 const content=src?img:d('padding:16px;text-align:center;font:13px Arial;','이미지 누락 · '+safeText(caption))
 const box=d(shell+'width:'+width+'%;margin:0 auto;text-align:left;line-height:1;letter-spacing:normal;overflow-wrap:anywhere;',bar(safeText(file))+d(inset+'background:#e2e2e2;',content))
 return '<div'+attr+' style="margin:'+gap+' '+(-dx)+'% '+gap+' '+dx+'%;padding:5px 0;">'+box+'</div>'
}

    return net?desktop():album();


    function album(){
      const j=cover?art[0].src:'',cd=cover?(S.same?j:art[1].src):'';
      const movie=!skip&&o.showMusic?PMEditionSettings.videoId(o.video):'';
      if(o.showMusic&&o.video.trim()&&!movie)warn('YouTube 주소를 확인하세요.');
      const music=!!movie,link='https://www.youtube.com/watch?v='+movie;
      const player=!music?'':(preview||(!ctx.allowEmbed&&!rich))?d('height:200px;font:14px/200px Arial;text-align:center;background:#111336;color:#fff;','YouTube · '+movie):
        accentText?'<iframe width="270" height="200" style="width:100%;max-width:100%;border:0;" title="Music" src="https://www.youtube.com/embed/'+movie+'" allowfullscreen></iframe>':
        '<a href="'+link+'" target="_blank" rel="noopener noreferrer" style="font:14px/1.6 Arial;">YouTube에서 열기</a>';
      const groupable=rich&&(local(j)||local(cd))&&(!j||local(j))&&(!cd||local(cd));
      function picture(){
        if(groupable){
          const opt={kind:'album',shadow:o.shadow,shine:o.shine,blue:m.inkText,paper:m.paper,poem:!!S.poem.trim(),
            jacket:!!j,disc:!!cd,same:j===cd,jx:art[0].x,jy:art[0].y,jz:art[0].zoom,cx:o.extraX,cy:o.extraY,cz:o.extraZoom};
          return d('font-size:0;line-height:0;margin-bottom:-2.5%;',framed(j||cd,opt,'재킷과 CD',cd&&j&&cd!==j?cd:''));
        }
        return printDisc(cd,'pair',o.extraX,o.extraY,o.shine,j);
      }
      function logHTML(mode,heading){
        const items=logs.map((l,i)=>{
          const label=logIcon(l)+span('display:inline-block;font:700 12px Arial;vertical-align:middle;width:38px;',indexOfTrack(i))+
            span(italic+'font-size:clamp(16px,2.75vw,20px);',safeText(l.title)||'Track '+indexOfTrack(i))+(l.date?span('font:12px Arial;margin-left:12px;',safeText(l.date)):'');
          return '<details'+(l.open?' open':'')+'><summary style="list-style:none;padding:4px 0;line-height:1.3;">'+label+'</summary>'+renderLines(l)+'</details>';
        }).join('');
 if(S.wide)return d('margin-top:3%;',d(heading+'margin-bottom:12px;',safeText(S.logsTitle))+d('font-size:14px;',items))
 return d('margin-top:3%;font-size:0;',d('display:inline-block;vertical-align:top;width:29%;'+heading,safeText(S.logsTitle))+d('display:inline-block;vertical-align:top;width:71%;font-size:14px;',items))
}
function japaneseVertical(rtl){
 const chunks=S.poem.trim().replaceAll('\u200d','').split(/\r?\n/).filter(t=>t.trim()).map(t=>Array.from(t.trim()))
 const count=chunks.reduce((n,x)=>n+x.length,0)
 const limit=chunks.length===1?Math.min(27,Math.max(1,Math.ceil(count/11))):27
 const columns=[]
 for(const chars of chunks)for(let i=0;i<chars.length;i+=limit)columns.push(chars.slice(i,i+limit))
 let lines=''
 for(let i=0;i<columns.length;i+=11){
  lines+=d('margin-bottom:8px;text-align:'+(rtl?'right':'left')+';',(rtl?columns.slice(i,i+11).reverse():columns.slice(i,i+11)).map(line=>span('display:inline-block;vertical-align:top;width:9.08%;text-align:center;font-size:clamp(8px,1.95vw,'+S.poemPx+'px);line-height:1.22;',line.map(ch=>ch===' '?'&nbsp;':safeText(ch)).join('<br>'))).join(''))
 }
 return d("font-family:"+bodyFamily()+";font-size:0;line-height:0;"+ink,lines)
}
function vertical(){
 const t=S.poem
 const japanese=!/\p{Script=Hangul}/u.test(t)&&(/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(t)||(/\p{Script=Han}/u.test(t)&&!/\p{Script=Latin}/u.test(t)))
 const rtl=S.columnDir==='rtl'||(S.columnDir!=='ltr'&&japanese)
 return japanese?japaneseVertical(rtl):wordVertical(rtl)
}
function wordVertical(rtl){
 const cols=[]
 const stop=c=>/[.,!?…。！？、，:;’”」』）)\]}]/u.test(c)
 for(const para of S.poem.normalize('NFC').replaceAll('\u200d','').split(/\r?\n/)){
  const chars=Array.from(para.trim().replace(/\s+/gu,' '))
  const n=chars.length
  if(!n)continue
  const cost=Array(n+1).fill(Infinity),next=[]
  cost[n]=0
  for(let i=n-1;i>=0;i--){
   let len=0
   for(let j=i;j<n;j++){
    const c=chars[j]
    len+=c===' '?.36:stop(c)?.66:1
    if(len>25)break
    if(c===' ')continue
    const k=j+1+(chars[j+1]===' '?1:0)
    const penalty=k===n?0:stop(chars[k])||/[‘“「『（(]/u.test(c)?500:chars[j+1]===' '?0:160
    const shortWord=k<n&&(j===i||chars[j-1]===' ')&&/[한두세네몇이그저]/u.test(c)
    const score=(shortWord?22:0)+cost[k]+(len-20)**2+penalty+(k<n&&/[.,!?。]/.test(c)?-8:0)
    if(score<cost[i]){cost[i]=score;next[i]=k}
   }
  }
  for(let i=0;i<n;i=next[i])cols.push(chars.slice(i,next[i]).join('').trim())
 }
 const column=t=>t.split(' ').map(word=>span('line-height:1.18;',Array.from(word).map(c=>safeText(c)).join('<br>'))).join('<br>'+span('display:inline-block;vertical-align:top;height:.36em;line-height:0;','&nbsp;')+'<br>')
 let html=''
 for(let i=0;i<cols.length;i+=9){
  const group=cols.slice(i,i+9)
  if(rtl)group.reverse()
  const width=Math.min(14,99.9/group.length)
  html+=d('margin-bottom:8px;text-align:left;',group.map(t=>span('display:inline-block;vertical-align:top;text-align:center;width:'+width+'%;font-size:clamp(9px,2vw,'+S.poemPx+'px);line-height:0;',column(t))).join(''))
 }
 return d('font-family:'+bodyFamily()+';font-size:0;line-height:0;'+ink,html)
}
function printDisc(src,mode,x=50,y=50,shine=true,jacket=src){
 const box=(style,body='&nbsp;')=>'<div style="'+(S.shadow?style:style.replace(/box-shadow:[^;]+;/g,''))+'">'+body+'</div>'
 const circle='border-radius:50%;'
 const paperPhoto=(u,atX,atY,zoom)=>'background:'+(u?"url('"+cssImage(u)+"')":"none")+' '+atX+'% '+atY+'% / '+zoomed(zoom,u)+' no-repeat;';
 const photo=rich&&local(src)?'':paperPhoto(src,x,y,S.art[1].zoom);
 const metal='background:linear-gradient(124deg,#bbb9b3,#fff 27%,#d2d2cf 51%,#f5f4ee 76%,#bcbab5);'
 const reflex=shine?'linear-gradient(117deg,transparent 36%,rgba(255,252,242,.13) 48%,transparent 52%,rgba(255,246,231,.05) 55%,transparent 64%),':''
 const rings='radial-gradient(circle,transparent 67%,rgba(255,255,255,.25) 67.25%,transparent 67.55%,transparent 69%,rgba(54,33,15,.18) 70.5%)'
 const hole=box(circle+'width:60%;padding-bottom:60%;margin:0 auto;background:'+S.paper+';box-shadow:inset 0 0 0 1px rgba(65,44,22,.15);')
 const hub=box('width:20%;margin:0 auto;'+circle+'background:linear-gradient(135deg,#b2b3b7,#dfdfe0 42%,#bfc0c3 70%,#d2d2d4);box-shadow:inset 0 0 0 1px rgba(81,82,87,.16);',box(circle+'padding:20% 0;',hole))
 const art=rich&&local(src)?framed(src,{kind:'disc',x,y,z:S.art[1].zoom,ratio:1,css:340,round:true,shine,paper:S.paper,shadow:S.shadow}):box(circle+photo,box(circle+'padding:40% 0;background:'+reflex+rings+';',hub))
 const disc=box(circle+metal+'padding:.85%;box-shadow:inset 0 0 0 1px rgba(43,36,30,.19),0 3px 4px -2px rgba(38,28,19,.24),0 6px 9px -5px rgba(38,28,19,.15);',art)
 const first=S.art[0],bake=rich&&local(jacket);
 const print=bake?framed(jacket,{kind:'crop',css:390,ratio:1,x:first.x,y:first.y,z:first.zoom}):box('padding-bottom:100%;');
 const jacketStyle=bake?'':paperPhoto(jacket,first.x,first.y,first.zoom);
 const sleeve=box('width:61%;margin-top:-60.5%;'+jacketStyle+'box-shadow:0 0 1px rgba(20,15,50,.25),1px 4px 6px -2px rgba(0,0,0,.30);',print)
 return box('font-size:0;line-height:0;padding-top:1%;',box('width:60%;margin:0 0 0 auto;',disc)+(rich&&local(src)&&!bake?above(sleeve):sleeve))
}
 const shaped=Object.hasOwn(UNI_SETS,S.titleShape),headline=span((shaped?"font-family:'Cambria Math','STIX Two Math','Noto Sans Math','Apple Symbols',serif;":serif)+'font-size:'+responsive(S.titlePx,S.titleMin)+';letter-spacing:'+(shaped?'-.03':'-.085')+'em;line-height:1.03;',safeText(uniText(S.title.trim(),S.titleShape)))+span(italic+'font-size:clamp(11px,2vw,16px);vertical-align:top;margin-left:6px;',person('num'))
 const running=d(italic+'font-size:clamp(9px,1.7vw,12px);text-align:right;padding-top:6%;',person('title')+[S.book,S.num].filter(Boolean).map(v=>' &nbsp; / &nbsp; '+safeText(v)).join(''))
      const hasPoem=!!S.poem.trim();
      const hero=!cover?(hasPoem?d('margin-top:4%;max-width:190px;',vertical()):''):
        groupable? (hasPoem?d('margin-top:2%;font-size:0;line-height:0;',d('display:inline-block;vertical-align:top;width:29%;',vertical())+d('display:inline-block;vertical-align:bottom;width:71%;',d('margin-left:3%;padding-top:'+o.heroGap+'%;',picture()))):d('margin-top:2%;',d('max-width:510px;margin:0 auto;padding-top:2%;',picture()))):
        d('margin-top:2%;display:table;width:100%;',(hasPoem?d(cell+'width:29%;',vertical()):'')+d('display:table-cell;vertical-align:bottom;width:71%;',d(hasPoem?'margin-left:3%;padding-top:'+o.heroGap+'%;':'max-width:510px;margin:0 auto;padding-top:2%;',picture())));
      const fields=meta.map(r=>[r.label.trim(),r.value.trim()]).filter(([,v])=>v);
 const groups=Math.ceil(fields.length/4)
 const credits=Array.from({length:groups},(_,i)=>{
 const group=fields.slice(Math.round(i*fields.length/groups),Math.round((i+1)*fields.length/groups))
 const meta=group.map(([label,val])=>{
  const name=span('font-family:Arial,sans-serif;display:inline-block;vertical-align:middle;min-width:clamp(0px,calc(54100px - 10000vw),100%);font-size:clamp(8px,1.3vw,10px);font-weight:700;letter-spacing:.14em;',safeText(label))
  const value=span(italic+'display:inline-block;max-width:100%;box-sizing:border-box;vertical-align:middle;padding-left:clamp(0px,calc(100vw - 540px),6px);font-size:clamp(13px,2.5vw,18px);',safeText(val))
  return d('display:table-cell;width:'+(100/group.length)+'%;vertical-align:middle;text-align:center;',d('padding:0 3px;line-height:1.25;font-size:0;overflow-wrap:anywhere;word-break:break-word;',name+value))
 }).join('')
 return d('display:table;table-layout:fixed;width:100%;margin:'+(i?'1%':'4.8%')+' 0 '+(i===groups-1?'5%':'1%')+';',meta)
 }).join('')
 const heading=italic+'font-size:clamp(23px,4.9vw,35px);letter-spacing:-.055em;line-height:1.1;'
 const left=music?d('float:left;width:43%;width:clamp(43%,calc(45000px - 9900%),100%);vertical-align:top;font-size:0;line-height:0;margin-bottom:12px;',d(heading+'margin-bottom:4%;','MUSIC')+player):''
 const desc=richText('description',mode)
 const about=desc?d(heading+'margin-bottom:4%;','About the Album')+d("font-family:"+bodyFamily()+";font-size:clamp(12px,1.9vw,14px);line-height:1.78;letter-spacing:-.025em;",desc):''
 const list=logHTML(mode,heading)
 const tag='font-family:Arial,sans-serif;font-size:clamp(8px,1.3vw,10px);font-weight:700;letter-spacing:.14em;'
 const bioStyle="font-family:"+bodyFamily()+";font-size:clamp(12px,1.9vw,14px);line-height:1.78;letter-spacing:-.025em;"
 function profile(label,name,sub,text){
 const nameStyle=italic+'font-size:clamp(16px,2.75vw,20px);line-height:1.1;'
 const caption=span(tag+'display:inline-block;min-width:clamp(65px,11vw,80px);',label)+span(nameStyle,person(name))+span(italic+'font-size:clamp(13px,2.5vw,18px);margin-left:8px;color:'+S.tone+';background-color:rgba(0,0,0,0.004);',person(sub))
 return d('line-height:1.1;margin-bottom:3px;',caption)+d(bioStyle.replace('1.78;','1.56;'),richText(text,mode))
 }
 const signature=d("text-align:right;line-height:1.2;margin:3% 0 0;font-family:Georgia,'Times New Roman',serif;font-size:11px;letter-spacing:.055em;",span('font-weight:700;','PLAYLOG')+span('font-style:italic;letter-spacing:0;margin:0 4px;','by')+'GIM')
      function square(src,k){
        const x=S[k+'X'],y=S[k+'Y'];
        return rich&&local(src)?d('font-size:0;line-height:0;',framed(src,{kind:'crop',deck:true,x,y,z:100,ratio:1,css:Math.round(7*S[k+'Size'])})):
          d("height:0;padding-bottom:100%;font-size:0;line-height:0;background:url('"+cssImage(src)+"') "+x+"% "+y+"% / cover no-repeat;",'&nbsp;');
      }
 const inset=music?'margin-left:clamp(0px,calc(10000% - 45000px),47%);':''
 const labelWidth=music?'clamp(30%,16vw,39%)':'29%'
 let firstEntry=true
 function entry(n,label,key,sub,text){
  if(!S[text+'Enabled']||(![key,sub,text].some(k=>S[k].trim())&&!S[text+'Photo']))return ''
  n=++ordinal
  const size=S[text+'Size']
  const title=span('display:inline-block;vertical-align:top;width:'+labelWidth+';'+heading,firstEntry?'Profile':'')+
   span('display:inline-block;vertical-align:top;width:60%;padding:4px 0;line-height:1.3;',span('display:inline-block;font:700 12px Arial;vertical-align:middle;width:clamp(26px,5vw,38px);',String(n).padStart(2,'0'))+span(italic+'font-size:clamp(16px,2.75vw,20px);',person(key)||label))
  firstEntry=false
  const info=profile(label,key,sub,text)
  const picture=profilePicture(text,mode),leftSide=S[text+'Side']==='left'
  const photo=picture?d('display:table-cell;vertical-align:middle;width:'+size+'%;',square(picture,text)):''
  const copy=d('display:table-cell;vertical-align:middle;',photo?d('padding-'+(leftSide?'left':'right')+':6%;',info):info)
  const expanded=d('clear:both;display:table;table-layout:fixed;width:100%;padding:10px 0 14px;overflow-wrap:anywhere;',leftSide?photo+copy:copy+photo)
  return '<details'+(S[text+'Open']?' open':'')+'><summary style="list-style:none;cursor:pointer;font-size:0;'+inset+'">'+title+'</summary>'+expanded+'</details>'
 }
 let ordinal=0
 const profiles=S.showPeople?S.roster.map(id=>{const {name,sub,text}=personKeys(id);return entry(0,safeText(S[text+'Label']),name,sub,text)}).join(''):''
 const right=(about?d(inset+(profiles?'padding-bottom:3%;':''),about):'')+profiles
      const top=row(headline,S.showRunning?running:'',S.showRunning?61:100);
      const fitHeader=[S.title,S.num,S.book].some(value=>value.length>24)?top.replace('display:table;', 'display:table;table-layout:fixed;overflow-wrap:anywhere;'):top;
      const body=(skip?'':fitHeader+hero+credits+d('font-size:0;line-height:1.4;',left+right+d('clear:both;height:0;')))+list+
        (S.footer?d('font-size:13px;line-height:1.65;font-family:'+bodyFamily()+';margin-top:18px;',richText('footer',mode)):'')+extraNotes()+signature;
      return d('max-width:720px;margin:0 auto;word-break:normal;overflow-wrap:break-word;background:linear-gradient('+S.paper+','+S.paper+');'+ink,d('padding:5% '+S.outer+'% 3%;',body));
    }


    function desktop(){
      const mono=S.theme==='mono',esc=safe,ornInk=()=>S.ornAuto?(mono?'#151515':S.theme==='custom'?S.barStart:'#797abb'):S.ornColor;
let glyphCache={}
function dotTitle(raw){
 const name=raw.trim().replaceAll('\u200d','')
 if(!S.dots||!name||name.length>18||S.num||!S.showCover)return safeText(name)
 const key=JSON.stringify([name,S.titlePx,S.titleMin,S.outer])
 if(glyphCache.key===key)return glyphCache.html
 const cv=document.createElement('canvas');cv.width=144;cv.height=24
 const ctx=cv.getContext('2d',{willReadFrequently:true})
 ctx.font=/^[\x20-\x7e]+$/.test(name)?"italic bold 17px Georgia,serif":"bold 15px 'Gulim','굴림',sans-serif"
 const w=Math.ceil(ctx.measureText(name).width)+5
 if(w>116)return safeText(name)
 ctx.fillText(name,2,18)
 const data=ctx.getImageData(0,0,144,24).data,pts=[]
 let top=24,last=0
 for(let y=0;y<24;y++)for(let x=0;x<w;x++)if(data[(y*144+x)*4+3]>111){pts.push([x,y]);top=Math.min(y,top);last=y}
 if(!pts.length||pts.length>550)return safeText(name)
 const size=Math.min(4,S.titlePx/7,Math.floor(236/w)),vw=(100-S.outer*2)*.315/w
 const css='font-size:clamp(1px,'+Math.min(vw,S.titleMin/4).toFixed(3)+'vw,'+size+'px);'
 const shadows=pts.map(([x,y])=>x+'em '+(y-top)+'em').join(',')
 const html='<span role="img" aria-label="'+esc(name)+'" style="display:inline-block;vertical-align:middle;'+css+'width:'+w+'em;height:'+(last-top+1)+'em;line-height:0;">'+span('display:block;width:1em;height:1em;box-shadow:'+shadows+';','&nbsp;')+'</span>'
 glyphCache={key,html};return html
}
const ornamentCache={}
const ornAngle=k=>S.tilts[k]??(k==='stars'?-10:k==='hearts'?-9:0)
function pixelShape(kind){
 const triple=kind==='stars'||kind==='hearts'
 const angle=ornAngle(kind),fill=triple?S[kind+'Fill']:''
 const cacheKey=kind+'/'+angle+'/'+fill
 if(ornamentCache[cacheKey])return ornamentCache[cacheKey]
 const [W,H]=kind==='wings'?[67,33]:kind==='stars'?[65,35]:kind==='hearts'?[63,31]:['rings','cross','world','halo','binary'].includes(kind)?[61,29]:[41,17]
 const grid=Array.from({length:H},()=>Array(W).fill(0))
 function put(x,y,v=1){
 x=Math.round(x);y=Math.round(y)
 if(x>=0&&y>=0&&x<W&&y<H)grid[y][x]=v
 }
 function line(x,y,X,Y){
 const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1)
 for(let i=0;i<=n;i++)put(x+(X-x)*i/n,y+(Y-y)*i/n)
 }
 function star(cx,cy,r){
 for(let y=-r;y<=r;y++){
 const a=Math.abs(y),m=[8,5,3,2,1,1,0,0,0][Math.round(8*a/r)]
 const w=Math.round(m*r/8)
 for(let x=-w;x<=w;x++)put(cx+x,cy+y)
 }
 }
 function heart(cx,cy,hollow){
 const pattern=['..####...####..','.######.######.','###############','###############','###############','###############','.#############.','..###########..','...#########...','....#######....','.....#####.....','......###......','.......#.......']
 pattern.forEach((row,y)=>[...row].forEach((v,x)=>{
 if(v!=='#')return
 const inside=row[x-1]==='#'&&row[x+1]==='#'&&pattern[y-1]?.[x]==='#'&&pattern[y+1]?.[x]==='#'
 put(cx+x-7,cy+y-6,hollow&&inside?0:1)
 }))
 }
 if(triple){
 const stars=kind==='stars'
 const cx=(W-1)/2, cy=(H-1)/2
 // Build each layer independently to keep a clear outline at intersections.
 for(const n of [-1,1,0]){
 const hollow=fill==='outline'||(fill==='middle'&&!n)||(fill==='sides'&&n)
 const mask=new Set(),center=cx+n*(stars?20:19)
 const radius=stars?(n?11:16):(n?11:16)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const a=Math.abs(x-center)/radius,b=Math.abs(y-cy)/radius
 let on=false
 if(stars){
 const core=Math.pow(a,.61)+Math.pow(b,.61)<=1.05
 const rays=Math.abs(a-b)<.09&&a+b<(n?.79:1.08)
 on=core||rays
 }else{
 const u=a*1.17,v=(cy-y)/radius*1.26+.12
 on=(u*u+v*v-1)**3-u*u*v*v*v<=0&&v<.76+1.15*u
 }
 if(on)mask.add(y*W+x)
 }
 if(!n)for(const p of mask)for(const delta of [-W,W,-1,1])if(p+delta>=0&&p+delta<H*W)grid[Math.floor((p+delta)/W)][(p+delta)%W]=0
 for(const p of mask){
 const x=p%W,y=Math.floor(p/W)
 const thin=n?1:2
 const rim=[1,W,W-1,W+1].some(k=>!mask.has(p+k*thin)||!mask.has(p-k*thin))
 put(x,y,hollow&&!rim?0:1)
 }
 }
 if(stars){
 for(const k of [-1,1]){
 star(cx+27*k,cy-12*k,3)
 put(cx+16*k,cy-14*k)
 put(cx+28*k,cy+9*k)
 put(cx+13*k,cy+10*k)
 }
 }
 }else if(['rings','cross','world','halo','binary'].includes(kind)){
 const ellipse=(cx,cy,a,b,rot=0,weight=1)=>{
 for(let t=0;t<6.284;t+=.016){
 const x=a*Math.cos(t),y=b*Math.sin(t)
 const X=cx+x*Math.cos(rot)-y*Math.sin(rot),Y=cy+x*Math.sin(rot)+y*Math.cos(rot)
 put(X,Y)
 if(weight>1)put(X+.8,Y)
 }}
 if(kind==='rings')for(let y of [5,11,17,23])ellipse(30,y,23,5,0,2)
 if(kind==='cross'){ellipse(30,14,20,5,.72,2);ellipse(30,14,20,5,-.72,2);star(9,5,3);star(51,23,3)}
 if(kind==='world'){
 for(const a of [6,13])ellipse(30,14,a,13)
 line(30,1,30,27);line(17,14,43,14)
 for(let y of [8,20])line(19,y,41,y)
 for(let i of [-1,1])for(let y=-9;y<=9;y++){
 const x=Math.round(Math.sqrt(1-y*y/90)*13)
 for(let j=0;j<5;j++)put(30+i*(x+4+j),14+y)
 if(Math.abs(y)<7)for(let j=0;j<4;j++)put(30+i*(x+11+j),14+y)
 }}
 if(kind==='halo'){
 for(let y=-7;y<=7;y++)for(let x=-28;x<=28;x++)if(x*x/784+y*y/49<=1&&x*x/484+y*y/36>=1)put(30+x,14+y)
 star(30,14,4)
 for(const k of [-1,1]){
 star(30+k*20,14-k*10,4)
 star(30-k*23,14-k*9,2)
 put(30+k*12,14-k*12)
 put(30+k*27,14-k*7)
 put(30-k*16,14-k*10)
 }
 }
 if(kind==='binary'){star(30,14,14);star(10,14,4);star(50,14,4);line(0,14,4,14);line(56,14,60,14)}
 }else if(kind==='checker'){
 for(let y=0;y<12;y++)for(let x=0;x<36;x++)if((Math.floor(x/6)+Math.floor(y/6))%2===0)put(2+x,2+y)
 }else if(kind==='arrows'){
 for(let i=0;i<5;i++)for(let y=-5;y<=5;y++)for(let x=0;x<3;x++)put(1+8*i+5-Math.abs(y)+x,8+y)
 }else if(kind==='speed'){
 for(let i=0;i<7;i++)for(let y=0;y<10;y++)for(let x=0;x<3;x++)put(1+i*5+x+(9-y)*.55,4+y)
 }else if(kind==='wings'){
 const cx=33
 const rim=[[3,8],[2,9],[1,10],[0,5,9,11],[0,3,10,12],[0,2,11,12],[11,12],[11,12],[10,12],[9,11],[8,10],[7,9],[6,8],[5,7],[4,6],[3,5],[2,4],[1,3],[0,2],[0,1],[0,0]]
 const feathers=[[32,32],[30,32],[27,32],[23,31],[19,31],[16,30],[14,28],[14,26],[15,22],[15,18,24,28],[14,27],[14,26],[13,24],[12,20],[11,15,19,22],[10,21],[9,19],[9,17],[10,14]]
 for(const k of [-1,1]){
 const paint=(rows,top)=>rows.forEach((r,y)=>{
 for(let j=0;j<r.length;j+=2)for(let x=r[j];x<=r[j+1];x++)put(cx+x*k,top+y)
 })
 paint(rim,10);paint(feathers,5)
 for(let t=0;t<6.29;t+=.04)put(cx+Math.cos(t)*9,4+Math.sin(t)*2)
 line(cx+6*k,3,cx+8*k,3);line(cx+6*k,5,cx+8*k,5)
 star(cx+17*k,5,3)
 star(cx+26*k,24,3)
 put(cx+11*k,28);put(cx+22*k,7);put(cx+20*k,25)
 }
 star(cx,20,3)
 }else if(kind==='orbit'){
 for(let t=0;t<6.29;t+=.018){
 const x=15*Math.cos(t),y=4*Math.sin(t)
 put(20+x,8+y-.36*x);if(y>0)put(20+x,9+y-.36*x)
 }
 star(20,8,5);star(6,3,2);star(34,13,2)
 }else if(kind==='comet'){
 for(let x=0;x<=26;x++){
 const y=5+11*Math.pow(1-x/26,2)
 put(x,y);if(x>6)put(x,y+1);if(x>16)put(x,y+2)
 }
 star(28,6,6);star(37,12,3);star(11,3,2);put(6,5);put(20,12)
 }else if(kind==='net'){
 for(let t=0;t<6.29;t+=.018)for(const w of [5,10])put(20+w*Math.cos(t),8+8*Math.sin(t))
 line(20,0,20,16);line(10,8,30,8);line(11,4,29,4);line(11,12,29,12)
 star(4,6,3);star(36,10,3);put(7,12);put(33,4)
 }
 // Shear horizontal scanlines about their midpoint. Every motif keeps its own baseline.
 const slope=Math.tan(angle*Math.PI/180)
 const offset=grid.map((_,i)=>Math.round(((H-1)/2-i)*slope))
 let lo=W,hi=-W
 grid.forEach((row,y)=>row.forEach((bit,x)=>{if(bit){lo=Math.min(lo,x+offset[y]);hi=Math.max(hi,x+offset[y])}}))
 const width=Math.max(W,hi-lo+1),pad=Math.floor((width-hi+lo-1)/2)-lo
 const shifted=grid.map((row,y)=>Array.from({length:width},(_,x)=>row[x-offset[y]-pad]||0))
 const layers=[],pct=x=>+(100*x).toFixed(3)+'%'
 let y=0
 while(y<H){
 let end=y+1
 while(end<H&&shifted[end].join('')===shifted[y].join(''))end++
 const stops=[]
 for(let x=0;x<width;){
 let z=x+1;while(z<width&&shifted[y][z]===shifted[y][x])z++
 stops.push((shifted[y][x]?'currentColor':'transparent')+' '+pct(x/width)+' '+pct(z/width));x=z
 }
 if(stops.length===1&&shifted[y][0])stops.push('currentColor')
 if(stops.length>1)layers.push('linear-gradient(90deg,'+stops.join(',')+') 0 '+pct(y/(H-end+y))+' / 100% calc('+pct((end-y)/H)+' + 1px) no-repeat')
 y=end
 }
 return ornamentCache[cacheKey]=d('height:0;padding-bottom:'+pct(H/width)+';background:'+layers.join(',')+';','')
}
function ornamentHTML(){
 if(!S.showCover||S.ornament==='off')return ''
 const color=ornInk()
 const {width,height,inset,top}=ornMetrics()
 return d('float:right;width:'+width+'%;margin:'+top+' '+inset+'% 0 0;color:'+color+';font-size:0;line-height:0;',pixelShape(S.ornament))
}
function ornMetrics(){
 const width=S.ornSize/4
 const height=width*(S.ornament==='wings'?33/67:S.ornament==='stars'?35/65:S.ornament==='hearts'?31/63:['rings','cross','world','halo','binary'].includes(S.ornament)?29/61:17/41)
 const inset=Math.max(.5,(28-width)/2)
 const frameWidth=Math.min(72,98-width-inset)
 const ratio=74+Math.max(0,width-26)*(S.ornament==='stars'?1.8:1)
 const space=Math.max(height+1,frameWidth*ratio/100-41)
 return {width,height,inset,frameWidth,ratio,top:'calc('+((space-height)/2).toFixed(2)+'% + 9px)',overlap:Math.max(1,frameWidth*ratio/100-space).toFixed(2)}
}
function dotStar(color){
 return span('display:inline-block;vertical-align:middle;width:9px;height:9px;margin:0 5px;color:'+color+';',span('display:block;width:1px;height:1px;box-shadow:4px 0,4px 1px,3px 2px,4px 2px,5px 2px,2px 3px,3px 3px,4px 3px,5px 3px,6px 3px,0 4px,1px 4px,2px 4px,3px 4px,4px 4px,5px 4px,6px 4px,7px 4px,8px 4px,2px 5px,3px 5px,4px 5px,5px 5px,6px 5px,3px 6px,4px 6px,5px 6px,4px 7px,4px 8px;',''))
}
function dotBand(){
 const ink=S.theme==='custom'?S.barStart:S.theme==='mono'?'#181818':'#6567a7'
 return span('display:inline-block;vertical-align:middle;height:8px;width:clamp(40px,11vw,84px);background:linear-gradient(90deg,'+ink+' 50%,transparent 50%) 0 0/8px 4px repeat-x,linear-gradient(90deg,transparent 50%,'+ink+' 50%) 0 4px/8px 4px repeat-x;','')
}
      let shotEnd=1;
 const face="font-family:Tahoma,'Malgun Gothic',sans-serif;"
 const {type,chrome,bevel,inset,shell,bar}=windowParts()
 const menu=d('font:clamp(10px,2vw,14px)/1.5 Tahoma,Arial;color:#111;padding:1px 6px;','<u>F</u>ile　<u>E</u>dit　<u>V</u>iew')
 const pane=inset+'background:'+S.paper+';'+ink
 const art=S.artChoice==='alt'?1:0
      const pic=artPhoto(),slot=S.art[art],metrics=ornMetrics(),off=S.ornament==='off';
      const boxH=(off?74:metrics.ratio)/100,fw=off?72:metrics.frameWidth;
      function artPhoto(){return S.showCover?S.art[art].src:'';}
      function photoWindow(test=false){
        if(!S.showCover)return '';
        const view=windowShot(slot,ratioOf(pic),boxH,shotEnd),bake=rich&&local(pic);
        const bg=pic?"background:"+(S.shine?'repeating-linear-gradient(transparent 0 2px,rgba(0,0,0,.1) 2px 3px),':'')+"url('"+cssImage(pic)+"') "+slot.x+"% "+view.y+"% / "+(view.css||zoomed(slot.zoom,pic,boxH))+" no-repeat;":'';
        const crop=bake&&!test?framed(pic,{kind:'window',css:500,x:slot.x,y:slot.y,z:slot.zoom,shotEnd,ratio:boxH,shine:S.shine,fill:'#e2e2e2'}):
          '<div '+(test?'data-shot ':'')+'style="height:0;padding-bottom:'+(off?74:metrics.ratio)+'%;'+(test?'':bg)+'"></div>';
        return d(shell+'width:'+fw+'%;',bar(person('filename')||'image.jpg')+d(inset+'background:#e2e2e2;'+(bake?'font-size:0;line-height:0;':''),crop));
      }
 const infoType="font-family:'Courier New','Gulim','굴림',monospace;"
 const infoBody=(S.font==='serif'||["nanumMj", "iropke", "batang", "times", "georgia", "bodoni", "elephant", "butler", "palace", "kunstler", "vladimir", "edwardian", "freestyle"].includes(S.font)?"'Times New Roman',":S.font==='sans'||["krSans", "malgun", "nanumGothic", "nanumSquare", "nanumRound", "suit", "nexon"].includes(S.font)?"Arial,":"")+"'Gulim','굴림',sans-serif"
 const about=S.description.trim()?d('padding:5px 0;font:14px/1.7 '+infoBody+';',richText('description',mode)):''
 const names=[],items=[]
      for(const r of meta){
        const val=r.value.trim();if(!val)continue;
 if((r.bind==='who'&&r.label==='CHARACTER')||(r.bind==='you'&&r.label==='PERSONA'))names.push(safeText(val))
 else items.push(d('',span('font-size:.83em;',safeText(r.label))+'　'+safeText(val)))
 }
 const summary=(S.title||S.num?d((S.dots?'line-height:1.1;padding-bottom:6px;margin-bottom:5px;border-bottom:2px dotted currentColor;':'')+'font-weight:bold;font-size:'+responsive(S.titlePx,S.titleMin)+';',dotTitle(S.title)+(S.num?span('font-size:.72em;','　'+person('num')):'')):'')+(names.length?d('',names.join(' × ')):'')+items.join('')+(S.showRunning&&S.book.trim()?d('',person('book')):'')+(S.poem?d('font-size:.93em;',person('poem')):'')
 function entry(label,key,text){
  if(!S[text+'Enabled']||(!S[key].trim()&&!S[text].trim()))return ''
  const n=++ordinal
  const title=span('font-weight:bold;font-size:11px;color:'+blue+';',indexOfTrack(n-1)+' / '+label+'　'+span('font-size:13px;font-weight:700;text-shadow:0.6px 0 0 currentColor;',person(key)))
  const stroke='linear-gradient('+blue+','+blue+')'
  const plus=span('display:inline-block;vertical-align:bottom;width:18px;height:20px;font-size:0;background:'+stroke+' 6px 12px/7px 1px no-repeat,'+stroke+' 9px 9px/1px 7px no-repeat;','&#160;')
  // Paint over the plus with shadows only, so clicks still reach the summary.
  const minus=d('height:0;text-align:right;font-size:0;line-height:0;',span('display:inline-block;vertical-align:top;width:7px;height:1px;margin-right:5px;box-shadow:0 -8px 0 '+blue+',0 -8px 0 4px '+S.paper+';','&#160;'))
  const expanded=d('padding:8px 0 4px;overflow-wrap:anywhere;font-family:'+infoBody+';font-size:clamp(12px,1.9vw,14px);line-height:1.6;letter-spacing:-.025em;',richText(text,mode))
  return '<details style="border-top:1px solid #aaaeb8;padding:7px 3%;"'+(S[text+'Open']?' open':'')+'><summary style="list-style:none;color:'+blue+';font-size:13px;line-height:20px;overflow-wrap:anywhere;">'+span('display:inline-block;vertical-align:bottom;width:calc(100% - 18px);',title)+plus+'</summary>'+minus+expanded+'</details>'
 }
 let ordinal=0
 const profiles=S.showPeople?S.roster.map(id=>{const {name,text}=personKeys(id);return entry(safeText(S[text+'Label']),name,text)}).join(''):''
 const infoContent=summary+about+profiles
 const rail=d('display:table-cell;width:clamp(12px,2.8vw,19px);background:'+(S.dots?'radial-gradient(circle,#999 0 0.7px,transparent 0.8px) 0 0/3px 3px,#f0f0f0':'repeating-linear-gradient(45deg,#ddd 0 1px,#eee 1px 2px)')+';vertical-align:top;',d(chrome+bevel+'font:9px/1.3 Arial;text-align:center;','▲')+d(chrome+bevel+'height:26px;',''))
 const info=!skip&&infoContent?'<div '+'style="margin:'+(cover?(S.ornament==='off'?'min(-41%,calc(-20% - 96px))':'-'+metrics.overlap+'%'):'0')+' 0 0 auto;width:'+(cover?'46%':'90%')+';font-size:0;">'+d('display:inline-block;width:100%;vertical-align:top;'+shell,bar('about.txt',1)+d(pane,d('display:table;width:100%;table-layout:fixed;',d(cell+infoType+'font-size:'+responsive(S.poemPx,Math.min(12,S.poemPx))+';line-height:1.45;',d('padding:5% 6% 16%;',infoContent))+rail)))+'</div>':''
      const list=logs.map((l,i)=>{
        const shown=l.open;
        const t=logIcon(l)+indexOfTrack(i)+'. '+span('',safeText(l.title)||'Untitled')+'.txt'+(l.date?span('font-size:.78em;','　'+safeText(l.date)):'');
        const ps=renderLines(l);
 const status=d('display:table;width:100%;table-layout:fixed;margin-top:2px;color:#171717;font:clamp(10px,2vw,13px)/1.3 Tahoma,Arial;',span(cell+inset+'padding:2px 5px;',safeText(S.logsTitle)||'Ready')+span(cell+inset+'width:26%;padding:2px;text-align:center;',l.body.length.toLocaleString()+'자')+span(cell+inset+'width:21%;padding:2px;text-align:center;','UTF-8'))
 return d('font-size:0;margin:'+(i?'16px':info?'-4.5%':cover?'-10%':'0')+(S.wide?' 0':' 2% 0 4%')+';','<details style="display:inline-block;vertical-align:top;width:100%;'+shell+'"'+(shown?' open':'')+'><summary style="list-style:none;">'+bar(t,2)+'</summary>'+(S.dots?menu.replace('<u>F',span('float:right;line-height:1.45;',dotStar(S.theme==='custom'?S.barStart:mono?'#131313':'#626496')+dotBand())+'<u>F'):menu)+d(pane+'padding:2% 5% 4%;font-size:14px;',ps)+status+'</details>')
 }).join('')
 const footer=S.footer?d(shell+'margin:16px 4%;',bar('note.txt',1)+d(pane+'padding:4%;font-size:14px;',richText('footer',mode))):''
 const signature=d("text-align:right;line-height:1.2;margin:14px 4% 0;font-family:'Courier New',monospace;font-size:11px;",span('font-weight:700;','NETLOG')+' by GIM')
      const content=info+list+footer+extraNotes(),pad='padding:14px '+S.outer+'% 20px;';
      if(pic&&slot.y>50&&logs.length){
        const simulate=d('max-width:720px;margin:0 auto;text-align:left;overflow-wrap:anywhere;word-break:normal;'+face,d(pad,ornamentHTML()+photoWindow(true)+info+d('margin:'+(info?'-4.5%':'-10%')+' 2% 0 4%;font-size:0;','<details data-stack style="display:inline-block;vertical-align:top;width:100%;'+shell+'"></details>')));
        // Measure the same 720px desktop preview even when the editor is on a phone.
        const desktop=simulate.replace(/ style="[^"]*"/g,style=>style.replace(/([\d.]+)vw\b/g,(_,n)=>(Number(n)*7.2).toFixed(4)+'px'));
        shotEnd=measure(desktop,720,box=>{
          const a=box.querySelector('[data-shot]').getBoundingClientRect(),b=box.querySelector('[data-stack]').getBoundingClientRect();
          return a.height?clamp((b.top-a.top)/a.height,.3,1):1;
        });
      }
      const body=ornamentHTML()+keepInk(photoWindow()+(rich&&local(pic)?above(content,'line-height:normal;'):content))+signature;
      return d('max-width:720px;margin:0 auto;text-align:left;overflow-wrap:anywhere;word-break:normal;'+face,d(pad,body))+(preview?'':'<p><br></p>');
    }
  }


  function sheet(){
    const title=logs[0]?.title||'',viewWidth=width||840,inFrame=preview&&width>0,show=cover,esc=safeText,attr=safe;
    const t0=skip?'':o.date;
    const v={...o,...m,mainTitle:str(c.title),t0,ink:inkColor,x:limit(c.x,0,100,50),y:limit(c.y,0,100,50),
      t4:str(picked[0]?.k),t6:str(picked[1]?.k),t7:str(picked[0]?.d),t8:str(picked[1]?.d),
      t14:str(picked[0]?.v),t15:str(picked[1]?.v),t16:str(picked[0]?.sub),t17:str(picked[1]?.sub),
      t5:m.showInfo?str(s.infoTitle):'',t10:title,t9:meta[0]?.value||'',t11:meta[1]?.value||'',
      t12:meta[0]?.label||'',t13:meta[1]?.label||'',peopleOn:!!profileRows.length,metaOn:m.showInfo,
      infoLabel:skip?'':str(s.infoTitle),stampX:o.extraX,stampY:o.extraY,stampZoom:o.extraZoom,
      font:Object.hasOwn(titleFaces,o.font)?titleFaces[o.font]:titleFaces.bodoni,
      photoWidth:o.photoWidth,bodyFont:m.bodyFont,speech:m.say,
      aspect:o.aspect==='auto'?(post?'66.66667':'native'):o.aspect,cardType:o.cardType==='plain'?'classic':o.cardType,
      dividerType:o.dividerType==='inherit'?'diamond':o.dividerType};
    for(const key of ['fHead','fSub','fName','fDesc','fInfo','fKey','fVal','fPlace','fDate']){
      v[key]=Object.hasOwn(families,o[key])?o[key]:'';
    }
    const t=Array.from({length:18},(_,j)=>esc(v['t'+j]||''));
    const imageRatio=mainDim,stampRatio=extraDim,src=show?c.img:'',photo=rich&&local(src)?src:'';
    const r=inkColor,b=m.paper;
    const val=k=>esc(String(v[k]??'').trim());
    const bodySize=()=>m.pcSize===m.mobileSize?m.pcSize+'px':inFrame?(viewWidth<=540?m.mobileSize:m.pcSize)+'px':
      'clamp('+Math.min(m.pcSize,m.mobileSize)+'px,calc('+m.mobileSize+'px + (100vw - 540px) * '+(m.pcSize-m.mobileSize)+'),'+Math.max(m.pcSize,m.mobileSize)+'px)';
    const baked=(job,alt='')=>{const {src,...plan}=job;return framed(src,{kind:'crop',...plan},alt);};
    const ratioValue=()=>v.aspect==='native'?(imageRatio?100/imageRatio:100):v.aspect==='custom'?100*o.aspectH/o.aspectW:+v.aspect;
    const aspect=limit(+ratioValue().toFixed(5),.1,10000,100);
    const dark=[1,3,5].reduce((a,i,j)=>a+parseInt(b.slice(i,i+2),16)*[.299,.587,.114][j],0)<135;
    const bodyColor=m.bodyMode==='auto'?(post&&m.clearBody?'inherit':dark?'#f9f6f2':'#282324'):m.bodyInk;
function richLine(v,depth=0){
 if(depth>3)return esc(v)
 let out='',pos=0
 for(let hit of v.matchAll(/\[([^\]\n]+)\]\((https?:\/\/[^\s<>"]+?)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|“([^”]+)”|"([^"]+)"|‘([^’]+)’|(?<![\p{L}\d])'([^']+)'/gu)){
  out+=esc(v.slice(pos,hit.index));pos=hit.index+hit[0].length
  let [whole,label,url,bold,em,say1,say2,th1,th2]=hit
  if(url&&!PMWorkshop.safeURL(url)){out+=esc(whole);continue;}
  if(url){out+='<a href="'+attr(url)+'" target="_blank" rel="noopener noreferrer"><span style="color:'+inkColor+';text-decoration:underline;">'+esc(label)+'</span></a>';continue}
  let inside=richLine(bold||em||say1||say2||th1||th2,depth+1)
  if(!bold&&!em)inside=esc(whole[0])+inside+esc(whole.at(-1))
  let tag=bold||((say1||say2)&&m.say==='bold')?'strong':em||((th1||th2)&&m.thought==='italic')?'em':''
  out+=tag?'<'+tag+'>'+inside+'</'+tag+'>':inside
 }
 return out+esc(v.slice(pos))
}
    function renderBody(l,divider){
      const out=[];let lastBreak=true,folds=0,fence='';
      for(const {text,k} of lines(l.body)){
        const raw=text.trim(),codeFence=raw.match(/^(\x60{3,}|~{3,})/)?.[0];
        if(codeFence||fence){
          if(!fence)fence=codeFence;else if(codeFence?.[0]===fence[0]&&codeFence.length>=fence.length)fence='';
          out.push('<pre'+tag(l.index,k)+' style="white-space:pre-wrap;margin:0">'+safeText(text)+'</pre>');continue;
        }
        if(!raw)continue;
        const fold=raw.match(/^\[접기(?::([^\]]+))?\]$/);
        if(fold){out.push('<details><summary'+tag(l.index,k)+'>'+safeText(fold[1]||'펼치기')+'</summary>');folds++;continue;}
        if(raw==='[/접기]'&&folds){out.push('</details>');folds--;continue;}
        if(commonSyntax(raw)){out.push(sharedSyntax(text,l.index,k));continue;}
        const marker=/^(?:[+＋]\s*[+＋]\s*[+＋]|\[HR\])$/i.test(raw),pic=raw.match(/^\[IMG:([^\]\n]+)\]$/i);
        let item='';
        if(marker)item=divider;
        else if(pic){
          const p=pick(pic[1]);if(p.masked)continue;
          item=p.src?d('text-align:'+p.al+';',illustration(p,true)):safeText(text.slice(0,80));
        }else{
          item=richLine(text.replaceAll('\n','\u2028')).replaceAll('\u2028','<br>');
          if(post&&m.firstIndent)item='&#12288;'.repeat(Math.floor(m.firstIndent))+(m.firstIndent%1?'&#8194;':'')+item;
        }
        let style=!marker&&!lastBreak&&m.paraGap?'margin-top:'+m.paraGap+'px;':'';
        if(post&&!marker&&!pic&&o.stationery&&o.ruled){
          const h=m.lineSpace+'em';
          style+='padding-bottom:1px;background:repeating-linear-gradient(to bottom,transparent 0,transparent calc('+h+' - 1px),'+m.spot+'30 calc('+h+' - 1px),'+m.spot+'30 '+h+');';
        }
        out.push('<div'+tag(l.index,k,!!pic)+(style?' style="'+style+'"':'')+'>'+item+'</div>');lastBreak=marker;
      }
      return out.join('')+'</details>'.repeat(folds);
    }
    return post?postcard():visual();


    function visual(){
      const g=document.createElement('canvas').getContext('2d');
      const layout=v.layout==='journal'?'clip':v.layout,mode=layout==='clip'?['사진 + 잉크','원본 사진','잉크 단색'].indexOf(o.tone):1;
      const width=layout==='clip'?1:o.photoWidth/100;
      let clipRatio=1,clipWide=.9;
      let bg=r;
      const clip=layout==='clip',zoom=clip?o.zoom:o.photoZoom,contain=!clip&&o.photoFit==='contain';
      let wider=imageRatio>100/aspect,scale;
      function updateBackground(){
        wider=imageRatio>(clip?clipRatio:100/aspect);
        scale=!imageRatio||zoom===100?(contain?'contain':'cover'):(contain?!wider:wider)?'auto '+zoom+'%':zoom+'% auto';
        if(src&&mode!==2){
          const wash=r+'74';
          bg=(mode===0?'linear-gradient('+wash+','+wash+'),':'')+"url('"+cssImage(src)+"') "+v.x+"% "+v.y+"% / "+scale+' no-repeat'+(mode===0?','+r:'');
        }
      }
      const autoLeading=m.autoLeading;
let txt=d
let tri=(l,m,q,w=34)=>d('display:table;width:100%;table-layout:fixed;', [l,m,q].map((v,i)=>d('display:table-cell;vertical-align:middle;width:'+(i===1?w:(100-w)/2)+'%;',v)).join(''))

let head=txt('font-size:clamp(12px,1.9vw,17px);font-weight:700;letter-spacing:-.05em;',m.showDate&&t[0]?'Date. '+t[0].replaceAll('-','. '):'')+txt('font-size:clamp(8px,1vw,10px);letter-spacing:-.04em;','TP LOG by GIM')
let phrase=v.mainTitle.replaceAll('\u200d','').trim()
let lines=phrase?phrase.split('\n').map(v=>v.trim()):[]
const titleFont=v.font;
let [weight,family]=titleFont.split('500px ')
let lean=i=>o.alternating&&i%2
if(family.startsWith("'Cambria Math'")){const k=['uniScript','uniBold','uniItalic'][weight-400];lines=lines.map(v=>uniText(v,k));weight='400';lean=()=>0}
let w=Math.max(1.1,...lines.map((v,i)=>{
g.font=(lean(i)?'italic ':'')+titleFont
let m=g.measureText(v)
return Math.max(m.width,m.actualBoundingBoxRight+m.actualBoundingBoxLeft)/500-(lean(i)?.065:.04)*(Array.from(v).length-1)
}))
let normalHeight=lines.some(v=>/[^ -~]/.test(v))?1:0.72
if(autoLeading)v.leading=normalHeight
let height=Number(v.leading)
let pad=+(0.04+Math.max(0,normalHeight-height)/2).toFixed(3)
let ratio=(layout==='over'?Math.min(.52,.54*aspect/100)*Math.min(1,.76/height):.79)*+v.weight/100/w
if(layout==='over')ratio=Math.min(ratio,.67*(aspect/100)/Math.max(1,height*lines.length+2*pad))
let fit=v.fitLines==='equal'&&lines.filter(Boolean).length>1
let factors=[],offsets=[]
if(fit){
let widths=lines.map((v,i)=>{
g.font=(lean(i)?'italic ':'')+titleFont
g.letterSpacing=(lean(i)?-32.5:-20)+'px'
let m=g.measureText(v.replace(/ +/g,' '))
let ink=(m.actualBoundingBoxRight+m.actualBoundingBoxLeft)/500
offsets.push((m.width+m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/500)
return ink>0?ink:0
})
g.letterSpacing='0px'
let longest=Math.max(.01,...widths)
factors=widths.map(x=>x?longest/x:1)
let target=layout==='over'?.52:.76
ratio=target*+v.weight/100/longest
if(layout==='over')ratio=Math.min(ratio,.67*(aspect/100)/(height*factors.reduce((a,b)=>a+b,0)+pad*(factors[0]+factors.at(-1))))
}
ratio*=width
let size=inFrame?(Math.min(840,viewWidth)*ratio).toFixed(2)+'px':'clamp(1px,'+(ratio*96).toFixed(2)+'vw,'+Math.floor(ratio*840)+'px)'
let style='margin:5% 0 3%;font-family:'+family+',serif;font-weight:'+(weight.trim()||400)+';font-size:'+size+';letter-spacing:-.04em;line-height:'+height+';padding:'+pad+'em 0;'
let lettering=lines.map((v,i)=>!v?'&nbsp;':lean(i)?'<span style="font-style:italic;letter-spacing:-.065em;">'+esc(v)+'</span>':esc(v)).join('<br>')
if(fit){
style=style.replace('padding:'+pad+'em 0;', 'padding:'+(pad*factors[0]).toFixed(4)+'em 0 '+(pad*factors.at(-1)).toFixed(4)+'em;')
lettering=lines.map((v,i)=>v?'<span style="font-size:'+factors[i].toFixed(5)+'em;margin-left:'+offsets[i].toFixed(5)+'em;'+(lean(i)?'font-style:italic;letter-spacing:-.065em;':'letter-spacing:-.04em;')+'">'+esc(v)+'</span>':'&nbsp;').join('<br>')
}
      if(clip&&src&&mode!==2&&imageRatio&&lines.some(Boolean)){
        const ref=Math.min(840,viewWidth);
        const css=style.replace(size,(ref*ratio).toFixed(2)+'px');
        const sample=d("padding:6%;",d("margin:0 4%;",d(css,lettering)));
        const bounds=measure(sample,ref,box=>box.firstElementChild.firstElementChild.firstElementChild.getBoundingClientRect());
        if(bounds.height){clipRatio=bounds.width/bounds.height;clipWide=bounds.width/ref;}
      }
      updateBackground();
// 칸의 일부가 가려져 보이지 않을 때, 위치 0과 100에서 그림의 끝이 보이는 자리에 닿게 한다. 50은 그대로다
// v0·v1은 칸에서 보이는 구간(0~1), size는 칸에 견준 그림 크기
const reach=(at,v0,v1,size)=>{const p=n=>n/(1-size)*100;return +(at<50?p(v0)+(50-p(v0))*at/50:50+(p(v1-size)-50)*(at-50)/50).toFixed(3)}
// 그림이 칸과 딱 맞으면 움직일 틈이 없어서 최대 3%만 키운다
const slack=(at,v0,v1,size)=>{const d=v0<=0&&v1>=1?0:.03*Math.min(1,Math.abs(at-50)/10);return d&&Math.abs(size-1)<d?(1+d)/size:1}
// 글자 안 사진: 글자는 칸보다 안쪽에 있어서, 글자가 실제로 차지하는 자리를 재서 사진의 끝을 맞춘다
if(clip&&src&&mode!==2&&imageRatio&&lines.some(Boolean)){
 const x=+v.x,y=+v.y,big=fit?factors:lines.map(()=>1),box=clipWide/ratio
 let ink=0,top=0,bottom=0,at=pad*big[0],seen=false
 lines.forEach((v,i)=>{
  if(v){
   g.font=(lean(i)?'italic ':'')+titleFont;g.letterSpacing=(lean(i)?-32.5:-20)+'px';const m=g.measureText(v);g.letterSpacing='0px'
   const A=m.fontBoundingBoxAscent/500,D=m.fontBoundingBoxDescent/500,base=at+big[i]*(height+A-D)/2
   ink=Math.max(ink,(m.actualBoundingBoxRight+m.actualBoundingBoxLeft)/500*big[i])
   if(!seen){seen=true;top=base-m.actualBoundingBoxAscent/500*big[i]}
   bottom=base+m.actualBoundingBoxDescent/500*big[i]
  }
  at+=height*big[i]
 })
 const tall=at+pad*big.at(-1),in01=n=>Math.max(0,Math.min(1,n)),x0=in01((1-ink/box)/2+.004),x1=1-x0,y0=in01(top/tall+.004),y1=in01(bottom/tall-.004)
 const z=zoom/100,sx=(wider?imageRatio/clipRatio:1)*z,sy=(wider?1:clipRatio/imageRatio)*z,k=x1>x0&&y1>y0?Math.max(slack(x,x0,x1,sx),slack(y,y0,y1,sy)):0
 if(k&&(x!==50||y!==50)){
  const px=Math.abs(1-sx*k)<.001?x:reach(x,x0,x1,sx*k),py=Math.abs(1-sy*k)<.001?y:reach(y,y0,y1,sy*k),size=+(z*k*100).toFixed(2)
  bg=bg.replace(v.x+'% '+v.y+'% / '+scale+' no-repeat',px+'% '+py+'% / '+(size===100?scale:wider?'auto '+size+'%':size+'% auto')+' no-repeat')
 }
}
      // No letters means there is no local photo to rasterize in the type mask.
      const mask=src&&mode!==2&&(!photo||lines.length)?'background:'+bg+';background-clip:text;-webkit-background-clip:text;color:transparent;':'color:'+r+';';
      let hero=d(style+mask,lettering);
      if(photo&&clip&&mode!==2&&lines.length){
        const face=d(style.replace('margin:5% 0 3%;','').replace(size,Math.max(1,Math.floor(ratio*840))+'px')+
          mask.replace(cssImage(src),'@@PHOTO@@'),lettering);
        hero=d('margin:5% 0 3%;font-size:0;line-height:0;',framed(photo,{kind:'title',html:face},phrase.replaceAll('\n',' ')));
      }
if(layout!=='clip'){
let space=d('width:1px;padding-top:' +aspect+'%;height:0;','')
let panel='margin:5% auto 3%;box-sizing:border-box;width:'+v.photoWidth+'%;background:'+bg+';'
const bakePhoto=extra=>baked({src:photo,x:v.x,y:v.y,z:zoom,contain,ratio:aspect/100,css:Math.round(680*width),...extra})
if(photo)panel=panel.replace('background:'+bg+';','font-size:0;line-height:0;')
if(layout==='photo'||!lines.length)hero=d(panel,photo?bakePhoto():space)
else{
let place=v.placement,alpha=+v.shade/100
let fade=place==='middle'?[alpha,alpha]:place==='top'?[alpha,alpha*.28]:[alpha*.28,alpha]
let shadow='linear-gradient(to bottom,rgba(0,0,0,'+fade[0]+'),rgba(0,0,0,'+fade[1]+'))'
let title=d(style.replace('margin:5% 0 3%;','')+'color:'+v.titleInk+';',lettering)

if(photo)hero=d(panel,bakePhoto({fade})+above(d('margin-top:-'+aspect+'%;font-size:12px;line-height:1.2;',d('display:table;table-layout:fixed;width:100%;',d('display:table-cell;width:100%;vertical-align:'+place+';',d('padding:'+Math.min(4,aspect*.06)+'% 4%;background-color:rgba(0,0,0,.004);',title))+d('display:table-cell;width:0;padding-top:'+aspect+'%;','')))))
else hero=d(panel,d('display:table;table-layout:fixed;width:100%;background:'+shadow+';',d('display:table-cell;width:100%;vertical-align:'+place+';',d('padding:'+Math.min(4,aspect*.06)+'% 4%;',title))+d('display:table-cell;width:0;padding-top:' +aspect+'%;','')))
}
}
if(v.frameCover)hero=hero.replace('<div style="','<div style="border:1px solid '+r+';')
let korean="font-family:'Pretendard','Malgun Gothic',sans-serif;"
let cap='font-size:clamp(11px,2.25vw,19px);font-weight:700;letter-spacing:.1em;'
let pair=d('margin-top:5%;',tri(d(cap+'text-align:left;',t[4]),(t[5]?d('display:inline-block;vertical-align:middle;border:1px solid '+r+';border-radius:50%;padding:.2em .69em;box-sizing:content-box;max-width:78%;font-family:Georgia,serif;font-style:italic;font-size:clamp(11px,2.25vw,19px);line-height:1.15;',t[5]):''),d(cap+'text-align:right;',t[6]),32))
let note=korean+"font-size:clamp(12px,1.65vw,14px);line-height:1.72;"
function profileBlock(side,name,text){
 let heading=name.trim()?'<strong style="font-size:1em;font-weight:700;">'+name+'</strong>':''
 return d(note+'text-align:'+side+';',heading+(heading&&text.trim()?'<br>':'')+text)
}
let notes=tri(profileBlock('left',t[14],t[7]),'',profileBlock('right',t[15],t[8]),12).replaceAll('vertical-align:middle','vertical-align:top')
let field=(name,v)=>v?d('display:inline-block;max-width:100%;padding:3px 0;',d('display:inline-block;font-weight:700;font-size:10px;letter-spacing:.15em;margin-right:7px;',name)+d('display:inline;font:italic clamp(14px,2vw,18px) Georgia,serif;',v)):''
let end=d('margin:5% 0 3%;line-height:1.5;',field(t[12],t[9])+(t[9]&&t[11]?' <span style="padding:0 2%;">/</span> ':'')+field(t[13],t[11]))
      if(!m.showPeople&&!m.showInfo){pair='';notes='';end='';}
      if(!m.showPeople){notes='';if(!t[5])pair='';}
      if(!m.showInfo)end='';
      const others=spare.map(p=>profileBlock('center',safeText(p.v),safeText(p.d))).join('');
      if(meta.length>2)end+=d('line-height:1.5;',meta.slice(2).map(r=>field(safe(r.label),safeText(r.value))).filter(Boolean).join(' / '));
      const divider=d('text-align:center;color:'+r+';font-family:Arial,sans-serif;font-size:1.12em;line-height:1.2;letter-spacing:.48em;padding:1.6em 0 1.6em .48em;','+++');
      const reading=logs.map((l,i)=>{
        const quote=tri('＋ ＋',d('font-size:clamp(10px,1.6vw,15px);line-height:1.6;',safeText(l.title.trim())||'로그 읽기'),'＋ ＋',76);
        const prose=renderBody(l,divider);
        const body=l.body.trim()?d('margin:8% auto 0;text-align:left;font-family:'+families[m.bodyFont]+';font-size:'+bodySize()+';line-height:'+m.lineSpace+';letter-spacing:-.015em;color:'+bodyColor+';background-color:rgba(0,0,0,.004);',prose):'';
        return body?'<details'+(o.opened==='open'?' open':'')+'><summary style="list-style:none;padding:5px 0;">'+quote+'</summary>'+body+'</details>':(l.title.trim()?quote:'');
      }).join('');
      let cover=skip?'':d('margin:0 4%;',head+(show?hero:''))+pair+(notes?d('margin-top:2%;',notes):'')+others+end;
      if(inFrame)cover=fixedCSS(cover,viewWidth);
      const ref=!preview&&!local(src)&&src&&mode!==2?'<img src="'+safe(src)+'" style="width:0px;height:0px;">':'';
      return d('max-width:840px;margin:0 auto;text-align:center;line-height:1.2;font-family:Arial,sans-serif;word-break:break-word;background:'+b+';color:'+r+';font-size:12px;',d('padding:6% 6%;',cover+reading+extraNotes())+ref);
    }


    function postcard(){
      const width=v.photoWidth/100,zoom=v.photoZoom,contain=v.photoFit==='contain',wider=imageRatio>100/aspect;
      const side=contain?!wider:wider,CREDIT='POSTLOG by GIM';
      const scale=!imageRatio||zoom===100?(contain?'contain':'cover'):side?'auto '+zoom+'%':zoom+'% auto';
      const bg=src?"url('"+cssImage(src)+"') "+v.x+"% "+v.y+"% / "+scale+" no-repeat":'none';
const navy="font-family:Georgia,'Times New Roman',serif;",wood="font-family:'Cooper Black','Bookman Old Style',Georgia,serif;font-weight:900;",type="font-family:'Courier New',monospace;font-weight:700;",hand="font-family:'Freestyle Script','Brush Script MT','Segoe Script','Bradley Hand',cursive;"
const f=(n,min=8)=>'font-size:clamp('+min+'px,'+n+'vw,'+Math.round(n*8.4)+'px);'
const spot=v.spot
const scaled=(n,lo,hi)=>inFrame?(width*Math.min(hi,n*viewWidth/100)).toFixed(2)+'px':'clamp(0px,'+(n*width).toFixed(4)+'vw,'+(hi*width).toFixed(3)+'px)'

const cell=(n,c,v)=>d('display:table-cell;vertical-align:middle;width:'+n+'%;'+c,v)
const edges=(step,rad)=>{
 let g=(place)=>'radial-gradient(circle at '+place+','+b+' '+rad+'%,transparent '+(rad+5)+'%)'
 const corners=['left top','left bottom','right top','right bottom'].map(pos=>'radial-gradient(circle at '+pos+','+b+' 42%,transparent 49%) '+pos+' / 7% 5.8% no-repeat')
 return [...corners,g('50% 0')+' left top / '+step+' '+step+' round no-repeat',g('50% 100%')+' left bottom / '+step+' '+step+' round no-repeat',g('0 50%')+' left top / '+step+' '+step+' no-repeat round',g('100% 50%')+' right top / '+step+' '+step+' no-repeat round'].join(',')
}
// 자리마다 고른 글꼴. 고르지 않았으면 프리셋 그대로 둔다
const fam=(id,css)=>v[id]?css.replace(/font-family:[^;]*;/,'font-family:'+families[v[id]]+';'):css
const face1=css=>css.match(/font-family:[^;]*;/)[0]
// 필기체는 작게 보여서 다른 글꼴보다 크게 쓴다
const titled=(id,css,big,small)=>{const k=v[id];return !k?css:'font-family:'+families[k]+';font-weight:400;'+(['palace','kunstler','vladimir','edwardian','freestyle'].includes(k)?f(...big):f(...small))}
const say=(id,raw,sign)=>v[id]?esc(raw.trim()):lettering(raw,sign)
const table=(content,style='')=>d('display:table;table-layout:fixed;width:100%;'+style,content)
const date=t[0].replaceAll('-','.')
const label=type+f(1.8,8)+'letter-spacing:.08em;'
const softShadow='0 3px 4px rgba(52,39,22,.16),1px 10px 17px -6px rgba(48,37,23,.25),3px 18px 30px -15px rgba(48,37,23,.19);'
const photoShadow=v.cardShadow?'box-shadow:'+softShadow:''
const depth=v.cardShadow?'box-shadow:inset 0 1px 0 rgba(255,255,255,.65),0 1px 0 #d9d3c7,0 2px 0 #bab4a9,'+softShadow:''
const paper='background:'+b+';'+depth
const face=v.cardType,old=face==='old',modern=face==='modern',scripted=face==='hand'
const roman=face.startsWith('f:')&&Object.hasOwn(families,face.slice(2))?'font-family:'+families[face.slice(2)]+';':"font-family:'Baskerville Old Face',Baskerville,'Palatino Linotype',Georgia,'NanumMyeongjo','Nanum Myeongjo','Noto Serif KR',serif;"
const sans="font-family:'Pretendard','Apple SD Gothic Neo','Malgun Gothic',sans-serif;"
const titleFace=scripted?hand:modern?sans:old?navy:roman
const labelSize=f(old?1.65:1.53,9)
const accent=(old?type+labelSize:sans+labelSize+'font-weight:600;')+'letter-spacing:.12em;color:'+spot+';'
const bodyFace=(modern||old?sans:roman)+'word-break:keep-all;overflow-wrap:anywhere;line-height:1.78;letter-spacing:-.02em;'+f(2.08,12)
const roleFace=old||modern?accent:titleFace+f(scripted?5.2:3.65,scripted?20:17)+'line-height:1.1;color:'+spot+';'+(scripted?'':'font-style:italic;')
const nameTag=word=>v.fName||v.fDesc?'<strong style="'+face1(fam('fName',bodyFace))+'">'+word+'</strong>':'<strong>'+word+'</strong>'
const profile=(role,name,subtitle,desc)=>{
 const byline=(name?nameTag(name):'')+(subtitle?'<span style="'+(v.fSub||v.fDesc?face1(fam('fSub',bodyFace)):'')+'color:'+spot+';font-size:.88em;letter-spacing:.02em;">'+(name?'　':'')+subtitle+'</span>':'')
 return d(fam('fDesc',bodyFace)+'text-align:left;margin:8% 0;',(role?d(titled('fHead',roleFace,[5.2,20],[3.65,17])+(v.fHead?'line-height:1.1;color:'+spot+';':'')+'margin-bottom:3%;',role):'')+(byline?d('margin-bottom:1%;',byline):'')+desc)
}
const people=v.peopleOn?profile(t[4],t[14],t[16],t[7])+profile(t[6],t[15],t[17],t[8])+spare.map(p=>profile(esc(p.k),esc(p.v),esc(p.sub),esc(p.d))).join(''):''
const stampStyle=v.stampStyle
      const single=v.cardMode==='one',separate=!single&&stampStyle==='custom',stampURL=separate?aux:'';
      const stampSrc=separate?aux:stampStyle==='photo'?src:'';
      const stampPic=rich&&local(stampSrc)?stampSrc:'';
      if(show&&separate&&!stampSrc&&!o.extraPick&&!o.extraURL)warn('별도 우표 사진을 선택하세요.');
const magnify=+v.stampZoom
const ratio=separate?stampRatio:imageRatio
const stampSize=magnify===100||!ratio?'cover':ratio>=4/5?'auto '+magnify+'%':magnify+'% auto'
const portrait=stampPic?d('font-size:0;line-height:0;',baked({src:stampPic,x:+v.stampX,y:+v.stampY,z:magnify,side:ratio>=4/5,ratio:1.25,fill:b,css:240})):d('height:0;padding-top:125%;'+(stampSrc?"background:url('"+cssImage(stampSrc)+"') "+val('stampX')+"% "+val('stampY')+"% / "+stampSize+" no-repeat;":'background:'+b+';'),'')
const edgeMode=v.stampEdge
const thinEdge=(ink,pad)=>{
 const cut=pos=>'radial-gradient(circle at '+pos+','+b+' 26%,transparent 32%)'
 const tile='7.142857% 5.882353%'
 const corners=['left top','right top','left bottom','right bottom'].map(pos=>'radial-gradient(circle at '+pos+','+b+' 35%,transparent 40%) '+pos+' / 5% 4% no-repeat');const rim=[...corners,cut('50% 0')+' left top / '+tile+' round no-repeat',cut('50% 100%')+' left bottom / '+tile+' round no-repeat',cut('0 50%')+' left top / '+tile+' no-repeat round',cut('100% 50%')+' right top / '+tile+' no-repeat round'].join(',')
 return d('padding:'+pad+'%;background:'+rim+','+ink+';border-radius:2%;',portrait)
}
const framed=edgeMode==='original'?d('padding:7%;border-radius:4% / 3.3%;background:'+edges(scaled(1.65,5,13),30)+',linear-gradient('+spot+','+spot+') left top / 100% calc(100% - 1px) no-repeat;',portrait):edgeMode==='bold'?d('padding:9%;border-radius:4% / 3.3%;background:'+edges(scaled(1.65,5,13),30)+',linear-gradient('+spot+','+spot+') center / calc(100% - 2px) calc(100% - 2px) no-repeat;',portrait):edgeMode==='double'?d('padding:4%;border:1px solid '+spot+';',d('border:1px solid '+spot+'99;',portrait)):edgeMode==='paper'?thinEdge('linear-gradient('+spot+'42,'+spot+'42),'+b,6.5):thinEdge(spot,5)
const badge=single?(v.overGap?d('width:49%;margin:4.5% 0 6% auto;',d('height:0;padding-top:122%;','&nbsp;')):''):stampStyle==='none'?'':d('width:49%;margin:4.5% 0 6% auto;',framed)
const line=(name,value)=>value?d('text-align:left;border-bottom:1px solid '+spot+'99;padding:3% 0 2%;',d(fam('fKey',accent)+'margin-bottom:2%;',name)+d(fam('fVal',bodyFace)+'line-height:1.4;',value)):''
      const rows=(v.showDate?line(val('dateLabel'),date):'')+meta.map(r=>line(safeText(r.label),safeText(r.value))).join('');
const atBottom=(width,css,style)=>d('width:'+width+'%;',d(css,d(style+'line-height:1.3;margin-top:-1.3em;',CREDIT)))
const left=d('padding:0 10% 0 1%;',people+d((old?navy:titleFace)+labelSize+(scripted||modern?'':'font-style:italic;')+'margin-top:9%;line-height:1.3;','&nbsp;'))
const right=d('padding:0 0 0 10%;',badge+(val('infoLabel')?d(titled('fInfo',titleFace+f(scripted?5.2:modern?2.4:3.65,modern?12:17)+(scripted||modern?'':'font-style:italic;'),[5.2,20],[3.65,17])+'text-align:left;color:'+spot+';margin:1% 0 4%;',val('infoLabel')):'')+rows)
const traditional=table(cell(59,'vertical-align:top;',left)+cell(41,'border-left:1px solid '+spot+';vertical-align:top;',right))
const preset=v.postStyle,postal=preset!=='classic',decorated=['script','italic','duet'].includes(preset)
const mathFont="font-family:'Cambria Math','STIX Two Math','Noto Sans Math','Apple Symbols',serif;font-weight:400;font-style:normal;"
const lettering=(raw,sign=false)=>{
 if(!decorated)return esc(raw.trim())
 const script=preset==='script'||(preset==='duet'&&sign)
 const specials=script?{B:'ℬ',E:'ℰ',F:'ℱ',H:'ℋ',I:'ℐ',L:'ℒ',M:'ℳ',R:'ℛ',e:'ℯ',g:'ℊ',o:'ℴ'}:{h:'ℎ'}
 return esc(raw.trim().replace(/[A-Za-z]/g,c=>{
 const code=c.charCodeAt(0)
 return specials[c]||String.fromCodePoint((script?0x1d49c:0x1d434)+code-(code<97?65:71))
 }))
}
const heading=id=>titled(id,decorated?mathFont+f(id==='fInfo'?3.65:4.25,id==='fInfo'?14:16):hand+f(5.55,20),[5.55,20],[id==='fInfo'?3.65:4.25,16])+'line-height:1.15;text-align:left;';const note=(role,name,subtitle,desc)=>{
 const top=table(cell(56,heading('fHead'),role)+cell(44,fam('fSub',decorated?mathFont:roman)+(decorated?'':'font-style:italic;')+'text-align:right;color:'+spot+';'+f(2.55,11),subtitle))
 return d('text-align:left;',top+d(fam('fDesc',bodyFace)+'margin-top:3%;line-height:1.56;',(name?d('margin:0 0 1%;',nameTag(name)):'')+desc))
}
const sender=note(say('fHead',v.t4,true),t[14],say('fSub',v.t16),t[7]),receiver=note(say('fHead',v.t6,true),t[15],say('fSub',v.t17),t[8])
// 왼쪽 칸 끝에는 같은 높이만 비워 두고, 표 아래에서 끌어올려 오른쪽 칸의 마지막 줄과 바닥을 맞춘다
const credit=d(roman+labelSize+'font-style:italic;letter-spacing:.035em;margin:6% 0 0;line-height:1.3;','&nbsp;')
const postalLeft=d('padding-right:8%;',(v.peopleOn?sender+d('height:0;padding-top:10%;','')+receiver+spare.map(p=>d('margin-top:10%;',note(say('fHead',str(p.k),true),esc(p.v),say('fSub',str(p.sub)),esc(p.d)))).join(''):'')+credit)
const postalRight=d('padding-left:10%;',badge+(val('infoLabel')?d(heading('fInfo')+'text-align:right;margin-bottom:2%;',say('fInfo',v.infoLabel)):'')+rows)
const reverse=postal?table(cell(55,'vertical-align:top;',postalLeft)+cell(3,'','')+cell(42,'vertical-align:top;',postalRight))+atBottom(55,'padding-right:8%;',roman+labelSize+'font-style:italic;letter-spacing:.035em;text-align:center;'):traditional+atBottom(59,'padding:0 10% 0 1%;',(old?navy:titleFace)+labelSize+(scripted||modern?'':'font-style:italic;')+'text-align:center;')

const layout=d('display:inline-block;vertical-align:middle;width:0;padding-top:'+aspect+'%;','')+d('display:inline-block;vertical-align:middle;width:100%;font-size:12px;line-height:1.2;',d('padding:4.5% 5.5% 4.5%;',reverse))
// 앞면은 글자 없이 높이만 뒷면에 맞춘다. 높이는 아래에서 뒷면을 재서 넣는다
let cover
if(single){
 const seen=photo||src,ink=v.overInk,shade=+v.overShade/100,line=v.overLine
 // 사진이 있으면 바탕을 비우고 글자를 한 가지 색으로 쓴다
 const words=d('color:'+(seen?ink:r)+';font-size:0;line-height:0;',layout.replace(/style="([^"]*)"/g,(_,css)=>{
  if(!line)css=css.replace(/border(?:-[a-z]+)?:1px solid[^;]*;/g,'')
  return 'style="'+(seen?css.replace(/#[0-9a-f]{6}(?=[0-9a-f]{2}\b|\b)/gi,ink):css)+'"'
 }))
 cover=photo?d('font-size:0;line-height:0;'+photoShadow,'@@FRONT@@')+above(d('margin-top:-@@H@@%;font-size:0;line-height:0;',words)):d('font-size:0;line-height:0;background:'+(shade&&src?'linear-gradient(rgba(0,0,0,'+shade+'),rgba(0,0,0,'+shade+')),':'')+(src?bg+',':'')+b+';'+photoShadow,words)
}else cover=d('font-size:0;line-height:0;'+photoShadow+(photo?'':'height:0;padding-top:@@H@@%;background:'+bg+','+b+';'),photo?'@@FRONT@@':'&nbsp;')+d(paper+'margin-top:5%;font-size:0;line-height:0;',layout)

      const divType=v.dividerType;
const gem='<span style="display:inline-block;vertical-align:middle;margin:0 .95em;font-family:Georgia,serif;font-size:.85em;">✦</span>'
const mark=divType==='diamond'?gem:divType==='plus'?'＋　＋　＋':divType==='custom'?val('ornament'):''
let divider=d(navy+'text-align:center;color:'+spot+';line-height:1.2;padding:'+(mark?'1.45em 0':'1.85em 0')+';',mark||'&nbsp;')
      const clearBody=m.clearBody;
      const letter=v.stationery;
const place=say('fPlace',v.origin)
const smallInk=fam('fDate',type)+f(1.58,9)+'letter-spacing:.07em;color:'+spot+';'
const written=titled('fPlace',decorated?mathFont+f(4.35,18):hand+f(6.4,24),[6.4,24],[4.35,18])+'line-height:1.1;'
      // A hidden postmark still leaves a separate writing date on the letter.
      const dateline=v.recordDate?(o.written?esc(o.written).replace(/^(\d{4})-(\d{2})-(\d{2})$/,'$1.$2.$3'):date):'';
const header=place||dateline?table(cell(60,written+'text-align:left;',place)+cell(40,smallInk+'line-height:1.6;text-align:right;',dateline),'margin-bottom:3%;'):''
      const chapters=logs.map(l=>{
        const prose=renderBody(l,divider);
        const body=l.body.trim()?d("margin:4% auto 0;text-align:left;word-break:keep-all;overflow-wrap:anywhere;font-family:"+families[v.bodyFont]+";font-size:"+bodySize()+";line-height:"+v.lineSpace+";letter-spacing:-.015em;color:"+bodyColor+";",prose):'';
        const lead=l.title?d('font-family:'+families[v.bodyFont]+';'+f(2.5,14)+'line-height:1.65;margin:3% 0;'+(letter?'text-align:left;color:'+spot+';font-style:italic;':''),esc(l.title)):'';
        return lead+body;
      }).join('');
      const end=letter&&!skip&&val('signoff')?d(written+'text-align:right;margin-top:7%;',say('fPlace',v.signoff,true)):'';
      const story=(letter&&!skip?header:'')+chapters+end+extraNotes();
let inside=d((clearBody?'background:transparent;box-shadow:none;':depth+'background:'+b+';')+'width:'+v.bodyWidth+'%;margin:clamp(22px,4vw,36px) auto 0;',d('padding:6% 5.5% 7%;',story))
if(inFrame)inside=inside.replace(/font-size:clamp\((\d+(?:\.\d+)?)px,(\d+(?:\.\d+)?)vw,(\d+(?:\.\d+)?)px\)/g,(_,lo,v,hi)=>'font-size:clamp('+lo+'px,'+(v*viewWidth/100).toFixed(3)+'px,'+hi+'px)')
      const coverFontScale=.65;
cover=cover.replace(/font-size:clamp\(([\d.]+)px,([\d.]+)vw,([\d.]+)px\)/g,(_,lo,n,hi)=>{
 const factor=coverFontScale
 const ceiling=(n*8.4*factor).toFixed(3)
 if(inFrame)return 'font-size:'+(factor*n*Math.min(viewWidth,840)/100).toFixed(4)+'px'
 return 'font-size:clamp(0px,'+(n*factor).toFixed(4)+'vw,'+ceiling+'px)'
})
// 앞면 사진은 배경 그림이라 아카가 올려 주지 않는다: 뒷면과 같은 비율로 잘라 <img>로 넣는다
if(photo||!single){
 const back=cover.slice(cover.indexOf('</div>',cover.indexOf('@@FRONT@@')<0?0:cover.indexOf('@@FRONT@@'))+6)
 let tall=backRatio(back.replace('margin-top:-@@H@@%;',''),inFrame?width*Math.min(viewWidth||840,840)/840:width)
 // 글이 길면 휴대폰에서 조금 더 길어지므로 사진을 넉넉히 둔다
 if(single&&tall*100>aspect+.5)tall*=1.08
 cover=cover.replace('@@H@@',(tall*100).toFixed(3))
 if(photo)cover=cover.replace('@@FRONT@@',()=>baked({src:photo,x:+v.x,y:+v.y,z:zoom,contain,side,ratio:tall,fill:b,shade:single?+v.overShade/100:0,css:Math.round(781*width)}))
      }
      let summary='<summary style="display:block;width:'+v.photoWidth+'%;margin:0 auto;list-style:none;cursor:pointer;-webkit-text-size-adjust:100%;text-size-adjust:100%;text-align:center;color:'+r+';">'+cover+'</summary>';
      if(clearBody)summary=keepInk(summary);
      const refs=show&&!preview?[stampURL,src].filter(u=>u&&!local(u)).map(u=>'<img src="'+safe(u)+'" style="width:0px;height:0px;">').join(''):'';
      const output=show?'<details'+(v.opened==='open'?' open':'')+'>'+summary+inside+'</details>':inside;
      const paperDoc=d('max-width:840px;width:100%;margin:0 auto;text-align:center;line-height:1.2;font-family:Arial,sans-serif;word-break:normal;overflow-wrap:anywhere;box-sizing:border-box;padding:2.5% 3.5% 5%;color:'+(clearBody?'inherit':r)+';font-size:12px;',output+refs);
      return clearBody?paperDoc:keepInk(paperDoc);
      function backRatio(html,width){
        const sample=html.replace(/clamp\([\d.]+px,[\d.]+vw,([\d.]+px)\)/g,'$1').replace('margin-top:5%','margin-top:0');
        return measure(sample,781*width,box=>{
          const rect=box.firstElementChild.getBoundingClientRect();
          return +(rect.height/rect.width).toFixed(4)||.6667;
        });
      }
    }
  }
}


return {render,mobile:phoneGap,windowShot};
})();
