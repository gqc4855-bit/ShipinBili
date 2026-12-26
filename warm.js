// Register our direct child frames. Defer playback only for preloaded ones.
(()=>{
  if(self===top||parent!==top||!['shipin-active','shipin-next'].includes(window.name))return;
  try{parent.dispatchEvent(new CustomEvent('shipin:frame-ready',{detail:window}))}catch{}
  if(window.name!=='shipin-next'||location.hash!=='#shipin-warm')return;
  const proto=HTMLMediaElement.prototype,original=proto.play;
  const ac=new AbortController(),pending=new Map();
  function hold(v){
    if(!(v instanceof HTMLMediaElement))return;
    if(v.autoplay)v.autoplay=false;
    if(!v.currentSrc.startsWith('blob:')&&v.preload!=='auto')v.preload='auto';
    if(!v.paused)v.pause()
  }
  function defer(){
    hold(this);
    if(!pending.has(this)){
      let resolve;
      const promise=new Promise(done=>resolve=done);
      pending.set(this,{resolve,promise})
    }
    return pending.get(this).promise
  }
  proto.play=defer;
  for(const type of ['loadstart','loadedmetadata','play','playing'])document.addEventListener(type,e=>hold(e.target),{capture:true,signal:ac.signal});
  document.addEventListener('shipin:activate',()=>{
    if(proto.play===defer)proto.play=original;
    ac.abort();
    for(const entry of pending.values())entry.resolve();
    pending.clear()
  },{once:true});
})();
