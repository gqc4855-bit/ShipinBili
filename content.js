(() => {
'use strict';
const esc=s=>String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 coin:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 7h10m-5 0v11m-4-3v-5h8v5h-1',
 star:'m12 2 3.1 6.4 7 1-5.1 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5.1-5 7-1Z',
 chat:'M6 4h12q3 0 3 3v9q0 3-3 3h-6l-5 3v-3H6q-3 0-3-3V7q0-3 3-3M8 10h8M8 14h5',
 external:'M14 3h7v7m0-7L10 14m0-10H4v16h16v-6',
 wave:'M3 10v4M7.5 6v12M12 3v18M16.5 6v12M21 10v4',
 close:'m6 6 12 12m0-12L6 18', plus:'M4 12h16M12 4v16',check:'m4 12 5 5 11-11',go:'M4 12h16m-7-7 7 7-7 7',
 more:'M7 10v11H3V10h4Zm0 0 4-4 1.5-4c3 0 3.5 2 2 7H19c2 0 2.6 1.4 2 3.6l-1.5 6C19 20 18 21 16 21H7',
 less:'M17 14V3h4v11h-4Zm0 0-4 4-1.5 4c-3 0-3.5-2-2-7H5c-2 0-2.6-1.4-2-3.6l1.5-6C5 4 6 3 8 3h9',
 edit:'m15 5 4 4M4 20l5-1L21 7l-4-4L5 15z',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
 undo:'M4 4v6h6M4 10c5-9 17-6 17 3 0 7-9 10-14 5',
 play:'M6 4v16l14-8z',volume:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5'};
const icon=(id,size=18)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(id==='wave'?2.6:1.8)+'"><path d="'+paths[id]+'"/></svg>';
const PANEL_MIN=390,PANEL_VW=34,PANEL_MAX=550;
const panelWidth='clamp('+PANEL_MIN+'px,'+PANEL_VW+'vw,'+PANEL_MAX+'px)';
const host=document.createElement('div');
const ui=host.attachShadow({mode:'closed'});
ui.innerHTML=`<style>
:host{all:initial!important}*{box-sizing:border-box}
button,a{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:none;background:#ffffff16;color:#fff;font:500 14px/1.4 system-ui;text-decoration:none;padding:0 15px;height:36px;border-radius:20px;cursor:pointer;white-space:nowrap}
button:hover,a:hover{background:#ffffff30}button:disabled{opacity:.35}
#launch{position:fixed;bottom:8vh;right:20px;background:#161921ee;box-shadow:0 3px 18px #0003;z-index:2147483646}
svg{color:#fb7299}
dialog{--rail:${panelWidth};scrollbar-width:none!important;scrollbar-gutter:auto!important;background:#08090c;color:white;position:fixed;inset:0;margin:0;border:0;padding:0;width:100vw;height:100dvh;max-width:none;max-height:none;overflow:hidden;font:14px system-ui;overscroll-behavior:none}
dialog::backdrop{background:black}
header,footer{display:flex;align-items:center;gap:10px;padding:0 20px;position:absolute;width:100%;height:56px;z-index:2;background:#101217}
header{top:0}footer{bottom:0}b{font-size:17px}small{color:#a8afb9;font-size:13px;white-space:nowrap}
.name{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
main{position:absolute;inset:0;overflow:hidden}
section,iframe,img{position:absolute;inset:0;width:100%;height:100%;border:none;background:black;object-fit:contain}
section{display:grid;place-items:center}section>img{opacity:.45}
output{position:relative;background:#171a21dd;padding:12px 18px;border-radius:15px}
header{justify-content:flex-end}button[aria-pressed=true]{color:#fb7299;background:#572536}
@media(max-width:740px){small,b{display:none}header,footer{padding:0 6px;gap:4px}button,a{padding:0 9px;font-size:12px}}
header,footer,.meta{pointer-events:none;transition:opacity .2s;text-shadow:0 1px 5px #000}
header{height:68px;padding:0 26px;background:linear-gradient(#000c,#0005)}header:after{content:"";position:absolute;inset:100% 0 auto;height:120px;background:linear-gradient(#0005,transparent);pointer-events:none}
header button,footer .rail>*,.owner{pointer-events:auto}
header button,footer .rail>*{background:#15181ebd;border:1px solid #ffffff29;backdrop-filter:blur(14px)}
header button:hover,footer .rail>*:hover{background:#363c46ef}
small{color:white}.meta{position:absolute;left:20px;top:12px;padding:5px 20px 8px 9px;background:rgba(0,0,0,.15);border-radius:10px;width:max-content;max-width:min(calc(66.6667vw - 9px),calc(100vw - 290px));font-size:16px;line-height:1.6;font-weight:550;z-index:2}
.owner{padding:0;background:none;color:#ff9dbb;font-size:17px;font-weight:650;height:auto}
.name{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
footer{background:none;bottom:102px;justify-content:center;gap:8px;height:auto}
footer svg,aside svg{color:inherit}footer button[aria-pressed=true]{background:#103b34ec;color:#ff85ac}
.quiet :is(header,footer,.meta){opacity:0!important;visibility:hidden;pointer-events:none}
aside,#notice{position:absolute;z-index:5;color:white;background:#161a21f5;box-shadow:0 8px 50px #0006;border:1px solid #ffffff20;border-radius:18px;padding:18px;backdrop-filter:blur(20px)}
aside{bottom:150px;left:50%;transform:translateX(-50%);width:min(380px,94%);max-height:calc(100% - 160px);display:flex;flex-direction:column;gap:14px}
aside[data-kind=comments]{right:16px;top:70px;bottom:150px;left:auto;transform:none}
[hidden]{display:none!important}
.paneltop,#form{display:flex;gap:8px;align-items:center}.paneltop{justify-content:space-between}#form:empty{display:none}
#heading{display:block}#body{overflow:auto;overscroll-behavior:contain;line-height:1.6;overflow-wrap:anywhere;flex:1 1 auto;min-height:0}
#body label{display:flex;align-items:center;gap:10px;cursor:pointer;padding:9px}input{accent-color:#fb7299}
#body p{margin:0 0 12px;padding-bottom:12px;border-bottom:1px solid #ffffff14;white-space:pre-wrap}
#body strong{display:block;color:#ffa6c0;font-size:13px}
textarea{flex:1;min-width:0;background:#ffffff10;resize:vertical;border:1px solid #ffffff28;border-radius:8px;padding:10px;color:white;font:inherit}
#form button{background:#fb7299;color:#270815;font-weight:650}
#notice{left:50%;transform:translateX(-50%);bottom:28%;pointer-events:none;z-index:7;padding:10px 18px}
@media(max-width:720px){footer{gap:3px}footer .rail>*{padding:0 7px;gap:3px}.meta{left:14px;top:10px}header{padding:0 12px}}
@media(max-width:490px){footer .rail>*{padding:0}}
@media(max-height:520px){footer{bottom:76px}aside,aside[data-kind=comments]{bottom:10px;top:12px;max-height:none}}
.meta{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:start;column-gap:12px;backdrop-filter:none;box-shadow:none;text-shadow:none}
.owner{display:contents}.owner span,.name,.owner{text-shadow:none!important}.owner span{grid-column:2;grid-row:1;justify-self:start;line-height:1.1;pointer-events:auto}
.owner img{position:static;opacity:0!important;grid-row:1/3;width:46px;height:46px;border-radius:50%;pointer-events:auto;object-fit:cover;background:#fff}
.owner img[data-loaded]{opacity:1!important}
.name{grid-column:2;grid-row:2;font-size:20px;line-height:1.32;margin-top:4px;line-break:anywhere;text-indent:0;font-weight:400}
header{background:none;text-shadow:0 1px 5px black,0 0 10px black}
header:after{display:none}
header,footer,.meta{transition:none}
footer{bottom:var(--sp-bottom,0px);height:50px;width:100%;display:flex;justify-content:flex-start;gap:clamp(5px,1vw,14px);padding:0 clamp(8px,1.6vw,24px);background:linear-gradient(#0008,#000b)}
footer .rail>*{flex:none;width:36px;height:36px;border-radius:50%;padding:0;background:#20232bd9;backdrop-filter:none;border:1px solid #ffffff33;transition:background .15s,color .15s}

footer svg{width:19px;height:19px;display:block}
footer .rail>*:focus-visible{outline:2px solid #ff9dbb}
@media(max-width:360px){footer .rail>*{width:30px;height:30px}}
footer button[aria-pressed=true]{background:#fb7299;color:white;border-color:#fb7299}
footer .rail>*:hover{background:#5b3544;color:#ffb5cc;border-color:#fb7299}
@media(max-width:540px){footer .rail>*{font-size:12px;gap:3px}.owner img{width:34px;height:34px}.meta{max-width:94%;top:58px}}
@media(max-height:500px){.meta{font-size:12px}.name{-webkit-line-clamp:1}}
.sp-fade-in :is(header,footer,.meta){animation:spFadeIn .2s ease-in-out both!important}
.sp-fade-out :is(header,footer,.meta){animation:spFadeOut .2s ease-in-out both!important}
@keyframes spFadeIn{from{opacity:0}to{opacity:1}}
@keyframes spFadeOut{from{opacity:1}to{opacity:0}}
@media(prefers-reduced-motion:reduce){.sp-fade-in :is(header,footer,.meta),.sp-fade-out :is(header,footer,.meta){animation-duration:0s!important}}
.quiet :is(header,footer,.meta) *{pointer-events:none!important}
.viewing-photo :is(header,footer,.meta,#fold,#notice){display:none!important}

#fold{position:absolute;right:42px;top:28px;z-index:6;height:37px;width:37px;border-radius:50%;padding:0;background:#24252bde;font:29px/1 Arial}
.with-comments header,.with-comments .rail.right{translate:calc(-1 * var(--rail)) 0;transition:translate .2s ease-out}
.with-comments #fold{animation:spFold .2s ease-out both}
@keyframes spFold{from{transform:translateX(var(--rail))}to{transform:none}}
@media(prefers-reduced-motion:reduce){.with-comments header,.with-comments .rail.right{transition:none!important}.with-comments #fold{animation:none!important}}
.with-comments .meta{max-width:min(calc(66.6667vw - 9px),calc(100% - var(--rail) - 290px))}
@media(max-width:1120px){.with-comments header small{display:none}.with-comments footer .rail>*{font-size:12px;gap:4px}}
@media(max-width:940px){.with-comments header b{display:none}.with-comments header{padding:0 8px;gap:5px}.with-comments header button{padding:0 9px}}
@media(max-width:810px){.with-comments header,.with-comments footer,.with-comments .meta{visibility:hidden;pointer-events:none}.with-comments :is(header,footer,.meta) *{pointer-events:none}}
footer{position:absolute;top:50%;bottom:auto;left:0;height:0;display:block;padding:0;background:none;pointer-events:none}
footer .rail{position:absolute;top:0;transform:translateY(-50%);display:flex;flex-direction:column;align-items:center;pointer-events:none;--edge:10px}
.rail.left{left:var(--edge);gap:18px;--circle:51px;--glyph:28px}
.rail.right{right:calc(var(--edge) + 2px);gap:clamp(5px,1.6vh,16px);--circle:55px;--glyph:29px}
footer .rail>*{display:grid;place-items:center;pointer-events:auto;background:none!important;border:0;box-shadow:none;width:auto;height:auto;padding:3px;line-height:1}
footer .rail.right>*{width:max(52px,calc(var(--circle) + 5px));padding:2px}
footer .rail span{display:grid;place-items:center;border:1px solid #ffffff42;border-radius:50%;background:#14161ec2;box-shadow:0 2px 9px #0003;width:var(--circle);height:var(--circle);position:relative;transition:background-color .08s,color .08s,transform .1s ease-out;will-change:transform}
footer .rail button[aria-pressed=true] span{background:#fb7299;color:white}
footer .rail>*:hover span{background:#5b3544;color:#ffb5cc;transform:scale(1.05)}
footer .rail.left>*:hover span{transform:scale(1.06)}
footer .rail>*:active span,footer .rail.left>*:active span{transform:scale(.9);background:#fb7299;color:white;transition:none}
footer .rail button[aria-busy=true] span::after{content:"";position:absolute;inset:-3px;border:2px solid #fb7299;border-top-color:transparent;border-radius:50%;animation:spPending .7s linear infinite;pointer-events:none}
@keyframes spPending{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){footer .rail button[aria-busy=true] span::after{animation:none}}
header button:active,#form button:active,#fold:active{filter:brightness(1.4);transition:none}
footer .rail svg{display:block;width:var(--glyph);height:var(--glyph)}
.quiet footer .rail>*{pointer-events:none}
@media(max-width:720px){footer .rail:is(.left,.right){--circle:45px}.rail.right{gap:11px}}
@media(width < 600px){footer .rail{--edge:4px}}
@media(max-width:540px){.rail.left{gap:13px}}
@media(max-height:560px){footer .rail:is(.left,.right){--circle:42px;gap:3px}}
@media(max-width:810px){.with-comments footer .rail>*{pointer-events:none}}
</style>
<button id="launch" title="打开B站抖音版">${icon('wave')}刷视频</button>
<dialog aria-label="B站抖音版推荐流"><header>
<button id="auto">自动连播</button><button id="full" title="全屏">${icon('expand')}</button><button id="exit" title="退出B站抖音版">${icon('close')}</button></header>
<main></main><button id="fold" hidden aria-label="收起评论" title="收起评论">×</button>
<footer><div class="rail left">
<button id="like" title="点赞" aria-label="点赞"><span>${icon('more')}</span></button>
<button id="dislike" title="不感兴趣 · 跳过这条视频" aria-label="不感兴趣并跳过"><span>${icon('less')}</span></button>
<button id="coin" title="投币" aria-label="投币"><span>${icon('coin')}</span></button>
<button id="fav" title="收藏" aria-label="收藏"><span>${icon('star')}</span></button>
</div><div class="rail right"><button id="comments" title="评论" aria-label="评论"><span>${icon('chat')}</span></button>
<a target="_blank" rel="noopener" id="link" title="打开原视频" aria-label="原视频"><span>${icon('external')}</span></a>
</div></footer>
<aside hidden><div class="paneltop"><b id="heading"></b><button id="cancel" aria-label="关闭面板">${icon('close')}</button></div><div id="body"></div><div id="form"></div></aside>
<div role="status" id="notice" hidden></div>
</dialog>`;
const $=id=>ui.getElementById(id), dlg=ui.querySelector('dialog'),stage=ui.querySelector('main');
const list=[];
let idx=-1,current,loading,busy=false,session=0,fade,paused=[],auto=false,lastWheel=-Infinity,delta=0,locked=false;
const panel=ui.querySelector('aside'),body=$('body'),form=$('form'),notice=$('notice');
let outside=false,toastTimer,revision=0,lastMouse=0,leaveTimer=0;
function sleep(){
  if(outside||panel.hidden&&!current?.frame.contentDocument?.activeElement?.closest?.('.bpx-player-sending-area'))syncRest(true)
}
function enter(e){
  clearTimeout(leaveTimer);leaveTimer=0;
  if(e?.type==='pointermove'&&!outside&&performance.now()-lastMouse<70)return;
  lastMouse=performance.now();outside=false;wake()
}
function wake(){
  clearTimeout(fade);
  if(discuss||current?.scrubbing){syncRest(false);return}
  if(outside){sleep();return}
  syncRest(false);fade=setTimeout(sleep,5000)
}
function toast(text){
  clearTimeout(toastTimer);notice.textContent=text;notice.hidden=false;
  toastTimer=setTimeout(()=>notice.hidden=true,3200)
}
function dismiss(){
  revision++;panel.hidden=true;body.replaceChildren();form.replaceChildren();wake()
}
$('cancel').onclick=dismiss;
ui.addEventListener('click',e=>{if(e.detail)e.target.closest('button,a')?.blur()});
ui.addEventListener('focusin',wake);
function popup(kind,title){
  dismiss();panel.dataset.kind=kind;panel.hidden=false;$('heading').textContent=title;
  body.scrollTop=0;return revision
}
function el(tag,text,parent){
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node
}
function cookie(k){return document.cookie.split('; ').find(x=>x.startsWith(k+'='))?.slice(k.length+1)}
async function api(path,params,post=false,signed=false){
  const data=signed&&!post?await BiliFeed.sign(params):params;
  if(post&&signed)path+='?'+new URLSearchParams(await BiliFeed.sign({}));
  const options={credentials:'include',signal:AbortSignal.timeout(11000)};
  if(post){
    const csrf=cookie('bili_jct');if(!csrf)throw Error('请先登录 B 站');
    options.method='POST';options.body=new URLSearchParams({...data,csrf});
  }else path+='?'+new URLSearchParams(data);
  const res=await fetch('https://api.bilibili.com/x/'+path,options);
  if(!res.ok)throw Error('请求失败 '+res.status);
  const json=await res.json();
  if(json.code!==0)throw Error(json.code===-101?'请先登录 B 站':json.message||'操作失败 '+json.code);
  return json.data
}
function mark(id,value){$(id).setAttribute('aria-pressed',String(!!value))}
// Each slide keeps its own caption and avatar, including while sliding out.
function setAvatar(img,src){
  if(img.dataset.source===src)return;
  img.dataset.source=src;delete img.dataset.loaded;
  // Request an appropriately sized Bilibili thumbnail. Fall back to the source on failure.
  if(/^https:\/\/i[0-9]+\.hdslb\.com\/bfs\/face\/[^@?]+\.(?:png|jpe?g|webp)$/i.test(src)){
    img.onerror=()=>{img.onerror=null;img.src=src};
    img.src=src+'@100w_100h_1c.webp'
  }else img.src=src
}
function slideCaption(box,i){
  const existing=box.querySelector('.owner img');
  if(existing)return existing;
  const meta=el('div','',box);meta.className='meta';
  const owner=el('a','',meta);owner.className='owner';
  owner.target='_blank';owner.rel='noopener';
  const avatar=new Image();avatar.decoding='async';avatar.alt='';
  avatar.onload=()=>{avatar.dataset.loaded=''};
  const src=String(i.owner?.face||i.owner?.avatar||'').replace(/^http:/,'https:');
  if(/^https:\/\/([\w-]+\.)*hdslb\.com\//.test(src))setAvatar(avatar,src);
  owner.append(avatar);el('span',i.owner?.name?'@'+i.owner.name:'',owner);
  if(+i.owner?.mid)owner.href='https://space.bilibili.com/'+Number(i.owner.mid);
  el('div',i.title,meta).className='name';
  return avatar
}
function setBusy(s,id,busy){
  const item=s.item;
  if(busy)(item.pending??=new Set()).add(id);
  else item.pending?.delete(id);
  if(current?.item===item)$(id).setAttribute('aria-busy',String(busy))
}
// A response may arrive after sliding away and back. Never update a different video.
function relationCache(item){
  const account=cookie('DedeUserID')||'';
  if(item.reaction?.account!==account)item.reaction={account,values:{},changes:{},at:0,promise:null};
  return item.reaction
}
function requestRelation(item){
  if(!cookie('bili_jct'))return Promise.resolve();
  const cache=relationCache(item);
  if(cache.promise)return cache.promise;
  if(cache.at&&performance.now()-cache.at<30000)return Promise.resolve(cache.values);
  const changes={...cache.changes};
  cache.promise=api('web-interface/archive/relation',{bvid:item.bvid}).then(r=>{
    if(item.reaction!==cache)return;
    const values={like:!!r.like,coin:Number(r.coin)||0,fav:!!r.favorite};
    for(const [id,value] of Object.entries(values))if(cache.changes[id]===changes[id])cache.values[id]=value;
    cache.at=performance.now();
    return cache.values
  }).catch(()=>undefined).finally(()=>cache.promise=null);
  return cache.promise
}
function setReaction(s,id,value,edited=false){
  if(s.account!==(cookie('DedeUserID')||''))return;
  if(edited){s.edited.add(id);const cache=relationCache(s.item);cache.changes[id]=(cache.changes[id]||0)+1;cache.values[id]=value}
  s[id]=value;
  if(current?.item!==s.item)return;
  if(edited)current.edited.add(id);
  current[id]=value;
  mark(id,value)
}
function initActions(s){
  const i=s.item;
  const cache=relationCache(i);
  s.aid=Number(i.aid||i.id);s.edited=new Set();s.account=cache.account;
  for(const id of ['like','dislike','coin','fav','comments']){
    $(id).setAttribute('aria-busy',String(!!i.pending?.has(id)));
    if(id in cache.values)s[id]=cache.values[id];
    mark(id,id==='dislike'?i.dismissed:!!s[id])
  }
  if(!cookie('bili_jct'))return;
  s.relation=requestRelation(i).then(r=>{
    if(r&&current===s)for(const id of ['like','coin','fav']){
      if(!s.edited.has(id)&&id in r)setReaction(s,id,r[id])
    }
    return r
  })
}
async function toggleLike(s){
  setBusy(s,'like',true);
  const token=session,account=cookie('DedeUserID');
  let before;
  try{
    if(s.like===undefined){
      // Keep an early click tied to the original video even if the user scrolls on.
      const relation=await s.relation;
      if(token!==session||cookie('DedeUserID')!==account)return;
      if(relation&&'like' in relation)s.like=!!relation.like;
      else{
        const result=await api('web-interface/archive/has/like',{bvid:s.id});
        if(token!==session||cookie('DedeUserID')!==account)return;
        s.like=Number(result)===1
      }
    }
    before=s.like;
    setReaction(s,'like',!before,true);
    await api('web-interface/archive/like',{bvid:s.id,like:before?2:1},true);
    if(current!==s&&current?.item===s.item)setReaction(s,'like',!before,true);
    if(current?.item===s.item)toast(before?'已取消点赞':'已点赞')
  }catch(e){
    if(before!==undefined)setReaction(s,'like',before,true);
    if(current?.item===s.item)toast(e.message)
  }finally{setBusy(s,'like',false)}
}
let lastSkip=-Infinity;
async function skipVideo(s){
  const now=performance.now();
  if(now-lastSkip<320||busy)return;
  lastSkip=now;
  const item=s.item,token=session,aid=s.aid;
  const loggedIn=!!cookie('bili_jct');
  const send=loggedIn&&aid&&!item.dismissed&&!item.pending?.has('dislike');
  if(send)setBusy(s,'dislike',true);
  // Start the slide in this click handler. The server response never drives navigation.
  const switched=move(1);
  if(!send){
    await switched;
    if(token===session&&current!==s&&!item.dismissed&&(!loggedIn||!aid))
      toast(loggedIn?'已跳过，缺少视频编号，未发送反馈':'已跳过，登录后才能向 B 站反馈');
    return
  }
  try{
    await api('web-interface/feedback/dislike',{app_id:100,platform:5,from_spmid:'',spmid:'333.1007.0.0',goto:'av',id:aid,mid:item.owner?.mid||0,track_id:item.track_id||'',feedback_page:1,reason_id:1},true,true);
    item.dismissed=true;
    if(current?.item===item)mark('dislike',true)
  }catch(e){
    await switched;
    if(token===session&&dlg.open)toast((current?.item===item?'':'已跳过，')+'“不感兴趣”反馈未确认，'+e.message)
  }finally{setBusy(s,'dislike',false)}
}
async function action(id){
  const s=current;if(!s)return;
  if(!panel.hidden&&panel.dataset.kind===id){dismiss();return}
  if(id!=='dislike'&&s.item.pending?.has(id))return;
  if(!panel.hidden)dismiss();
  wake();
  if(id==='comments'){comments(!discuss);return}
  if(id==='dislike')return skipVideo(s);
  if(!cookie('bili_jct')){toast('请先登录 B 站，再进行操作');return}
  if(id==='like')return toggleLike(s);
  const aid=s.aid;
  const token=popup(id,id==='coin'?'给这条视频投币':'选择收藏夹');
  try{
    if(id==='coin'){
      if(s.coin===undefined){
        body.textContent='正在读取投币状态…';
        await s.relation;
        if(token!==revision||current!==s)return
      }
      body.textContent='投币后无法撤回。请选择要投入的硬币数量。';
      for(const n of [1,2]){
        if(n+(s.coin||0)>2)continue;
        confirmButton(s,'确认投 '+n+' 枚',async()=>{
          await api('web-interface/coin/add',{bvid:s.id,multiply:n,select_like:0},true);
          setReaction(s,'coin',(s.coin||0)+n,true);
          return '已投入 '+n+' 枚硬币'
        })
      }
      if(!form.children.length)body.textContent='该视频已投满 2 枚硬币。'
    }
    if(id==='fav'){
      if(!aid)throw Error('未获取到视频编号，请在原视频操作');
      body.textContent='读取收藏夹…';
      const r=await api('v3/fav/folder/created/list-all',{up_mid:cookie('DedeUserID'),type:2,rid:aid});
      if(token!==revision||current!==s)return;
      body.textContent='';
      const boxes=(r.list||[]).map(folder=>{
        const label=el('label','',body),box=el('input','',label);box.type='checkbox';box.value=folder.id;
        box.defaultChecked=Number(folder.fav_state)===1;box.checked=box.defaultChecked;
        label.append(document.createTextNode(folder.title));return box
      });
      if(!boxes.length){body.textContent='没有可用收藏夹，请先在 B 站创建。';return}
      confirmButton(s,'保存收藏',async()=>{
        const changes=boxes.filter(b=>b.checked!==b.defaultChecked);
        if(!changes.length)return '收藏未更改';
        const ids=v=>changes.filter(b=>b.checked===v).map(b=>b.value).join(',');
        const selected=boxes.some(b=>b.checked);
        await api('v3/fav/resource/deal',{rid:aid,type:2,add_media_ids:ids(true),del_media_ids:ids(false)},true);
        setReaction(s,'fav',selected,true);
        return selected?'收藏已更新':'已取消收藏'
      })
    }
  }catch(e){if(current===s&&token===revision){body.textContent=e.message;toast(e.message)}}
}
function confirmButton(s,label,fn){
  const token=revision,id=panel.dataset.kind,b=el('button',label,form);
  b.onclick=async()=>{
    if(token!==revision||current!==s||s.item.pending?.has(id))return;
    setBusy(s,id,true);b.textContent='提交中…';
    const controls=[...panel.querySelectorAll('input,textarea,#form button')];
    controls.forEach(n=>n.disabled=true);
    try{
      const result=await fn();
      if(current!==s||token!==revision)return;
      dismiss();toast(result)
    }catch(e){if(current===s)toast(e.message+'，请核对后再试')}
    finally{setBusy(s,id,false);b.textContent=label;controls.forEach(n=>n.disabled=false)}
  }
}

let discuss=false;
const pool=new Map(), START_SECONDS=4, BURST_MS=8000, RETAIN_MS=10000;
const mediaSelector='.bpx-player-video-wrap video,#bilibili-player video,.bpx-player-container video';
function ahead(v,at){
  if(!v)return 0;
  const ranges=v.buffered;
  for(let j=0;j<ranges.length;j++){
    if(ranges.start(j)<=at+.15&&ranges.end(j)>at)return ranges.end(j)-at;
  }
  return 0
}
function disposeFrame(f,box){
  f.contentDocument?.dispatchEvent(new Event('shipin:dispose'));
  box.remove()
}
function release(entry,remove=true){
  pool.delete(entry.n);
  clearTimeout(entry.probe);clearTimeout(entry.hide);clearTimeout(entry.expiry);
  entry.events.abort();
  if(remove)disposeFrame(entry.f,entry.box)
}
function clearPool(){
  for(const entry of pool.values())release(entry)
}
function depth(){
  const net=navigator.connection;
  if(document.hidden||net?.saveData||/2g/.test(net?.effectiveType))return 0;
  if(!current?.fast||net?.effectiveType==='3g'||navigator.deviceMemory<=2)return 1;
  return 2
}
function trimPool(center){
  const end=center+depth();
  for(const entry of pool.values()){
    if(entry.n<center-1||entry.n>end||document.hidden)release(entry)
  }
}
function playerOf(d,v){
  return v?.closest('#bilibili-player')||v?.closest('.bpx-player-container')||d?.querySelector('#bilibili-player,.bpx-player-container')
}
function cacheComments(d){
  const node=d.querySelector('#commentapp, #comment, bili-comments');
  if(!node)return null;
  if(!node.hasAttribute('data-sp-comment-cache')){
    for(let p=node.parentElement;p;p=p.parentElement)p.dataset.spPath='';
    node.dataset.spCommentCache='';node.inert=true;node.setAttribute('aria-hidden','true');
  }
  return node
}
function preparePlayer(d,player,warm=false){
  if(!d?.head||!player)return false;
  const style=d.querySelector('style[data-sp-layout]')||d.createElement('style');
  if(!style.isConnected){style.dataset.spLayout='';
  style.textContent=`html,body{overflow:hidden!important;background:black!important}
html:root,html:root body{scrollbar-width:none!important;scrollbar-gutter:auto!important}
html:root::-webkit-scrollbar,html:root body::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}
[data-sp-root]{--sp-panel:${panelWidth};--brand_blue:#fb7299;--brand_blue_hover:#ff93b1;--bpx-primary-color:#fb7299}
[data-sp-root] :is(.bpx-player-progress-schedule-current,.bpx-player-progress-current,.bpx-player-progress-schedule-current-wrap .bpx-player-progress-schedule-current){background-color:#fb7299!important}
[data-sp-root] .bpx-player-sending-bar::before,[data-sp-root] .bpx-player-dm-root::before,[data-sp-root] .bpx-player-sending-area::before{border:0!important}
body *:not([data-sp-path]):not([data-sp-root]):not([data-sp-root] *):not([data-sp-comment-cache]):not([data-sp-comment-cache] *):not(.pswp,.pswp *){visibility:hidden!important;pointer-events:none!important}
body .pswp{display:none!important}
body:has([data-sp-discuss]) .pswp.pswp--open{display:block!important;position:fixed!important;inset:0!important;visibility:visible!important;pointer-events:auto!important;z-index:2147483647!important}
[data-sp-path]{transform:none!important;filter:none!important;contain:none!important;overflow:visible!important;clip-path:none!important;opacity:1!important;isolation:auto!important}
[data-sp-root]{visibility:visible!important;position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;z-index:2147483646!important;background:black!important;transition:none!important}
[data-sp-root] :is(.bpx-player-container,.bpx-player-primary-area,.bpx-player-video-area){height:100%!important;width:100%!important;max-height:none!important}
[data-sp-root] .bpx-player-container{position:relative!important;inset:0!important;margin:0!important;max-width:none!important}
[data-sp-root] :is(.bpx-player-video-info,.bpx-player-video-info-online){display:none!important}
/* Size the native player once. Only the picture moves between the two contain rectangles. */
@media(min-width:811px){
  [data-sp-root][data-sp-comment-open]{width:calc(100vw - var(--sp-panel))!important}
}
@media(min-width:811px) and (prefers-reduced-motion:no-preference){
  [data-sp-comment-open] .bpx-player-video-area{animation:spUnclip .2s ease-out}
  [data-sp-comment-open] video{animation:spPicture .2s ease-out}
  [data-sp-comment-open] .bpx-player-control-bottom-right{animation:spButtons .2s ease-out}
}
@keyframes spUnclip{from,to{overflow:visible}}
@keyframes spPicture{from{translate:calc(var(--sp-panel) / 2) 0;scale:var(--sp-zoom,1)}to{translate:0 0;scale:1}}
@keyframes spButtons{from{translate:var(--sp-panel) 0}to{translate:0 0}}
/* Only the native draggable timeline is visible. */
[data-sp-root] .bpx-player-shadow-progress-area{display:none!important}
[data-sp-root] .bpx-player-control-wrap{bottom:0!important;height:72px!important;overflow:visible!important}
[data-sp-root] .bpx-player-control-entity{position:absolute!important;inset:auto 0 0!important;height:72px!important;width:100%!important}
/* Anchor the row to the same baseline as the centered 24px danmaku setting.
   Never use a transient hover/resize rectangle to reposition the entire row. */
[data-sp-root] .bpx-player-control-bottom{position:absolute!important;inset:auto 0 16px!important;height:35px!important;width:100%!important;margin:0!important}
[data-sp-root] :is(.bpx-player-control-bottom-left,.bpx-player-control-bottom-right){display:flex!important;box-sizing:border-box!important;align-items:flex-end!important;height:35px!important;padding-bottom:5.5px!important;transform:none!important;transition:none!important}
[data-sp-root] .bpx-player-control-bottom .bpx-player-ctrl-btn{align-self:flex-end!important;margin-block:0!important}
[data-sp-root] .bpx-player-dm-root .bpx-player-dm-setting{height:24px!important;align-self:center!important;margin-block:0!important}
[data-sp-root] .bpx-player-control-top{position:absolute!important;inset:auto 0 58px!important;width:100%!important;height:14px!important;z-index:5!important}
[data-sp-root] .bpx-player-progress-area{position:absolute!important;inset:0 12px!important;height:14px!important;width:auto!important;margin:0!important;padding:0!important;box-sizing:border-box!important;touch-action:none!important;cursor:pointer}
[data-sp-root] .bpx-player-progress-wrap{width:100%!important;height:14px!important;pointer-events:auto!important}
[data-sp-root] .bpx-player-pbp{bottom:62px!important;transform:none!important}
[data-sp-root]:has(.bpx-player-progress-area:hover) .bpx-player-pbp{bottom:63px!important}
[data-sp-root] .bpx-player-progress-area[data-drag]::after{content:"";position:absolute;top:50%;left:var(--elapsed);transform:translate(-50%,-50%);height:12px;width:12px;background:#fb7299;border-radius:50%;border:1px solid white;z-index:10;pointer-events:none}
[data-sp-root] .sp-clock{position:absolute;z-index:2147483645;pointer-events:none;bottom:81px;left:clamp(75px,var(--elapsed),calc(100% - 75px));transform:translateX(-50%);background:#15151cef;border-radius:8px;color:white;font:600 14px/32px system-ui;padding:0 12px;white-space:nowrap;display:none}
[data-sp-root] .sp-clock[data-drag]{display:block}

[data-sp-root] .bpx-player-sending-area{display:block!important;position:absolute!important;left:var(--sp-left,160px)!important;width:var(--sp-width,35%)!important;bottom:16px!important;height:35px!important;padding:0!important;z-index:32!important;background:none!important;border:0!important;box-shadow:none!important}
[data-sp-root] .bpx-player-sending-bar,[data-sp-root] .bpx-player-dm-root{margin:0!important;padding:0!important;width:100%!important;min-width:0!important;height:35px!important;display:flex!important;align-items:center!important;justify-content:center!important;color:white!important;background:none!important;border:none!important}
[data-sp-root] .bpx-player-video-inputbar{min-width:0!important;max-width:450px!important;border-radius:16px!important;overflow:visible!important;background:#24252bcf!important;color:white!important}
[data-sp-root] .bpx-player-dm-root :is(.bpx-player-dm-switch,.bpx-player-dm-setting){filter:brightness(1.45);flex:none!important}
/* Keep contrast behind the buttons without shading the picture above the seek bar. */
[data-sp-root] .bpx-player-control-mask{top:auto!important;bottom:0!important;height:58px!important;background:linear-gradient(transparent,#000c)!important;box-shadow:none!important;filter:none!important;overflow:hidden!important;pointer-events:none!important}
[data-sp-root][data-narrow] .bpx-player-video-inputbar{display:none!important}
[data-sp-root][data-tight] .bpx-player-sending-area{left:12px!important;bottom:72px!important;width:80px!important}
[data-sp-comment-cache]{scrollbar-width:auto!important;display:block!important;visibility:visible!important;position:fixed!important;inset:0 0 0 auto!important;width:min(100vw,${panelWidth})!important;height:100vh!important;box-shadow:-8px 0 25px #0004;margin:0!important;overflow:auto!important;overscroll-behavior:contain!important;padding:68px 16px 32px!important;overflow-x:hidden!important;background:var(--bg1,#fff)!important;box-sizing:border-box!important;z-index:2147483645!important;opacity:0!important;pointer-events:none!important}
[data-sp-comment-cache][data-sp-discuss]{opacity:1!important;pointer-events:auto!important;z-index:2147483647!important;animation:spSlide .2s ease-out both}
@keyframes spSlide{from{transform:translateX(100%)}to{transform:none}}
@media(prefers-reduced-motion:reduce){[data-sp-comment-cache][data-sp-discuss]{animation:none!important}}
[data-sp-root] :is(.bpx-player-top-issue,.bpx-player-top-follow,.bpx-player-top-left-follow,.bpx-player-top-left-music,.bpx-player-top-music,.bpx-player-music-wrap,.bpx-player-top-left .bpx-player-follow){display:none!important;pointer-events:none!important}
[data-sp-root] .bpx-player-sending-area::before{content:none!important;display:none!important;background:transparent!important}
[data-sp-comment-cache] bili-comments{min-width:0!important;width:100%!important;visibility:visible!important;display:block!important}
[data-sp-root] .bpx-player-sending-area{z-index:2147483646!important;pointer-events:auto!important}
[data-sp-root] .bpx-player-toast-item{translate:0 -88px!important}
[data-sp-root] .bpx-player-control-bottom-center{pointer-events:none!important}
/* Fade outer layers once; nested transitions otherwise multiply and finish early. */
[data-sp-root] :is(.bpx-player-control-wrap,.bpx-player-control-entity,.bpx-player-control-top,.bpx-player-control-bottom,.bpx-player-control-mask,.bpx-player-sending-area,.bpx-player-progress-area,.bpx-player-progress-wrap){opacity:1;visibility:visible!important;transform:none!important;transition:none!important;animation:none!important}
[data-sp-root] .bpx-player-control-wrap .bpx-player-pbp{visibility:visible!important;opacity:1!important;transition:none!important;animation:none!important}
.sp-rest [data-sp-root] :is(.bpx-player-control-wrap,.bpx-player-sending-area,.bpx-player-toast-item,.bpx-player-top-wrap){opacity:0!important;visibility:hidden!important;pointer-events:none!important}
.sp-rest [data-sp-root] :is(.bpx-player-control-wrap,.bpx-player-sending-area,.bpx-player-top-wrap) *{pointer-events:none!important}
/* Force native layers visible outside the fade. During the fade opacity
   belongs to the animation, so the browser can composite it directly. */
html:not(.sp-fade-in,.sp-fade-out,.sp-rest) [data-sp-root] :is(.bpx-player-control-wrap,.bpx-player-control-entity,.bpx-player-control-top,.bpx-player-control-bottom,.bpx-player-control-mask,.bpx-player-sending-area,.bpx-player-progress-area,.bpx-player-progress-wrap){opacity:1!important}
:is(.sp-fade-in,.sp-fade-out) [data-sp-root] :is(.bpx-player-control-entity,.bpx-player-control-top,.bpx-player-control-bottom,.bpx-player-control-mask,.bpx-player-progress-area,.bpx-player-progress-wrap){opacity:1!important}
/* Only outermost fading layers animate; don't multiply nested opacity. */
:is(.sp-fade-in,.sp-fade-out) [data-sp-root] :is(.bpx-player-control-wrap,.bpx-player-sending-area,.bpx-player-toast-item,.bpx-player-top-wrap) :is(.bpx-player-control-wrap,.bpx-player-sending-area,.bpx-player-toast-item,.bpx-player-top-wrap){opacity:1!important}
.sp-fade-in [data-sp-root] :is(.bpx-player-control-wrap,.bpx-player-sending-area,.bpx-player-toast-item,.bpx-player-top-wrap):not(:is(.bpx-player-control-wrap,.bpx-player-sending-area,.bpx-player-toast-item,.bpx-player-top-wrap) :is(.bpx-player-control-wrap,.bpx-player-sending-area,.bpx-player-toast-item,.bpx-player-top-wrap)){animation:spFadeIn .2s ease-in-out both!important}
.sp-fade-out [data-sp-root] :is(.bpx-player-control-wrap,.bpx-player-sending-area,.bpx-player-toast-item,.bpx-player-top-wrap):not(:is(.bpx-player-control-wrap,.bpx-player-sending-area,.bpx-player-toast-item,.bpx-player-top-wrap) :is(.bpx-player-control-wrap,.bpx-player-sending-area,.bpx-player-toast-item,.bpx-player-top-wrap)){animation:spFadeOut .2s ease-in-out both!important}
@keyframes spFadeIn{from{opacity:0}to{opacity:1}}
@keyframes spFadeOut{from{opacity:1}to{opacity:0}}
`;
  d.head.append(style)}

  if(!player.hasAttribute('data-sp-root')){
    player.dataset.spRoot='';
    for(let p=player.parentElement;p;p=p.parentElement)p.dataset.spPath='';
  }
  const mid=player.querySelector('.bpx-player-control-bottom-center');
  // Warm frames have no observer. Active ones get their first measurement before paint.
  if(warm&&mid)layoutControls({root:player,mid,layout:player.dataset.spLayoutKey});
  if(warm)cacheComments(d);
  return !!(mid&&player.querySelector('.bpx-player-progress-area')&&player.querySelector('.bpx-player-control-bottom'))
}
function park(n,box,f,revisit,slide=0){
  const events=new AbortController(),{signal}=events;
  const entry={n,box,f,revisit,events,created:performance.now(),ready:false,avatar:slideCaption(box,list[n])};
  pool.set(n,entry);
  box.inert=true;box.style.pointerEvents='none';
  const hide=()=>{
    box.style.opacity='0';box.style.zIndex='-1';box.style.visibility='hidden';
    entry.motion?.cancel();entry.motion=null
  };
  if(slide){
    entry.motion=box.animate([{transform:'translateY(0)'},{transform:'translateY('+(-100*slide)+'%)'}],{duration:230,easing:'cubic-bezier(.22,.75,.25,1)',fill:'forwards'});
    entry.hide=setTimeout(hide,235)
  }else hide();
  if(revisit)entry.expiry=setTimeout(()=>{
    if(entry.n<idx)release(entry)
  },RETAIN_MS);
  function pause(e){
    if(!signal.aborted&&e.target?.pause&&!e.target.paused)e.target.pause()
  }
  function check(){
    clearTimeout(entry.probe);
    if(signal.aborted)return;
    const d=f.contentDocument;
    if(d&&d.URL!=='about:blank'&&entry.doc!==d){
      entry.doc=d;
      for(const type of ['play','playing'])d.addEventListener(type,pause,{capture:true,signal});
      for(const type of ['loadedmetadata','loadeddata','canplay','error'])d.addEventListener(type,onMedia,{capture:true,signal})
    }
    const v=entry.video?.isConnected&&entry.video.ownerDocument===d?entry.video:d?.querySelector(mediaSelector);
    const age=performance.now()-entry.created;
    const player=playerOf(d,v);
    if(player!==entry.root||!entry.uiReady){
      entry.root=player;
      entry.uiReady=!!(player&&preparePlayer(d,player,!revisit))
    }
    if(!entry.avatar?.dataset.source&&d?.body){
      const src=d.querySelector('.up-avatar img,.up-info-container img,.up-info img')?.src;
      if(src?.startsWith('https://'))setAvatar(entry.avatar,src)
    }
    if(!v){
      if(age<10000)entry.probe=setTimeout(check,age<1500?140:600);
      return
    }
    entry.video=v;
    if(!v.paused)v.pause();
    if(v.autoplay)v.autoplay=false;
    if(revisit){entry.ready=v.readyState>=2&&entry.uiReady;return}
    if(v.error){entry.failed=true;prepareNext(current);return}
    if(v.readyState>=1&&v.currentTime>.25&&!entry.rewound){
      entry.rewound=true;v.currentTime=0
    }
    const target=Math.min(START_SECONDS,v.duration||START_SECONDS);
    const buffered=v.readyState>=2&&ahead(v,0)>=target-.15;
    entry.ready=buffered&&entry.uiReady;
    // Bilibili supplies its own MediaSource segments. Only hint ordinary file loads.
    if(!v.currentSrc.startsWith('blob:')){
      const hint=buffered?'metadata':'auto';
      if(v.preload!==hint)v.preload=hint
    }
    if(!entry.ready&&age<10000)entry.probe=setTimeout(check,age<2000?250:800);
    if(entry.ready&&entry.n===idx+1)prepareNext(current)
  }
  function onMedia(e){
    if(e.target.localName==='video'&&(!entry.ready||entry.video!==e.target||e.target.error)){
      entry.video=null;check()
    }
  }
  f.addEventListener('load',check,{signal});
  if(revisit)check();else entry.probe=setTimeout(check,120)
}
function prime(n){
  const item=list[n];
  if(!item||pool.has(n)||n<=idx||n>idx+2||pool.size>=3)return;
  const box=document.createElement('section'),f=document.createElement('iframe');
  f.name='shipin-next';f.dataset.preparing='1';f.tabIndex=-1;f.allow="autoplay 'none'";
  f.src='https://www.bilibili.com/video/'+item.bvid+'/?autoplay=0&t=0#shipin-warm';
  box.append(f);park(n,box,f,false);stage.append(box);requestRelation(item)
}
function prepareNext(s){
  if(!s||s!==current||s.controller.signal.aborted||!dlg.open)return;
  const v=s.video,limit=depth();
  if(!limit||!v||v.readyState<2||v.seeking||v.paused||s.scrubbing)return;
  prime(idx+1);
  const first=pool.get(idx+1);
  if(!s.sliding&&limit>1&&first&&!pool.has(idx+2)&&v.readyState>=3&&
      (first.ready||first.failed||performance.now()-first.created>1800&&ahead(v,v.currentTime)>=2)){
    prime(idx+2)
  }
}

function takeWarm(n){
  const w=pool.get(n);if(!w)return null;
  const v=w.video?.isConnected&&w.video.ownerDocument===w.f.contentDocument?w.video:w.f.contentDocument?.querySelector(mediaSelector);
  if(w.failed||v?.error||!w.f.isConnected){release(w);return null}
  // Display the first decoded frame even if the four-second buffer is still filling.
  const instant=!!(v&&v.readyState>=2&&!v.seeking&&w.uiReady&&w.root?.isConnected);
  release(w,false);
  w.motion?.cancel();
  w.box.inert=false;w.box.style.cssText='';
  w.f.name='shipin-active';delete w.f.dataset.preparing;
  if(v&&!v.currentSrc.startsWith('blob:')&&v.preload!=='auto')v.preload='auto';
  return {box:w.box,f:w.f,instant,revisit:w.revisit}
}

// Opposite-direction requests always restart the fixed 0→1 or 1→0 animation.
// The two documents receive compositor-friendly CSS animations in the same task.
let restTimer=0,restRoot=null,restHidden=false;
function clearRestAnimation(){
  clearTimeout(restTimer);restTimer=0;
  for(const el of [dlg,restRoot])el?.classList.remove('sp-fade-in','sp-fade-out');
}
function syncRest(hidden){
  const root=current?.frame.contentDocument?.documentElement;
  const changedRoot=restRoot!==root;
  if(changedRoot){
    clearRestAnimation();restRoot?.classList.remove('sp-rest');restRoot=root;
    // A newly mounted/warmed player inherits the current intended visibility.
    root?.classList.toggle('sp-rest',restHidden)
  }
  if(hidden===restHidden&&!changedRoot)return;
  const sameTarget=hidden===restHidden;
  clearRestAnimation();restHidden=hidden;
  const finish=()=>{
    clearRestAnimation();
    dlg.classList.toggle('quiet',hidden);
    root?.classList.toggle('sp-rest',hidden)
  };
  if(sameTarget||!current||document.hidden||matchMedia('(prefers-reduced-motion:reduce)').matches){finish();return}
  dlg.classList.remove('quiet');root?.classList.remove('sp-rest');
  const cls=hidden?'sp-fade-out':'sp-fade-in';
  dlg.classList.add(cls);root?.classList.add(cls);
  restTimer=setTimeout(finish,210)
}
function onLeave(e){
  if(current?.scrubbing)return;
  if(e.relatedTarget)return;
  const w=e.view;
  if(w&&w!==window&&e.clientX>0&&e.clientY>0&&e.clientX<w.innerWidth-1&&e.clientY<w.innerHeight-1)return;
  clearTimeout(leaveTimer);
  const leave=()=>{
    leaveTimer=0;
    if(!dlg.open||current?.scrubbing)return;
    outside=true;clearTimeout(fade);syncRest(!discuss);
    if(!panel.hidden)dismiss()
  };
  // Moving between the host and its iframe can also report a null relatedTarget.
  // Let the receiving document cancel that false leave before starting a fade.
  if(document.hidden)leave();else leaveTimer=setTimeout(leave,45)

}
function nativeArea(e){
  return e.composedPath().some(n=>n?.matches?.('[data-sp-discuss],bili-comments,.bpx-player-sending-area,[contenteditable=true],textarea,input'))
}
// Use the native track for both pointer and keyboard seeking.
function installSeek(state,root,signal){
  const d=root.ownerDocument,win=d.defaultView;
  const tip=d.createElement('span');
  tip.className='sp-clock';
  (root.querySelector('.bpx-player-video-area')||root).append(tip);
  let slider=null;
  const local=new AbortController();
  state.removeSeek?.();
  state.removeSeek=()=>local.abort();
  signal.addEventListener('abort',state.removeSeek,{once:true});
  const options={capture:true,signal:local.signal};
  let drag=null,bound=null,last='',suppressUntil=0;
  const fmt=s=>[Math.floor(s/60),String(Math.floor(s%60)).padStart(2,'0')].join(':');
  function paint(){
    const v=state.video;
    if(!v||!Number.isFinite(v.duration)||!v.duration)return;
    const t=drag?drag.value:v.currentTime;
    const second=Math.floor(t);
    if(!slider||!drag&&last===second&&slider.getAttribute('aria-valuemax')===String(Math.round(v.duration)))return;
    last=second;
    if(drag){
      slider.style.setProperty('--elapsed',(100*Math.min(1,Math.max(0,t/v.duration))).toFixed(3)+'%');
      tip.style.setProperty('--elapsed',drag.rect.left+drag.rect.width*t/v.duration+'px')
    }
    slider.setAttribute('aria-valuemax',Math.round(v.duration));
    slider.setAttribute('aria-valuenow',Math.round(t));
    slider.setAttribute('aria-valuetext',fmt(t)+' / '+fmt(v.duration));
    if(drag)tip.textContent=fmt(t)+' / '+fmt(v.duration)
  }
  function bindMedia(){
    if(!slider?.isConnected){
      slider=root.querySelector('.bpx-player-progress-area');
      if(!slider)return;
      slider.setAttribute('role','slider');
      slider.setAttribute('aria-label','拖动调整播放进度');
      slider.setAttribute('aria-valuemin','0');slider.tabIndex=0;last='';
    }
    if(bound!==state.video){
      bound=state.video;last='';
      if(bound)for(const event of ['timeupdate','loadedmetadata','durationchange','seeking','seeked'])bound.addEventListener(event,paint,{signal:local.signal});
    }
    if(last==='')paint()
  }
  state.bindMedia=bindMedia;
  function consume(e){e.preventDefault();e.stopImmediatePropagation()}
  function pos(e){
    const {left,width}=drag.rect;
    drag.value=Math.max(0,Math.min(1,(e.clientX-left)/width))*drag.duration;
    paint()
  }
  function finish(e,commit){
    if(!drag||drag.id!==e.pointerId)return;
    consume(e);
    if(commit)pos(e);
    const active=drag;drag=null;state.scrubbing=false;
    active.slider.removeAttribute('data-drag');tip.removeAttribute('data-drag');
    if(active.slider.hasPointerCapture(active.id))active.slider.releasePointerCapture(active.id);
    suppressUntil=performance.now()+75;
    if(commit&&active.video===state.video)active.video.currentTime=Math.min(active.value,Math.max(0,active.duration-.05));
    last='';paint();wake()
  }
  win.addEventListener('pointerdown',e=>{
    if(state!==current||drag||e.button!==0||!e.isPrimary)return;
    const v=state.video;
    if(!v||!Number.isFinite(v.duration)||v.duration<=0)return;
    const native=e.target.closest?.('.bpx-player-progress-area,.bpx-player-control-top');
    if(!native||!slider?.isConnected)return;
    const track=slider.querySelector('.bpx-player-progress-schedule')||slider;
    const rect=track.getBoundingClientRect();
    if(!rect.width)return;
    consume(e);outside=false;
    drag={slider,id:e.pointerId,video:v,duration:v.duration,rect,value:v.currentTime};
    state.scrubbing=true;slider.dataset.drag='';tip.dataset.drag='';
    slider.setPointerCapture(e.pointerId);wake();pos(e)
  },options);
  win.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    consume(e);pos(e)
  },options);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])
    win.addEventListener(type,e=>finish(e,type==='pointerup'),options);
  for(const type of ['click','dblclick'])win.addEventListener(type,e=>{
    if(slider?.contains(e.target)||performance.now()<suppressUntil&&e.target.closest?.('.bpx-player-control-top,.bpx-player-video-area'))consume(e)
  },options);
  win.addEventListener('keydown',e=>{
    if(!slider||e.target!==slider)return;
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    const v=state.video;if(!v||!Number.isFinite(v.duration))return;
    consume(e);v.currentTime=e.key==='Home'?0:e.key==='End'?v.duration-.05:Math.max(0,Math.min(v.duration,v.currentTime+(e.key==='ArrowLeft'?-5:5)));wake()
  },options);
  local.signal.addEventListener('abort',()=>{state.scrubbing=false;tip.remove()},{once:true})
}

