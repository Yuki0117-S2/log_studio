/* v7.6 §7-7-1. A4 protects text on fixed light paper. simulate() models older web behavior only. */
(() => {
  const GUARD='rgba(0,0,0,0.004)', PAGES=[[34,34,34,1],[0,0,0,1]];
  function color(value){
    const m=/^rgba?\((.*)\)$/i.exec(value||'');if(!m)return null;
    const parts=m[1].replace(/\s*\/\s*/,',').split(/[ ,]+/).filter(Boolean);
    if(parts.length<3)return null;
    const rgb=parts.slice(0,3).map(v=>parseFloat(v)*(v.endsWith('%')?2.55:1));
    const alpha=parts[3]===undefined?1:parseFloat(parts[3])/(parts[3].endsWith('%')?100:1);
    return [...rgb,alpha].every(Number.isFinite)?[...rgb,alpha]:null;
  }
  function contrast(a,b){
    const lum=c=>c.slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4;}).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
    const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  }
  const transparent=c=>c&&c.every(x=>x===0);
  const bright=c=>c&&PAGES.some(bg=>contrast(c,bg)>6);
  const darkInk=c=>c&&PAGES.some(bg=>contrast(c,bg)<3);
  const elements=doc=>[...doc.body.querySelectorAll('*')].filter(el=>!el.hasAttribute('data-editor-empty-image'));
  const isGuard=c=>c&&c[0]===0&&c[1]===0&&c[2]===0&&Math.abs(c[3]-.004)<.0005;
  const invisible=value=>value==='transparent'||color(value)?.[3]===0;
  // CSSOM serializes the color either first or last. Keep glows and layered shadows separate.
  function shadowInk(value){
    const parts=(value||'').match(/(?:rgba?|hsla?)\([^()]*\)|[^ \t]+/gi)||[];
    if(parts.length<3||parts.length>4)return '';
    const zero=part=>/^0(?:px|em|rem)?$/.test(part);
    const ink=zero(parts[0])?parts.pop():parts.shift();
    return parts.every(zero)&&!zero(ink)&&!invisible(ink)&&!/^(?:currentcolor|none)$|,$/i.test(ink)?ink:'';
  }
  function inherited(el,prop){
    for(let node=el;node;node=node.parentElement){
      const value=node.style?.getPropertyValue(prop);
      if(value&&!/^(inherit|unset|currentcolor)$/i.test(value))return value;
    }
    return '';
  }
  function inkColor(el){
    return invisible(inherited(el,'color'))?shadowInk(inherited(el,'text-shadow')):'';
  }
  // Read the original element before cloning, so a child can override inherited A4.
  function adaptStyles(el,props){
    if(!('color' in props||'text-shadow' in props))return props;
    const ink=inkColor(el);
    if(!ink)return props;
    if('text-shadow' in props){
      if(props.color&&!invisible(props.color))return props;
      // Restore actual text color before clearing or replacing the only visible ink.
      return {...props,color:ink,'text-shadow':props['text-shadow']||'none'};
    }
    if(!props.color)return {...props,'text-shadow':''};
    const probe=el.ownerDocument.createElement('span').style;
    probe.color=props.color;
    if(!probe.color||invisible(probe.color))return props;
    probe.textShadow='0 0 0 '+probe.color;
    // Preserve named backgrounds and simultaneous surface edits, including on children.
    const fill=color(el.style.backgroundColor);
    const painted=el.style.backgroundColor&&!invisible(el.style.backgroundColor)&&!isGuard(fill);
    if(/^(inherit|unset|currentcolor)$/i.test(probe.color)&&inkColor(el.parentElement))
      return {...props,'text-shadow':'inherit'};
    if(!probe.textShadow||/^(?:currentcolor|inherit|unset|initial|revert)/i.test(probe.color)||
       painted||'background' in props||'background-color' in props||el.closest('a,summary,button,video,iframe,[role="button"]')){
      return {...props,'text-shadow':'none'};
    }
    return {...props,color:'transparent','text-shadow':probe.textShadow,'background-color':GUARD};
  }
  function composite(fg,bg){
    return bg.map((channel,i)=>fg[i]*fg[3]+channel*(1-fg[3]));
  }
  // Split computed gradient lists without splitting colors or calc() arguments.
  function layers(value){
    let depth=0,start=0;
    const result=[];
    for(let i=0;i<value.length;i++){
      if(value[i]==='(')depth++;
      else if(value[i]===')')depth--;
      else if(value[i]===','&&!depth){result.push(value.slice(start,i).trim());start=i+1;}
    }
    result.push(value.slice(start).trim());
    return result;
  }
  // The new paper must cover the whole box even if the author's first layer
  // is a 4px stripe. Preserve the CSS repetition of previous layer values.
  function paperLayer(el,image,gradient,set){
    const st=el.ownerDocument.defaultView.getComputedStyle(el);
    const count=image==='none'?0:layers(image).length;
    const props={'background-size':'100% 100%','background-position':'0% 0%',
      'background-repeat':'no-repeat','background-origin':'border-box',
      'background-clip':layers(st.backgroundClip).at(-1),'background-attachment':'scroll'};
    const settings=Object.entries(props).map(([prop,last])=>{
      const list=layers(st.getPropertyValue(prop));
      return [prop,[...Array.from({length:count},(_,i)=>list[i%list.length]),last].join(', ')];
    });
    set(el,'background-image',count?image+','+gradient:gradient);
    for(const [prop,value] of settings)set(el,prop,value);
  }
  // Estimate the darkest backing under text. Complex background images need a visual check.
  function backing(style,parent){
    const fill=color(style.backgroundColor);
    let base=parent;
    if(fill){
      if(fill[3]===1)base=fill.slice(0,3);
      else if(base)base=composite(fill,base);
    }
    const image=style.backgroundImage;
    if(image==='none')return base;
    const images=layers(image),sizes=layers(style.backgroundSize);
    for(let i=images.length-1;i>=0;i--){
      const layer=images[i];
      if(layer==='none')continue;
      if(!/^(?:repeating-)?(?:linear|radial)-gradient\(/.test(layer)||/\b(?:color|oklch|oklab|lab|lch|hsl|color-mix)\(/i.test(layer))return null;
      const stops=layer.match(/rgba?\([^()]*\)/g);
      if(!stops||stops.length<2)return null;
      const samples=stops.map(stop=>color(stop)).map(stop=>stop&&(stop[3]===1?stop.slice(0,3):base&&composite(stop,base)));
      if(samples.some(sample=>!sample))return null;
      if(!/^(auto|100%)(?: (auto|100%))?$/.test(sizes[i%sizes.length])){
        if(!base)return null;
        samples.push(base);
      }
      base=[0,1,2].map(k=>Math.min(...samples.map(sample=>sample[k])));
    }
    return base;
  }
  // Snapshot the original foreground and effective paper before changing inheritance.
  // A null backing means there is no known opaque paper, including the preview's canvas.
  function snapshot(doc){
    const states=new Map();
    for(const el of [doc.body,...elements(doc)]){
      const st=doc.defaultView.getComputedStyle(el),bg=color(st.backgroundColor),ink=color(st.color);
      const parent=states.get(el.parentElement);
      const paper=el===doc.body&&!el.style.backgroundColor&&!el.style.backgroundImage?null:
        backing(st,parent?.paper||null);
      const ownColor=el.style.color&&!/^(inherit|unset|currentcolor)$/i.test(el.style.color);
      const text=[...el.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim());
      const clip=st.backgroundClip.split(',').some(part=>part.trim()==='text');
      // A nested color override inherits its parent's A4 shadow unless it sets a new one.
      const inheritedInk=parent?.shadowInk&&!el.style.textShadow&&st.textShadow===parent.shadow;
      states.set(el,{el,bg,ink,paper,text,clip,clipped:clip||parent?.clipped,
        fixed:bright(paper),authored:ownColor||parent?.authored,
        guard:ownColor||el.style.textShadow?isGuard(bg):parent?.guard,
        shadowInk:inheritedInk||ink?.[3]===0&&shadowInk(st.textShadow),inheritedInk,
        shadow:st.textShadow,background:st.backgroundColor,image:st.backgroundImage,
        control:el.closest('a,summary,button,video,iframe,[role="button"]'),
        decoration:st.textDecorationLine!=='none'||/\bcurrentcolor\b/i.test(el.getAttribute('style')||'')||
          ['Top','Bottom','Left','Right'].some(k=>parseFloat(st['border'+k+'Width'])>0&&st['border'+k+'Color']===st.color)
      });
    }
    return [...states.values()];
  }
  function inspect(doc,protectedColors=false){
    const issues=[];
    for(const {el,bg,ink,shadow,guard,authored,fixed,paper,text,clip,control,inheritedInk} of snapshot(doc)){
      if(!bg||!ink||el===doc.body&&!el.hasAttribute('style'))continue;
      const warn=message=>issues.push({el,message});
      if(clip)warn('글자 모양으로 자른 배경은 PC에서 색이 달라질 수 있어요. 필수 문구에는 일반 글자나 밝은 바탕의 A4 방식을 쓰세요.');
      if(el.localName==='summary'&&ink[3]===0)warn('접기 제목이나 상위 요소의 투명 글자색이 기본 삼각형을 숨길 수 있어요. 제목은 테마색을 유지하세요.');
      if(ink[3]===0){
        if(text.length||el.style.color&&el.textContent.trim()){
          // A switch projects a check upwards. Keep the normal A4 checks for all other text.
          if(window.ArcaCore?.switchMark?.(el)){
            const mark=color(shadow.match(/rgba?\([^)]*\)/i)?.[0]);
            const disk=color(doc.defaultView.getComputedStyle(el).boxShadow.match(/rgba?\([^)]*\)/i)?.[0]);
            if(mark?.[3]===1&&disk?.[3]===1){
              if(contrast(mark,disk)<3)warn('스위치 체크와 손잡이의 대비가 낮아요. 체크 그림자색을 조정하세요.');
              continue;
            }
          }
          const visible=shadowInk(shadow);
          if(!visible)warn('투명 글자의 그림자가 없거나 위치·흐림이 달라졌어요. 글자색을 복원하거나 같은 자리에 선명한 그림자를 지정하세요.');
          else if(control)warn('링크와 접기 제목은 그림자가 없어도 읽히는 글자색을 사용하세요.');
          else if(!fixed||!guard)warn('A4 글자에는 불투명한 밝은 바탕과 background 뒤의 background-color:rgba(0,0,0,0.004)가 필요해요.');
          else if(color(visible)&&contrast(color(visible),paper)<3)warn('글자 그림자와 바탕의 대비가 낮아요. 진한 그림자색을 선택하세요.');
          if(/\bcurrentcolor\b/i.test(el.getAttribute('style')||''))warn('투명 글자의 currentColor도 투명해져요. 선과 아이콘의 색을 직접 지정하세요.');
        }
        continue;
      }
      if(bright(bg)&&bg[3]>0)warn('밝은 단색 배경이 아카 다크모드에서 사라질 수 있어요. 색상 보호(시험)로 비교해 보세요.');
      if(text.length&&fixed&&!authored&&!control)warn('밝은 고정 배경에 테마 글자색을 쓰면 다크모드에서 흐려져요. 배경도 테마에 맡기거나 진한 글자색을 지정하세요.');
      if(inheritedInk&&el.style.color){
        warn(control||!fixed?'상위 그림자가 겹쳐요. 조작 문구나 어두운 바탕의 글자는 일반 글자색과 text-shadow:none을 사용하세요.':'상위 A4 그림자가 강조색에 겹쳐요. 강조 구절에도 투명 글자와 같은 위치의 그림자, 배경 보정을 함께 넣으세요.');
      }else if(text.length&&authored&&darkInk(ink)&&(!fixed||contrast(ink,paper)<3)){
        warn('어두운 글자가 다크모드 배경과 구분되지 않을 수 있어요. 테마색을 상속하거나 불투명한 밝은 바탕을 사용하세요.');
      }else if(text.length&&fixed&&authored&&shadow!=='none'&&!control){
        warn('기존 글자 그림자나 발광 효과를 유지해요. 배경과 글자색의 대비를 직접 확인하세요.');
      }else if(guard&&text.length&&!control){
        warn('0.004 보정만으로는 앱에서 글자색을 지키기 어려워요. 밝은 바탕에서는 A4 방식을 사용하세요.');
      }else if(el.style.color&&darkInk(ink)&&(transparent(bg)||bright(bg))&&!protectedColors){
        warn('아카 다크모드에서 이 글자색이 바뀔 수 있어요. 색상 보호(시험)로 비교해 보세요.');
      }
    }
    return issues;
  }
  function protect(doc){
    let surfaces=0,colors=0;
    const set=(el,prop,value)=>el.style.setProperty(prop,value,el.style.getPropertyPriority(prop));
    const paint=(el,ink)=>{
      set(el,'color','transparent');
      set(el,'text-shadow','0 0 0 '+ink);
      set(el,'background-color',GUARD);
      colors++;
    };
    for(const {el,bg,ink,background,image,paper,fixed,authored,text,control,decoration,clipped,shadow,inheritedInk} of snapshot(doc)){
      if(!bg||!ink||el===doc.body||el.closest('video,iframe')||clipped||/\burl\(/i.test(image))continue;
      const convert=bright(bg)&&bg[3]>0&&(bg[3]===1||fixed);
      if(convert){
        const gradient=`linear-gradient(${background},${background})`;
        paperLayer(el,image,gradient,set);
        set(el,'background-color',GUARD);
        surfaces++;
      }
      if(inheritedInk&&ink[3]===1&&(el.style.color||control))set(el,'text-shadow','none');
      if(control)continue;
      if(!fixed||!authored||!text.length||ink[3]!==1||contrast(ink,paper)<3||shadow!=='none'&&!inheritedInk)continue;
      const rgb='rgb('+ink.slice(0,3).join(',')+')';
      // Keep transparent ink off controls, child colors, markers, borders and translucent fills.
      const wrap=decoration||el.matches('li,details,pre')||el.querySelector(':scope > :not(br)')||
        (!convert&&bg[3]>0&&!isGuard(bg));
      if(wrap){
        for(const node of text){
          const span=doc.createElement('span');
          node.before(span);span.append(node);paint(span,rgb);
        }
      }else paint(el,rgb);
    }
    return {surfaces,colors};
  }
  function simulate(doc,black=false){
    const page=PAGES[black?1:0];let backgrounds=0,colors=0;
    // Arca processes in document order, so descendants see their parent's updated color.
    for(const el of elements(doc)){
      const st=doc.defaultView.getComputedStyle(el),ink=color(st.color),bg=color(st.backgroundColor);
      if(!ink||!bg)continue;
      let candidate=transparent(bg);
      if(!candidate&&contrast(bg,page)>6){el.style.setProperty('background-color','initial');candidate=true;backgrounds++;}
      if(candidate&&contrast(ink,page)<3){el.style.removeProperty('color');colors++;}
    }
    return {backgrounds,colors};
  }
  function exportProtected(html){
    // Parse only sanitized publishing HTML, in a scriptless/networkless sandbox.
    return new Promise((resolve,reject)=>{
      const frame=document.createElement('iframe');frame.setAttribute('sandbox','allow-same-origin');frame.setAttribute('aria-hidden','true');
      frame.style.cssText='position:fixed;left:-10000px;width:900px;height:1px;visibility:hidden;';
      const timer=setTimeout(()=>{frame.remove();reject(new Error('색상 보호 계산 시간이 초과됐어요.'));},8000);
      frame.onload=()=>{try{const doc=frame.contentDocument;if(!doc?.body)throw new Error('색상 보호 계산을 열지 못했어요.');const counts=protect(doc);
        // Color protection rewrites inline declarations through CSSOM.
        for(const el of doc.body.querySelectorAll('[style*="overflow-wrap" i],[style*="flex-flow" i],[style*="place-content" i]'))window.ArcaCore?.restoreLayoutSpelling?.(el);
        resolve({html:doc.body.innerHTML,...counts});}catch(error){reject(error);}finally{clearTimeout(timer);frame.remove();}};
      frame.srcdoc='<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;;"><style>body{margin:0;color:#eee;background:#222}</style></head><body>'+html+'</body></html>';
      document.body.append(frame);
    });
  }
  window.ArcaDark={inspect,protect,simulate,exportProtected,contrast,color,adaptStyles,inkColor};
})();
