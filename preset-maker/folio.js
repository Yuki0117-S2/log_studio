window.PMFolio = (() => {
  // Static layout markup adapted from Log Folio 1.2.2. No RisuAI dependencies.
  const layouts = {
  "folioPaper": {
    "name": "Folio Paper",
    "desc": "미색 종이 · 가운데 정렬",
    "style": {
      "paper": "#fbf8f3",
      "ink": "#2f2f33",
      "accent": "#2f5d8a",
      "heading": "#1d1d21",
      "dialogue": "#22507f",
      "highlight": "#e1eaf5",
      "titleSize": 42
    },
    "padding": "48px 8% 56px",
    "quote": "color:@dialogue@;background:linear-gradient(@highlight@,@highlight@);background-color:rgba(0,0,0,0.004);",
    "page": "<div style=\"box-sizing:border-box;width:100%;max-width:900px;margin:0 auto;padding:@padding@;background:linear-gradient(@paper@,@paper@);background-color:rgba(0,0,0,0.004);color:@ink@;font:18px/1.9 @font@;word-break:keep-all;overflow-wrap:break-word;\"><div style=\"text-align:center;padding:6px 0 32px;border-bottom:1px solid #e6e1d8;margin-bottom:24px;\"><p style=\"margin:0 0 20px;font:10px/1.5 Georgia,serif;letter-spacing:5px;color:@ink@;\">LOG FOLIO</p>@archive@<h1 data-pm-focus=\"title\" style=\"margin:0;font:700 @titleSize@px/1.5 @titleFont@;color:@heading@;word-break:keep-all;overflow-wrap:break-word;\">@title@</h1><p data-pm-focus=\"subtitle\" style=\"margin:12px 0 0;font-size:14px;white-space:pre-wrap;\">@subtitle@</p>@tags@@credits@</div>@cast@@media@@cards@</div>",
    "card": "<details open style=\"margin:0 0 32px;color:@ink@;font:@size@px/@line@ @font@;text-align:left;word-break:keep-all;overflow-wrap:anywhere;word-wrap:break-word;\"><summary style=\"display:block;list-style:none;cursor:pointer;margin:0;font-size:16px;color:@accent@;\" title=\"클릭하면 접거나 펼칩니다\">@number@@caption@</summary><div style=\"padding-top:12px;\">@body@</div></details>",
    "divider": ""
  },
  "readingPage": {
    "name": "Reading Page",
    "desc": "갤러리 · 사각 번호표",
    "style": {
      "paper": "#ffffff",
      "ink": "#27272a",
      "accent": "#b8324f",
      "heading": "#111113",
      "dialogue": "#9f2341",
      "highlight": "#f9eff2",
      "titleSize": 28
    },
    "padding": "34px 6% 48px",
    "quote": "padding:1px 4px;color:@dialogue@;background:linear-gradient(@highlight@,@highlight@);background-color:rgba(0,0,0,0.004);",
    "page": "<div style=\"box-sizing:border-box;width:100%;max-width:820px;margin:0 auto;padding:@padding@;background:linear-gradient(@paper@,@paper@);background-color:rgba(0,0,0,0.004);border:1px solid #e4e4e7;color:@ink@;font-family:@font@;word-break:keep-all;overflow-wrap:anywhere;\"><div style=\"display:table;width:100%;padding-bottom:14px;border-bottom:2px solid @heading@;margin-bottom:28px;font-family:@font@;font-size:10.5px;line-height:1.4;font-weight:600;letter-spacing:2.4px;color:#71717a;background-color:rgba(0,0,0,0.004);\"><div style=\"display:table-cell;vertical-align:bottom;\">EXHIBITION ARCHIVE</div><div style=\"display:table-cell;vertical-align:bottom;text-align:right;color:@accent@;\">LOG FOLIO</div></div><div style=\"margin-bottom:24px;text-align:left;\"><div style=\"padding-bottom:0;\">@gallery@</div></div>@cast@@credits@@media@<div style=\"border-top:2px solid @heading@;padding-top:14px;\">@cards@</div><div style=\"display:table;width:100%;margin-top:16px;padding-top:10px;border-top:1px solid #e4e4e7;font-family:@font@;font-size:10px;letter-spacing:2.4px;color:#71717a;background-color:rgba(0,0,0,0.004);\"><div style=\"display:table-cell;\">GALLERY EDITION</div><div style=\"display:table-cell;text-align:right;\">LOG FOLIO</div></div></div>",
    "card": "<details open style=\"margin:0;border-bottom:1px solid #e4e4e7;text-align:left;\"><summary style=\"display:block;list-style:none;cursor:pointer;margin:0;padding:15px 0;background-color:rgba(0,0,0,0.004);\" title=\"클릭하면 접거나 펼칩니다\"><div style=\"display:table;table-layout:fixed;width:100%;\"><div style=\"display:table-cell;vertical-align:middle;width:36px;\"><span style=\"display:inline-block;width:24px;height:24px;background:linear-gradient(@heading@,@heading@);color:@paper@;font-family:@font@;font-size:11px;font-weight:700;line-height:24px;text-align:center;box-sizing:border-box;background-color:rgba(0,0,0,0.004);\">@number@</span></div><div style=\"display:table-cell;vertical-align:middle;font-family:@font@;font-size:15px;line-height:1.45;font-weight:700;color:@heading@;word-break:keep-all;overflow-wrap:anywhere;background-color:rgba(0,0,0,0.004);\">@caption@</div><div style=\"display:table-cell;vertical-align:middle;width:24px;text-align:right;font-family:@font@;font-size:12px;color:#71717a;background-color:rgba(0,0,0,0.004);\">·</div></div></summary><div style=\"padding:4px 0 26px;font-family:@font@;font-size:@size@px;line-height:@line@;color:@ink@;font-weight:400;text-align:left;word-break:keep-all;overflow-wrap:anywhere;background-color:rgba(0,0,0,0.004);\">@body@</div></details>",
    "divider": "",
    "alternate": "<details open style=\"margin:0;border-bottom:1px solid #e4e4e7;text-align:left;\"><summary style=\"display:block;list-style:none;cursor:pointer;margin:0;padding:15px 0;background-color:rgba(0,0,0,0.004);\" title=\"클릭하면 접거나 펼칩니다\"><div style=\"display:table;table-layout:fixed;width:100%;\"><div style=\"display:table-cell;vertical-align:middle;width:36px;\"><span style=\"display:inline-block;width:24px;height:24px;border:1px solid @heading@;background:linear-gradient(@paper@,@paper@);color:@heading@;font-family:@font@;font-size:11px;font-weight:700;line-height:22px;text-align:center;box-sizing:border-box;background-color:rgba(0,0,0,0.004);\">@number@</span></div><div style=\"display:table-cell;vertical-align:middle;font-family:@font@;font-size:15px;line-height:1.45;font-weight:700;color:@heading@;word-break:keep-all;overflow-wrap:anywhere;background-color:rgba(0,0,0,0.004);\">@caption@</div><div style=\"display:table-cell;vertical-align:middle;width:24px;text-align:right;font-family:@font@;font-size:12px;color:#71717a;background-color:rgba(0,0,0,0.004);\">·</div></div></summary><div style=\"padding:4px 0 26px;font-family:@font@;font-size:@size@px;line-height:@line@;color:@ink@;font-weight:400;text-align:left;word-break:keep-all;overflow-wrap:anywhere;background-color:rgba(0,0,0,0.004);\">@body@</div></details>",
    "titleBlock": "@archive@<h1 data-pm-focus=\"title\" style=\"margin:0;font-family:@titleFont@;font-size:@titleSize@px;line-height:1.32;font-weight:900;letter-spacing:-0.5px;color:@heading@;word-break:keep-all;overflow-wrap:anywhere;background-color:rgba(0,0,0,0.004);\">@title@</h1><p data-pm-focus=\"subtitle\" style=\"margin:8px 0 0;font-family:@font@;font-size:12.5px;line-height:1.7;color:#71717a;white-space:pre-wrap;background-color:rgba(0,0,0,0.004);\">@subtitle@</p>@tags@"
  },
  "toneArchive": {
    "name": "Tone Archive",
    "desc": "네이비 · 밑줄 강조",
    "style": {
      "paper": "#ffffff",
      "ink": "#2b3045",
      "accent": "#e0457b",
      "heading": "#14182a",
      "dialogue": "#c2306a",
      "highlight": "#fbe1ea",
      "titleSize": 34
    },
    "padding": "34px 6% 34px",
    "quote": "color:@dialogue@;background:linear-gradient(180deg,rgba(0,0,0,0) 62%,@highlight@ 62%);background-color:rgba(0,0,0,0.004);",
    "page": "<div style=\"box-sizing:border-box;width:100%;max-width:820px;margin:0 auto;padding:@padding@;background:linear-gradient(@paper@,@paper@);background-color:rgba(0,0,0,0.004);color:@ink@;font-family:@font@;word-break:keep-all;overflow-wrap:break-word;\"><div style=\"margin:0 0 22px;\"><div style=\"display:table;width:100%;margin:0 0 22px;padding:0 0 9px;border-bottom:2px solid currentColor;\"><div style=\"display:table-cell;vertical-align:bottom;font-size:11px;line-height:1.5;font-weight:600;letter-spacing:.34em;\"><span style=\"color:@heading@;background-color:rgba(0,0,0,0.004);\">LOG FOLIO</span></div></div>@archive@<h1 style=\"margin:0 0 0;font-family:@titleFont@;font-size:@titleSize@px;line-height:1.25;font-weight:700;letter-spacing:-.03em;word-break:keep-all;overflow-wrap:break-word;\"><span data-pm-focus=\"title\" style=\"color:@heading@;background-color:rgba(0,0,0,0.004);\">@title@</span></h1>@cast@<div style=\"margin:18px 0 0;\"><p data-pm-focus=\"subtitle\" style=\"margin:0;font-size:14px;line-height:1.75;white-space:pre-wrap;\">@subtitle@</p></div>@tags@@credits@</div><div style=\"height:0;margin:0;border:0;border-top:1px solid currentColor;font-size:0;line-height:0;\">&nbsp;</div>@media@@cards@<div style=\"margin:0;\"><div style=\"height:0;margin:0;border:0;border-top:1px solid currentColor;font-size:0;line-height:0;\">&nbsp;</div></div><div style=\"display:table;width:100%;margin:0;padding:10px 0 0;font-size:10px;line-height:1.5;font-weight:600;letter-spacing:.34em;\"><div style=\"display:table-cell;\"><span style=\"color:#7d8399;background-color:rgba(0,0,0,0.004);\">END OF LOG</span></div><div style=\"display:table-cell;text-align:right;\"><span style=\"color:#7d8399;background-color:rgba(0,0,0,0.004);\">LOG FOLIO</span></div></div></div>",
    "card": "<details open style=\"margin:0;border:0;text-align:left;\"><summary style=\"display:block;list-style:none;cursor:pointer;margin:0;padding:22px 0;\" title=\"클릭하면 접거나 펼칩니다\"><span style=\"font-size:14px;line-height:1.6;font-weight:600;letter-spacing:.18em;color:@accent@;background-color:rgba(0,0,0,0.004);\">@number@</span>@caption@</summary><div style=\"padding:0 0 22px;font-size:@size@px;line-height:@line@;font-family:@font@;word-break:keep-all;overflow-wrap:break-word;\">@body@</div></details>",
    "divider": "<div style=\"width:70%;height:1px;margin:0 auto;font-size:0;line-height:0;background:linear-gradient(90deg,rgba(43,48,69,0),rgba(43,48,69,0.45),rgba(43,48,69,0));\">&nbsp;</div>"
  },
  "toneCut": {
    "name": "Tone Cut",
    "desc": "점선 · 사선 번호표",
    "style": {
      "paper": "#fbfaf7",
      "ink": "#2a2d35",
      "accent": "#3a404d",
      "heading": "#191b20",
      "dialogue": "#1b1d22",
      "highlight": "#ebeae4",
      "titleSize": 29
    },
    "padding": "30px 24px 36px",
    "quote": "padding:1px 4px;color:@dialogue@;background:linear-gradient(@highlight@,@highlight@);background-color:rgba(0,0,0,0.004);",
    "page": "<div style=\"box-sizing:border-box;width:100%;max-width:780px;margin:0 auto;padding:@padding@;background:linear-gradient(180deg,@paper@,@fade@);background-color:rgba(0,0,0,0.004);border:1px solid #dedcd5;color:@ink@;font-family:@font@;word-break:keep-all;overflow-wrap:anywhere;\"><div style=\"display:table;width:100%;margin-bottom:22px;\"><div style=\"display:table-cell;vertical-align:middle;font-family:Consolas,Monaco,&quot;Courier New&quot;,monospace;font-size:10px;letter-spacing:2.5px;color:#616672;background-color:rgba(0,0,0,0.004);\">LOG ARCHIVE</div><div style=\"display:table-cell;vertical-align:middle;text-align:right;font-family:@titleFont@;font-size:11px;font-style:italic;color:#5e636e;background-color:rgba(0,0,0,0.004);\">Log Folio</div></div>@cutHead@@credits@@media@<div style=\"max-width:660px;margin:0 auto;\">@cards@</div><div style=\"max-width:660px;margin:22px auto 0;\"><div style=\"height:6px;background:linear-gradient(90deg,#dedcd5,rgba(0,0,0,0));background:radial-gradient(rgba(58,64,77,0.2) 1.1px,rgba(0,0,0,0) 1.1px) 0 0/5px 5px;font-size:0;line-height:0;margin:0 0 12px;\">&nbsp;</div><div style=\"display:table;width:100%;font-family:Consolas,Monaco,&quot;Courier New&quot;,monospace;font-size:9.5px;letter-spacing:2.6px;\"><div style=\"display:table-cell;color:#5e636e;background-color:rgba(0,0,0,0.004);\">END OF LOG</div><div style=\"display:table-cell;text-align:right;font-family:@titleFont@;font-style:italic;letter-spacing:0.5px;color:#5e636e;background-color:rgba(0,0,0,0.004);\">Log Folio</div></div></div></div>",
    "card": "<details open style=\"margin:0;border:0;text-align:left;\"><summary style=\"display:block;list-style:none;margin:0;padding:10px 0 10px;\" title=\"클릭하면 접거나 펼칩니다\"><span style=\"display:inline-block;padding:2px 10px 2px 8px;background:linear-gradient(112deg,@heading@ 0%,@heading@ 82%,rgba(0,0,0,0) 82%);color:@paper@;font-family:Consolas,Monaco,&quot;Courier New&quot;,monospace;font-size:11px;font-weight:700;vertical-align:middle;background-color:rgba(0,0,0,0.004);\">@number@</span>@caption@</summary><div style=\"padding:6px 2px 22px;font-size:@size@px;line-height:@line@;font-family:@font@;color:@ink@;word-break:keep-all;overflow-wrap:anywhere;background-color:rgba(0,0,0,0.004);\">@body@</div></details>",
    "divider": "<div style=\"margin:6px 0 14px;text-align:center;font-size:0;line-height:0;\"><span style=\"display:inline-block;width:3px;height:3px;border-radius:50%;margin:0 5px;background:linear-gradient(#5e636e,#5e636e);font-size:0;line-height:0;\">&nbsp;</span><span style=\"display:inline-block;width:4px;height:4px;border-radius:50%;margin:0 5px;background:linear-gradient(#616672,#616672);font-size:0;line-height:0;\">&nbsp;</span><span style=\"display:inline-block;width:3px;height:3px;border-radius:50%;margin:0 5px;background:linear-gradient(#5e636e,#5e636e);font-size:0;line-height:0;\">&nbsp;</span></div>",
    "alternate": "<details open style=\"margin:0;border:0;text-align:left;\"><summary style=\"display:block;list-style:none;margin:0;padding:10px 0 10px;\" title=\"클릭하면 접거나 펼칩니다\"><span style=\"display:inline-block;padding:1px 9px;border:1px solid #7c7d7f;background:linear-gradient(#f5f4f0,#f5f4f0);color:@accent@;font-family:Consolas,Monaco,&quot;Courier New&quot;,monospace;font-size:11px;font-weight:700;vertical-align:middle;background-color:rgba(0,0,0,0.004);\">@number@</span>@caption@</summary><div style=\"padding:6px 2px 22px;font-size:@size@px;line-height:@line@;font-family:@font@;color:@ink@;word-break:keep-all;overflow-wrap:anywhere;background-color:rgba(0,0,0,0.004);\">@body@</div></details>",
    "titleBlock": "<div style=\"max-width:660px;margin:0 auto 24px;\">@archive@<div data-pm-focus=\"title\" style=\"font-family:@titleFont@;font-size:@titleSize@px;line-height:1.28;font-weight:900;letter-spacing:-0.8px;color:@heading@;word-break:keep-all;overflow-wrap:anywhere;background-color:rgba(0,0,0,0.004);\">@title@</div><div data-pm-focus=\"subtitle\" style=\"margin-top:10px;font-size:13.5px;line-height:1.8;color:#616672;white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere;background-color:rgba(0,0,0,0.004);\">@subtitle@</div>@tags@</div>",
    "rule": "<div style=\"height:6px;background:linear-gradient(90deg,#dedcd5,rgba(0,0,0,0));background:radial-gradient(rgba(58,64,77,0.2) 1.1px,rgba(0,0,0,0) 1.1px) 0 0/5px 5px;font-size:0;line-height:0;margin:0 0 24px;\">&nbsp;</div>"
  }
};
  const serif = 'Noto Serif KR', sans = 'Pretendard';
  const isFolio = kind => Object.hasOwn(layouts,kind);
  const clamp = (n,min,max,fallback) => Number.isFinite(Number(n)) ? Math.min(max,Math.max(min,Number(n))) : fallback;
  const fill = (template,values) => template.replace(/@(\w+)@/g,(_,key)=>values[key]??'');
  function family(name,base){
    const value=String(name||'').replace(/["']/g,'').trim();
    const stack=base===serif?'"Noto Serif KR","Nanum Myeongjo",Batang,"바탕",Georgia,serif':'Pretendard,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';
    const extra=value.split(',').map(x=>x.trim()).filter(x=>x!==base && /^[\p{L}\p{N} _-]{1,80}$/u.test(x)).map(x=>'"'+x+'",').join('');
    return PM.esc(extra+stack);
  }
  function seeds(){
    return Object.entries(layouts).map(([kind,d])=>{
      const font=kind==='folioPaper'?serif:sans;
      const savedStyle={...d.style,font,titleFont:kind==='toneArchive'?sans:serif,padding:parseInt(d.padding)};
      return {kind,id:'builtin-folio-'+kind,version:3,name:d.name,category:'문서',description:'Log Folio · '+d.desc,
        createdAt:Date.now(),favorite:false,font,savedStyle,...d.style,special:[]};
    });
  }
  function videoId(input){
    try{
      const value=String(input||'').trim();
      const url=new URL(/^https?:\/\//i.test(value)?value:'https://'+value);
      const host=url.hostname.replace(/^(www\.|m\.|music\.)/,'');
      let id='';
      if(host==='youtu.be')id=url.pathname.slice(1).split('/')[0];
      if(host==='youtube.com'||host==='youtube-nocookie.com'){
        id=url.pathname==='/watch'?url.searchParams.get('v'):url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];
      }
      return /^[a-zA-Z0-9_-]{11}$/.test(id||'')?id:'';
    }catch{return '';}
  }
  function media(log,accent){
    const {mode,youtube,caption}=log.values;
    const label=PM.esc(caption);
    let content='';
    if(mode==='youtube'){
      const id=videoId(youtube);
      if(!id)return '';
      content='<iframe src="https://www.youtube.com/embed/'+id+'" title="'+(label||'YouTube 영상')+'" width="640" height="360" allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" loading="lazy" style="display:block;width:100%;height:auto;aspect-ratio:16/9;border:0;border-radius:8px;background:#000"></iframe>';
    }else if(mode==='image'){
      const img=log.image;
      content=PM.imageHTML({...img,ratio:/^(auto|\d+\s*\/\s*\d+)$/.test(img.ratio)?img.ratio:'auto'}).replace('margin:20px auto','margin:0 auto').replace('border-radius:2px','border-radius:8px');
    }
    if(!content)return '';
    return '<div style="max-width:640px;margin:22px auto 28px;text-align:center">'+content+(label?'<p style="margin:9px 0 0;color:'+accent+';font:12px/1.6 Arial,sans-serif;overflow-wrap:anywhere">'+label+'</p>':'')+'</div>';
  }
  // The canvas and the live preview use the same frame, anchor and zoom.
  function portraitSpec(log,index){
    const p=log.folioPeople[index],kind=log.preset.kind;
    const title=!!String(log.title||'').trim();
    const paper=kind==='folioPaper';
    const width=paper?(title?60:76):(title?80:104);
    const frame={width:width+'px',ratio:'1',radius:paper?'50%':'6px',w:width*2,h:width*2,cut:0};
    if(index<2&&kind==='readingPage')Object.assign(frame,{width:'100%',ratio:'4/5',radius:'0',w:620,h:775});
    if(index<2&&kind==='toneCut')Object.assign(frame,{width:'100%',ratio:'1.6',radius:'0',w:640,h:400,cut:index===0?1:-1});
    const x=clamp(p.x,0,100,50),y=clamp(p.y,0,100,25),zoom=clamp(p.zoom,100,200,100);
    const key=[kind,frame.w,frame.h,frame.cut,x,y,zoom,p.photoRevision||0].join('|');
    return {...frame,x,y,zoom,key};
  }
  function publishedPhoto(log,index){
    const p=log.folioPeople[index];
    const raw=String(p.pngUrl||'').trim();
    if(!raw)return {url:'',message:''};
    if(p.pngFor!==portraitSpec(log,index).key)
      return {url:'',message:'사진이나 설정이 바뀌었습니다. PNG를 다시 저장하고 게시 주소를 갱신하세요.'};
    const url=raw.startsWith('//')?'https:'+raw:raw;
    try{
      const u=new URL(url);
      if(/^https:\/\//i.test(url)&&u.hostname&&!u.username&&!u.password&&!/[\s<>"\\\x00-\x1f]/.test(url))
        return {url,message:''};
    }catch{}
    return {url:'',message:'업로드한 PNG의 HTTPS 이미지 주소를 입력하세요.'};
  }
  async function portraitPng(log,index){
    const src=PM.url(log.folioPeople[index]?.src,true);
    if(!src)throw Error('먼저 원본 사진을 선택하거나 사진 주소를 입력하세요.');
    const {w,h,x,y,zoom,radius,cut}=portraitSpec(log,index);
    const img=new Image();
    if(!src.startsWith('data:'))img.crossOrigin='anonymous';
    img.src=src;
    try{await img.decode();}catch{
      throw Error('이미지를 읽을 수 없습니다. 주소가 만료됐거나 외부 저장이 제한되면 기기에서 원본 사진을 선택하세요.');
    }
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');
    if(!ctx)throw Error('이 브라우저에서 PNG를 만들 수 없습니다.');
    ctx.beginPath();
    if(cut){
      ctx.moveTo(cut<0?w*.09:0,0);ctx.lineTo(w,0);
      ctx.lineTo(cut>0?w*.91:w,h);ctx.lineTo(0,h);ctx.closePath();
    }else if(radius==='50%')ctx.arc(w/2,h/2,w/2,0,2*Math.PI);
    else if(radius==='6px'){
      const r=12;
      ctx.moveTo(r,0);ctx.arcTo(w,0,w,h,r);ctx.arcTo(w,h,0,h,r);
      ctx.arcTo(0,h,0,0,r);ctx.arcTo(0,0,w,0,r);ctx.closePath();
    }else ctx.rect(0,0,w,h);
    ctx.clip();
    // object-fit: cover, then scale about the same point as object-position.
    const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)*zoom/100;
    const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(img,(w-dw)*x/100,(h-dh)*y/100,dw,dh);
    return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('PNG를 저장하지 못했습니다.')),'image/png'));
  }

  // Arca guide 7-7-1. Protect only authored ink and surfaces, leaving inherited colors alone.
  const guard='rgba(0,0,0,0.004)';
  function rgb(value){
    if(!value||value==='transparent')return null;
    const parts=value.match(/[\d.]+/g)?.map(Number);
    return parts?.length>=3 && parts[3]!==0?parts:null;
  }
  function luminance(c){
    const linear=c.slice(0,3).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
    return linear[0]*.2126+linear[1]*.7152+linear[2]*.0722;
  }
  const pageLuma=luminance([34,34,34]);
  function protectInk(html){
    const template=document.createElement('template');
    template.innerHTML=html;
    for(const el of template.content.querySelectorAll('[style]')){
      const st=el.style;
      const bg=rgb(st.backgroundColor),ink=rgb(st.color);
      if(bg&&(luminance(bg)+.05)/.05>6){
        const color=st.backgroundColor,base=st.backgroundImage;
        st.backgroundImage=(base&&base!=='none'?base+',':'')+'linear-gradient('+color+','+color+')';
        st.backgroundColor=guard;
      }else if(!bg&&ink&&(luminance(ink)+.05)/(pageLuma+.05)<3){
        const style=el.getAttribute('style').trim();
        el.setAttribute('style',style+(style.endsWith(';')?'':';')+'background-color:'+guard+';');
      }
    }
    return template.innerHTML;
  }
  function tint(hex,a){
    return 'rgba('+hex.slice(1).match(/../g).map(pair=>parseInt(pair,16)).join(',')+','+a+')';
  }
  function profileHeader(log,v,d,publishing){
    const esc=PM.esc, kind=log.preset.kind;
    const text=value=>esc(String(value??'').trim());
    const people=(log.folioPeople||[]).map((p,i)=>({
      role:i===0?'CHARACTER':i===1?'PERSONA':'CAST',
      ...portraitSpec(log,i),png:esc(publishedPhoto(log,i).url),
      src:esc(PM.url(p.src,true)),name:text(p.name),note:text(p.note)
    })).filter(p=>p.src||p.png||p.name||p.note);
    const credits=[['PROMPT',text(log.folioPrompt)],['MODEL',text(log.folioModel)]].filter(row=>row[1]);

    const gallery=kind==='readingPage', paper=kind==='folioPaper', cut=kind==='toneCut';
    const pair=people.filter(p=>p.role!=='CAST');
    const noTitle=!String(log.title||'').trim();
    const meta=credits.length?`<div style="margin:16px 0 22px;padding-top:12px;border-top:1px solid #88888844;font-family:${v.font};font-size:12px;line-height:1.8;overflow-wrap:anywhere">${credits.map(([key,value])=>'<div><b style="font-size:10px;letter-spacing:1.5px;margin-right:8px;color:'+v.heading+'">'+key+'</b>'+value+'</div>').join('')}</div>`:'';
    function pic(p,extra=''){
      const {width,ratio,radius,cut}=p;
      const frame='display:block;box-sizing:border-box;width:'+width+';max-width:100%;margin:0 auto;'+extra;
      if(p.png&&(publishing||!p.src)){
        // The uploaded file already includes its crop and transparent corners.
        return `<span style="${frame}font-size:0;line-height:0;"><img alt="${p.name}" src="${p.png}" style="max-width:100%;border:0;"></span>`;
      }
      if(!p.src)return '';
      const position=p.x+'% '+p.y+'%';
      const mask=!cut?'':cut<0?'clip-path:polygon(9% 0,100% 0,100% 100%,0 100%);':'clip-path:polygon(0 0,100% 0,91% 100%,0 100%);';
      return `<div style="${frame}overflow:hidden;aspect-ratio:${ratio};border-radius:${radius};${mask}"><img alt="${p.name}" src="${p.src}" style="display:block;width:100%;max-width:100%;height:100%;border:0;border-radius:${radius};object-fit:cover;object-position:${position};transform-origin:${position};transform:scale(${p.zoom/100});"></div>`;
    }
    function info(p,label,size,muted=false,omitNote=false){
      const tag=label?`<span style="display:block;font:700 9px/1.45 ${v.font};letter-spacing:1.6px;color:${muted?tint(v.ink,.68):v.accent}">${label}</span>`:'';
      const name=p.name?`<div style="margin-top:2px;font-size:${size}px;line-height:1.28;font-weight:800;color:${v.heading};overflow-wrap:anywhere">${p.name}</div>`:'';
      const note=p.note&&!omitNote?`<div style="margin-top:4px;font-size:12px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere">${p.note}</div>`:'';
      return tag+name+note;
    }
    function galleryLayout(title){
      const [a,b]=pair;
      if(!a)return title;
      const long=pair.some(p=>p.note.length>26);
      const left=pic(a,'border:1px solid '+v.heading+';')+
        '<div style="'+((a.src||a.png)?'margin-top:9px;padding-top:7px;border-top:1px solid '+v.heading+';':'')+'">'+info(a,'FIG. 01 — '+a.role,16.5,false,long)+'</div>';
      const right=b?`<div style="font-size:0;line-height:0;${title?'margin-top:16px':''}">${(b.src||b.png)?'<div style="display:inline-block;vertical-align:bottom;width:44%">'+pic(b,'border:1px solid #88888855;')+'</div>':''}<div style="display:inline-block;vertical-align:bottom;box-sizing:border-box;${(b.src||b.png)?'width:56%;padding-left:10px':'width:100%'}">${info(b,'FIG. 02 — PERSONA',15.5,true,long)}</div></div>`:'';
      const notes=long?'<div style="padding:12px;border:1px solid #88888855;font-size:12px;line-height:1.7;margin-top:16px;white-space:pre-wrap;overflow-wrap:anywhere">'+pair.filter(p=>p.note).map(p=>'<div>'+(p.name?'<b>'+p.name+'</b> — ':'')+p.note+'</div>').join('')+'</div>':'';
      return `<div style="font-size:0;line-height:0;text-align:left"><div style="display:inline-block;box-sizing:border-box;width:${title||right?'44%':'100%'};max-width:310px;padding-right:4%;vertical-align:bottom">${left}</div>${title||right?'<div style="display:inline-block;box-sizing:border-box;width:56%;vertical-align:bottom;font-size:13px;line-height:1.5">'+title+right+'</div>':''}</div>${notes}`;
    }
    function portrait(p){
      if(cut&&p.role!=='CAST'){
        const flip=p.role==='PERSONA';
        const image=(p.src||p.png)?'<div style="display:inline-block;width:47%;vertical-align:middle">'+pic(p)+'</div>':'';
        const caption='<div style="display:inline-block;vertical-align:middle;box-sizing:border-box;padding:8px;width:'+(image?'53%':'100%')+';font-family:'+v.titleFont+'">'+info(p,p.role,noTitle?24:21,true)+'</div>';
        return '<div style="font-size:0;margin:0 0 14px;text-align:'+(flip?'right':'left')+'">'+(flip?caption+image:image+caption)+'</div>';
      }
      const photo=pic(p);
      const label=paper?'':p.role==='PERSONA'?'USER':p.role;
      return '<div style="display:inline-block;box-sizing:border-box;max-width:100%;vertical-align:top;text-align:center;padding:8px 14px">'+photo+'<div style="'+(photo?'margin-top:9px;':'')+'">'+info(p,label,noTitle?28:21,true)+'</div></div>';
    }
    const show=gallery?people.filter(p=>p.role==='CAST'):people;
    v.cast=show.length?'<div style="max-width:660px;margin:16px auto 22px;text-align:center;overflow-wrap:anywhere">'+show.map(portrait).join('')+'</div>':'';
    v.credits=meta;
    if(cut){
      const title=(v.title||v.subtitle||v.tags||v.archive)?fill(withSubtitle(d.titleBlock,v),v):'';
      v.cutHead=v.cast?v.cast+d.rule+title:title+d.rule;
    }
    if(gallery){
      const title=withSubtitle(d.titleBlock,v);
      if(!pair.length){v.gallery=fill(title,v);return;}
      const names=pair.map(p=>p.name).filter(Boolean);
      if(noTitle&&names.length===2){
        v.title=(v.archive?'':'<span style="display:block;font:700 9px/1.5 '+v.font+';color:'+tint(v.ink,.65)+';letter-spacing:1.7px;margin-bottom:8px">SELECTED ARCHIVE</span>')+names.join('<span style="color:'+v.accent+'"> × </span>');
        if(v.titleSize===28)v.titleSize=25;
      }
      const hasTitle=v.title||v.subtitle||v.tags||v.archive;
      const block=hasTitle?'<div style="'+(pair.length===2?'border-bottom:1px solid #88888844;padding-bottom:14px;':'')+'">'+fill(title,v)+'</div>':'';
      v.gallery=galleryLayout(block);
    }
  }
  function archiveFields(log,v,kind){
    const label=PM.esc(String(log.folioArchive||'').trim());
    const tags=String(log.folioTags||'').split(/[,，\n]/).map(t=>t.trim().replace(/^#+/,'').trim()).filter(Boolean);
    v.archive=label?'<div style="font-size:11px;line-height:1.6;letter-spacing:1.5px;color:'+v.accent+';margin:0 0 12px;overflow-wrap:anywhere">'+label+'</div>':'';
    v.tags=tags.length?'<div style="margin-top:10px;font-size:12px;line-height:1.7;overflow-wrap:anywhere;color:'+v.accent+'">'+tags.map(t=>'<span style="display:inline-block;max-width:100%;margin:2px 7px 2px 0;'+(kind==='folioPaper'?'border:1px solid currentColor;border-radius:18px;padding:2px 9px;':'')+'">#'+PM.esc(t)+'</span>').join('')+'</div>':'';
  }
  function sceneFields(log,scene,i,kind,d,v){
    const role=scene.folioRole||'auto';
    const idx=role==='char'?0:role==='user'?1:/^cast-\d+$/.test(role)?Number(role.slice(5))+2:-1;
    const person=log.folioPeople?.[idx];
    const speaker=String(scene.folioSpeaker||'').trim()||String(person?.name||'').trim()||
      (role==='char'?'캐릭터':role==='user'?'페르소나':idx>=2?'추가 인물 '+(idx-1):'');
    const title=String(scene.folioCaption||'').trim()||(log.folioTitles?String(scene.title||'').trim():'');
    const label=[log.folioSpeakers?speaker:'',title].filter(Boolean).map(PM.esc).join(' · ');
    const mode=log.folioOpen||'default';
    let opened=mode==='all'||(mode==='first'&&i===0)||(mode==='default'&&(kind!=='readingPage'||i===0));
    if(scene.folioOpen==='open'||scene.folioOpen==='closed')opened=scene.folioOpen==='open';
    const number=log.folioNumbers===false?'':String(i+1).padStart(2,'0');
    const useAlt=role==='user'||(role==='auto'&&i%2===1);
    let template=useAlt&&d.alternate?d.alternate:d.card;
    if(!opened)template=template.replace('<details open','<details');
    if(!number)template=template.replace(/<span style="[^"]*">@number@<\/span>/,'').replace('width:36px;','width:0;');
    const summary=label||(!number?'장면 '+(i+1):'');
    const caption=summary?'<span style="font-family:'+v.font+';font-size:15px;line-height:1.55;letter-spacing:normal;font-weight:600;color:'+v.heading+';overflow-wrap:anywhere;'+(number&&kind!=='readingPage'?'margin-left:10px;':'')+'">'+summary+'</span>':'';
    return {template,caption,number};
  }
  function render(log,publishing=false){
    const kind=log.preset.kind, d=layouts[kind], s=log.style;
    const v={};
    for(const [key,base] of Object.entries(d.style))v[key]=/^#[a-f0-9]{6}$/i.test(s[key])?s[key]:base;
    v.fade=v.paper===d.style.paper?'#f4f3ef':v.paper;
    v.font=family(s.font,kind==='folioPaper'?serif:sans);
    v.titleFont=family(s.titleFont,kind==='toneArchive'?sans:serif);
    v.titleSize=clamp(s.titleSize,9,96,d.style.titleSize);
    v.line=clamp(s.line,1,3,1.9);
    v.padding=s.padding===parseInt(d.padding)?d.padding:clamp(s.padding,0,100,30)+'px';
    v.title=PM.esc(log.title);v.subtitle=PM.esc(log.subtitle);
    archiveFields(log,v,kind);
    v.media=media(log,v.accent);
    const quote=fill(d.quote,v);
    v.cards=log.scenes.filter(scene=>!scene.hidden).map((scene,i)=>{
      const ink=/^#[a-f0-9]{6}$/i.test(scene.style?.ink)?scene.style.ink:v.ink;
      const size=clamp(scene.style?.size??s.size,9,64,15);
      const source=PM.parseBody(scene.body,kind,v.accent,scene.id);
      const body=source.replace(/<span style="background:#[a-f0-9]{6}18;border-radius:4px;padding:1px 3px">/gi,()=>'<span style="'+quote+'">');
      const {template,caption,number}=sceneFields(log,scene,i,kind,d,v);
      return fill(template,{...v,ink,size,number,caption,body:'<div style="color:'+ink+';font-family:'+v.font+';overflow-wrap:anywhere">'+body+'</div>'});
    }).join(d.divider);
    profileHeader(log,v,d,publishing);
    return protectInk(fill(withSubtitle(d.page,v),v));
  }
  function withSubtitle(page,v){
    if(!v.subtitle)page=page.replace(/<(p|div) data-pm-focus="subtitle"[^>]*>@subtitle@<\/\1>/,'').replace('<div style="margin:18px 0 0;"></div>','');
    return page;
  }
  return {seeds,isFolio,render,videoId,portraitSpec,publishedPhoto,portraitPng};
})();