function layoutControls(s){
  if(!s.root)return;
  const r=s.root,mid=s.mid;
  if(!mid)return;
  const rect=mid.getBoundingClientRect(),left=rect.left+8,width=Math.max(0,rect.width-16);
  if(s.layout===left+':'+width)return;
  s.layout=left+':'+width;r.dataset.spLayoutKey=s.layout;
  r.style.setProperty('--sp-left',left+'px');r.style.setProperty('--sp-width',width+'px');
  r.toggleAttribute('data-narrow',width<282);r.toggleAttribute('data-tight',width<86)
}
$('fold').onclick=()=>comments(false);
function openPhoto(){
  return discuss&&current?.frame.contentDocument?.querySelector('.pswp.pswp--open')
}
function updatePhoto(){
  dlg.classList.toggle('viewing-photo',!!openPhoto())
}
function comments(on){
  const d=current?.frame.contentDocument;
  const cached=current?.comment;
  const node=cached?.isConnected&&cached.ownerDocument===d?cached:d&&cacheComments(d);
  if(on&&!node){toast('评论组件尚未加载，请稍后再试');return}
  current?.photoObserver?.disconnect();
  if(!on&&discuss)openPhoto()?.querySelector('.pswp__button--close')?.click();
  discuss=on;mark('comments',on);
  updatePhoto();
  const v=current?.video;
  if(on&&v?.videoHeight&&innerWidth>810&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    // Horizontal video can shrink; portrait video often only needs re-centering.
    const rail=Math.min(PANEL_MAX,Math.max(PANEL_MIN,innerWidth*PANEL_VW/100));
    const picture=innerHeight*v.videoWidth/v.videoHeight;
    v.style.setProperty('--sp-zoom',Math.min(innerWidth,picture)/Math.min(innerWidth-rail,picture))
  }
  dlg.classList.toggle('with-comments',on);
  $('fold').hidden=!on;
  if(!d)return;
  current?.root?.toggleAttribute('data-sp-comment-open',on);
  if(on){
    node.dataset.spDiscuss='';node.inert=false;node.removeAttribute('aria-hidden');
    // Bilibili mounts its native PhotoSwipe viewer beside the page, outside comments.
    current.photoObserver=new MutationObserver(updatePhoto);
    current.photoObserver.observe(d.body,{childList:true});
  }else{
    const active=node?.hasAttribute('data-sp-discuss')?node:d.querySelector('[data-sp-discuss]');
    if(active){active.removeAttribute('data-sp-discuss');active.inert=true;active.setAttribute('aria-hidden','true')}
  }
  // The existing ResizeObserver updates the controls after the single width change.
  wake()
}


