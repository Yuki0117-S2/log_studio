// Rich clipboard for normal-mode pasting. Never upload or fetch a picture here.
window.PMRich=(()=>{
  'use strict';
  const local=u=>/^data:/i.test(u||'');
  const maxBytes=24*1024*1024;
  const fileError=()=>Error('그림 파일을 안전하게 읽지 못했어요. PNG·JPEG·정지 GIF·WebP를 확인해 주세요.');
  function bytes(src){
    if(src.length>maxBytes)throw Error('개별 그림이 너무 커요. 파일을 줄이거나 게시 주소를 사용하세요.');
    try{
      const body=atob(src.slice(src.indexOf(',')+1));
      return Uint8Array.from(body,x=>x.charCodeAt(0));
    }catch{throw fileError();}
  }
  function inspect(a){
    const view=new DataView(a.buffer,a.byteOffset,a.length);
    const str=(at,k=4)=>String.fromCharCode(...a.subarray(at,at+k));
    const size=(w,h)=>{if(!(w>0&&h>0)||w*h>36000000||w>16384||h>16384)throw Error('그림의 해상도가 너무 커요. 줄인 파일이나 게시 주소를 사용하세요.');};
    const moving=()=>{throw Error('움직이는 그림은 원본 동작을 지키기 위해 복사하지 않았어요. 해당 그림에 게시 주소를 먼저 연결하세요.');};
    if(a.length<14)throw fileError();
    if(str(0,8)==='\x89PNG\r\n\x1a\n'){
      if(a.length<33||str(12)!=='IHDR')throw fileError();
      size(view.getUint32(16),view.getUint32(20));
      for(let i=8;i+12<=a.length;){
        const tag=str(i+4);
        if(tag==='acTL'||tag==='fcTL'||tag==='fdAT')moving();
        if(tag==='IEND')return 'image/png';
        i+=12+view.getUint32(i);
      }
    }else if(str(0,3)==='GIF'){
      size(view.getUint16(6,true),view.getUint16(8,true));
      const colors=flag=>flag&128?3*(2<<(flag&7)):0;
      let i=13+colors(a[10]),frames=0;
      while(i<a.length){
        const flag=a[i++];
        if(flag===59&&frames===1)return 'image/gif';
        if(flag===33)i++;
        else if(flag===44){
          if(++frames>1)moving();
          i+=9+colors(a[i+8])+1;
        }else throw fileError();
        while(i<a.length&&a[i])i+=a[i]+1;
        i++;
      }
    }else if(str(0)==='RIFF'&&str(8)==='WEBP'){
      let image=false;
      for(let i=12;i+8<=a.length;){
        const type=str(i),length=view.getUint32(i+4,true);
        if(i+8+length>a.length || (type==='VP8X'&&length!==10) || (type==='VP8 '&&length<10) || (type==='VP8L'&&length<5))throw fileError();
        if(type==='ANIM'||type==='ANMF'||(type==='VP8X'&&(a[i+8]&2)))moving();
        if(type==='VP8 '||type==='VP8L')image=true;
        if(type==='VP8 '&&length>=10)size(view.getUint16(i+14,true)&16383,view.getUint16(i+16,true)&16383);
        if(type==='VP8L'&&length>=5){
          const dim=view.getUint32(i+9,true);size(1+(dim&16383),1+((dim>>>14)&16383));
        }
        if(type==='VP8X'&&length>=10)size(1+(a[i+12]|a[i+13]<<8|a[i+14]<<16),1+(a[i+15]|a[i+16]<<8|a[i+17]<<16));
        i+=8+length+(length%2);
      }
      if(image)return 'image/webp';
    }else if(a[0]===255&&a[1]===216){
      for(let i=2;i+9<a.length;){
        if(a[i++]!==255)break;
        while(a[i]===255)i++;
        if(i+3>a.length)throw fileError();
        const marker=a[i++];
        if(marker===218||marker===217)break;
        if(marker>=192&&marker<=207&&![196,200,204].includes(marker)){
          if(i+7>a.length)throw fileError();
          size(view.getUint16(i+5),view.getUint16(i+3));return 'image/jpeg';
        }
        const len=view.getUint16(i);if(len<2)break;i+=len;
      }
    }
    throw fileError();
  }
  const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return 'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join(',')+')'}
  function recordArt(g,im,other,plan,W,H){
    const solo=plan.kind==='disc';
    const P=solo?{...plan,blue:'#1118c8',cx:plan.x,cy:plan.y,cz:plan.z}:plan;
    const ji=plan.jacket?im:null,ci=solo||plan.same||!ji?im:other;
    const paper=P.paper,sh=P.shadow!==false;
    if(solo){
      W=W/.6;
      g.translate(-.4*W,-.01*W);
    }else{g.fillStyle=paper;g.fillRect(0,0,W,H);}
    var k=W/(String(P.poem||'').trim()?466:510);
    function lin(x,y,w,h,deg,stops){var a=deg*Math.PI/180,L=Math.abs(w*Math.sin(a))+Math.abs(h*Math.cos(a)),dx=Math.sin(a)*L/2,dy=-Math.cos(a)*L/2,cx=x+w/2,cy=y+h/2,gr=g.createLinearGradient(cx-dx,cy-dy,cx+dx,cy+dy);stops.forEach(function(s){gr.addColorStop(s[0],s[1])});return gr}
    function circle(x,y,r){g.beginPath();g.arc(x,y,Math.max(0,r),0,Math.PI*2);g.closePath()}
    function fit(im,x,y,w,h,px,py,z,fallback){
      if(!im){g.fillStyle=lin(x,y,w,h,135,fallback);g.fillRect(x,y,w,h);return}
      var iw=im.naturalWidth,ih=im.naturalHeight,dw,dh;
      var s=Math.max(w/iw,h/ih)*Math.max(100,+z)/100;dw=iw*s;dh=ih*s;
      g.drawImage(im,x+(w-dw)*px/100,y+(h-dh)*py/100,dw,dh)
    }
    function shadow(draw,ox,oy,blur,col){g.save();g.shadowColor=col;g.shadowOffsetX=ox*k;g.shadowOffsetY=oy*k;g.shadowBlur=blur*k;g.fillStyle=paper;draw();g.fill();g.restore()}
    function ring(x,y,r,col){g.save();circle(x,y,r);g.clip();circle(x,y,r);g.lineWidth=2*k;g.strokeStyle=col;g.stroke();g.restore()}
    var blue=P.blue;
    // CD
    var D=0.6*W,R=D/2,X=W-R,Y=0.01*W+R,pad=solo?0:0.0085*D,a=D-2*pad,r=a/2;
    if(!solo){
    if(sh){shadow(function(){circle(X,Y,R-2*k)},0,3,4,'rgba(38,28,19,.24)');shadow(function(){circle(X,Y,R-5*k)},0,6,9,'rgba(38,28,19,.15)')}
    g.save();circle(X,Y,R);g.clip();g.fillStyle=lin(X-R,Y-R,D,D,124,[[0,'#bbb9b3'],[0.27,'#ffffff'],[0.51,'#d2d2cf'],[0.76,'#f5f4ee'],[1,'#bcbab5']]);g.fillRect(X-R,Y-R,D,D);g.restore();
    if(sh)ring(X,Y,R,'rgba(43,36,30,.19)');
    }
    g.save();circle(X,Y,r);g.clip();
    fit(ci,X-r,Y-r,a,a,P.cx,P.cy,P.cz,[[0,mix(blue,paper,0.7)],[1,mix(blue,paper,0.9)]]);
    if(P.shine!==false){g.fillStyle=lin(X-r,Y-r,a,a,117,[[0,'rgba(255,252,242,0)'],[0.36,'rgba(255,252,242,0)'],[0.48,'rgba(255,252,242,.13)'],[0.52,'rgba(255,246,231,0)'],[0.55,'rgba(255,246,231,.05)'],[0.64,'rgba(255,246,231,0)'],[1,'rgba(255,246,231,0)']]);g.fillRect(X-r,Y-r,a,a)}
    var rg=g.createRadialGradient(X,Y,0,X,Y,r*Math.SQRT2);
    [[0,'rgba(255,255,255,0)'],[0.67,'rgba(255,255,255,0)'],[0.6725,'rgba(255,255,255,.25)'],[0.6755,'rgba(255,255,255,0)'],[0.69,'rgba(54,33,15,0)'],[0.705,'rgba(54,33,15,.18)'],[1,'rgba(54,33,15,.18)']].forEach(function(s){rg.addColorStop(s[0],s[1])});
    g.fillStyle=rg;g.fillRect(X-r,Y-r,a,a);g.restore();
    var hr=0.1*a;circle(X,Y,hr);g.fillStyle=lin(X-hr,Y-hr,2*hr,2*hr,135,[[0,'#b2b3b7'],[0.42,'#dfdfe0'],[0.7,'#bfc0c3'],[1,'#d2d2d4']]);g.fill();
    if(sh)ring(X,Y,hr,'rgba(81,82,87,.16)');
    var or=0.06*a;circle(X,Y,or);g.fillStyle=paper;g.fill();if(sh)ring(X,Y,or,'rgba(65,44,22,.15)');
    if(solo)return;
    // 재킷
    var sy=0.005*W,sw=0.61*W;
    if(sh){shadow(function(){g.beginPath();g.rect(0,sy,sw,sw)},0,0,1,'rgba(20,15,50,.25)');shadow(function(){g.beginPath();g.rect(2*k,sy+2*k,sw-4*k,sw-4*k)},1,4,6,'rgba(0,0,0,.30)')}
    g.save();g.beginPath();g.rect(0,sy,sw,sw);g.clip();g.fillStyle=paper;g.fillRect(0,sy,sw,sw);
    fit(ji,0,sy,sw,sw,P.jx,P.jy,P.jz,[[0,mix(blue,paper,0.82)],[1,mix(blue,paper,0.94)]]);g.restore();
  }
  function simpleArt(g,im,geo,W,H){
    const iw=im.naturalWidth,ih=im.naturalHeight,z=geo.zoom/100;
    const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(',');
    let dw,dh;
  if(iw/ih>W/H){dh=H*z;dw=dh*iw/ih}else{dw=W*z;dh=dw*ih/iw}
    if(geo.blend){g.fillStyle=geo.blendC;g.fillRect(0,0,W,H);g.globalCompositeOperation=geo.blend}
    g.drawImage(im,(W-dw)*geo.x/100,(H-dh)*geo.y/100,dw,dh);g.globalCompositeOperation='source-over';
    var ang={'to bottom':180,'to top':0,'to right':90,'to left':270,'135deg':135,'45deg':45};
    var fill=function(deg,stops){
      var a=deg*Math.PI/180,L=Math.abs(W*Math.sin(a))+Math.abs(H*Math.cos(a)),dx=Math.sin(a)*L/2,dy=-Math.cos(a)*L/2,gr=g.createLinearGradient(W/2-dx,H/2-dy,W/2+dx,H/2+dy);
      stops.forEach(function(s){gr.addColorStop(s[0],'rgba('+rgb(s[1])+','+s[2]+')')});g.fillStyle=gr;g.fillRect(0,0,W,H)
    };
    geo.tones.forEach(function(t){fill(ang[t.dir],[[0,t.c1,t.a1],[1,t.c2,t.a2]])});
    if(geo.fade)fill(180,[[0,geo.fade,0],[0.55,geo.fade,0],[1,geo.fade,0.45]]);
  }

  // The only accepted inputs here are an inspected local raster and a layout made by the renderer.
  // Keep the title glyphs, italic spans and line breaks. No external URL is resolved by the SVG.
  async function titleArt(canvas,im,html){
    const pic=document.createElement('canvas'),box=document.createElement('div'),temp=document.createElement('template');
    const factor=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight));
    pic.width=Math.max(1,Math.round(im.naturalWidth*factor));
    pic.height=Math.max(1,Math.round(im.naturalHeight*factor));
    pic.getContext('2d').drawImage(im,0,0,pic.width,pic.height);
    temp.innerHTML=html;
    let used=false;
    for(const tag of temp.content.querySelectorAll('*')){
      if(!['DIV','BR','SPAN'].includes(tag.tagName)||[...tag.attributes].some(a=>a.name!=='style'))throw fileError();
      const css=tag.getAttribute('style')||'';
      const bare=css.replace(/url\(['"]?@@PHOTO@@['"]?\)/g,'');
      if(/url\s*\(|[\\@]|image-set|expression|(?:https?|data|blob|file|javascript):/i.test(bare))throw fileError();
      if(bare!==css){
        if(used)throw fileError();
        used=true;
        tag.setAttribute('style',css.replace('@@PHOTO@@',()=>pic.toDataURL('image/png')));
      }
    }
    pic.width=pic.height=1;
    if(!used)throw fileError();
    box.style.cssText='position:absolute;left:-10000px;top:0;width:680px;text-align:center;font:12px/1.2 Arial,sans-serif;word-break:break-word;letter-spacing:normal;';
    box.setAttribute('aria-hidden','true');
    box.append(temp.content);document.body.append(box);
    let h;
    try{h=Math.ceil(box.getBoundingClientRect().height);}finally{box.remove();}
    if(!h||h>3600)throw Error('제목 그림이 너무 길어요. 제목의 줄 수를 줄이거나 게시 주소를 연결해 주세요.');
    box.style.left='0';box.style.position='static';
    const xml=new XMLSerializer().serializeToString(box),img=new Image();
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1360" height="'+h*2+'" viewBox="0 0 680 '+h+'"><foreignObject width="680" height="'+h+'">'+xml+'</foreignObject></svg>';
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    await img.decode();
    canvas.width=1360;canvas.height=h*2;
    const g=canvas.getContext('2d',{willReadFrequently:true});
    g.drawImage(img,0,0);
    const data=g.getImageData(0,0,1360,h*2).data;
    for(let i=3;i<data.length;i+=4)if(data[i]>100)return;
    throw Error('제목을 사진으로 만들 수 없어요. 글자나 사진 위치를 확인해 주세요.');
  }
  async function memorialArt(canvas,im,plan,other){
    if(plan.kind==='title')return titleArt(canvas,im,plan.html);
    const iw=im.naturalWidth,ih=im.naturalHeight;
    let w,h,scale,ratio=bound(+plan.ratio,.001,1000,1);
    const x=bound(+plan.x,0,100,50);
    let z=bound(+plan.z,10,400,100)/100,y=bound(+plan.y,0,100,50);
    if(plan.kind==='window'){
      // The slider stops at 100. The crop can extend beyond it to reveal the part under the log window.
      const pos=PMMemorial.windowShot({y,zoom:Math.max(100,z*100)},iw/ih,ratio,bound(+plan.shotEnd,.3,1,1));
      if(Number.isFinite(pos.y))y=pos.y;
      z=bound(pos.z,100,415,Math.max(100,z*100))/100;
    }
    const css=bound(+plan.css,1,1440,360);
    if(plan.kind==='album'){w=860;h=Math.round(.64*w);}
    else if(plan.kind==='disc'){w=h=680;}
    else if(plan.kind==='simple'){
      ratio=plan.geo.R/100;
      w=Math.round(Math.min(1440,Math.max(720,Math.min(iw,ih/ratio)/(plan.geo.zoom/100))));
    }else if(plan.kind==='crop'||plan.kind==='window'){
      const base=(z!==1&&typeof plan.side==='boolean'?(plan.side?ratio/ih:1/iw):(plan.contain?Math.min:Math.max)(1/iw,ratio/ih))*z;
      w=plan.kind==='window'?Math.round(Math.min(1400,Math.max(1000,iw))):Math.round(Math.min(1440,Math.max(css*2,1/base)));
      if(plan.deck)w=Math.round(Math.min(css*3,1400,Math.max(css,1/base)));
      if(plan.info)w=Math.round(Math.min(1200,css*3,Math.max(css,iw)));
      if(plan.optimize)w=Math.round(css*(plan.res===2?2:3));
      scale=base*w;
    }else throw fileError();
    if(!h)h=Math.max(1,Math.round(w*ratio));
    if(!Number.isFinite(w+h)||w<1||h<1||w*h>10000000||h>16384)throw fileError();
    canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d',{willReadFrequently:true});
    if(!g)throw fileError();
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    if(plan.kind==='simple')return simpleArt(g,im,plan.geo,w,h);
    if(plan.kind==='album'||plan.kind==='disc')return recordArt(g,im,other,plan,w,h);
    if(plan.optimize){
      if(w*h>1500000)throw fileError();
      const icon=PMSimple.paintIcon(im,w,h,{x,y,z:z*100,det:bound(+plan.det,0,100,60),ink:bound(+plan.ink,0,100,0),sharp:bound(+plan.sharp,0,100,30)});
      g.drawImage(icon,0,0);icon.width=icon.height=1;return;
    }
    if(plan.round){
      g.beginPath();g.ellipse(w/2,h/2,w/2,h/2,0,0,Math.PI*2);g.clip();
    }
    if(plan.fill){g.fillStyle=plan.fill;g.fillRect(0,0,w,h);}
    if(plan.info||plan.deck||plan.kind==='window')scale=Math.max(w/iw,h/ih)*z;
    const dw=iw*scale,dh=ih*scale;
    g.drawImage(im,(w-dw)*x/100,(h-dh)*y/100,dw,dh);
    if(plan.kind==='window'&&plan.shine){
      const k=w/500;g.fillStyle='rgba(0,0,0,.1)';
      for(let j=2*k;j<h;j+=3*k)g.fillRect(0,j,w,k);
    }
    if(plan.fade){
      const gr=g.createLinearGradient(0,0,0,h);
      plan.fade.forEach((n,i)=>gr.addColorStop(i,'rgba(0,0,0,'+n+')'));
      g.fillStyle=gr;g.fillRect(0,0,w,h);
    }
    if(plan.shade){g.fillStyle='rgba(0,0,0,'+plan.shade+')';g.fillRect(0,0,w,h);}
    if(plan.rim){
      g.strokeStyle=plan.rim;g.lineWidth=2*w/css;
      if(plan.round)g.stroke();else g.strokeRect(0,0,w,h);
    }
  }
  async function secondPhoto(src,paint){
    if(!src)return paint(null);
    const data=bytes(src),type=inspect(data);
    const link=URL.createObjectURL(new Blob([data],{type})),image=new Image();
    try{
      image.src=link;await image.decode();
      if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>36000000)throw fileError();
      return await paint(image);
    }finally{URL.revokeObjectURL(link);}
  }
  function encode(canvas){
      const ctx=canvas.getContext('2d',{willReadFrequently:true}),w=canvas.width,h=canvas.height;
      // Re-encode from pixels. Discard low-bit payloads as well as file metadata.
      const pixels=ctx.getImageData(0,0,w,h),data=pixels.data;
      for(let i=0;i<data.length;i+=4){
        data[i]&=254;data[i+1]&=254;data[i+2]&=254;
        data[i+3]=data[i+3]>=254?255:data[i+3]&254;
      }
      ctx.putImageData(pixels,0,0);
      const out=canvas.toDataURL('image/png');
      if(!out.startsWith('data:image/png;base64,'))throw fileError();
      return out;
  }
  async function raster(src,frame,second){
    const a=bytes(src),type=inspect(a);
    const link=URL.createObjectURL(new Blob([a],{type})),im=new Image(),canvas=document.createElement('canvas');
    try{
      im.src=link;await im.decode();
      const iw=im.naturalWidth,ih=im.naturalHeight;
      if(!iw||!ih||iw*ih>36000000||iw>16384||ih>16384)throw fileError();
      if(frame?.memorial){
        await secondPhoto(second,other=>memorialArt(canvas,im,frame.memorial,other));
        return encode(canvas);
      }
      if(frame?.native){
        const r=Math.min(6,Math.max(.08,ih/iw));
        frame={...frame,h:frame.w*r,r};
      }
      const factor=frame?.art?Math.min(2,2400/Math.max(frame.w,frame.h)):frame?Math.min(2,iw/frame.w,ih/frame.h):Math.min(1,2400/Math.max(iw,ih));
      const w=canvas.width=Math.max(1,Math.round((frame?.w||iw)*factor));
      const h=canvas.height=Math.max(1,Math.round((frame?.h||ih)*factor));
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      if(!ctx||w*h>10000000)throw fileError();
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      if(frame?.art)PMEditionArt.paint(ctx,im,w,h,frame);
      else{
        let fit=frame?Math.max(w/iw,h/ih):factor;
        if(frame?.zoom)fit=Math.max(fit,frame.zoom*(frame.axis==='y'?h/ih:w/iw));
        ctx.drawImage(im,(w-iw*fit)*(frame?.x??0),(h-ih*fit)*(frame?.y??0),iw*fit,ih*fit);
      }
      return encode(canvas);
    }catch(err){
      if(err.name==='Error')throw err;
      throw fileError();
    }finally{URL.revokeObjectURL(link);canvas.width=canvas.height=1;}
  }
  const bound=(n,min,max,fallback)=>Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;
  const length=(v,fallback)=>bound(parseFloat(String(v).replace(/^clamp\(/,'')),1,1600,fallback);
  function layout(node,log){
    const css=node.style;
    const caption=!!node.textContent.trim(),hero=caption||!css.height&&!css.paddingBottom;
    const simple=log.preset.kind==='simple-log'?log.simpleLog:null;
    let w=length(css.width,52),h=length(css.height,52);
    if(hero){
      w=log.preset.edition==='play'?390:690;
      h=bound(Number(simple?.cover.h)*2+76,60,1024,320);
    }else if(css.paddingBottom.endsWith('%')){
      w=length(node.parentElement?.style?.maxWidth,260);
      h=bound(w*parseFloat(css.paddingBottom)/100,1,1600,w);
    }
    const xy=css.backgroundPosition.split(/\s+/);
    const pos=t=>bound(parseFloat(t)/100,0,1,.5);
    const val=css.backgroundSize, zoom=val.match(/([\d.]+)%/);
    return {hero,caption,w,h,x:pos(xy[0]),y:pos(xy[1]),axis:val.startsWith('auto')?'y':'x',zoom:zoom?bound(+zoom[1]/100,1,8,1):0};
  }
  function setImage(node,src,frame){
    const img=frame?document.createElement('img'):node;
    img.setAttribute('src',src);
    if(!frame)return;
    img.setAttribute('alt','');img.className='fr-fic fr-dii';
    img.style.cssText='width:100%;max-width:100%;height:auto;display:block;margin:0;';
    node.style.backgroundImage='none';node.style.removeProperty('background-size');node.style.removeProperty('background-position');
    if(!frame.hero || !frame.caption){
      node.style.removeProperty('padding-bottom');
      node.style.height='auto';node.replaceChildren(img);
    }else{
      // Use a real uploadable img. Keep the live text as a separate caption instead of hiding it under the picture.
      for(const child of node.querySelectorAll('div[style]')){
        if(parseFloat(child.style.paddingTop)>30 || child.style.paddingTop.startsWith('clamp(')){
          child.style.paddingTop='12px';child.style.paddingBottom='12px';
        }
      }
      for(const label of node.querySelectorAll('span[style]')){
        if(label.style.backgroundImage||label.style.backgroundColor)continue;
        const rgb=label.style.color.match(/[\d.]+/g)?.map(Number);
        if(rgb?.length>=3){
          const v=rgb.slice(0,3).map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
          const color=v[0]*.2126+v[1]*.7152+v[2]*.0722>.179?'#000':'#fff';
          label.style.backgroundImage='linear-gradient('+color+','+color+')';
        }
      }
      node.prepend(img);
    }
  }
  function plainText(root){
    const copy=root.cloneNode(true);
    copy.querySelectorAll('img[alt]').forEach(n=>{if(n.alt)n.replaceWith(n.alt);});
    copy.querySelectorAll('br').forEach(n=>n.replaceWith('\n'));
    copy.querySelectorAll('div,p,summary,tr,h1,h2,h3,li').forEach(n=>n.append('\n'));
    return (copy.textContent||'').replace(/[ \t]*\n[ \t]*/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
  }
  async function build(log){
    const copy=PM.clone(log),hidden=PMWorkshop.hiddenURLs(copy);
    if(!copy.scenes.some(scene=>!scene.hidden))throw Error('복사할 공개 장면이 없어요.');
    const html=PlusRender.main(copy,true,true);
    if(!html.trim())throw Error('복사할 공개 장면이 없어요.');
    const tpl=document.createElement('template');
    tpl.innerHTML=html;
    const root=tpl.content;
    root.querySelectorAll('script,iframe,object,embed,svg,math,style,link,form,base,meta,template,video,audio,source,canvas,[data-pend],input,button').forEach(n=>n.remove());
    const cache=new Map(),seen=new Set();
    let files=0,links=0,covers=0,total=0,separated=0;
    const safe=PMWorkshop.safeURL;
    for(const node of root.querySelectorAll('*')){
      if(!root.contains(node))continue;
      const kind=node.getAttribute('data-pm-art'),face=node.getAttribute('data-pm-face');
      const second=kind==='memorial'?node.getAttribute('data-pm-second')||'':'';
      if(second&&(!local(second)||!safe(second,true)||hidden.has(second)))throw fileError();
      for(const attr of [...node.attributes]){
        if(!/^(?:href|src|style|class|alt|title|open|width|height|colspan|rowspan|align|dir|role|aria-label|aria-hidden)$/i.test(attr.name)||
            (attr.name==='href'&&(!safe(attr.value)||!node.matches('a')))||
            (attr.name==='src'&&!node.matches('img')))node.removeAttribute(attr.name);
      }
      const image=node.tagName==='IMG';
      const bg=node.style.backgroundImage;
      const match=/^url\(\s*(?:"([^"]+)"|'([^']+)'|([^)]*))\s*\)$/i.exec(bg);
      if(!image&&!match&&/url\s*\(/i.test(bg)){
        // A published picture can sit between a colour wash and ink or behind scan lines.
        // Preserve the layers without reading the remote image.
        const token=/url\("([^"]+)"\)/gi;
        const rest=bg.replace(token,'');
        if(/url\s*\(|data\s*:|image-set/i.test(rest))throw fileError();
        node.style.backgroundImage=bg.replace(token,(_,src)=>{
          if(!safe(src)||hidden.has(src))throw fileError();
          if(!seen.has(src)){links++;seen.add(src);}
          return 'url("'+(src.startsWith('//')?'https:':'')+src+'")';
        });
        continue;
      }
      if(!image&&!match){
        if(/data\s*:|url\s*\(/i.test(node.getAttribute('style')||''))throw Error('복잡한 배경은 HTML 복사를 이용하세요.');
        continue;
      }
      let src=(image?node.getAttribute('src'):(match[1]||match[2]||match[3]))?.trim();
      if(!src||hidden.has(src)){
        if(image)node.remove();else node.style.backgroundImage='none';continue;
      }
      if(!safe(src,true))throw fileError();
      if(!local(src)){
        if(!seen.has(src)){links++;seen.add(src);}
        if(src.startsWith('//')){
          if(image)node.setAttribute('src','https:'+src);
          else node.style.backgroundImage='url("https:'+src+'")';
        }
        continue;
      }
      if(image && (node.style.width==='0px'||node.style.height==='0px')){node.remove();continue;}
      const frame=image?(kind==='memorial'?{memorial:JSON.parse(face)}:kind?PMEditionArt.richFrame(kind,copy,face):null):layout(node,copy);
      if(frame?.hero && frame.caption){covers++;separated++;}
      if(frame?.memorial?.kind==='simple')covers++;
      const opts=JSON.stringify(frame)+second;
      if(!cache.has(src))cache.set(src,new Map());
      const variants=cache.get(src);
      if(!variants.has(opts))variants.set(opts,await raster(src,frame,second));
      const data=variants.get(opts);
      total+=data.length;
      if(total>maxBytes)throw Error('복사할 그림이 24MB를 넘어요. 일부 그림에 게시 주소를 연결하거나 장면을 나눠 주세요.');
      files++;
      setImage(node,data,image?null:frame);
    }
    // Reject a residual file URL, including raw bytes inadvertently embedded in a text field.
    for(const node of root.querySelectorAll('*'))for(const attr of node.attributes){
      if(attr.name==='src'&&node.tagName==='IMG')continue;
      if(/data\s*:\s*image\/[^,]+;base64,/i.test(attr.value))throw fileError();
      if(['style','href','src'].includes(attr.name)&&/(?:^|[\s("'=])(?:data|blob|javascript|file)\s*:/i.test(attr.value))throw fileError();
    }
    const text=plainText(root);
    if(/data\s*:\s*image\/[^,]+;base64,/i.test(text))throw fileError();
    return {html:tpl.innerHTML,text,files,links,covers,separated,video:!!root.querySelector('a[href^="https://www.youtube.com/watch?v="]')};
  }
  async function copy(log,report){
    if(!window.isSecureContext||!navigator.clipboard?.write||!window.ClipboardItem||
       ClipboardItem.supports?.('text/html')===false)throw Error('이 브라우저에서는 그림 복사를 지원하지 않아요. 게시 주소를 넣고 HTML 복사를 이용하세요.');
    const payload=build(log);
    const html=payload.then(v=>new Blob([v.html],{type:'text/html'}));
    const plain=payload.then(v=>new Blob([v.text],{type:'text/plain'}));
    // Browser permission can be rejected before either asynchronous image conversion settles.
    html.catch(()=>{});plain.catch(()=>{});
    let out;
    try{
      const item=new ClipboardItem({'text/html':html,'text/plain':plain});
      [out]=await Promise.all([payload,navigator.clipboard.write([item])]);
    }catch{
      await payload;
      throw Error('그림 복사를 완료하지 못했어요. 클립보드 권한을 확인하거나 게시 주소를 연결한 뒤 HTML 복사를 이용하세요.');
    }
    report(`복사 완료 · 파일 그림 ${out.files}곳 · 게시 주소 ${out.links}개. 일반 편집 화면에 붙여 넣고 그림 수와 배치를 확인하세요.${out.separated?' 표지 글자는 그림 아래에 분리했어요.':''}${out.video?' 영상은 링크로 넣었어요.':''}`);
    return out;
  }
  return {build,copy};
})();
