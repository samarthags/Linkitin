import Head from "next/head";
import {useEffect,useState,useRef} from "react";
export async function getServerSideProps({req,res}){
  res.setHeader("Cache-Control","private, no-store");
  res.setHeader("X-Frame-Options","DENY");
  res.setHeader("Referrer-Policy","no-referrer");
  const {adminAddress}=await import("../../lib/adminGuard");
  return adminAddress(req)?{props:{}}:{notFound:true};
}
function size(n){
  const unit=Math.min(4,Math.floor(Math.log(Math.max(1,n))/Math.log(1024)));
  return (n/1024**unit).toLocaleString("en",{maximumFractionDigits:1})+" "+["B","KB","MB","GB","TB"][unit];
}
const weight=rows=>size(rows.reduce((sum,x)=>sum+x.bytes,0));
export default function Cloudinary(){
  const [auth,login]=useState(null),[busy,wait]=useState(false),[notice,say]=useState("");
  const [rows,setRows]=useState([]),[query,search]=useState(""),[order,sort]=useState("new");
  const [ids,pick]=useState(new Set()),[cloud,name]=useState(""),[pending,setPending]=useState(0);
  const [complete,finish]=useState(false),[progress,report]=useState("");
  const generation=useRef(0);
  function lock(){
    generation.current++;login(false);setRows([]);pick(new Set());name("");search("");setPending(0);finish(false);report("");wait(false);
  }
  async function api(action,body={},admin=false){
    const gen=generation.current;
    const r=await fetch(admin?"/api/admin":"/api/cloudinary",{method:"POST",cache:"no-store",
      headers:{"Content-Type":"application/json","X-Fraame-Admin":"1"},body:JSON.stringify({action,...body})});
    const result=await r.json().catch(()=>null);
    if(gen!==generation.current)throw Error("Session ended.");
    if(r.status===401)lock();
    if(!r.ok||!result)throw Error(result?.error||"Request interrupted. Reload to check the library.");
    return result;
  }
  async function run(fn){
    if(busy)return;
    wait(true);say("");
    try{await fn()}catch(e){say(e.message)}finally{wait(false);report("")}
  }
  async function load(){
    finish(false);pick(new Set());setRows([]);
    const found=new Map(),seen=new Set();
    let cursor="";
    do{
      if(seen.has(cursor))throw Error("Cloudinary repeated a batch. Please reload.");
      seen.add(cursor);
      report("Loading images…");
      const page=await api("library",{cursor});
      name(page.cloud);setPending(page.pending);
      for(const row of page.rows)found.set(row.id,row);
      setRows([...found.values()]);cursor=page.next;
    }while(cursor);
    finish(true);
  }
  useEffect(()=>{
    let live=true;
    run(async()=>{
      try{await api("session",{},true)}catch(e){if(live)login(false);return}
      if(live){login(true);await load()}
    });
    window.addEventListener("pagehide",lock);
    return ()=>{live=false;window.removeEventListener("pagehide",lock)};
  },[]);
  useEffect(()=>{if(auth){const timer=setTimeout(lock,1800000);return ()=>clearTimeout(timer)}},[auth]);
  const visible=rows.filter(x=>(x.name+" "+x.folder+" "+x.format).toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b)=>order==="large"?b.bytes-a.bytes:order==="old"?String(a.created).localeCompare(String(b.created)):String(b.created).localeCompare(String(a.created)));
  const selected=visible.filter(x=>ids.has(x.id));
  function backupNote(cleared,absent){
    return [cleared?"Backup requests completed for "+cleared+" image"+(cleared===1?"":"s")+".":"",
      absent?"Cloudinary found no backup for "+absent+" image"+(absent===1?"":"s")+".":""].filter(Boolean).join(" ");
  }
  function erase(items){
    if(!items.length||busy||!complete)return;
    const subject=items.length===1?items[0].name:items.length+" images ("+weight(items)+")";
    if(!window.confirm("Permanently delete "+subject+" from "+cloud+"?\n\nThis removes originals, generated copies and all available Cloudinary backup versions. Links on any website may break. This cannot be undone."))return;
    run(async()=>{
      let count=0,issue="",backups=0,absent=0;
      for(let i=0;i<items.length;i+=10){
        report("Deleting "+(i+1)+"–"+Math.min(i+10,items.length)+" of "+items.length);
        try{
          const part=items.slice(i,i+10);
          const r=await api("erase",{confirm:"permanent",selected:part.map(({id,rev})=>({id,rev}))});
          setPending(r.pending);backups+=r.cleared;absent+=r.absent||0;count+=r.removed.length;
          setRows(old=>old.filter(x=>!r.removed.includes(x.id)));
          if(r.removed.length!==part.length){issue="Some originals were not confirmed. Reload before continuing.";finish(false);break}
          if(r.error){issue="Backup removal unconfirmed. "+r.error;break}
        }catch(e){finish(false);issue=e.message;break}
      }
      pick(new Set());
      const originals=items.length===1&&count===1?"Original deleted.":count+" of "+items.length+" originals deleted.";
      say([originals,backupNote(backups,absent),issue].filter(Boolean).join(" "));
    });
  }
  function retry(){
    if(window.confirm("Permanently remove all remaining backup versions for up to 10 previously deleted images?"))run(async()=>{
      const r=await api("retry",{confirm:"permanent"});setPending(r.pending);say(backupNote(r.cleared,r.absent)+" "+(r.error||(!r.pending?"No requests pending.":"")));
    });
  }
  return <main className="vault">
    <Head><title>Cloudinary · Fraame</title><meta name="robots" content="noindex,nofollow"/></Head>
    <style>{css}</style>
    <header><a href="/admin">‹ Admin</a><b>Fraame</b>{auth&&<button disabled={busy} onClick={()=>run(async()=>{await api("logout",{},true);lock()})}>Sign out</button>}</header>
    <h1>Cloudinary</h1>
    {notice&&<p role="status">{notice}</p>}
    {auth===null?<p>Checking access…</p>:!auth?<form onSubmit={e=>{e.preventDefault();const pass=e.target.password.value;e.target.reset();run(async()=>{await api("login",{password:pass},true);login(true);await load()})}}>
      <label>Admin password<input required type="password" name="password" autoComplete="current-password"/></label>
      <button disabled={busy}>Sign in</button></form>:<>
    <section><div><small>{cloud||"Image library"} · All folders</small><h2>{rows.length.toLocaleString()} images</h2>
      <span>{weight(rows)} in originals</span></div><button disabled={busy} onClick={()=>run(load)}>Reload</button></section>
    <p>All images in this environment are included, even those used on live websites. Deletion can break those links.</p>
    {pending>0&&<aside>{pending} backup requests unconfirmed. <button disabled={busy} onClick={retry}>Retry backups</button></aside>}
    <div className="tools"><input type="search" aria-label="Search images" placeholder="Search files or folders" value={query} disabled={busy} onChange={e=>{search(e.target.value);pick(new Set())}}/>
      <select aria-label="Order" value={order} onChange={e=>sort(e.target.value)}><option value="new">Newest</option><option value="large">Largest</option><option value="old">Oldest</option></select></div>
    <div className="actions"><label><input type="checkbox" disabled={!complete||busy||!visible.length} checked={!!visible.length&&visible.length===selected.length} onChange={e=>pick(new Set(e.target.checked?visible.map(x=>x.id):[]))}/> {query?"All matches":"Select all"} ({visible.length})</label>
      <button className="red" disabled={!complete||busy||!selected.length} onClick={()=>erase(selected)}>Delete ({selected.length})</button>
      {progress?<small>{progress}</small>:selected.length>0&&<small>{weight(selected)} selected · Permanent deletion</small>}</div>
    {!visible.length&&complete&&<p>No matching images.</p>}
    <div className="grid">{visible.map(x=><article key={x.id}>
      <label><input type="checkbox" aria-label={"Select "+x.name} disabled={busy||!complete} checked={ids.has(x.id)} onChange={e=>{const next=new Set(ids);if(e.target.checked)next.add(x.id);else next.delete(x.id);pick(next)}}/>
        <span className="preview">{x.src?<img src={x.src} alt={x.name} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={e=>{e.target.hidden=true;e.target.nextSibling.hidden=false}}/>:null}<span hidden={!!x.src}>Preview unavailable</span></span></label>
      <b>{x.name}</b><small>{x.format.toUpperCase()} · {size(x.bytes)}</small><small>{x.width} × {x.height}</small>
      <footer>{x.src&&<a href={x.src} rel="noreferrer" target="_blank">Open</a>}<button className="red" disabled={!complete||busy} onClick={()=>erase([x])}>Delete</button></footer>
    </article>)}</div></>}
  </main>
}
const css=`
.vault{margin:auto;width:min(94%,1080px);padding:16px 0 60px;color:#17243f;font:15px/1.45 system-ui;overflow-wrap:anywhere}
.vault *{min-width:0;box-sizing:border-box}
.vault header,.vault section,.vault footer,.vault .actions,.vault .tools,.vault form{display:flex;align-items:center;justify-content:space-between;gap:10px}
.vault h1{margin:26px 0 16px;font-size:34px;letter-spacing:-1.5px}
.vault h2{margin:2px 0;font-size:27px;color:white}
.vault section{padding:20px;background:#172d52;color:#dee9ff;border-radius:20px}
.vault section small{color:#d6e6ff}
.vault a,.vault button{color:#244175;text-decoration:none;font:bold 14px system-ui;cursor:pointer}
.vault button,.vault select,.vault input:not([type=checkbox]){border-radius:12px;border:0;background:#edf2fd;padding:11px;min-height:44px}
.vault input:not([type=checkbox]),.vault select{background:white;color:inherit;border:1px solid #ced8ec;font:16px system-ui}
.vault input:not([type=checkbox]){flex:1;width:100%}
.vault form{margin:10vh auto;max-width:410px;align-items:end}
.vault .red{color:#aa1734;background:#ffe9ec}
.vault :disabled{opacity:.5;cursor:default}
.vault aside,.vault [role=status]{padding:14px;background:#fff3d9;color:#68491d;border-radius:14px;margin:14px 0}
.vault .actions{position:sticky;top:0;z-index:4;background:#f2f5ff;padding:9px;border-radius:14px;margin:12px 0;flex-wrap:wrap}
.vault .actions small{flex-basis:100%}
.vault .actions label{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:650}
.vault input[type=checkbox]{appearance:auto;accent-color:#294c8b;width:22px;height:22px;margin:0}
.vault .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(195px,46%),1fr));gap:10px}
.vault article{border:1px solid #d9e0ef;border-radius:17px;background:white;padding:9px;display:flex;flex-direction:column;gap:4px;font-size:14px}
.vault article label{position:relative;cursor:pointer}
.vault article input{position:absolute;top:8px;left:8px;box-shadow:0 0 0 4px white;border-radius:3px}
.vault article:has(:checked){box-shadow:inset 0 0 0 2px #385bb1}
.vault .preview{display:grid;place-items:center;background:#f1f4fa;border-radius:11px;aspect-ratio:1;overflow:hidden;text-align:center}
.vault img{width:100%;height:100%;object-fit:contain}
.vault small{font-size:13px;color:#51617a}
.vault footer{margin-top:auto;gap:4px}
.vault footer a{padding:10px 4px}
`;