for(const id of ['like','dislike','coin','fav','comments'])$(id).onclick=e=>{if(id==='dislike'&&e.detail>1)return;action(id)};


function setAuto(v){auto=v;$('auto').setAttribute('aria-pressed',String(v))}
setAuto(false);
chrome.storage.local.get('auto').then(v=>setAuto(!!v.auto));
$('auto').onclick=()=>{setAuto(!auto);chrome.storage.local.set({auto})};
$('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}
};
function wheel(e){
  if(openPhoto())return;
  if(current?.scrubbing){e.preventDefault();e.stopImmediatePropagation();return}
  wake();
  if(e.composedPath().includes(panel)||nativeArea(e))return;
  if(!panel.hidden&&panel.dataset.kind!=='comments'){e.preventDefault();return}
  if(!dlg.open||e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  if(e.target.closest?.('input,textarea,[contenteditable=true],.bpx-player-ctrl-setting-box,.bpx-player-ctrl-quality-menu'))return;
  e.preventDefault();e.stopImmediatePropagation();
  const now=e.timeStamp+(e.view?.performance?.timeOrigin||performance.timeOrigin);
  if(now-lastWheel>260){locked=false;delta=0}
  lastWheel=now;
  if(locked||busy)return;
  if(delta*e.deltaY<0)delta=0;
  delta+=e.deltaY*(e.deltaMode===1?36:e.deltaMode===2?500:1);
  if(Math.abs(delta)>=32){locked=true;move(Math.sign(delta))}
}
function key(e){
  const photo=openPhoto();
  if(photo){
    if(e.key==='Escape'){
      const closePhoto=photo.querySelector('.pswp__button--close');
      if(closePhoto){e.preventDefault();e.stopImmediatePropagation();closePhoto.click()}
    }
    return
  }
  if(current?.scrubbing)return;
  wake();
  if(e.isComposing)return;
  if(discuss&&panel.hidden&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();comments(false);return}
  if(nativeArea(e))return;
  if(!panel.hidden){
    if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopImmediatePropagation();dismiss()}
    return;
  }
  if(e.key===' '&&e.composedPath()[0]?.matches?.('button,a'))return;
  if(!dlg.open||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.target.closest?.('textarea,input,[contenteditable=true]'))return;
  const k=e.key.toLowerCase(),v=current?.video;
  if(!['arrowup','arrowdown','w','s','a','d',' ','escape'].includes(k))return;
  if(k==='escape'&&document.fullscreenElement)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat&&!['a','d'].includes(k))return;
  if(k==='escape')close();
  else if(k===' ')v&&(v.paused?v.play().catch(()=>{}):v.pause());
  else if(k==='a'||k==='d'){if(v)v.currentTime=Math.max(0,v.currentTime+(k==='a'?-5:5))}
  else move(k==='w'||k==='arrowup'?-1:1);
}
function bind(win,signal){
  win.addEventListener('wheel',wheel,{capture:true,passive:false,signal});
  win.addEventListener('keydown',key,{capture:true,signal});
  for(const type of ['pointermove','pointerdown'])win.addEventListener(type,enter,{capture:true,signal});
  win.document.documentElement.addEventListener('mouseenter',e=>{if(outside)enter(e)},{signal});
  for(const type of ['mouseleave','pointerleave'])win.document.documentElement.addEventListener(type,onLeave,{signal});
  win.addEventListener('mouseout',e=>{if(!e.relatedTarget&&e.target===win.document.documentElement)onLeave(e)},{signal});
  win.addEventListener('blur',()=>{if(!document.hasFocus())onLeave({})},{signal});
  if(win===window){
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){onLeave({});clearPool()}
      else prepareNext(current)
    },{signal});
    navigator.connection?.addEventListener('change',()=>{trimPool(idx);prepareNext(current)},{signal});
  }
  let start;
  win.addEventListener('touchstart',e=>{start=!current?.scrubbing&&!e.target.closest?.('.bpx-player-control-top')&&!nativeArea(e)&&panel.hidden&&e.touches.length===1?e.touches[0]:null},{capture:true,passive:true,signal});
  win.addEventListener('touchend',e=>{
    const t=e.changedTouches[0],p=start;start=null;
    if(!p||!t)return;
    const dy=p.clientY-t.clientY;
    if(Math.abs(dy)>65&&Math.abs(dy)>Math.abs(p.clientX-t.clientX)*1.5)move(Math.sign(dy));
  },{capture:true,signal});
}
function more(){
  return loading ||= BiliFeed().then(rows=>{
    // Keep only fields used by the player, actions and caption.
    for(const {bvid,aid,id,pic,title,owner,track_id} of rows){
      list.push({bvid,aid:aid||id,pic,title,track_id,owner:owner&&{mid:owner.mid,name:owner.name,face:owner.face||owner.avatar}})
    }
    if(dlg.open)prepareNext(current)
  }).finally(()=>loading=null);
}
function stop(slide=0,retain=false){
  if(discuss)comments(false);
  dismiss();clearTimeout(toastTimer);notice.hidden=true;
  if(!current)return;
  const {video,controller,frame,item,motion}=current;
  clearRestAnimation();restRoot?.classList.remove('sp-rest');restRoot=null;
  restHidden=false;dlg.classList.remove('quiet');
  controller.abort();
  if(video){
    if(video.readyState>=1)item.position=video.currentTime;
    video.pause()
  }
  const box=frame.parentElement;
  current=null;
  if(!box)return;
  if(retain&&video&&video.readyState>=1&&!video.error&&!document.hidden){
    motion?.cancel();
    if(frame===ui.activeElement)dlg.focus();
    park(idx,box,frame,true,slide)
  }else disposeFrame(frame,box)
}
function show(n){
  const dir=n<idx?-1:1;
  const slide=current&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Never reparent an iframe: DOM moves reload its document and discard buffers.
  const ready=takeWarm(n);
  // Going back and forth should not start a second speculative load each time.
  const fast=!!current&&dir>0&&!ready?.revisit&&performance.now()-current.entered<BURST_MS;
  stop(slide?dir:0,true);idx=n;wake();
  const item=list[n],id=item.bvid,url='https://www.bilibili.com/video/'+id+'/';
  $('link').href=url;

  const box=ready?.box||document.createElement('section'),f=ready?.f||document.createElement('iframe'),msg=document.createElement('output');
  const controller=new AbortController(),{signal}=controller;
  const state=current={controller,frame:f,id,item,avatar:slideCaption(box,item),fast,entered:performance.now()};
  trimPool(idx);initActions(state);
  let burstTimer,pauseTimer,probe;
  if(fast)burstTimer=setTimeout(()=>{state.fast=false;trimPool(idx)},RETAIN_MS);
  if(!ready?.instant&&!ready?.revisit&&/^https:\/\/([\w-]+\.)*hdslb\.com\//.test(String(item.pic).replace(/^http:/,"https:"))){
    const img=new Image();img.decoding='async';img.src=item.pic.replace(/^http:/,"https:");box.append(img);
  }
  if(!ready?.instant){msg.textContent='正在加载视频…';box.append(msg)}
  if(!ready)stage.append(box);
  if(slide){
    // Start just the next page on 'playing', or immediately for a resumed video.
    state.sliding=true;
    state.motion=box.animate([{transform:'translateY('+dir*100+'%)'},{transform:'translateY(0)'}],{duration:230,easing:'cubic-bezier(.22,.75,.25,1)'});
    state.motion.onfinish=state.motion.oncancel=()=>{
      state.motion=null;state.sliding=false;
      if(!signal.aborted)prepareNext(state)
    }
  }
  f.allow='autoplay; fullscreen; picture-in-picture';f.title=item.title;
  f.style.transition=ready?.instant||ready?.revisit?'none':'opacity .15s';
  if(!ready?.instant){f.style.opacity='0';f.style.pointerEvents='none'}
  if(!ready){f.name='shipin-active';f.src=url+'?autoplay=1';box.prepend(f)}
  let doc,root,started=false;
  function inspect(){
    if(signal.aborted)return;
    const d=f.contentDocument;
    if(!d?.body||d.URL==='about:blank')return;
    if(d!==doc){
      if(ready&&!ready.revisit)d.dispatchEvent(new Event('shipin:activate'));
      started=false;doc=d;bind(d.defaultView,signal);root=null;
      for(const type of ['loadedmetadata','canplay','emptied'])d.addEventListener(type,e=>{
        if(e.target.localName==='video')poll()
      },{capture:true,signal})
    }
    const v=state.video?.isConnected&&state.video.ownerDocument===d&&state.video.readyState?state.video:d.querySelector(mediaSelector);
    const player=playerOf(d,v);
    if(!player)return;
    if(root!==player){
      root?.removeAttribute('data-sp-root');root=player;state.root=root;state.layout=player.dataset.spLayoutKey;
      state.uiReady=false;
      installSeek(state,player,signal);syncRest(restHidden);
    }
    if(!state.avatar.dataset.source){
      const src=d.querySelector('.up-avatar img,.up-info-container img,.up-info img')?.src;
      if(src?.startsWith('https://'))setAvatar(state.avatar,src);
    }
    if(!state.mid?.isConnected||state.roRoot!==player){
      state.roRoot=player;
      state.ro?.disconnect();
      state.mid=player.querySelector('.bpx-player-control-bottom-center');
      state.ro ||= new ResizeObserver(()=>{if(!signal.aborted)layoutControls(state)});
      for(const el of [player,state.mid])if(el)state.ro.observe(el);
    }

    if(!state.uiReady)state.uiReady=preparePlayer(d,player);
    if(!state.comment?.isConnected||state.comment.ownerDocument!==d)state.comment=cacheComments(d);
    const cm=state.comment;
    if(discuss&&cm&&!cm.hasAttribute('data-sp-discuss')){cm.dataset.spDiscuss='';cm.inert=false;cm.removeAttribute('aria-hidden')}
    if(!v)return;
    if(state.video!==v){
      state.video=v;
      v.addEventListener('playing',()=>{
        clearTimeout(pauseTimer);
        if(state.video===v)prepareNext(state)
      },{signal});
      v.addEventListener('pause',()=>{
        clearTimeout(pauseTimer);
        pauseTimer=setTimeout(()=>{if(current===state&&v===state.video&&v.paused&&!state.scrubbing)clearPool()},15000)
      },{signal});
      v.addEventListener('ended',()=>{if(state.video!==v)return;if(auto&&panel.hidden&&!discuss&&!state.scrubbing)move(1);else wake()},{signal});
      
      
    }
    state.bindMedia?.();
    if(!started&&(v.readyState>=1||v.error)&&(state.uiReady||v.error||performance.now()-state.entered>=550)){
      started=true;
      const t=item.position;
      if(t>0&&t<v.duration-1&&Math.abs(v.currentTime-t)>.25)v.currentTime=t;
      f.style.opacity='1';f.style.pointerEvents='auto';
      v.play().catch(()=>{});
      if(msg.isConnected){msg.remove();box.querySelector(':scope > img')?.remove()}
      wake()
    }
    if(started&&(!state.sliding||ready?.revisit))prepareNext(state)
  }
  f.addEventListener('load',poll,{signal});
  function poll(){
    clearTimeout(probe);
    inspect();
    // Retry quickly during initial load, then only check for native element replacements.
    if(!signal.aborted)probe=setTimeout(poll,started?2500:performance.now()-state.entered<5000?130:1200)
  }
  poll();
  const timeout=setTimeout(()=>{
    if(!started){
      f.style.opacity='1';f.style.pointerEvents='auto';msg.style.pointerEvents='none';
      msg.textContent='播放器加载较慢，可打开原视频或切到下一条。';
      if(!msg.isConnected)box.append(msg);
      wake()
    }
  },9500);
  signal.addEventListener('abort',()=>{
    for(const timer of [probe,timeout,burstTimer,pauseTimer])clearTimeout(timer);
    state.ro?.disconnect();state.photoObserver?.disconnect()
  },{once:true});
  if(list.length-n<=4)more();
}

