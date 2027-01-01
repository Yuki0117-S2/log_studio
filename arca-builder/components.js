(() => {
  const palettes={
    minimal:{accent:'#000000',soft:'#ffffff',ink:'#000000',muted:'#666666',border:'#dddddd',surface:'#ffffff',second:'#000000'},
    lavender:{accent:'#8888CC',soft:'#f0eff8',ink:'#34314d',muted:'#706a86',border:'#dcd8ea',surface:'#fbfaff',second:'#DDAACC'},
    rose:{accent:'#DDAACC',soft:'#fbf0f6',ink:'#4a3145',muted:'#81677a',border:'#e9d2e1',surface:'#fffafd',second:'#BB6688'},
    sand:{accent:'#CCAA88',soft:'#f8f2eb',ink:'#493c32',muted:'#7e7062',border:'#e7d9c9',surface:'#fffcf8',second:'#DDAACC'},
    berry:{accent:'#BB6688',soft:'#f7ebf1',ink:'#432b3b',muted:'#816576',border:'#e6ccd9',surface:'#fffafd',second:'#8888CC'}
  };
  const specs=[
    ['design','board','▧','디자인 구역'],['design','triangle','▶','삼각형'],['design','line','―','선'],['design','playerDecor','◀▶','재생 버튼 장식'],['design','music','♫','음악'],['design','video','▷','동영상'],
    ['structure','hero','Aa','대문'],['structure','photoBackground','▧','사진 배경'],['structure','card','□','내용 구역'],['structure','fold','⌄','접기'],['structure','numberedFold','01','번호·두 줄 접기'],['structure','columns','▥','2열 카드'],
    ['structure','responsiveCards','▥','반응형 카드'],['structure','twoCards','Ⅱ','2열 ↔ 1열 카드'],['structure','threeCards','Ⅲ','3열 ↔ 1열 카드'],['structure','choiceCards','⌄','선택형 접기 카드'],
    ['structure','threeDoors','∩','가변 폭 세 문'],['structure','scoreChecks','✓','점수와 확인란'],['structure','stepDrawers','10','10단 서랍'],
    ['structure','webpCover','▧','움직이는 WebP 표지'],['structure','linkCard','↗','카드 전체 링크'],
    ['site','copyNote','¶','복사용 노트'],['site','optionNote','☑','옵션 조립 노트'],['site','firstMessage','✎','퍼메 선택기'],['site','widthNote','↔','창 너비별 노트 · PC'],
    ['site','scrollNote','↕','고정 제목 스크롤'],['site','progressBar','▰','진행 막대'],['site','hoverHint','◌','흐림 효과'],['site','anchorScene','⊹','자유 배치'],
    ['text','highlighter','▰','여러 줄 형광펜'],
    ['text','heading','H','제목'],['text','paragraph','¶','본문'],['text','textFragment','Aa','글자 조각 · 부분 강조'],['text','quote','“','인용'],['text','list','≡','목록'],
    ['content','image','▧','이미지'],['content','circleImage','◉','원형 이미지'],['content','gallery','⊞','이미지 2×2'],['content','table','▤','정보 표'],['content','link','↗','링크 버튼'],['content','gradientLink','↗','그라데이션 테두리 버튼'],
    ['content','squarePhoto','□','정사각형 사진 액자'],['content','captionPhoto','▧','사진과 설명'],['content','foldPhoto','⌄','사진 접기'],
    ['structure','rectangle','□','네모 도형'],['structure','circle','○','원 도형'],['text','textBox','T','텍스트 상자'],
    ['detail','callout','!','안내 상자'],['detail','divider','―','구분선'],['detail','code','‹›','코드 문장'],['detail','meta','01','정보 띠']
  ];
  const font="font-family:'Pretendard Variable',Pretendard,'Noto Sans KR','Malgun Gothic',sans-serif;";
  // Guide §7-7-1. Only painted text on light paper uses A4. Keep the native
  // marker and interactive labels independent of transparent text and shadows.
  const paper=color=>`background:linear-gradient(${color},${color});`;
  const ink=color=>`color:transparent;text-shadow:0 0 0 ${color};background-color:rgba(0,0,0,0.004);`;
  const tint='background:rgba(128,128,128,0.10);';
  function minimal(type){
    const base=font;
    const white=paper('#ffffff'),black=ink('#000000');
    return {
      hero:`<div style="padding:24px;${white}${base}"><h1 style="margin:0;font-size:28px;${black}">제목</h1></div>`,
      card:`<div style="padding:20px;${white}${base}"><p style="margin:0;${black}">내용</p></div>`,
      fold:`<details style="margin:16px 0;${base}"><summary style="padding:16px;">접기 제목</summary><div style="padding:16px;"><p style="margin:0;">내용</p></div></details>`,
      columns:`<table style="width:100%;border:0;border-collapse:separate;border-spacing:12px;${base}"><tbody><tr style="border:0;"><td style="width:50%;padding:16px;border:0;vertical-align:top;${white}${black}">내용</td><td style="width:50%;padding:16px;border:0;vertical-align:top;${white}${black}">내용</td></tr></tbody></table>`,
      heading:`<h2 style="margin:16px 0;font-size:24px;${base}">제목</h2>`,
      paragraph:`<p style="margin:16px 0;line-height:1.7;${base}">내용을 입력하세요.</p>`,
      quote:`<blockquote><div style="padding:16px;border-left:2px solid #dddddd;${base}">인용문</div></blockquote>`,
      list:`<ul style="padding-left:24px;line-height:1.7;${base}"><li>내용</li><li>내용</li></ul>`,
      image:`<img alt="이미지 설명" style="${ArcaCore.imageStyle}">`,
      link:`<div style="margin:16px 0;${base}"><a href="#" style="text-decoration:none;"><span style="display:inline-block;padding:12px 20px;border:1px solid #dddddd;color:#000000;background:#ffffff;">링크</span></a></div>`,
      callout:`<div style="padding:16px;${base}">안내 내용</div>`,
      divider:'<hr style="margin:20px 0;border:0;border-top:1px solid #dddddd;">',
      code:'<pre style="padding:16px;white-space:pre-wrap;">내용</pre>'
    }[type];
  }
  // Keep the wrapping row separate from fixed two-column tables.
  function cardRow(p,fold,three=false){
    const row=`display:inline-flex;flex-wrap:wrap;align-items:${fold?'flex-start':'stretch'};gap:12px;width:100%;box-sizing:border-box;vertical-align:top;margin:14px 0;line-height:1.65;${font}`;
    const cards=[p.accent,p.second,p.accent].map((accent,i)=>{
      const style=`flex:1 1 190px;min-width:0;max-width:100%;box-sizing:border-box;border:1px solid ${p.border};border-top:4px solid ${accent};border-radius:12px;`;
      // §8-1E. Keep the visual border and padding inside the measured flex item.
      const column='box-sizing:border-box;min-width:0;max-width:100%;flex:1 1 max(0px,calc((480px - 100%) * 999));';
      const label=['첫 번째','두 번째','세 번째'][i];
      if(fold)return `<details style="${style}${tint}"><summary style="padding:14px 16px;font-weight:700;">${label} 선택지</summary><p style="margin:0;padding:0 16px 16px;">펼쳤을 때 보일 내용을 적으세요.</p></details>`;
      const frame=three?`border:1px solid ${p.border};border-top:4px solid ${accent};border-radius:12px;`:style;
      const body=`<div style="${frame}padding:16px;background:linear-gradient(135deg,${p.surface},${p.soft});"><h3 style="margin:0 0 6px;font-size:17px;${ink(p.ink)}">${label} 카드</h3><p style="margin:0;font-size:15px;${ink(p.ink)}">소개할 내용을 적으세요.</p></div>`;
      return three?`<div style="${column}">${body}</div>`:body;
    });
    return `<div style="${row}">\n  ${cards.join('\n  ')}\n</div>`;
  }
  // Guide §8-1F. Let the content box decide how many cards fit. Never fix the text height.
  const blockBase=`${font}box-sizing:border-box;max-width:100%;word-break:normal;word-wrap:break-word;`;
  function twoCards(p){
    const cell='display:inline-block;vertical-align:top;box-sizing:border-box;width:max(48%,min(99%,calc((520px - 100%) * 999)));margin:0 0.5% 10px;text-align:left;font-size:15px;line-height:1.7;';
    const card=(accent,title,text)=>`<div style="${cell}padding:16px;border:1px solid ${p.border};border-top:4px solid ${accent};border-radius:12px;background:linear-gradient(135deg,${p.surface},${p.soft});">
    <h3 style="margin:0 0 6px;font-size:17px;line-height:1.5;${ink(p.ink)}">${title}</h3>
    <p style="margin:0;${ink(p.ink)}">${text}</p>
  </div>`;
    return `<div style="${blockBase}width:100%;margin:16px 0 6px;font-size:0;line-height:0;text-align:center;">
  ${card(p.accent,'해안선 열차','바다가 보이는 창가에 앉아 등대를 찾아보세요.')}
  ${card(p.second,'숲길 열차','소나무 숲을 지나면 작은 산책로가 나옵니다.')}
</div>`;
  }
  // Guide §8-1H. Of the 24px reserved, use two 11px gaps and leave 2px for rounding.
  function threeDoors(p){
    const door=(accent,title,gift,last=false)=>`<details style="display:inline-block;vertical-align:top;box-sizing:border-box;width:min(96px,calc((100% - 24px) / 3));margin-right:${last?'0':'11px'};font-size:14px;line-height:1.6;text-align:center;">
    <summary style="box-sizing:border-box;padding:32px 4px 12px;border-radius:48px 48px 6px 6px;border-bottom:4px solid ${accent};background:radial-gradient(circle at 50% 19px,${p.surface} 0 3px,transparent 3.5px),linear-gradient(${p.ink},${p.ink});color:#fff;text-shadow:none;font-weight:700;">${title}</summary>
    <div style="margin-top:4px;padding:10px 4px;border:1px solid ${p.border};border-radius:6px;${paper(p.soft)}${ink(p.ink)}">${gift}</div>
  </details>`;
    return `<div style="${blockBase}width:312px;margin:18px auto;text-align:center;font-size:0;line-height:0;">
  <p style="margin:0 0 12px;font-size:15px;line-height:1.65;">문을 열어 선물을 확인하세요.</p>
  ${door(p.accent,'달의 문','은빛 열쇠')}${door(p.second,'별의 문','유리구슬')}${door(p.accent,'해의 문','금빛 깃털',true)}
</div>`;
  }
  // The score is editable text. Each result opens below it in normal flow.
  function scoreChecks(p){
    const check=(title,body)=>`<details style="margin:8px 0 0;border:1px solid ${p.border};border-radius:10px;">
    <summary style="padding:11px 14px;font-weight:700;${tint}border-radius:9px;">${title}</summary>
    <p style="margin:0;padding:12px 14px;border-radius:0 0 9px 9px;${paper(p.surface)}${ink(p.ink)}">${body}</p>
  </details>`;
    return `<div style="${blockBase}width:420px;margin:18px auto;font-size:15px;line-height:1.7;text-align:left;">
  <div style="padding:18px 12px;text-align:center;border-bottom:4px solid ${p.accent};border-radius:12px;${paper(p.ink)}color:#fff;text-shadow:none;">
    <div style="font-size:14px;font-weight:700;">여행 점수</div>
    <div style="margin-top:4px;font-size:32px;line-height:1.3;font-weight:800;">80점</div>
  </div>
  ${check('점수 내역','역 방문 50점 · 여행 기록 30점')}
  ${check('다음 목표','마지막 역의 도장을 모으면 20점을 더 얻습니다.')}
</div>`;
  }
  // Guide §6N-12. Nest the next drawer outside the padded content to keep its full width.
  function stepDrawers(p){
    const stops=[
      ['승차권','낡은 승차권 뒷면에 작은 지도가 그려져 있다.'],
      ['지도','붉은 선을 따라가니 창가 좌석에 별표가 있다.'],
      ['창가 좌석','좌석 틈에 반으로 접은 엽서가 끼어 있다.'],
      ['엽서','“터널을 지날 때 창문을 봐.”'],
      ['터널','어두워진 유리창에 맞은편 선반이 비친다.'],
      ['선반','파란 가방 손잡이에 이름표가 달려 있다.'],
      ['이름표','이름 대신 종착역의 보관함 번호가 적혀 있다.'],
      ['보관함','문을 열자 작은 종이 상자가 나온다.'],
      ['종이 상자','상자 안에는 익숙한 글씨로 쓴 편지가 있다.'],
      ['편지','“긴 여행이었지? 뒤를 돌아봐.” 웃으며 손을 흔드는 친구가 보인다.']
    ];
    const drawers=stops.reduceRight((next,[title,text],i)=>{
      const n=String(i+1).padStart(2,'0'),accent=i%2?p.second:p.accent;
      return `<details style="margin:0;padding:0;">
  <summary style="margin-top:6px;padding:11px 14px;border-left:4px solid ${accent};border-radius:8px;${tint}font-weight:700;">${n} · ${title}</summary>
  <div style="padding:12px 16px;border-radius:0 0 8px 8px;${paper(p.surface)}">
    <div style="font-size:13px;font-weight:700;${ink(p.ink)}">${n} / ${stops.length}${next?'':' · 완료'}</div>
    <p style="margin:4px 0 0;${ink(p.ink)}">${text}</p>
  </div>
  ${next}
</details>`;
    },'');
    return `<div style="${blockBase}margin:16px 0;font-size:15px;line-height:1.7;text-align:left;">\n${drawers}\n</div>`;
  }
  function siteBlock(type,p){
    const border=`border:1px solid ${p.border};border-radius:12px;`;
    const card=`margin:16px 0;padding:18px;${border}border-left:4px solid ${p.accent};line-height:1.75;${font}${tint}`;
    const box=`display:block;padding:14px;${border}`;
    const note=(title,hint,body)=>`<div style="${card}">
  <div style="font-size:17px;font-weight:700;">${title}</div>
  <div style="font-size:14px;margin:4px 0 12px;">${hint} PC에서는 클릭 후 Ctrl+C, 모바일에서는 길게 눌러 선택한 뒤 복사하세요. 붙여넣은 내용을 확인하세요.</div>
  <span class="user-select-all" style="${box}">${body}</span>
</div>`;
    const line=(text,bold=false)=>`<span style="display:block;${bold?'font-weight:700;':''}">${text}</span>`;
    const option=(label,text,accent)=>`<details style="margin:8px 0;"><summary style="padding:5px 10px;border-left:3px solid ${accent};"><span class="user-select-none">${label}</span></summary><div style="padding:6px 12px;">${text}</div></details>`;
    switch(type){
      case 'copyNote':return note('복사용 노트','아래 본문을 선택하세요.','복사할 내용을 입력하세요.');
      case 'optionNote':return note('옵션 조립 노트','필요한 항목을 펼치고 굵은 첫 줄을 선택하세요.',
        line('당신은 여행자의 길잡이입니다.',true)+
        option('말투','짧고 부드러운 존댓말로 말합니다.',p.accent)+
        option('배경','밤 기차가 바닷가 역에 도착했습니다.',p.second)+
        line('여행자의 대답을 기다립니다.'));
      case 'firstMessage':{
        const path=(title,message)=>`<details style="margin-top:10px;${border}"><summary style="padding:12px;font-weight:700;${tint}">${title}</summary><div style="padding:12px;"><span class="user-select-all" style="display:block;">${message}</span></div></details>`;
        return `<div style="margin:16px 0;line-height:1.65;${font}">
  <div>원하는 장면을 열고 대사만 선택해 복사하세요. 앱에서는 대사를 길게 눌러 범위를 맞추세요.</div>
  ${path('01 · 플랫폼에서 만나기','막차까지 십 분 남았어. 같이 갈래?')}
  ${path('02 · 편지를 남기기','이 역에서 널 기다릴게.')}
</div>`;
      }
      case 'widthNote':return note('창 너비별 노트','창 너비가 바뀌면 첫 줄부터 다시 선택하세요.',
        line('여행 안내',true)+'<span class="d-block d-md-none">좁은 창에 표시할 문장입니다.</span><span class="d-none d-md-block">넓은 창에 표시할 문장입니다.</span>'+line('즐거운 여행 되세요.'));
      case 'scrollNote':return `<span class="overflow-y-auto position-relative" style="display:block;margin:16px 0;height:168px;${border}background:linear-gradient(135deg,${p.surface},${p.soft});${font}line-height:1.75;">
  <span class="sticky-top" style="display:block;padding:10px 16px;border-bottom:2px solid ${p.accent};${paper(p.surface)}font-weight:700;${ink(p.ink)}">여행 기록</span>
  ${['첫 역에서 작은 지도 한 장을 받았다.','창밖으로 바다가 보이기 시작했다.','낯선 역에 잠시 내려 바람을 쐬었다.','다음 목적지에 작은 별을 그렸다.'].map(text=>`<span style="display:block;padding:12px 16px;${ink(p.ink)}">${text}</span>`).join('\n  ')}
</span>`;
      case 'progressBar':return `<details style="${card}"><summary style="font-weight:700;">진행 상황 보기</summary><div style="margin:10px 0 6px;">진행률 65%</div><span class="progress" style="height:14px;background:linear-gradient(#e7e6f0,#e7e6f0);"><span class="progress-bar progress-bar-striped progress-bar-animated" style="width:65%;background-color:${p.ink};">&nbsp;</span></span></details>`;
      case 'hoverHint':return `<div data-arca-pair="hint" style="${card}"><span class="user-recent">마우스를 올려 확인하세요 · <span class="emoticon blur">푸른 봉투</span></span><details style="margin-top:10px;"><summary>글자로 확인하기</summary><div style="padding:8px 0;">푸른 봉투</div></details></div>`;
      case 'anchorScene':return `<span class="position-relative overflow-hidden" style="display:block;height:160px;margin:16px 0;border-radius:14px;background:linear-gradient(150deg,#242440,#484879);${font}">
  <span class="position-absolute top-0 start-50 translate-middle-x pe-none" style="display:block;width:48px;height:48px;margin-top:26px;border-radius:50%;background:linear-gradient(145deg,#fff4d9,#DDAACC);box-shadow:0 0 22px #DDAACC66;font-size:0;line-height:0;">&nbsp;</span>
  <span class="position-absolute bottom-0 start-50 translate-middle-x" style="display:block;margin-bottom:24px;color:#fff;font-size:18px;font-weight:700;">달빛 정거장</span>
</span>`;
    }
  }
  function make(type,palette='minimal') {
    if(type==='numberedFold')return window.ArcaEasy.foldBlock();
    const p=palettes[palette]||palettes.minimal;
    if(type==='twoCards')return twoCards(p);
    if(type==='threeDoors')return threeDoors(p);
    if(type==='scoreChecks')return scoreChecks(p);
    if(type==='stepDrawers')return stepDrawers(p);
    if(type==='threeCards')return cardRow(p,false,true);
    if(type==='responsiveCards'||type==='choiceCards')return cardRow(p,type==='choiceCards');
    const site=siteBlock(type,p);
    if(site)return site;
    if(type==='highlighter'){
      const marker=({minimal:'#f4d9ec',lavender:'#dbdbf5',rose:'#f4d9ec',sand:'#f2e0c9',berry:'#f2cdde'})[palette]||p.soft;
      return `<div style="margin:12px 0;line-height:2.25;${font}"><span style="box-decoration-break:clone;padding:3px 8px;border-radius:8px;background:linear-gradient(120deg,${p.soft},${marker});${ink(p.ink)}">여러 줄에 걸쳐 강조할 문장을 입력하세요.</span></div>`;
    }
    if(palette==='minimal'&&minimal(type))return minimal(type);
    const base=font;
    const text=ink(p.ink),muted=ink(p.muted);
    const t={
      textFragment:`<span style="color:${p.ink};">글자</span>`,
      board:window.ArcaLayout.board(),
      triangle:window.ArcaLayout.triangle('right',p.accent),
      playerDecor:window.ArcaLayout.decoration(p.accent,p.second),
      line:`<div style="width:160px;height:2px;background:${p.accent};font-size:0;line-height:0;">&nbsp;</div>`,
      rectangle:`<div style="width:180px;max-width:100%;height:120px;box-sizing:border-box;border:1px solid ${p.accent};background:#ffffff;${base}line-height:0;">&nbsp;</div>`,
      circle:`<div style="width:160px;max-width:100%;aspect-ratio:1;box-sizing:border-box;border:1px solid ${p.accent};border-radius:50%;background:#ffffff;${base}line-height:0;">&nbsp;</div>`,
      textBox:`<div style="width:240px;max-width:100%;padding:12px;box-sizing:border-box;${paper('#ffffff')}${base}${text}">텍스트를 입력하세요.</div>`,
      circleImage:'<img data-arca-image-frame="true" alt="이미지 설명" style="width:160px;max-width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-radius:50%;box-sizing:border-box;">',
      hero:`<div style="padding:40px 30px;background:linear-gradient(135deg,${p.soft},${p.surface});border-bottom:1px solid ${p.border};${base}">\n  <p style="margin:0 0 12px;font-size:11px;letter-spacing:3px;${muted}">YOUR STORY · YOUR SPACE</p>\n  <h1 style="margin:0;font-size:34px;line-height:1.4;${text}">이야기가 시작되는 곳</h1>\n  <p style="margin:14px 0 0;font-size:15px;line-height:1.8;${muted}">이곳에 소개 문장을 적어주세요.</p>\n</div>`,
      card:`<div style="margin:20px 24px;padding:24px;${paper(p.surface)}border:1px solid ${p.border};border-radius:10px;${base}">\n  <h2 style="margin:0 0 10px;font-size:21px;${text}">새로운 이야기</h2>\n  <p style="margin:0;font-size:15px;line-height:1.8;${text}">텍스트, 이미지, 표 등 필요한 요소를 자유롭게 담아보세요.</p>\n</div>`,
      fold:`<details style="margin:18px 24px;border:1px solid ${p.border};border-radius:8px;${base}">\n  <summary style="padding:16px 20px;${tint}font-weight:700;font-size:16px;">펼쳐서 읽어보세요</summary>\n  <div style="padding:22px;font-size:15px;line-height:1.8;">접혀 있는 내용입니다. 이 구역 안에 다른 블록도 넣을 수 있어요.</div>\n</details>`,
      columns:`<table style="width:100%;border:0;border-collapse:separate;border-spacing:12px;${base}"><tbody><tr style="border:0;">\n  <td style="width:50%;padding:20px;border:1px solid ${p.border};vertical-align:top;${paper(p.soft)}"><h3 style="font-size:17px;margin:0 0 10px;${text}">첫 번째 카드</h3><p style="font-size:14px;line-height:1.8;margin:0;${text}">짧은 설명을 입력하세요.</p></td>\n  <td style="width:50%;padding:20px;border:1px solid ${p.border};vertical-align:top;${paper(p.surface)}"><h3 style="font-size:17px;margin:0 0 10px;${text}">두 번째 카드</h3><p style="font-size:14px;line-height:1.8;margin:0;${text}">짧은 설명을 입력하세요.</p></td>\n</tr></tbody></table>`,
      heading:`<h2 style="margin:26px 24px 12px;font-size:25px;line-height:1.5;${base}">새로운 제목</h2>`,
      paragraph:`<p style="margin:16px 24px;font-size:15px;line-height:1.9;${base}">전하고 싶은 이야기를 적어주세요. 미리보기에서 이 문장을 누르면 오른쪽에서 내용을 바꿀 수 있어요.</p>`,
      quote:`<blockquote style="margin:22px 24px;"><div style="padding:18px 24px;border-left:3px solid ${p.accent};${paper(p.soft)}${base}"><p style="margin:0;font-size:21px;line-height:1.7;${text}">오래 기억하고 싶은 한 문장.</p><p style="margin:10px 0 0;font-size:12px;${muted}">— 이름 또는 출처</p></div></blockquote>`,
      list:`<ul style="margin:20px 24px;padding-left:24px;font-size:15px;line-height:2;${base}">\n  <li>첫 번째 내용</li>\n  <li>두 번째 내용</li>\n  <li>세 번째 내용</li>\n</ul>`,
      image:`<img alt="이미지 설명" style="${ArcaCore.imageStyle}">`,
      gallery:gallery(['','','',''],2,p),
      table:`<table style="width:100%;border:0;border-collapse:collapse;font-size:14px;${base}"><thead><tr style="border:0;"><th style="padding:13px;border:1px solid ${p.border};${paper(p.soft)}${text}text-align:left;">항목</th><th style="padding:13px;border:1px solid ${p.border};${paper(p.soft)}${text}text-align:left;">설명</th></tr></thead><tbody><tr style="border:0;"><td style="padding:13px;border:1px solid ${p.border};">첫 번째 항목</td><td style="padding:13px;border:1px solid ${p.border};">내용을 입력하세요</td></tr><tr style="border:0;"><td style="padding:13px;border:1px solid ${p.border};">두 번째 항목</td><td style="padding:13px;border:1px solid ${p.border};">내용을 입력하세요</td></tr></tbody></table>`,
      gradientLink:`<div style="margin:20px 0;text-align:center;"><a href="#" style="text-decoration:none;"><span style="display:inline-block;padding:2px;border-radius:14px;background:linear-gradient(135deg,${palette==='minimal'?'#8888CC':p.accent},${palette==='minimal'?'#DDAACC':p.second});"><span style="display:inline-block;padding:12px 24px;border-radius:12px;background:${p.surface};color:${p.ink};font-size:14px;font-weight:700;">다운로드</span></span></a></div>`,
      link:`<div style="margin:24px;text-align:center;"><a href="#" style="text-decoration:none;"><span style="display:inline-block;padding:13px 30px;border-radius:7px;background:linear-gradient(135deg,${p.accent},${p.second});color:#272133;font-size:14px;font-weight:700;">링크 이름을 입력하세요 ↗</span></a></div>`,
      callout:`<div style="margin:20px 24px;padding:18px 22px;border:1px solid ${p.border};border-left:4px solid ${p.accent};${tint}${base}"><strong style="font-size:15px;">알아두면 좋아요</strong><p style="margin:8px 0 0;font-size:14px;line-height:1.8;">추가 설명이나 안내를 적어주세요.</p></div>`,
      divider:`<div style="margin:30px 24px;height:2px;background:linear-gradient(90deg,${p.accent},${p.second},${p.surface});font-size:0;">&nbsp;</div>`,
      code:`<pre style="margin:22px 24px;padding:22px;border:1px solid ${p.border};border-radius:8px;${tint}font-family:Consolas,monospace;font-size:14px;line-height:1.8;white-space:pre-wrap;">여기에 코드나 인용할 원문을 입력하세요.</pre>`,
      meta:`<table style="width:100%;border:0;border-collapse:collapse;${base}"><tbody><tr style="border:0;"><td style="padding:12px;border:1px solid ${p.border};font-size:12px;text-align:center;"><strong>VERSION</strong><br>1.0</td><td style="padding:12px;border:1px solid ${p.border};font-size:12px;text-align:center;"><strong>TYPE</strong><br>기록</td><td style="padding:12px;border:1px solid ${p.border};font-size:12px;text-align:center;"><strong>STATUS</strong><br>작성 중</td></tr></tbody></table>`
    };
    return t[type]||t.paragraph;
  }
  function gallery(urls,columns=2,p=palettes.minimal,captions=[],images=[]){
    const e=window.ArcaCore.escape;
    const count=Math.max(1,Math.min(4,Math.trunc(Number(columns))||2));
    // Use a fixed share per item, including an incomplete final row. The flex
    // container ignores whitespace inserted between siblings by the editor.
    const share=count===3?'33.33%':(100/count)+'%';
    const cards=urls.map((url,index)=>{
      const caption=e(captions[index]||'이미지 '+(index+1));
      const src=url?` src="${e(url)}"`:'';
      const image=images[index]||{};
      const names=String(image.className||'').split(/\s+/).filter(name=>/^fr-[a-zA-Z0-9_-]+$/.test(name));
      const classes=names.length?` class="${e(names.join(' '))}"`:'';
      const original=image.originalUrl?` data-originalurl="${e(image.originalUrl)}"`:'';
      return `<div data-arca-gallery-item="" style="width:${share};flex:0 1 auto;min-width:0;max-width:100%;box-sizing:border-box;vertical-align:top;"><div style="padding:6px;"><p data-arca-caption="auto" style="margin:0 0 6px;font-size:12px;">${caption}</p><img${src}${classes}${original} alt="${caption}" style="${ArcaCore.imageStyle}"></div></div>`;
    });
    return `<div style="display:inline-flex;flex-wrap:wrap;align-items:flex-start;width:100%;max-width:100%;box-sizing:border-box;vertical-align:top;${font}">${cards.join('')}</div>`;
  }
  function blank(){return `<div style="max-width:900px;margin:0 auto;padding:24px;${font}"></div>`;}
  function starter(style='minimal'){if(style==='minimal')return `<div style="max-width:900px;margin:0 auto;padding:24px;${font}">
${make('heading')}
${make('paragraph')}
${make('fold')}
</div>`;return `<div style="max-width:900px;margin:0 auto;padding:0 0 28px;background:rgba(136,136,204,0.04);font-family:'Malgun Gothic',sans-serif;">
<div style="padding:40px 32px 32px;background:linear-gradient(120deg,#f0eff8,#fbf2f8);border-bottom:1px solid #dcd8ea;">
  <p style="margin:0 0 14px;font-size:11px;letter-spacing:4px;${ink('#706a86')}">A LITTLE SPACE FOR YOUR STORIES</p>
  <h1 style="margin:0;font-size:36px;line-height:1.4;${ink('#34314d')}">나의 작은 기록실</h1>
  <p style="margin:14px 0 0;font-size:15px;line-height:1.8;${ink('#706a86')}">좋아하는 장면과 오래 남기고 싶은 이야기들.</p>
</div>
<p style="margin:24px 32px;font-size:15px;line-height:1.9;">이 문장을 눌러보세요. 오른쪽에서 내용을 바꾸거나 아래 코드를 직접 수정하면 미리보기에도 바로 반영돼요.</p>
<div style="margin:24px 32px;padding:22px 24px;border:1px solid #dcd8ea;border-radius:10px;${paper('#ffffff')}">
  <p style="margin:0 0 8px;font-size:11px;letter-spacing:2px;${ink('#706a86')}">01 / INTRODUCTION</p>
  <h2 style="margin:0 0 10px;font-size:22px;${ink('#34314d')}">접기 밖에도, 자유롭게</h2>
  <p style="margin:0;font-size:14px;line-height:1.9;${ink('#514b65')}">소개글, 안내문, 캐릭터 카드, 이미지 모음까지.<br>왼쪽의 ‘블록 추가’에서 필요한 구성을 골라보세요.</p>
</div>
<details open style="margin:22px 32px;border:1px solid #dcd8ea;border-radius:8px;">
  <summary style="padding:15px 20px;${tint}font-size:15px;font-weight:700;">첫 번째 기록 — 펼쳐서 읽기</summary>
  <div style="padding:22px;${paper('#fbfaff')}border-radius:0 0 8px 8px;">
    <p style="margin:0;font-size:15px;line-height:1.9;${ink('#514b65')}">접기는 여러 구성 중 하나예요. 안쪽에는 본문과 표, 이미지도 넣을 수 있어요.</p>
    <p style="margin:14px 0 0;font-size:12px;${ink('#706a86')}">트리에서 요소를 끌면 위치를 바꿀 수 있어요.</p>
  </div>
</details>
<div style="margin:30px 32px;height:2px;background:linear-gradient(90deg,#8888CC,#DDAACC,#fbfaff);font-size:0;">&nbsp;</div>
<p style="margin:0 32px;font-size:12px;">MADE OF LITTLE MOMENTS · 나만의 이야기로 채워주세요.</p>
</div>`;}
  window.ArcaComponents={palettes,specs,make,gallery,starter,blank};
})();
