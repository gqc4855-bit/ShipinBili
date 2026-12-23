// Some native player controls register handlers on the parent window.
// Drop only registrations belonging to our discarded child documents.
(()=>{
  const frames=new Map();
  let track,own;
  const wrap=original=>function register(type,listener,options){
    const result=Reflect.apply(original,this,arguments);
    if(track!==register||this!==window||!listener||typeof type!=='string')return result;
    try{
      if(listener instanceof Object)return result;
      for(const entry of frames.values()){
        if(!(listener instanceof entry.realm))continue;
        const capture=typeof options==='boolean'?options:!!options?.capture;
        entry.handlers.push({type,ref:new WeakRef(listener),capture});
        break
      }
    }catch{}
    return result
  };
  window.addEventListener('shipin:frame-ready',event=>{
    const win=event.detail;
    let doc;
    try{
      if(!win||win===window||win.parent!==window||
        !['shipin-active','shipin-next'].includes(win.name)||
        win.location.origin!==location.origin||!win.location.pathname.startsWith('/video/'))return;
      doc=win.document;
      if(doc.defaultView!==win||frames.has(doc))return
    }catch{return}
    if(!frames.size&&window.addEventListener!==track){
      own=Object.getOwnPropertyDescriptor(window,'addEventListener');
      track=wrap(window.addEventListener);
      window.addEventListener=track
    }
    const handlers=[];
    frames.set(doc,{realm:win.Object,handlers});
    function detach(){
      if(!frames.delete(doc))return;
      win.removeEventListener('pagehide',detach);
      doc.removeEventListener('shipin:dispose',detach);
      for(const {type,ref,capture} of handlers){
        const listener=ref.deref();
        if(listener)window.removeEventListener(type,listener,capture)
      }
      handlers.length=0;
      if(!frames.size&&window.addEventListener===track){
        if(own)Object.defineProperty(window,'addEventListener',own);
        else delete window.addEventListener
      }
    }
    doc.addEventListener('shipin:dispose',detach,{once:true});
    win.addEventListener('pagehide',detach,{once:true})
  })
})();
