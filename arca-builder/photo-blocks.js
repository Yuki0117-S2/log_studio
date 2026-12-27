/* Guide v7.6 §§6-5D–F, 6-6A, 6E-5. Emit standalone post fragments. */
(() => {
  'use strict';
  const C=window.ArcaCore,e=C.escape,$=id=>document.getElementById(id);
  const kinds=new Set(['webpCover','squarePhoto','captionPhoto','foldPhoto','linkCard']);
  const labels={webpCover:'움직이는 WebP 표지',squarePhoto:'정사각형 사진 액자',captionPhoto:'사진과 설명',foldPhoto:'사진 접기',linkCard:'카드 전체 링크'};
  function read(input,signed=false){
    const items=C.extractImages(input).images;
    if(items.length!==1||!items[0].valid||!C.mediaUrl(items[0].url))throw Error('https:// 또는 //로 시작하는 이미지 주소나 img 태그 한 개를 넣어주세요.');
    const image=items[0];
    if(signed&&!C.arcaPhoto(image.url))throw Error('같은 글에 올린 ac.arca.live 원본의 expires와 key를 포함한 전체 src를 넣어주세요.');
    return image;
  }
  function photo(image,alt,style){
    const original=image.originalUrl?' data-originalurl="'+e(image.originalUrl)+'"':'';
    const classes=image.className?' class="'+e(image.className)+'"':'';
    return '<img src="'+e(image.url)+'"'+original+classes+' alt="'+e(alt)+'" style="'+e(style)+'">';
  }
  function build(type,{input,caption='',heading='',href='',width=320,ratio='1',radius=0},palette){
    if(!kinds.has(type))throw Error('지원하지 않는 사진 블록입니다.');
    const p=window.ArcaComponents.palettes[palette]||window.ArcaComponents.palettes.minimal;
    const card=type==='linkCard',cover=type==='webpCover';
    const image=card&&!input.trim()?null:read(input,cover);
    const text=caption.trim(),title=heading.trim();
    if(!Number.isInteger(width)||width<1||width>860)throw Error('표시 폭은 1~860px 사이의 정수로 입력하세요.');
    if(!Number.isInteger(radius)||radius<0||radius>430)throw Error('모서리는 0~430px 사이의 정수로 입력하세요.');
    if(card&&(!C.mediaUrl(href)||!title))throw Error('목적지의 HTTPS 주소와 카드에 표시할 제목을 넣어주세요.');
    if(type==='foldPhoto'&&!title)throw Error('접기 제목에 여닫을 내용을 적어주세요.');
    if(!cover&&!card&&!text)throw Error('사진을 볼 수 없을 때도 읽을 수 있도록 설명을 입력하세요.');
    const size='width:'+width+'px;max-width:100%;box-sizing:border-box;';
    const frame='border:1px solid '+p.border+';border-radius:'+radius+'px;';
    if(cover){
      const padding=({'1':'100%','16/9':'56.25%','4/3':'75%','3/4':'133.3333%'})[ratio];
      if(typeof padding!=='string')throw Error('표지 비율을 확인하세요.');
      const bg="background:url('"+e(image.url)+"') 50% 50% / cover no-repeat;";
      return '<div style="'+size+'margin:16px auto;">'+
        '<div style="'+bg+'border-radius:'+radius+'px;"><div style="padding:'+padding+' 0 0;font-size:0;line-height:0;">&nbsp;</div></div>'+
        '<div style="font-size:0;line-height:0;">'+photo(image,'','width:0px;height:0px;')+'</div>'+
        (text?'<div style="margin-top:8px;font-size:15px;line-height:1.65;">'+e(text)+'</div>':'')+'</div>';
    }
    const img=image?photo(image,text||title,'width:100%;max-width:100%;height:auto;border:0;border-radius:'+radius+'px;'):'';
    const box='<div style="'+size+'margin:0 auto;text-align:center;font-size:0;line-height:0;">'+img+'</div>';
    const copy='font-size:15px;line-height:1.65;text-align:center;margin:8px 0 0;';
    if(card)return '<a href="'+e(href.trim())+'" target="_blank" rel="noopener noreferrer"><div data-arca-photo-box="" style="margin:16px 0;padding:14px;'+frame+'border-left:5px solid '+p.accent+';background:rgba(128,128,128,0.10);">'+
      (image?box:'')+'<div style="'+copy+'font-size:17px;font-weight:700;">'+e(title)+'</div>'+
      (text?'<div data-arca-caption="auto" style="'+copy+'">'+e(text)+'</div>':'')+'</div></a>';
    if(type==='foldPhoto')return '<details style="margin:16px 0;'+frame+'"><summary style="padding:12px 14px;font-weight:700;background:rgba(128,128,128,0.10);">'+e(title)+' · 접기 / 펼치기</summary><div data-arca-photo-box="" style="padding:12px;">'+box+'<div data-arca-caption="auto" style="'+copy+'">'+e(text)+'</div></div></details>';
    const inside=type==='squarePhoto'?'<div style="display:inline-flex;'+size+'aspect-ratio:1 / 1;align-items:center;justify-content:center;vertical-align:top;background:rgba(128,128,128,0.10);'+frame+'">'+img+'</div>':img;
    return '<figure style="'+size+'margin:16px auto;line-height:0;text-align:center;">'+inside+'<figcaption data-arca-caption="auto" style="'+copy+'">'+e(text)+'</figcaption></figure>';
  }
  function open(type,{showModal,closeModal,insert,palette}){
    const card=type==='linkCard',cover=type==='webpCover',fold=type==='foldPhoto';
    const hint=cover?'같은 글에 올린 WebP를 배경으로 표시하고, 0×0 보관용 원본을 같은 칸에 둡니다. 비율이 다르면 가장자리가 잘릴 수 있어요. 모바일에서 반복 여부를 확인하세요.':
      type==='squarePhoto'?'가로 사진 전체를 정사각형 안에 맞춥니다. 세로 사진은 먼저 정사각형으로 잘라주세요.':
      card?'사진·제목·안쪽 여백이 한 목적지로 연결돼요. 두 번째 링크나 접기는 바깥에 두세요.':
      fold?'제목을 눌러 여닫고, 펼친 사진을 누르면 확대할 수 있어요.':'설명은 사진 아래에 글자로 함께 표시돼요.';
    showModal(labels[type],
      '<p class="muted">'+hint+'</p>'+
      '<label class="field">이미지 HTML 또는 주소'+(card?' (선택)':'')+'<textarea rows="3" id="photoSource" spellcheck="false" placeholder="&lt;img src=&quot;//ac.arca.live/…&quot; …&gt;"></textarea><span class="field-help">같은 글에 올린 img 태그를 넣으면 원본 정보도 유지돼요.</span></label>'+
      (card?'<label class="field">목적지 주소<input id="photoLink" placeholder="https://…" type="url"></label>':'')+
      (card||fold?'<label class="field">'+(card?'카드 제목 · 목적지':'접기 제목')+'<input id="photoHeading" maxlength="180"></label>':'')+
      '<label class="field">사진 설명'+(cover||card?' (선택)':'')+'<input id="photoCaption" maxlength="500"></label>'+
      (cover?'<label class="field">표지 비율<select id="coverRatio"><option value="1">1:1</option><option value="16/9">16:9</option><option value="4/3">4:3</option><option value="3/4">3:4</option></select></label>':'')+
      '<div class="field-row"><label class="field">표시 폭 (px)<input type="number" id="photoWidth" min="1" max="860" value="'+(cover?640:320)+'"></label><label class="field">모서리 (px)<input type="number" id="photoRadius" min="0" max="430" value="12"></label></div>'+
      '<p id="photoError" role="alert" class="field-help"></p><div class="modal-actions"><button id="applyPhoto" class="primary">블록 추가</button></div>');
    $('applyPhoto').onclick=()=>{
      try{
        const html=build(type,{input:$('photoSource').value,caption:$('photoCaption').value,heading:$('photoHeading')?.value,
          href:$('photoLink')?.value,ratio:$('coverRatio')?.value,width:$('photoWidth').valueAsNumber,radius:$('photoRadius').valueAsNumber},palette);
        if(insert(html)===false)throw Error('표나 링크 안쪽을 피하고 블록을 넣을 위치를 선택하세요.');
        closeModal();
      }catch(err){$('photoError').textContent=err.message;}
    };
  }
  window.ArcaPhotoBlocks={kinds,open,build,read,photo};
})();
