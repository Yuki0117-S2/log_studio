// Inline publication artwork for the four optional editions. No hosted design assets.
window.PMEditionArt=(()=>{
  'use strict';
  const settings=PMEditionSettings,e=PM.esc;
  const bound=(n,a,b,f)=>Number.isFinite(+n)?Math.min(b,Math.max(a,+n)):f;
  const dec=n=>Number(n.toFixed(4));
  const block=(css,content='')=>`<div style="${css}">${content}</div>`;
  const span=(css,content)=>`<span style="${css}">${content}</span>`;
  const safeText=s=>e(String(s??'').replace(/\u200d/g,'')).replace(/\r?\n/g,'<br>');
  const colors=(value,amount)=>{
    const hex=typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)?value:'#000000';
    return 'rgba('+[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(',')+','+bound(amount,0,1,0)+')';
  };
  const solid=c=>'linear-gradient('+c+','+c+')';
  const cell=(s,t)=>block('display:table-cell;min-width:0;vertical-align:middle;'+s,t);
  const table=(a,b,width='50%',extra='',first='')=>block('display:table;table-layout:fixed;width:100%;',cell('width:'+width+';'+first,a)+cell(extra,b));
  const small='font:bold 10px/1.5 Arial,sans-serif;letter-spacing:1.4px;';
  const wrap='word-break:keep-all;overflow-wrap:anywhere;';
  const graphic={
    play:'linear-gradient(155deg,transparent 68%,#577b8c 68.5%,#274962 83%,#162f45 83.5%),linear-gradient(32deg,#82adbc 24%,#c5e1dd 24.5%,#faf3cc)',
    netlog:'radial-gradient(circle at 15% 24%,#fff 0 2%,transparent 2.4%),radial-gradient(circle at 85% 60%,#fff 0 3%,transparent 3.5%),linear-gradient(145deg,#b8d4ff,#e6defc 50%,#f8cce1)',
    nova:'radial-gradient(circle at 72% 32%,#fff5d7 0%,#fff5d7 9%,transparent 9.4%),linear-gradient(160deg,transparent 59%,#935f43 59.5%,#bb7751 78%,#503d34 78.4%),linear-gradient(25deg,#a59769 29%,transparent 29.4%),linear-gradient(150deg,#bdbba3,#f6deb7 65%,#eeaf71)',
    post:'radial-gradient(ellipse at 50% 88%,transparent 81%,#f2deb1 82%),linear-gradient(180deg,#abcfd3,#f8eed7 63%,#458084 64%,#89b6a7)',
    disc:'radial-gradient(ellipse at 10% 60%,#f1fff17a,transparent 42%),linear-gradient(33deg,#a0b1ca 6%,#fbefdb,#c6dbde 40%,#faf7ff 55%,#a1bfd2 75%,#f8bfc9 92%)'
  };
  function contrast(hex){
    const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    return .2126*r+.7152*g+.0722*b<.179?'#ffffff':'#101018';
  }
  const serif="'Noto Serif KR','NanumMyeongjo',Georgia,serif";
  const fonts={
    sans:"Pretendard,'Noto Sans KR',sans-serif",krSans:"'Noto Sans KR',sans-serif",malgun:"'Malgun Gothic',sans-serif",serif,
    nanumGothic:"NanumGothic,'나눔고딕',sans-serif",nanumSquare:"NanumSquare,sans-serif",nanumRound:"NanumSquareRound,sans-serif",suit:'SUIT,sans-serif',nexon:"'NEXON Lv2 Gothic',sans-serif",
    nanumMj:"NanumMyeongjo,'나눔명조',serif",iropke:"'Iropke Batang',serif",batang:"Batang,serif",georgia:'Georgia,serif',times:"'Times New Roman',serif",
    bodoni:"'Bodoni MT','Bodoni 72',Georgia,serif",elephant:'Elephant,Georgia,serif',butler:'Butler,Georgia,serif',
    palace:"'Palace Script MT',cursive",kunstler:"'Kunstler Script',cursive",vladimir:"'Vladimir Script',cursive",edwardian:"'Edwardian Script ITC',cursive",freestyle:"'Freestyle Script',cursive",
    courier:"'Courier New',monospace",gulim:"GulimChe,monospace"
  };
  const fontFor=(key,base)=>Object.hasOwn(fonts,key)?fonts[key]:/^uni/.test(key)?"'Cambria Math','STIX Two Math',serif":base;
  function lettering(value,mode){
    const bases={uniItalic:[0x1d434,0x1d44e],uniScript:[0x1d49c,0x1d4b6],uniBold:[0x1d4d0,0x1d4ea]};
    if(!Object.hasOwn(bases,mode))return value;
    const exceptions=mode==='uniScript'?{B:'ℬ',E:'ℰ',F:'ℱ',H:'ℋ',I:'ℐ',L:'ℒ',M:'ℳ',R:'ℛ',e:'ℯ',g:'ℊ',o:'ℴ'}:mode==='uniItalic'?{h:'ℎ'}:{};
    return value.replace(/[A-Za-z]/g,ch=>{
      const lower=ch>='a';
      return exceptions[ch]||String.fromCodePoint(bases[mode][+lower]+ch.charCodeAt(0)-(lower?97:65));
    });
  }

  // Generate hard-edged pixel runs; the output needs neither an SVG nor a style sheet.
  function pixel(kind,color,angle=0,fill='middle',width=106){
    if(kind==='off'||!Object.hasOwn(settings.marks,kind))return '';
    const points=new Set(),size=45;
    function dot(x,y){
      x=Math.round(x+22-(y)*Math.tan(angle*Math.PI/180));y=Math.round(y+11);
      if(x>=0&&x<size&&y>=0&&y<23)points.add(y*size+x);
    }
    function line(x1,y1,x2,y2){
      const steps=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1);
      for(let i=0;i<=steps;i++)dot(x1+(x2-x1)*i/steps,y1+(y2-y1)*i/steps);
    }
    function ellipse(cx,cy,rx,ry,a=0){
      for(let t=0;t<Math.PI*2;t+=.04){
        const x=rx*Math.cos(t),y=ry*Math.sin(t);
        dot(cx+x*Math.cos(a)-y*Math.sin(a),cy+x*Math.sin(a)+y*Math.cos(a));
      }
    }
    const bits={
      star:['000010000','000111000','001111100','111111111','011111110','001111100','001101100','011000110','010000010'],
      heart:['011000110','111101111','111111111','111111111','011111110','001111100','000111000','000010000']
    };
    function motif(name,cx,cy,outline=false,scale=1){
      const rows=bits[name];
      rows.forEach((row,y)=>[...row].forEach((v,x)=>{
        if(v!=='1'||outline&&row[x-1]==='1'&&row[x+1]==='1'&&rows[y-1]?.[x]==='1'&&rows[y+1]?.[x]==='1')return;
        for(let j=0;j<scale;j++)for(let i=0;i<scale;i++)dot(cx+scale*(x-4)+i,cy+scale*(y-4)+j);
      }));
    }
    const spark=(x,y,s)=>{line(x-s,y,x+s,y);line(x,y-s,x,y+s);if(s>2)for(const dx of [-1,1])for(const dy of [-1,1])dot(x+dx,y+dy);};
    switch(kind){
      case 'stars':case 'hearts':
        for(const n of [-1,1,0])motif(kind==='stars'?'star':'heart',n*11,n?3:-3,fill==='outline'||fill===(n?'sides':'middle'));
        spark(-11,-6,1);spark(10,-5,1);break;
      case 'wings':
        motif('heart',0,3,true,2);
        for(const k of [-1,1])for(let j=0;j<4;j++){
          line(k*8,j*2,k*(17-j*2),j*2-5);line(k*(17-j*2),j*2-5,k*(15-j*2),j*2-1);
        }break;
      case 'orbit':ellipse(0,0,8,8);ellipse(0,0,17,4,-.32);spark(12,-6,2);spark(-12,-5,1);break;
      case 'comet':motif('star',8,-1);for(const j of [-3,0,3])line(-16+j,j+5,2,j-1);spark(-6,-5,2);break;
      case 'net':ellipse(0,0,12,9);ellipse(0,0,6,9);line(0,-9,0,9);line(-12,0,12,0);for(const j of [-4,4])line(-10,j,10,j);spark(14,-6,2);break;
      case 'rings':for(const k of [-1,1]){ellipse(k*6,0,8,8);ellipse(k*6,0,6,6);}break;
      case 'cross':for(const k of [-1,1])ellipse(0,0,14,4,k*.58);spark(0,0,2);break;
      case 'world':ellipse(-3,1,7,7);ellipse(0,0,16,6,.24);ellipse(12,-1,2,2);line(-7,0,2,3);spark(-12,-7,1);break;
      case 'halo':for(const j of [-1,1])ellipse(0,j-3,14,4);spark(10,-7,2);spark(0,5,3);break;
      case 'binary':spark(-8,0,6);spark(7,-4,4);spark(12,6,2);spark(0,5,2);dot(-1,-7);dot(-15,4);break;
      case 'checker':for(let y=-8;y<8;y++)for(let x=-16;x<16;x++)if((Math.floor((x+16)/4)+Math.floor((y+8)/4))%2===0)dot(x,y);break;
      case 'arrows':for(const k of [-11,0,11])for(let j=-2;j<=1;j++){line(k+j-4,-7,k+j+3,0);line(k+j+3,0,k+j-4,7);}break;
      case 'speed':for(let j=-2;j<=2;j++)for(const n of [-1,0,1])line(5*j+n-5,7,5*j+n+5,-7);break;
    }
    const layers=[],pct=x=>dec(100*x/size)+'%';
    for(let y=0;y<23;y++){
      const stops=[];let start=0,prev=false;
      for(let x=0;x<=size;x++){
        const on=x<size&&points.has(y*size+x);
        if(on!==prev||x===size){
          if(x>start)stops.push((prev?color:'transparent')+' '+pct(start)+' '+pct(x));
          start=x;prev=on;
        }
      }
      if(stops.length>1)layers.push('linear-gradient(90deg,'+stops.join(',')+') 0 '+dec(y*100/22)+'% / 100% 4.52% no-repeat');
    }
    return block('width:'+dec(width)+'px;max-width:100%;margin:auto;line-height:0;font-size:0;',block('padding-bottom:51.12%;height:0;background:'+layers.join(',')+';','&nbsp;'));
  }

  const local=u=>/^data:/i.test(u||'');
  function aspect(o,pic){
    const ratio=o.aspect==='custom'?o.aspectH/o.aspectW:o.aspect==='native'&&pic.iw&&pic.ih?pic.ih/pic.iw:o.aspect==='auto'?(+pic.h*2+78)/580:(Number(o.aspect)||100)/100;
    return bound(ratio,.08,6,1);
  }
  function pos(pic,ratio,zoom=100,fit='cover'){
    const wider=(pic.iw&&pic.ih)?pic.iw/pic.ih>1/ratio:ratio>=1;
    const side=fit==='contain'?!wider:wider;
    const size=zoom===100?fit:side?'auto '+zoom+'%':zoom+'% auto';
    return bound(pic.x,0,100,50)+'% '+bound(pic.y,0,100,50)+'% / '+size+' no-repeat';
  }
  function surface(ctx,pic,placeholder,ratio,zoom=100,fit='cover'){
    if(!pic.img)return ctx.c.ph===false?'':'background:'+placeholder+';';
    return ctx.background(pic.img,pos(pic,ratio,zoom,fit));
  }
  const artImage=(src,kind,alt='',face='')=>`<img data-pm-art="${kind}" data-pm-face="${e(face)}" src="${e(src)}" class="fr-fic fr-dii" alt="${e(alt)}" style="display:block;width:100%;height:auto;max-width:100%;margin:0;">`;
  function resized(inner,width){
    return block('width:'+width+'%;max-width:100%;margin:0 auto;',inner);
  }
  function blank(ratio,style=''){
    return block('height:0;font-size:0;line-height:0;padding-bottom:'+dec(ratio*100)+'%;'+style,'&nbsp;');
  }
  const attrs=(ctx,opt)=>({img:ctx.aux||'',x:opt.extraX,y:opt.extraY,iw:ctx.auxWidth,ih:ctx.auxHeight});
  function photo(ctx,o,style='',shade=0,kind='photo'){
    const r=aspect(o,ctx.c),width=o.photoWidth;
    if(ctx.rich&&local(ctx.c.img))return resized(block(style,artImage(ctx.c.img,kind)),width);
    const bg=surface(ctx,ctx.c,graphic[ctx.id],r,o.photoZoom,o.photoFit);
    return resized(block(style+bg+ctx.blend,ctx.over+blank(r,shade?'background:'+solid('rgba(0,0,0,'+shade+')')+';':'')+ctx.under),width);
  }
  // A single layout calculation is used for inline type and the file-only PNG copy.
  function typePlan(raw,o,family){
    const face=fontFor(o.font,family), canvas=document.createElement('canvas'),pen=canvas.getContext('2d');
    const rows=String(raw||'').replace(/\u200d/g,'').split(/\r?\n/).map((t,i)=>{
      const italic=o.alternating&&i%2===1;
      const value=lettering(t.trim(),o.font);
      pen.font=(italic?'italic ':'')+'900 100px '+face;
      const m=pen.measureText(value);
      const box=Math.max(m.width,(m.actualBoundingBoxLeft||0)+(m.actualBoundingBoxRight||0))/100;
      return {value,italic,ems:Math.max(.8,box+.09)};
    });
    const width=rows.reduce((w,r)=>Math.max(w,r.ems),1);
    const max=Math.min(.96,o.weight/108);
    let h=0;
    for(const row of rows){
      row.size=Math.min(.46,max/(o.fitLines==='same'||!row.value?width:row.ems));
      row.y=h;h+=row.size*o.leading;
    }
    const pad=.03+Math.max(rows[0].size,rows.at(-1).size)*(.1+Math.max(0,1-o.leading)/2);
    return {face,rows,h:h+2*pad,pad};
  }
  function typeRows(plan,o,factor){
    return plan.rows.map(row=>{
      const v=dec(row.size*100*factor);
      return block('font-size:min('+dec(v*6.35)+'px,'+dec(v*.82)+'vw);font-size:'+v+'cqw;line-height:'+o.leading+
        ';font-family:'+plan.face+';font-weight:900;'+(row.italic?'font-style:italic;':'')+'letter-spacing:0;white-space:nowrap;',e(row.value)||'&nbsp;');
    }).join('');
  }
  function visual(ctx,o,parts){
    const {c,acc,s,pa,ink,font,rich}=ctx,{bar,tag}=parts;
    const tint=o.useAccent?acc:o.ink,header=bar(ctx.left,ctx.right,'padding:7px 0;border-bottom:1px solid '+acc+';');
    const rim=o.frameCover?'border:1px solid '+tint+';':'';
    const r=aspect(o,c),title=String(s.cover.title||''),plan=typePlan(title,o,font);
    const badge=block('font:italic bold clamp(12px,3.6vw,21px)/1.33 Georgia,serif;color:'+acc+';word-break:normal;',e(o.date));
    const footer=bar(e(o.issue),e(o.by),'border-bottom:1px solid '+acc+';padding:9px 0;margin-bottom:10px;');
    let head=o.date?block('text-align:right;margin:9px 0;',badge):'';
    let body='';
    if(!o.showCover){return header+tag+head+footer+ctx.lines;}
    if(o.layout==='journal'){
      head=table(block('padding:16px 8px 16px 0;',tag),badge,'62%','text-align:right;');
      if(o.aspect==='auto'&&o.photoWidth===100&&o.photoZoom===100&&o.photoFit==='cover')
        body=parts.panel('',graphic.nova,rim);
      else body=photo(ctx,o,rim);
    }else if(o.layout==='photo'||!title.trim()){
      body=photo(ctx,o,rim);
    }else if(o.layout==='clip'){
      const flat=o.tone==='잉크 단색',colour=o.tone==='사진 + 잉크'?colors(tint,.40):'transparent';
      if(local(c.img)&&rich&&!flat)body=block(rim,artImage(c.img,'lettering',title,font));
      else{
        const fill=flat?'color:'+tint+';':surface(ctx,c,graphic.nova,plan.h,o.zoom)+
          'background-color:'+tint+';background-clip:text;color:'+colour+';';
        body=block('container-type:inline-size;text-align:center;'+rim,block(fill+'padding:'+dec(plan.pad*100)+'% 0;',typeRows(plan,o,1)));
      }
    }else{
      if(local(c.img)&&rich)body=resized(block(rim,artImage(c.img,'over',title,font)),o.photoWidth);
      else{
        const k=Math.min(.92,.8*r/plan.h),space=Math.max(0,r-plan.h*k);
        const y=o.placement==='top'?.09:o.placement==='bottom'?.91:.5;
        const over=block('padding:'+dec(100*(space*y+plan.pad*k))+'% 0 '+dec(100*(space*(1-y)+plan.pad*k))+
          '%;text-align:center;color:'+o.titleInk+';background:'+solid('rgba(0,0,0,'+o.shade/100+')')+';',typeRows(plan,o,k));
        body=resized(block('container-type:inline-size;background-color:'+ink+';'+rim+surface(ctx,c,graphic.nova,r,o.photoZoom,o.photoFit)+ctx.blend,ctx.over+over+ctx.under),o.photoWidth);
      }
    }
    return header+head+body+footer+ctx.lines;
  }
  function disc(ctx,o){
    const p=o.same?{...ctx.c,x:o.extraX,y:o.extraY}:attrs(ctx,o);
    const {pa,ink,acc}=ctx;
    const face=surface(ctx,p,graphic.disc,1,o.extraZoom);
    const shine=o.shine?'linear-gradient(122deg,transparent 25%,#ffffff73 38%,#ffffff18 47%,transparent 54%,#ffffff50 71%,transparent 80%),':'';
    const center=`radial-gradient(circle,${pa} 0% 8%,${ink} 8.5% 9%,#d4dddf 9.3% 13%,${acc} 13.5% 14%,transparent 14.5% 65%,#f0f6f940 65.4% 66%,transparent 66.4%)`;
    const css='border-radius:50%;';
    const inner=ctx.rich&&local(p.img)?artImage(p.img,'disc','CD'):blank(1,css+'background:'+shine+center+';');
    const base=o.stacked?'margin:0 auto;width:100%;':'margin:10px auto;width:95%;max-width:204px;';
    return block(base+'box-sizing:border-box;border:1px solid '+ink+';'+css+(o.shadow?'box-shadow:2px 6px 11px #17293840;':'')+
      (ctx.rich&&local(p.img)?'':face),inner);
  }

  // Use two inline boxes in source order, without relying on a positioned or grid layer.
  function overlap(back,front,style=''){
    const align='display:inline-block;vertical-align:middle;width:100%;';
    return block('font-size:0;line-height:0;'+style,
      block(align,back)+block(align+'margin-left:-100%;font-size:14px;line-height:1.4;',front));
  }
  function jacket(ctx,o){
    const {c,acc,rich}=ctx;
    const rim='border:1px solid '+acc+';background-color:'+ctx.pa+';'+(o.shadow?'box-shadow:2px 5px 9px #14263746;':'');
    const pic=rich&&local(c.img)?artImage(c.img,'jacket','재킷'):ctx.over+blank(1)+ctx.under;
    return block('display:inline-block;vertical-align:middle;width:57%;box-sizing:border-box;margin-left:-100%;'+rim+(rich&&local(c.img)?'':surface(ctx,c,graphic.play,1,c.zoom)+ctx.blend),pic);
  }
  function vertical(poem,o,acc){
    if(!poem.trim())return '';
    const words=poem.split(/\r?\n/);
    if(o.columnDir==='rtl'||o.columnDir==='auto'&&/[ぁ-ゟ゠-ヿ]/.test(poem))words.reverse();
    return block('text-align:center;color:'+acc+';line-height:1.1;font-size:'+o.poemPx+'px;',
      words.map(line=>span('display:inline-block;vertical-align:top;min-width:1em;margin:0 2px;line-height:1.2;',
        [...line].map(v=>v===' '?'&nbsp;':e(v)).join('<br>'))).join(''));
  }
  function album(ctx,o,parts){
    const {bar,panel,edge,tag}=parts;
    const {acc,pa,accent,ht,font}=ctx;
    const min=Math.min(o.titleMin,o.titlePx);
    const albumName=ht(safeText(lettering(String(ctx.s.cover.title||''),o.titleShape)),o.titlePx,
      'font-family:'+fontFor(o.titleShape,font)+';font-weight:800;letter-spacing:-.04em;line-height:1.2;font-size:clamp('+min+'px,'+dec(o.titlePx/6.3)+'vw,'+o.titlePx+'px);'+wrap,'title');
    const note=vertical(o.poem,o,acc);
    let art='';
    if(o.showCover){
      if(o.stacked){
        const cd=block('display:inline-block;vertical-align:middle;width:55%;margin-left:45%;',disc(ctx,o));
        const stack=block('font-size:0;line-height:0;max-width:530px;margin:auto;',cd+jacket(ctx,o));
        const headline=block('padding:5px 0 14px;'+small+'color:'+acc+';',table(albumName,span('font-family:Georgia,serif;font-style:italic;',e(o.issue)),'78%','text-align:right;'));
        art=headline+block('padding:'+o.heroGap+'% 1% 8px;',note?table(note,stack,'19%','','padding-right:1%;'):stack);
      }else{
        const sleeve=panel(albumName,graphic.play,'border:'+edge+';'+(o.shadow?'box-shadow:2px 5px 9px #14263733;':''));
        const side=disc(ctx,o)+block(small+'text-align:center;color:'+acc+';',e(o.issue));
        const section=table(sleeve,side,'57%','padding:0 2%;border-right:'+edge+';background:linear-gradient(115deg,'+pa+','+accent+');');
        art=block('padding-top:'+o.heroGap+'%;',note?table(note,section,'14%','','padding-right:1%;'):section);
      }
    }else art=albumName+note;
    return block('padding:0 '+o.outer+'%;',
       bar(ctx.left,o.showRunning?ctx.right:'','border-top:3px solid '+acc+';padding:7px 0;')+art+
       bar(e(o.by),e(o.date),'border-bottom:'+edge+';padding:9px 0;margin-bottom:9px;')+ctx.lines);
  }
  function albumNote(ctx,o){
    let out='';
    if(o.description.trim())out+=block('padding:16px 0;'+wrap,block(small+'margin-bottom:7px;color:'+ctx.acc+';','ABOUT THE ALBUM')+
      block('font-size:14px;line-height:1.85;color:'+ctx.ink+';white-space:pre-wrap;',e(o.description)));
    const video=settings.videoId(o.video);
    if(o.showMusic&&video){
      const address='https://www.youtube.com/watch?v='+video;
      if(ctx.rich)out+=`<a href="${address}" rel="noopener noreferrer">YouTube에서 영상 보기</a>`;
      else if(ctx.publish&&!ctx.preview){
        out+=`<iframe width="480" height="270" loading="lazy" title="앨범 영상" referrerpolicy="strict-origin-when-cross-origin" style="display:block;width:100%;max-width:480px;margin:10px auto;border:0;" src="https://www.youtube.com/embed/${video}" allowfullscreen></iframe>`;
      }else out+=block(small+'padding:12px;background:'+solid(ctx.acc)+';text-align:center;color:'+contrast(ctx.acc)+';','▶ &nbsp; YOUTUBE · '+video);
    }
    return out?block('padding:0 18px 14px;',out):'';
  }
  function windowArt(ctx,o,parts){
    const {bar,panel}=parts;
    const legacy=!o.floating&&o.titlePx===26&&o.titleMin===17;
    const titleCSS='font-family:'+ctx.font+';font-weight:800;line-height:1.35;letter-spacing:-.04em;'+wrap+
      'font-size:clamp('+o.titleMin+'px,'+dec(o.titlePx/6.3)+'vw,'+o.titlePx+'px);';
    const tag=legacy?parts.tag:ctx.ht(ctx.title.replace(/\r?\n/g,'<br>'),o.titlePx,titleCSS,'title');
    const note=o.description.trim()?block('padding:8px 6px 0;font-size:'+o.poemPx+'px;line-height:1.65;color:'+ctx.ink+';',safeText(o.description)):'';
    const inset=body=>o.outer?block('padding:0 '+o.outer+'%;',body):body;
    const a=o.barAuto?ctx.acc:o.barStart, b=o.barFade?o.barEnd:a, on=contrast(a);
    const top=block(small+'padding:7px 6px;color:'+on+';letter-spacing:1px;background:linear-gradient(90deg,'+a+','+b+');',
      table(span('background:'+solid(a)+';padding:1px 3px;','✧ &nbsp;'+e(o.issue)),span('color:'+contrast(b)+';background:'+solid(b)+';padding:1px 2px;','_ &nbsp; □ &nbsp; ×'),'67%','text-align:right;'));
    const tile='background:linear-gradient(45deg,'+a+'24 25%,transparent 25% 75%,'+a+'24 75%) 0 0 / 12px 12px,linear-gradient(45deg,'+a+'24 25%,transparent 25% 75%,'+a+'24 75%) 6px 6px / 12px 12px;';
    const art=pixel(o.ornament,o.ornAuto?a:o.ornColor,o.tilts[o.ornament],o[o.ornament+'Fill'],o.ornSize*1.22);
    const liner=o.shine?'background:repeating-linear-gradient(0deg,transparent 0 2px,#18182724 2px 3px);':'';
    const title=block('line-height:1.3;'+(o.dots?'text-shadow:1px 1px 0 #ffffff80;':''),tag);
    if(o.showCover&&o.floating){
      const alt=o.artChoice==='alt',pic=alt?attrs(ctx,o):ctx.c;
      const zoom=alt?o.extraZoom:pic.zoom;
      const skin=surface(ctx,pic,graphic.netlog,.78,zoom);
      const face=ctx.rich&&local(pic.img)?overlap(artImage(pic.img,'desktop','그림 창'),blank(.78,liner)):
        block(skin+ctx.blend,ctx.over+blank(.78,liner)+ctx.under);
      const window=block('border:2px solid '+ctx.acc+';padding:3px;background:'+solid(ctx.pa)+';',top+block('border:2px inset '+ctx.accent+';',face));
      const gutter=Math.min(43,Math.max(26,o.ornSize*.27));
      const upper=art?table(window,art,dec(100-gutter)+'%','vertical-align:top;padding:6% 1% 0;'):resized(window,86);
      const dots='background:radial-gradient(circle,'+ctx.acc+'64 .85px,transparent 1px) 0 0 / 4px 4px,'+solid(ctx.pa)+';';
      const trim=o.shadow?'box-shadow:4px 4px 0 '+ctx.acc+';':'';
      const banner=bar(ctx.left,o.showRunning?ctx.right:'','padding:6px 9px;background:'+solid(ctx.accent)+';');
      const label=block('text-align:center;padding:8px 6px;font-family:monospace;'+(o.dots?'border-bottom:2px dotted '+ctx.acc+';':''),title);
      const body=block('padding:4px;border:2px solid '+ctx.acc+';background:'+solid(ctx.pa)+';'+trim,banner+
        table(' ',block('padding:6px 7px;',label+block('padding:6px 0;',ctx.lines+note)),'6%','',o.dots?dots:tile)+
        bar('● &nbsp;'+e(o.by),e(o.date),'padding:5px;border:'+parts.edge+';'));
      return inset(block('padding:4px 6px 6px 2px;'+(o.dots?tile:''),upper+block('display:inline-block;vertical-align:top;width:79%;margin:-12% 0 0 21%;',body)));
    }
    let pane='';
    if(o.showCover){
      const pic=o.artChoice==='alt'?attrs(ctx,o):ctx.c;
      const aux=o.artChoice==='alt'?surface(ctx,pic,graphic.netlog,.92,o.extraZoom)+ctx.blend:null;
      const face=panel(title,graphic.netlog,'border:2px inset '+ctx.accent+';',aux,liner);
      pane=art?table(face,art,dec(100-Math.min(42,Math.max(18,o.ornSize*.26)))+'%','padding:6px;'+(o.dots?tile:'')):face;
    }else pane=title;
    return inset(block('padding:4px;border:2px solid '+ctx.acc+';background:'+solid(ctx.pa)+';'+(o.shadow?'box-shadow:4px 4px 0 '+ctx.acc+';':''),
      top+bar(ctx.left,o.showRunning?ctx.right:'','padding:7px;'+(o.dots?tile:''))+pane+ctx.lines+note+
      bar('● &nbsp;'+e(o.by),e(o.date),'margin-top:5px;padding:4px 7px;border:'+parts.edge+';')));
  }

  function stamp(ctx,o){
    if(o.stampStyle==='none'||o.cardMode==='one')return '';
    const {acc,c,rich}=ctx;
    const p=o.stampStyle==='photo'?{...c,x:o.extraX,y:o.extraY}:attrs(ctx,o);
    const empty=o.stampStyle==='blank'||!p.img;
    const face=empty?block('padding:12px 2px;'+small+'text-align:center;color:'+acc+';',span('font-size:20px;','✷')+'<br>'+e(o.cardMode==='studio'&&o.date||'POST')):
      rich&&local(p.img)?artImage(p.img,'stamp','우표'):blank(1.25,surface(ctx,p,graphic.post,1.25,o.extraZoom));
    const fine=o.stampEdge==='fine',bold=o.stampEdge==='bold',d=fine?5:bold?12:8,t=fine?1.5:bold?3.7:2.5;
    // A perforation strip for each edge keeps the corners transparent on any paper.
    const border=side=>{
      const hor=side>=2;
      const at=['left','right','top','bottom'][side];
      const size=hor?d+'px 100%':'100% '+d+'px';
      return 'background:radial-gradient(circle at '+at+',transparent '+t+'px,#fff '+(t+.35)+'px) 0 0 / '+size+' repeat;';
    };
    const card=block('padding:4px;background:'+solid('#fff')+';',block('border:1px solid '+acc+';line-height:1;',face));
    let inner;
    if(o.stampEdge==='paper'||o.stampEdge==='double'){
      inner=block('padding:2px;background:'+solid('#fff')+';border:'+(o.stampEdge==='double'?'3px double '+acc:'1px solid #e3dfd6')+';',card);
    }else{
      const sz=Math.ceil(t+1)+'px',cols='width:'+sz+';line-height:0;font-size:0;';
      inner=block('height:'+sz+';margin:0 '+sz+';'+border(2))+
        block('display:table;table-layout:fixed;width:100%;',cell(cols+border(0),'&nbsp;')+cell('',card)+cell(cols+border(1),'&nbsp;'))+
        block('height:'+sz+';margin:0 '+sz+';'+border(3));
    }
    return block('width:87px;max-width:100%;margin:0 0 0 auto;',inner);
  }
  function postalFont(o,base){
    if(o.cardType.startsWith('f:'))return fontFor(o.cardType.slice(2),base);
    return {classic:serif,modern:fonts.sans,hand:"'Segoe Print','Nanum Pen Script',cursive",old:fonts.courier,plain:base}[o.cardType]||base;
  }
  const field=(o,k,base,value,css='')=>span('font-family:'+fontFor(o[k],base)+';'+css,safeText(lettering(value||'',o[k])));
  function post(ctx,o,parts){
    const {s,acc,ink,pa,pb,c,rich}=ctx;
    const one=o.cardMode==='one',classic=o.cardMode==='studio';
    const main=one?o.overInk:o.useBodyInk?ink:o.cardInk,mark=one?o.overInk:acc,base=postalFont(o,ctx.font);
    const shadow=o.cardShadow?'box-shadow:0 3px 7px #34201b24;':'';
    const form='color:'+main+';font-family:'+base+';line-height:1.65;'+wrap;
    const stripe=block('height:5px;background:repeating-linear-gradient(125deg,'+acc+' 0 14px,'+pa+' 14px 25px,#38627c 25px 39px,'+pa+' 39px 50px);');
    const title=field(o,'fHead',base,s.cover.title,'font-size:clamp(19px,4vw,30px);letter-spacing:-.025em;line-height:1.3;font-weight:bold;');

    const profiles=[],meta=[];
    for(const row of ctx.rows){
      if(ctx.profiles.has(row)||row.pmPerson==='character'||row.pmPerson==='persona')profiles.push(row);
      else meta.push(row);
    }
    const style=o.postStyle;
    const script=['script','duet'].includes(style),italic=['italic','duet'].includes(style);
    const label=(word)=>field(o,'fHead',base,o.fHead==='base'&&script?lettering(word,'uniScript'):word,
      'color:'+mark+';font-size:'+(script?20:15)+'px;'+(style==='postal'||italic?'font-style:italic;':''));
    const nameStyle='font-weight:bold;font-size:14px;'+(italic?'font-style:italic;':'');
    const rule=(!one||o.overLine?'border-bottom:1px dotted '+mark+';':'');
    const lead=(key,value)=>block('padding:6px 0 2px;'+rule,label(key)+' &nbsp; '+field(o,'fName',base,value,nameStyle));
    const postmark=stamp(ctx,o),hasRole=(role,value)=>!classic&&profiles.some(r=>r.pmPerson===role&&r.v===value);
    const address=(hasRole('persona',o.issue)?'':lead('To',o.issue))+(hasRole('character',o.by)?'':lead('From',o.by));
    const heading=parts.bar(ctx.left,ctx.right,'padding:8px 0;');
    if(!o.showCover)return heading+parts.tag+ctx.lines;
    const edge='border:5px solid #fff;'+shadow;
    if(classic){
      const send=postmark?table(address,postmark,'66%','text-align:right;padding:4px 0 4px 8px;'):address;
      return stripe+heading+parts.panel(parts.tag,graphic.post,edge)+block(form+'padding:12px 0;',send)+ctx.lines;
    }
    const people=profiles.map(row=>{
      const profile=ctx.profiles.get(row);
      const sub=row.sub?field(o,'fSub',base,row.sub,'font-size:11px;font-style:italic;'):'';
      const role=label(row.k);
      const details=profile?.desc?block('margin:4px 0;font-family:'+fontFor(o.fDesc,base)+';font-size:13px;line-height:1.65;',profile.desc):'';
      return block('margin:9px 0 14px;',block('margin-bottom:5px;'+rule,role+(sub?' &nbsp; '+sub:''))+
        (profile?.pic?block('margin:6px 0;',profile.pic):'')+field(o,'fName',base,row.v,nameStyle)+details);
    }).join('');
    const reverse=one&&o.overGap?block('width:44%;max-width:86px;margin-left:auto;',blank(1.25)):postmark;
    const dataLine=(key,value,k='fVal')=>block('padding:6px 0 4px;'+rule,
      (key?block('font-size:11px;color:'+mark+';',field(o,'fKey',base,key,'font-weight:bold;')):'')+field(o,k,base,value,'font-size:13px;'));
    const info=(meta.length?block('margin-top:12px;color:'+mark+';font-size:13px;font-weight:700;letter-spacing:.06em;',field(o,'fInfo',base,s.infoTitle||'INFO')):'')+
      (o.date?dataLine(o.dateLabel,o.date,'fDate'):'')+meta.map(r=>dataLine(r.k,r.v)).join('');
    const left=people+address,right=reverse+info;
    const split=right&&left?table(left,right,'55%','vertical-align:top;padding-left:6%;'+(!one||o.overLine?'border-left:1px solid '+mark+'66;':''),'padding-right:6%;vertical-align:top;'):left+right;
    const sub=field(o,'fSub',base,s.cover.lines||'','font-size:12px;');
    const text=block(form+'padding:5% 6%;'+(one?'text-shadow:0 1px 4px #0004;':''),
      (s.cover.title||s.cover.lines?block('text-align:center;padding:2px 0 5%;',title+(s.cover.lines?block('margin-top:6px;',sub):'')):'')+split);
    if(!one){
      const back=block('border:1px solid '+colors(acc,.35)+';background:linear-gradient(135deg,'+pa+','+pb+');'+shadow,stripe+text);
      return heading+photo(ctx,o,edge)+resized(block('margin-top:15px;',back),o.photoWidth);
    }
    const r=aspect(o,c),live=rich&&local(c.img);
    const cover=live?artImage(c.img,'card'):blank(r);
    const skin=live?'':surface(ctx,c,graphic.post,r,o.photoZoom,o.photoFit)+ctx.blend;
    const shade='background:'+solid('rgba(0,0,0,'+o.overShade/100+')')+';';
    const sheet=overlap(cover,ctx.over+overlap(blank(r),text,shade)+ctx.under,'background-color:'+ink+';'+skin+shadow);
    return stripe+heading+resized(sheet,o.photoWidth);
  }
  function hero(id,ctx){
    const {s,c,acc,ink,pa,pb,font,title,bg,over,under,h,pad,ht}=ctx;
    const o=settings.normalize(id,s.editions?.[id]);
    if(!o)return '';
    const edge='1px solid '+acc;
    const bar=(a,b,css='')=>block(small+'color:'+acc+';'+css,table(a,b,'54%','text-align:right;'));
    const tag=ht(title.replace(/\r?\n/g,'<br>'),id==='nova'?35:26,'font-family:'+font+';font-weight:800;letter-spacing:-1.1px;line-height:1.35;'+wrap,'title');
    const panel=(inner,back,extra='',skin=null,liner='')=>{
      const fill=skin??(c.img?bg:c.ph===false?'':'background:'+back+';');
      const text=block('padding:'+h+' 10px;text-align:center;line-height:1.4;'+liner,inner||'&nbsp;');
      const alt=id==='netlog'&&o.artChoice==='alt',pic=alt?attrs(ctx,o):c;
      if(ctx.rich&&local(pic.img)){
        const caption=block('padding:6px 10px;text-align:center;line-height:1.4;',inner||'&nbsp;');
        return overlap(artImage(pic.img,'panel'),over+overlap(blank(panelRatio(id,c,o)),caption,liner)+under,extra);
      }
      return block(fill+extra,over+text+under);
    };
    const art={play:album,netlog:windowArt,nova:visual,post}[id](ctx,o,{edge,bar,tag,panel});
    return block('padding:'+pad+';'+wrap+'color:'+ink+';background:linear-gradient(180deg,'+pa+','+pb+');',art+(id==='play'?albumNote(ctx,o):''));
  }
  function divider(o,acc,attrs){
    const label=({diamond:'✦',plus:'＋　＋　＋',space:'',custom:o.ornament})[o.dividerType];
    return '<div'+attrs+' style="text-align:center;letter-spacing:1px;line-height:1.5;padding:12px 2px;color:'+acc+';">'+(safeText(label)||'&nbsp;')+'</div>';
  }
  function letter(o,ctx,content){
    const {acc,font,date}=ctx;
    const base=postalFont(o,font),leaf='color:'+acc+';line-height:1.7;font-size:13px;';
    if(o.stationery){
      const written=o.written?safeText(o.written):date||safeText(o.date);
      const place=field(o,'fPlace',base,o.origin),day=o.recordDate&&written?span('font-family:'+fontFor(o.fDate,base)+';',written):'';
      const top=o.origin||day?block(leaf+'padding-top:12px;',table(place,day,'55%','text-align:right;')):'';
      const mark=o.signoff?block(leaf+'font-size:16px;font-family:'+fontFor(o.fPlace,base)+';text-align:right;padding:0 2px 16px;'+(['italic','duet'].includes(o.postStyle)?'font-style:italic;':''),
        safeText(lettering(o.signoff,['script','duet'].includes(o.postStyle)?'uniScript':'normal'))):'';
      content=top+content+mark;
    }
    return resized(content,o.bodyWidth);
  }

  // Render local photo crops as actual clipboard images. Only the generated, fixed kinds are accepted.
  function panelRatio(id,c,o){
    const w=id==='play'?(o.poem.trim()?318:380):id==='netlog'?(o.ornament==='off'?640:480):680;
    return bound((c.h*2+(id==='nova'?18:36))/w,.08,3,.55);
  }
  function richFrame(kind,log,face){
    const id=log.preset.edition,s=log.simpleLog;
    if(!s||!['jacket','desktop','panel','disc','stamp','photo','card','lettering','over'].includes(kind))return null;
    const o=settings.normalize(id,s.editions?.[id]);
    if(!o)return null;
    const art=kind,disc=art==='disc',stamp=art==='stamp',aux=disc||stamp,clip=art==='lettering';
    const panel=art==='panel',desktop=art==='desktop',jacket=art==='jacket',other=aux||(desktop||panel)&&o.artChoice==='alt';
    const c=s.cover,pic=c.pick&&s.images.find(x=>x.name===c.pick);
    const plan=clip||art==='over'?typePlan(log.title,o,face||serif):null;
    const r=panel?panelRatio(id,c,o):desktop?.78:jacket||disc?1:stamp?1.25:clip?plan.h:aspect(o,{...c,iw:pic?.w||c.iw,ih:pic?.h||c.ih});
    const w=disc?340:stamp?208:640;
    if(r>14||!Number.isFinite(r))throw Error('제목이 그림 한 장에 들어가기에는 너무 길어요. 줄 수를 줄이거나 사진을 게시 주소로 연결하세요.');
    const st=s.style,acc=st.acc,ink=o.useAccent?acc:o.ink;
    const native=!aux&&!desktop&&!jacket&&!panel&&!clip&&o.aspect==='native';
    // Card and panel overlays remain editable HTML; only bake the photo's colour blend.
    const blendOnly={blend:c.adj?.blend,blendC:c.adj?.blendC};
    const adjust=aux||clip?null:panel||art==='card'?blendOnly:c.adj;
    return {art,w,h:w*r,r,native,plan,ink,fg:o.titleInk,styleInk:st.ink,shade:art==='over'?o.shade/100:0,
      add:clip&&o.tone==='사진 + 잉크',shine:o.shine,leading:o.leading,place:o.placement,
      paper:st.bgMode==='solid'?st.solidBg:st.paperA,acc,adjust,
      x:bound(other?o.extraX:c.x,0,100,50)/100,y:bound(other?o.extraY:c.y,0,100,50)/100,
      zoom:(other?o.extraZoom:desktop||jacket||panel?bound(c.zoom,100,350,100):clip?o.zoom:o.photoZoom)/100,contain:!aux&&!clip&&o.photoFit==='contain'};
  }
  function paint(p,im,w,h,f){
    const {art,plan}=f,iw=im.naturalWidth,ih=im.naturalHeight;
    const fit=(f.contain?Math.min:Math.max)(w/iw,h/ih)*f.zoom;
    function fill(color){
      p.fillStyle=color;p.fillRect(0,0,w,h);
    }
    function circle(r,color){
      p.beginPath();p.arc(w/2,h/2,w*r,0,Math.PI*2);
      if(color){p.fillStyle=color;p.fill();}else p.clip();
    }
    if(art==='disc')circle(.5);
    if(art==='lettering')fill(f.ink);
    if(art==='over')fill(f.styleInk);
    const a=f.adjust;
    if(a&&['multiply','screen','overlay','soft-light','color','luminosity'].includes(a.blend)){
      fill(/^#[0-9a-f]{6}$/i.test(a.blendC)?a.blendC:'#ff8a65');p.globalCompositeOperation=a.blend;
    }
    p.drawImage(im,(w-iw*fit)*f.x,(h-ih*fit)*f.y,iw*fit,ih*fit);
    p.globalCompositeOperation='source-over';
    if(a){
      if(a.bright)fill(colors(a.bright>0?'#ffffff':'#000000',Math.abs(a.bright)/100));
      if(a.tintOn&&a.tintA)fill(colors(a.tint,a.tintA/100));
      if(a.gradOn&&(a.g1a||a.g2a)){
        const from={'to top':[0,h,0,0],'to left':[w,0,0,0],'to right':[0,0,w,0],'135deg':[0,0,w,h],'45deg':[0,h,w,0]};
        const g=p.createLinearGradient(...(Object.hasOwn(from,a.gradDir)?from[a.gradDir]:[0,0,0,h]));
        g.addColorStop(0,colors(a.g1,a.g1a/100));g.addColorStop(1,colors(a.g2,a.g2a/100));fill(g);
      }
    }
    if(art==='disc'){
      const rim=p.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.5);
      for(const [at,color] of [[0,'transparent'],[.91,'transparent'],[.922,'#fafaff54'],[.944,'transparent'],[1,'#1118271c']])rim.addColorStop(at,color);
      fill(rim);
      for(const [r,color] of [[.1,f.acc],[.094,'#d4dddf'],[.065,f.styleInk],[.056,f.paper]])circle(r,color);
      if(f.shine){
        const light=p.createLinearGradient(0,0,w,h*.625);
        for(const [at,v] of [[.25,0],[.38,.45],[.47,.095],[.54,0],[.71,.31],[.8,0]])light.addColorStop(at,'rgba(255,255,255,'+v+')');
        fill(light);
      }
    }
    if(!plan)return;
    const clip=art==='lettering',k=clip?1:Math.min(.92,.8*f.r/plan.h);
    const shift=clip?0:Math.max(0,h-plan.h*w*k)*(f.place==='top'?.09:f.place==='bottom'?.91:.5);
    if(f.shade)fill('rgba(0,0,0,'+f.shade+')');
    if(f.add)fill(colors(f.ink,.40));
    const mask=document.createElement('canvas');
    mask.width=w;mask.height=h;
    const t=mask.getContext('2d');t.textAlign='center';t.textBaseline='middle';t.fillStyle=clip?'#fff':f.fg;
    for(const row of plan.rows){
      const size=row.size*w*k;
      t.font=(row.italic?'italic ':'')+'900 '+size+'px '+plan.face;
      t.fillText(row.value,w/2,shift+w*k*(plan.pad+row.y)+size*f.leading/2,w*.985);
    }
    if(clip)p.globalCompositeOperation='destination-in';
    p.drawImage(mask,0,0);p.globalCompositeOperation='source-over';
    mask.width=mask.height=1;
  }
  return {hero,pixel,letter,divider,richFrame,paint};
})();
