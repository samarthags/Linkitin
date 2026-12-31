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
export default function Admin(){
  const [data,show]=useState(null),[busy,wait]=useState(false),[note,say]=useState(""),[user,edit]=useState(null);
  const [query,search]=useState(""),[active,filter]=useState(""),[count,setCount]=useState(""),[confirm,type]=useState(""),[app,select]=useState("instagram");
  const [extra,metrics]=useState(null);
  function lock(){metrics(null);show(null);edit(null);type("");search("");filter("");setCount("")}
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
  async function list(page=0,q=active){
    const d=await request("list",{page,search:q});
    show(d);setCount(String(d.count??d.total));filter(q);edit(null);type("");
  }
  useEffect(()=>{
    let live=true;
    request("list",{page:0}).then(d=>{if(live){show(d);setCount(String(d.count??d.total))}}).catch(()=>{});
    const hide=()=>{live=false;lock()};
    window.addEventListener("pagehide",hide);
    return ()=>{live=false;window.removeEventListener("pagehide",hide)};
  },[]);
  useEffect(()=>{if(data){const id=setTimeout(()=>{lock();say("Session locked. Sign in again.")},1800000);return ()=>clearTimeout(id)}},[!!data]);
  const update=(k,v)=>edit({...user,[k]:v});
  const use=data?.usage;
  return <main className="control">
    <Head><title>Fraame · Admin</title><meta name="robots" content="noindex,nofollow"/></Head>
    <style>{css}</style>
    <header><b>Fraame <small>Admin</small></b>{data&&<button disabled={busy} onClick={()=>run(async()=>{await request("logout");lock()})}>Sign out</button>}</header>
    {note&&<p role="status">{note}</p>}
    <fieldset disabled={busy}>
    {!data?<form className="login" onSubmit={e=>{e.preventDefault();const password=e.target.password.value;e.target.reset();run(async()=>{await request("login",{password});await list(0,"")})}}>
      <h1>Admin sign in</h1><label>Password<input type="password" name="password" autoComplete="current-password" required/></label>
      <button className="dark">{busy?"Checking…":"Sign in"}</button></form>:user?
      <section><button onClick={()=>{edit(null);type("");say("")}}>‹ Profiles</button>
        <h1>/{user.username}</h1>
        <form onSubmit={e=>{e.preventDefault();run(async()=>{await request("save",{username:user.username,version:user.version,data:user});await list(data.page);say("Profile saved.")})}}>
        <label>Name<input required maxLength={80} value={user.name} onChange={e=>update("name",e.target.value)}/></label>
        <label>About me<textarea maxLength={500} rows={4} value={user.aboutme} onChange={e=>update("aboutme",e.target.value)}/></label>
        <label>Birthday<input type="date" value={user.dob} onChange={e=>update("dob",e.target.value)}/></label>
        <label>Badge<select value={user.role} onChange={e=>update("role",e.target.value)}><option value="">None</option>{roles.map(([id,title],i)=><option key={id+i} value={id}>{title}</option>)}</select></label>
        <label>Itin score<input type="number" required min="0" step="1" value={user.itinScore} onChange={e=>update("itinScore",e.target.value===""?"":Number(e.target.value))}/></label>
        <label>Social account<select value={app} onChange={e=>select(e.target.value)}>{Object.entries(PLAT).map(([k,v])=><option key={k} value={k}>{v[3]}{user.socialProfiles[k]?" ✓":""}</option>)}</select></label>
        <label>{PLAT[app][3]}<input maxLength={180} value={user.socialProfiles[app]||""} onChange={e=>update("socialProfiles",{...user.socialProfiles,[app]:e.target.value})}/></label>
        <button className="dark">Save changes</button></form>
        <details><summary>Delete profile</summary>
        <p>This permanently removes the profile, its owner access, Echo and duo records. Cloudinary uploads and the public counter stay unchanged.</p>
        <label>Type {user.username} to confirm<input autoComplete="off" autoCapitalize="none" value={confirm} onChange={e=>type(e.target.value)}/></label>
        <button className="danger" disabled={confirm!==user.username} onClick={()=>run(async()=>{await request("delete",{username:user.username,version:user.version,confirm});await list(0);say("Profile deleted.")})}>Permanently delete</button></details>
      </section>:<>
      <h1>Profiles</h1>
      <div className="stats"><section><small>Stored profiles</small><h2>{data.total.toLocaleString()}</h2>
        <details><summary>Public count · {data.count??"Unset"}</summary>
        <form onSubmit={e=>{e.preventDefault();if(window.confirm("Set the public profile count to "+count+"?"))run(async()=>{await request("counter",{previous:data.count,count:Number(count)});await list(data.page);say("Public count saved.")})}}>
        <input aria-label="Public count" required type="number" min="0" step="1" value={count} onChange={e=>setCount(e.target.value)}/><button>Update count</button></form></details></section>
      <section><small>MongoDB · data + indexes</small><h2>{size(use.bytes)}</h2>
      {use.limit&&use.bytes!=null&&<progress max={use.limit} value={use.bytes}/>}
      <small>{use.limit?"Budget "+size(use.limit):"Budget not configured"} · Allocated {size(use.allocated)}</small></section></div>
      <section style={{marginTop:12}}>
        <button onClick={()=>run(async()=>metrics(await request("usage")))}>Check Cloudinary and Echo usage</button>
        {extra&&<><p>Echo today · {extra.units.toLocaleString()} / 9,600 local units reserved (UTC)</p>
        <p>Cloudinary storage · {size(extra.cloud?.bytes)}{extra.cloud?.limit?" / "+size(extra.cloud.limit):""}</p>
        {extra.cloud?.creditLimit&&<small>Account credits · {extra.cloud.credits} / {extra.cloud.creditLimit}</small>}</>}
      </section>
      <form className="search" onSubmit={e=>{e.preventDefault();run(()=>list(0,query.toLowerCase()))}}><input aria-label="Search by username" placeholder="Search by username" maxLength={24} value={query} onChange={e=>search(e.target.value)}/><button className="dark">Search</button></form>
      <section>{!data.rows.length&&"No matching profiles."}{data.rows.map(r=><button className="row" key={r.username} onClick={()=>run(async()=>{edit(await request("get",{username:r.username}));type("");window.scrollTo(0,0)})}><span>{r.name}<small>fraa.me/{r.username}</small></span><span>{r.itinScore||0} pts ›</span></button>)}</section>
      <footer><button disabled={!data.page} onClick={()=>run(()=>list(data.page-1))}>Previous</button>{data.matched} results<button disabled={(data.page+1)*15>=data.matched} onClick={()=>run(()=>list(data.page+1))}>Next</button></footer>
    </>}</fieldset>
  </main>
}
const css=`
body{margin:0}.control{max-width:760px;margin:auto;padding:24px 18px 80px;font:500 15px/1.5 "DM Sans Variable",sans-serif;overflow-wrap:anywhere}
.control *{box-sizing:border-box;min-width:0}.control fieldset{margin:0;padding:0;border:none}
.control :is(header,footer,.search,.row){display:flex;align-items:center;justify-content:space-between;gap:10px;margin:16px 0}
.control b{font-size:24px;letter-spacing:-1px}.control :is(h1,h2){letter-spacing:-.055em;margin:20px 0 12px}
.control small{display:block;font-size:13px;letter-spacing:0;color:var(--sub)}
.control :is(button,input,textarea,select){font:inherit;color:inherit;padding:12px 14px;border:none;border-radius:14px;background:var(--soft)}
.control .search button,.control footer button{flex:none;white-space:nowrap}.control button,.control summary{cursor:pointer;font-weight:700}.control button:disabled{opacity:.45}
.control :is(input,textarea,select,progress){display:block;width:100%;font-size:16px;margin:5px 0;accent-color:var(--toneInk)}
.control label{display:block;margin:14px 0;font-weight:650}
.control section,.control .login{background:#fff;padding:20px;border-radius:22px}
.control .login{max-width:400px;margin:12vh auto}.control .dark{background:var(--toneInk);color:white}
.control .row{background:none;width:100%;text-align:left;border-radius:0;margin:0;padding:15px 0;border-bottom:1px solid var(--soft)}
.control .row span:last-child{flex-shrink:0}.control .stats{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(235px,1fr))}
.control details{margin:18px 0 0}.control .danger{background:#962c42;color:white}.control [role=status]{position:sticky;top:8px;background:var(--toneInk);color:white;padding:12px;border-radius:14px;z-index:5}
`;
