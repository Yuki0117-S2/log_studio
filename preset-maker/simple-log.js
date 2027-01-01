// Simple Log · GIM, integrated into Log Studio's preset editor.
window.PMSimple=(()=>{
 'use strict';
 const preset=()=>({id:'builtin-simple-log',kind:'simple-log',name:'Simple Log',category:'기록',
   description:'포스터 표지 · 대사 아이콘 · 다중 로그  /  GIM',special:[],accent:'#e2352c',paper:'#f7f7f5',ink:'#2b2b31',version:3,createdAt:Date.now()});
 const markup=`<style>
:host{--bg:#fafafa;--card:#ffffff;--field:#ffffff;--text:#45454b;--sub:#a2a2a8;--line:#ebebeb;--acc:#f1f1f2;--accText:#4a4a50;--accLine:#e2e2e4;--ctl:#c6c6cb;--ctlTrack:#ececee;--rule:#d6d6da;--cond:'Arial Narrow','Helvetica Neue',Arial,sans-serif;color-scheme:light}
@media (prefers-color-scheme:dark){:host{--bg:#222225;--card:#29292d;--field:#252528;--text:#d6d6d9;--sub:#8a8a90;--line:#38383d;--acc:#38383d;--accText:#d6d6d9;--accLine:#45454b;--ctl:#7c7c83;--ctlTrack:#3a3a3f;--rule:#4a4a50;color-scheme:dark}}
:host[data-theme=dark]{--bg:#222225;--card:#29292d;--field:#252528;--text:#d6d6d9;--sub:#8a8a90;--line:#38383d;--acc:#38383d;--accText:#d6d6d9;--accLine:#45454b;--ctl:#7c7c83;--ctlTrack:#3a3a3f;--rule:#4a4a50;color-scheme:dark}
:host[data-theme=light]{--bg:#fafafa;--card:#ffffff;--field:#ffffff;--text:#45454b;--sub:#a2a2a8;--line:#ebebeb;--acc:#f1f1f2;--accText:#4a4a50;--accLine:#e2e2e4;--ctl:#c6c6cb;--ctlTrack:#ececee;--rule:#d6d6da;color-scheme:light}
.dlgM{position:fixed;inset:0;z-index:100;background:rgba(40,40,45,.28);display:flex;align-items:center;justify-content:center;padding:16px}
.dlgC{background:var(--card);color:var(--text);border:1px solid var(--line);border-radius:3px;padding:18px;max-width:420px;width:100%;box-shadow:0 10px 30px rgba(0,0,0,.12)}
.dlgC p{margin:0 0 14px;white-space:pre-line}
.dlgC img{display:block;max-width:100%;max-height:50vh;margin:0 auto 10px;border:1px solid var(--line);background:#fff}
*{box-sizing:border-box}
:host{margin:0;background:var(--bg);color:var(--text);font-family:'Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif;font-size:14px;line-height:1.55}
.app{display:flex;gap:16px;padding:16px;max-width:1500px;margin:0 auto;align-items:flex-start}
.ed{flex:0 0 470px;max-width:100%}
.pv{flex:1 1 auto;min-width:0;position:sticky;top:16px}
@media (max-width:980px){.app{flex-direction:column}.ed{flex-basis:auto;width:100%}.pv{position:static;width:100%}}
.mast{display:flex;justify-content:space-between;font-family:var(--cond);font-size:9.5px;letter-spacing:3px;color:var(--sub);margin:6px 0 4px}
h1{font-family:var(--cond);font-size:34px;font-weight:800;letter-spacing:1px;line-height:1;margin:0 0 10px}
.sub{color:var(--sub);font-size:12px;margin:0 0 16px;padding-top:9px;border-top:1px solid var(--rule)}
.tabs{display:flex;gap:0;margin-bottom:14px;flex-wrap:wrap;border-bottom:1px solid var(--line);counter-reset:tb}
.tabs button{flex:1;background:transparent;color:var(--sub);border:0;border-bottom:2px solid transparent;border-radius:0;margin-bottom:-1px;padding:9px 4px 8px;font-weight:700}
.tabs button::before{counter-increment:tb;content:"0" counter(tb);font-family:var(--cond);font-size:9px;font-weight:400;vertical-align:super;margin-right:3px;letter-spacing:.5px}
.tabs button:hover{color:var(--text)}
.tabs button.on{background:transparent;color:var(--text);border-bottom-color:var(--ctl)}
.card{background:var(--card);border:1px solid var(--line);border-radius:3px;padding:14px 15px;margin-bottom:12px}
.card h2{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:800;letter-spacing:.5px;margin:0 0 12px}
.card h2::after{content:"";flex:1;height:1px;background:var(--line)}
label.t{display:block;font-size:11.5px;font-weight:700;margin:11px 0 4px;color:var(--sub);letter-spacing:.2px}
input[type=text],input[type=number],textarea,select{width:100%;background:var(--field);color:var(--text);border:1px solid var(--line);border-radius:2px;padding:8px 9px;font:inherit;font-size:13px}
input[type=text]:focus,input[type=number]:focus,textarea:focus,select:focus{outline:none;border-color:var(--sub)}
input[type=checkbox],input[type=radio]{accent-color:var(--ctl)}
input[type=range]{-webkit-appearance:none;appearance:none;height:18px;background:transparent;accent-color:var(--ctl)}
input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:var(--ctlTrack)}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;margin-top:-5px;border-radius:50%;background:var(--ctl);border:2px solid var(--card);box-shadow:0 0 0 1px var(--ctl)}
input[type=range]::-moz-range-track{height:4px;border-radius:2px;background:var(--ctlTrack)}
input[type=range]::-moz-range-progress{height:4px;border-radius:2px;background:var(--ctl)}
input[type=range]::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:var(--ctl);border:2px solid var(--card)}
input[type=range]:disabled{opacity:.5}
textarea{resize:vertical;min-height:70px}
textarea.body{min-height:150px;font-size:13px;line-height:1.6}
input[type=color]{width:44px;height:32px;border:1px solid var(--line);border-radius:2px;padding:2px;background:var(--field)}
input[type=range]{width:100%}
.row{display:flex;gap:8px;flex-wrap:wrap}.row>*{flex:1 1 120px}
.cline{display:flex;align-items:center;gap:6px 14px;flex-wrap:wrap}
.cline input.hex{margin-left:-8px}
.coverColors{border-top:1px solid var(--line);margin-top:12px;padding-top:10px}
.coverColors h3{font-size:13px;margin:0 0 7px}
.coverColors .pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(155px,100%),1fr));gap:8px 12px}
.coverColors .pair>div{display:grid;grid-template-columns:auto 1fr;gap:5px;align-items:center;font-size:12px}
.coverColors .pair label{white-space:nowrap}
.coverColors .pair label:nth-child(2){justify-self:end;font-size:11px}
.coverColors .pair input[type=checkbox]{vertical-align:middle;margin:0 4px 1px 0}
.coverColors .pair input.hex{margin:0;width:100%;min-width:0}
.coverColors .pair input:disabled{cursor:default}
.coverColors .pair input[type=color]:disabled{opacity:1}
.coverColors .pair input.hex:disabled{color:var(--sub);background:var(--bg)}
.cline>label{font-size:13px;display:inline-flex;align-items:center;gap:5px;margin:0}
button{background:var(--acc);color:var(--accText);border:1px solid var(--accLine);border-radius:2px;padding:8px 14px;font:inherit;font-weight:700;letter-spacing:.2px;cursor:pointer}
button:hover{opacity:1;filter:brightness(.97)}
button.ghost{background:transparent;color:var(--text);border:1px solid var(--line)}
button.ghost:hover{opacity:1;border-color:var(--sub)}
button.mini{padding:4px 9px;font-size:12px}
.hint{font-size:12px;color:var(--sub);margin-top:6px}
.hint code{background:var(--bg);border:1px solid var(--line);border-radius:2px;padding:0 4px;font-size:11px}
.item{border:1px solid var(--line);border-radius:3px;padding:10px;margin-bottom:10px;background:var(--bg)}
.item .head{display:flex;gap:6px;align-items:center;margin-bottom:6px}
.item .head b{flex:1;font-size:13px}
.kv{display:flex;gap:6px;margin-bottom:6px;align-items:center}
.kv input{flex:1}
.kvx{margin:-2px 0 14px;padding:0 0 10px 6px;border-bottom:1px dashed var(--line)}
.kvr{display:flex;gap:6px;margin-bottom:5px;align-items:center}
.kvr select{flex:0 0 38%;padding:4px;font-size:12px}
.kvr input[type=text]{flex:1;font-size:12px}
.kvx textarea{width:100%;min-height:60px;font-size:12px;line-height:1.6;margin-bottom:5px;box-sizing:border-box}
.dHead{display:flex;align-items:flex-end;justify-content:space-between;gap:6px;margin:4px 0 4px;font-size:11.5px;font-weight:700;color:var(--sub)}
.imgBtns{display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap}
select.imgPick{width:auto;max-width:170px;padding:4px 6px;font-size:12px}
.infoAdjust{margin-top:6px;padding:10px 12px;background:var(--bg);border:1px solid var(--line);border-radius:4px;font-size:12px}
.infoAdjust header{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px}
.infoAdjust select{width:auto;padding:4px 6px;font-size:12px}
.infoAdjust .icLine{display:grid;grid-template-columns:58px minmax(0,1fr) 40px;align-items:center;gap:6px;min-height:27px}
.infoAdjust output{font-variant-numeric:tabular-nums;text-align:right}
.infoAdjust .icLine[hidden],.infoAdjust[hidden]{display:none}
.infoAdjust button:disabled{opacity:.5;cursor:default}
.noZZ .zzOnly,.noZZ .kvx{display:none}
.pvbar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:10px}
.pvbar label{font-size:13px;margin-right:6px}
.stage{border:1px solid var(--line);border-radius:3px;padding:16px 10px;overflow:auto;flex:1 1 0;min-height:140px;overscroll-behavior-y:contain;transition:background .2s}
.pv>.card{display:flex;flex-direction:column;height:calc(100vh - 28px);height:calc(100dvh - 28px);margin-bottom:0;overflow:auto}
.pv>.card>:not(.stage){flex:none}
#pvNote,#warn{padding-right:126px}
@media(min-width:981px){.app{padding-bottom:12px}}
@media(max-width:980px){.pv>.card{height:auto;min-height:calc(100dvh - 32px)}.stage{overscroll-behavior-y:auto;flex:1 0 auto;max-height:80vh;min-height:300px}#pvNote,#warn{padding-right:0}}
.stage.light{background:#fff}.stage.dark{background:#222;color:#dcdcdc}
.stage .frame{margin:0 auto}
#warn:empty{display:none} #warn{overflow-wrap:anywhere}
.warn{font-size:12px;color:#b4532a;margin-top:6px;white-space:pre-line}
.ok{font-size:12px;color:var(--sub);margin-top:6px}
[hidden]{display:none!important}
.noicon .iconField{display:none}
#frame [data-pl],#frame [data-pi],#frame [data-pend]{cursor:pointer;border-radius:3px}
#frame [data-pl]:hover,#frame [data-pi]:hover,#frame [data-pend]:hover{box-shadow:0 0 0 1px rgba(110,120,150,.45)}
#frame .pvsel{box-shadow:0 0 0 2px #3b82f6!important}
#frame textarea.pvedit{display:block;width:100%;box-sizing:border-box;min-height:56px;margin:0 0 10px;padding:8px;font:inherit;line-height:1.7;color:#222;background:#fff;border:2px solid #3b82f6;border-radius:4px;resize:vertical}
.mobbar{margin:0 0 8px;padding:8px 10px;border-radius:2px;background:var(--field);border:1px dashed var(--sub);font-size:12px;line-height:1.6}
.mk{font-size:11px}
.pvtools{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:8px;margin-bottom:8px;border:1px solid var(--line);border-radius:3px;background:var(--bg)}
.pvtools button:disabled,.pvtools select:disabled{opacity:.55;cursor:default}
.pvtools select{width:auto;min-width:96px;padding:5px 6px;font-size:12px}
.pvSize{display:flex;align-items:center;gap:8px;flex:1 1 100%;font-size:12px;color:var(--sub);padding-top:2px}
.pvSize input[type=range]{flex:1;max-width:260px}
.pvSize b{min-width:74px;color:var(--text);font-weight:600}
.pvSize.dis{opacity:.45}
.seg{display:inline-flex;align-items:center;gap:4px;margin-left:6px}
.seg button.on{border-color:var(--ctl);background:var(--acc);box-shadow:0 0 0 1px var(--ctl)}
.pvSize{flex-wrap:wrap}
input.hex{width:88px;display:inline-block;margin-left:6px;vertical-align:top;font-family:Consolas,Monaco,monospace;font-size:12px;padding:7px 8px;text-transform:uppercase}
input.hex.bad{border-color:#b4532a}
.imgItem{display:flex;gap:10px;align-items:flex-start}
.imgItem .thumb{flex:0 0 72px;height:72px;border:1px solid var(--line);border-radius:2px;background-color:#fff;background-position:center;background-size:contain;background-repeat:no-repeat;display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--sub);text-align:center}
.imgItem .f{flex:1;min-width:0}
.imgItem .f input{margin-bottom:5px}
.imgItem .opts{display:flex;gap:6px;margin-bottom:5px;align-items:center;font-size:12px;color:var(--sub)}
.imgItem .opts select,.imgItem .opts input{width:auto;flex:1;padding:5px 6px;font-size:12px;margin:0}
.imgItem .btns{display:flex;gap:5px;flex-wrap:wrap}
.dlgBox{margin:2px 0 6px;font-size:12px}
.dlgBox>summary{cursor:pointer;color:var(--sub)}
.dlgIn{display:flex;gap:10px;margin-top:6px;align-items:flex-start}
.dlgIn .crop{flex:0 0 64px;height:64px;border:1px solid var(--line);border-radius:2px;background-color:#fff;background-repeat:no-repeat}
.dlgIn label{display:block;margin-bottom:4px}
.dlgIn input[type=text]{margin-bottom:5px}
.iconMk{margin:6px 0;padding:6px 8px;border:1px dashed var(--line);border-radius:2px}
.cropS{display:grid;grid-template-columns:auto 1fr;gap:2px 8px;align-items:center;color:var(--sub)}
.cropS.dis{opacity:.45}
.tag{font-family:Consolas,Monaco,monospace;font-size:11px;color:var(--sub)}
.miss{color:#b4532a}
.pgroup{font-family:var(--cond);font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:var(--sub);margin:12px 0 6px}
.presets{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px}
.preset{display:flex;align-items:center;gap:7px;background:var(--field);border-radius:2px;color:var(--text);border:1px solid var(--line);padding:7px 9px;font-weight:600;font-size:12px;text-align:left}
.preset.on{border-color:var(--ctl);box-shadow:0 0 0 1px var(--ctl)}
.sw{display:inline-flex;border-radius:2px;overflow:hidden;border:1px solid rgba(0,0,0,.15);flex:0 0 auto}
.sw i{display:block;width:8px;height:22px}
.toast{position:fixed;right:16px;bottom:20px;background:var(--card);color:var(--accText);border:1px solid var(--accLine);box-shadow:0 4px 14px rgba(0,0,0,.08);padding:10px 16px;border-radius:2px;font-weight:700;opacity:0;transform:translateY(20px);transition:.25s;pointer-events:none}
.toast.show{opacity:1;transform:none}
@media(max-width:980px){.app{padding-bottom:calc(82px + env(safe-area-inset-bottom,0px))}}
.tabs button{white-space:nowrap}
@media(max-width:510px){
 .tabs button{padding-inline:2px;font-size:13px;min-width:0}
 .tabs button::before{display:none}
}
#fastCopy,.toast{right:calc(16px + env(safe-area-inset-right,0px))}
#fastCopy{position:fixed;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:90;
 display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:10px 16px;
 border:1px solid transparent;border-radius:24px;font-size:13px;background:var(--text);color:var(--card);
 box-shadow:0 3px 14px rgba(0,0,0,.18);touch-action:manipulation}
#fastCopy:hover{filter:brightness(1.12)}
#fastCopy:focus-visible{outline:2px solid var(--text);outline-offset:3px}
.toast{bottom:calc(70px + env(safe-area-inset-bottom,0px));max-width:calc(100vw - 40px);overflow-wrap:anywhere;z-index:91}
.credit{display:flex;align-items:center;gap:14px;font-family:var(--cond);font-size:10px;letter-spacing:3px;color:var(--sub);margin:14px 0 22px}
.credit::before,.credit::after{content:"";flex:1;height:1px;background:var(--line)}
#clearImages:not(:disabled){color:#b24a49;border-color:rgba(178,74,73,.35)}
#logList .head{flex-wrap:wrap}
#logList .head b{white-space:nowrap}
#logList .hidden-label{display:inline-block;color:#554783;background:#ebe8f5;border:1px solid #c9c1e1;padding:2px 7px;border-radius:2px;font-size:12px}
#clearImages:disabled{opacity:.45;cursor:default}
.trayActions{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}
.trayActions span{font-size:12px;color:var(--sub)}
.fmtGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(168px,100%),1fr));gap:10px 12px}
.fmtGrid label.t{margin:0 0 4px}
.fmtGrid select{min-width:0;font-size:12px;padding:7px 5px}
.fmtSample{margin-top:12px;border:1px solid var(--line);padding:14px;background:var(--field);text-align:center;color:var(--text);overflow-wrap:anywhere}
.fmtSample .sampleHead{font-size:18px;font-weight:700;letter-spacing:.4px}
.fmtSample .sampleBody{text-align:left;line-height:1.75;font-size:14px}
.fmtSample .sampleName{font-weight:700;font-size:13px;margin-right:8px}
#styleReset{margin-left:auto}
#fontNote{margin:5px 0 10px}
#fontOptions{border:1px solid var(--line);border-radius:3px;padding:0 10px}
#fontOptions summary{font-size:12px;font-weight:700;cursor:pointer;padding:9px 0}
#fontStatus{float:right;color:var(--sub);font-weight:400}
#typeSettings{padding:3px 0 12px}
#logList .imgBtns{justify-content:flex-end;min-width:0}
#logList .imgBtns button{white-space:nowrap}
#logList .imgBtns .imgPick{max-width:min(156px,100%)}
#commentImgs{max-width:100%}
.ratioBox{padding:8px 0;max-width:100%;font-size:12px}
.ratioBox .ratioInputs{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.ratioBox input{width:66px;max-width:100%;min-width:0;flex:1 1 42px;padding:5px;font-size:13px}
.ratioBox small{font-size:11px;color:var(--sub);display:block;margin-top:4px}
.ratioBox small.invalid{color:#be562d}
.dlgIn .f{min-width:0}
.dlgIn select[data-g=shape]{max-width:100%}
:host{display:block;--bg:#f2efe8;--card:#faf8f3;--field:#faf8f3;--text:#22201c;--sub:#6b655a;--line:#d9d3c7;--acc:#ebe8f5;--accText:#372d80;--accLine:#ada4d3;--ctl:#5146a0;--ctlTrack:#d9d3c7;color-scheme:light}
.app{display:grid;grid-template-columns:minmax(380px,40.3%) minmax(0,1fr);align-items:start;max-width:none;gap:0;padding:0}
.ed{min-width:0;min-height:calc(100dvh - 136px);background:var(--card);padding:0 26px 80px;border-right:1px solid var(--line)}
.ed>.tabs{margin:0 -26px 18px;padding:0 26px;gap:22px}
.tabs button{padding:14px 0;flex:none;font-weight:500;font-size:14px}
.tabs button::before{display:none}
.tabs button.on{color:#372d80;font-weight:700}
.parts{margin:0 0 16px;display:flex;gap:6px}
.parts button{background:none;color:var(--sub);border:1px solid var(--line);padding:6px 14px}
.parts button.on{color:#372d80;background:var(--acc);border-color:var(--accLine)}
.ed .card{padding:16px 0;border:0;border-top:1px solid var(--line);margin:0}
.ed [data-page]>.card:first-child{border-top:0;padding-top:0}
.ed h2{font:700 16px 'Noto Serif KR',serif;color:var(--text)}
.ed .hint,.pv .hint,.pm-help{font-size:12px;line-height:1.65;color:var(--sub);overflow-wrap:anywhere}
.pm-help{margin:10px 0 18px}.pm-help summary{color:#5146a0;cursor:pointer}
.ed input,.ed textarea,.ed select,.app button,.app .item,#fastCopy{border-radius:2px}
.ed input:focus,.ed textarea:focus{border-color:#5146a0}
.pv{position:sticky;top:64px;width:100%;background:#e8e6df;min-height:calc(100dvh - 136px)}
.pv>.card{padding:0 18px 12px;border:0;background:transparent;height:calc(100dvh - 68px);min-height:470px}
.pvbar{display:flex;align-items:center;flex-wrap:wrap;gap:10px;padding:14px 0}
.pvbar:before{content:'미리보기';font-weight:700;margin-right:auto}
.stage{flex:1 1 0;min-height:240px;max-height:none}
.stage.light{background:#efeee9}
[hidden]{display:none!important}
@media(max-width:1250px){.app{grid-template-columns:44% 56%}}
@media(max-width:850px){
 .app{display:block}.ed{padding:0 16px 84px;border:0}.ed>.tabs{margin-inline:-16px;padding:0 16px}
 :host(:not([preview])) .pv,:host([preview]) .ed{display:none}
 .pv{position:static}.pv>.card{padding:0 8px 12px;height:calc(100dvh - 16px)}
 .stage{padding:10px 4px;overflow:auto}.pvbar{gap:7px}.pvbar:before{display:none}
}
@media(max-width:850px){
 :host([preview]) #fastCopy{position:static;margin:12px 16px 24px}
 :host([preview]) .pv>.card{height:auto;min-height:0;padding-bottom:12px}
 :host([preview]) .stage{flex:0 0 auto;height:74dvh;max-height:none}
}
</style>
<div class="app">
<div class="ed">
  <div class="mobbar" id="mobBar2" hidden>📱 <b>모바일 크기 편집 중</b> · 📱 표시 슬라이더는 모바일 값으로 저장돼요 (미리보기에서 PC로 돌리면 PC 값 편집)</div>
  <div class="tabs">
    <button type="button" data-tab="content" class="on">내용</button>
    <button type="button" data-tab="images">이미지</button>
    <button type="button" data-tab="style">모양</button>
    <button type="button" data-tab="data">데이터</button>
  </div>
  <div class="parts">
    <button type="button" data-tab="cover" class="on">표지</button>
    <button type="button" data-tab="info">정보</button>
    <button type="button" data-tab="logs">로그</button>

  </div>

  <!-- 표지·정보 -->
  <div data-page="cover">
    <div class="card"><h2>표지</h2>
      <label class="t" for="coverPick">보관함에서 표지 선택</label>
      <div class="row"><select id="coverPick" style="flex:1;min-width:0"></select>
        <button type="button" id="coverFile" class="ghost mini" style="width:auto;flex:0 0 auto;padding:7px 12px;">파일 추가</button></div>
      <p class="hint" id="coverHint" aria-live="polite">보관함의 그림을 고르거나 아래에 주소를 입력하세요.</p>
      <label class="t" for="coverImg">표지 이미지 주소</label>
      <input type="text" id="coverImg" data-k="cover.img" placeholder="//ac.arca.live/...  (HTML 모드에서 복사한 src 그대로)">
      <div class="row">
        <div><label class="t">이미지 가로 위치 <span id="coverXv"></span></label><input type="range" id="coverX" data-k="cover.x" min="0" max="100"></div>
        <div><label class="t">이미지 세로 위치 <span id="coverYv"></span></label><input type="range" id="coverY" data-k="cover.y" min="0" max="100"></div>
      </div>
      <div class="row">
        <div><label class="t">이미지 확대 <span id="coverZv"></span></label><input type="range" id="coverZ" data-k="cover.zoom" min="100" max="300" step="5"></div>
        <div><label class="t">표지 높이 <span id="coverHv"></span></label><input type="range" id="coverH" data-k="cover.h" min="40" max="220"></div>
      </div>

      <label class="t">바깥 여백 (종이색 테두리) <span id="coverInv"></span></label><input type="range" id="coverIn" data-k="cover.inset" min="0" max="40" step="2">
      <label class="t" for="coverTitle">제목</label>
      <input type="text" id="coverTitle" data-k="cover.title">
      <div class="row">
        <div><label class="t" for="coverMarkL">왼쪽 위 작은 문구</label><input type="text" id="coverMarkL" data-k="cover.markL"></div>
        <div><label class="t" for="coverMarkR">오른쪽 위 작은 문구</label><input type="text" id="coverMarkR" data-k="cover.markR"></div>
      </div>
      <label style="font-size:13px;display:block;margin:2px 0 6px"><input type="checkbox" id="coverPh" data-k="cover.ph"> 표지 이미지가 없을 때 기본 그라데이션 깔기</label>
      <p class="hint">비운 쪽은 표시되지 않습니다.</p>




      <label class="t" for="coverLines">아래 작은 글 <span style="font-weight:400">(Enter 줄바꿈 · Shift+Enter 좁은 줄바꿈)</span></label>
      <textarea id="coverLines" data-k="cover.lines" rows="3" placeholder="CHARACTER CHAT LOG&#10;클로이 · 나 · 한밤의 기록 보관소"></textarea>
      <section class="coverColors"><h3>위쪽 작은 문구</h3><div class="pair">
        <div><label for="cv-top-ink">글자색</label><label><input type="checkbox" data-k="cover.colors.top.accent" id="cv-top-accent">강조색 사용</label>
        <input type="color" aria-label="위쪽 작은 문구 글자색" id="cv-top-ink" data-k="cover.colors.top.ink"></div>
        <div><label for="cv-top-bg">배경색</label><label><input type="checkbox" data-k="cover.colors.top.on" id="cv-top-on">배경 사용</label>
        <input type="color" aria-label="위쪽 작은 문구 배경색" id="cv-top-bg" data-k="cover.colors.top.bg"></div>
      </div></section>
      <section class="coverColors"><h3>제목</h3><div class="pair">
        <div><label for="cv-title-ink">글자색</label><label><input type="checkbox" data-k="cover.colors.title.accent" id="cv-title-accent">강조색 사용</label>
        <input type="color" aria-label="제목 글자색" id="cv-title-ink" data-k="cover.colors.title.ink"></div>
        <div><label for="cv-title-bg">배경색</label><label><input type="checkbox" data-k="cover.colors.title.on" id="cv-title-on">배경 사용</label>
        <input type="color" aria-label="제목 배경색" id="cv-title-bg" data-k="cover.colors.title.bg"></div>
      </div></section>
      <section class="coverColors"><h3>아래 작은 글</h3><div class="pair">
        <div><label for="cv-bottom-ink">글자색</label><label><input type="checkbox" data-k="cover.colors.bottom.accent" id="cv-bottom-accent">강조색 사용</label>
        <input type="color" aria-label="아래 문구 글자색" id="cv-bottom-ink" data-k="cover.colors.bottom.ink"></div>
        <div><label for="cv-bottom-bg">배경색</label><label><input type="checkbox" data-k="cover.colors.bottom.on" id="cv-bottom-on">배경 사용</label>
        <input type="color" aria-label="아래 문구 배경색" id="cv-bottom-bg" data-k="cover.colors.bottom.bg"></div>
      </div></section>
    </div>
    <div class="card"><h2>표지 보정</h2>
      <label class="t">밝기 <span id="adjBv"></span></label><input type="range" id="adjB" data-k="cover.adj.bright" min="-70" max="70" step="5">
      <label style="font-size:13px;display:block;margin-top:12px"><input type="checkbox" id="adjT" data-k="cover.adj.tintOn"> 단색 덧칠</label>
      <div class="row" style="align-items:flex-end">
        <div style="flex:0 0 auto"><input type="color" id="adjTc" data-k="cover.adj.tint"></div>
        <div><label class="t">진하기 <span id="adjTav"></span></label><input type="range" id="adjTa" data-k="cover.adj.tintA" min="0" max="80" step="5"></div>
      </div>
      <label style="font-size:13px;display:block;margin-top:12px"><input type="checkbox" id="adjG" data-k="cover.adj.gradOn"> 그라데이션</label>
      <select id="adjGd" data-k="cover.adj.gradDir" style="margin-top:6px">
        <option value="to bottom">위 → 아래</option><option value="to top">아래 → 위</option>
        <option value="to right">왼쪽 → 오른쪽</option><option value="to left">오른쪽 → 왼쪽</option>
        <option value="135deg">왼쪽 위 → 오른쪽 아래</option><option value="45deg">왼쪽 아래 → 오른쪽 위</option>
      </select>
      <div class="row" style="align-items:flex-end">
        <div style="flex:0 0 auto"><label class="t">시작</label><input type="color" id="adjG1" data-k="cover.adj.g1"></div>
        <div><label class="t">시작 진하기 <span id="adjG1av"></span></label><input type="range" id="adjG1a" data-k="cover.adj.g1a" min="0" max="90" step="5"></div>
      </div>
      <div class="row" style="align-items:flex-end">
        <div style="flex:0 0 auto"><label class="t">끝</label><input type="color" id="adjG2" data-k="cover.adj.g2"></div>
        <div><label class="t">끝 진하기 <span id="adjG2av"></span></label><input type="range" id="adjG2a" data-k="cover.adj.g2a" min="0" max="90" step="5"></div>
      </div>
      <p class="hint">위 세 가지는 사진 위에 반투명 층을 겹치는 방식이라 아카라이브에서 확인된 구조입니다.</p>
      <label class="t" for="adjM">혼합 모드 <span style="font-weight:400">(실험)</span></label>
      <div class="row" style="align-items:center">
        <div><select id="adjM" data-k="cover.adj.blend">
          <option value="normal">없음</option><option value="multiply">곱하기</option><option value="screen">스크린</option>
          <option value="overlay">오버레이</option><option value="soft-light">소프트 라이트</option>
          <option value="color">색상</option><option value="luminosity">광도</option></select></div>
        <div style="flex:0 0 auto"><input type="color" id="adjMc" data-k="cover.adj.blendC"></div>
      </div>
      <p class="hint">아카라이브에서 검증되지 않은 속성입니다(항상 100%로 섞임). 지원되지 않으면 원본 사진으로 보입니다. 밝은 혼합색은 다크모드에서 풀릴 수 있습니다.</p>
    </div>
  </div>

  <!-- 정보 -->
  <div data-page="info" hidden>
    <div class="card"><h2>정보칸</h2>
      <label class="t" for="infoTitle">구분선 문구</label>
      <input type="text" id="infoTitle" data-k="infoTitle">
      <div class="row" style="margin-top:8px">
        <div><label class="t" for="infoLayout">배치</label><select id="infoLayout" data-k="infoLayout"><option value="simple">간단히 (가운데 세로선)</option><option value="zigzag">지그재그 (사진 · 설명)</option></select></div>
      </div>
      <div class="zzOnly">
      <div class="row">
        <div><label class="t">사진 크기 (가로) <span id="infoPhSv"></span></label><input type="range" id="infoPhS" data-k="infoPhoto" min="56" max="360" step="2"></div>
        <div><label class="t" for="infoShape">사진 모양</label><select id="infoShape" data-k="infoShape"><option value="sq">정사각형 1:1</option><option value="p34">포트레이트 3:4</option><option value="p23">포트레이트 2:3</option><option value="l43">가로 4:3</option><option value="l32">가로 3:2</option><option value="l169">가로 16:9</option><option value="custom">직접 입력</option></select></div>
        <div style="display:flex;align-items:flex-end"><label style="font-size:13px"><input type="checkbox" id="infoBorder" data-k="infoBorder"> 테두리</label></div>
      </div>
      <div id="infoRatio" class="ratioBox" hidden></div>
      <label class="t" for="infoAuto">설명 위치 기본값</label>
      <label style="font-size:13px"><input type="checkbox" id="infoAuto" data-k="infoAuto"> 자동 · 사진 바로 옆에 배치</label>
      <label class="t">사진 칸 비율 <span id="infoPctv"></span></label><input type="range" id="infoPct" data-k="infoPct" min="20" max="70" step="1">
      <p class="hint">자동은 사진이 작으면 남는 폭을 설명에 돌려주고, 화면이 좁으면 위 비율까지만 사진을 표시해요. 수동은 사진 크기와 관계없이 지정한 비율만큼 칸을 확보해요.</p>
      <p class="hint" style="margin-bottom:4px"><b>사진 자르기 기본값</b> · 개별 조절한 사진에는 영향을 주지 않아요.</p>


      <label class="t">확대 <span id="infoZv"></span></label><input type="range" id="infoZ" data-k="infoZoom" min="100" max="300" step="5">
      <div class="row">
        <div><label class="t">가로 위치 <span id="infoXv"></span></label><input type="range" id="infoX" data-k="infoX" min="0" max="100"></div>
        <div><label class="t">세로 위치 <span id="infoYv"></span></label><input type="range" id="infoY" data-k="infoY" min="0" max="100"></div>
      </div>
      </div>
      <p class="hint zzOnly" style="margin-top:2px">사진이나 설명을 넣은 항목은 좌우로 번갈아 크게 나오고, 둘 다 없는 항목(모델·프롬프트 등)은 맨 아래 한 줄로 모입니다. 사진은 이미지 보관함에서 고르고, 설명 위치와 자르기는 사진마다 조절할 수 있어요 (대사 아이콘과 별개). 설명에는 <code>[IMG:이름]</code> 줄로 그림도 넣을 수 있어요.</p>
      <label class="t">항목 <span style="font-weight:400">(왼쪽 이름 · 오른쪽 값, 위에서부터 01, 02 …)</span></label>
      <div id="infoList"></div>
      <button type="button" class="ghost mini" id="addInfo">+ 항목 추가</button>
    </div>
    <div class="card"><h2>코멘트 · 크레딧</h2>
      <label style="font-size:13px;display:block"><input type="checkbox" id="commentOn" data-k="commentOn"> 코멘트 칸 사용 <span style="opacity:.7">(로그 목록 아래, END 위)</span></label>
      <p class="hint" style="margin-top:4px">꺼 두면 내용을 지우지 않고 숨겨요. 본문과 같은 문법을 쓸 수 있고, Shift+Enter는 같은 문단 줄바꿈이에요.</p>
      <div id="commentBox">
      <label class="t" for="commentTitle">구분선 문구</label><input type="text" id="commentTitle" data-k="commentTitle" placeholder="COMMENT">
      <div class="row" style="margin-top:8px;align-items:flex-end">
        <div><label class="t" for="commentAlign">글 정렬</label><select id="commentAlign" data-k="commentAlign"><option value="left">왼쪽</option><option value="center">가운데</option><option value="right">오른쪽</option></select></div>
        <div style="flex:0 0 auto" class="imgBtns" id="commentImgs"><button type="button" class="ghost mini" id="commentImg">+ 이미지 바로 넣기</button></div>
      </div>
      <label class="t" for="comment" style="margin-top:8px">내용</label><textarea id="comment" data-k="comment" rows="5" placeholder="후기, 감사 인사, 다음 로그 예고 등"></textarea>
      </div>
      <p class="hint" style="margin-bottom:0">보관함의 <b>커서 위치에 넣기</b>도 마지막으로 누른 칸(로그·코멘트·정보 설명)에 들어갑니다. 이미지도 정렬을 따라갑니다.</p>
    </div>
  </div>

  <!-- 로그 -->
  <div data-page="logs" hidden>
    <div class="card"><h2>로그 목록</h2>
      <div class="row">
        <div><label class="t" for="logsTitle">구분선 문구</label><input type="text" id="logsTitle" data-k="logsTitle"></div>
        <div><label><input type="checkbox" id="showFooterEnd" data-k="showFooterEnd"> 글 하단 구분선</label><label class="t" for="endText">맨 아래 문구</label><input type="text" id="endText" data-k="endText"></div>
        <div><label class="t" for="footText">그 밑 작은 글씨</label><input type="text" id="footText" data-k="footText" placeholder="비우면 숨김"></div>
      </div>
      <label style="font-size:13px;display:block;margin-top:10px"><input type="checkbox" id="useIcons" data-k="useIcons"> 로그 왼쪽에 아이콘 사용</label>
      <label style="font-size:13px;display:block;margin-top:4px;padding-left:22px"><input type="checkbox" id="iconBorder" data-k="iconBorder"> 아이콘 테두리 (강조색 1px)</label>
      <label style="font-size:13px;display:block;margin-top:4px"><input type="checkbox" id="showEnd" data-k="showEnd"> 각 로그 끝에 <code>END 01</code> 표시</label>
      <p class="hint">본문 문법 — <b>Shift+Enter</b>는 같은 문단 안 줄바꿈 (줄 끝에 <code>↵</code>가 붙어요, 간격 좁게) · <code>"대사"</code> 굵게 · <code>*지문*</code> 기울임 · 주소는 그대로 쓰거나 <code>[봇 링크](https://…)</code>처럼 쓰면 링크 · <code>'속마음'</code> 흐리게 · 한 줄에 <code>[IMG:이름]</code>(보관함) 또는 <code>[IMG:주소]</code> 이미지 · <code>[HR]</code> 구분선. 줄마다 한 문단이 됩니다.</p>
    </div>






    <details class="pm-help"><summary>로그스튜디오 공통 문법</summary>
&lt;&lt;이름&gt;&gt; "대사" · **이름** "대사" · |이름| 다음 줄에 대사<br>
&gt;&gt;"캐릭터 대사" · &lt;&lt;"유저 대사" · 보관함에 화자와 같은 이름의 이미지가 있으면 아이콘으로 연결됩니다. 캐릭터와 유저는 각각 ‘캐릭터’, ‘유저’로 등록하세요.<br>
**굵게** · ***굵은 기울임*** · [FN:단어]주석[/FN]<br>
[C] 가운데 · [|] 가운데 · [&lt;] 왼쪽 · [&gt;] 오른쪽 · {#8888CC} 색상<br>
# 제목 ~ #### 작은 제목 · &gt; 인용문 · [HR2] · [HR3] · [GAP]<br>
[접기 제목] 다음 줄부터 내용을 쓰고 [/접기]로 닫으세요.<br>
[IMG https://example.com/photo.jpg @60 | 캡션]</details>
<div id="logList"></div>
    <button type="button" id="addLog">+ 로그 추가</button>
  </div>

  <div data-page="images" hidden>
    <div class="card"><h2>이미지 보관함</h2>
      <p class="hint" style="margin-top:0">로그 본문, 정보 설명, 코멘트 중 마지막으로 선택한 위치에 <code>[IMG:이름]</code>으로 들어갑니다. <b>아카 주소</b>는 아카라이브 글쓰기에 이미지를 올린 뒤 HTML 모드에서 복사한 주소(또는 <code>&lt;img&gt;</code> 태그 통째)를 붙여넣으세요. 결과 HTML에는 이 주소가 들어갑니다.</p>
      <div class="trayActions"><span id="trayCount" aria-live="polite"></span><button type="button" class="ghost mini" id="clearImages" disabled>모두 삭제</button></div>
      <div id="imgList"></div>
      <button type="button" class="ghost mini" id="addImg">+ 이미지 올려두기 (여러 장 가능)</button>
      <div class="row"><button type="button" id="bulkLinks" class="ghost mini">주소 한 번에 연결</button><span class="hint">주소가 빈 그림만 순서대로</span></div>
      <input type="file" id="imgFile" accept="image/*" multiple hidden>
    </div>
  </div>
  <!-- 서식 -->
  <div data-page="style" hidden>
    <div class="card"><h2>색 조합 프리셋</h2><div id="presetBox"></div>
      <p class="hint">누르면 아래 색이 바뀝니다. 바꾼 뒤 하나씩 다시 조절해도 됩니다.</p></div>
    <div class="card"><h2>색</h2>
      <div class="row">
        <div><label class="t">강조색 (제목·선)</label><input type="color" id="acc" data-k="style.acc"></div>
        <div><label class="t">본문 글자</label><input type="color" id="ink" data-k="style.ink"></div>
        <div><label class="t">종이 위</label><input type="color" id="paperA" data-k="style.paperA"></div>
        <div><label class="t">종이 아래</label><input type="color" id="paperB" data-k="style.paperB"></div>
        <div><label class="t">속마음 <code>'…'</code></label><input type="color" id="thinkC" data-k="style.thinkC"></div>
      </div>
      <p class="hint">종이는 밝은 색을 권장합니다. 다크모드에서도 글자색이 유지되도록 출력에 보호 코드가 자동으로 들어갑니다.</p>
      <div class="row" style="margin-top:8px">
        <div><label class="t" for="bgMode">배경</label><select id="bgMode" data-k="style.bgMode"><option value="paper">종이 (위·아래 그라데이션)</option><option value="solid">단색 고정</option><option value="none">투명 (아카 배경 비침)</option></select></div>
        <div class="solidOnly"><label class="t">단색</label><input type="color" id="solidBg" data-k="style.solidBg"></div>
        <div style="display:flex;align-items:flex-end"><label style="font-size:13px"><input type="checkbox" id="shadow" data-k="style.shadow"> 그림자</label></div>
      </div>
      <p class="hint" id="noPaperHint"><b>종이·단색</b>은 다크모드에서도 배경과 글자색이 그대로 유지돼요. 투명 배경을 원하는데 다크모드에서 바뀌는 게 싫다면 <b>단색 고정</b>에 흰색, 그림자 끄기를 쓰세요. <b>투명</b>은 아카 배경이 비치고, 다크모드에선 본문 글자색을 아카가 밝게 바꿉니다.</p>
    </div>
    <div class="card">
      <h2>글꼴 · 구분선 <button type="button" class="ghost mini" id="styleReset">이 항목만 초기화</button></h2>
      <label class="t" for="allFonts">전체 글꼴</label>
      <select id="allFonts" aria-describedby="fontNote"><option value="default">기본 · 프리텐다드</option><option value="mixed" disabled>개별 글꼴 사용 중</option></select>
      <p class="hint" id="fontNote">선택하면 아래 네 영역의 글꼴이 한 번에 바뀌어요.</p>
      <details id="fontOptions">
        <summary>글꼴 개별 변경<span id="fontStatus"></span></summary>
        <div class="fmtGrid" id="typeSettings"></div>
      </details>
      <p class="hint">외부 폰트를 불러오지 않아요. 선택한 글꼴이 읽는 사람의 기기에 없으면 대체 글꼴로 보여요.</p>
      <div class="fmtGrid" id="ruleSettings"></div>
      <div id="formatSample" class="fmtSample" aria-label="글꼴과 구분선 미리보기"></div>
      <p class="hint">섹션은 정보·로그·코멘트·끝 문구 양옆의 선이에요. 본문에는 <code>[HR]</code>을 한 줄로 쓰거나 로그에서 ‘+ 구분선’을 눌러 넣어 주세요. 선과 기호는 강조색을 따라가요.</p>
    </div>
    <div class="card"><h2>본문</h2>
      <div class="row">
        <div><label class="t">글자 크기 <span id="fsv"></span></label><input type="range" id="fs" data-k="style.fs" min="12" max="18"></div>
        <div><label class="t">줄 간격 <span id="lhv"></span></label><input type="range" id="lh" data-k="style.lh" min="14" max="22"></div>
        <div><label class="t">문단 간격 <span id="psv"></span></label><input type="range" id="ps" data-k="style.ps" min="0" max="28"></div>
      </div>
      <label class="t">본문 최대 폭 <span id="measv"></span></label><input type="range" id="meas" data-k="style.measure" min="400" max="720" step="20">
      <p class="hint">펼친 로그 글줄의 최대 길이입니다. 좁을수록 한 줄이 짧아져 읽기 편합니다. 폰에서는 화면 폭을 따릅니다.</p>
      <div class="row">
        <div><label class="t">문단 들여쓰기 <span id="indv"></span></label><input type="range" id="ind" data-k="style.indent" min="0" max="4" step="0.5"></div>
        <div style="display:flex;align-items:flex-end"><label style="font-size:13px"><input type="checkbox" id="indQuote" data-k="style.indentQuote"> 대사 줄도 들여쓰기</label></div>
      </div>
      <label style="font-size:13px;display:block;margin-top:10px"><input type="checkbox" id="boldQuote" data-k="style.boldQuote"> 대사(“ ”) 굵게</label>
      <label style="font-size:13px;display:block;margin-top:4px"><input type="checkbox" id="accQuote" data-k="style.accQuote"> 대사를 강조색으로</label>
      <label style="font-size:13px;display:block;margin-top:4px"><input type="checkbox" id="linkLine" data-k="style.linkLine"> 링크에 밑줄 <span style="color:var(--sub)">(링크 글자색은 늘 본문 색 그대로)</span></label>
    </div>
    <div class="card"><h2>본문 이미지</h2>
      <label class="t">기본 크기 <span id="imgWv"></span></label><input type="range" id="imgW" data-k="style.imgWidth" min="20" max="100" step="5">
      <label style="font-size:13px;display:block;margin-top:6px"><input type="checkbox" id="imgForce" data-k="style.imgForce"> 모든 그림을 기본 크기로 <span style="color:var(--sub)">(보관함·낱개 크기는 지우지 않고 잠시 무시)</span></label>
      <label class="t" for="imgAlign">정렬 기본</label><select id="imgAlign" data-k="style.imgAlign"><option value="auto">글 정렬 따라가기 (로그는 가운데)</option><option value="left">왼쪽</option><option value="center">가운데</option><option value="right">오른쪽</option></select>
      <label style="font-size:13px;display:block;margin-top:10px"><input type="checkbox" id="imgBorder" data-k="style.imgBorder"> 테두리 (강조색 1px)</label>
      <p class="hint">크기는 세 단계로 정해요. <b>여기 기본 크기</b>는 모든 그림에, 보관함의 <b>크기</b>는 그 그림이 들어간 모든 자리에, 미리보기에서 그림을 클릭해 <b>이 그림만 크기</b>를 바꾸면 그 자리 하나에만 적용돼요 (글에는 <code>[IMG:그림1:50]</code>처럼 표시). 아래 단계일수록 우선해요. 정렬도 같아요: 여기 <b>정렬 기본</b>은 전체에, 미리보기의 <b>정렬</b> 버튼은 그 그림 하나에 (<code>[IMG:그림1:왼쪽]</code>).</p>
    </div>
    <div class="card"><h2>대사 아이콘</h2>
      <label style="font-size:13px;display:block"><input type="checkbox" id="dlgName" data-k="style.dlgName"> 대사 위에 이름 표시</label>\n      <label style="font-size:13px;display:block"><input type="checkbox" id="dlgAuto" data-k="style.dlgAuto"> 이미지 바로 다음 줄이 대사면 <b>아이콘 + 이름 + 대사</b>로 묶기</label>
      <label style="font-size:13px;display:block;margin-top:4px;padding-left:22px"><input type="checkbox" id="dlgThought" data-k="style.dlgThought"> 속마음(<code>'…'</code>)으로 시작하는 문단도 묶기</label>
      <p class="hint">본문에서 <code>[IMG:이름]</code> 바로 다음 문단(빈 줄은 건너뜀)이 <code>"</code> 또는 <code>'</code>로 시작할 때만 바뀝니다. 한 군데만 그냥 이미지로 두려면 미리보기에서 그 아이콘을 누르고 <b>이미지로 풀기</b>를 누르세요 (본문엔 <code>[IMG:이름:이미지]</code>로 표시됩니다). 이름은 이미지 이름(또는 보관함의 '대사 이름')이 나옵니다. 보관함에서 이미지별로 제외할 수 있고, <code>[IMG:이름:50]</code>처럼 크기를 직접 쓴 줄은 원래대로 나옵니다.</p>
      <div class="row">
        <div><label class="t">아이콘 크기 (가로) <span id="dlgSv"></span></label><input type="range" id="dlgS" data-k="style.dlgSize" min="32" max="120" step="2"></div>
        <div><label class="t" for="dlgShape">모양</label><select id="dlgShape" data-k="style.dlgShape"><option value="sq">정사각형 1:1</option><option value="p34">포트레이트 3:4</option><option value="p23">포트레이트 2:3</option><option value="l43">가로 4:3</option><option value="l32">가로 3:2</option><option value="l169">가로 16:9</option><option value="custom">직접 입력</option></select></div>
        <div><label class="t" for="dlgVAlign">글 세로 위치</label><select id="dlgVAlign" data-k="style.dlgVAlign"><option value="top">위에서부터</option><option value="middle">아이콘 가운데</option></select></div>
        <div style="display:flex;align-items:flex-end"><label style="font-size:13px"><input type="checkbox" id="dlgBorder" data-k="style.dlgBorder"> 아이콘 테두리</label></div>
      </div>
      <div id="dlgRatio" class="ratioBox" hidden></div>
      <p class="hint" style="margin-bottom:4px"><b>일괄 자르기</b> — 선택한 모양에 맞춰 잘리는 범위입니다. 보관함에서 '자르기 따로'를 켠 이미지는 이 값 대신 자기 값을 씁니다.</p>
      <label class="t">확대 <span id="dlgZv"></span></label><input type="range" id="dlgZ" data-k="style.dlgZoom" min="100" max="300" step="1">
      <div class="row">
        <div><label class="t">가로 위치 <span id="dlgXv"></span></label><input type="range" id="dlgX" data-k="style.dlgX" min="0" max="100"></div>
        <div><label class="t">세로 위치 <span id="dlgYv"></span></label><input type="range" id="dlgY" data-k="style.dlgY" min="0" max="100"></div>
      </div>
    </div>
    <div class="card"><h2>치환</h2>
      <p class="hint" style="margin-top:0">찾을 말과 바꿀 말을 입력하면 결과에 반영돼요. 빈 행은 무시해요.</p>
      <div id="repList"></div>
      <button type="button" class="ghost mini" id="addRep">+ 치환 추가</button>
    </div>
  </div>

  <!-- 데이터 -->
  <div data-page="data" hidden>
    <div class="card"><h2>백업</h2>
      <div class="row">
        <button type="button" id="exportBtn">백업 복사</button>
        <button type="button" class="ghost" id="importBtn">JSON 불러오기</button>
      </div>
      <input type="file" id="importFile" accept=".json,application/json" hidden>
      <p class="hint"><b>백업 복사</b>는 작성 중인 내용 전체를 복사해요. 메모장 등에 붙여 저장해 두고, 나중에 아래 칸에 붙여넣으면 불러와집니다. JSON 파일이 있으면 <b>JSON 불러오기</b>로 올릴 수 있어요.</p>
    </div>
    <div class="card"><h2>붙여넣어 불러오기 (백업 · HTML)</h2>
      <button type="button" id="copyJson">백업 내용 복사</button>
      <label class="t" for="pasteJson">붙여넣어 불러오기</label>
      <textarea id="pasteJson" placeholder="백업 내용(JSON) 또는 전에 만든 결과 HTML 코드를 통째로 붙여넣고 아래 버튼을 누르세요" style="min-height:90px;font-family:Consolas,Monaco,monospace;font-size:11px"></textarea>
      <div style="margin-top:8px"><button type="button" class="ghost" id="pasteLoad">붙여넣은 내용 불러오기</button></div>
      <p class="hint"><b>HTML</b>: 게시용 HTML에서 표지와 로그, 제목·접기·정렬·색상·주석 등 남아 있는 서식을 읽습니다. 같은 모양의 문법은 다른 표기로 복원될 수 있고, 게시판에서 삭제한 서식이나 숨긴 로그는 HTML만으로 복원할 수 없습니다. 원고와 숨김 상태를 보존하려면 <b>JSON 백업</b>이나 <b>프로젝트 저장</b>을 사용하세요. 불러오면 지금 내용이 바뀝니다.</p>
    </div>
    <div class="card"><h2>초기화</h2>
      <button type="button" class="ghost" id="resetBtn">예시 내용으로 되돌리기</button>
      <p class="hint">지금 내용이 지워집니다. 필요하면 먼저 백업 복사를 해 두세요.</p>
    </div>
  </div>
  <p class="credit">SIMPLE LOG · GIM</p>
</div>

<div class="pv">
  <div class="card">
    <div class="pvbar">
      <label><input type="radio" name="pw" value="760" checked> PC</label>
      <label><input type="radio" name="pw" value="360"> 모바일</label>
      <label><input type="checkbox" id="pvDark"> 다크모드 재현</label>
      <label><input type="checkbox" id="pvOpen"> 로그 모두 펼치기</label>
    </div>
    <div class="mobbar" id="mobBar" hidden>📱 <b>모바일 크기 편집 중</b> — <span class="mk">📱</span> 표시가 붙은 슬라이더(표지 높이·바깥 여백·사진 크기·글자 크기·문단 간격·대사 아이콘 크기)는 지금 바꾸면 <b>모바일 값</b>으로 따로 저장돼요. PC 값은 그대로예요.
      <button type="button" class="ghost mini" id="mobReset">모바일 값 모두 지우기</button></div>
    <div class="hint" style="margin:0 0 8px">펼친 로그에서 문단·이미지를 <b>클릭</b>하면 그 아래에 넣거나 옮길 수 있고, <b>더블클릭</b>하면 그 자리에서 글을 고칩니다 (Enter 저장 · Shift+Enter 같은 문단 줄바꿈 · Esc 취소).</div>
    <div class="pvtools" id="pvTools">
      <b id="pvSel" style="font-size:12px;margin-right:4px"></b>
      <select id="pvImgSel"></select><button type="button" class="mini" id="pvIns">아래에 넣기</button>
      <button type="button" class="ghost mini" id="pvFile">파일 올려 넣기</button>
      <button type="button" class="ghost mini" id="pvEdit">글 편집</button>
      <button type="button" class="ghost mini" id="pvNew">아래에 새 문단</button>
      <button type="button" class="ghost mini" id="pvUp">↑</button><button type="button" class="ghost mini" id="pvDown">↓</button>
      <button type="button" class="ghost mini" id="pvDlg">이미지로 풀기</button>
      <button type="button" class="ghost mini" id="pvDel">삭제</button>
      <button type="button" class="ghost mini" id="pvX">닫기</button>
      <span class="pvSize"><span>이 그림만 크기</span><input type="range" id="pvSize" min="10" max="100" step="5"><b id="pvSizeV"></b><button type="button" class="ghost mini" id="pvSizeR" title="보관함·서식의 크기를 따름">기본으로</button>
        <span id="pvAlign" class="seg"><span>정렬</span><button type="button" class="ghost mini" data-al="left">왼쪽</button><button type="button" class="ghost mini" data-al="center">가운데</button><button type="button" class="ghost mini" data-al="right">오른쪽</button><button type="button" class="ghost mini" data-al="" title="서식의 이미지 정렬을 따름">기본</button></span></span>
    </div>
    <div class="stage light" id="stage"><div class="frame" id="frame"></div></div>
    <div class="ok" id="pvNote"></div>





    <div class="warn" id="warn"></div>
  </div>
</div>
</div>
<button type="button" id="fastCopy" title="아카라이브에 붙여넣을 결과 HTML 복사">
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/></svg>HTML 복사
</button>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<div class="dlgM" id="dlg" hidden><div class="dlgC" role="dialog" aria-modal="true"><p id="dlgMsg"></p><div id="dlgBody"></div><div class="row"><button type="button" id="dlgOk">확인</button><button type="button" class="ghost" id="dlgNo">취소</button></div></div></div>

`;
/* DPID (Weber et al., SIGGRAPH Asia 2016 "Rapid, Detail-Preserving Image Downscaling"):
   칸 평균(가이드)과 많이 다른 픽셀(=선·윤곽)에 가중치를 더 줘서 줄일 때 얇은 선이 흐려지지 않게 한다. 색은 premultiplied RGBA로 계산 */
function dpidDown(src,W,H,lam){
  var sw=src.width,sh=src.height,I=src.getContext('2d').getImageData(0,0,sw,sh).data,n=W*H;
  var X0=new Int32Array(W+1),Y0=new Int32Array(H+1),x,y,i,j,o;
  for(x=0;x<=W;x++)X0[x]=Math.min(sw,Math.round(x*sw/W));for(y=0;y<=H;y++)Y0[y]=Math.min(sh,Math.round(y*sh/H));
  function px(q,c){var a=I[q+3]/255;return c===3?a:I[q+c]/255*a}
  var A=new Float32Array(n*4);
  for(y=0;y<H;y++)for(x=0;x<W;x++){var s0=0,s1=0,s2=0,s3=0,cn=0;
    for(j=Y0[y];j<Math.max(Y0[y+1],Y0[y]+1);j++)for(i=X0[x];i<Math.max(X0[x+1],X0[x]+1);i++){o=(j*sw+i)*4;var a=I[o+3]/255;s0+=I[o]/255*a;s1+=I[o+1]/255*a;s2+=I[o+2]/255*a;s3+=a;cn++}
    o=(y*W+x)*4;A[o]=s0/cn;A[o+1]=s1/cn;A[o+2]=s2/cn;A[o+3]=s3/cn}
  var Gd=new Float32Array(n*4),K=[1,2,1];
  for(y=0;y<H;y++)for(x=0;x<W;x++)for(var c=0;c<4;c++){var t=0,ws=0;
    for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){var xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;var k=K[dx+1]*K[dy+1];t+=A[(yy*W+xx)*4+c]*k;ws+=k}
    Gd[(y*W+x)*4+c]=t/ws}
  var out=window.document.createElement('canvas');out.width=W;out.height=H;var og=out.getContext('2d'),od=og.createImageData(W,H),O=od.data;
  for(y=0;y<H;y++)for(x=0;x<W;x++){var g=(y*W+x)*4,g0=Gd[g],g1=Gd[g+1],g2=Gd[g+2],g3=Gd[g+3],t0=0,t1=0,t2=0,t3=0,tw=0;
    for(j=Y0[y];j<Math.max(Y0[y+1],Y0[y]+1);j++)for(i=X0[x];i<Math.max(X0[x+1],X0[x]+1);i++){o=(j*sw+i)*4;var al=I[o+3]/255,p0=I[o]/255*al,p1=I[o+1]/255*al,p2=I[o+2]/255*al;
      var dd=Math.sqrt((p0-g0)*(p0-g0)+(p1-g1)*(p1-g1)+(p2-g2)*(p2-g2)+(al-g3)*(al-g3))/2,w=Math.pow(dd,lam);t0+=p0*w;t1+=p1*w;t2+=p2*w;t3+=al*w;tw+=w}
    var r0,r1,r2,r3;if(tw>1e-8){r0=t0/tw;r1=t1/tw;r2=t2/tw;r3=t3/tw}else{r0=A[g];r1=A[g+1];r2=A[g+2];r3=A[g+3]}
    O[g+3]=Math.round(r3*255);if(r3>1e-4){O[g]=Math.round(r0/r3*255);O[g+1]=Math.round(r1/r3*255);O[g+2]=Math.round(r2/r3*255)}}
  og.putImageData(od,0,0);return out}
/* 최종 크기에서 반경 1px 언샤프 마스크: 원본 + (원본 − 흐린본) × 양 */
function usm(g,W,H,amt){var d=g.getImageData(0,0,W,H),a=d.data,b=new Float32Array(a.length),x,y,c,K=[1,2,1];
  for(y=0;y<H;y++)for(x=0;x<W;x++)for(c=0;c<3;c++){var t=0,ws=0;for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){var xx=Math.min(W-1,Math.max(0,x+dx)),yy=Math.min(H-1,Math.max(0,y+dy)),k=K[dx+1]*K[dy+1];t+=a[(yy*W+xx)*4+c]*k;ws+=k}b[(y*W+x)*4+c]=t/ws}
  for(var q=0;q<a.length;q+=4)for(c=0;c<3;c++)a[q+c]=a[q+c]+(a[q+c]-b[q+c])*amt;
  g.putImageData(d,0,0)}
