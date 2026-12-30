// Personal guest data retains v22 keys. Signed-in workspaces have distinct
// prefixes. A shared classroom uses only tab-scoped, disposable storage.
globalThis.StudyStore=(()=>{
  const flag=k=>{try{return sessionStorage.getItem(k)}catch{return null}};
  const who=()=>flag("mv23.user")||"";
  const shared=()=>flag("mv23.shared")==="yes";
  const store=()=>shared()?sessionStorage:localStorage;
  const prefix=()=>shared()?"mv23.tmp."+who()+".":who()?"mv23.profile."+who()+".":"";
  const cleanup=()=>{for(const k of Object.keys(sessionStorage))if(k.startsWith("mv23.tmp."))sessionStorage.removeItem(k)};
  function reset(){
    sessionStorage.removeItem("mv23.user");
    if(shared())cleanup();
  }
  // End stale signed-in views in other tabs on this same origin.
  let channel;
  try {
    if(/^https?:$/.test(location.protocol)&&globalThis.BroadcastChannel){
      channel=new BroadcastChannel("mv23:"+location.pathname.replace(/index\.html$/,""));
      channel.onmessage=()=>{if(who()){reset(); location.reload();}};
    }
  }catch{}
  const notify=()=>channel?.postMessage("session changed");
  function change(user,copy=false){
    const keys=copy&&!shared()&&!who()?Object.keys(localStorage).filter(k=>/^(mv14\.|mathverse\.|mv\.recent$)/.test(k)):[];
    if(shared())cleanup();
    sessionStorage.setItem("mv23.user",user);
    for(const k of keys)if(!localStorage.getItem(prefix()+k))localStorage.setItem(prefix()+k,localStorage.getItem(k));
  }
  function toggle(){
    reset();
    if(shared())sessionStorage.removeItem("mv23.shared");
    else sessionStorage.setItem("mv23.shared","yes");
    location.replace(location.pathname+location.search+"#account");
    location.reload();
  }
  return {who,shared,reset,change,toggle,notify,
    getItem:k=>store().getItem(prefix()+k),
    setItem:(k,v)=>store().setItem(prefix()+k,v),
    removeItem:k=>store().removeItem(prefix()+k)};
})();