async function move(dir){
  if(!dlg.open||busy||(!panel.hidden&&panel.dataset.kind!=='comments')||idx+dir<0)return;
  const token=session;
  busy=true;
  try{
    const n=idx+dir;
    if(n>=list.length){toast('加载中…');await more()}
    if(token!==session)return;
    if(!panel.hidden&&panel.dataset.kind!=='comments')return; if(!list[n]){toast('暂无内容，向下滚动重试');return}
    show(n);
  }finally{if(token===session)busy=false}
}
let scope,priorFullscreen;
function open(){
  if(dlg.open)return;
  session++;lastSkip=-Infinity;scope=new AbortController();lastWheel=-Infinity;locked=false;delta=0;
  priorFullscreen=document.fullscreenElement;
  paused=Array.from(document.querySelectorAll('video')).filter(v=>!v.paused);
  paused.forEach(v=>v.pause());
  outside=false;dlg.showModal();
  // Only the host page. The player and its comment scroller live in a separate document.
  const pageStyle=document.createElement('style');
  pageStyle.textContent='html:root,html:root>body{overflow:hidden!important;scrollbar-width:none!important;scrollbar-gutter:auto!important}html:root::-webkit-scrollbar,html:root>body::-webkit-scrollbar{display:none!important;width:0!important}';
  document.head.append(pageStyle);
  // Inline overflow rules on Bilibili may override stylesheet rules.
  for(const node of [document.documentElement,document.body]){
    const st=node.style;
    const saved=['overflow-x','overflow-y','scrollbar-width','scrollbar-gutter'].map(key=>[key,st.getPropertyValue(key),st.getPropertyPriority(key)]);
    for(const [key,value] of [['overflow-x','hidden'],['overflow-y','hidden'],['scrollbar-width','none'],['scrollbar-gutter','auto']])st.setProperty(key,value,'important');
    scope.signal.addEventListener('abort',()=>{
      for(const [key,value,priority] of saved){
        if(value)st.setProperty(key,value,priority);else st.removeProperty(key);
      }
    },{once:true});
  }
  scope.signal.addEventListener('abort',()=>pageStyle.remove(),{once:true});
  dlg.focus();bind(window,scope.signal);
  if(idx>=0)show(idx);else move(1);
}
function close(){
  if(!dlg.open)return;
  session++;busy=false;scope.abort();clearPool();stop();clearTimeout(fade);clearTimeout(leaveTimer);leaveTimer=0;
  syncRest(false);
  if(!priorFullscreen&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  stage.replaceChildren();dlg.close();
  paused.forEach(v=>{if(v.isConnected)v.play().catch(()=>{})});paused=[];
}
$('launch').onclick=open;$('exit').onclick=close;

dlg.oncancel=e=>{e.preventDefault();panel.hidden?close():dismiss()};
document.documentElement.append(host);
// Bilibili's web fullscreen changes the body class without entering the Fullscreen API.
function syncLauncher(){
  const hide=!!document.fullscreenElement||document.body.matches('.webscreen-fix,.player-mode-webfullscreen,.player-mode-fullscreen');
  if($('launch').hidden!==hide)$('launch').hidden=hide
}
new MutationObserver(syncLauncher).observe(document.body,{attributes:true,attributeFilter:['class']});
document.addEventListener('fullscreenchange',syncLauncher);
syncLauncher();
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(msg.op==='toggle'){dlg.open?close():open();reply(true)}
});
if(location.hash==='#shipin-bili'){history.replaceState(history.state,'',location.pathname+location.search);open()}
})();