function paintIcon(im,W,H,plan){
    var iw=im.naturalWidth,ih=im.naturalHeight,r=iw/ih,ba=W/H;
    var z=Math.max(100,+plan.z||100)/100,px=(plan.x==null?50:+plan.x)/100,py=(plan.y==null?50:+plan.y)/100;
    var dw,dh;if(r>ba){dh=H*z;dw=dh*r}else{dw=W*z;dh=dw/r}
    var ox=(W-dw)*px,oy=(H-dh)*py,sc=iw/dw,sx=-ox*sc,sy=-oy*sc,sw=W*sc,sh=H*sc;
    var cv=window.document.createElement('canvas');cv.width=Math.max(W,Math.round(sw));cv.height=Math.max(H,Math.round(sh));
    var g=cv.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,sx,sy,sw,sh,0,0,cv.width,cv.height);
    var det=plan.det/100,out,og;
    if(det>0&&cv.width>=W*1.5){out=dpidDown(cv,W,H,det*1.5);og=out.getContext('2d')}
    else{while(cv.width/2>=W&&cv.height/2>=H){var nc=window.document.createElement('canvas');nc.width=Math.round(cv.width/2);nc.height=Math.round(cv.height/2);var ng=nc.getContext('2d');ng.imageSmoothingQuality='high';ng.drawImage(cv,0,0,nc.width,nc.height);cv=nc}
      out=window.document.createElement('canvas');out.width=W;out.height=H;og=out.getContext('2d');og.imageSmoothingQuality='high';og.drawImage(cv,0,0,W,H)}
    var sh=plan.sharp/100;if(sh>0)usm(og,W,H,sh*1.2);
    var k=plan.ink/100;if(k>0){var e=1+k*3,d=og.getImageData(0,0,W,H),a=d.data,lut=new Uint8ClampedArray(256),la=new Uint8ClampedArray(256);
      for(var v=0;v<256;v++){lut[v]=Math.round(255*Math.pow(v/255,e));la[v]=Math.round(255*(1-Math.pow(1-v/255,e)))}
      for(var q=0;q<a.length;q+=4){a[q]=lut[a[q]];a[q+1]=lut[a[q+1]];a[q+2]=lut[a[q+2]];a[q+3]=la[a[q+3]]}og.putImageData(d,0,0)}
    return out;
}
 function editor(host,initial,changed,mode,edition="",importAll=null,publisher=null){
   const document=host.attachShadow({mode:'open'});
   document.innerHTML=markup;
   const editionRow=PMEditions.row(edition);
   if(editionRow&&!mode){
     const page=document.querySelector('[data-page="cover"]');
     const css=window.document.createElement('style');
     css.textContent=PMEditionSettings.styles+PMMemorialUI.css;
     document.appendChild(css);
     page.insertAdjacentHTML('afterbegin',PMEditions.controls(edition));
     PMMemorialUI.setup(document,edition);
     if(edition==='nova'||edition==='netlog'){
       document.getElementById('coverTitle').outerHTML='<textarea rows="2" id="coverTitle" data-k="cover.title"></textarea>';
       page.querySelector('label[for="coverTitle"]').textContent='제목 · Enter로 줄바꿈';
     }
   }
   

var $=function(id){return document.getElementById(id)};

function coverColors(c){
  c=c||{};
  var result={};
  ['top','title','bottom'].forEach(function(part){
    result[part]=Object.assign({ink:c.txtC||'#1f2433',accent:c.txtAcc!==false,bg:c.tagC||'#ffffff',
      on:!!(c.tagOn&&(part!=='title'||c.tagTitle))},c.colors&&c.colors[part]||{});
  });
  return result
}
function syncCoverColors(){
  ['top','title','bottom'].forEach(function(part){
    var o=S.cover.colors[part];
    function update(key,value,disabled){
      var el=$('cv-'+part+'-'+key),hx=el.nextElementSibling;
      if(el.dataset.locked!==String(disabled)||disabled){
        el.value=value;
        if(hx){hx.value=el.value.toUpperCase();hx.classList.remove('bad')}
      }
      el.dataset.locked=String(disabled);
    }
    update('ink',o.accent?S.style.acc:o.ink,!!o.accent);
    update('bg',o.bg,!o.on)
  })
}
var SANS="'Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif";
var COND=SANS;
var GUARD='background-color:rgba(0,0,0,0.004);', G=GUARD;

// These are font-family fallback lists, with no remote font files.
var UNI_SETS={uniScript:[0x1d49c,{B:'ℬ',E:'ℰ',F:'ℱ',H:'ℋ',I:'ℐ',L:'ℒ',M:'ℳ',R:'ℛ',e:'ℯ',g:'ℊ',o:'ℴ'}],uniBold:[0x1d4d0,{}],uniItalic:[0x1d434,{h:'ℎ'}]}
function uniText(t,k){const u=Object.hasOwn(UNI_SETS,k)?UNI_SETS[k]:null;return !u?t:t.replace(/[A-Za-z]/g,c=>u[1][c]||String.fromCodePoint(u[0]+c.charCodeAt(0)-(c<'a'?65:71)))}
function uniPlain(t){return t.replace(/[\u{1d400}-\u{1d7ff}ℬℰℱℋℐℒℳℛℯℊℴℎ]/gu,c=>c.normalize('NFKC'))}
var FONT_SETS={
  uniScript:["필기체 ℱ𝒶𝒾𝓇𝓎","'Cambria Math','STIX Two Math','Noto Sans Math','Apple Symbols','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif"],
  uniBold:["굵은 필기체 𝓕𝓪𝓲𝓻𝔂","'Cambria Math','STIX Two Math','Noto Sans Math','Apple Symbols','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif"],
  uniItalic:["이탤릭 𝐹𝑎𝑖𝑟𝑦","'Cambria Math','STIX Two Math','Noto Sans Math','Apple Symbols','Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif"],

  pretendard:['프리텐다드',SANS],
  serif:["Noto Serif KR","'Noto Serif KR','NanumMyeongjo','나눔명조','Nanum Myeongjo','AppleMyungjo','Batang',serif"],
  krSans:["Noto Sans KR","'Noto Sans KR','Pretendard','Apple SD Gothic Neo','Malgun Gothic',sans-serif"],
  nanumGothic:["나눔고딕","'NanumGothic','나눔고딕','Nanum Gothic',"+SANS],
  nanum:["나눔명조","'NanumMyeongjo','나눔명조','Nanum Myeongjo','Noto Serif KR','AppleMyungjo','Batang',serif"],
  nanumSquare:["나눔스퀘어","'NanumSquare','NanumSquare Regular','나눔스퀘어',"+SANS],
  nanumRound:["나눔스퀘어라운드","'NanumSquareRound Regular','NanumSquareRound','나눔스퀘어라운드',"+SANS],
  suit:["수트 · SUIT","'SUIT','SUIT Variable',"+SANS],
  nexon:["넥슨 Lv.2 고딕","'NEXON Lv2 Gothic','NEXON Lv2 Gothic OTF','넥슨Lv2고딕',"+SANS],
  iropke:["이롭게 바탕","'Iropke Batang Medium','Iropke Batang','이롭게 바탕체 Medium','Noto Serif KR','NanumMyeongjo','AppleMyungjo','Batang',serif"],
  malgunGothic:["맑은 고딕","'Malgun Gothic','Apple SD Gothic Neo',sans-serif"],
  batangOnly:["바탕","'Batang','바탕','AppleMyungjo','Noto Serif KR',serif"],
  times:["Times New Roman","'Times New Roman','Batang',serif"],
  georgia:["Georgia","Georgia,'Batang',serif"],
  bodoni:["Bodoni","'Bodoni MT','Bodoni 72','Bodoni 72 Oldstyle','Didot','Elephant',Georgia,'Batang',serif"],
  elephant:["Elephant","Elephant,'BodoniSvtyTwoITCTT-Bold','BodoniSvtyTwoOSITCTT-Bold','Bodoni 72','Bodoni 72 Oldstyle','serif-bold',Georgia,'Batang',serif"],
  butler:["Butler","Butler,'Bodoni 72','Bodoni 72 Oldstyle','Didot',Georgia,'Batang',serif"],
  palace:["Palace Script MT","'Palace Script MT','Kunstler Script','Edwardian Script ITC','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif"],
  kunstler:["Kunstler Script","'Kunstler Script','Edwardian Script ITC','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif"],
  vladimir:["Vladimir Script","'Vladimir Script','Kunstler Script','Edwardian Script ITC','Savoye LET','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif"],
  edwardian:["Edwardian Script ITC","'Edwardian Script ITC','Kunstler Script','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif"],
  freestyle:["Freestyle Script","'Freestyle Script','Kunstler Script','Edwardian Script ITC','Bradley Hand','Snell Roundhand','Apple Chancery','Brush Script MT','Segoe Script',cursive,'Batang',serif"],
  courier:["Courier New","'Courier New',Consolas,monospace"],
  gulim:["굴림체","'GulimChe','굴림체','Gulim','굴림','Malgun Gothic','Menlo',monospace"]
};
var FONT_FIELDS={coverFont:'표지 전체',headingFont:'정보·로그 제목 및 섹션',infoFont:'정보 내용 · 이름 · 부제 · 설명',speakerFont:'대사 아이콘 옆 이름',textFont:'로그 본문 · 코멘트'};
function defaults(){
  return {
    cover:{img:'',ph:true,lines:'CHARACTER CHAT LOG\n클로이 · 나 · 한밤의 기록 보관소',x:50,zoom:100,colors:coverColors(),y:40,h:120,inset:14,title:'MIDNIGHT',markL:'MIDNIGHT',markR:'MIDNIGHT',adj:{bright:0,tintOn:false,tint:'#1f3a8a',tintA:20,gradOn:false,gradDir:'to bottom',g1:'#000000',g1a:40,g2:'#000000',g2a:0,blend:'normal',blendC:'#ff8a65'},line1:'CHARACTER CHAT LOG',line2:'클로이 · 나 · 한밤의 기록 보관소'},
    mobile:{},
    infoTitle:'INFO', infoLayout:'simple', infoPhoto:260, infoPct:40, infoAuto:true, infoShape:'p34', infoBorder:true, infoZoom:100, infoX:50, infoY:30,
    info:[{k:'character',v:'클로이'},{k:'persona',v:'나 · 야간 열람실 단골'},{k:'model',v:'Claude Opus 5.5'},{k:'prompt',v:'한밤의 문장 v2'}],
    logsTitle:'LOGS', endText:'END', showFooterEnd:true, footText:'SIMPLE LOG·GIM', showEnd:true, useIcons:true, iconBorder:true, commentOn:false,descV:2, commentTitle:'COMMENT', comment:'', commentAlign:'left',
    logs:[
      {title:'첫 만남',date:'12.01',icon:'',body:'*폐관 시간이 지난 열람실, 스탠드 하나만 켜져 있다.*\n"...아직 계셨네요. 문은 제가 잠글 테니 천천히 나오세요."\n클로이는 반납 카트를 밀며 당신 쪽을 힐끗 보았다.\n\'오늘도 마지막까지 남았네.\''},
      {title:'반납되지 않은 책',date:'12.06',icon:'',body:'"이 책, 대출 기록이 1987년에서 멈춰 있어요."'}
    ],
    style:{coverFont:'default',headingFont:'default',infoFont:'default',speakerFont:'default',textFont:'default',sectionRule:'solid',titleRule:'none',bodyRule:'star',acc:'#e2352c',ink:'#2b2b31',paperA:'#f7f7f5',paperB:'#ededea',fs:14,lh:19,ps:14,measure:540,indent:0,indentQuote:false,boldQuote:true,accQuote:false,linkLine:true,thinkC:'#727276',imgWidth:100,imgForce:false,imgAlign:'auto',imgBorder:true,bgMode:'paper',solidBg:'#ffffff',shadow:true,dlgAuto:true,dlgName:true,dlgThought:true,dlgShape:'sq',dlgVAlign:'top',dlgSize:52,dlgZoom:100,dlgX:50,dlgY:50,dlgBorder:true},
    images:[],
    rep:[{from:'',to:''}]
  };
}
function hadLines(c){return !!((c.line1||'').trim()||(c.line2||'').trim())}
function preMigrate(o){if(!o)return;if(o.showFooterEnd==null&&o.endText!=null)o.showFooterEnd=!!String(o.endText).trim();if(o.cover)o.cover.colors=coverColors(o.cover);if(o.infoAuto==null)o.infoAuto=false;
  /* 정보 설명: 예전엔 Enter=같은 문단 줄바꿈이었음 → 로그와 같은 문법(Enter=새 문단, Shift+Enter=↵)으로 옮김 */
  if(o.descV!==2&&Array.isArray(o.info)){var iw=(o.style&&+o.style.imgWidth)||100;
    o.info.forEach(function(r){if(!r||!(r.d||'').trim()){if(r)delete r.dW;return}var ls=r.d.split('\n'),isT=function(x){x=(x||'').trim();return x&&!/^\[(IMG|HR)/i.test(x)};
      ls=ls.map(function(L,k){var t=L.trim(),m=t.match(/^\[IMG:([^\]]+)\]$/i);
        if(m){var key=m[1].trim();if(/:(\d{2,3}|이미지|img)$/i.test(key))return t;var it=(o.images||[]).filter(function(x){return x.name===key})[0];
          var w=+r.dW||((it&&+it.width)?0:(iw<100?100:0));return w?'[IMG:'+key+':'+w+']':t}
        return isT(L)&&isT(ls[k+1])&&!/\u21b5\s*$/.test(L)?L.replace(/\s*$/,' \u21b5'):L});
      r.d=ls.join('\n');delete r.dW})}
  o.descV=2;if(o.commentOn===undefined)o.commentOn=!!(o.comment||'').trim();
  if(o.cover&&o.cover.lines===undefined)o.cover.lines=[o.cover.line1,o.cover.line2].filter(function(x){return (x||'').trim()}).join('\n')}
function extraFooter(value){
  var text=String(value||'').trim();
  return /^(?:SIMPLE LOG|LOG MAKER|SIMPLE MAKER)\s*·\s*GIM$/i.test(text)?'':text;
}
function migrate(){
  if(S.showFooterEnd===false&&!String(S.endText||'').trim())S.endText='END';
  var D=defaults();Object.keys(D).forEach(function(k){if(S[k]===undefined)S[k]=D[k]});
  var rawSt=S.style||{};S.style=Object.assign(D.style,rawSt);
  if(rawSt.infoFont==null&&['headingFont','speakerFont','textFont'].every(function(k){return rawSt[k]===rawSt.coverFont}))S.style.infoFont=rawSt.coverFont||'default';
  Object.keys(FONT_FIELDS).forEach(function(k){
    var id=S.style[k];S.style[k]=id==='d2'?'courier':id==='batang'?'serif':id==='malgun'?'krSans':id==='pretendard'?'default':choice(k,id);
  });
  if(!rawSt.thinkC||rawSt.thinkOn===false)S.style.thinkC=autoThink(S.style);delete S.style.thinkOn;S.cover=Object.assign(D.cover,S.cover||{});
  if(S.style.bgMode===undefined)S.style.bgMode=S.style.noPaper?'none':'paper'}
var S=initial?structuredClone(initial):defaults();
preMigrate(S);
if(!S||!S.cover){S=defaults()}
PMEditions.configure(S,edition);
if(S.useIcons===undefined)S.useIcons=true;
if(!S.images)S.images=[];
if(!S.cover.adj)S.cover.adj=defaults().cover.adj;
if(S.footText===undefined||S.footText==='LOG MAKER·GIM'||S.footText==='SIMPLE MAKER·GIM')S.footText='SIMPLE LOG·GIM';
migrate();
if(!S.infoLayout)S.infoLayout='simple';

if(S.iconBorder===undefined)S.iconBorder=true;
if(S.commentTitle===undefined)S.commentTitle='COMMENT';
if(S.comment===undefined)S.comment='';
if(!S.commentAlign)S.commentAlign='left';
if(S.cover.inset===undefined)S.cover.inset=14;
if(S.cover.x===undefined)S.cover.x=50;
if(S.cover.zoom===undefined)S.cover.zoom=100;
delete S.cover.adj.blendA;
if(S.style.dlgAuto===undefined)Object.assign(S.style,{dlgAuto:true,dlgName:true,dlgThought:true,dlgShape:'sq',dlgVAlign:'top',dlgSize:52,dlgZoom:100,dlgX:50,dlgY:50,dlgBorder:true});
if(S.style.dlgName===undefined)S.style.dlgName=true;
if(S.style.dlgThought===undefined)S.style.dlgThought=true;
if(!S.style.dlgShape)S.style.dlgShape='sq';
if(!S.style.dlgVAlign)S.style.dlgVAlign='top';
if(S.style.imgWidth===undefined){S.style.imgWidth=100;S.style.imgBorder=true}
if(S.style.indent===undefined){S.style.indent=0;S.style.indentQuote=false}
if(S.style.measure===undefined){S.style.measure=540;if((+S.style.lh||0)<19)S.style.lh=19;if((+S.style.ps||0)<14)S.style.ps=14}
if(S.cover.markL===undefined){S.cover.markL=S.cover.mark||'';S.cover.markR=S.cover.mark||'';delete S.cover.mark}
var quotaWarned=false;
function NOLIVE(k,v){return (k==='iconSrc'||k==='liveSig')?undefined:v}
function save(){if(changed && host.isConnected){changed({...S,images:S.images.map(({iconSrc,liveSig,...image})=>image)})}}

/* ---------- helpers ---------- */
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function escAttr(s){return esc(s).replace(/"/g,'&quot;')}
function stripZWJ(s){var n=0;var r=String(s==null?'':s).replace(/\u200d/g,function(){n++;return ''});zwj+=n;return r}
function cssUrl(u){return String(u).trim().replace(/'/g,'%27').replace(/[\s"()\\]/g,function(c){return encodeURIComponent(c)})}
function getPath(o,p){return p.split('.').reduce(function(a,k){return a&&a[k]},o)}
function setPath(o,p,v){var ks=p.split('.');var last=ks.pop();var t=ks.reduce(function(a,k){return a[k]},o);t[last]=v}
function rgb(h){var n=parseInt(h.slice(1),16);return ((n>>16)&255)+','+((n>>8)&255)+','+(n&255)}
function hexOk(h,d){return /^#[0-9a-f]{6}$/i.test(h||'')?h:d}
/* [IMG:이름:50:왼쪽:이미지] → 뒤쪽 꼬리표(크기 숫자·정렬·묶지 않기)를 순서 상관없이 읽는다 */
var AL_W={left:'왼쪽',center:'가운데',right:'오른쪽'},W_AL={'왼쪽':'left','가운데':'center','오른쪽':'right'};
function parseImgTag(inner){var key=String(inner).trim(),o={w:0,al:'',noCard:false};
  for(var g=0;g<7;g++){var m=key.match(/^(.*\S):(이미지|img|일반|창[+-]?\d{0,3}|왼쪽|가운데|오른쪽|\d{2,3})$/i);if(!m)break;var t=m[2];
    if(/^\d+$/.test(t)){if(/^(https?:)?\/\/[^\/]*$/.test(m[1])||o.w)break;o.w=+t}else if(t.startsWith('창')){o.window=t;o.noCard=true}else if(/^(이미지|일반|img)$/i.test(t))o.noCard=true;else{if(o.al)break;o.al=W_AL[t]}
    key=m[1].trim()}
  o.key=key;return o}
function nameShown(it){return it.nm==='show'||(it.nm!=='hide'&&S.style.dlgName!==false)}
function mkImgTag(o){return '[IMG:'+o.key+(o.w?':'+o.w:'')+(o.al?':'+AL_W[o.al]:'')+(o.window?':'+o.window:o.noCard?':이미지':'')+']'}
function autoThink(st){var ok=function(h,d){return /^#[0-9a-f]{6}$/i.test(h||'')?h:d};return mix(ok(st.ink,'#2b2b31'),st.bgMode==='solid'?ok(st.solidBg,'#ffffff'):ok(st.paperA,'#f7f7f5'),0.35)}
function mix(hex,with_,t){var a=parseInt(hex.slice(1),16),b=parseInt(with_.slice(1),16);var r=Math.round(((a>>16)&255)*(1-t)+((b>>16)&255)*t),g=Math.round(((a>>8)&255)*(1-t)+((b>>8)&255)*t),bl=Math.round((a&255)*(1-t)+(b&255)*t);return '#'+((1<<24)|(r<<16)|(g<<8)|bl).toString(16).slice(1)}
var zwj=0, warnings=[];

/* ---------- generator (guide v6.9 증보판 rules) ---------- */

var RULES={solid:'실선',dashed:'파선',dotted:'점선',double:'이중선',fade:'그라데이션',none:'선 없음',star:'— ✦ —  기본',dots:'• • •  세 점',diamond:'◇  마름모'};
var RULE_FIELDS={
 sectionRule:['섹션 문구 양옆',['solid','dashed','dotted','double','fade','none']],
 titleRule:['로그 제목 아래',['none','solid','dashed','dotted','double']],
 bodyRule:['본문 [HR]',['star','dots','diamond','solid','dashed','dotted','double','fade']]
};
function choice(key,value){
 if(Object.hasOwnProperty.call(FONT_FIELDS,key))return Object.hasOwnProperty.call(FONT_SETS,value)?value:'default';
 var a=RULE_FIELDS[key][1];return a.indexOf(value)>=0?value:a[0]
}
function family(key,value){
 var id=choice(key,value);
 return id==='default'?(key==='textFont'?SANS:COND):FONT_SETS[id][1]
}
function applyFont(key){return choice(key,S.style[key])==='default'?'':'font-family:'+family(key,S.style[key])+';'}
function ruleCSS(key,c){
 if(key==='none')return '';
 if(key==='fade')return 'height:1px;background:linear-gradient(90deg,transparent,'+c+',transparent);';
 if(key==='solid')return 'height:1px;background:linear-gradient('+c+','+c+');';
 return 'height:0;border-top:'+(key==='double'?3:1)+'px '+key+' '+c+';'
}
function ruleLine(key,c){
 return key==='none'?'&nbsp;':'<div style="'+ruleCSS(key,c)+'font-size:0;line-height:0;">&nbsp;</div>'
}
function underTitle(key,c){return key==='none'?'':'border-bottom:'+(key==='double'?3:1)+'px '+key+' '+c+';'}
function breakMark(key,c,guard,attrs){
 var sym={star:'&#8212; &#10022; &#8212;',dots:'&#8226; &#8226; &#8226;',diamond:'&#9671;'}[key];
 var content=sym||'<div style="max-width:70%;margin:0 auto;">'+ruleLine(key,c)+'</div>';
 return '<div'+attrs+' style="text-align:center;margin:16px 0;font-size:11px;letter-spacing:6px;color:'+c+';'+guard+'">'+content+'</div>'
}
var FONT_GROUPS=[["@", "고딕"], ["default", "프리텐다드"], ["krSans", "Noto Sans KR"], ["malgunGothic", "맑은 고딕"], ["nanumGothic", "나눔고딕"], ["nanumSquare", "나눔스퀘어"], ["nanumRound", "나눔스퀘어라운드"], ["suit", "수트 · SUIT"], ["nexon", "넥슨 Lv.2 고딕"], ["@", "명조"], ["serif", "Noto Serif KR"], ["nanum", "나눔명조"], ["iropke", "이롭게 바탕"], ["batangOnly", "바탕"], ["@", "영문"], ["times", "Times New Roman"], ["georgia", "Georgia"], ["bodoni", "Bodoni"], ["elephant", "Elephant"], ["butler", "Butler"], ["@", "필기체"], ["palace", "Palace Script MT"], ["kunstler", "Kunstler Script"], ["vladimir", "Vladimir Script"], ["edwardian", "Edwardian Script ITC"], ["freestyle", "Freestyle Script"], ["@", "고정폭"], ["courier", "Courier New"], ["gulim", "굴림체"]];
function addFontOptions(sel,now){var g=null;FONT_GROUPS.forEach(function(p){if(p[0]==='@'){g=window.document.createElement('optgroup');g.label=p[1];sel.append(g);return}
  var o=new Option(p[1],p[0]);o.style.fontFamily=p[0]==='default'?SANS:FONT_SETS[p[0]][1];g.append(o)})}
function newFormatField(box,key,label,values){
 var item=window.document.createElement('div'),lab=window.document.createElement('label'),sel=window.document.createElement('select');
 lab.className='t';lab.htmlFor=sel.id=key;lab.textContent=label;sel.dataset.k='style.'+key;
 if(box==='typeSettings'){
   addFontOptions(sel);
   if(key==='coverFont'){
     var extra=window.document.createElement('optgroup');
     extra.label='특수 문자 · 영어 제목';
     Object.keys(UNI_SETS).forEach(function(id){extra.append(new Option(FONT_SETS[id][0],id))});
     sel.append(extra);
   }
 }else values.forEach(function(pair){sel.add(new Option(pair[1],pair[0]))});
 item.append(lab,sel);$(box).appendChild(item)
}
function syncAllFonts(){
 var keys=Object.keys(FONT_FIELDS),v=choice('coverFont',S.style.coverFont);
 if(!keys.every(function(k){return choice(k,S.style[k])==='default'})){
   if(v==='default'||!keys.every(function(k){return family(k,S.style[k])===family('coverFont',v)}))v='mixed'
 }
 $('allFonts').value=v;
 $('fontStatus').textContent=v==='mixed'?'개별 설정':v==='default'?'기본 글꼴':'동일한 글꼴';
}
function initFormat(){
 var all=$('allFonts');
 all.querySelector('option[value="default"]').remove();
 addFontOptions(all);
 all.onchange=function(){
   var id=all.value;
   if(id!=='default'&&!Object.prototype.hasOwnProperty.call(FONT_SETS,id))return;
   Object.keys(FONT_FIELDS).forEach(function(k){
     var value=id;
     S.style[k]=value;$(k).value=value
   });
   save();render()
 };
 Object.keys(FONT_FIELDS).forEach(function(k){
  newFormatField('typeSettings',k,FONT_FIELDS[k])
 });
 Object.keys(RULE_FIELDS).forEach(function(k){var fld=RULE_FIELDS[k];newFormatField('ruleSettings',k,fld[0],fld[1].map(function(v){return [v,RULES[v]]}))});
 $('styleReset').onclick=function(){
  var def=defaults().style;
  Object.keys(FONT_FIELDS).concat(Object.keys(RULE_FIELDS)).forEach(function(k){S.style[k]=def[k]});
  bindFields();save();render()
 }
}
function showFormat(){
 syncAllFonts();
 var st=S.style,c=hexOk(st.acc,'#e2352c'),line=ruleLine(choice('sectionRule',st.sectionRule),c);
 var ff=function(k){return 'font-family:'+family(k,st[k])+';'};
 $('formatSample').innerHTML='<div class="sampleHead" style="'+ff('coverFont')+'">달의 기록 · ORBIT</div>'+
 '<div style="display:table;width:100%;margin:10px 0;"><div style="display:table-cell;width:40%;vertical-align:middle;">'+line+'</div><div style="display:table-cell;vertical-align:middle;font-size:11px;letter-spacing:2px;'+ff('headingFont')+'">LOGS</div><div style="display:table-cell;width:40%;vertical-align:middle;">'+line+'</div></div>'+
 '<div style="text-align:left;font-size:16px;font-weight:bold;padding-bottom:5px;margin-bottom:6px;'+ff('headingFont')+underTitle(choice('titleRule',st.titleRule),c)+'">01 &nbsp; 새벽의 주파수</div>'+
 '<div style="margin:6px 0;'+ff('infoFont')+'"><b>루나</b> &nbsp; 달을 관측하는 연구원</div>'+
 '<div class="sampleBody" style="'+ff('textFont')+'"><span class="sampleName" style="'+ff('speakerFont')+'">루나</span>“오늘은 창밖을 봐 줘.”</div>'+
 breakMark(choice('bodyRule',st.bodyRule),c,'','')
}


function arcaImage(u){return /^(https?:)?\/\/ac\.arca\.live\//i.test(String(u||'').trim())}
function dataImage(u){return /^\s*data\s*:/i.test(String(u||''))}
function generate(isPreview,allowEmbed=false){
  const rich=mode==='rich';
  zwj=0; warnings=[];
  var MOB=isPreview&&isMob();
  // PC 값과 모바일 값을 화면 폭(100vw)에 따라 이어 주는 길이: 375px 폭에서 모바일 값, 1000px 이상에서 PC 값 (그 사이는 비례)
  function RL(pc,m){pc=Math.round(+pc||0);if(m==null||isNaN(m)||Math.round(m)===pc)return pc+'px';m=Math.round(m);
    if(isPreview)return (MOB?m:pc)+'px';
    var a=375,w=1000,sl=Math.round((pc-m)/(w-a)*100000)/100000;
    return 'clamp('+Math.min(m,pc)+'px,calc('+m+'px + (100vw - '+a+'px) * '+sl+'),'+Math.max(m,pc)+'px)'}
  function RK(k,pcVal,f){var m=mobV(k);return RL(f?f(pcVal):pcVal, m==null?null:(f?f(m):m))}
  function iconHeight(it,w){
    if(shapeOf(it)!=='custom')return RK('style.dlgSize',w,function(v){return boxH(it,v)});
    var r=iconRatio(it),m=mobV('style.dlgSize'),a=+(w*r).toFixed(6),b=m==null?a:+(m*r).toFixed(6);
    if(isPreview||a===b)return (MOB?b:a)+'px';
    return 'clamp('+Math.min(a,b)+'px,calc('+b+'px + (100vw - 375px) * '+((a-b)/625).toFixed(10)+'),'+Math.max(a,b)+'px)'
  }
  var bgMode=S.style.bgMode||(S.style.noPaper?'none':'paper'), G=GUARD, noPaper=bgMode==='none';
  var st=S.style, ACC=hexOk(st.acc,'#e2352c'), INK=hexOk(st.ink,'#2b2b31');
  var CF=family('coverFont',st.coverFont),HF=family('headingFont',st.headingFont),NF=family('speakerFont',st.speakerFont),BF=applyFont('textFont');
  var PA=hexOk(st.paperA,'#f7f7f5'), PB=hexOk(st.paperB,'#ededea');
  if((S.style.bgMode||'')==='solid'){PA=PB=hexOk(st.solidBg,'#ffffff')}
  var MUTED=mix(INK,PA,0.35), SOFT=mix(ACC,PA,0.6), TINT=mix(ACC,PA,0.86);
  var THINK=hexOk(st.thinkC,MUTED);
  var bgUrls=[];
  function bg(u,pos){bgUrls.push(u);return "background:url('"+cssUrl(u)+"') "+pos+" / cover no-repeat;"}
  function imageURL(u,what){
    u=String(u||'').trim();
    if(!u||S.pmHidden?.includes(u))return '';
    if(!PMWorkshop.safeURL(u,true)){warnings.push(what+' · 지원하지 않는 그림 주소를 제외했어요.');return ''}
    if(!isPreview&&!rich&&dataImage(u)){warnings.push(what+' · data 주소는 게시글에 쓸 수 없어 결과 HTML에서 제외했어요. 아카라이브에 올린 이미지 주소를 넣어 주세요.');return ''}
    return u||''
  }
  function checkHost(u,what){if(!rich&&u&&!arcaImage(u))warnings.push(what+' · 외부 주소라 배경에 표시되지 않을 수 있어요. 같은 게시글에 올린 ac.arca.live 주소를 사용해 주세요.')}
  function t(text,size,extra){return '<span style="font-size:'+size+'px;color:'+ACC+';'+G+(extra||'')+'">'+text+'</span>'}
  function tcell(c,style){return '<div style="display:table-cell;'+(style||'')+'">'+c+'</div>'}
  function trow(){var a=[].slice.call(arguments);return '<div style="display:table;width:100%;">'+a.join('')+'</div>'}
  function rule(){return ruleLine(choice('sectionRule',st.sectionRule),ACC)}
  function divider(label,w){return trow(tcell(rule(),'vertical-align:middle;'),tcell(t(esc(stripZWJ(label)),10,'font-family:'+HF+';letter-spacing:3px;'),'width:'+w+'px;text-align:center;vertical-align:middle;'),tcell(rule(),'vertical-align:middle;'))}
  function coverBg(c){
    var x=c.x==null?50:+c.x, y=+c.y||0, z=Math.max(100,+c.zoom||100), extra='';
    if(z>100){
      // 폭 기준 확대 + (폰처럼 표지가 세로로 길 때) 높이 기준 최소폭: max(Z%, 높이×비율×Z)
      extra='background-size:'+z+'% auto;';
      if(c.iw&&c.ih)extra+='background-size:max('+z+'%, '+Math.ceil(z/100*coverBoxH(c)*1.03*c.iw/c.ih)+'px) auto;';
    }
    bgUrls.push(c.img);
    return "background:url('"+cssUrl(c.img)+"') "+x+'% '+y+'% / cover no-repeat;'+extra;
  }
  function sup(n){return '<span style="font-family:'+HF+';font-size:9px;vertical-align:top;color:'+ACC+';'+G+'">'+(n<10?'0':'')+n+'&nbsp;</span>'}

  var c=S.cover, title=esc(uniText(stripZWJ(c.title),S.style.coverFont)), markL=esc(stripZWJ(c.markL||'')), markR=esc(stripZWJ(c.markR||''));
  const ed=editionRow?S.editions[edition]:null;
  const skipHero=!!S.pmNoCover;
  const primary=!skipHero&&ed?.showCover!==false&&!(edition==='netlog'&&ed.artChoice==='alt')&&
    !(edition==='nova'&&ed.layout==='clip'&&ed.tone==='잉크 단색');
  if(!primary)c={...c,img:'',pick:''};
  const auxOn=!skipHero&&PMEditionSettings.usesExtra(edition,ed);
  const other=auxOn&&ed.extraPick?findImg(ed.extraPick):null;
  const auxName=edition==='play'?'CD 그림':edition==='post'?'우표 사진':'보조 그림';
  const aux=auxOn?imageURL(PMEditionSettings.photoURL(S,edition,isPreview,rich),auxName):'';
  if(auxOn){
    if(!aux&&!other?.pmSkip&&(ed.extraPick||ed.extraURL)){
      if(rich)throw Error(auxName+'의 보관함 파일 또는 주소를 확인해 주세요.');
      if(ed.extraPick&&!other)warnings.push(auxName+' · 보관함에 “'+ed.extraPick+'” 그림이 없어요.');
      else warnings.push(auxName+' · 게시 주소를 연결하거나 그림까지 복사를 이용하세요.');
    }
    checkHost(aux,auxName);
  }
  const pic=c.pick?findImg(c.pick):null;
  if(rich&&c.pick&&!pic)throw Error('표지 그림을 보관함에서 다시 골라 주세요.');
  if(c.pick && !pic)warnings.push('표지 · 보관함에 “'+c.pick+'” 그림이 없어요.');
  const postedCover=pic&&!pic.pmSkip?PMWorkshop.pictureURL(pic):'';
  // Imported Simple Log covers use the local crop until the host provides an Arca address.
  // A Studio project can continue to use a different host as its posted cover.
  const gimFile=!editionRow&&S.pmGimSimple===true&&pic&&!pic.pmSkip&&dataImage(pic.src)&&
    !arcaImage(postedCover)&&PMWorkshop.safeURL(pic.src,true);
  if(pic&&!pic.pmSkip&&(!postedCover||gimFile)&&!isPreview&&!rich)warnings.push('표지 · “'+pic.name+'”의 게시 주소가 없어요. 아카라이브 주소를 연결하거나 그림까지 복사를 이용하세요.');
  const rawCover=String(pic?pic.arca||'':c.pick?'':c.img||'').trim();
  if(rawCover&&!PMWorkshop.safeURL(rawCover,isPreview||rich))imageURL(rawCover,'표지 이미지');
  if(rich && pic && !pic.pmSkip && !PMWorkshop.pictureURL(pic,false,true))throw Error('표지 파일 또는 게시 주소를 확인해 주세요.');
  if(rich&&!pic&&rawCover&&!PMWorkshop.safeURL(rawCover,true))throw Error('표지 그림 주소를 확인해 주세요.');
  const coverSource=gimFile?((isPreview||rich)?gimFile:''):PMWorkshop.coverURL(S,isPreview,rich);
  c={...c,img:primary?imageURL(coverSource,'표지 이미지'):''};
  if(pic){c.iw=pic.w||c.iw;c.ih=pic.h||c.ih;}
  checkHost(c.img,'표지 이미지');
  function printed(u,plan,icon){
    return '<img data-pm-art="memorial" data-pm-face="'+escAttr(JSON.stringify(plan))+'" src="'+escAttr(u)+'" class="fr-fic fr-dii" style="max-width:100%;border:0;'+(icon?'height:100%;width:100%;':'')+'" alt="">'
  }
  function textHeight(html,w){
    const box=window.document.createElement('div');
    box.setAttribute('aria-hidden','true');
    box.style.cssText='position:absolute;left:-10000px;top:0;visibility:hidden;contain:layout;width:'+w+'px;';
    box.innerHTML=html;window.document.body.append(box);
    try{return Math.ceil(box.getBoundingClientRect().height);}
    finally{box.remove();}
  }
  // An uploaded URL uses background layout. Preview it with the local pixels at that same height.
  const hasPostedCover=isPreview&&postedCover&&!gimFile;
  const tray=!editionRow&&!hasPostedCover&&dataImage(c.img)&&(rich||isPreview)&&!pic?.pmSkip?{src:c.img,w:c.iw,h:c.ih}:null;
  function artBg(u,pos){bgUrls.push(u);return "background:url('"+cssUrl(u)+"') "+pos+";"}
  var heroBg=!tray&&c.img.trim()?coverBg(c):(c.ph===false?'':'background:linear-gradient(180deg,'+mix(ACC,'#ffffff',0.75)+','+PA+');');
  function ht(text,size,extra,part){
    var o=c.colors[part],ink=o.accent?ACC:hexOk(o.ink,ACC),fill=hexOk(o.bg,'#ffffff');
    var bg=o.on?'background:linear-gradient('+fill+','+fill+');':'';
    return '<span style="font-size:'+size+'px;color:'+ink+';'+bg+G+(extra||'')+'">'+(bg?'&nbsp;'+text+'&nbsp;':text)+'</span>'
  }

  var wm=function(s){return ht(s,10,'letter-spacing:5px;font-family:'+CF+';','top')};
  // 아래 작은 글: Enter = 지금 간격(줄높이 1.7), Shift+Enter(↵) = 좁은 줄바꿈(줄높이 1.25)
  function coverLines(c){var raw=(c.lines!=null?c.lines:[c.line1,c.line2].filter(Boolean).join('\n'))||'';
    var groups=[],cur=null;stripZWJ(raw).split('\n').forEach(function(l){var soft=/\u21b5\s*$/.test(l),t=l.replace(/\s*\u21b5\s*$/,'').trim();
      if(!cur){cur=[]}if(t)cur.push(t);if(!soft){if(cur.length)groups.push(cur);cur=null}});
    if(cur&&cur.length)groups.push(cur);
    if(!groups.length)return '';var n=0;
    return '<div style="text-align:center;font-family:'+CF+';">'+groups.map(function(g,gi){
      return '<div style="line-height:'+(g.length>1?'1.3':'1.7')+';'+(gi&&g.length>1?'margin-top:2px;':'')+'">'+g.map(function(t){var ls=(n++===0)?'2px':'1px';return ht(esc(t),9,'letter-spacing:'+ls+';','bottom')}).join('<br>')+'</div>'}).join('')+'</div>'}
  var h=+c.h||120;
  var A=c.adj||{}, layers=[];
  function rgba(hex,a){return 'rgba('+rgb(hexOk(hex,'#000000'))+','+(Math.round(a)/100)+')'}
  var br=+A.bright||0;
  if(br<0)layers.push('linear-gradient('+rgba('#000000',-br)+','+rgba('#000000',-br)+')');
  if(br>0)layers.push('linear-gradient('+rgba('#ffffff',br)+','+rgba('#ffffff',br)+')');
  if(A.tintOn&&+A.tintA)layers.push('linear-gradient('+rgba(A.tint,+A.tintA)+','+rgba(A.tint,+A.tintA)+')');
  var dirs={'to bottom':1,'to top':1,'to right':1,'to left':1,'135deg':1,'45deg':1};
  if(A.gradOn&&(+A.g1a||+A.g2a))layers.push('linear-gradient('+(dirs[A.gradDir]?A.gradDir:'to bottom')+','+rgba(A.g1,+A.g1a||0)+','+rgba(A.g2,+A.g2a||0)+')');
  var blends={multiply:1,screen:1,overlay:1,'soft-light':1,color:1,luminosity:1};
  var canBlend=c.img.trim()||(edition==='netlog'&&aux);
  var blendCss=(Object.hasOwn(blends,A.blend)&&canBlend)?'background-color:'+hexOk(A.blendC,'#ff8a65')+';background-blend-mode:'+A.blend+';':'';
  var open=layers.map(function(L){return '<div style="background:'+L+';">'}).join(''), close=layers.map(function(){return '</div>'}).join('');
  if(ed?.mem?.original){
    const frame=$('frame'),measured=frame?.isConnected?frame.clientWidth:0;
    const width=isPreview?(MOB?360:Math.min(measured||840,edition==='nova'||edition==='post'?840:720)):0;
    const result=PMMemorial.render(edition,{s:S,o:ed,c,aux,other,preview:!!isPreview,allowEmbed,rich,width,skip:skipHero,parseImgTag,
      accent:ACC,ink:INK,hidden:new Set(S.pmHidden||[]),warnings,checkHost,imageURL,cssUrl});
    if(zwj)warnings.push('ZWJ 문자 '+zwj+'개를 지웠습니다 (아카라이브 등록 오류 원인).');
    return result;
  }
  var hero='<div style="'+heroBg+blendCss+'">'+open+
    '<div style="padding:12px 14px 16px;'+((+c.inset||0)>0||noPaper?'':'background:linear-gradient(180deg,rgba('+rgb(PA)+',0),rgba('+rgb(PA)+',0) 55%,rgba('+rgb(PA)+',0.45));')+'">'+
    ((markL||markR)?trow(tcell(markL?wm(markL):'&nbsp;','width:50%;'),tcell(markR?wm(markR):'&nbsp;','text-align:right;')):'')+
    '<div style="text-align:center;padding:'+RK('cover.h',h)+' 0 '+RK('cover.h',h,function(v){return Math.max(24,v-16)})+';">'+ht(title,30,'font-family:'+CF+';font-weight:700;letter-spacing:-1px;','title')+'</div>'+
    coverLines(c)+
    '</div>'+close+'</div>';
  var ins=Math.max(0,Math.min(40,+c.inset||0));
  var mIns=mobV('cover.inset');
  if(tray){
  var tones=[];function tone(dir,c1,a1,c2,a2){tones.push({dir:dir,c1:hexOk(c1,'#000000'),a1:a1/100,c2:hexOk(c2,'#000000'),a2:a2/100})}
  if(br)tone('to bottom',br<0?'#000000':'#ffffff',Math.abs(br),br<0?'#000000':'#ffffff',Math.abs(br));
  if(A.tintOn&&+A.tintA)tone('to bottom',A.tint,+A.tintA,A.tint,+A.tintA);
  if(A.gradOn&&(+A.g1a||+A.g2a))tone(Object.hasOwn(dirs,A.gradDir)?A.gradDir:'to bottom',A.g1,+A.g1a||0,A.g2,+A.g2a||0);
    // 그림 높이 = 폭의 R%. 글자 묶음을 margin-top:-R%로 끌어올리고, 남는 높이를 제목 위아래 여백으로 채워 폭이 바뀌어도 높이를 맞춘다
    var words=function(top,bottom){return '<div style="padding:12px 14px 16px;">'+
      ((markL||markR)?trow(tcell(markL?wm(markL):'&nbsp;','width:50%;'),tcell(markR?wm(markR):'&nbsp;','text-align:right;')):'')+
      '<div style="text-align:center;padding:'+top+' 0 '+bottom+';line-height:1.3;">'+ht(title,30,'font-family:'+CF+';font-weight:700;letter-spacing:-1px;','title')+'</div>'+coverLines(c)+'</div>'};
    var TX='font-size:14px;line-height:1.5;',h2=Math.max(24,h-16),boxW=720-2*ins,textH=textHeight('<div style="'+TX+'">'+words('0px','0px')+'</div>',boxW);
    var R=(textH+h+h2)/boxW*100,ft=h/(h+h2),fade=ins>0||noPaper?null:PA,n4=function(v){return +v.toFixed(5)};
    var pad=function(f){return 'max(6px,calc('+n4(R*f)+'% - '+n4((textH-0.28*R)*f)+'px))'};
    var geo={R:R,x:c.x==null?50:+c.x,y:+c.y||0,zoom:Math.max(100,+c.zoom||100),tones:tones,fade:fade,blend:Object.hasOwn(blends,A.blend)?A.blend:'',blendC:hexOk(A.blendC,'#ff8a65')};
    var cut=rich,media;
    if(cut)media='<div style="font-size:0;line-height:0;">'+printed(tray.src,{kind:'simple',geo})+'</div>';
    else if(isPreview){
      var over=(fade?['linear-gradient(180deg,rgba('+rgb(PA)+',0),rgba('+rgb(PA)+',0) 55%,rgba('+rgb(PA)+',0.45))']:[]).concat(layers.slice().reverse());
      var fit=tray.w&&tray.h?(tray.w/tray.h>100/R?'auto '+geo.zoom+'%':geo.zoom+'% auto'):'cover';
      media='<div style="height:0;padding-bottom:'+n4(R)+'%;font-size:0;line-height:0;background:'+over.concat(["url('"+cssUrl(tray.src)+"') "+geo.x+'% '+geo.y+'% / '+fit+' no-repeat']).join(',')+';'+
        (geo.blend?'background-color:'+geo.blendC+';background-blend-mode:'+over.map(function(){return 'normal'}).concat([geo.blend]).join(',')+';':'')+'">&nbsp;</div>'
    }
    if(media){
      var over2='<div style="margin-top:-'+n4(R)+'%;'+TX+'">'+words(pad(ft),pad(1-ft))+'</div>';
      // 아카는 <img>를 위층에 그린다. sup도 같은 층이라 제목이 그림 위에 놓인다
      hero='<div>'+media+(cut?'<div style="font-size:0;line-height:0;"><sup>'+over2+'</sup></div>':over2)+'</div>';
      if(R/100*(350-2*(mIns!=null?mIns:ins))<textH)warnings.push('표지 · 폰에서는 글자가 표지 그림 아래로 넘칠 수 있어요. 표지 높이를 올리거나 글을 줄여 주세요.')
    }
  }
  if(ins||mIns)hero='<div style="padding:'+RK('cover.inset',ins)+' '+RK('cover.inset',ins)+' '+RK('cover.inset',ins,function(v){return Math.max(0,v-10)})+';">'+hero+'</div>';
  // 종이 없음: 표지 위 글자는 그림 위라 보호 코드 유지, 그 아래 글자는 다크모드에서 아카가 알아서 색을 바꾸도록 보호 코드 제거
  const coverGuard=G;
  if(noPaper)G='';

  const postcard=edition==='post'&&ed.cardMode!=='studio'&&ed.showCover&&!skipHero;
  const postInk=postcard?(ed.cardMode==='one'?ed.overInk:ed.useBodyInk?INK:ed.cardInk):INK,profiles=new Map();
  var info='';
  var rows=S.info.filter(function(r){return !r.pmHide&&((r.k||'').trim()||(r.v||'').trim())});
  if(rows.length&&S.infoLayout==='zigzag'){
    var has=function(r){return (r.img||'').trim()||(r.d||'').trim()||(r.sub||'').trim()};
    var prof=rows.filter(has), simp=rows.filter(function(r){return !has(r)});
    var PW=+S.infoPhoto||260, IR=S.infoShape==='custom'?ratioNumber(S.infoRatio):SHAPES[S.infoShape]||4/3, PH=Math.round(PW*IR), zz='';
    function photoCrop(it,r){var c=infoCrop(r),z=Math.max(100,+c.zoom||100),x=c.x==null?50:+c.x,y=c.y==null?50:+c.y,ba=1/IR;
      var size=(it.w&&it.h)?(it.w/it.h>ba?'auto '+z+'%':z+'% auto'):(z<=100?'cover':z+'% auto');return {size:size,pos:x+'% '+y+'%'}}
    prof.forEach(function(r,i){
      var right=!postcard&&i%2===1, al=right?'right':'left', ph='';
      if((r.img||'').trim()){var it=findImg(r.img.trim());
        if(!it)warnings.push('정보칸 "'+(r.k||'')+'": 보관함에 "'+r.img+'" 이미지가 없습니다.');
        else{var u=isPreview?(it.src||it.arca):imageURL(rich?(PMWorkshop.pictureURL(it,false,true)||it.arca):it.arca,'인포 사진 "'+(r.k||it.name)+'"');
          if(!isPreview)checkHost(u,'인포 사진 "'+(r.k||it.name)+'"');
          if(rich&&!it.pmSkip&&!u)throw Error('정보 사진 “'+it.name+'”의 파일 또는 주소를 확인해 주세요.');
          if(!rich&&!it.arca)warnings.push('정보칸 사진 "'+it.name+'": 아카 주소가 없어 결과 HTML에서 빠졌습니다.');
          if(u&&rich&&dataImage(u)){
            const cp=infoCrop(r);
            ph='<div style="max-width:'+RK('infoPhoto',PW)+';'+(right?'margin-left:auto;':'')+'"><div style="'+(S.infoBorder!==false?'border:1px solid '+ACC+';':'')+'font-size:0;line-height:0;">'+
              printed(u,{kind:'crop',info:true,css:PW,ratio:IR,x:cp.x==null?50:+cp.x,y:cp.y==null?50:+cp.y,z:Math.max(100,+cp.zoom||100)})+'</div></div>';
          }else if(u){var cr=photoCrop(it,r);bgUrls.push(u);
            // 폭 = min(칸 비율, 설정 px). 높이는 부모 폭 기준 padding 비율이라 화면이 좁아지면 같이 줄어든다
            ph='<div style="max-width:'+RK('infoPhoto',PW)+';'+(right?'margin-left:auto;':'')+'"><div style="height:0;padding-bottom:'+(S.infoShape==='custom'?+(IR*100).toFixed(7):Math.round(IR*10000)/100)+'%;'+(S.infoBorder!==false?'border:1px solid '+ACC+';':'')+'background:url(\''+cssUrl(u)+'\') '+cr.pos+' / '+cr.size+' no-repeat;font-size:0;line-height:0;">&nbsp;</div></div>'}}}
      var lab='<div style="text-align:'+al+';line-height:1.25;">'+sup(rows.indexOf(r)+1)+'<span style="font-family:'+HF+';font-size:24px;font-weight:700;letter-spacing:-1px;color:'+ACC+';'+G+'">'+esc(stripZWJ(r.k))+'</span></div>';
      var nmL=((r.v||'').trim()||(r.sub||'').trim())?'<div style="line-height:1.3;color:'+INK+';'+G+'">'+
          ((r.v||'').trim()?'<span style="font-size:18px;font-weight:800;color:'+INK+';'+G+'">'+esc(stripZWJ(r.v))+'</span>':'')+
          ((r.sub||'').trim()?'<span style="font-size:11.5px;font-weight:500;color:'+MUTED+';'+G+'margin-left:'+((r.v||'').trim()?8:0)+'px;">'+esc(stripZWJ(r.sub))+'</span>':'')+'</div>':'';
      if(postcard){
        const desc=(r.d||'').trim()?body(r.d,isPreview?'d'+S.info.indexOf(r):null,'left',{ps:'6px',im:'8px',col:postInk}):'';
        profiles.set(r,{pic:ph,desc});
        return;
      }
      var dsc=(r.d||'').trim()?'<div style="margin-top:6px;font-size:12.5px;line-height:1.7;color:'+MUTED+';'+G+'">'+body(r.d,isPreview?'d'+S.info.indexOf(r):null,al,{ps:'6px',im:'8px',col:MUTED})+'</div>':'';
      var txt='<div style="text-align:'+al+';">'+nmL+dsc+'</div>';
      var pct=infoPercent(r),auto=r.placement==='auto'||(r.placement!=='manual'&&S.infoAuto);
      var cw='width:'+pct+'%;vertical-align:top;';
      if(ph&&auto){
        var size=RK('infoPhoto',PW),ib='display:inline-block;vertical-align:top;';
        var picture='<div style="'+ib+'width:'+size+';max-width:'+pct+'%;">'+ph+'</div>';
        var copy='<div style="'+ib+'width:'+(100-pct)+'%;width:calc(100% - '+size+');min-width:'+(100-pct)+'%;font-size:14px;line-height:1.5;"><div style="padding:'+(right?'2px 18px 0 0':'2px 0 0 18px')+';">'+txt+'</div></div>';
        zz+='<div style="margin-top:'+(i?28:0)+'px;">'+lab+'<div style="font-size:0;line-height:0;margin-top:10px;">'+(right?copy+picture:picture+copy)+'</div></div>';
        return;
      }
      if(dsc.indexOf('<img ')!==-1||ph.indexOf('<img ')!==-1){
        var inlineBox='display:inline-block;vertical-align:top;';
        var photoCol=ph?'<div style="'+inlineBox+'width:'+pct+'%;">'+ph+'</div>':'';
        var descCol='<div style="'+inlineBox+'width:'+(ph?100-pct:100)+'%;font-size:14px;line-height:1.5;"><div style="padding:'+(ph?(right?'2px 18px 0 0':'2px 0 0 18px'):'0')+';">'+txt+'</div></div>';
        zz+='<div style="margin-top:'+(i?28:0)+'px;">'+lab+'<div style="font-size:0;line-height:0;margin-top:10px;">'+(right?descCol+photoCol:photoCol+descCol)+'</div></div>';
        return;
      }
      var cells=ph?(right?tcell(txt,'vertical-align:top;padding:2px 18px 0 0;')+tcell(ph,cw):tcell(ph,cw)+tcell(txt,'vertical-align:top;padding:2px 0 0 18px;')):tcell(txt,'vertical-align:top;');
      zz+='<div style="margin-top:'+(i?28:0)+'px;">'+lab+'<div style="display:table;width:100%;margin-top:10px;">'+cells+'</div></div>';
    });
    if(simp.length){
      zz+='<div style="margin:'+(prof.length?22:0)+'px 0 0;padding:10px 0 0;text-align:center;line-height:1.9;">'+
        simp.map(function(r){return '<span style="font-family:'+HF+';font-size:13px;font-weight:700;color:'+ACC+';'+G+'">'+esc(stripZWJ(r.k))+'</span>&nbsp;&nbsp;<span style="font-size:13px;color:'+INK+';'+G+'">'+esc(stripZWJ(r.v))+'</span>'}).join('<span style="color:'+ACC+';'+G+'">&nbsp;&nbsp;&nbsp;&middot;&nbsp;&nbsp;&nbsp;</span>')+'</div>';
    }
    info='<div style="padding:10px 14px 0;">'+divider(S.infoTitle||'INFO',80)+'</div><div style="padding:24px 14px 6px;'+applyFont('infoFont')+'"><div style="max-width:680px;margin:0 auto;">'+zz+'</div></div>';
  }else if(rows.length){
    info='<div style="padding:10px 14px 0;">'+divider(S.infoTitle||'INFO',80)+'</div><div style="padding:26px 14px 6px;'+applyFont('infoFont')+'">'+
      rows.map(function(r,i){
        var left=sup(i+1)+'<span style="font-family:'+HF+';font-size:24px;font-weight:700;letter-spacing:-1px;color:'+ACC+';'+G+'">'+esc(stripZWJ(r.k))+'</span>';
        var right='<span style="font-size:13px;color:'+INK+';'+G+'">'+esc(stripZWJ(r.v))+'</span>';
        return trow(tcell(left,'width:50%;text-align:right;padding:4px 12px 4px 0;border-right:1px solid '+ACC+';vertical-align:middle;line-height:1.25;'),tcell(right,'padding:4px 0 4px 12px;vertical-align:middle;'));
      }).join('')+'</div>';
  }

  if(skipHero)hero='';
  else if(editionRow){
    const oldGuard=G;G=coverGuard;
    hero=PMEditions.hero(edition,{s:S,c,acc:ACC,ink:INK,pa:PA,pb:PB,font:CF,title,lines:coverLines(c),
      left:markL,right:markR,bg:heroBg+blendCss,blend:blendCss,over:open,under:close,h:RK('cover.h',h),pad:RK('cover.inset',ins),ht,
      background:artBg,preview:isPreview,publish:allowEmbed,rich,aux,auxWidth:other?.w||ed.extraW,auxHeight:other?.h||ed.extraH,profiles,rows});
    G=oldGuard;
    if(postcard)info='';
  }
  var fs=+st.fs||14, lh=(+st.lh||18)/10, ps=+st.ps;
  function body(text,li,align,o){
    var IA=align||'center';o=o||{};var PSM=o.ps||RK('style.ps',ps),IMM=o.im||'18px';
    const isPost=edition==='post'&&Number.isInteger(li);
    const isLetter=isPost&&ed.stationery;
    const ruled=isLetter&&ed.ruled?'background:repeating-linear-gradient(180deg,transparent 0,transparent calc('+lh+'em - 1px),'+rgba(ACC,22)+' calc('+lh+'em - 1px),'+rgba(ACC,22)+' '+lh+'em);':'';
    var out='';
    function A(kind,j){return isPreview&&li!=null?' data-'+kind+'="'+li+':'+j+'"':''}
    var lines=(text||'').split('\n').map(function(line0){var line=stripZWJ(line0);(S.rep||[]).forEach(function(r){if(r.from)line=line.split(r.from).join(r.to||'')});return stripZWJ(line).trim()});
    var skip=-1,folds=0,fence='';
    const syntax=window.PMSyntax;
    // Keep shared syntax compatible with Simple Log's inline publishing styles.
    const common=(line,j)=>syntax.parseBody(line,'book',ACC,'',{themeOnly:true})
      .replace(/<code>/g,'<span style="font-family:monospace;">')
      .replace(/<small style="/g,'<span style="font-size:85%;')
      .replace(/<sup style="/g,'<span style="vertical-align:super;font-size:75%;')
      .replace(/<\/(?:small|sup|code)>/g,'</span>')
      .replace(/ style="([^"]*)"/g,(attr,css)=>/(?:^|;)color:/.test(css)&&!css.includes('background:')?' style="'+G+css+'"':attr)
      .replace(/ data-pm-focus="body" data-scene="" data-line="0"/g,A('pl',j));
    // 줄 끝 ↵ (Shift+Enter) = 같은 문단 안 줄바꿈: 다음 줄과 한 문단으로 묶고 <br>로 잇는다
    function grp(j){var k=j;while(/\u21b5$/.test(lines[k])&&k+1<lines.length&&lines[k+1]&&!/^\[(IMG|HR)/i.test(lines[k+1]))k++;return k}
    function soft(j,k){var a=[];for(var q=j;q<=k;q++)a.push(inline(lines[q].replace(/\s*\u21b5$/,''),o.col));return a.join('<br>')}
    lines.forEach(function(L,j){
      if(j<=skip)return;
      if(!L&&!fence)return;
      // Resolve speaker tags without inserting synthetic lines into the manuscript.

      const marker=L.match(/^(`{3,}|~{3,})/);
      if(fence||marker){
        if(!fence)fence=marker[1];
        else if(marker&&marker[1][0]===fence[0]&&marker[1].length>=fence.length)fence='';
        out+='<pre'+A('pl',j)+' style="white-space:pre-wrap;margin:0">'+esc(L)+'</pre>';return;
      }
      // Keep decorated folds open across lines. Use the shared parser for prefixes.
      if(/\[접기[^\]]*\]$/.test(L)){
        const fold=common(L,j);
        if(fold.startsWith('<details ')&&fold.endsWith('</details>')){
          folds++;out+=fold.slice(0,-10);return
        }
      }
      if(L==='[/접기]'&&folds){folds--;out+='</details>';return}
      if(/^(?:#{1,4}\s|>\s|---$|\[(?:HR2|HR3|GAP)\]$|\[(?:C|\||<|>)\]|\{#[\da-fA-F]{3}(?:[\da-fA-F]{3})?\}|\[\s+.+\|.+\s+\]$|\[IMG\s+|\[IMG:(?:data:image\/|(?:https?:)?\/\/.*\|))/.test(L)){
        out+=common(L,j);return
      }
      const tag=L.match(/^\|([^|]+)\|$/);
      const named=tag&&syntax.speechLine(lines[j+1]||'');
      if(tag&&named&&!named.name){
        return;
      }
      const speech=syntax.speechLine(L);
      if(speech&&!speech.name&&j>0){
        const prev=lines[j-1].match(/^\|([^|]+)\|$/);
        if(prev)speech.name=prev[1].trim();
      }
      let autoImage=null;
      if(speech&&speech.name){
        const who=speech.name;
        const alias=Number.isInteger(li)&&S.logs[li]?.pmAliases?.find(pair=>pair.who===who);
        autoImage=alias?findImg(alias.name):findImg(who)||S.images.find(i=>i.dname===who);
        if(!autoImage||autoImage.dlg==='off'||st.dlgAuto===false){
          out+='<div'+A('pl',j)+' style="margin:0 0 '+PSM+';'+ruled+'"><b style="color:'+ACC+';'+G+'">'+esc(who)+'</b> '+inline(speech.speech,o.col)+'</div>';return
        }
        lines[j]=speech.speech;
      }

      if(/^\[IMG(?:\s+|:data:image\/)/i.test(L)&&/^(?:\[IMG\s+(?:https?:\/\/|\/\/|data:image\/)|\[IMG:data:image\/)/i.test(L)){out+=common(L,j);return}
      var im=autoImage?[null,autoImage.name]:L.match(/^\[IMG:([^\]]+)\]$/i);
      if(im){
        var pt=autoImage?{key:autoImage.name}:parseImgTag(im[1]), key=pt.key, tagW=pt.w, noCard=pt.noCard, IAi=pt.al||(st.imgAlign&&st.imgAlign!=='auto'?st.imgAlign:IA);
        var it=findImg(key), u='';
        if(it){
          u=isPreview?(it.src||it.arca):imageURL(rich?(PMWorkshop.pictureURL(it,false,true)||it.arca):it.arca,'이미지 "'+it.name+'"');
          if(rich&&!it.pmSkip&&!u&&!it.iconArca)throw Error('그림 “'+it.name+'”의 파일 또는 주소를 확인해 주세요.');
          if(!rich&&!it.arca&&!it.iconArca)warnings.push('이미지 "'+it.name+'": 아카 주소가 없어 결과 HTML에서 빠졌습니다.');
          if(it.iconArca)checkHost(it.iconArca,'이미지 "'+it.name+'" 아이콘용');
          else checkHost(it.arca,'이미지 "'+it.name+'"');
        }else if(/^(https?:)?\/\//i.test(key)){u=key}
        else{warnings.push('[IMG:'+key+'] — 보관함에 없는 이름입니다.')}
        var nk=autoImage?j:j+1;while(nk<lines.length&&!lines[nk])nk++;
        var nx=lines[nk]||'';
        var talk=!!autoImage||/^[\u201c"]/.test(nx)||(st.dlgThought!==false&&/^[\u2018']/.test(nx));
        var iu=it?(isPreview?((it.opt&&it.iconSrc)?it.iconSrc:imageURL(it.iconArca,'대사 아이콘 "'+it.name+'"')):imageURL(it.iconArca,'대사 아이콘 "'+it.name+'"')):'';
        if((u||iu)&&it&&!tagW&&!noCard&&st.dlgAuto!==false&&it.dlg!=='off'&&talk){
          var cr=cropOf(it);if(iu){u=iu;cr={size:'100% 100%',pos:'0 0'};if(it.iconSig&&it.iconSig!==iconSig(it))warnings.push('이미지 "'+it.name+'": 아이콘용 이미지를 만든 뒤 모양·크기·자르기가 바뀌었습니다. 다시 만들어 올려 주세요.')}
          var SZ=+st.dlgSize||52, SH=boxH(it,SZ), nm=esc(stripZWJ((it.dname||'').trim()||it.name));
          var ic=rich&&dataImage(u);
          if(!ic)bgUrls.push(u);
          const cp=iu?{zoom:100,x:50,y:50}:it.crop||{zoom:st.dlgZoom,x:st.dlgX,y:st.dlgY};
          const plan={kind:'crop',x:cp.x==null?50:+cp.x,y:cp.y==null?50:+cp.y,z:Math.max(100,+cp.zoom||100),css:SZ,ratio:SH/SZ,
            optimize:!iu,res:resOf(it),ink:inkOf(it),det:detOf(it),sharp:sharpOf(it)};
          const iconBox='width:'+RK('style.dlgSize',SZ)+';height:'+iconHeight(it,SZ)+';'+(st.dlgBorder!==false?'border:1px solid '+ACC+';':'');
          var face=ic?'<div style="'+iconBox+'font-size:0;line-height:0;">'+printed(u,plan,true)+'</div>'
            :'<div style="'+iconBox+"background:url('"+cssUrl(u)+"') "+cr.pos+' / '+cr.size+' no-repeat;font-size:0;line-height:0;">&nbsp;</div>';
          out+='<div'+(isPreview&&li!=null?' data-card="'+li+':'+j+'"':'')+' style="display:table;width:100%;margin:4px 0 '+RK('style.ps',ps)+';">'+
            '<div'+(autoImage?'':A('pi',j))+' style="display:table-cell;width:'+RK('style.dlgSize',SZ)+';vertical-align:top;">'+face+'</div>'+
            '<div style="display:table-cell;vertical-align:'+(st.dlgVAlign==='middle'?'middle':'top')+';padding-left:12px;">'+
              (nameShown(it)?'<div style="font-family:'+NF+';font-size:'+RK('style.fs',fs,function(v){return Math.max(11,v-1)})+';font-weight:700;letter-spacing:0.5px;line-height:1.4;margin:1px 0 3px;color:'+ACC+';'+G+'">'+nm+'</div>':'')+
              '<div'+A('pl',nk)+' style="color:'+INK+';'+G+'">'+soft(nk,grp(nk))+'</div>'+
            '</div></div>';
          skip=grp(nk);return}
        if(autoImage){out+='<div'+A('pl',j)+' style="margin:0 0 '+PSM+';'+ruled+'"><b style="color:'+ACC+';'+G+'">'+esc(speech.name)+'</b> '+inline(speech.speech,o.col)+'</div>';return}
        if(u){
          var w=st.imgForce?(+st.imgWidth||100):(tagW||(it&&+it.width)||(+st.imgWidth||100)); w=Math.max(10,Math.min(100,w));
          var bOn=it&&it.border==='on'?true:(it&&it.border==='off'?false:st.imgBorder!==false);
          var imgTag='<img src="'+escAttr(u)+'" class="fr-fic fr-dii" style="max-width:100%;border:'+(bOn?'1px solid '+ACC:'0')+';">';
          out+=w>=100?'<div'+A('pi',j)+' style="text-align:'+IAi+';margin:'+IMM+' 0;padding:0 1px;font-size:0;line-height:0;">'+imgTag+'</div>'
                     :'<div'+A('pi',j)+' style="text-align:'+IAi+';margin:'+IMM+' 0;font-size:0;line-height:0;"><span style="display:inline-block;width:'+w+'%;vertical-align:top;">'+imgTag+'</span></div>';
        }else if(isPreview){out+='<div'+A('pi',j)+' style="text-align:center;margin:14px 0;padding:10px;font-size:11px;color:'+MUTED+';'+G+'border:1px dashed '+SOFT+';">'+esc(L)+'</div>'}
        return}
      if(/^\[HR\]$/i.test(L)){out+=isPost&&ed.dividerType!=='inherit'?PMEditionArt.divider(ed,ACC,A('pl',j)):breakMark(choice('bodyRule',st.bodyRule),ACC,G,A('pl',j));return}
      var gk=grp(j),s=soft(j,gk);skip=gk;
      var isQuote=/^[\u201c"]/.test(L);
      var ind=(+st.indent&&(!align||align==='left')&&(!isQuote||st.indentQuote))?'text-indent:'+st.indent+'em;':'';
      out+='<div'+A('pl',j)+' style="margin:0 0 '+PSM+';'+ruled+ind+'">'+s+'</div>';
    });
    out+='</details>'.repeat(folds);
    if(isPreview&&li!=null)out+='<div data-pend="'+li+'" style="margin:8px 0 4px;padding:6px 0;text-align:center;font-size:11px;letter-spacing:2px;color:'+MUTED+';'+G+'border:1px dashed '+SOFT+';">＋ 끝에 추가</div>';
    return out;
  }
  function inline(L,col){
      var s=esc(L), ph=[];
      if(!S.pmGimSimple||editionRow)s=s.replace(/\\[\\*`\[\]&]|\x60+[^\x60\n]*\x60+|\[FN:([^\]]+)\]([^\[]*)\[\/FN\]|\*\*\*([^*]+)\*\*\*|\*\*([^*]+)\*\*/g,function(m,word,note,both,strong){
        if(word!==undefined)return hold('<span>'+word+'</span><span style="vertical-align:super;font-size:75%;color:'+ACC+';'+G+'">※</span><span style="font-size:85%;color:'+ACC+';'+G+'"> ('+note.trim()+')</span>');
        if(both)return hold('<strong><em>'+both+'</em></strong>');
        if(strong)return hold('<strong>'+strong+'</strong>');
        return hold(m[0]==='\\'?m.slice(1):'<span style="font-family:monospace;">'+m+'</span>');
      });
      function hold(h){ph.push(h);return '\u0000'+(ph.length-1)+'\u0000'}
      /* 링크: 아카는 <a>의 style을 지우므로 글자색은 안쪽 span이 갖는다 → 링크 색으로 안 바뀜 */
      var LC=col||INK,LU=st.linkLine!==false?'text-decoration:underline;':'';
      function link(href,label){return hold('<a href="'+href+'" target="_blank" rel="noopener noreferrer" style="text-decoration:none;"><span style="color:'+LC+';'+LU+(label===href?'word-break:break-all;':'')+G+'">'+label+'</span></a>')}
      s=s.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)<>"\u201c\u201d]+)\)/g,function(m,a,u){return link(u,a)});
      s=s.replace(/https?:\/\/[^\s<>"'\u0000\u201c\u201d\u2018\u2019]+/g,function(u){var tail='';var t=u.match(/[).,!?;:\]]+$/);if(t){tail=t[0];u=u.slice(0,-tail.length)}return link(u,u)+tail});
      var qStyle=(st.boldQuote?'font-weight:700;':'')+(st.accQuote?'color:'+ACC+';'+G:'');
      s=s.replace(/\u201c([^\u201d]*)\u201d|"([^"]*)"/g,function(m,a,b){var inner=a!=null?a:b;return hold('<span style="'+qStyle+'">\u201c'+inner+'\u201d</span>')});
      s=s.replace(/\u2018([^\u2019]*)\u2019|(^|[^\w])'([^']+)'(?=[^\w]|$)/g,function(m,a,pre,b){if(a!=null)return hold('<span style="color:'+THINK+';'+G+'">\u2018'+a+'\u2019</span>');return pre+hold('<span style="color:'+THINK+';'+G+'">\u2018'+b+'\u2019</span>')});
      s=s.replace(/\*([^*]+)\*/g,function(m,a){return hold('<em style="color:'+MUTED+';'+G+'">'+a+'</em>')});
      for(var k=ph.length-1;k>=0;k--){s=s.split('\u0000'+k+'\u0000').join(ph[k])}
      return s;
  }

  // Keep original row indices for preview edits, and skip hidden media before URL collection.
  var visibleNumber=0;
  var items=S.logs.map(function(L,i){
    if(L.hidden)return '';
    var n=++visibleNumber, num=(n<10?'0':'')+n;
    var useIcon=S.useIcons!==false, off=useIcon?60:0;
    var iconURL=useIcon?imageURL(L.icon,'로그 '+num+' 아이콘'):'';
    if(useIcon)checkHost(iconURL,'로그 '+num+' 아이콘');
    var icon=!useIcon?'':'<div style="width:46px;height:46px;'+(S.iconBorder!==false?'border:1px solid '+ACC+';':'')+(iconURL&&iconURL.trim()?bg(iconURL,'50% 50%'):'background:linear-gradient(135deg,'+TINT+','+SOFT+');')+'font-size:0;line-height:0;">&nbsp;</div>';
    var summary='<summary style="list-style:none;padding:12px 2px 10px '+(off||2)+'px;line-height:1.25;color:'+ACC+';'+G+underTitle(choice('titleRule',st.titleRule),ACC)+'">'+
      sup(n)+'<span style="font-family:'+HF+';font-size:22px;font-weight:700;letter-spacing:-1px;color:'+ACC+';'+G+'">'+esc(stripZWJ(L.title))+'</span>'+
      (L.date?'<span style="float:right;font-family:'+COND+';font-size:12px;letter-spacing:2px;line-height:28px;color:'+ACC+';'+G+'">'+esc(stripZWJ(L.date))+'</span>':'')+'</summary>';
    var end=S.showEnd?'<div style="text-align:right;font-family:'+COND+';font-size:10px;letter-spacing:3px;color:'+ACC+';'+G+'">END &nbsp;'+num+'</div>':'';
    var meas=+st.measure||540, inner=meas>=720?(body(L.body,i)+end):'<div style="max-width:'+meas+'px;margin:0 auto;">'+body(L.body,i)+end+'</div>';
    var panel='<div style="padding:18px 2px 12px;font-size:'+RK('style.fs',fs)+';line-height:'+lh+';color:'+INK+';'+G+BF+'">'+inner+'</div>';
    if(editionRow)return PMEditions.entry(edition,{o:ed,name:esc(stripZWJ(L.title)),date:esc(stripZWJ(L.date||'')),n:num,panel,acc:ACC,pa:PA,font:HF,icon,offset:off,rule:underTitle(choice('titleRule',st.titleRule),ACC)});
    return '<div style="margin-bottom:8px;">'+icon+'<details'+(useIcon?' style="margin-top:-48px;"':'')+'>'+summary+panel+'</details></div>';
  }).filter(Boolean);
  var logs=items.length?'<div style="padding:0 14px;"><div style="margin:26px 0 12px;">'+divider(S.logsTitle||'LOGS',editionRow?112:80)+'</div>'+items.join('')+'</div>':'';
  var cm=S.commentOn===false?'':(S.comment||'').trim(), meas2=+st.measure||540, cAl={left:1,center:1,right:1}[S.commentAlign]?S.commentAlign:'left';
  var comment=cm?'<div style="padding:0 14px;"><div style="margin:30px 0 16px;">'+divider(S.commentTitle||'COMMENT',100)+'</div>'+
    '<div style="'+(meas2<720?'max-width:'+meas2+'px;margin:0 auto;':'')+'padding:0 2px;text-align:'+cAl+';font-size:'+RK('style.fs',fs,function(v){return Math.max(12,v-1)})+';line-height:'+lh+';color:'+INK+';'+G+BF+'">'+body(S.comment,'c',cAl)+'</div></div>':'';
  var endT=S.showFooterEnd===false?'':(S.endText||'').trim(), footT=(S.footText||'').trim();
  var foot=footT?'<div style="text-align:center;font-family:'+COND+';line-height:1.8;margin-top:'+(endT?10:0)+'px;">'+t(esc(stripZWJ(footT)),9,'letter-spacing:2px;')+'</div>':'';
  var endRow=(endT||footT)?'<div style="padding:30px 14px 26px;">'+(endT?divider(S.endText,70):'')+foot+'</div>':'<div style="height:26px;font-size:0;line-height:0;">&nbsp;</div>';

  if(!editionRow){
  var endT=S.showFooterEnd!==false?(S.endText||'').trim():'', footT=extraFooter(S.footText);
  var foot='<div style="text-align:center;font-family:'+COND+';line-height:1.8;margin-top:'+(endT?10:0)+'px;">'+
    (footT?t(esc(stripZWJ(footT)),9,'letter-spacing:2px;')+'<br>':'')+t('SIMPLE LOG·GIM',9,'letter-spacing:2px;')+'</div>';
  var endRow='<div style="padding:30px 14px 26px;">'+(endT?divider(S.endText,70):'')+foot+'</div>';
  }
  var hidden=bgUrls.filter(function(u,i,a){return !/^data:/i.test(u)&&a.indexOf(u)===i}).map(function(u){return '<img src="'+escAttr(u.trim())+'" class="fr-fic fr-dii" style="width: 0px; height: 0px;">'}).join('');


  var result='<div style="max-width:720px;margin:0 auto;word-break:normal;overflow-wrap:break-word;'+(noPaper?'':'background:linear-gradient(180deg,'+PA+','+PB+');'+(st.shadow===false?'':'box-shadow:0 10px 26px rgba(0,0,0,0.25);'))+'color:'+INK+';'+G+'font-family:'+SANS+';">'+
    hero+info+logs+comment+endRow+hidden+'</div>';
  if(!isPreview)result=result.replace(/\u200d|&(?:zwj|#0*8205|#x0*200d);/gi,function(){zwj++;return ''});
  if(zwj)warnings.push('ZWJ 문자 '+zwj+'개를 지웠습니다 (아카라이브 등록 오류 원인).');
  return !isPreview&&!editionRow?PMMemorial.mobile(result):result;
}

/* ---------- 페이지 안 확인창 (아티팩트에서는 confirm이 막힘) ---------- */
function ask(msg,yes,opt){opt=opt||{};var d=$('dlg');$('dlgMsg').textContent=msg;var b=$('dlgBody');b.innerHTML='';if(opt.body)b.appendChild(opt.body);
  $('dlgOk').disabled=false;$('dlgOk').textContent=opt.ok||'확인';$('dlgNo').hidden=!!opt.noCancel;d.hidden=false;$('dlgOk').focus();
  function close(){d.hidden=true;b.innerHTML='';document.removeEventListener('keydown',key,true)}
  function key(e){if(e.key==='Escape'){e.stopPropagation();close()}}
  document.addEventListener('keydown',key,true);
  $('dlgOk').onclick=function(){close();if(yes)yes()};$('dlgNo').onclick=close;d.onclick=function(e){if(e.target===d)close()}}
/* ---------- preview ---------- */
/* 미리보기 이미지: 원래 주소로 먼저 불러보고, 안 뜨는 것만 자동으로 우회 주소로 다시 불러옴 (결과 HTML에는 영향 없음) */
var imgState={},imgTimer=null;
function pvUrl(x){if(x.indexOf('//')===0)x='https:'+x;
  if(/arca\.live|namu\.la/.test(x)){var st=imgState[x];
    if(st===undefined){imgState[x]='wait';var im=new Image();
      im.onload=function(){imgState[x]='ok'};
      im.onerror=function(){imgState[x]='bad';clearTimeout(imgTimer);imgTimer=setTimeout(function(){renderImgs();render()},120)};
      im.src=x}
    else if(st==='bad')x='https://images.weserv.nl/?url='+encodeURIComponent(x)}
  return x}
function forPreview(html){
  function fix(u){return pvUrl(u.replace(/&amp;/g,'&'))}
  return html.replace(/url\('([^']+)'\)/g,function(m,u){return "url('"+fix(u)+"')"})
             .replace(/<img src="([^"]+)"/g,function(m,u){return '<img src="'+fix(u)+'"'});
}
function darkReplica(root){
  function nums(c){return (c.match(/[\d.]+/g)||[0,0,0,1]).map(Number)}
  function lum(c){var m=nums(c);return m.slice(0,3).map(function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}).reduce(function(a,v,i){return a+v*[0.2126,0.7152,0.0722][i]},0)}
  function alpha(c){var m=nums(c);return m.length>3?m[3]:1}
  function cr(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)}
  var page='rgb(34,34,34)',stripped=0,erased=0;
  root.querySelectorAll('*').forEach(function(el){
    var cs=getComputedStyle(el),b=cs.backgroundColor,cand=false;
    if(alpha(b)===0)cand=true;else if(cr(b,page)>6){cand=true;el.style.backgroundColor='initial';erased++}
    if(cand&&el.style.color&&cr(cs.color,page)<3){el.style.color='';stripped++}
  });
  return {stripped:stripped,erased:erased};
}
var openDlg={};
var openState={}, rendering=false, pvEditing=false, pvSel=null;
// 사용자가 미리보기에서 직접 열고 닫은 것만 기억 (다시 그려도 유지)
document.getElementById('frame').addEventListener('toggle',function(e){
  var d=e.target;if(!d||d.tagName!=='DETAILS'||rendering||$('pvOpen').checked)return;
  var k=[].indexOf.call(this.querySelectorAll('details'),d);if(k>=0)openState[k]=d.open;
},true);
function render(){try{renderInner()}catch(e){console.error(e);$('pvNote').textContent='미리보기 오류: '+(e&&e.message||e)}try{syncSize()}catch(e){}}
function renderInner(){
  showFormat();
  $('logList').classList.toggle('noicon',S.useIcons===false);
  $('iconBorder').disabled=S.useIcons===false;
  $('endText').disabled=S.showFooterEnd===false;
  $('commentBox').style.opacity=S.commentOn?'':'.45';
  document.querySelectorAll('.solidOnly').forEach(function(e){e.style.display=S.style.bgMode==='solid'?'':'none'});
  syncCoverColors();refreshCover();
  $('infoList').parentNode.classList.toggle('noZZ',S.infoLayout!=='zigzag');
  refreshInfoWarnings();paintCrops();measureCover();measureSecondary();refreshIcons();
  var pvHTML=generate(true);
  generate(false);


  $('warn').textContent=warnings.filter(function(w,i,a){return a.indexOf(w)===i}).join('\n');
  var w=document.querySelector('input[name=pw]:checked').value;
  var frame=$('frame');frame.style.width=w==='360'?'360px':'100%';frame.style.maxWidth=editionRow&&S.editions[edition].mem.original&&['nova','post'].includes(edition)?'840px':'760px';
  if(pvEditing){$('stage').className='stage '+($('pvDark').checked?'dark':'light');return}
  var stage=$('stage'), keepTop=stage.scrollTop;
  rendering=true;
  const temp=window.document.createElement('template');
  temp.innerHTML=forPreview(pvHTML);
  temp.content.querySelectorAll('script,iframe,object,embed,svg,math,style,link,form,base,meta').forEach(x=>x.remove());
  temp.content.querySelectorAll('*').forEach(n=>Array.from(n.attributes).forEach(a=>{
    if(/^on/i.test(a.name)||(/^(src|href)$/i.test(a.name)&&! /^(https?:|\/\/|data:image\/)/i.test(a.value.trim())))n.removeAttribute(a.name)
  }));
  frame.replaceChildren(temp.content);
  frame.querySelectorAll('details').forEach(function(d,k){d.open=$('pvOpen').checked||(openState[k]??d.open)});
  stage.scrollTop=keepTop;
  setTimeout(function(){rendering=false},0);
  markSel();
  var dark=$('pvDark').checked;$('stage').className='stage '+(dark?'dark':'light');
  if(dark){var r=darkReplica(frame);$('pvNote').textContent='다크모드 재현: 지워진 글자색 '+r.stripped+'개 · 지워진 배경 '+r.erased+'개';}
  else $('pvNote').textContent='미리보기는 브라우저 렌더링입니다. 이 페이지에서는 아카 주소 이미지가 미리보기에 안 보일 수 있어요(직접 올린 이미지 파일은 보임). 결과 HTML에는 영향 없어요. 실제 결과는 아카라이브에서 저장 후 확인하세요.';
}
var timer;function soon(){save();clearTimeout(timer);timer=setTimeout(render,150)}

/* ---------- bound simple fields ---------- */
var labels={coverIn:function(v){return +v?v+'px':'없음 (꽉 채움)'},adjB:function(v){return +v>0?'+'+v:(+v<0?v:'0')},adjTa:function(v){return v+'%'},adjG1a:function(v){return v+'%'},adjG2a:function(v){return v+'%'},imgW:function(v){return v+'%'},meas:function(v){return +v>=720?'제한 없음':v+'px'},ind:function(v){return +v?v+'칸':'없음'},coverY:function(v){return +v<=0?'맨 위':(+v>=100?'맨 아래':v+'%')},coverX:function(v){return +v<=0?'맨 왼쪽':(+v>=100?'맨 오른쪽':v+'%')},coverZ:function(v){return +v<=100?'없음':v+'%'},coverH:function(v){return v+'px'},fs:function(v){return v+'px'},lh:function(v){return (v/10).toFixed(1)},ps:function(v){return v+'px'},infoPhS:function(v){return v+'px'},infoPct:function(v){return v+'%'},infoZ:function(v){return +v<=100?'없음':v+'%'},infoX:function(v){return +v<=0?'맨 왼쪽':(+v>=100?'맨 오른쪽':v+'%')},infoY:function(v){return +v<=0?'맨 위':(+v>=100?'맨 아래':v+'%')},dlgS:function(v){return v+'px'},dlgZ:function(v){return v+'%'},dlgX:function(v){return +v<=5?'왼쪽':(+v>=95?'오른쪽':v+'%')},dlgY:function(v){return +v<=5?'위':(+v>=95?'아래':v+'%')}};
var MK=['cover.h','cover.inset','infoPhoto','style.fs','style.ps','style.dlgSize'];
function isMob(){var r=document.querySelector('input[name=pw]:checked');return !!r&&r.value==='360'}
function mobV(k){var m=S.mobile&&S.mobile[k];return (m==null||m==='')?null:+m}
function labTxt(el,k){var t=labels[el.id]?labels[el.id](el.value):'';return MK.indexOf(k)>=0&&mobV(k)!=null?t+(isMob()?' 📱':' (📱 '+mobV(k)+')'):t}
function bindFields(){
  if(!S.mobile)S.mobile={};
  var mob=isMob();$('mobBar').hidden=!mob;$('mobBar2').hidden=!mob;
  document.querySelectorAll('[data-k]').forEach(function(el){
    var k=el.getAttribute('data-k'),isMK=MK.indexOf(k)>=0,v=(isMK&&mob&&mobV(k)!=null)?mobV(k):getPath(S,k);
    if(el.type==='checkbox')el.checked=!!v;else el.value=v==null?'':v;
    var lab=$(el.id+'v');if(lab&&labels[el.id])lab.textContent=labTxt(el,k);
    var tl=el.parentNode&&el.parentNode.querySelector('label.t');if(tl){var old=tl.querySelector('.mk');if(old)old.remove();if(isMK&&mob){var sp=window.document.createElement('span');sp.className='mk';sp.textContent=' 📱';tl.insertBefore(sp,tl.firstChild.nextSibling)}}
    if(el.type==='color'){var hx=el.nextElementSibling;if(hx&&hx.classList.contains('hex')){hx.value=el.value.toUpperCase();hx.classList.remove('bad')}}
    el.oninput=el.onchange=function(){
      if(el.type==='color'){var hx=el.nextElementSibling;if(hx&&hx.classList.contains('hex')){hx.value=el.value.toUpperCase();hx.classList.remove('bad')}}
      var val=el.type==='checkbox'?el.checked:(el.type==='range'?+el.value:el.value);
      const custom=k.match(/^cover\.colors\.(top|title|bottom)\.(ink|bg)$/);
      if(custom){
        const part=custom[1],attr=custom[2]==='ink'?'accent':'on';
        const flag=attr==='on';
        S.cover.colors[part][attr]=flag;
        $('cv-'+part+'-'+attr).checked=flag;
      }
      if(k==='cover.img' && String(val).trim()){
        S.cover.pick='';$('coverPick').value='';refreshCover();
        val=cleanArca(val);
      }
      if(isMK&&isMob())S.mobile[k]=val;else setPath(S,k,val);
      if(editionRow&&k.startsWith('editions.')){
        if(k.endsWith('.opened')||k.endsWith('.original'))openState={};
        PMEditionSettings.onInput(document,S,edition,el);
      }
      if(lab&&labels[el.id])lab.textContent=labTxt(el,k);if(k.indexOf('style.')===0&&el.type==='color')renderPresets();if(/^info(Zoom|X|Y|Pct|Auto)$/.test(k))syncInfoPanels();if(k.indexOf('cover.colors.')===0||k==='style.acc')syncCoverColors();if(Object.prototype.hasOwnProperty.call(FONT_FIELDS,el.id))syncAllFonts();soon();
    };
  });
  if(editionRow)PMEditionSettings.bind(document,S,edition,{
    addFile:done=>pickFile(list=>{
      if(!list[0])return toast('그림 파일을 확인해 주세요.');
      const name=makeImages([list[0]])[0];renderImgs();done(name);
    },false),
    save:soon
  });
  if($('pmOriginAddPerson'))$('pmOriginAddPerson').onclick=()=>{
    const roles=S.info.map(r=>PMMemorialUI.roleOf(r));
    const pmPerson=!roles.includes('character')?'character':!roles.includes('persona')?'persona':'other';
    S.info.push({k:pmPerson==='persona'?'Persona':'Character',v:'',pmPerson,sub:'',d:'',img:''});
    renderInfo();soon();$('infoList').querySelectorAll('.kv input[type=text]').item((S.info.length-1)*2+1)?.focus();
  };
  bindRatio($('infoShape'),$('infoRatio'),S,'infoRatio','인포 사진');
  bindRatio($('dlgShape'),$('dlgRatio'),S.style,'dlgRatio','대사 아이콘');
}

/* ---------- lists ---------- */
function changeRows(arr,fn){
  var info=arr===S.info;
  function track(sel){
    if(!sel||sel.i==='c'||isD(sel.i)!==info)return null;
    return arr[info?+sel.i.slice(1):sel.i]
  }
  var at=track(caret),pv=track(pvSel);
  fn();
  function key(row){var n=arr.indexOf(row);return n<0?-1:info?'d'+n:n}
  if(at){var next=key(at);if(next===-1)caret={i:-1,pos:-1,removed:true};else caret.i=next}
  if(pv){var target=key(pv);if(target===-1)hideTools();else pvSel.i=target}
}
function move(arr,i,d){var j=i+d;if(j<0||j>=arr.length)return;
  changeRows(arr,function(){var x=arr[i];arr[i]=arr[j];arr[j]=x})}
function infoPercent(r){return Math.max(20,Math.min(70,+(r.placement==='manual'&&r.pct)||+S.infoPct||40))}
function infoCrop(r){return r.crop||{zoom:+S.infoZoom||100,x:+S.infoX,y:+S.infoY}}
function refreshInfoWarnings(){
  document.querySelectorAll('#infoList [data-info-warn]').forEach(function(el,i){
    var row=S.info[i],it=row&&findImg(row.img),u=it&&it.arca;
    var msg=u&&!arcaImage(u)?(dataImage(u)?'data 주소는 결과 HTML에서 제외돼요.':'외부 주소라 인포 사진이 표시되지 않을 수 있어요.')+' 같은 게시글의 ac.arca.live 주소를 넣어 주세요.':'';
    if(el.textContent!==msg)el.textContent=msg;el.hidden=!msg;
  })
}
function syncInfoPanels(){document.querySelectorAll('#infoList .infoAdjust').forEach(function(el){el.refresh()})}
function renderInfo(){
  var box=$('infoList');box.innerHTML='';
  S.info.forEach(function(r,i){
    var d=window.document.createElement('div');d.className='kv';
    d.innerHTML='<input type="text" placeholder="이름 (character)" style="flex:0 0 38%"><input type="text" placeholder="값"><button type="button" class="ghost mini">↑</button><button type="button" class="ghost mini">↓</button><button type="button" class="ghost mini">×</button>';
    var x=window.document.createElement('div');x.className='kvx';
    x.innerHTML='<div class="kvr"><select data-x="img" title="사진"></select><input type="text" data-x="sub" placeholder="부제 (이름 옆 작게, 예: Fate Grand Order)"></div>'+
      '<div class="warn" role="status" data-info-warn hidden></div><div class="dHead"><span>설명</span><span class="imgBtns"><button type="button" class="ghost mini" data-x="dfile">+ 이미지 바로 넣기</button></span></div>'+
      '<textarea class="dsc" data-x="d" data-row="'+i+'" rows="3" placeholder="설명 (로그 본문과 같은 문법 · Shift+Enter 좁은 줄바꿈)"></textarea>'+
      '<div class="infoAdjust" hidden><header><b>설명 위치</b><select data-pos aria-label="설명 위치"><option value="">기본값</option><option value="auto">자동 · 사진 옆</option><option value="manual">수동 · 비율 지정</option></select></header>'+
      '<label class="icLine" data-ratio>사진 칸<input type="range" min="20" max="70" data-pct><output></output></label>'+
      '<header style="margin-top:6px"><b data-status></b><button type="button" class="ghost mini" data-reset>기본값으로</button></header>'+
      [['zoom','확대',100,300,5],['x','가로 위치',0,100,1],['y','세로 위치',0,100,1]].map(function(v){
        return '<label class="icLine">'+v[1]+'<input type="range" data-c="'+v[0]+'" min="'+v[2]+'" max="'+v[3]+'" step="'+v[4]+'"><output></output></label>'
      }).join('')+'</div>';
    var sel=x.querySelector('[data-x=img]'),sub=x.querySelector('[data-x=sub]'),ds=x.querySelector('[data-x=d]'),kc=x.querySelector('.infoAdjust');
    var pos=kc.querySelector('[data-pos]'),pct=kc.querySelector('[data-pct]'),reset=kc.querySelector('[data-reset]');


    function opt(sl,v,t){var o=window.document.createElement('option');o.value=v;o.textContent=t;sl.appendChild(o)}
    opt(sel,'','사진 없음');
    S.images.forEach(function(it){opt(sel,it.name,it.name)});
    if(r.img&&!findImg(r.img))opt(sel,r.img,r.img+' (없음)');
    sel.value=r.img||'';sub.value=r.sub||'';ds.value=r.d||'';
    function showValue(el,v){el.value=v;el.nextElementSibling.textContent=el.value+'%'}
    function syncC(){
      kc.hidden=!r.img;pos.value=r.placement||'';
      pos.options[0].textContent='기본값 · '+(S.infoAuto?'자동':'수동 '+S.infoPct+'%');
      kc.querySelector('[data-ratio]').hidden=pos.value!=='manual';showValue(pct,infoPercent(r));
      kc.querySelector('[data-status]').textContent='사진 자르기 · '+(r.crop?'개별':'기본값');
      reset.disabled=!r.crop;
      var c=infoCrop(r);kc.querySelectorAll('[data-c]').forEach(function(el){showValue(el,c[el.dataset.c])})
    }
    kc.refresh=syncC;
    syncC();
    sel.onchange=function(){r.img=this.value;syncC();soon()};sub.oninput=function(){r.sub=this.value;soon()};ds.oninput=function(){r.d=this.value;caret={i:'d'+i,pos:this.selectionStart};soon()};
    ['click','keyup','select','focus'].forEach(function(ev){ds.addEventListener(ev,function(){caret={i:'d'+i,pos:ds.selectionStart}})});
    x.querySelector('[data-x=dfile]').onclick=function(){if(caret.i!=='d'+i)caret={i:'d'+i,pos:ds.value.length};pickFile(function(list){addImages(list,'d'+i)})};
    x.querySelector('.imgBtns').insertBefore(imgPicker(function(){return 'd'+i},function(){return ds}),x.querySelector('[data-x=dfile]'));
    pos.onchange=function(){r.placement=this.value;if(r.placement==='manual'&&r.pct==null)r.pct=infoPercent(r);syncC();soon()};
    pct.oninput=function(){r.pct=+this.value;showValue(this,r.pct);soon()};
    reset.onclick=function(){r.crop=null;syncC();soon()};
    kc.querySelectorAll('[data-c]').forEach(function(rg){rg.oninput=function(){
      if(!r.crop)r.crop=infoCrop(r);
      r.crop[this.dataset.c]=+this.value;syncC();soon()
    }});

    var ins=d.querySelectorAll('input'),bs=d.querySelectorAll('button');
    ins[0].value=r.k;ins[1].value=r.v;
    ins[0].oninput=function(){r.k=this.value;soon()};ins[1].oninput=function(){r.v=this.value;soon()};
    bs[0].onclick=function(){move(S.info,i,-1);renderInfo();soon()};
    bs[1].onclick=function(){move(S.info,i,1);renderInfo();soon()};
    bs[2].onclick=function(){changeRows(S.info,function(){S.info.splice(i,1)});renderInfo();soon()};
    box.appendChild(d);box.appendChild(x);
    if(editionRow)PMMemorialUI.info(d,x,r,edition,()=>{openState={};soon()},renderInfo,done=>pickFile(list=>{
      if(!list[0])return toast('그림 파일을 확인해 주세요.');
      const name=makeImages([list[0]])[0];renderImgs();done(name);
    },false));
  });
}
function renderReps(){
  var box=$('repList');box.innerHTML='';
  S.rep.forEach(function(r,i){
    var d=window.document.createElement('div');d.className='kv';
    d.innerHTML='<input type="text" placeholder="찾을 말"><span>→</span><input type="text" placeholder="바꿀 말"><button type="button" class="ghost mini">×</button>';
    var ins=d.querySelectorAll('input');ins[0].value=r.from;ins[1].value=r.to;
    ins[0].oninput=function(){r.from=this.value;soon()};ins[1].oninput=function(){r.to=this.value;soon()};
    d.querySelector('button').onclick=function(){S.rep.splice(i,1);renderReps();soon()};
    box.appendChild(d);
  });
}
function renderLogs(){
  var box=$('logList');box.innerHTML='';
  let number=0;
  S.logs.forEach(function(L,i){
    var d=window.document.createElement('div');d.className='item';
    d.innerHTML='<div class="head"><b></b><button type="button" class="ghost mini">↑</button><button type="button" class="ghost mini">↓</button><button type="button" class="ghost mini">삭제</button></div>'+
      '<div class="row"><div><label class="t">제목</label><input type="text" data-f="title"></div><div style="flex:0 0 90px"><label class="t">날짜</label><input type="text" data-f="date" placeholder="12.18"></div></div>'+
      '<div class="iconField"><label class="t">아이콘 이미지 주소</label><input type="text" data-f="icon" placeholder="//ac.arca.live/... (정사각형 권장, 비우면 색 블록)"></div>'+
      '<div style="display:flex;align-items:flex-end;gap:6px"><label class="t" style="flex:1">본문</label><span class="imgBtns"><button type="button" class="ghost mini" data-act="hr">+ 구분선</button><button type="button" class="ghost mini" data-act="img">+ 이미지 바로 넣기</button></span></div><textarea class="body" data-f="body" placeholder="로그를 붙여넣으세요"></textarea>';
    if(editionRow)PMMemorialUI.logRow(d,L,i,S,edition,()=>{openState={};soon()});
    const label=d.querySelector('.head b');
    if(L.hidden)label.innerHTML='<span class="hidden-label">숨김</span>';
    else label.textContent='로그 '+String(++number).padStart(2,'0');
    d.querySelectorAll('[data-f]').forEach(function(el){var f=el.getAttribute('data-f');el.value=L[f]||'';el.oninput=function(){L[f]=this.value;if(f==='body')caret={i:i,pos:this.selectionStart};soon()}});
    var ta=d.querySelector('textarea.body');
    ['click','keyup','select','focus'].forEach(function(ev){ta.addEventListener(ev,function(){caret={i:i,pos:ta.selectionStart}})});
    d.querySelector('[data-act=img]').onclick=function(){
      if(caret.i!==i)caret={i:i,pos:ta.value.length};
      pickFile(function(list){addImages(list,i)})};
    d.querySelector('.imgBtns').insertBefore(imgPicker(function(){return i},function(){return ta}),d.querySelector('[data-act=img]'));
    d.querySelector('[data-act=hr]').onclick=function(){insertTag(i,'',true)};
    var bs=d.querySelectorAll('.head button');
    const toggle=window.document.createElement('button');
    toggle.type='button';toggle.className='ghost mini';toggle.dataset.act='visibility';
    toggle.textContent=L.hidden?'보이기':'숨기기';
    toggle.setAttribute('aria-label',(L.title||'로그 '+(i+1))+' '+toggle.textContent);
    bs[2].before(toggle);
    toggle.onclick=function(){
      L.hidden=!L.hidden;
      hideTools();
      save();renderLogs();render();
      $('logList').querySelectorAll('[data-act=visibility]')[i]?.focus({preventScroll:true});
    };
    bs[0].onclick=function(){move(S.logs,i,-1);renderLogs();soon()};
    bs[1].onclick=function(){move(S.logs,i,1);renderLogs();soon()};
    bs[2].onclick=function(){ask('이 로그를 삭제할까요?',function(){changeRows(S.logs,function(){S.logs.splice(i,1)});renderLogs();soon()})};
    box.appendChild(d);
  });
}
/* ---------- image tray ---------- */
var caret={i:-1,pos:-1};
/* 글 칸(영역) 키: 로그 = 숫자, 코멘트 = 'c', 정보 설명 = 'd0','d1'… */
function isD(i){return typeof i==='string'&&/^d\d+$/.test(i)}
function dRow(i){return S.info[+i.slice(1)]}
function areaOk(i){return i==='c'||(isD(i)?!!dRow(i):!!S.logs[i])}
function getB(i){return i==='c'?(S.comment||''):isD(i)?((dRow(i)&&dRow(i).d)||''):((S.logs[i]&&S.logs[i].body)||'')}
function setB(i,v){if(i==='c')S.comment=v;else if(isD(i)){if(dRow(i))dRow(i).d=v}else S.logs[i].body=v}
function taOf(i){return i==='c'?$('comment'):isD(i)?document.querySelector('#infoList textarea[data-row="'+i.slice(1)+'"]'):document.querySelectorAll('#logList textarea.body')[i]}
function areaName(i){if(i==='c')return '코멘트';if(isD(i)){var r=dRow(i);return '정보 '+((r&&(r.k||'').trim())||('항목 '+(+i.slice(1)+1)))+' 설명'}return '로그 '+(i<9?'0':'')+(i+1)}
/* 보관함 그림을 커서 위치에 넣는 선택칸 (로그·코멘트·정보 설명 공통) */
function imgPicker(getI,getTa){var sl=window.document.createElement('select');sl.className='imgPick';sl.title='보관함 그림을 커서 위치에 넣기';
  function fill(){var cur=sl.value;sl.innerHTML='';var o=window.document.createElement('option');o.value='';o.textContent=S.images.length?'보관함 그림 넣기…':'보관함 비어 있음';sl.appendChild(o);
    S.images.forEach(function(it){var o2=window.document.createElement('option');o2.value=it.name;o2.textContent='＋ '+it.name;sl.appendChild(o2)})}
  sl.refresh=fill;fill();sl.addEventListener('mousedown',fill);sl.addEventListener('focus',fill);
  sl.onchange=function(){var v=this.value;this.value='';if(!v)return;var i=getI(),ta=getTa();if(caret.i!==i)caret={i:i,pos:ta?ta.value.length:getB(i).length};insertTag(i,v)};
  return sl}
(function(){var ta=$('comment');['click','keyup','select','focus','input'].forEach(function(ev){ta.addEventListener(ev,function(){caret={i:'c',pos:ta.selectionStart}})});
  $('commentImg').onclick=function(){if(caret.i!=='c')caret={i:'c',pos:ta.value.length};pickFile(function(list){addImages(list,'c')})};
  $('commentImgs').insertBefore(imgPicker(function(){return 'c'},function(){return ta}),$('commentImg'))})();
var SHAPES={sq:1,p34:4/3,p23:1.5,l43:3/4,l32:2/3,l169:9/16};
function ratioOK(r){
 return r&&Number.isFinite(+r.w)&&Number.isFinite(+r.h)&&+r.w>0&&+r.h>0&&r.w/r.h>=1/12&&r.w/r.h<=12
}
function ratioNumber(r){return ratioOK(r)?r.h/r.w:1}
function bindRatio(select,box,owner,key,name){
 if(!box.children.length){
  box.innerHTML='<div class="ratioInputs"><span>가로</span><input data-side="w" type="number" inputmode="decimal" step="any" min="0"><b>:</b><span>세로</span><input data-side="h" type="number" inputmode="decimal" step="any" min="0"><button type="button" class="ghost mini" title="가로와 세로 바꾸기" aria-label="가로와 세로 바꾸기">⇄</button></div><small aria-live="polite"></small>'
 }
 var w=box.querySelector('[data-side=w]'),h=box.querySelector('[data-side=h]'),msg=box.querySelector('small');
 w.setAttribute('aria-label',name+' 가로 비율');h.setAttribute('aria-label',name+' 세로 비율');
 function tip(bad){
   msg.classList.toggle('invalid',bad);
   msg.textContent=bad?'양수로 1:12 ~ 12:1 사이의 비율을 입력해 주세요.':'가로 : 세로 비율 · 예시 5 : 4, 21 : 9';
 }
 function sync(){
   box.hidden=select.value!=='custom';
   var pair=ratioOK(owner[key])?owner[key]:{w:5,h:4};
   w.value=pair.w;h.value=pair.h;tip(false);
   if(!box.hidden&&!ratioOK(owner[key]))owner[key]=pair;
 }
 function update(){
   var pair={w:w.valueAsNumber,h:h.valueAsNumber};
   if(!ratioOK(pair)){tip(true);return}
   owner[key]=pair;tip(false);paintCrops();soon()
 }
 w.oninput=h.oninput=update;
 box.onfocusout=function(e){if(!box.contains(e.relatedTarget)&&msg.classList.contains('invalid'))sync()};
 box.querySelector('button').onclick=function(){var tmp=w.value;w.value=h.value;h.value=tmp;update()};
 if(select._ratioSync)select.removeEventListener('change',select._ratioSync);
 select._ratioSync=sync;select.addEventListener('change',sync);sync()
}
function importedShape(r,width){
 var k=nearestShape(r);
 if(width?Math.round(width*SHAPES[k])===Math.round(r*width)&&Math.abs(r*width-Math.round(r*width))<.000001:Math.abs(SHAPES[k]-r)<.000051)return {key:k};
 if(!ratioOK({w:1,h:r}))return {key:k};
 for(var w=1;w<=1000;w++){var h=Math.round(w*r);if(h&&Math.abs(h/w-r)<.0000001)return {key:'custom',ratio:{w:w,h:h}}}
 return {key:'custom',ratio:{w:1,h:+r.toFixed(7)}}
}
function iconRatio(it){
 var k=shapeOf(it);
 return k==='custom'?ratioNumber(it&&it.shape==='custom'?it.ratio:S.style.dlgRatio):SHAPES[k]
}
function nearestShape(ratio){
  return Object.keys(SHAPES).reduce(function(a,b){
    return Math.abs(SHAPES[b]-ratio)<Math.abs(SHAPES[a]-ratio)?b:a
  },'sq')
}
function shapeOf(it){var k=(it&&it.shape)||S.style.dlgShape||'sq';return (k==='custom'||SHAPES[k])?k:'sq'}
function boxH(it,w){return Math.max(1,Math.round(w*iconRatio(it)))}
function cropOf(it){var st=S.style,c=(it&&it.crop)||{zoom:st.dlgZoom,x:st.dlgX,y:st.dlgY}, ba=1/iconRatio(it);
  var z=Math.max(100,+c.zoom||100), x=c.x==null?50:+c.x, y=c.y==null?50:+c.y;
  var size=(it&&it.w&&it.h)?(it.w/it.h>ba?'auto '+z+'%':z+'% auto'):(z<=100?'cover':z+'% auto');
  return {size:size,pos:x+'% '+y+'%'}}
function measureImg(it,viewOnly=false){
  const src=()=>it.src||(it.arca?(it.arca.indexOf('//')===0?'https:'+it.arca:it.arca):'');
  const u=src();
  if(!u||(it.w&&it.h))return;
  const im=new Image();
  im.onload=function(){
    if(!im.naturalWidth || !host.isConnected || !S.images.includes(it) || src()!==u)return;
    it.w=im.naturalWidth;it.h=im.naturalHeight;
    // Measurements on first open should refresh the preview without triggering autosave.
    if(viewOnly===true){clearTimeout(timer);timer=setTimeout(render,150);}
    else soon();
    paintCrops();
  };
  im.src=imgState[u]==='bad'?pvUrl(u):u;
}
function iconSig(it){var st=S.style,c=it.crop||{zoom:st.dlgZoom,x:st.dlgX,y:st.dlgY};return [shapeOf(it)==='custom'?'custom'+iconRatio(it):shapeOf(it),+st.dlgSize||52,+c.zoom||100,c.x,c.y,inkOf(it),resOf(it),detOf(it),sharpOf(it)].join('|')}
function inkOf(it){return it.ink==null?0:+it.ink}
function resOf(it){return +it.res===2?2:3}
/* 지금 자르기 그대로, 표시 크기의 2배로 미리 줄인 아이콘 이미지를 만든다 (브라우저가 크게 줄이며 선이 깨지는 것 방지) */
function detOf(it){return it.det==null?60:+it.det}
function sharpOf(it){return it.sharp==null?30:+it.sharp}
function makeIcon(it,done){
  if(!it.src){toast('파일로 올린 이미지만 만들 수 있어요 (미리보기 그림 바꾸기로 파일을 넣어 주세요)');return}
  var im=new Image();
  im.onerror=function(){liveBusy=false;toast('아이콘 그림 파일을 확인해 주세요.')};
  im.onload=function(){
    var R=resOf(it),SZ=+S.style.dlgSize||52,W=SZ*R,H=boxH(it,SZ)*R;
    if(W*H>1500000||W<1||H<1||!Number.isFinite(W+H)){im.onerror();return;}
    var c=it.crop||{zoom:S.style.dlgZoom,x:S.style.dlgX,y:S.style.dlgY},z=Math.max(100,+c.zoom||100)/100,px=(c.x==null?50:+c.x)/100,py=(c.y==null?50:+c.y)/100;
    done(paintIcon(im,W,H,{x:px*100,y:py*100,z:z*100,det:detOf(it),sharp:sharpOf(it),ink:inkOf(it)}))};
  im.src=it.src}
var liveBusy=false,liveT=null;
function refreshIcons(){clearTimeout(liveT);liveT=setTimeout(function(){
  if(liveBusy)return;var it=S.images.filter(function(x){return x.opt&&x.src&&x.liveSig!==iconSig(x)})[0];if(!it)return;
  liveBusy=true;var sig=iconSig(it);makeIcon(it,function(cv){it.iconSrc=cv.toDataURL('image/png');it.liveSig=sig;liveBusy=false;render();refreshIcons()})},120)}
function paintCrops(){document.querySelectorAll('#imgList .dlgBox').forEach(function(db){db.syncCrop?.()});document.querySelectorAll('#imgList .crop').forEach(function(el){var it=S.images[+el.getAttribute('data-i')];if(!it)return;
  var u=thumbSrc(it),c=cropOf(it);el.style.backgroundImage=u?'url("'+u.replace(/"/g,'%22')+'")':'none';el.style.backgroundSize=c.size;el.style.backgroundPosition=c.pos;el.style.height=boxH(it,64)+'px';el.style.flexBasis='64px';var wn=el.parentNode.querySelector('.iconWarn');if(wn){var bad=it.iconArca&&it.iconSig&&it.iconSig!==iconSig(it);
    wn.textContent=bad?'⚠ 아이콘을 만든 뒤 설정이 바뀌었어요. 다시 만들어 저장한 뒤 올려 주세요.':(it.iconArca?'✓ 결과 HTML은 올린 아이콘 파일을 씁니다':(it.opt?'미리보기에 실시간 적용 중 · 마음에 들면 아이콘 이미지를 만들어 저장한 뒤 아카에 올려 주세요':''));wn.style.color=bad?'#c0392b':''}})}
/* 표지 높이 추정 (확대 시 폰에서 위아래 빈틈 방지용) */
function coverBoxH(c){var h=+c.h||120,n=(c.lines!=null?String(c.lines).split('\n').filter(function(x){return x.trim()}).length:(c.line1?1:0)+(c.line2?1:0));return h+Math.max(24,h-16)+75+((c.markL||c.markR)?21:0)+(n?17+15.5*n:0)}
var coverMeasuring='';
let secondaryMeasuring='';
function measureSecondary(){
  const v=S.editions?.[edition];
  if(!v||!PMEditionSettings.usesExtra(edition,v)||v.extraPick||(v.extraW&&v.extraH))return;
  const address=PMWorkshop.safeURL(v.extraURL);
  if(!address||secondaryMeasuring===address)return;
  secondaryMeasuring=address;
  const pic=new Image();
  pic.onload=()=>{
    if(secondaryMeasuring===address)secondaryMeasuring='';
    if(!host.isConnected||v!==S.editions?.[edition]||v.extraPick||address!==PMWorkshop.safeURL(v.extraURL))return;
    v.extraW=pic.naturalWidth;v.extraH=pic.naturalHeight;
    if(v.extraW&&v.extraH)render();
  };
  pic.onerror=()=>{if(secondaryMeasuring===address)secondaryMeasuring='';};
  pic.src=address;
}
function measureCover(){var c=S.cover,u=PMWorkshop.coverURL(S,true);if(!u){c.iw=c.ih=0;return}if(u===c.iwSrc&&c.iw)return;if(coverMeasuring===u)return;coverMeasuring=u;
  var im=new Image();im.onload=function(){if(coverMeasuring===u)coverMeasuring='';if(im.naturalWidth&&PMWorkshop.coverURL(S,true)===u){c.iw=im.naturalWidth;c.ih=im.naturalHeight;c.iwSrc=u;render()}};im.onerror=function(){if(coverMeasuring===u)coverMeasuring=''};
  im.src=u.indexOf('//')===0?'https:'+u:u}
function findImg(key){for(var k=0;k<S.images.length;k++){if(S.images[k].name===key)return S.images[k]}return null}
function nextName(){var n=1;while(findImg('그림'+n))n++;return '그림'+n}
function cleanArca(v){var m=String(v||'').match(/src\s*=\s*["']([^"']+)["']/i);v=(m?m[1]:String(v||'')).trim().replace(/&amp;/g,'&');return v}
function thumbSrc(it){var u=it.src||it.arca;if(!u)return '';return pvUrl(u)}
function readImage(file,done){
  var rd=new FileReader(), type=file.type||'';
  rd.onload=function(){
    if(/gif|svg/.test(type)){done(rd.result);return}          // 움짤·벡터는 원본 그대로
    var alpha=/png|webp|avif/.test(type);
    var img=new Image();
    img.onload=function(){
      var max=900,w=img.width,h=img.height;if(w>max){h=Math.round(h*max/w);w=max}
      var c=window.document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');
      if(!alpha){x.fillStyle='#ffffff';x.fillRect(0,0,w,h)}
      x.drawImage(img,0,0,w,h);
      if(!alpha){done(c.toDataURL('image/jpeg',0.82));return}
      var webp=c.toDataURL('image/webp',0.85);                 // 투명 유지 + 용량 절약
      done(webp.indexOf('data:image/webp')===0?webp:c.toDataURL('image/png'));
    };
    img.onerror=function(){toast('이미지를 읽지 못했습니다')};
    img.src=rd.result;
  };
  rd.readAsDataURL(file);
}
function insertTag(i,name,hr){
  if(!areaOk(i))return;
  var names=[].concat(name);
  var tag=hr?'[HR]':names.map(function(n){return '[IMG:'+n+']'}).join('\n'), b=getB(i), pos=(caret.i===i&&caret.pos>=0&&caret.pos<=b.length)?caret.pos:b.length;
  var before=b.slice(0,pos), after=b.slice(pos);
  var ins=(before&&!/\n$/.test(before)?'\n':'')+tag+(after&&!/^\n/.test(after)?'\n':'');
  setB(i,before+ins+after); caret={i:i,pos:(before+ins).length};
  var ta=taOf(i);
  if(ta){var st0=ta.scrollTop;ta.value=getB(i);if(ta.getClientRects().length){try{ta.focus({preventScroll:true})}catch(e){ta.focus()}}ta.setSelectionRange(caret.pos,caret.pos);ta.scrollTop=st0}
  soon();toast(hr?'구분선을 넣었어요':areaName(i)+'에 '+(names.length>1?names.length+'장을':'['+'IMG:'+names[0]+']를')+' 넣었습니다');
}
function renameImg(oldN,newN){
  PMEditionSettings.rename(S,oldN,newN);
  function rn(t){return (t||'').replace(/\[IMG:([^\]\r\n]+)\]/gi,function(tag,inside){
    if(parseImgTag(inside).key!==oldN)return tag;
    var start=5+inside.indexOf(oldN);
    return tag.slice(0,start)+newN+tag.slice(start+oldN.length)
  })}
  if(areaOk(caret.i)&&caret.pos>=0)caret.pos=rn(getB(caret.i).slice(0,caret.pos)).length;
  S.logs.forEach(function(L){L.body=rn(L.body);for(const item of L.pmAliases||[])if(item.name===oldN)item.name=newN;});S.comment=rn(S.comment);$('comment').value=S.comment;
  S.footText=rn(S.footText);$('footText').value=S.footText;
  for(const opt of Object.values(S.editions||{}))if(opt.description)opt.description=rn(opt.description);
  if(editionRow&&$('pmEd-description'))$('pmEd-description').value=S.editions[edition].description;
  if(S.cover.pick===oldN)S.cover.pick=newN;
  S.info.forEach(function(r){if(r.img===oldN)r.img=newN;if(r.d)r.d=rn(r.d)});
  document.querySelectorAll('#logList textarea.body').forEach(function(ta,i){ta.value=S.logs[i].body||''});
}
function refreshCover(){
  if(editionRow)PMEditionSettings.refresh(document,S,edition);
  var select=$('coverPick'),item=findImg(S.cover.pick);
  if(!select)return;
  const previous=select.value;
  if(select.length!==S.images.length+1 || S.images.some((im,i)=>select.options[i+1]?.value!==im.name)){
    select.replaceChildren(new Option('주소 직접 입력 / 선택 안 함',''));
    S.images.forEach(im=>select.add(new Option(im.name,im.name)));
  }
  if(previous!==(S.cover.pick||'') || select.value!==previous)select.value=S.cover.pick||'';
  $('coverHint').textContent=item?(item.arca?'게시용 HTML에 선택한 그림의 주소를 사용해요.':'미리보기용 파일이에요. 이미지 탭에서 게시 주소를 넣거나 그림까지 복사를 이용하세요.'):
    (S.cover.pick?'선택한 그림이 보관함에 없어요. 다른 그림을 골라 주세요.':'보관함의 그림을 고르거나 아래에 주소를 입력하세요.');
}
function setPickedCover(name){
  S.cover.pick=name||'';
  if(name)S.cover.img=$('coverImg').value='';
  S.cover.iw=S.cover.ih=0;delete S.cover.iwSrc;
  refreshCover();soon();
}
$('coverPick').onchange=function(){setPickedCover(this.value)};
$('coverFile').onclick=()=>pickFile(list=>{
  if(!list[0])return toast('그림을 읽지 못했어요.');
  const name=makeImages(list)[0];if(!name)return toast('표지 파일을 확인해 주세요.');renderImgs();setPickedCover(name);
},false);
$('bulkLinks').onclick=()=>PMWorkshop.bulk(S,ask,toast,()=>{
  S.images.forEach(it=>measureImg(it));renderImgs();save();render();
});
function renderImgs(){
  refreshCover();
  $('trayCount').textContent='보관함 '+S.images.length+'장';
  $('clearImages').disabled=S.images.length===0;
  document.querySelectorAll('select.imgPick').forEach(function(sel){if(sel.refresh)sel.refresh()});
  fillImgSel();renderInfo();
  var box=$('imgList');box.innerHTML='';
  if(!S.images.length){box.innerHTML='<p class="hint" style="margin:0 0 8px">아직 없습니다.</p>'}
  S.images.forEach(function(it,i){
    var d=window.document.createElement('div');d.className='item';
    d.innerHTML='<div class="imgItem"><div class="thumb"></div><div class="f">'+
      '<input type="text" data-g="name" placeholder="이름">'+
      '<input type="text" data-g="arca" placeholder="아카 주소  //ac.arca.live/...  (img 태그 통째로 붙여넣어도 됨)">'+
      '<div class="opts"><span>크기</span><select data-g="width"><option value="">기본</option>'+[100,90,80,70,60,50,40,30,20].map(function(v){return '<option value="'+v+'">'+v+'%</option>'}).join('')+'</select>'+
      '<span>테두리</span><select data-g="border"><option value="auto">기본</option><option value="on">켜기</option><option value="off">끄기</option></select></div>'+
      '<details class="dlgBox"><summary>대사 아이콘</summary><div class="dlgIn"><div class="crop" data-i="'+i+'"></div><div class="f">'+
        '<label><input type="checkbox" data-g="dlgOn"> 대사 아이콘으로 묶기 <span style="opacity:.7">(끄면 원래 이미지로)</span></label>'+
        '<input type="text" data-g="dname" placeholder="대사 이름 (비우면 이미지 이름)">'+
        '<label>모양 <select data-g="shape" style="width:auto;padding:2px 4px;font-size:12px"><option value="">서식 따름</option><option value="sq">정사각형 1:1</option><option value="p34">포트레이트 3:4</option><option value="p23">포트레이트 2:3</option><option value="l43">가로 4:3</option><option value="l32">가로 3:2</option><option value="l169">가로 16:9</option><option value="custom">직접 입력</option></select></label>'+
        '<div data-g="ratio" class="ratioBox" hidden></div>'+
        '<label><input type="checkbox" data-g="own"> 자르기 따로</label>'+
        '<div class="iconMk"><label style="font-size:12px"><input type="checkbox" data-g="opt"> <b>선명하게 다시 만들기</b> <span style="opacity:.7">(선화·얇은 선이 깨질 때)</span></label>'+
          '<div class="optIn"><div class="cropS"><span>선 살리기 <b data-v="det"></b></span><input type="range" data-g="det" min="0" max="100" step="5">'+
          '<span>선명도 <b data-v="sharp"></b></span><input type="range" data-g="sharp" min="0" max="100" step="5">'+
          '<span>선 진하기 <b data-v="ink"></b></span><input type="range" data-g="ink" min="0" max="100" step="5">'+
          '<span>해상도</span><select data-g="res" style="width:auto;padding:2px 4px;font-size:12px"><option value="3">3배 (폰에서 선명)</option><option value="2">2배 (파일 작게)</option></select></div>'+
          '<button type="button" class="mini" data-a="mkicon" style="margin-top:5px">아이콘 이미지 만들기</button> <button type="button" class="ghost mini" data-a="rmicon">주소 지우기</button>'+
          '<input type="text" data-g="iconArca" placeholder="저장한 아이콘을 아카에 올린 주소" style="margin-top:5px"></div>'+
          '<div class="iconWarn" style="font-size:11px;margin-top:3px"></div></div>'+
        '<div class="cropS" data-g="cropBox"><span>확대 <span data-cv="zoom"></span></span><input aria-label="아이콘 확대" type="range" data-c="zoom" min="100" max="300" step="1"><span>가로 <span data-cv="x"></span></span><input aria-label="아이콘 가로 위치" type="range" data-c="x" min="0" max="100"><span>세로 <span data-cv="y"></span></span><input aria-label="아이콘 세로 위치" type="range" data-c="y" min="0" max="100"></div><div class="hint" data-g="cropNote"></div>'+
      '</div></div></details>'+
      '<div class="btns"><button type="button" class="mini" data-a="ins">커서 위치에 넣기</button><button type="button" class="ghost mini" data-a="file">미리보기 그림 바꾸기</button><button type="button" class="ghost mini" data-a="del">삭제</button></div>'+
      '<div class="tag"></div></div></div>';
    var th=d.querySelector('.thumb'),tg=d.querySelector('.tag');
    function paint(){var u=thumbSrc(it);th.style.backgroundImage=u?'url("'+u.replace(/"/g,'%22')+'")':'none';th.textContent=u?'':'미리보기 없음';
      tg.innerHTML='';var a=window.document.createElement('span');a.textContent='[IMG:'+it.name+']';tg.appendChild(a);
      if(!it.arca||!arcaImage(it.arca)){var m=window.document.createElement('span');m.className='miss';m.textContent=!it.arca?' · 아카 주소 필요':dataImage(it.arca)?' · data 주소는 결과에서 제외':' · 외부 주소 (인포·아이콘 표시 주의)';tg.appendChild(m)}}
    paint();
    var nm=d.querySelector('[data-g=name]'),ar=d.querySelector('[data-g=arca]');
    nm.value=it.name;ar.value=it.arca||'';
    var ws=d.querySelector('[data-g=width]'),bs=d.querySelector('[data-g=border]');
    ws.value=it.width?String(it.width):'';bs.value=it.border||'auto';
    ws.onchange=function(){it.width=this.value?+this.value:'';soon()};
    var dOn=d.querySelector('[data-g=dlgOn]'),dn=d.querySelector('[data-g=dname]'),own=d.querySelector('[data-g=own]'),cs=d.querySelector('[data-g=cropBox]'),cn=d.querySelector('[data-g=cropNote]'),db=d.querySelector('.dlgBox');
    dOn.checked=it.dlg!=='off';dn.value=it.dname||'';own.checked=!!it.crop;if(openDlg[it.name])db.open=true;
    db.addEventListener('toggle',function(){openDlg[it.name]=db.open});
    function curCrop(){return it.crop||{zoom:S.style.dlgZoom,x:S.style.dlgX,y:S.style.dlgY}}
    function syncCrop(){own.checked=!!it.crop;var c=curCrop();
      cs.querySelectorAll('[data-c]').forEach(function(r){var k=r.getAttribute('data-c'),v=c[k]==null||isNaN(+c[k])?50:+c[k];r.value=v;cs.querySelector('[data-cv='+k+']').textContent=v+'%'});
      // 확대 100%에서는 그림이 칸보다 남는 방향으로만 움직일 수 있다
      var z=Math.max(100,+c.zoom||100),q=it.w&&it.h?it.w/it.h*iconRatio(it):0,note='';
      if(q&&z<=100)note=Math.abs(q-1)<0.01?'그림과 아이콘 비율이 같아서, 확대를 올려야 위치를 옮길 수 있어요.':q>1?'지금은 가로로만 움직여요. 확대를 올리면 세로도 돼요.':'지금은 세로로만 움직여요. 확대를 올리면 가로도 돼요.';
      cn.textContent=note}
    db.syncCrop=syncCrop;
    syncCrop();
    dOn.onchange=function(){it.dlg=this.checked?'':'off';soon()};
    var opt=d.querySelector('[data-g=opt]'),inkS=d.querySelector('[data-g=ink]'),inkV=d.querySelector('[data-v=ink]'),resS=d.querySelector('[data-g=res]'),ia=d.querySelector('[data-g=iconArca]'),optIn=d.querySelector('.optIn');
    opt.checked=!!it.opt;inkS.value=inkOf(it);inkV.textContent=inkOf(it)+'%';resS.value=String(resOf(it));ia.value=it.iconArca||'';optIn.style.display=it.opt?'':'none';
    opt.onchange=function(){it.opt=this.checked;optIn.style.display=it.opt?'':'none';if(!it.src&&it.opt)toast('파일로 올린 이미지만 다시 만들 수 있어요 (미리보기 그림 바꾸기로 파일을 넣어 주세요)');paintCrops();soon()};
    inkS.oninput=function(){it.ink=+this.value;inkV.textContent=this.value+'%';paintCrops();refreshIcons()};
    inkS.onchange=function(){soon()};
    [['det',detOf],['sharp',sharpOf]].forEach(function(pr){var r=d.querySelector('[data-g='+pr[0]+']'),v=d.querySelector('[data-v='+pr[0]+']');r.value=pr[1](it);v.textContent=pr[1](it)+'%';
      r.oninput=function(){it[pr[0]]=+this.value;v.textContent=this.value+'%';paintCrops();refreshIcons()};r.onchange=function(){soon()}});
    resS.onchange=function(){it.res=+this.value;paintCrops();soon()};
    ia.oninput=function(){it.iconArca=cleanArca(this.value);paintCrops();soon()};
    d.querySelector('[data-a=mkicon]').onclick=function(){if(!it.src){toast('파일로 올린 이미지만 만들 수 있어요');return}
      makeIcon(it,function(cv){it.iconSig=iconSig(it);
        var box=window.document.createElement('div'),im=window.document.createElement('img');im.src=cv.toDataURL('image/png');im.alt=(it.name||'icon')+' 아이콘';box.appendChild(im);
        var cp=window.document.createElement('button');cp.type='button';cp.className='ghost mini';cp.textContent='이미지 복사';cp.style.marginBottom='12px';box.appendChild(cp);
        cp.onclick=function(){try{cv.toBlob(function(bl){navigator.clipboard.write([new ClipboardItem({'image/png':bl})]).then(function(){toast('이미지를 복사했어요. 아카 글쓰기 창에 붙여넣으면 돼요')},function(){toast('복사가 막혔어요. 이미지를 우클릭(길게 눌러) 저장해 주세요')})},'image/png')}catch(e){toast('복사가 막혔어요. 이미지를 우클릭(길게 눌러) 저장해 주세요')}};
        ask('아이콘 이미지예요.\nPC: 이미지 우클릭 → 이미지를 다른 이름으로 저장\n모바일: 이미지를 길게 눌러 저장\n저장한 파일을 아카에 올린 뒤, 그 주소를 아래 칸에 넣어 주세요.',null,{body:box,ok:'닫기',noCancel:true});
        paintCrops();soon()})};
    d.querySelector('[data-a=rmicon]').onclick=function(){it.iconArca='';it.iconSig='';ia.value='';paintCrops();soon()};
    var shp=d.querySelector('[data-g=shape]');shp.value=(it.shape==="custom"||SHAPES[it.shape])?it.shape:'';
    shp.onchange=function(){it.shape=this.value;paintCrops();soon()};
    bindRatio(shp,d.querySelector('[data-g=ratio]'),it,'ratio',it.name+' 아이콘');
    const line=window.document.createElement('label');line.textContent='대사 이름 표시';
    const nameChoice=window.document.createElement('select');nameChoice.dataset.g='nm';
    for(const [v,t] of [['','기본'],['show','표시'],['hide','숨김']])nameChoice.add(new Option(t,v));
    nameChoice.value=it.nm||'';nameChoice.onchange=()=>{it.nm=nameChoice.value;soon()};
    line.append(nameChoice);dn.after(line);
    if(editionRow)PMMemorialUI.imageRow(tg.parentElement,it,edition,soon);
    dn.oninput=function(){it.dname=this.value.replace(/[\[\]]/g,'');soon()};
    own.onchange=function(){it.crop=this.checked?{zoom:+S.style.dlgZoom||100,x:+S.style.dlgX,y:+S.style.dlgY}:null;syncCrop();paintCrops();soon()};
    cs.querySelectorAll('[data-c]').forEach(function(r){r.oninput=function(){if(!it.crop)it.crop=Object.assign({},curCrop());it.crop[r.getAttribute('data-c')]=+r.value;syncCrop();paintCrops();refreshIcons();soon()}});
    bs.onchange=function(){it.border=this.value;soon()};
    nm.onchange=function(){var v=this.value.trim().replace(/[\[\]]/g,'');if(!v||(v!==it.name&&findImg(v))){toast('비어 있거나 겹치는 이름입니다');this.value=it.name;return}
      renameImg(it.name,v);it.name=v;paint();renderInfo();fillImgSel();soon()};
    ar.oninput=function(){it.arca=cleanArca(this.value);if(!it.src){it.w=it.h=0;measureImg(it)}paint();refreshInfoWarnings();soon()};
    ar.onchange=function(){this.value=it.arca};
    d.querySelector('[data-a=ins]').onclick=function(){
      if(caret.removed){toast('선택한 항목이 삭제됐어요. 넣을 위치를 다시 클릭해 주세요.');return}
      var i2=areaOk(caret.i)?caret.i:(S.logs.length?0:-1);
      if(i2===-1){toast('먼저 로그를 추가하세요');return}
      insertTag(i2,it.name)};
    d.querySelector('[data-a=file]').onclick=function(){pickFile(function(list){it.src=list[0];it.w=it.h=0;measureImg(it);paint();soon()},false)};
    d.querySelector('[data-a=del]').onclick=function(){ask('"'+it.name+'"을 보관함에서 지울까요? 본문의 태그는 그대로 남습니다.',function(){if(S.cover.pick===it.name)S.cover.pick='';PMEditionSettings.rename(S,it.name,'');S.images.splice(i,1);renderImgs();soon()})};
    box.appendChild(d);
  });
  paintCrops();
}
var pickCb=null;
var pickMulti=true;
function pickFile(cb,multi){pickCb=cb;pickMulti=multi!==false;$('imgFile').multiple=pickMulti;$('imgFile').value='';$('imgFile').click()}
$('imgFile').onchange=function(){
  var fs=[].slice.call(this.files);if(!fs.length||!pickCb)return;var cb=pickCb;pickCb=null;
  if(!pickMulti)fs=fs.slice(0,1);
  fs.sort(function(a,b){return a.name.localeCompare(b.name,undefined,{numeric:true})});
  var res=new Array(fs.length),left=fs.length;
  fs.forEach(function(f,k){readImage(f,function(d){res[k]=d;if(--left===0)cb(res)})});
};
function keepPos(el,fn){var t=el?el.getBoundingClientRect().top:0;fn();if(el){var d=el.getBoundingClientRect().top-t;if(d)window.scrollBy(0,d)}}
function makeImages(list){return list.map(function(d){var it={name:nextName(),src:d||'',arca:'',width:'',border:'auto'};S.images.push(it);measureImg(it);return it.name})}
function addImages(list,insertTo){
  var names=makeImages(list);
  keepPos(insertTo!=null?taOf(insertTo):$('addImg'),renderImgs);
  if(insertTo!=null)insertTag(insertTo,names);else{soon();toast(names.length+'장을 보관함에 올렸습니다')}
}
$('addImg').onclick=function(){pickFile(function(list){addImages(list,null)})};

/* ---------- preview editing ---------- */
function fillImgSel(){var sel=$('pvImgSel');if(!sel)return;var cur=sel.value;sel.innerHTML='';
  if(!S.images.length){var o=window.document.createElement('option');o.value='';o.textContent='보관함 비어 있음';sel.appendChild(o);return}
  S.images.forEach(function(it){var o=window.document.createElement('option');o.value=it.name;o.textContent=it.name;sel.appendChild(o)});if(cur&&findImg(cur))sel.value=cur}
function bodyLines(i){return getB(i).split('\n')}
function gEnd(ls,j){var k=j;while(k+1<ls.length&&/\u21b5\s*$/.test(ls[k])&&ls[k+1].trim()&&!/^\[(IMG|HR)/i.test(ls[k+1].trim()))k++;return k}
function lineEnd(b,j){var ls=b.split('\n'),p=0;for(var k=0;k<j&&k<ls.length;k++)p+=ls[k].length+1;return p+(ls[j]||'').length}
function syncTA(i){var ta=taOf(i);if(ta){var t=ta.scrollTop;ta.value=getB(i);ta.scrollTop=t}}
function pvEl(sel){var f=$('frame');if(!sel)return null;
  return sel.kind==='end'?f.querySelector('[data-pend="'+sel.i+'"]'):f.querySelector('[data-pl="'+sel.i+':'+sel.j+'"],[data-pi="'+sel.i+':'+sel.j+'"]')}
function markSel(){var f=$('frame');f.querySelectorAll('.pvsel').forEach(function(e){e.classList.remove('pvsel')});
  var el=pvEl(pvSel);if(el)el.classList.add('pvsel');else if(pvSel)hideTools()}
function showTools(){$('pvSel').textContent=areaName(pvSel.i)+' · '+(pvSel.kind==='end'?'끝':(pvSel.j+1)+'번째 줄')+' 아래';
  fillImgSel();$('pvTools').querySelectorAll('button,select').forEach(function(b){b.disabled=false});
  var noLine=pvSel.kind==='end';$('pvEdit').disabled=noLine;$('pvUp').disabled=noLine;$('pvDown').disabled=noLine;$('pvDel').disabled=noLine;
  var ds=dlgState(),b=$('pvDlg');b.disabled=!ds;b.textContent=ds&&ds.mode==='bind'?'아이콘으로 묶기':'이미지로 풀기';syncSize()}
/* 글 속 그림 낱개 크기: [IMG:이름:50] 의 숫자를 바꾼다. 우선순위 = 낱개 > 보관함(파일별) > 서식 기본 크기 */
function imgLine(){if(!pvSel||pvSel.kind!=='img')return null;var el=pvEl(pvSel);if(!el||el.closest('[data-card]'))return null;
  var L=(bodyLines(pvSel.i)[pvSel.j]||'').trim(),m=L.match(/^\[IMG:([^\]]+)\]$/i);if(!m)return null;
  var o=parseImgTag(m[1]),it=findImg(o.key);o.base=(it&&+it.width)||(+S.style.imgWidth||100);o.from=(it&&+it.width)?'보관함':'서식';return o}
function syncSize(){var o=imgLine(),box=document.querySelector('.pvSize'),r=$('pvSize'),F=!!S.style.imgForce;box.classList.toggle('dis',!o);r.disabled=!o||F;$('pvSizeR').disabled=!o||!o.w||F;
  document.querySelectorAll('#pvAlign button').forEach(function(b){var v=b.getAttribute('data-al');b.disabled=!o;b.classList.toggle('on',!!o&&(o.al||'')===v)});
  if(!o){r.value=100;$('pvSizeV').textContent=pvSel&&pvSel.kind==='img'?'대사 아이콘은 서식에서':'그림을 클릭하세요';return}
  if(F){r.value=+S.style.imgWidth||100;$('pvSizeV').textContent='일괄 '+r.value+'% 사용 중';return}
  r.value=o.w||o.base;$('pvSizeV').textContent=o.w?o.w+'%':'기본 '+o.base+'% ('+o.from+')'}
function setImgW(w){var o=imgLine();if(!o)return;var i=pvSel.i,j=pvSel.j,ls=bodyLines(i);o.w=w;
  ls[j]=mkImgTag(o);commit(i,ls,{i:i,j:j,kind:'img'})}
function setImgAl(al){var o=imgLine();if(!o)return;var i=pvSel.i,j=pvSel.j,ls=bodyLines(i);o.al=al;
  ls[j]=mkImgTag(o);commit(i,ls,{i:i,j:j,kind:'img'})}
document.querySelectorAll('#pvAlign button').forEach(function(b){b.onclick=function(){setImgAl(b.getAttribute('data-al'))}});
$('pvSize').oninput=function(){var o=imgLine();if(!o)return;$('pvSizeV').textContent=this.value+'%';setImgW(+this.value)};
$('pvSizeR').onclick=function(){setImgW(0)};
var FLAG=/:(이미지|img)\]\s*$/i;
function dlgState(){if(!pvSel||pvSel.kind==='end')return null;var el=pvEl(pvSel);if(!el)return null;
  var card=el.closest('[data-card]');if(card&&!/^\[IMG:/i.test((bodyLines(pvSel.i)[pvSel.j]||'').trim())&&!card.querySelector('[data-pi]'))return null;if(card)return {mode:'unbind',j:+card.getAttribute('data-card').split(':')[1]};
  if(pvSel.kind==='img'&&FLAG.test(bodyLines(pvSel.i)[pvSel.j]||''))return {mode:'bind',j:pvSel.j};return null}
function hideTools(){pvSel=null;$('pvSel').textContent='문단·이미지를 클릭하세요';$('pvTools').querySelectorAll('button,select').forEach(function(b){b.disabled=true});syncSize();$('frame').querySelectorAll('.pvsel').forEach(function(e){e.classList.remove('pvsel')})}
function selectPv(i,j,kind){pvSel={i:i,j:j,kind:kind};var b=getB(i);caret={i:i,pos:kind==='end'?b.length:lineEnd(b,gEnd(b.split('\n'),j))};showTools();markSel()}
function commit(i,ls,sel){setB(i,ls.join('\n'));syncTA(i);if(sel){pvSel=sel;var b=getB(i);caret={i:i,pos:sel.kind==='end'?b.length:lineEnd(b,sel.j)}}save();render();if(pvSel)showTools()}
function insertLines(newLines){if(!pvSel)return;var i=pvSel.i,ls=bodyLines(i);
  if(ls.length===1&&ls[0]==='')ls=[];
  var at=pvSel.kind==='end'?ls.length:gEnd(ls,pvSel.j)+1;
  ls.splice.apply(ls,[at,0].concat(newLines));
  var last=at+newLines.length-1;commit(i,ls,{i:i,j:last,kind:/^\[IMG:/i.test(newLines[newLines.length-1])?'img':'p'})}
function neighbour(ls,j,d){for(var k=j+d;k>=0&&k<ls.length;k+=d){if(ls[k].trim())return k}return -1}
function startEdit(isNew){
  if(!pvSel||pvEditing)return;var i=pvSel.i,j=pvSel.j,kind=pvSel.kind;
  if(!isNew&&kind==='end')isNew=true;
  var anchor=pvEl(pvSel);if(!anchor)return;
  var ta=window.document.createElement('textarea');ta.className='pvedit';
  var ge=isNew?j:gEnd(bodyLines(i),j);
  ta.value=isNew?'':bodyLines(i).slice(j,ge+1).join('\n');
  pvEditing=true;
  if(isNew){if(kind==='end')anchor.parentNode.insertBefore(ta,anchor);else anchor.insertAdjacentElement('afterend',ta)}
  else anchor.replaceWith(ta);
  ta.style.height=Math.max(56,ta.scrollHeight+4)+'px';
  ta.addEventListener('input',function(){ta.style.height='auto';ta.style.height=Math.max(56,ta.scrollHeight+4)+'px'});
  var done=false;
  function finish(save_){if(done)return;done=true;pvEditing=false;
    if(!save_){render();return}
    var parts=ta.value.replace(/\r/g,'').split('\n');var ls=bodyLines(i);if(ls.length===1&&ls[0]==='')ls=[];
    if(isNew){if(!ta.value.trim()){render();return}var at=kind==='end'?ls.length:gEnd(ls,j)+1;ls.splice.apply(ls,[at,0].concat(parts));commit(i,ls,{i:i,j:at+parts.length-1,kind:'p'})}
    else if(!ta.value.trim()){ls.splice(j,ge-j+1);hideTools();commit(i,ls,null)}
    else{ls.splice.apply(ls,[j,ge-j+1].concat(parts));commit(i,ls,{i:i,j:j+parts.length-1,kind:/^\[IMG:/i.test(parts[parts.length-1])?'img':'p'})}}
  ta.addEventListener('keydown',function(e){
    if(e.isComposing||e.keyCode===229)return;
    if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();finish(true)}
    else if(e.key==='Escape'){e.preventDefault();finish(false)}});
  ta.addEventListener('blur',function(){finish(true)});
  try{ta.focus({preventScroll:true})}catch(e){ta.focus()}
  ta.setSelectionRange(ta.value.length,ta.value.length);
}
(function(){
  var f=$('frame');
  function hit(e){if(pvEditing||e.target.closest('summary')||e.target.closest('textarea'))return null;return e.target.closest('[data-pl],[data-pi],[data-pend]')}
  function key(x){return (x==='c'||/^d\d+$/.test(x))?x:+x}
  function pick(el){if(el.hasAttribute('data-pend')){selectPv(key(el.getAttribute('data-pend')),-1,'end');return}
    var v=(el.getAttribute('data-pl')||el.getAttribute('data-pi')).split(':');selectPv(key(v[0]),+v[1],el.hasAttribute('data-pi')?'img':'p')}
  f.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('a'))e.preventDefault();var el=hit(e);if(el)pick(el)});
  f.addEventListener('dblclick',function(e){var el=hit(e);if(!el)return;pick(el);startEdit(el.hasAttribute('data-pend'))});
  $('pvIns').onclick=function(){var n=$('pvImgSel').value;if(!n){toast('보관함에 이미지를 먼저 올려 주세요');return}insertLines(['[IMG:'+n+']'])};
  $('pvFile').onclick=function(){if(!pvSel)return;var keep=pvSel;pickFile(function(list){var names=makeImages(list);keepPos($('addImg'),renderImgs);pvSel=keep;insertLines(names.map(function(n){return '[IMG:'+n+']'}));toast(names.length+'장을 넣었습니다')})};
  $('pvEdit').onclick=function(){startEdit(false)};
  $('pvNew').onclick=function(){startEdit(true)};
  function bStart(ls,k){while(k>0&&/\u21b5\s*$/.test(ls[k-1])&&ls[k].trim())k--;return k}
  $('pvUp').onclick=$('pvDown').onclick=function(){if(!pvSel||pvSel.kind==='end')return;var up=this.id==='pvUp',i=pvSel.i,ls=bodyLines(i),a=pvSel.j,b=gEnd(ls,a),nl,nj;
    if(up){var p=neighbour(ls,a,-1);if(p<0)return;var ps=bStart(ls,p),pe=gEnd(ls,ps);
      nl=ls.slice(0,ps).concat(ls.slice(a,b+1),ls.slice(pe+1,a),ls.slice(ps,pe+1),ls.slice(b+1));nj=ps}
    else{var n=neighbour(ls,b,1);if(n<0)return;var ne=gEnd(ls,n);
      nl=ls.slice(0,a).concat(ls.slice(n,ne+1),ls.slice(b+1,n),ls.slice(a,b+1),ls.slice(ne+1));nj=a+(ne-n+1)+(n-b-1)}
    commit(i,nl,{i:i,j:nj,kind:pvSel.kind})};
  $('pvDel').onclick=function(){if(!pvSel||pvSel.kind==='end')return;var i=pvSel.i,ls=bodyLines(i);ls.splice(pvSel.j,gEnd(ls,pvSel.j)-pvSel.j+1);hideTools();commit(i,ls,null)};
  $('pvX').onclick=hideTools;
  $('pvDlg').onclick=function(){var ds=dlgState();if(!ds)return;var i=pvSel.i,ls=bodyLines(i),L=ls[ds.j];
    ls[ds.j]=ds.mode==='unbind'?L.replace(/\]\s*$/,':이미지]'):L.replace(FLAG,']');
    commit(i,ls,{i:i,j:ds.j,kind:'img'});toast(ds.mode==='unbind'?'이 자리는 그냥 이미지로 나옵니다':'다시 아이콘으로 묶었습니다')};
})();

document.addEventListener('keydown',function(e){
  if(e.key!=='Enter'||!e.shiftKey||e.isComposing||e.keyCode===229)return;var t=e.target;
  if(!t||t.tagName!=='TEXTAREA'||!(t.classList.contains('body')||t.classList.contains('dsc')||t.id==='comment'||t.id==='coverLines'||t.classList.contains('pvedit')))return;
  e.preventDefault();var a=t.selectionStart,b=t.selectionEnd,v=t.value,pre=v.slice(0,a).replace(/[ \t]+$/,'');
  t.value=pre+' \u21b5\n'+v.slice(b);var c=pre.length+3;t.setSelectionRange(c,c);t.dispatchEvent(new Event('input',{bubbles:true}))
},false);
function renderAll(){PMEditions.configure(S,edition);caret={i:-1,pos:-1};pvSel=null;openState={};S.images.forEach(it=>measureImg(it,true));bindFields();if(!pvSel)hideTools();renderInfo();renderReps();renderImgs();renderLogs();renderPresets();render()}

$('addInfo').onclick=function(){S.info.push({k:'',v:''});renderInfo();soon()};
$('addRep').onclick=function(){S.rep.push({from:'',to:''});renderReps();soon()};
$('addLog').onclick=function(){S.logs.push({title:'새 로그',date:'',icon:'',body:''});renderLogs();soon()};

$('clearImages').onclick=function(){
  var count=S.images.length;
  if(!count)return;
  ask('이미지 보관함의 '+count+'장을 모두 삭제할까요?\n\n보관함의 사진, 아카 주소, 개별 아이콘 설정이 삭제돼요. 본문 태그와 인포 사진 이름은 남고, 표지와 로그에 직접 입력한 주소는 유지돼요.\n\n필요하면 취소한 뒤 데이터 탭에서 백업 복사를 해 두세요.',function(){
  S.images=[];S.cover.pick='';PMEditionSettings.rename(S,null,'');openDlg={};$('imgFile').value='';hideTools();renderImgs();save();render();
  toast('보관함에서 '+count+'장을 삭제했어요.')})
};


/* ---------- color presets ---------- */
var PRESETS=[
  {g:'포스터 잉크',items:[
    ['레드 (기본)','#e2352c','#2b2b31','#f7f7f5','#ededea'],
    ['블루','#1f4fd8','#1f2433','#f6f7f8','#e8eaee'],
    ['그린','#13804f','#1f2a24','#f6f7f3','#e7ebe3'],
    ['오렌지','#ee5a1c','#2d2620','#f8f6f2','#eeeae2'],
    ['바이올렛','#4b50c8','#25273a','#f5f5f7','#e7e7ee']]},
  {g:'모노톤',items:[
    ['블랙','#151518','#2b2b31','#f6f6f4','#e9e9e6'],
    ['그레이','#6a6a72','#2b2b31','#f4f4f4','#e6e6e6'],
    ['먹과 한지','#2f2a25','#3a342e','#f3efe7','#e6e0d4']]},
  {g:'파스텔',items:[
    ['피치 블러쉬','#e0674b','#4a3530','#fff3ee','#fbe3da'],
    ['체리 블러썸','#d4547f','#45303a','#fff2f6','#fbdde7'],
    ['라일락','#8a5ad6','#362c4a','#f7f2fd','#e9def8'],
    ['베이비 블루','#3f7fd6','#26354d','#f1f7ff','#dde9fb'],
    ['민트 소다','#23967c','#24403a','#effaf6','#dcf1ea'],
    ['레몬 셔벗','#b88400','#3e3520','#fffbea','#fbf0c6']]},
  {g:'분위기',items:[
    ['버건디 크림','#8e2433','#3a2a22','#f7f0e4','#eadfcc'],
    ['딥그린 민트','#1f6f5c','#1f2b27','#eef5f1','#dde9e2'],
    ['라벤더','#6a4fd0','#262238','#f4f2f9','#e4dff0'],
    ['로즈','#d23a6b','#33232a','#fbf1f3','#f1dfe4'],
    ['미드나잇 (어두운 종이)','#ff5a4e','#e7e7ec','#17181e','#1f2129'],
    ['밤하늘 (어두운 종이)','#7fb2ff','#e3e8f2','#121a2e','#1a2440']]}
];
function renderPresets(){
  var box=$('presetBox');box.innerHTML='';
  PRESETS.forEach(function(gr){
    var h=window.document.createElement('div');h.className='pgroup';h.textContent=gr.g;box.appendChild(h);
    var grid=window.document.createElement('div');grid.className='presets';
    gr.items.forEach(function(p){
      var b=window.document.createElement('button');b.type='button';b.className='preset';
      var th=p[5]||autoThink({ink:p[2],paperA:p[3]});
      var cur=S.style;if(cur.acc===p[1]&&cur.ink===p[2]&&cur.paperA===p[3]&&cur.paperB===p[4]&&(cur.thinkC||'').toLowerCase()===th.toLowerCase())b.className+=' on';
      b.innerHTML='<span class="sw"><i style="background:'+p[3]+'"></i><i style="background:'+p[4]+'"></i><i style="background:'+p[1]+'"></i><i style="background:'+p[2]+'"></i><i style="background:'+th+'"></i></span><span></span>';
      b.lastChild.textContent=p[0];
      b.onclick=function(){S.style.acc=p[1];S.style.ink=p[2];S.style.paperA=p[3];S.style.paperB=p[4];S.style.thinkC=th;bindFields();renderPresets();soon()};
      grid.appendChild(b);
    });
    box.appendChild(grid);
  });
}

/* ---------- tabs ---------- */
document.querySelectorAll('.tabs button,.parts button').forEach(function(b){b.onclick=function(){
  const parts=document.querySelector('.parts');
  const sub=parts.contains(b);
  if(sub)parts.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
  const main=sub?'content':b.dataset.tab;
  parts.hidden=main!=='content';
  const page=parts.hidden?main:parts.querySelector('.on').dataset.tab;
  document.querySelectorAll('.tabs button').forEach(function(x){x.classList.toggle('on',x.dataset.tab===main)});
  document.querySelectorAll('[data-page]').forEach(function(p){p.hidden=p.dataset.page!==page});
}});
['pvDark','pvOpen'].forEach(function(id){$(id).onchange=function(){
  // 미리보기에서 글을 고치던 중이면 먼저 저장하고 닫는다 (편집 중엔 미리보기가 다시 그려지지 않아 다크 재현이 남아 있던 문제)
  var ed=$('frame').querySelector('textarea.pvedit');if(ed)ed.blur();pvEditing=false;render()}});
document.querySelectorAll('input[name=pw]').forEach(function(r){r.onchange=function(){bindFields();render()}});
$('mobReset').onclick=function(){S.mobile={};bindFields();soon();toast('모바일 값을 지웠어요 (PC 값과 같아짐)')};

/* ---------- copy / data ---------- */
var tt;function toast(s){var e=$('toast');e.textContent=s;e.className='toast show';clearTimeout(tt);tt=setTimeout(function(){e.className='toast'},2000)}
function copyResult(){
  var edit=$('frame').querySelector('textarea.pvedit');if(edit)edit.blur();
  // Rebuild synchronously so a click during the preview debounce copies the latest edit.
  var payload;
  try{payload=publisher?publisher():generate(false)}catch(err){toast('HTML 생성에 실패했어요. 입력 내용을 확인해 주세요.');return}

  $('warn').textContent=warnings.filter(function(w,i,a){return a.indexOf(w)===i}).join('\n');
  var important=warnings.find(function(w){return /외부 주소|data 주소/.test(w)});
  var note=important?' · '+important:(warnings.length?' · 미리보기 아래 경고도 확인해 주세요':'');
  function done(){toast('HTML을 복사했어요'+note)}
  function fallback(){
    var tmp=window.document.createElement('textarea'),prev=document.activeElement,ok=false;
    tmp.value=payload;tmp.readOnly=true;
    tmp.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;font-size:16px;';
    document.appendChild(tmp);
    try{tmp.focus({preventScroll:true});tmp.select();tmp.setSelectionRange(0,payload.length);ok=window.document.execCommand('copy')}catch(e){}
    tmp.remove();
    if(prev&&prev.isConnected)prev.focus({preventScroll:true});
    if(ok)done();else{
      var dlg=window.document.createElement('dialog');
      dlg.style.cssText='width:min(90vw,560px);border:1px solid var(--line);color:var(--text);background:var(--card);border-radius:6px;';
      dlg.innerHTML='<p>자동 복사가 차단됐어요. 아래 내용을 직접 복사해 주세요.</p><textarea readonly aria-label="복사용 HTML" rows="6"></textarea><button type="button">닫기</button>';
      var o=dlg.querySelector('textarea');o.value=payload;
      dlg.querySelector('button').onclick=function(){dlg.close()};
      dlg.onclose=function(){dlg.remove()};document.appendChild(dlg);dlg.showModal();o.focus();o.select();

    }
  }
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(payload).then(done,fallback);return}}catch(e){}
  fallback()
}
$('fastCopy').onclick=copyResult;




$('exportBtn').onclick=function(){$('copyJson').click()};
$('importBtn').onclick=function(){$('importFile').click()};
function loadData(text){
  try{var d=PMWorkshop.parse(text);
    if(d?.format==='GIM-ALL' || d?.format==='log-studio-preset-maker'){
      if(!importAll)throw Error();
      importAll(d);return true;
    }
    if(!d||!d.cover||!Array.isArray(d.logs))throw 0;
    d=PMWorkshop.simpleInput(d,[]);
    PMEditions.configure(d,edition);
    // Older JSON backups omitted the flag on public rows.
    d.logs.forEach(row=>{row.hidden=!!row.hidden});
    preMigrate(d);var base=defaults();
    S=Object.assign(base,d);S.style=Object.assign(base.style,d.style||{});S.cover=Object.assign(base.cover,d.cover);
    if(d.cover.markL===undefined&&d.cover.mark!==undefined){S.cover.markL=S.cover.markR=d.cover.mark;delete S.cover.mark}
    if(S.useIcons===undefined)S.useIcons=true;
    if(S.iconBorder===undefined)S.iconBorder=true;
    if(!S.images)S.images=[];
    S.cover.adj=Object.assign(defaults().cover.adj,(d.cover&&d.cover.adj)||{});
    migrate();save();renderAll();toast('불러왔습니다');return true}
  catch(e){toast('올바른 백업 내용이 아닙니다');return false}
}
/* ---------- 만들었던 HTML(결과 코드)을 다시 편집 상태로 ---------- */
function htmlToState(html){
  var doc=new DOMParser().parseFromString('<div id="__r">'+html+'</div>','text/html'),wrap=doc.getElementById('__r');
  var root=[].filter.call(wrap.children,function(e){return e.tagName==='DIV'})[0];if(!root)throw new Error('div 없음');
  /* 강조색은 구분선(1px 선)에서 먼저 읽는다: 표지 글씨색을 따로 정했으면 제목 색 ≠ 강조색 */
  var DIVACC=(function(){var d=[].slice.call(root.querySelectorAll('div')).filter(function(e){return /^\s*height:\s*1px;\s*background:\s*linear-gradient\(\s*#[0-9a-f]{6}/i.test(e.getAttribute('style')||'')})[0];var m=d&&d.getAttribute('style').match(/linear-gradient\(\s*(#[0-9a-f]{6})/i);return m?m[1].toLowerCase():''})();

  function readFont(el,key){
    if(!el)return;
    var m=st(el).match(/(?:^|;)\s*font-family:\s*([^;]+)/i);
    if(!m)return;
    function norm(x){return x.replace(/['"\s]/g,'').toLowerCase().replace(/nanummyeongjo,나눔명조,nanummyeongjo/g,'nanummyeongjo')}
    var v=norm(m[1]);if(v===norm(family(key,'default')))return;
    if(/^(nanummyeongjo|나눔명조)(,|$)/.test(v)){N.style[key]='nanum';return}
    if(/^(batang|applemyungjo),/.test(v)){N.style[key]='serif';return}
    if(/^malgungothic,/.test(v)){N.style[key]='krSans';return}
    Object.keys(FONT_SETS).some(function(id){if(norm(FONT_SETS[id][1])===v){N.style[key]=id;return true}return false})
  }
  function readLine(line){
    if(!line)return 'none';
    var s=st(line),m=s.match(/border-top:\s*[\d.]+px\s+(dashed|dotted|double|solid)/i);
    if(m)return m[1].toLowerCase();
    return /linear-gradient\(\s*90deg/i.test(s)?'fade':'solid'
  }
  function readHR(el){
    if(!el||!/letter-spacing:\s*6px/.test(st(el))||!/margin:\s*16px\s+0/.test(st(el)))return false;
    var s=txt(el).replace(/\s+/g,''),v={'—✦—':'star','•••':'dots','◇':'diamond'}[s];
    if(!v&&s===''){var line=el.querySelector(':scope > div > div');if(line)v=readLine(line)}
    if(!v)return false;N.style.bodyRule=v;return true
  }
  var sectionTable=[].slice.call(root.querySelectorAll('div')).find(function(el){
    if(!/display:\s*table\s*;/.test(st(el))||el.children.length!==3)return false;
    var t=el.children[1].querySelector('span');return t&&/letter-spacing:\s*3px/.test(st(t))
  });
  var sectionSpan=sectionTable&&sectionTable.children[1].querySelector('span');
  if(sectionSpan)DIVACC=colorOf(sectionSpan)||DIVACC;

  function st(e){return (e&&e.getAttribute&&e.getAttribute('style'))||''}
  function kids(e){return e?[].slice.call(e.children):[]}
  function txt(e){return (e?e.textContent:'').replace(/\u00a0/g,' ').trim()}
  function url(s){var m=String(s).match(/url\(\s*['"]?([^'")]+)['"]?\s*\)/);return m?m[1]:''}
  // 고정 px 또는 PC·모바일 clamp(...) 둘 다 읽는다 → PC 값 반환, 모바일 값은 lastMob에
  var lastMob=null;
  function lenVal(v){v=String(v||'').trim();var m=v.match(/^clamp\(\s*[\d.]+px\s*,\s*calc\(\s*([\d.]+)px\s*\+\s*\(100vw\s*-\s*([\d.]+)px\)\s*\*\s*(-?[\d.]+)\)/);
    if(m){var mob=+m[1],pc=(+m[3])>=0?parseFloat(v.slice(v.lastIndexOf(',')+1)):parseFloat(v.slice(v.indexOf('(')+1));lastMob=mob;return pc}lastMob=null;var q=v.match(/^(-?[\d.]+)px/);return q?+q[1]:null}
  var CLAMP='clamp\\(\\s*[\\d.]+px\\s*,\\s*calc\\([^()]*\\([^()]*\\)[^()]*\\)\\s*,\\s*[\\d.]+px\\s*\\)';
  function px(s,prop){var m=String(s).match(new RegExp('(?:^|;)\\s*'+prop+':\\s*('+CLAMP+'|-?[\\d.]+px)'));return m?lenVal(m[1]):null}
  var MOBI={};function keepMob(k){if(lastMob!=null)MOBI[k]=lastMob}
  function hexOf(c){c=String(c||'').trim();if(/^#[0-9a-f]{6}$/i.test(c))return c.toLowerCase();var m=c.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);return m?'#'+[m[1],m[2],m[3]].map(function(v){return ('0'+(+v).toString(16)).slice(-2)}).join(''):''}
  function colorOf(e){var m=st(e).match(/(?:^|;)\s*color:\s*(#[0-9a-f]{6}|rgba?\([^)]*\))/i);return m?hexOf(m[1]):''}
  var D=defaults(),N={cover:D.cover,style:D.style};if(DIVACC)N.style.acc=DIVACC;N.cover.adj=Object.assign({},D.cover.adj);
  if(sectionTable){N.style.sectionRule=readLine(sectionTable.children[0].querySelector('div'));readFont(sectionSpan,'headingFont')}
  var images=[],byUrl={};
  function addImg(u,name,extra){if(!u)return '';if(byUrl[u])return byUrl[u];var base=(name||'그림').replace(/[\[\]:]/g,' ').trim()||'그림',n=base,k=2;
    while(images.some(function(x){return x.name===n}))n=base+(k++);
    var it={name:n,src:'',arca:u,width:'',border:'auto'};Object.keys(extra||{}).forEach(function(q){it[q]=extra[q]});
    if(name&&n!==name&&!it.dname&&!/^(설명 그림|삽화|코멘트 그림|그림)$/.test(name))it.dname=name;images.push(it);byUrl[u]=n;return n}
  // Reconstruct only from rendered content. Equivalent spellings use one canonical form.
  function content(e,omit){
    const nodes=Array.from(e.childNodes);
    let result='';
    // Only actual emphasis elements contribute unescaped emphasis markers.
    const literal=text=>text.replace(/\*/g,'\\*');
    const marker=n=>n?.nodeType===1&&(n.tagName==='SUP'||n.style.verticalAlign==='super')&&txt(n)==='※';
    for(let i=0;i<nodes.length;i++){
      const node=nodes[i];
      if(node===omit)continue;
      // A new term has its own plain span. Older HTML places the term at the
      // end of the immediately preceding text node, sometimes inside quotes.
      const mark=nodes[i+1];
      if(marker(mark)){
        const note=mark.nextElementSibling;
        if(note&&(note.tagName==='SMALL'||note.style.fontSize==='85%')){
          let term='',before='';
          if(node.nodeType===1&&node.tagName==='SPAN'&&!node.attributes.length&&!node.children.length){
            term=node.textContent;
          }else if(node.nodeType===3){
            const text=node.nodeValue.replace(/[\r\n\t\f]+/g,' ');
            term=(text.match(/[^\s"'“”‘’「」『』()\[\]{}<>*]+$/u)||[''])[0];
            if(term)before=text.slice(0,-term.length);
          }
          if(term){
            const body=txt(note).replace(/^\(([^]*)\)$/,'$1');
            result+=literal(before)+'[FN:'+term+']'+body+'[/FN]';
            i=nodes.indexOf(note,i+2);continue
          }
        }
      }
      if(node.nodeType===3){result+=literal(node.nodeValue.replace(/[\r\n\t\f]+/g,' '));continue}
      if(node.nodeType!==1)continue;
      const tag=node.tagName;
      if(tag==='BR'){result+=' ↵\n';continue}
      if(tag==='A'){
        const href=node.getAttribute('href')||'',label=txt(node);
        result+=!label||label===href?href:'['+label+']('+href+')';continue
      }
      if(tag==='CODE'||node.style.fontFamily==='monospace'){result+=node.textContent;continue}
      const nested=content(node);
      if(tag==='STRONG'||tag==='B')result+='**'+nested+'**';
      else if(tag==='EM'||tag==='I'||node.style.fontStyle==='italic')result+='*'+nested+'*';
      else{
        if(tag==='SPAN'&&/^‘/.test(nested)&&colorOf(node))N._think=N._think||colorOf(node);
        result+=nested
      }
    }
    return result;
  }
  function para(e){
    const speaker=e.firstElementChild;
    if(speaker&&speaker.tagName==='B'&&speaker.style.color&&e.textContent.trimStart().startsWith(speaker.textContent)){
      const line=content(e,speaker).trim().replace(/^↵\s*/,'');
      if(window.PMSyntax.speechLine(line))return '<<'+txt(speaker)+'>> '+line;
    }
    return content(e).replace(/\u00a0/g,' ').split('\n').map(l=>l.trim()).join('\n').trim()
  }
  function prefix(e){
    const c=(st(e).match(/(?:^|;)\s*color:\s*(#[a-f\d]{3,6})\s*(?:;|$)/i)||[])[1]||colorOf(e);
    const align={left:'[<] ',right:'[>] ',center:'[C] '}[e.style.textAlign]||'';
    return align+(c?'{'+c+'} ':'')
  }
  function level(e){
    const size=parseFloat(e.style.fontSize);
    return [24,22,20,18].includes(size)?'#'.repeat((26-size)/2)+' ':''
  }
  function readBody(box,area,alignment){
    const out=[];
    // Older decorated folds were emitted as an empty details element followed
    // by sibling paragraphs and a visible closing token. Only pair that exact
    // signature within the same body, without guessing missing boundaries.
    function visitGroup(parent,skip){
      const pending=[];
      for(const ch of kids(parent)){
        if(ch===skip)continue;
        if(ch.tagName==='DETAILS'&&ch.children.length===1&&ch.firstElementChild.tagName==='SUMMARY'&&
           (ch.style.color||ch.style.textAlign)&&ch.style.padding==='12px 15px'){
          pending.push(ch);
        }else if(pending.length&&ch.tagName==='DIV'&&!ch.children.length&&txt(ch)==='[/접기]'&&/^0(?:px)? 0(?:px)? /.test(ch.style.margin)){
          const fold=pending.pop();
          while(fold.nextSibling&&fold.nextSibling!==ch)fold.appendChild(fold.nextSibling);
          ch.remove();
        }
      }
      kids(parent).forEach(child=>{if(child!==skip)visit(child)});
    }
    function visit(ch){
      const tag=ch.tagName,s=st(ch),text=txt(ch);
      if(tag==='DETAILS'){
        const summary=ch.querySelector(':scope > summary');
        out.push(prefix(ch)+'[접기 '+(summary?level(summary)+para(summary):'펼쳐 보기')+']');
        visitGroup(ch,summary);
        out.push('[/접기]');return
      }
      if(tag==='PRE'){out.push(ch.textContent);return}
      if(tag==='FIGURE'){
        const img=ch.querySelector('img'),cap=ch.querySelector('figcaption');
        if(img){
          const width=img.style.width.match(/^(\d+)%$/),label=img.getAttribute('alt')||(cap?para(cap):'');
          out.push(prefix(ch)+'[IMG '+img.getAttribute('src')+(width?' @'+width[1]:'')+(label?' | '+label:'')+']');return
        }
      }
      if(/^H[1-6]$/.test(tag)){
        const title=level(ch)||'# ',pre=prefix(ch);
        const after=pre.endsWith('] ')&&(s.match(/text-align:/g)||[]).length===1;
        out.push((after?title+pre.replace('[C]','[|]'):pre+title)+para(ch));return
      }
      if(tag==='BLOCKQUOTE'){out.push(prefix(ch)+'> '+para(ch));return}
      if(tag==='HR'){out.push('---');return}
      if(tag==='DIV'&&ch.style.height==='3em'&&!text){out.push('[GAP]');return}
      if(tag==='DIV'&&/margin:\s*22px\s+0/.test(s)&&/^(✦ ✦ ✦|· · ·)$/.test(text)){
        const color=colorOf(ch);
        out.push((color&&color!==N.style.acc?'{'+color+'} ':'')+(text.startsWith('✦')?'[HR2]':'[HR3]'));return
      }
      if(tag==='DIV'&&ch.style.padding==='14px'&&text.includes('|')){out.push(prefix(ch)+'[ '+para(ch).trim()+' ]');return}
      if(tag==='P'||(tag==='DIV'&&/margin:\s*16px\s+0/.test(s)&&!readHR(ch))){
        out.push(prefix(ch)+para(ch));return
      }
      if(readHR(ch)){out.push('[HR]');return}
      if(area==='log'&&ch.parentNode===box&&/^END\s+\d+$/.test(text)&&/letter-spacing:\s*3px/.test(s)){showEnd=true;return}
          if(/display:\s*table/.test(s)&&kids(ch).length===2){var c=kids(ch),ic=[].slice.call(c[0].querySelectorAll('div')).concat([c[0]]).filter(function(x){return /url\(/.test(st(x))})[0];
            var nmDiv=kids(c[1])[0],q=kids(c[1])[kids(c[1]).length-1],u=url(st(ic)),nm=txt(nmDiv),pre=/0 0 \/ 100% 100%/.test(st(ic));
            readFont(nmDiv,'speakerFont');
            var name=byUrl[u]||addImg(u,nm,pre?{arca:'',iconArca:u}:{});var it0=images.filter(function(x){return x.name===name})[0];if(it0&&nm&&it0.name!==nm&&!it0.dname)it0.dname=nm;if(pre){var it=images.filter(function(x){return x.name===name})[0];if(it&&it.arca===u){it.arca='';it.iconArca=u}}
            out.push('[IMG:'+name+']\u0001');out.push(para(q));
            var W=px(st(ic),'width');if(!N._dlg)keepMob('style.dlgSize');
            var H=px(st(ic),'height'),dim=W&&H?importedShape(H/W,W):{key:'sq'},shape=dim.key;
            if(it0&&N._dlg&&(shape!==N.style.dlgShape||(shape==='custom'&&Math.abs(ratioNumber(dim.ratio)-ratioNumber(N.style.dlgRatio))>1e-7))){it0.shape=shape;if(dim.ratio)it0.ratio=dim.ratio}
            if(!N._dlg){N._dlg=1;if(W){N.style.dlgSize=W;N.style.dlgShape=shape;if(dim.ratio)N.style.dlgRatio=dim.ratio}
              N.style.dlgVAlign=/vertical-align:\s*middle/.test(st(c[1]))?'middle':'top';N.style.dlgBorder=/border:\s*1px/.test(st(ic))}}
          else if(ch.querySelector('img')){var im=ch.querySelector('img'),sw=ch.querySelector('span[style*="inline-block"]'),wv=sw&&(st(sw).match(/width:\s*(\d+)%/)||[])[1],ta=(st(ch).match(/text-align:\s*(left|center|right)/)||[])[1];
            out.push(mkImgTag({key:addImg(im.getAttribute('src'),area==='log'?'삽화':area==='info'?'설명 그림':'코멘트 그림'),w:wv?+wv:0,al:ta&&ta!==alignment?ta:''}))}

          else{var p=para(ch);if(p)out.push(p);
            if(area==='log'&&!N._p&&/margin:\s*0 0 (\d+px|clamp)/.test(s)){N._p=1;var mm=s.match(new RegExp('margin:\\s*0 0 ('+CLAMP+'|\\d+px)'));N.style.ps=lenVal(mm[1]);keepMob('style.ps');var ti=s.match(/text-indent:\s*([\d.]+)em/);N.style.indent=ti?+ti[1]:0}
            if(/^[\u201c"]/.test(p)&&/text-indent/.test(s))N.style.indentQuote=true;
            var qs=ch.querySelector('span');if(qs&&/^[\u201c"]/.test(txt(qs))){N.style.boldQuote=/font-weight:\s*700/.test(st(qs));if(colorOf(qs)&&colorOf(qs)===N.style.acc)N.style.accQuote=true}}
    }
    visitGroup(box);
    return out.join('\n')
  }
  /* ---- 구분선(가운데 글자 있는 3칸 표) ---- */
  function divLabel(e){var t=e&&e.querySelector('div[style*="display:table"]');if(!t)return null;var c=kids(t);
    if(c.length!==3)return null;var sp=c[1].querySelector('span');if(!sp||!/letter-spacing:\s*3px/.test(st(sp)))return null;return txt(sp)}
  var blocks=kids(root).filter(function(e){return e.tagName==='DIV'});
  /* ---- 표지 ---- */
  var hw=blocks[0],hb=hw,ins=0;
  if(hw&&!/background/.test(st(hw))&&/^\s*padding:/.test(st(hw))){ins=px(st(hw),'padding')||+((st(hw).match(/padding:\s*(\d+)px/)||[])[1]||0);keepMob('cover.inset');hb=kids(hw)[0]}
  if(hb){
    var cu=url(st(hb));if(!/background/.test(st(hb)))N.cover.ph=false;N.cover.img=cu;
    var pos=st(hb).match(/\)\s*([\d.]+)%\s+([\d.]+)%\s*\//);if(pos){N.cover.x=+pos[1];N.cover.y=+pos[2]}
    var bz=st(hb).match(/background-size:\s*max\(([\d.]+)%|background-size:\s*([\d.]+)%/);if(bz)N.cover.zoom=+(bz[1]||bz[2]);
    var bm=st(hb).match(/background-blend-mode:\s*([a-z-]+)/);if(bm){N.cover.adj.blend=bm[1];var bc=st(hb).match(/background-color:\s*(#[0-9a-f]{6})/i);if(bc)N.cover.adj.blendC=bc[1]}
    if(!cu){var pg=st(hb).match(/linear-gradient\(180deg,\s*(#[0-9a-f]{6}|rgba?\([^)]*\))\s*,\s*(#[0-9a-f]{6}|rgba?\([^)]*\))\)/i);if(pg)N.style.paperA=N.style.paperB=hexOf(pg[2])}
    var L=kids(hb)[0];
    while(L&&/background:\s*linear-gradient/.test(st(L))&&!/padding/.test(st(L))){var s=st(L),m;
      if((m=s.match(/linear-gradient\(\s*(to [a-z ]+|\d+deg)\s*,\s*rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)\s*,\s*rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/))){
        N.cover.adj.gradOn=true;N.cover.adj.gradDir=m[1];N.cover.adj.g1=hexOf('rgb('+m[2]+','+m[3]+','+m[4]+')');N.cover.adj.g1a=Math.round(m[5]*100);N.cover.adj.g2=hexOf('rgb('+m[6]+','+m[7]+','+m[8]+')');N.cover.adj.g2a=Math.round(m[9]*100)}
      else if((m=s.match(/linear-gradient\(\s*rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/))){var a=Math.round(m[4]*100);
        if(m[1]==='255'&&m[2]==='255'&&m[3]==='255')N.cover.adj.bright=a;else if(m[1]==='0'&&m[2]==='0'&&m[3]==='0')N.cover.adj.bright=-a;
        else{N.cover.adj.tintOn=true;N.cover.adj.tint=hexOf('rgb('+m[1]+','+m[2]+','+m[3]+')');N.cover.adj.tintA=a}}
      L=kids(L)[0]}
    var inner=L,parts=kids(inner),tdiv=parts.filter(function(e){return /text-align:\s*center;\s*padding:/.test(st(e))})[0];
    if(tdiv){var pv=st(tdiv).match(new RegExp('padding:\\s*('+CLAMP+'|\\d+px)'));N.cover.h=(pv&&lenVal(pv[1]))||120;keepMob('cover.h');
      var tsp=tdiv.querySelector('span');N.cover.title=txt(tdiv);
      readFont(tsp,'coverFont');
      if(!DIVACC&&tsp){
        var titleInk=colorOf(tsp),topInk=colorOf(parts[0]!==tdiv&&parts[0]&&parts[0].querySelector('span')),
            bottomInk=colorOf(tdiv.nextElementSibling&&tdiv.nextElementSibling.querySelector('span'));
        N.style.acc=(topInk&&topInk===bottomInk?topInk:titleInk||topInk||bottomInk)||N.style.acc
      }
      readCoverColor(tsp,'title')}
    function readCoverColor(el,part){
      if(!el)return;
      var o=N.cover.colors[part],ink=colorOf(el);
      if(ink){o.ink=ink;o.accent=ink===N.style.acc}
      var bg=st(el).match(/(?:^|;)\s*background(?:-color|-image)?:\s*(?:linear-gradient\(\s*)?(#[0-9a-f]{6}|rgb\([^)]*\))/i);
      o.on=!!bg;if(bg)o.bg=hexOf(bg[1]);
    }

    var mk=parts.filter(function(e){return /display:\s*table/.test(st(e))})[0];
    N.cover.markL=N.cover.markR='';
    if(mk){var mc=kids(mk);N.cover.markL=txt(mc[0]);N.cover.markR=txt(mc[1]);var ms=mk.querySelector('span');
      readCoverColor(ms,'top')}

    var ld=tdiv&&tdiv.nextElementSibling;N.cover.line1=N.cover.line2='';N.cover.lines='';
    if(ld){var gdivs=kids(ld).filter(function(e){return e.tagName==='DIV'}),lsp=[].slice.call(ld.querySelectorAll('span')).filter(function(e){return e.parentNode.tagName!=='SPAN'});
      if(gdivs.length)N.cover.lines=gdivs.map(function(g){return kids(g).filter(function(e){return e.tagName==='SPAN'}).map(txt).join(' \u21b5\n')}).join('\n');
      else N.cover.lines=kids(ld).filter(function(e){return e.tagName==='SPAN'}).map(txt).join('\n');
      readCoverColor(lsp[0],'bottom')}
  }
  N.cover.inset=ins;N.cover.iw=N.cover.ih=0;
  /* ---- 배경 ---- */
  var rs=st(root),rg=rs.match(/background:\s*linear-gradient\(180deg,\s*(#[0-9a-f]{6})\s*,\s*(#[0-9a-f]{6})\)/i);
  if(rg){if(rg[1].toLowerCase()===rg[2].toLowerCase()){N.style.bgMode='solid';N.style.solidBg=rg[1]}else{N.style.bgMode='paper';N.style.paperA=rg[1];N.style.paperB=rg[2]}N.style.shadow=/box-shadow/.test(rs)}
  else{N.style.bgMode='none'}
  if(colorOf(root))N.style.ink=colorOf(root);
  /* ---- 구분선 이후 칸들 ---- */
  var info=[],infoLayout='simple',infoTitle='INFO',logs=[],logsTitle='LOGS',endText='',foot='',comment='',cTitle='COMMENT',cAlign='left',showEnd=false,useIcons=false;
  for(var bi=1;bi<blocks.length;bi++){var b=blocks[bi],lab=divLabel(b);
    var dl=[].slice.call(b.querySelectorAll('div')).map(divLabel).filter(Boolean);
    if(lab&&!b.querySelector('details')&&!kids(b).some(e=>/padding:\s*0 2px/.test(st(e)))&&blocks[bi+1]&&!divLabel(blocks[bi+1])&&!/padding:\s*30px/.test(st(b))&&!b.querySelector('div[style*="max-width:540px"]')){
      // 정보칸
      infoTitle=lab;var ib=blocks[bi+1];bi++;readFont(ib,'infoFont');
      var zz=ib.querySelector('div[style*="max-width:680px"],div[style*="max-width:560px"]');
      if(zz&&kids(zz).some(function(e){return (/margin-top/.test(st(e))&&e.querySelector('div[style*="line-height:1.25"]'))||(/line-height:\s*1\.9/.test(st(e))&&e.querySelector('span[style*="font-weight:700"]'))})){
        infoLayout='zigzag';
        kids(zz).forEach(function(blk){
          var labDiv=blk.querySelector('div[style*="line-height:1.25"]');
          if(labDiv&&/margin-top/.test(st(blk))){
            var sps=labDiv.querySelectorAll('span'),k=txt(sps[sps.length-1]),r={k:k,v:'',sub:'',img:'',d:''};
            var tbl=labDiv.nextElementSibling,cells=kids(tbl);
            cells.forEach(function(c){var bgd=[].slice.call(c.querySelectorAll('div')).filter(function(x){return /url\(/.test(st(x))})[0];
              if(bgd&&!c.querySelector('div[style*="margin-top:6px"]')&&!c.querySelector('span[style*="font-size:18px"]')){
                var auto=/display:\s*inline-block/.test(st(c))&&/max-width\s*:/.test(st(c)),pm=st(c).match(/(?:^|;)\s*(?:max-)?width:\s*([\d.]+)%/);
                r.placement=auto?'auto':'manual';
                if(pm){if(auto)N.infoPct=+pm[1];else r.pct=+pm[1]}
                var w=px(st(bgd),'width')||px(st(bgd.parentNode),'max-width');keepMob('infoPhoto');var hh=px(st(bgd),'height'),pb=st(bgd).match(/padding-bottom:\s*([\d.]+)%/);
                if(w)N.infoPhoto=w;var ratio=pb?+pb[1]/100:(hh&&w?hh/w:4/3);var infoDim=importedShape(ratio);N.infoShape=infoDim.key;if(infoDim.ratio)N.infoRatio=infoDim.ratio;
                N.infoBorder=/border:\s*1px/.test(st(bgd));var cp=st(bgd).match(/\)\s*([\d.]+)%\s+([\d.]+)%\s*\/\s*([^;]+?)\s+no-repeat/);
                if(cp){var zm=cp[3].match(/([\d.]+)%/);r.crop={x:+cp[1],y:+cp[2],zoom:zm?Math.max(100,+zm[1]):100}}
                r.img=addImg(url(st(bgd)),(txt(c.parentNode.querySelector('span[style*="font-size:18px"]'))||k)+' 프로필')}
              else{var nm=c.querySelector('span[style*="font-size:18px"]'),sb=c.querySelector('span[style*="font-size:11.5px"]'),dd=c.querySelector('div[style*="margin-top:6px"]');
                if(nm)r.v=txt(nm);if(sb)r.sub=txt(sb);
                if(dd)r.d=readBody(dd,'info',dd.parentNode.style.textAlign||'left');
              }
            });
            info.push(r)}
          else{var sp=[].slice.call(blk.querySelectorAll('span'));for(var q=0;q<sp.length;q++){if(/font-weight:\s*700/.test(st(sp[q]))&&sp[q+1]){info.push({k:txt(sp[q]),v:txt(sp[q+1])});q++}}}
        })}
      else{[].forEach.call(ib.querySelectorAll('div[style*="display:table"]'),function(row){if(!/display:\s*table\s*;/.test(st(row)))return;var c=kids(row);if(c.length!==2)return;var s2=c[0].querySelectorAll('span');info.push({k:txt(s2[s2.length-1]),v:txt(c[1])})})}
      continue}
    // Only the outer log wrappers are entries. Folds inside the body belong to that entry.
    const entries=kids(b).flatMap(group=>kids(group).filter(node=>node.tagName==='DETAILS'&&(group.style.marginBottom==='8px'||node.querySelector(':scope > summary > span[style*="letter-spacing"]'))));
    if(entries.length){
      // 로그
      var lt=[].slice.call(b.children).map(divLabel).filter(Boolean)[0];if(lt)logsTitle=lt;
      entries.forEach(function(det){
        var w=det.parentNode,icon='';var prev=det.previousElementSibling;if(prev&&(/url\(/.test(st(prev))||/width:\s*46px/.test(st(prev)))){icon=url(st(prev));useIcons=true}
        var sm=det.querySelector('summary'),title='',date='';
        var titleLine=st(sm).match(/border-bottom:\s*[\d.]+px\s+(solid|dashed|dotted|double)/i);
        if(titleLine)N.style.titleRule=titleLine[1].toLowerCase();
        [].forEach.call(sm.querySelectorAll('span'),function(s){var ss=st(s);if(/float:\s*right/.test(ss))date=txt(s);else if(/font-size:\s*(2\d)px/.test(ss))title=txt(s)});
        if(!title&&!sm.querySelector('span[style*="font-size:22px"]'))title=txt(sm);
        var panel=[].slice.call(det.children).filter(function(e){return e.tagName==='DIV'})[0],box=panel&&panel.querySelector(':scope > div[style*="max-width"]')||panel,out=[];
        readFont(panel,'textFont');
        if(panel){var mw=box!==panel?px(st(box),'max-width'):null;N.style.measure=mw||720}
        var manuscript=readBody(box,'log','center');
        if(panel){var fz=px(st(panel),'font-size');if(fz){N.style.fs=fz;keepMob('style.fs')}var lh=st(panel).match(/line-height:\s*([\d.]+)/);if(lh)N.style.lh=Math.round(+lh[1]*10)}
        logs.push({title:title,date:date,icon:icon,body:manuscript})});
      continue}
    if(lab&&b.querySelector('div[style*="max-width:540px"],div[style*="padding:0 2px"]')&&!/padding:\s*30px/.test(st(b))){
      // 코멘트
      cTitle=lab;var cb=b.querySelector('div[style*="padding:0 2px"]')||b.querySelector('div[style*="max-width"]'),ca=st(cb).match(/text-align:\s*(left|center|right)/);if(ca)cAlign=ca[1];
      readFont(cb,'textFont');
      if(!logs.length)N.style.measure=px(st(cb),'max-width')||720;
      comment=readBody(cb,'comment',cAlign);continue}
    if(lab||dl.length||/padding:\s*30px/.test(st(b))){
      endText=lab||dl[0]||'';
      var fs=[].slice.call(b.querySelectorAll('span')).filter(function(s){return /font-size:\s*9px/.test(st(s))})[0];foot=fs?txt(fs):'';}
  }
  N.style.thinkC=N._think||autoThink(N.style);delete N.style.thinkOn;
  delete N._dlg;delete N._p;delete N._think;
  /* 결과에서 그냥 그림이었는데 바로 뒤가 대사·속마음이면, 다시 불러올 때 아이콘으로 묶이지 않게 :이미지 표시 */
  function keepPlain(t){if(!t)return t;var ls=t.split('\n');ls.forEach(function(L,k){
      if(/\u0001$/.test(L)){ls[k]=L.replace(/\u0001$/,'');return}
      var m=L.trim().match(/^\[IMG:([^\]]+)\]$/i);if(!m)return;var o=parseImgTag(m[1]);if(o.w||o.noCard)return;
      var n=k+1;while(n<ls.length&&!ls[n].trim())n++;if(n<ls.length&&/^[\u201c"\u2018']/.test(ls[n].trim())){o.noCard=true;ls[k]=mkImgTag(o)}});
    return ls.join('\n')}
  logs.forEach(function(l){l.body=keepPlain(l.body)});info.forEach(function(r){if(r.d)r.d=keepPlain(r.d)});comment=keepPlain(comment);
  var S2=Object.assign(D,{cover:N.cover,style:N.style,info:info,infoLayout:infoLayout,infoTitle:infoTitle,logs:logs,logsTitle:logsTitle,endText:endText,footText:foot,
    comment:comment,commentOn:!!comment,commentTitle:cTitle,commentAlign:cAlign,images:images,useIcons:useIcons,showEnd:showEnd,mobile:MOBI});
  ['infoPhoto','infoPct','infoShape','infoRatio','infoBorder','infoX','infoY','infoZoom'].forEach(function(k){if(N[k]!=null)S2[k]=N[k]});
  return S2}
function loadHtml(text){
  try{var d=htmlToState(text);S=d;migrate();save();renderAll();toast('HTML에서 불러왔어요 · 로그 '+S.logs.length+'개 · 이미지 '+S.images.length+'개');return true}
  catch(e){console.error(e);toast('HTML을 읽지 못했어요: '+(e&&e.message||e));return false}}
$('importFile').onchange=function(){
  var f=this.files[0];if(!f)return;var rd=new FileReader();
  rd.onload=function(){loadData(rd.result)};rd.readAsText(f);this.value='';
};
$('copyJson').onclick=function(){
  var txt=JSON.stringify({...S,logs:S.logs.map(row=>({...row,hidden:!!row.hidden}))},NOLIVE);
  function fb(){var ta=$('pasteJson');ta.value=txt;ta.focus();ta.select();var ok=false;try{ok=window.document.execCommand('copy')}catch(e){}toast(ok?'백업 내용을 복사했습니다':'아래 칸의 내용을 직접 복사해 주세요')}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(function(){toast('백업 내용을 복사했습니다')},fb);else fb();
};
$('pasteLoad').onclick=function(){
  var v=$('pasteJson').value.trim();if(!v){toast('붙여넣은 내용이 없습니다');return}
  var isHtml=v.charAt(0)==='<';
  if(!isHtml){
    try {
      const data=PMWorkshop.parse(v);
      if(importAll && ['GIM-ALL','log-studio-preset-maker'].includes(data?.format)){
        importAll(data);$('pasteJson').value='';return;
      }
    } catch(error){toast(error.message||'올바른 JSON을 확인해 주세요.');return;}
  }
  ask((isHtml?'붙여넣은 HTML을 편집 상태로 바꿔서 불러올까요? ':'붙여넣은 내용으로 ')+'지금 작업이 바뀝니다.',function(){if(isHtml?loadHtml(v):loadData(v))$('pasteJson').value=''});
};
$('resetBtn').onclick=function(){ask('지금 내용을 지우고 예시로 되돌릴까요?',function(){S=defaults();PMEditions.configure(S,edition,true);save();renderAll()})};

/* ---------- hex code inputs next to colour pickers ---------- */
function normHex(v){v=String(v||'').trim().replace(/^#/,'');if(/^[0-9a-f]{3}$/i.test(v))v=v.replace(/./g,'$&$&');return /^[0-9a-f]{6}$/i.test(v)?'#'+v.toLowerCase():null}
document.querySelectorAll('input[type=color][data-k]').forEach(function(c){
  var hx=window.document.createElement('input');hx.type='text';hx.className='hex';hx.maxLength=7;hx.placeholder='#RRGGBB';hx.setAttribute('aria-label',(c.getAttribute('aria-label')||'색상')+' 코드');
  c.insertAdjacentElement('afterend',hx);
  hx.oninput=function(){var h=normHex(this.value);this.classList.toggle('bad',!h&&this.value.trim()!=='');if(h){c.value=h;c.dispatchEvent(new Event('input'))}};
  hx.onblur=function(){this.value=c.value.toUpperCase();this.classList.remove('bad')};
  hx.onpaste=function(){var self=this;setTimeout(function(){self.oninput()},0)};
});

   if(mode==='defaults')return S;
   if(mode==='publish')return generate(false,true);
   if(mode==='output'||mode==='rich')return generate(false);if(mode==='plus')return generate(true);
   initFormat();
   renderAll();
   return {output(allowEmbed){const html=generate(false,allowEmbed);$('warn').textContent=[...new Set(warnings)].join('\n');return html}};
 }
 const blank=()=>editor(document.createElement('div'),null,null,'defaults');
 const active=new WeakMap();
 function sync(log,s){
   log.simpleLog=s;
   log.title=s.cover.title;
   const prior=new Map(log.scenes.map(x=>[x.id,x]));
   log.scenes=s.logs.map(row=>{
     const old=prior.get(row.pmScene);
     const id=old?.id||PM.uid();
     row.pmScene=id;
     const hidden=!!(row.hidden ?? old?.hidden);
     if(hidden)row.hidden=true;else delete row.hidden;
     return {...old,id,title:row.title||'',body:row.body||'',hidden};
   });
   if(!log.scenes.length)log.scenes.push({id:PM.uid(),title:'',body:'',hidden:false});
   if(!log.scenes.some(x=>x.id===log.primarySceneId))log.primarySceneId=log.scenes[0].id;
 }
 function initialize(log){
   log.subtitle='';const s=blank();PMEditions.configure(s,log.preset.edition,true);sync(log,s);
 }
 function enter(log,preset=log.preset){
   const before=log.simpleLog;
   const s=before||blank();
   if(!before){s.info=[];s.cover.lines='';s.cover.markL=s.cover.markR='';s.cover.img=log.image?.src||'';}
   PMEditions.configure(s,preset.edition);
   s.cover.title=log.title;
   const old=new Map(s.logs.map(row=>[row.pmScene,row]));
   if(!before||s.logs.length||log.scenes.length!==1||log.scenes[0].body||log.scenes[0].title)s.logs=log.scenes.map(x=>({...old.get(x.id),pmScene:x.id,title:x.title||'',body:x.body||''}));
   log.simpleLog=s;
 }
 // Older projects keep visibility only in the shared scene records.
 function withVisibility(log){
   // Apply shared visibility in the view. Rendering and opening are not manuscript edits.
   const stored=log.simpleLog;
   const scenes=new Map(log.scenes.map(scene=>[scene.id,scene]));
   const logs=stored.logs.map(row=>{
     const scene=scenes.get(row.pmScene);
     return scene ? {...row,hidden:!!scene.hidden} : row;
   });
   return {...stored,cover:{...stored.cover,title:log.title},logs};
 }
 function leave(log){active.delete(log)}
 function mount(host,log,dirty,mobile,importAll){
   host.toggleAttribute('preview',mobile);
   if(!log.simpleLog)enter(log);
   const controller=editor(host,withVisibility(log),s=>{sync(log,s);dirty()},'',log.preset.edition,importAll,()=>PlusRender.clean(PlusRender.main(log,true)));
   active.set(log,controller);
 }
 function output(log,allowEmbed=false){
   if(active.has(log))return active.get(log).output(allowEmbed);
   return editor(document.createElement('div'),withVisibility(log),null,allowEmbed?'publish':'output',log.preset.edition);
 }
 function forPreview(log){return editor(document.createElement('div'),withVisibility(log),null,'plus',log.preset.edition)}
 function rich(log){return editor(document.createElement('div'),withVisibility(log),null,'rich',log.preset.edition)}
 function normalize(s){return editor(document.createElement('div'),s,null,'defaults')}
 return {preset,initialize,mount,enter,leave,output,forPreview,rich,normalize,sync,blank,paintIcon};
})();
