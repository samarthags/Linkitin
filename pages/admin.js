import Head from "next/head";
import {useState,useEffect} from "react";
import {roles,PLAT} from "../lib/design";
export async function getServerSideProps({req,res}){
  res.setHeader("Cache-Control","private, no-store");
  res.setHeader("X-Frame-Options","DENY");
  res.setHeader("Referrer-Policy","no-referrer");
  const {adminAddress}=await import("../lib/adminGuard");
  return adminAddress(req)?{props:{}}:{notFound:true};
}
const size=n=>Number.isFinite(n)?(n/1048576).toLocaleString("en",{maximumFractionDigits:2})+" MB":"Unavailable";
export default function Admin({gallery=false}){
  const [data,show]=useState(null),[busy,wait]=useState(false),[note,say]=useState(""),[user,edit]=useState(null);
  const [query,search]=useState(""),[active,filter]=useState(""),[count,setCount]=useState(""),[app,select]=useState("instagram");
  const [extra,metrics]=useState(null);
  function lock(){metrics(null);show(null);edit(null);pick([]);warn("");search("");filter("");setCount("")}
  async function request(action,body={}){
    const r=await fetch("/api/admin",{method:"POST",headers:{"Content-Type":"application/json","X-Fraame-Admin":"1"},body:JSON.stringify({action,...body}),cache:"no-store"});
    const value=await r.json().catch(()=>({}));
    if(!r.ok){if(r.status===401||r.status===404&&action==="list")lock();throw Error(value.error||"Access unavailable.")}
    return value;
  }
  async function run(fn){
    if(busy)return;
    wait(true);say("");
    try{await fn()}catch(e){say(e.message)}finally{wait(false)}
  }
  const [picked,pick]=useState([]),[ready,start]=useState(false);
  const key=r=>gallery?r.id:r.username;
  const [issue,warn]=useState(""),[loading,progress]=useState(false);
  async function list(q=active){
    let page=0,cursor="",seen=new Set(),all=new Map();
    warn("");progress(true);pick([]);edit(null);filter(q);
    try{
      do{
        const d=gallery?await request("images",{cursor,prefix:q}):await request("list",{page,search:q});
        const before=all.size;
        for(const r of d.rows)all.set(key(r),r);
        show({...d,rows:[...all.values()]});
        setCount(String(d.count??d.total??""));
        page++;
        cursor=gallery?d.next:page*100<d.matched;
        if(!cursor)break;
        if(gallery?seen.has(cursor):before===all.size)throw Error("Results changed during loading. Refresh the list.");
        seen.add(cursor);
      }while(cursor);
    }catch(e){
      if(!all.size)show(d=>d?{rows:[],pending:true}:null);
      warn((all.size?"Partial list. ":"")+e.message);
      throw e;
    }finally{progress(false)}
  }
  async function enter(){
    show({rows:[],page:0,pending:true});
    await list("");
  }
  useEffect(()=>{
    let live=true;
    request("session").then(()=>live&&enter()).catch(e=>{if(live&&e.message!=="Sign in again.")say(e.message)}).finally(()=>{if(live)start(true)});
    const hide=()=>{live=false;lock();start(true)};
    window.addEventListener("pagehide",hide);
    return ()=>{live=false;window.removeEventListener("pagehide",hide)};
  },[]);
  useEffect(()=>{if(data){const id=setTimeout(()=>{lock();say("Session locked. Sign in again.")},1800000);return ()=>clearTimeout(id)}},[!!data]);
  useEffect(()=>{if(note){const timer=setTimeout(()=>say(""),6000);return ()=>clearTimeout(timer)}},[note]);
  const update=(k,v)=>edit({...user,[k]:v});
  const [unused,onlyUnused]=useState(false);
  const use=data?.usage, rows=(data?.rows||[]).filter(r=>!gallery||!unused||(!r.linked.length&&r.name.startsWith("linkitin/"))), chosen=rows.filter(r=>picked.includes(key(r)));
  function summary(c){
    return "Cloudinary: "+c.deleted+" deleted."+(c.shared?" "+c.shared+" shared, kept.":"")+(c.absent?" "+c.absent+" already missing.":"")+(c.review?" "+c.review+" changed, kept.":"")+(c.pending?" "+c.pending+" pending.":"")+(c.error?" "+c.error:"");
  }
  function retry(){
    if(!window.confirm("Retry pending Cloudinary deletions? Shared files will be kept."))return;
    run(async()=>{
      const result=await request("retryCleanup");
      metrics(null);await list();say(summary(result.cleanup));
    });
  }
  function remove(items){
    if(busy||!items.length)return;
    const links=gallery?new Set(items.flatMap(r=>r.linked)).size:0;
    const target=items.length===1?(gallery?items[0].name:"/"+items[0].username):items.length+(gallery?" images":" profiles");
    const warning=gallery?(links?links+" linked profile(s) may lose images. ":"")+"Other pages using these files may break. Profiles stay intact.":"Also delete unshared Fraame uploads from Cloudinary (profile photos and link icons), owner access, Echo and duos. External uses may break. The public count stays unchanged.";
    if(!window.confirm("Permanently delete "+target+"?\n\n"+warning))return;
    run(async()=>{
      let removed=0,unconfirmed=0,problem="";
      const totals={deleted:0,shared:0,review:0,absent:0,pending:0};
      const step=gallery?24:15;
      for(let i=0;i<items.length;i+=step){
        try{
          const result=await request(gallery?"removeImages":"removeProfiles",{selected:items.slice(i,i+step).map(({id,username,version})=>({id,username,version}))});
          removed+=result.removed.length;
          if(!gallery&&result.cleanup){
            for(const k of ["deleted","shared","review","absent","pending"])totals[k]+=result.cleanup[k]||0;
            if(result.cleanup.error)totals.error=result.cleanup.error;
          }
          unconfirmed+=result.unconfirmed||0;
          if(unconfirmed)break;
        }catch(e){problem=e.message;break}
      }
      pick([]);edit(null);metrics(null);
      const msg=removed+" "+(gallery?"image":"profile")+(removed===1?"":"s")+" deleted."+(gallery?"":" "+summary(totals))+(unconfirmed?" "+unconfirmed+" unconfirmed. Check Cloudinary.":"")+(problem?" "+problem:"");
      if(!removed&&!unconfirmed&&problem){warn(msg);throw Error(msg)}
      try{await list()}catch(e){throw Error(msg+" "+e.message)}
      if(problem||unconfirmed)warn(msg+" Review remaining items.");
      say(msg);
    });
  }
  const checkbox=r=><label className="tick"><input type="checkbox" aria-label={"Select "+(r.name||key(r))} checked={picked.includes(key(r))} onChange={e=>pick(e.target.checked?[...picked,key(r)]:picked.filter(k=>k!==key(r)))}/></label>;
  return <main className="control">
    <Head><title>Fraame · Admin</title><meta name="robots" content="noindex,nofollow"/></Head>
    <style>{css}</style>
    <header><b>Fraame <small>Admin</small></b>{data&&<button disabled={busy||loading} onClick={()=>run(async()=>{await request("logout");lock()})}>Sign out</button>}</header>
    {data&&<nav><a aria-current={!gallery?"page":undefined} href="/admin">Profiles</a><a aria-current={gallery?"page":undefined} href="/admin/cloudinary">Cloudinary</a></nav>}
    {note&&<p role="status" onClick={()=>say("")}>{note}</p>}
    {issue&&data&&<section role="alert">{issue} <button disabled={busy||loading} onClick={()=>run(()=>list())}>Refresh list</button></section>}
    <fieldset disabled={busy||loading}>
    {!ready&&!data?<p>Checking access…</p>:!data?<form className="login" onSubmit={e=>{e.preventDefault();const password=e.target.password.value;e.target.reset();run(async()=>{await request("login",{password});await enter()})}}>
      <h1>Admin sign in</h1><label>Password<input type="password" name="password" autoComplete="current-password" required/></label>
      <button className="dark">{busy?"Checking…":"Sign in"}</button></form>:data.pending?<button onClick={()=>run(enter)}>{busy||loading?"Loading…":"Reload"}</button>:user?
      <section><button onClick={()=>{edit(null);say("")}}>‹ Profiles</button><h1>/{user.username}</h1>
        <form onSubmit={e=>{e.preventDefault();run(async()=>{await request("save",{username:user.username,version:user.version,data:user});await list();say("Profile saved.")})}}>
        <label>Name<input required maxLength={80} value={user.name} onChange={e=>update("name",e.target.value)}/></label>
        <label>About me<textarea maxLength={500} rows={4} value={user.aboutme} onChange={e=>update("aboutme",e.target.value)}/></label>
        <label>Birthday<input type="date" value={user.dob} onChange={e=>update("dob",e.target.value)}/></label>
        <label>Badge<select value={user.role} onChange={e=>update("role",e.target.value)}><option value="">None</option>{roles.map(([id,title],i)=><option key={id+i} value={id}>{title}</option>)}</select></label>
        <label>Itin score<input type="number" required min="0" step="1" value={user.itinScore} onChange={e=>update("itinScore",e.target.value===""?"":Number(e.target.value))}/></label>
        <label>Social account<select value={app} onChange={e=>select(e.target.value)}>{Object.entries(PLAT).map(([k,v])=><option key={k} value={k}>{v[3]}{user.socialProfiles[k]?" ✓":""}</option>)}</select></label>
        <label>{PLAT[app][3]}<input maxLength={180} value={user.socialProfiles[app]||""} onChange={e=>update("socialProfiles",{...user.socialProfiles,[app]:e.target.value})}/></label>
        <button className="dark">Save changes</button></form>

        <button className="danger" onClick={()=>remove([user])}>Delete profile</button>
      </section>:<>
      <h1>{gallery?"Image library":"Profiles"}</h1>
      {!gallery&&data.pendingImages>0&&<section><b>{data.pendingImages} Cloudinary files pending</b><p>Profiles are gone. Retry up to 24 pending uploads at a time.</p><button onClick={retry}>Retry cleanup</button></section>}
      {!gallery?<div className="stats"><section><small>Stored profiles</small><h2>{data.total.toLocaleString()}</h2>
        <form className="line" onSubmit={e=>{e.preventDefault();run(async()=>{await request("counter",{previous:data.count,count:Number(count)});show({...data,count:Number(count)});say("Public count saved.")})}}>
        <label>Public count<input required type="number" min="0" step="1" value={count} onChange={e=>setCount(e.target.value)}/></label><button className="dark">Save</button></form></section>
        <section><small>Database · data + indexes</small><h2>{size(use.bytes)}</h2>
        {use.limit&&use.bytes!=null&&<progress max={use.limit} value={use.bytes}/>}
        <small>{use.limit?"Budget "+size(use.limit):"Budget not configured"} · Allocated {size(use.allocated)}</small></section></div>:
        <section><label style={{display:"flex",alignItems:"center",gap:10}}><input type="checkbox" checked={unused} onChange={e=>{pick([]);onlyUnused(e.target.checked)}}/>Show unlinked Fraame uploads only</label><p>Review older photos and icons before deleting. A missing profile match does not rule out use elsewhere.</p></section>}
      <section style={{marginTop:12}}>
        <button onClick={()=>run(async()=>metrics(await request("usage")))}>Check Cloudinary and Echo usage</button>
        {extra?.cloudError&&<p>{extra.cloudError}</p>}
        {extra&&<><p>Echo today · {extra.units.toLocaleString()} / 9,600 local units reserved (UTC)</p>
        <p>Cloudinary storage · {size(extra.cloud?.bytes)}{extra.cloud?.limit?" / "+size(extra.cloud.limit):""}</p>
        {extra.cloud?.creditLimit&&<small>Account credits · {extra.cloud.credits} / {extra.cloud.creditLimit}</small>}</>}
      </section>

      <form className="line search" onSubmit={e=>{e.preventDefault();run(()=>list(gallery?query.trim():query.trim().toLowerCase()))}}>
        <input aria-label="Search" type="search" placeholder={gallery?"Public ID prefix, e.g. linkitin/":"Username prefix"} maxLength={gallery?150:24} value={query} onChange={e=>search(e.target.value)}/><button className="dark">Search</button></form>
      <p>{rows.length} {gallery?"image":"profile"}{rows.length===1?"":"s"}{loading?" · Loading…":""}</p>
      <div className="bar"><label><input type="checkbox" disabled={!rows.length||!!issue||loading} checked={!!rows.length&&chosen.length===rows.length} onChange={e=>pick(e.target.checked?rows.map(key):[])}/> Select all</label>
      <button className="danger" disabled={!chosen.length} onClick={()=>remove(chosen)}>Delete selected ({chosen.length})</button></div>
      {!loading&&!rows.length&&<p>No results. Clear search and try again.</p>}
      <div className={gallery?"gallery":"people"}>{rows.map(r=>gallery?
        <section key={r.id}>{r.src?<a href={r.src} target="_blank" rel="noreferrer"><img loading="lazy" decoding="async" src={r.src} alt={r.name} referrerPolicy="no-referrer" onError={e=>{e.currentTarget.style.display="none";e.currentTarget.nextElementSibling.hidden=false}}/><span hidden>Open original ↗</span></a>:<div className="empty">No preview</div>}
        <b>{r.name}</b><small>{r.width} × {r.height} · {r.format} · {r.bytes<1048576?Math.ceil(r.bytes/1024)+" KB":size(r.bytes)}</small>
        {r.linked.length?<strong>Used by {r.linked.map(n=>"/"+n).join(", ")}</strong>:<small>No profile match</small>}
        <div>{checkbox(r)}<button className="danger" onClick={()=>remove([r])}>Delete</button></div></section>:
        <div key={r.username}>{checkbox(r)}<button className="row" onClick={()=>run(async()=>{edit(await request("get",{username:r.username}));window.scrollTo(0,0)})}><span>{r.name}<small>/{r.username} · {r.itinScore} pts</small></span><em>Edit</em></button><button className="danger" onClick={()=>remove([r])}>Delete</button></div>)}</div>
    </>}</fieldset>
  </main>
}
const css=`
.control{width:min(94%,900px);margin:auto;padding:18px 0 70px;color:#1e2446;font:15px/1.45 system-ui;overflow-wrap:anywhere;--ink:#232c56;--lite:#eef0fa}
.control *{box-sizing:border-box;min-width:0}
.control header,.control nav,.control footer,.control .bar,.control .line,.control .people>div,.control .gallery section>div,.control .row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.control header b{font-size:24px;letter-spacing:-1px}
.control small{font-size:13px;color:#565e7b;font-weight:500;display:block;letter-spacing:0}
.control header small{display:inline}
.control nav{margin:20px 0;background:var(--lite);border-radius:18px;padding:4px}
.control nav a{flex:1;color:inherit;text-align:center;text-decoration:none;padding:12px;border-radius:15px;font-weight:700}
.control nav a[aria-current],.control .dark{color:white;background:var(--ink)}
.control fieldset{border:0;margin:0;padding:0}
.control :disabled{opacity:.55;cursor:default}
.control h1{font-size:30px;letter-spacing:-1px;margin:14px 0}
.control h2{font-size:26px;margin:2px 0 14px}
.control button{cursor:pointer;font:700 14px system-ui;color:var(--ink);border:0;background:var(--lite);border-radius:12px;padding:10px 14px;min-height:44px}
.control button:active{filter:brightness(.92)}
.control .danger{background:#ffe9ed;color:#a4213e}
.control section,.control .people,.control .login{background:white;border:1px solid #dce0ee;border-radius:20px;padding:18px}
.control .login{max-width:410px;margin:12vh auto}
.control label{font-size:14px;font-weight:650;display:block}
.control form:not(.line){display:grid;gap:16px;margin:14px 0}
.control input:not([type=checkbox]),.control textarea,.control select{appearance:none;background:#f8f9fe;color:var(--ink);border:1px solid #ccd2e4;border-radius:12px;display:block;padding:11px;font:16px system-ui;width:100%;margin:5px 0 0}
.control .line button{flex:none;white-space:nowrap}.control .line{align-items:flex-end}
.control .line label{flex:1}
.control progress{width:100%;accent-color:#6458da}
.control .stats,.control .gallery{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.control .search,.control footer{margin:20px 0}
.control .bar{position:sticky;top:0;background:#f6f7ff;z-index:2;border-radius:14px;padding:6px 8px;margin:0 0 12px}
.control .bar label,.control .tick{display:flex;align-items:center;gap:8px;cursor:pointer;min-height:44px}
.control .tick{justify-content:center;width:38px;flex-shrink:0}
.control input[type=checkbox]{appearance:auto;width:21px;height:21px;accent-color:#5241b8;margin:0;cursor:pointer;flex-shrink:0}
.control .people{padding:0 10px}
.control .people>div{padding:10px 0;gap:4px}
.control .people>div+div{border-top:1px solid #eceef7}
.control .row{flex:1;background:none;text-align:left;padding:4px;font-size:16px}
.control em{font:700 14px system-ui;color:#5747b5;flex-shrink:0}
.control .gallery section{display:flex;flex-direction:column;gap:5px;padding:10px;font-size:14px}
.control .gallery section>div:last-child{margin-top:auto}
.control .gallery img,.control .empty{display:block;width:100%;aspect-ratio:1;object-fit:contain;background:#f1f2fb;border-radius:12px}
.control strong{color:#994317;font-size:13px}
.control [role=status]{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);background:#222744;color:white;padding:12px 18px;border-radius:14px;z-index:3;width:max-content;max-width:94%}
@media(min-width:650px){.control .gallery{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:560px){.control .stats{grid-template-columns:1fr}.control button{padding:9px 10px;font-size:13px}.control .bar label{font-size:13px}.control .gallery{gap:8px}}
`;


