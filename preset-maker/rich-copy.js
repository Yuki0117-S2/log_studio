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
  async function raster(src,frame){
    const a=bytes(src),type=inspect(a);
    const link=URL.createObjectURL(new Blob([a],{type})),im=new Image(),canvas=document.createElement('canvas');
    try{
      im.src=link;await im.decode();
      const iw=im.naturalWidth,ih=im.naturalHeight;
      if(!iw||!ih||iw*ih>36000000||iw>16384||ih>16384)throw fileError();
      const factor=frame?Math.min(2,iw/frame.w,ih/frame.h):Math.min(1,2400/Math.max(iw,ih));
      const w=canvas.width=Math.max(1,Math.round((frame?.w||iw)*factor));
      const h=canvas.height=Math.max(1,Math.round((frame?.h||ih)*factor));
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      if(!ctx||w*h>10000000)throw fileError();
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      let fit=frame?Math.max(w/iw,h/ih):factor;
      if(frame?.zoom)fit=Math.max(fit,frame.zoom*(frame.axis==='y'?h/ih:w/iw));
      ctx.drawImage(im,(w-iw*fit)*(frame?.x??0),(h-ih*fit)*(frame?.y??0),iw*fit,ih*fit);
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
    let files=0,links=0,covers=0,total=0;
    const safe=PMWorkshop.safeURL;
    for(const node of root.querySelectorAll('*')){
      if(!root.contains(node))continue;
      for(const attr of [...node.attributes]){
        if(!/^(?:href|src|style|class|alt|title|open|width|height|colspan|rowspan|align|dir)$/i.test(attr.name)||
            (attr.name==='href'&&(!safe(attr.value)||!node.matches('a')))||
            (attr.name==='src'&&!node.matches('img')))node.removeAttribute(attr.name);
      }
      const image=node.tagName==='IMG';
      const bg=node.style.backgroundImage;
      const match=/^url\(\s*(?:"([^"]+)"|'([^']+)'|([^)]*))\s*\)$/i.exec(bg);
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
      const frame=image?null:layout(node,copy);
      if(frame?.hero && frame.caption)covers++;
      const opts=JSON.stringify(frame);
      if(!cache.has(src))cache.set(src,new Map());
      const variants=cache.get(src);
      if(!variants.has(opts))variants.set(opts,await raster(src,frame));
      const data=variants.get(opts);
      total+=data.length;
      if(total>maxBytes)throw Error('복사할 그림이 24MB를 넘어요. 일부 그림에 게시 주소를 연결하거나 장면을 나눠 주세요.');
      files++;
      setImage(node,data,frame);
    }
    // Reject a residual file URL, including raw bytes inadvertently embedded in a text field.
    for(const node of root.querySelectorAll('*'))for(const attr of node.attributes){
      if(attr.name==='src'&&node.tagName==='IMG')continue;
      if(/data\s*:\s*image\/[^,]+;base64,/i.test(attr.value))throw fileError();
      if(['style','href','src'].includes(attr.name)&&/(?:^|[\s("'=])(?:data|blob|javascript|file)\s*:/i.test(attr.value))throw fileError();
    }
    const text=plainText(root);
    if(/data\s*:\s*image\/[^,]+;base64,/i.test(text))throw fileError();
    return {html:tpl.innerHTML,text,files,links,covers};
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
    report(`복사 완료 · 파일 그림 ${out.files}곳 · 게시 주소 ${out.links}개. 일반 편집 화면에 붙여 넣고 그림 수와 배치를 확인하세요.${out.covers?' 표지 글자는 그림 아래에 분리했어요.':''}`);
    return out;
  }
  return {build,copy};
})();
