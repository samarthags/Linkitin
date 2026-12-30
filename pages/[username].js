import { publicUser } from "../lib/publicUser";

import { useRef } from "react";
import Head from "next/head";
import { useEffect, useState } from "react";
import clientPromise from "../lib/mongodb";
import ItinScoreBadge from "../components/ItinScoreBadge";

import { PLAT, socialUrl, roleInfo, moods, visibleLink } from "../lib/design";
import QR from "../components/QR";
function linkIcon(title = "") {
  if (/shop|store|buy/i.test(title)) return "fas fa-bag-shopping";
  if (/portfolio|work/i.test(title)) return "fas fa-briefcase";
  if (/video|watch/i.test(title)) return "fas fa-play";
  if (/contact|book/i.test(title)) return "fas fa-envelope";
  return "fas fa-link";
}
const safeUrl = (u = "") => (/^(https?:|mailto:|tel:)/i.test(u) ? u : "#");

function birthDetails(value, today) {
  if (!today || typeof value !== "string") return null;
  const date = value.split("T")[0];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const day = new Date(date + "T00:00:00Z");
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0,10) !== date) return null;
  const month = day.getUTCMonth();
  let age = today.getFullYear() - day.getUTCFullYear();
  if (today.getMonth() < month ||
      (today.getMonth() === month && today.getDate() < day.getUTCDate())) age--;
  if (age < 1) return null;
  const dob = day.toLocaleDateString("en-GB", {
    day:"numeric", month:"short", year:"numeric", timeZone:"UTC"
  });
  return { age: age + " y/o", dob };
}

function BirthdayBadge({ details }) {
  const [birthday, setBirthday] = useState(false);
  useEffect(() => {
    let timer;
    function schedule() {
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(() => setBirthday(prev => !prev), 4000);
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [birthday]);
  return (
    <button type="button" className="pill cake" aria-pressed={birthday}
      aria-label={"Age " + details.age + ", born " + details.dob + ". Switch display"}
      onClick={() => setBirthday(prev => !prev)}>
      <i className="fas fa-cake-candles" aria-hidden="true" />
      <span className="dateSwap" aria-hidden="true">
        <span data-on={!birthday}>{details.age}</span>
        <span data-on={birthday}>{details.dob}</span>
      </span>
    </button>
  );
}

const track = (username, event, target) =>
  fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, event, target }),
    keepalive: true,
  }).catch(() => {});

const visionRoot = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304";
const modelsRoot = "https://storage.googleapis.com/mediapipe-models/";
async function readPersona(src, signal) {
  const image = new Image();
  image.referrerPolicy="no-referrer";
  image.crossOrigin = "anonymous";
  image.src = src;
  await image.decode();
  signal.throwIfAborted();
  const input = document.createElement("canvas");
  const ratio = Math.min(1,1280/Math.max(image.width,image.height));
  const w = input.width = Math.max(1,Math.round(image.width*ratio));
  const h = input.height = Math.max(1,Math.round(image.height*ratio));
  const ctx = input.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(image,0,0,w,h);
  
  try {
  const moduleURL = visionRoot+"/vision_bundle.mjs";
  const {FilesetResolver,FaceLandmarker,ImageSegmenter} =
    await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ moduleURL);
  const files = await FilesetResolver.forVisionTasks(visionRoot+"/wasm");
  signal.throwIfAborted();
  const detector = await FaceLandmarker.createFromOptions(files,{
    baseOptions:{modelAssetPath:modelsRoot+"face_landmarker/face_landmarker/float16/1/face_landmarker.task"},
    numFaces:3, minFaceDetectionConfidence:.4, runningMode:"IMAGE"
  });
  let faces;
  try {
    signal.throwIfAborted();
    faces = detector.detect(input).faceLandmarks;
    // Retry distant faces in overlapping crops.
    if (!faces.length) {
      const side = Math.round(Math.min(w,h)*.68);
      const crop = document.createElement("canvas");
      crop.width = crop.height = side;
      for(const [x,y] of [[.5,.5],[.5,0],[.5,1],[0,0],[1,0],[0,.5],[1,.5]]) {
        signal.throwIfAborted();
        const x0 = Math.round((w-side)*x), y0 = Math.round((h-side)*y);
        crop.getContext("2d").drawImage(input,x0,y0,side,side,0,0,side,side);
        faces = detector.detect(crop).faceLandmarks.map(f=>f.map(p=>({
          x:(x0+p.x*side)/w,y:(y0+p.y*side)/h
        })));
        if(faces.length) break;
      }
    }
  } finally { detector.close(); }
  if (!faces.length) return null;
  const size = f => Math.hypot((f[10].x-f[152].x)*w,(f[10].y-f[152].y)*h);
  const face = faces.sort((a,b)=>size(b)-size(a))[0];
  const pts = face.map(p=>[p.x*w,p.y*h]);


  // Run segmentation on a close crop, even when the original is a full-body shot.
  const span=Math.max(size(face),Math.hypot(pts[234][0]-pts[454][0],pts[234][1]-pts[454][1]));
  if(span<36)return null;
  const side=span*2.65;
  const left=(pts[234][0]+pts[454][0])/2-side/2;
  const top=(pts[10][1]+pts[152][1])/2-side*.62;
  const tile=document.createElement("canvas");
  tile.width=tile.height=640;
  tile.getContext("2d").drawImage(input,left,top,side,side,0,0,640,640);
  const anchors=pts.map(([x,y])=>[(x-left)*640/side,(y-top)*640/side]);
  let mask;
  try {
    const segmenter = await ImageSegmenter.createFromOptions(files,{
      baseOptions:{modelAssetPath:modelsRoot+"image_segmenter/selfie_multiclass_256x256/float32/1/selfie_multiclass_256x256.tflite"},
      outputCategoryMask:true,outputConfidenceMasks:false,runningMode:"IMAGE"
    });
    try {
      signal.throwIfAborted();
      const result = segmenter.segment(tile);
      try {
        const m = result.categoryMask;
        mask = {w:m.width,h:m.height,data:m.getAsUint8Array().slice()};
      } finally { result.close(); }
    } finally { segmenter.close(); }
  } catch { signal.throwIfAborted(); }
  signal.throwIfAborted();
  if(!mask)return null;
  const px=tile.getContext("2d").getImageData(0,0,640,640);
  const d=px.data,N=640,total=N*N;
  const field=new Uint8Array(total),queue=new Int32Array(total);
  const [cx,cy]=anchors[168],chin=anchors[152][1];
  let start=-1,best=Infinity;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const i=y*N+x;
    if(d[4*i+3]<200)continue;
    const k=mask.data[Math.floor(y*mask.h/N)*mask.w+Math.floor(x*mask.w/N)];
    if(k===1||k===3||(k===5&&y<chin-18&&Math.abs(x-320)<170)){
      field[i]=1;
      const dist=(x-cx)**2+(y-cy)**2;
      if(dist<best){best=dist;start=i}
    }
  }
  if(start<0||best>3600)return null;
  let end=1,x0=N,y0=N,x1=0,y1=0;
  queue[0]=start;field[start]=2;
  function push(j){if(field[j]===1){field[j]=2;queue[end++]=j}}
  for(let l=0;l<end;l++){
    const i=queue[l],x=i%N,y=Math.floor(i/N);
    x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
    if(x)push(i-1);if(x<N-1)push(i+1);push(i-N);push(i+N);
  }
  if(end<15000)return null;
  // Soften jagged segmentation and compress shading while retaining facial detail.
  const matte=tile.getContext("2d").createImageData(N,N);
  for(let i=0;i<total;i++)matte.data[i*4+3]=field[i]===2?255:0;
  const layer=document.createElement("canvas");layer.width=layer.height=N;
  const brush=layer.getContext("2d",{willReadFrequently:true});
  brush.putImageData(matte,0,0);
  // Separable box averaging works on mobile browsers without Canvas filters.
  function blur(data,r,channel){
    const tmp=new Float32Array(total),out=new Float32Array(total);
    for(let j=0;j<N;j++){
      let sum=0;
      for(let x=-r;x<N;x++){
        if(x+r<N)sum+=data[4*(j*N+x+r)+channel];
        if(x-r>0)sum-=data[4*(j*N+x-r-1)+channel];
        if(x>=0)tmp[j*N+x]=sum/(2*r+1);
      }
    }
    for(let x=0;x<N;x++){
      let sum=0;
      for(let j=-r;j<N;j++){
        if(j+r<N)sum+=tmp[(j+r)*N+x];
        if(j-r>0)sum-=tmp[(j-r-1)*N+x];
        if(j>=0)out[j*N+x]=sum/(2*r+1);
      }
    }
    return out;
  }
  const alpha=blur(matte.data,5,3);
  const shade=[0,1,2].map(k=>blur(d,3,k));
  for(let i=0;i<total;i++){
    const j=4*i;
    d[j+3]=Math.min(255,Math.max(0,(alpha[i]-86)*5));
    if(!d[j+3])continue;
    const lum=.3*shade[0][i]+.58*shade[1][i]+.12*shade[2][i];
    const edge=Math.abs(shade[1][i]-shade[1][i-2])+Math.abs(shade[1][i]-shade[1][i-2*N]);
    for(let c=0;c<3;c++){
      const v=shade[c][i]*.68+d[j+c]*.32;
      const tone=(v-lum)*1.17+lum*1.05+(.35*(Math.round(lum/32)*32-lum));
      d[j+c]=Math.max([26,23,40][c],tone-Math.min(34,(edge||0)*.5)+[6,1,3][c]);
    }
  }
  brush.putImageData(px,0,0);
  const sidePx=Math.max(x1-x0,y1-y0)+38;
  const out=document.createElement("canvas");out.width=out.height=sidePx;
  const pen=out.getContext("2d");
  const ox=(sidePx-x0-x1)/2,oy=(sidePx-y0-y1)/2;
  for(let a=0;a<6.29;a+=.16)pen.drawImage(layer,ox+9*Math.cos(a),oy+9*Math.sin(a));
  pen.globalCompositeOperation="source-in";pen.fillStyle="white";pen.fillRect(0,0,sidePx,sidePx);
  pen.globalCompositeOperation="source-over";pen.drawImage(layer,ox,oy);
  const ax=Math.max(0,left+(x0-32)*side/N),ay=Math.max(0,top+(y0-32)*side/N);
  return {src:out.toDataURL(),crop:[ax/w,ay/h,Math.min(1,(left+(x1+32)*side/N)/w),Math.min(1,(top+(y1+32)*side/N)/h)]};
  }catch{return null}
}

const personaTopics=[
  ["film",/actor|actress|cinema|theatre|performer/],["code",/cod(er|ing|e)|developer|software|programming|websites?|javascript|python|react\b|full.stack/],
  ["art",/drawing|paint|sketch|design|illustrat|\bart(ist)?\b/],
  ["volley",/volley/],["cricket",/cricket|\bipl\b/],["ball",/football|basketball|soccer|sport/],
  ["camera",/photo|camera|film|editing|editor|videograph/],
  ["game",/game|gaming|esports/],["music",/music|singer|guitar|piano|dj\b|songs?|danc/],
  ["book",/read|writing|book|author|student|study|learn/],
  ["travel",/travel|explor|tour|trek|hiking/],["fitness",/fitness|gym|training|workout/],
  ["growth",/business|founder|entrepreneur|marketing|invest/],["coffee",/coffee|tea\b|cafe/]
];

function Charm({type}){
  const ink="#25203e", white="#fff8e9", mint="#83dfc7", pink="#ff896f", purple="#ab9afa";
  const ball=<><circle r="25" fill={white}/><path d="M0 0Q-8-15 6-24M0 0Q-10 15-25 8M0 0Q17 0 19 16M-8-23Q-20-8-12 10M-20 15Q-6 24 11 10M6-14Q22-12 25 0" fill="none"/></>;
  const icons={
    film:<><rect x="-27" y="-10" width="54" height="35" rx="5" fill={ink}/><path d="M-6 0v16L9 8Z" fill={white} stroke="none"/><g className="clapTop" transform="rotate(-15 -27 -12)"><rect x="-27" y="-23" width="55" height="13" rx="3" fill={purple}/><path d="M-20-21l6 9M-5-21l6 9M10-21l6 9" stroke={white} strokeWidth="5"/></g></>,
    code:<><rect x="-30" y="-21" width="60" height="42" rx="10" fill={ink}/><path d="M-12-7l-8 7 8 7M12-7l8 7-8 7M4-12l-8 24" fill="none" stroke={mint} strokeWidth="4"/></>,
    art:<><path fill={white} d="M-8 25C-34 20-32-14-11-23S33-12 26 5C22 15 4 0 4 14Q5 28-8 25Z"/>{[[-16,6,pink],[-12,-9,purple],[1,-15,mint],[14,-8,"#ffc949"]].map(([x,y,c])=><circle key={x} cx={x} cy={y} r="5" fill={c} stroke="none"/>)}
    <path d="M-1 21L22-14L28-8L3 24Z" fill="#ffc956"/><path d="M22-14Q18-22 32-28Q34-7 28-8Z" fill={pink}/></>,
    volley:ball,ball,cricket:<><circle r="23" fill={pink}/><path d="M-9-21L9 21M-14-18L4 22" stroke={white}/></>,
    camera:<><path fill={purple} d="M-26-14H-12L-8-21H8L12-14H26V19H-26Z"/><circle r="12" fill={ink}/><circle cx="-3" cy="-3" r="5" fill={mint}/><path d="M16-7h4"/></>,
    game:<><path fill={purple} d="M-20-16Q-27-15-30 12Q-29 28-13 12H13Q32 28 30 12Q27-16 19-16Z"/><path d="M-20-2h12m-6-6V4" strokeWidth="4"/><circle cx="12" r="3" fill={pink}/><circle cx="20" cy="-6" r="3" fill={white}/></>,
    music:<path fill={pink} d="M-13-17L19-24V9A10 8 0 1 1 12 1V-12L-6-8V17A10 8 0 1 1-13 9Z"/>,
    book:<><path fill={white} d="M0-15Q-10-22-26-19V16Q-8 13 0 20Q9 13 26 16V-19Q11-22 0-15V20Z"/><path d="M9-19v17l5-5 5 5v-18" fill={pink}/></>,
    travel:<path fill={mint} d="M-29-2L29-24L10 25L0 6L22-18L-6 3Z"/>,
    fitness:<><path strokeWidth="7" d="M-28 0H28"/>{[-19,19].map(x=><rect key={x} x={x-6} y="-18" width="12" height="36" rx="4" fill={pink}/>)}</>,
    growth:<><path strokeWidth="9" stroke={mint} d="M-16 20V12M0 20V3M16 20V-7"/><path fill="none" d="M-22 0l16-14 7 5 20-15m-11 0h11v11"/></>,
    coffee:<><path d="M10-7Q35-11 23 8L12 11" fill="none"/><path d="M-20-10H15Q16 23-3 21Q-21 20-20-10" fill={pink}/><path strokeWidth="3" d="M-6-17l2-8M3-17l2-8"/></>,
    star:<path fill="#ffd273" d="M0-28L8-9L28-7L13 6L18 25L0 15L-18 25L-13 6L-28-7L-8-9Z"/>
  };
  return <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">{icons[type]}</g>
}

function Persona({user}){
  const [state,setState]=useState({});
  const [busy,setBusy]=useState("status");
  const [issue,report]=useState("");
  const [style,pick]=useState("cel");
  const [allowed,permit]=useState(false);

  const [broken,setBroken]=useState(false);

  const [ready,show]=useState(false);
  const [retry,reload]=useState(0);
  const name=user.username;
  const url="/api/persona?username="+encodeURIComponent(name);
  const rev=state.draft||state.live;

  const preview=state.draft?"draft":"live";
  const image=rev?url+"&action="+preview+"&revision="+encodeURIComponent(rev):user.avatar;
  useEffect(()=>{
    const controller=new AbortController();
    fetch(url+"&action=status",{signal:controller.signal,cache:"no-store"}).then(r=>{
      if(!r.ok)throw Error();return r.json()
    }).then(v=>{if(!controller.signal.aborted)setState(v)})
      .catch(()=>{if(!controller.signal.aborted)report("Couldn’t load Persona. Check the connection and try again.")})
      .finally(()=>{if(!controller.signal.aborted)setBusy("")});
    return ()=>controller.abort()
  },[url,retry]);
  async function run(action){
    if(busy)return;
    report("");setBusy(action);
    try{
      const response=await fetch("/api/persona",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({username:name,action,style,crop:cut?.crop,consent:allowed,revision:action==="remove"?state.live:state.draft})});
      const next=await response.json();
      if(!response.ok)throw Error(next.error||"Please try again.");
      setState(next);permit(false);show(false);setBroken(false);
    }catch(e){report(e.message||"Please try again.")}
    finally{setBusy("")}
  }
  const [cut,saveCut]=useState(null);
  const [drawing,draw]=useState(Boolean(user.avatar));
  const [reaction,react]=useState(0);
  useEffect(()=>{
    if(busy==="status")return;
    if(!user.avatar||cut||(rev&&!state.owner)){draw(false);return}
    const c=new AbortController();
    const stop=setTimeout(()=>{c.abort();draw(false)},30000);
    readPersona(user.avatar,c.signal).then(result=>{
      if(!c.signal.aborted)saveCut(result)
    }).catch(()=>{}).finally(()=>{clearTimeout(stop);if(!c.signal.aborted)draw(false)});
    return ()=>{clearTimeout(stop);c.abort()};
  },[user.avatar,busy==="status",state.owner,!!rev]);
  const role=user.interests?.role||"";
  const words=[role,roleInfo(role)?.[1],user.aboutme].join(" ").toLowerCase();
  const symbols=personaTopics.filter(([,rx])=>rx.test(words)).map(([t])=>t);
  if(user.favSong&&!symbols.includes("music"))symbols.push("music");
  if(!symbols.length)symbols.push("star");
  const props=symbols.slice(0,4);
  const head=rev&&!broken?image:cut?.src;
  const seed=Array.from(name).reduce((n,c)=>n+c.charCodeAt(0),0);
  return <figure className="magicPrint edition">
    <button className="emote" type="button" aria-label={"Animate "+user.name+"’s Persona"} onClick={()=>react(n=>n+1)}>
      <div className="glowInk" aria-hidden="true"/>
      <div key={reaction} className={reaction?"headPop reacting":"headPop"}>
        {head?<img key={head} className="headSticker" src={head} alt={"Face sticker of "+user.name}
          onLoad={()=>{if(rev&&!broken)show(true)}} onError={()=>{setBroken(true);report("Couldn’t load the saved sticker.")}}/>:
          drawing?<svg className="cutLoading" viewBox="0 0 100 100" aria-hidden="true">
            <path d="M50 9Q52 48 88 50Q52 53 50 91Q47 53 12 50Q47 48 50 9" fill="currentColor"/>
            <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="52 20"/>
          </svg>:<svg className="headSticker" viewBox="0 0 220 220" aria-hidden="true">
           <path d="M36 85L28 31Q29 21 45 28L85 48Q110 39 137 48L180 25Q194 22 192 39L184 87C240 230-21 230 36 85" stroke="white" strokeWidth="10" fill={["#ffa476","#a99cff","#65c9bd"][seed%3]}/>
           <g fill="#231e3a"><ellipse cx="77" cy="107" rx="10" ry="16"/><ellipse cx="144" cy="107" rx="10" ry="16"/></g>
           <path stroke="#231e3a" strokeLinecap="round" strokeWidth="6" fill="none" d="M94 133Q110 150 127 133"/>
           <path d="M47 133h18m91 0h18" stroke="#ff8077" strokeWidth="9" strokeLinecap="round"/>
          </svg>}
      </div>
      <svg className="propOrbit" viewBox="0 0 400 380" aria-hidden="true">
        {[[38,147],[296,40],[341,291],[119,343],[58,76],[365,180]].map(([x,y],i)=>
          <g key={i} transform={"translate("+x+" "+y+")"}><path className="popStar" style={{animationDelay:-i*.47+"s"}} d="M0-12Q1-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12" fill={i%2?"currentColor":"#ffbf56"}/></g>)}
        {props.map((type,i)=>{
          const [x,y,a]=[[62,92,-13],[336,119,13],[80,278,-9],[310,309,9]][i];
          return <g key={type} transform={"translate("+x+" "+y+") rotate("+a+")"}>
            <g className="propFloat" style={{animationDelay:(-.85*i)+"s"}}><Charm type={type}/></g>
          </g>
        })}
        {reaction>0&&<g key={reaction}>{Array.from({length:10},(_,i)=><g key={i} transform={"translate(200 184) rotate("+i*36+")"}><path className="popRay" d="M0 -108v-20" stroke={i%2?"currentColor":"#ff9679"} strokeWidth="5" strokeLinecap="round"/></g>)}</g>}
      </svg>
    </button>
    <figcaption><strong>✦ Persona</strong><span>Fraame/{name}</span>
      <small>{state.draft?"Private preview":rev?"AI sticker":drawing?"Cutting out…":cut?"Face sticker":"Mascot"}</small>
    </figcaption>
    <div className="notice" role="status">{busy==="generate"?"Drawing your portrait… Keep this tab open.":busy==="status"?"Loading Persona…":busy?"Saving…":issue}</div>
    {issue&&!busy&&<button className="reveal" type="button" onClick={()=>{setBroken(false);report("");reload(n=>n+1)}}>Reload Persona</button>}
    {state.owner&&<div className="studio">
      {state.draft?<><p>Only you can see this draft. It expires in 24 hours.</p>
        <button type="button" disabled={!!busy||!ready||broken} onClick={()=>run("publish")}>Publish portrait</button>
        <button type="button" disabled={!!busy} onClick={()=>run("discard")}>Discard draft</button></>:
        state.enabled?<><h3>{state.live?"Try another style":"Create an AI face sticker"}</h3>
        <div className="choices">{[["cel","3D Emoji"],["ink","Anime"],["wash","Clay"]].map(([id,label])=>
          <button type="button" key={id} aria-pressed={style===id} disabled={!!busy} onClick={()=>pick(id)}>{label}</button>)}</div>
        <label><input type="checkbox" checked={allowed} disabled={!!busy} onChange={e=>permit(e.target.checked)}/>
          <span>{user.avatar?"I have consent from everyone pictured to send this photo and interest themes to Cloudflare Workers AI for illustration and to share the result.":"Create a fictional character using my interest themes with Cloudflare Workers AI."} I’ll review the private draft before publishing.</span></label>
        <button type="button" disabled={!allowed||!!busy||drawing} onClick={()=>run("generate")}>Generate private preview</button>
        </>:<p>Cloudflare Workers AI generation hasn’t been configured.</p>}
      {state.live&&!state.draft&&<button type="button" disabled={!!busy} onClick={()=>{if(window.confirm("Remove your published portrait?"))run("remove")}}>Remove published portrait</button>}
    </div>}
  </figure>
}
function ProfilePanel({ user, children }) {
  const enabled = user.sponsorEnabled ?? Boolean(user.sponsorAmount);
  const tabs = [["Home","fa-house"],["Persona","fa-face-smile"]];
  if (enabled) tabs.push(["Sponsor","fa-heart"]);
  const [current, select] = useState(0);
  const [visited, visit] = useState(false);
  const rail = useRef(null);
  function switchPanel(i) {
    select(i);
    if (i === 1) visit(true);
    const bar = rail.current;
    if (i !== 0 && bar.getBoundingClientRect().top > innerHeight * .38 && innerWidth < 970) {
      requestAnimationFrame(()=>{
      if(bar.isConnected && bar.children[i]?.getAttribute("aria-selected")==="true") bar.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
      });
    }
  }
  function navigate(e) {
    const n = tabs.length;
    const i = {ArrowRight:(current+1)%n,ArrowLeft:(current+n-1)%n,Home:0,End:n-1}[e.key];
    if (typeof i !== "number") return;
    e.preventDefault();
    rail.current.children[i].focus({preventScroll:true});
    switchPanel(i);
  }
  return (
    <>
      <div ref={rail} className="actionRail" data-size={tabs.length} role="tablist" aria-label="Profile sections" onKeyDown={navigate}
        style={{"--tabs":tabs.length,"--offset":current*100+"%"}}>
        {tabs.map(([label,icon],i)=>(
          <button key={label} type="button" role="tab" id={"tab-"+i} aria-controls={"panel-"+i}
            aria-selected={current===i} tabIndex={current===i?0:-1} onClick={()=>switchPanel(i)}>
            <i className={"fas "+icon} aria-hidden="true"/>{label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="panel-0" aria-labelledby="tab-0" hidden={current!==0} tabIndex={0}>{children}</div>
      <div role="tabpanel" id="panel-1" aria-labelledby="tab-1" hidden={current!==1} tabIndex={0}>
        {visited && <Persona key={user.username+user.avatar} active={current===1} user={user}/>}
      </div>
      {enabled && <div role="tabpanel" id="panel-2" aria-labelledby="tab-2" hidden={current!==2} tabIndex={0}>
        {current===2 && <Sponsor user={user}/>}
      </div>}
    </>
  );
}
function Music({ user }) {
  const [noArt, setNoArt] = useState(false);
  const [missing, setMissing] = useState(false);
  const id = /^[a-z0-9]{22}$/i.test(user.favSongTrackId || "")
    ? user.favSongTrackId
    : user.favSongUrl?.match(
        /^https:\/\/open[.]spotify[.]com\/(?:intl-[a-z-]+\/)?track\/([a-z0-9]{22})(?:[?#/]|$)/i,
      )?.[1];
  const song = id || user.favSong;
  const url = id
    ? "https://open.spotify.com/track/" + id
    : "https://open.spotify.com/search/" +
      encodeURIComponent(
        [user.favSong, user.favArtist].filter(Boolean).join(" "),
      );
  if (!song && !user.favouriteArtist) return null;
  return (
    <section
      className={"musicLine" + (song && user.favouriteArtist ? " duet" : "")}
      aria-label="Music"
    >
      {user.favouriteArtist && (
        <div className="fave" title={user.favouriteArtist}>
          {user.artistImage && !noArt ? (
            <img alt="" src={user.artistImage} onError={() => setNoArt(true)} />
          ) : (
            <span className="artistInitial" aria-hidden="true">
              {Array.from(user.favouriteArtist)[0]}
            </span>
          )}
          <span>
            <small>Favourite artist</small>
            <strong>{user.favouriteArtist}</strong>
          </span>
        </div>
      )}
      {song && (
        <div className="record">
          {user.favSongImage && !missing ? (
            <img
              className="sleeve"
              src={user.favSongImage}
              alt=""
              onError={() => setMissing(true)}
            />
          ) : (
            <span className="sleeve" aria-hidden="true">
              <i className="fas fa-music" />
            </span>
          )}
          <div className="recordText">
            <strong title={user.favSong}>
              {user.favSong || "Favourite song"}
            </strong>
            {user.favArtist && (
              <span title={user.favArtist}>{user.favArtist}</span>
            )}
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track(user.username, "spotify_play")}
            >
              <i className="fab fa-spotify" aria-hidden="true" />
              Open Spotify
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
function Dots() {
  return (
    <span className="dotLoad" role="status" aria-label="Loading">
      <i />
      <i />
      <i />
    </span>
  );
}
const UPI_APPS = [
  {
    name: "Google Pay",
    pkg: "com.google.android.apps.nbu.paisa.user",
    scheme: "gpay://upi/pay?",
    icon: "data:image/jpeg;base64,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",
  },
  {
    name: "PhonePe",
    pkg: "com.phonepe.app",
    scheme: "phonepe://pay?",
    icon: "data:image/jpeg;base64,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",
  },
  {
    name: "Paytm",
    pkg: "net.one97.paytm",
    scheme: "paytmmp://pay?",
    icon: "data:image/jpeg;base64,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",
  },
];
function Sponsor({ user }) {
  const amountField = useRef(null);
  const [showQR, reveal] = useState(false);

  const [amount, change] = useState(""),
    [result, set] = useState(null);
  const valid =
    /^\d{2,4}$/.test(amount) && Number(amount) >= 10 && Number(amount) <= 1000;
  const [copied, copyStatus] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!valid) return;
    const stop = new AbortController();
    let alive = true;
    const limit = setTimeout(() => {
      alive = false;
      stop.abort();
      set({ error: true, amount });
    }, 8500);
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/sponsor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: user.username,
            amount: Number(amount),
          }),
          signal: stop.signal,
        });
        if (!response.ok) throw Error();
        const { url } = await response.json();
        if (!url.startsWith("upi://pay?")) throw Error();
        const query = new URL(url).searchParams;
        if (
          query.get("cu") !== "INR" ||
          Number(query.get("am")) !== Number(amount)
        )
          throw Error();
        const id = query.get("pa");
        if (!id) throw Error();
        if (!alive) return;
        clearTimeout(limit);
        set({ url, id, amount });
      } catch {
        if (alive) {
          clearTimeout(limit);
          set({ error: true, amount });
        }
      }
    }, 300);
    return () => {
      alive = false;
      clearTimeout(timer);
      clearTimeout(limit);
      stop.abort();
    };
  }, [amount, attempt, valid, user.username]);
  const choose = (v) => {
    if (v !== amount) {
      set(null);
      reveal(false);
      copyStatus(false);
      change(v);
    }
  };
  useEffect(() => {
    if (!showQR || !result?.url) return;
    let alive = true;
    const url = result.url;
    import("qrcode")
      .then((qr) => qr.default.toDataURL(url, { width: 560, margin: 4 }))
      .then((image) => {
        if (alive)
          set((prev) => (prev?.url === url ? { ...prev, image } : prev));
      })
      .catch(() => {
        if (alive)
          set((prev) => (prev?.url === url ? { ...prev, image: false } : prev));
      });
    return () => {
      alive = false;
    };
  }, [showQR, result?.url]);
  const link = (app) => {
    const query = result.url.slice("upi://pay?".length);
    return /Android/i.test(navigator.userAgent)
      ? "intent://pay?" +
          query +
          "#Intent;scheme=upi;package=" +
          app.pkg +
          ";end"
      : app.scheme + query;
  };
  return (
    <section className="supportSheet" aria-labelledby="tipHeading">
        <small className="via">DIRECT UPI</small>
        <h2 id="tipHeading">Sponsor me</h2>
        <label>
          Enter an amount from ₹10 to ₹1,000
          <span className="rupees">
            ₹
            <input
              onFocus={(e) => e.target.select()}
              inputMode="numeric"
              aria-label="Amount in rupees"
              ref={amountField}
              placeholder="0" style={{width:(Math.max(1,amount.length)+.28)+"ch"}}
              autoComplete="off"
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
              value={amount}
              onChange={(e) => {
                const v = e.target.value.trim();
                if (/^\d*$/.test(v)) choose(v.replace(/^0+(?=\d)/, ""));
                else choose("");
              }}
            />
          </span>
        </label>
        <div className="quickTip" role="group" aria-label="Quick amounts">
          {[50,100,250,500].map(v=><button key={v} type="button" aria-pressed={String(v)===amount} onClick={()=>choose(String(v))}>₹{v}</button>)}
        </div>
        {!valid ? (
          amount && <p role="alert">Enter ₹10 to ₹1,000 in whole rupees.</p>
        ) : !result || result.amount !== amount ? (
          <Dots />
        ) : result.error ? (
          <button
            onClick={() => {
              set(null);
              retry((n) => n + 1);
            }}
          >
            Couldn’t load UPI. Try again
          </button>
        ) : (
          <>
            <div className="payReady">
              {showQR &&
                (result.image ? (
                  <img alt="Payment QR code" src={result.image} />
                ) : result.image === false ? (
                  <small role="alert">
                    QR unavailable. Use an app or copy the ID.
                  </small>
                ) : (
                  <Dots />
                ))}
              <div>
                <strong>
                  {showQR && result.image ? "Scan to pay" : "Pay directly"} · ₹
                  {amount}
                </strong>
                <button
                  className="upiCopy"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(result.id);
                      copyStatus(true);
                    } catch {
                      copyStatus("manual");
                    }
                  }}
                >
                  {result.id} <i className="far fa-copy" />
                </button>
                {copied === "manual" ? (
                  <input
                    readOnly
                    value={result.id}
                    aria-label="UPI ID"
                    onFocus={(e) => e.target.select()}
                  />
                ) : copied ? (
                  <small role="status">UPI ID copied</small>
                ) : (
                  <small>Tap ID to copy</small>
                )}
              </div>
            </div>
            <div className="payApps">
              <button
                type="button"
                className="makeQR"
                aria-expanded={showQR}
                onClick={() => {
                  reveal(!showQR);
                  amountField.current.blur();
                }}
              >
                <i className="fas fa-qrcode" aria-hidden="true" />
                {showQR ? "Hide QR" : "Generate QR"}
              </button>
              {UPI_APPS.map((app) => (
                <a key={app.pkg} href={link(app)}>
                  <img alt="" width="32" height="32" src={app.icon} />
                  {app.name}
                </a>
              ))}
              <a className="payNow" href={result.url}>
                Pay ₹{amount} with any UPI app
              </a>
            </div>
            <p>
              Check the recipient in your app before paying. If it doesn’t open,
              copy the ID or scan the QR.
            </p>
          </>
        )}
      </section>
  );
}
const CSS = `/* Copyright 2011 The Rammetto Project Authors (https://github.com/googlefonts/RammettoFont), with Reserved Font Name Rammetto.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://openfontlicense.org


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
 */
@font-face{font-family:"Rammetto One";font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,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) format("woff2")}
.profile .supportBtn,.profile .payNow{display:flex;align-items:center;justify-content:center;gap:9px;margin:18px auto 0;background:#17181b;color:white;padding:13px 23px;border-radius:99px;font-size:15px;font-weight:650}
.supportSheet{padding:24px;border:none;border-radius:26px;width:min(90vw,364px);margin:auto;text-align:center;color:#202126;overflow-wrap:anywhere}
.supportSheet::backdrop{background:#0c0d1366;backdrop-filter:blur(6px)}
.supportSheet h2{margin:0 0 12px;letter-spacing:-.04em;font-size:23px}
.supportSheet p{font-size:14px;color:#5c6168}
.supportSheet img{display:block;width:min(100%,210px);margin:12px auto 0}
.profile .supportSheet button{margin-top:10px;padding:10px;background:transparent}
*{box-sizing:border-box}
body{margin:0;background:#f0f3f7;color:#1c1d20;font:400 16px/1.5 "DM Sans Variable",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.profile{--tone:color-mix(in srgb,var(--b) 38%,white);--ease:cubic-bezier(.2,0,0,1);background:white;min-height:100svh;max-width:580px;margin:auto;text-align:center;overflow-wrap:anywhere}
.profile :is(h1,p){margin:0}
.profile a{color:inherit;text-decoration:none}
.profile button{font:inherit;color:inherit;cursor:pointer;border:0}
.profile :is(button,a){-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform .27s var(--ease),background-color .25s,border-radius .3s var(--ease),box-shadow .3s}
.profile :focus-visible{outline:3px solid #2463b7;outline-offset:3px}
.give i{display:inline-block;margin-right:10px;animation:pulseTip 3s infinite}
.profile .supportSheet{border-radius:20px;padding:28px 20px 20px}
.supportSheet{animation:arrive .32s both}.supportSheet label{font-size:14px;color:#666}
.profile .supportSheet .dismiss{position:absolute;top:0;right:7px;font-size:21px;margin:0}
.supportSheet h2{padding-inline:16px}
.rupees{display:flex;align-items:center;justify-content:center;font-size:36px;color:#191a1d;margin:9px auto}
.rupees input{font:inherit;color:inherit;font-weight:700;border:0;width:4ch;border-bottom:1px solid #ddd}
.quick,.payApps{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.profile .quick button,.payApps a{font-weight:600;line-height:1.25;padding:13px 4px;border-radius:10px;background:#f2f3f5;margin:0;font-size:14px}
.profile .quick [aria-pressed=true]{background:#202125;color:white}
.payApps{grid-template-columns:1fr 1fr;margin:12px 0}.profile .payApps .payNow{grid-column:1/-1;border-radius:10px;margin:0}
.profile .supportSheet img{width:min(100%,175px)}
.entrance{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;background:var(--surface,#f5f9ff);color:var(--toneInk,#152c4c);transition:opacity .3s ease,visibility .3s;animation:failOpen .2s 5s forwards}
.entrance.finished{opacity:0;visibility:hidden;pointer-events:none;animation:none}
.entrance small{position:absolute;bottom:calc(24px + env(safe-area-inset-bottom,0px));font:550 12px/1.5 "DM Sans Variable",sans-serif;letter-spacing:.015em;color:var(--toneAccent,#395878)}
.entrance .dotLoad{gap:8px}
.entrance .dotLoad i{background:currentColor;animation:fraamePulse 1s ease-in-out infinite}
@keyframes fraamePulse{0%,60%,100%{opacity:.28;transform:translateY(0)}30%{opacity:1;transform:translateY(-6px)}}
.dotLoad{display:inline-flex;gap:7px;padding:30px}.dotLoad i{background:#242527;width:8px;height:8px;border-radius:100%;animation:hop .86s ease infinite alternate}
.dotLoad i:nth-child(2){animation-delay:.16s}.dotLoad i:nth-child(3){animation-delay:.32s}
@keyframes hop{50%{transform:translateY(-7px);opacity:.4}}
@keyframes failOpen{to{visibility:hidden;opacity:0}}
@keyframes arrive{from{transform:translateY(14px);opacity:0}}
.profile{--accent:#a93e2a;--line:#e9e5de;--paper:var(--surface);background:var(--paper);color:#22221f}
.etch{width:100%;height:100%;position:absolute;inset:0;color:var(--light);opacity:.34}
.seal{display:grid;place-items:center;width:102px;height:102px;position:relative;z-index:1;border-radius:50%;background:#78382d;color:#fff3de;font:italic 62px/1 Georgia,serif;box-shadow:0 0 0 5px var(--paper),0 0 0 6px #c2a899;letter-spacing:-.055em;padding-right:4px}
.profile .supportSheet{width:min(410px,100%);max-height:93svh;overscroll-behavior:contain;background:var(--paper);color:#211f1e;padding:25px 22px max(24px,env(safe-area-inset-bottom));border-radius:20px;overflow:auto;box-shadow:0 10px 60px #28191022}
.profile .supportSheet::backdrop{background:#20181273;backdrop-filter:blur(5px)}

.profile .supportSheet .dismiss{width:42px;height:42px;top:10px;right:10px;padding:0;border-radius:50%;background:var(--soft)}
.via{color:var(--toneAccent);letter-spacing:.15em}
.profile .supportSheet h2{margin:6px 0 4px;font-size:26px;line-height:1.2}
.profile .rupees{font-size:37px;gap:3px;margin:13px auto 16px}
.profile .rupees input{background:none;width:4.4ch;text-align:center;border-color:var(--edge)}
.profile .quick button{background:var(--soft)}.profile .quick [aria-pressed=true]{background:#252321}
.profile .payReady{display:flex;align-items:center;justify-content:center;gap:12px;border-block:1px solid var(--line);margin:17px 0;padding:11px 0;text-align:left;min-height:131px}
.profile .payReady img{width:min(42%,137px);margin:0;border-radius:9px}
.payReady>div{min-width:0;font-size:14px}.payReady small{display:block;color:var(--sub)}
.profile .payReady button{font-size:14px;width:100%;margin:0;padding:7px 0;color:var(--toneAccent);overflow-wrap:anywhere;text-align:left}
.payReady input{width:100%}
.profile .payApps a{border-radius:11px;background:#fff;border:1px solid var(--line)}
.profile .payApps .payNow{background:#242523;color:white;font-size:16px}
.profile .supportSheet p{font-size:12px;line-height:1.5}
@media(max-width:540px){.profile .supportSheet{margin:auto auto 0;border-radius:23px 23px 0 0}}
.profile .supportSheet .rupees input:focus-visible{outline:none;border-color:var(--toneAccent);box-shadow:0 2px 0 var(--toneAccent)}
body{background:var(--soft);color:var(--toneInk)}
.profile{--paper:var(--surface);--line:var(--edge);--brown:var(--toneAccent);background:var(--paper);color:var(--toneInk);max-width:540px}
.photo{position:relative;isolation:isolate;background:var(--soft)}
.photo.noPhoto{display:grid;place-items:center;background:linear-gradient(var(--soft),var(--paper));height:196px}
.seal{background:var(--toneInk);margin-bottom:26px}
.profile .share,.profile .x{display:grid;place-items:center;border-radius:50%;background:#ffffffdd;width:44px;height:44px;box-shadow:0 2px 8px #2a1b1514;border:1px solid #ffffff88;backdrop-filter:blur(14px)}
.profile .share{position:absolute;right:17px;top:max(17px,env(safe-area-inset-top));z-index:3}
.profile .hello{position:absolute;left:17px;top:max(17px,env(safe-area-inset-top));z-index:2;background:#ffffffdf;backdrop-filter:blur(14px);line-height:42px;font-size:13px;font-weight:620;padding:0 15px;border:1px solid #fff8;border-radius:32px}
.identity{position:relative}
.profile .identity h1{position:relative;margin:-18px 12px 0;color:var(--toneInk);font:800 clamp(46px,15.6vw,84px)/1.14 "Plus Jakarta Sans Variable",system-ui,sans-serif;letter-spacing:-.062em;paint-order:stroke fill;-webkit-text-stroke:.079em var(--surface);text-shadow:0 .06em var(--surface),0 .082em var(--light);text-wrap:balance}
.profile .identity h1.long{font-size:clamp(32px,8.5vw,43px);margin-top:-12px}
.profile.mono .identity h1{margin-top:-27px}
.pills,.socials{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px}
.pills{position:relative;margin-top:24px;padding:0 10px}
.profile .pill{max-width:100%;display:inline-flex;align-items:center;gap:5px;padding:7px 12px!important;background:var(--soft)!important;color:var(--toneInk)!important;border:1px solid #fffb!important;border-radius:26px;font:620 13px/1.25 "DM Sans Variable",system-ui,sans-serif!important;box-shadow:none!important}
.profile .pill.role{background:var(--toneInk)!important;color:white!important}
.content{padding:0 clamp(12px,4.2vw,22px) max(22px,env(safe-area-inset-bottom));min-width:0;container-type:inline-size}
.profile .bio{margin:15px auto 0;font-size:clamp(15px,3.8vw,17px);line-height:1.5;white-space:pre-line;text-wrap:pretty;letter-spacing:-.015em}
.socials:not(:empty){margin:17px auto 0;gap:clamp(7px,3vw,15px)}
.profile .soc{height:44px;border-radius:13px;display:inline-flex;align-items:center;justify-content:center;background:var(--soft);color:var(--toneInk)}
.soc{width:44px;font-size:21px}

.profile .actionRail{
  display:grid;grid-template-columns:repeat(var(--tabs),minmax(0,1fr));
  isolation:isolate;position:relative;box-sizing:border-box;
  width:min(100%,clamp(278px,76vw,326px));margin:19px auto 0;padding:3px;
  border:1px solid color-mix(in srgb,var(--toneInk) 32%,transparent);
  border-radius:40px;scroll-margin-top:20px;
}
.profile .actionRail[data-size="2"]{width:min(100%,214px)}
.actionRail:before{
  content:"";position:absolute;inset:3px auto 3px 3px;
  width:calc((100% - 6px)/var(--tabs));background:var(--toneInk);
  transform:translateX(var(--offset));border-radius:32px;
  transition:transform .34s cubic-bezier(.22,.82,.26,1);z-index:-1
}
.profile .actionRail button{
  display:flex;align-items:center;justify-content:center;gap:5px;
  background:none;color:var(--toneInk);font:710 clamp(12px,3.55vw,14px)/1 "DM Sans Variable",sans-serif;
  letter-spacing:-.02em;min-height:39px;padding:0;border-radius:28px;transition:color .2s
}
.profile .actionRail button[aria-selected=true]{color:white}
.profile .actionRail button:focus-visible{outline:2px solid var(--toneAccent);outline-offset:3px}
.profile .actionRail button i{font-size:.94em}
@media(max-width:319px){.profile .actionRail button i{display:none}}
.profile [role=tabpanel][hidden]{display:none}
.profile [role=tabpanel]:not([hidden]){animation:driftIn .3s backwards}

.profile .magicPrint{margin:0;display:grid;gap:14px;color:var(--toneInk);padding:clamp(14px,3svh,30px) 0 4px}
.profile .actionRail:has(#tab-1[aria-selected=true]){scroll-margin-top:12px}
.magicDrawing{display:grid;place-items:center;min-width:0;position:relative;margin-inline:calc(-1 * clamp(12px,4.2vw,22px));height:clamp(220px,min(112vw,100svh - 165px),650px)}
.magicDrawing .printInk,.magicDrawing .inkFallback{width:100%;height:100%;position:absolute;object-fit:contain;display:block;background:transparent}

.magicDrawing svg.printInk{width:90%;height:94%;overflow:visible}
.magicOutline{opacity:.65}
@media(prefers-reduced-motion:no-preference){
 .magicPaint{animation:magicFill .54s cubic-bezier(.2,.65,.22,1) backwards}
 .magicOutline{stroke-dasharray:1;animation:magicDraw 1.25s ease-out both}
}
@keyframes magicFill{from{opacity:0;transform:translateY(3px)}}
@keyframes magicDraw{from{stroke-dashoffset:1;opacity:.95}to{stroke-dashoffset:0;opacity:.65}}
.magicDrawing .inkFallback{filter:contrast(1.06) saturate(.8);mask-image:radial-gradient(ellipse closest-side,#000 76%,transparent 100%);-webkit-mask-image:radial-gradient(ellipse closest-side,#000 76%,transparent 100%)}
@media(min-width:570px){.magicDrawing{height:clamp(310px,61svh,545px)}}
.magicPrint figcaption{display:flex;align-items:center;gap:6px;font-size:14px;letter-spacing:-.03em;text-align:left;margin:0 4px 6px}
.magicPrint figcaption span{font-size:12px;opacity:.78;letter-spacing:0;overflow-wrap:anywhere}
.magicSketch{display:grid;justify-items:center;gap:18px;font-size:13px;font-weight:550}
.magicSketch svg{width:112px;stroke:currentColor;fill:none;stroke-width:1.3;stroke-linejoin:round}
.magicSketch path{stroke-dasharray:1;animation:inkTrace 2.4s ease-in-out infinite alternate}
.magicSketch path+path{animation-delay:.22s;opacity:.56}
@keyframes inkTrace{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.profile #panel-1:not([hidden]) ~ .foot{display:none}
@media(prefers-reduced-motion:reduce){.magicSketch path{animation:none}}
@media(prefers-reduced-motion:no-preference){.magicPrint figcaption{animation:driftIn .45s .6s backwards}}
@media(prefers-reduced-motion:reduce){.actionRail:before{transition:none}}
@media(max-width:400px){.profile .pills{gap:5px}.profile .pills .pill{padding:7px 9px!important;font-size:12px!important}}
.links:not(:empty){display:grid;gap:9px;margin-top:13px}
.profile .link{display:flex;align-items:center;justify-content:center;gap:12px;min-height:48px;padding:7px 16px;background:transparent;border:1px solid var(--edge);border-radius:16px;font-size:17px;font-weight:720}
.link .grow{min-width:0}.ic{display:grid;place-items:center;flex:none}.ic img{width:36px;height:36px;object-fit:cover;border-radius:9px}

.musicLine{display:flex;align-items:center;min-width:0;gap:9px;margin:15px auto 0}

.musicLine{margin-top:20px;padding:14px 0 7px;border-top:1px solid var(--line);gap:10px}
.record{order:-1;display:flex;align-items:center;flex:1;min-width:0;gap:clamp(9px,3cqw,15px);text-align:left}
.sleeve{display:grid;place-items:center;width:clamp(60px,20cqw,88px);aspect-ratio:1;object-fit:cover;border-radius:14px;background:var(--soft);color:var(--toneInk);font-size:21px;flex:none;box-shadow:0 5px 12px #422a1315}
.recordText{min-width:0}
.recordText strong,.recordText span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.28}
.recordText strong{font-size:clamp(17px,5cqw,22px);letter-spacing:-.042em}
.recordText span{font-size:14px;color:var(--sub)}
.profile .recordText a{display:inline-flex;align-items:center;min-height:36px;gap:5px;color:#245434;white-space:nowrap;font-size:12px;font-weight:730;margin-bottom:-6px}
.recordText i{font-size:17px}
.profile .duet .fave{border-left:1px solid var(--line);box-sizing:content-box;padding-left:8px!important}
.artistInitial{color:white}
.profile .fave{display:flex;align-items:center;gap:10px;min-width:0;padding:6px 14px;flex:1;text-align:left}
.fave img,.artistInitial{display:grid;place-items:center;flex:none;width:46px;height:46px;object-fit:cover;border-radius:50%;background:var(--toneInk);font-weight:700;text-transform:uppercase}
.fave span:not(.artistInitial){min-width:0;max-width:100%}
.fave small,.fave strong{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fave small{font-size:11px;color:var(--sub)}.fave strong{font-weight:700;font-size:14px}.fave i{margin-left:auto}
.profile .duet .fave{flex:0 0 clamp(64px,20%,98px);flex-direction:column;text-align:center;gap:5px;justify-content:center;padding:0;min-height:70px}
.duet .fave small,.duet .fave i{display:none}.duet .fave strong{font-size:clamp(12px,3vw,13px);letter-spacing:-.025em;line-height:1.2;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.duet .fave img,.duet .artistInitial{width:clamp(44px,12vw,52px);height:clamp(44px,12vw,52px)}
.profile .foot{display:grid;gap:3px;width:fit-content;margin:9px auto 0;padding:7px;font-size:12px;color:var(--sub)}
.foot strong{font:800 13px/1.3 "Sora Variable",sans-serif;color:var(--toneInk);letter-spacing:.105em}
.profile .sheet{width:min(100%,430px);max-height:92svh;overscroll-behavior:contain;margin:auto;border:none;border-radius:22px;padding:17px 19px max(22px,env(safe-area-inset-bottom));color:inherit;background:var(--paper);text-align:center;overflow:auto}
.sheet[open]{animation:arrive .28s both}.sheet::backdrop{background:#21190970;backdrop-filter:blur(6px)}body:has(.sheet[open]){overflow:hidden}
.sheet .head{display:flex;gap:12px;align-items:center;text-align:left}.head .grow{flex:1;min-width:0}.head b{font-size:19px;line-height:1.22;display:block}.head small{display:block;color:var(--sub);overflow-wrap:anywhere}.profile .sheet .x{font-size:23px;flex:none}
.sheet input{width:100%;padding:12px}.qrCenter img{width:162px!important;border-radius:14px}.qrCenter>div{gap:6px!important;padding:14px 0!important}.qrCenter a{background:transparent!important;padding:5px 8px!important;font-size:12px!important;color:var(--sub)!important}
.sharingActions{display:flex;gap:8px}.profile .sharingActions button{background:var(--soft);border-radius:13px;min-height:46px;font-size:14px;font-weight:620;flex:1}.sharingActions i{margin-right:7px}.profile .sharingActions button:last-child{background:var(--toneInk);color:white}
.profile .shareTip{font-size:12px;margin:15px 0 12px;color:var(--sub)}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px 3px}.grid a{display:grid;place-items:center;gap:4px;font-size:12px}.grid i{display:grid;place-items:center;width:43px;height:43px;background:var(--soft);font-size:20px;border-radius:13px}
.profile :is(button,a):active{transform:scale(.96)}
.up{animation:arrive .42s backwards}

@media(max-width:540px){.profile .sheet{margin:auto auto 0;border-radius:21px 21px 0 0}}
@media(max-width:360px){.profile .soc{width:41px}.socials:not(:empty){gap:4px}}
@media(min-width:570px){.profile{margin:26px auto;overflow:hidden;border-radius:30px;min-height:0;box-shadow:0 16px 58px #3b2c1914}}
@media(min-width:970px){body{display:grid;place-items:center;min-height:100svh}.profile{width:min(94vw,1080px);max-width:none;display:grid;grid-template-columns:46% 54%;align-items:center}.content{padding:42px 34px}.identity{align-self:stretch;display:flex;flex-direction:column;padding-bottom:35px}.photo{flex:1;min-height:455px;max-height:700px}.mono .identity{justify-content:center}.photo.noPhoto{min-height:265px;flex:none}.profile .bio{margin-top:0}.mono .seal{width:140px;height:140px}}
@media(prefers-reduced-motion:reduce){.profile *{animation:none!important;transition:none!important}.entrance{transition:none}.entrance .dotLoad i{animation:none}}


.profile .identity h1.medium{font-size:clamp(36px,10vw,52px)}
.profile .identity h1{overflow-wrap:anywhere}
.profile .pills{margin-top:19px}
@media(min-width:970px){.profile .identity h1:not(.medium,.long){font-size:min(7.5vw,82px)}}
@keyframes driftIn{from{opacity:0;translate:0 9px}to{opacity:1;translate:0 0}}
@media(prefers-reduced-motion:no-preference){
.profile :is(.hello,.share,.pills>*,.soc,.actionRail,.record,.fave,.foot,.grid a,.sharingActions button,.sheet[open] b){animation:driftIn .54s cubic-bezier(.2,.8,.3,1) backwards}
.profile .pills>*{animation-delay:.14s}.profile .pills>:nth-child(2){animation-delay:.2s}.profile .pills>:nth-child(3){animation-delay:.26s}
.profile .actionRail{animation-delay:.31s}.profile .fave{animation-delay:.12s}
.profile :is(.soc,.link,.share,.pill,.recordText a,.grid a,i,.ic,.foot,.actionRail svg){transition:translate .24s,scale .24s,background-color .24s,color .24s}
@media(hover:hover){.profile :is(.soc,.link,.foot,.share,.grid a):hover{translate:0 -2px}.profile .link:hover{background:#f2e6d5}.profile :is(button,a):hover :is(i,.ic,svg){scale:1.09}}
}


.profile .supportSheet{width:min(408px,calc(100% - 26px));max-height:88dvh;margin:auto;border-radius:24px;padding:26px 18px max(21px,env(safe-area-inset-bottom));color:var(--toneInk)}
.profile .supportSheet .via{font-size:11px;font-weight:750;color:var(--toneAccent)}
.profile .supportSheet h2{padding:0 19px;font-weight:800;font-size:clamp(22px,6vw,28px);letter-spacing:-.05em}
.profile .supportSheet .rupees{font:700 36px/1.25 "DM Sans Variable",sans-serif;color:var(--toneInk);margin:13px auto 0}
.profile .supportSheet .rupees input{font:inherit;width:5ch;padding:4px 0;border-radius:0}
.profile .payReady{margin:16px 0 10px;min-height:0;padding:13px 0;text-align:center}
.profile .payReady:has(img){text-align:left}
.profile .payReady .upiCopy{text-align:inherit}
.profile .supportSheet .payApps{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 12px}
.profile .supportSheet .payApps :is(a,.makeQR){display:flex;align-items:center;justify-content:center;gap:7px;margin:0;font-size:14px;font-weight:700;background:white;padding:9px 3px;min-height:52px;border:1px solid var(--edge);border-radius:14px}
.profile .supportSheet .payApps .payNow{background:var(--toneInk);color:var(--surface);font-size:15px}
.profile .supportSheet .payApps img{height:28px;width:28px;object-fit:contain;border-radius:7px;margin:0}
.profile .makeQR i{font-size:22px}
.profile .supportSheet p{color:var(--sub)}
@media(max-width:360px){.profile .supportSheet{padding-inline:12px}.profile .supportSheet .payApps :is(a,.makeQR){font-size:12px;gap:4px}}
@media(prefers-reduced-motion:no-preference){
.profile .supportSheet :is(.via,h2,label,.payReady,.payApps>*,p,.payReady img){animation:driftIn .36s cubic-bezier(.2,.8,.3,1) backwards}
.profile .supportSheet :is(h2,.payApps>:nth-child(2)){animation-delay:.045s}
.profile .supportSheet :is(label,.payApps>:nth-child(3)){animation-delay:.085s}
.profile .supportSheet .payApps>:nth-child(4){animation-delay:.13s}
.profile .supportSheet .payApps>.payNow{animation-delay:.17s}
.profile .payApps img{transition:scale .2s}
.profile .payApps a:hover img{scale:1.09}
.profile .supportSheet label,.profile .supportSheet .via{display:block}

@keyframes inkIn{from{opacity:0;translate:0 9px}}
}

.profile .hello i{margin-right:4px;color:var(--toneAccent)}
#__next .profile .identity h1.up{
  font-family:"Rammetto One","DM Sans Variable",sans-serif;font-style:normal;font-weight:800;font-synthesis:weight;
  font-size:clamp(28px,11.7cqw,60px);letter-spacing:-.035em;line-height:1.29;
  margin:14px 14px 0;-webkit-text-stroke:0;text-shadow:none
}
#__next .profile .identity h1.up.medium{font-size:clamp(23px,9.2cqw,48px)}
#__next .profile .identity h1.up.long{font-size:clamp(21px,7.1cqw,37px)}
.identity h1 span{position:relative}
.identity h1 span:after{content:"";position:absolute;bottom:-.075em;right:.02em;width:min(100%,1.28em);height:.06em;border-radius:8px;background:color-mix(in srgb,var(--light) 72%,var(--toneAccent));transform-origin:left}
.profile .identity .pills{margin-top:17px;gap:6px}
.profile .identity .pill{font-size:12px!important;padding:6px 10px!important;min-height:31px}
.profile .socials:not(:empty){margin:13px auto 0;gap:clamp(5px,2.6vw,13px)}
.profile .socials .soc{width:clamp(41px,11vw,46px);height:44px;font-size:20px;border-radius:14px}
.profile .content .bio{margin:14px auto 0;max-width:43ch;text-align:center;font:450 clamp(14px,3.9vw,16px)/1.52 "DM Sans Variable",sans-serif;letter-spacing:-.015em;text-wrap:pretty;overflow-wrap:anywhere}
.profile .links:not(:empty){width:94%;margin:21px auto 0;gap:10px}
.profile .link{min-height:46px;border-radius:13px;font-size:16px;line-height:1.3;font-weight:680;overflow-wrap:anywhere;gap:9px}
.profile .link:hover{background:var(--soft)}
.profile .musicLine{margin-top:19px;padding-top:18px}
.profile .duet .fave{flex-basis:24%}
.profile .foot{font:500 12px/1.4 "DM Sans Variable",sans-serif;margin:18px auto 0}
#__next .profile .foot strong{font:750 13px/1.3 "Sora Variable",sans-serif;letter-spacing:.16em}
@media(max-width:360px){
 .profile .identity .pill{font-size:11px!important;padding:6px 7px!important}
 .profile .socials:not(:empty){gap:6px}
 .profile .recordText a{font-size:11px}
}
@media(min-width:970px){.profile .actionRail{margin-top:0}}
@media(prefers-reduced-motion:no-preference){
 .identity h1 span:after{animation:fraameLine .52s .4s backwards}
 .actionRail button[aria-selected=true] i{animation:fraameTap .38s ease-out}
 .profile .socials .soc:active{scale:.92}
 @keyframes fraameLine{from{transform:scaleX(0)}}
 @keyframes fraameTap{50%{transform:translateY(-2px) scale(1.1)}}
}
@media(prefers-reduced-motion:reduce){.profile .identity h1 span:after,.profile .actionRail:before{animation:none;transition:none}}
.profile section.supportSheet{position:static;max-height:none;width:100%;margin:14px auto 0;overflow:visible;box-shadow:none;border:1px solid var(--edge);border-radius:20px;background:var(--surface);padding:20px 12px}
.profile .supportSheet .via,.profile .supportSheet label{display:block}
.profile .supportSheet .rupees input{color:var(--toneInk)}
@media(prefers-reduced-motion:no-preference){
.profile .sheet[open]::backdrop{animation:veilIn .22s both}
.profile .sheet[open] :is(.head,.qrCenter,.sharingActions button,.shareTip,.grid a){animation:driftIn .36s backwards}
.profile .sheet[open] .qrCenter{animation-delay:.06s}
.profile .sheet[open] .sharingActions button{animation-delay:.1s}
.profile .sheet[open] .shareTip{animation-delay:.13s}
@keyframes veilIn{from{opacity:0}}
}

.profile .identity .hello,.profile .identity .share,.profile .identity .pill{
 background:#ffffffeb!important;color:var(--toneInk)!important;
 border:1px solid #ffffffee!important;
 box-shadow:0 1px 3px #13294a0a,0 0 0 1px var(--edge);
 backdrop-filter:blur(13px);-webkit-backdrop-filter:blur(13px)
}
.profile .identity .hello{font:650 12px/34px "DM Sans Variable",sans-serif;margin:0;padding:0 12px;top:max(18px,env(safe-area-inset-top))}
.profile .identity .share{width:38px;height:38px;padding:0}
.profile .share:before{content:"";position:absolute;inset:-4px}
.profile .share svg{width:19px;height:19px}
.profile .identity .pills{gap:8px;min-height:33px;margin-top:18px}
.profile .identity .pill i{color:var(--toneAccent)}
.profile .identity .pill.cake{position:relative}
.profile .identity .pill.cake:after{content:"";position:absolute;inset:-5px 0}
#__next .profile .identity .pills .pill.role{-webkit-text-fill-color:currentColor!important;font-weight:680!important;background:#ffffffeb!important;color:var(--toneInk)!important}
.profile .sheet{box-sizing:border-box;max-height:90dvh;overflow:auto}
.profile .sheet .grid a{min-width:0;overflow-wrap:anywhere}
.profile .sheet .head .x{display:grid;place-items:center}
.profile .sheet .sharingActions .fa-check{color:inherit}
.profile .socials:empty{display:none}
.emptyFrame{min-height:100svh;width:100%;box-sizing:border-box;display:grid;grid-template-rows:auto 1fr auto;justify-items:center;align-items:center;padding:32px 20px max(27px,env(safe-area-inset-bottom));color:var(--toneInk);text-align:center;font:500 14px/1.5 "DM Sans Variable",sans-serif}
.emptyFrame a{text-decoration:none;color:inherit}
.emptyFrame .emptyWord{font:800 25px/1.2 "Plus Jakarta Sans Variable",sans-serif;letter-spacing:-.065em}
.emptyBody{padding:54px 0;width:min(100%,430px);overflow-wrap:anywhere}
.emptyBody small,.emptyFrame>span{color:var(--toneAccent);font-size:13px}
.emptyBody h1{font:740 clamp(30px,8.3vw,40px)/1.12 "Plus Jakarta Sans Variable",sans-serif;letter-spacing:-.05em;margin:12px 0;text-wrap:balance}
.emptyBody p{font-size:16px;line-height:1.6;max-width:34ch;margin:0 auto 26px;text-wrap:pretty}
.emptyBody .emptyStart,.emptyBody .emptyHome{box-sizing:border-box;display:block;width:fit-content;max-width:100%;border-radius:30px;margin:6px auto;padding:14px 22px;font-size:15px;font-weight:680}
.emptyBody .emptyStart{background:var(--toneInk);color:white}
.emptyBody .emptyHome{font-size:14px;color:var(--toneAccent)}
@media(prefers-reduced-motion:no-preference){
 .profile .share:is(:hover,:focus-visible) svg,.profile .sharingActions .fa-check{animation:shareLift .42s ease-out}
 .profile .share:active{scale:.93}
 .profile .sheet[open] .qrCenter img{animation:driftIn .32s both}
 .profile .sheet[open] .grid a:hover i{translate:0 -2px}
 .emptyBody>*{animation:driftIn .48s backwards}
 .emptyBody h1{animation-delay:60ms}.emptyBody p{animation-delay:110ms}.emptyBody a{animation-delay:160ms}
 @keyframes shareLift{45%{transform:translateY(-3px)}}
}
@media(max-width:360px){.profile .identity .pills{gap:5px}.profile .sheet .grid{grid-template-columns:repeat(3,minmax(0,1fr))}}

.profile .photo:not(.noPhoto){
  position:relative;width:100%;height:clamp(305px,min(113vw,60svh),574px);
  min-height:0;max-height:none;flex:none;overflow:hidden;
  isolation:isolate;background:var(--surface)
}
.profile .photo img{
  position:absolute;inset:0;width:100%;height:100%;display:block;
  object-fit:cover;object-position:center 38%;filter:none;
  transform:none;animation:none;transition:none
}
#__next .profile .photo:not(.noPhoto)::after{
  content:"";position:absolute;inset:0;z-index:2;pointer-events:none;
  background:linear-gradient(to bottom,transparent 84%,var(--surface) 100%);
  background:linear-gradient(to bottom,
    transparent 80%,
    color-mix(in srgb,var(--surface) 5%,transparent) 84%,
    color-mix(in srgb,var(--surface) 22%,transparent) 88%,
    color-mix(in srgb,var(--surface) 55%,transparent) 93%,
    color-mix(in srgb,var(--surface) 90%,transparent) 97%,
    var(--surface) 100%)
}
@supports (mask-image:linear-gradient(transparent,black)) or (-webkit-mask-image:linear-gradient(transparent,black)){
  .profile .photo:not(.noPhoto)::before{
    content:"";position:absolute;inset:84% 0 0;z-index:1;pointer-events:none;
    -webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);
    -webkit-mask-image:linear-gradient(to bottom,transparent,#0002 35%,#0009 72%,black);
    mask-image:linear-gradient(to bottom,transparent,#0002 35%,#0009 72%,black)
  }
}
.profile .identity .share,.profile .identity .hello{z-index:5}
#__next .profile:not(.mono) .identity h1.up{position:relative;z-index:3;margin-top:clamp(-38px,-7.3cqw,-20px);margin-bottom:0}
.profile .identity .pills{margin-top:21px}
@media(min-width:970px){.profile .photo:not(.noPhoto){height:540px}}
.profile .identity :is(.share,.hello,.pill){backdrop-filter:none;-webkit-backdrop-filter:none}
.profile .identity .hello,.profile .identity .share,.profile .identity h1.up{animation:none}
.profile .identity .pills{min-height:34px}
.profile .identity .pill.cake{font-variant-numeric:tabular-nums;white-space:nowrap}
.profile .identity .dateSwap{display:inline-grid;align-items:center;justify-items:center}
.dateSwap>span{grid-area:1/1;transition:transform .22s ease}
.dateSwap>span[data-on="false"]{display:none}
.profile .identity .pills .pill.cake{width:fit-content;min-width:0;gap:5px;padding-inline:9px!important}
@media(max-width:375px){.profile .identity .pills .pill.cake{padding-inline:6px!important;gap:4px}}

@media(max-width:375px){
 .profile .identity .pills{padding:0 4px;gap:4px}
 .profile .identity .pill{padding:6px!important;gap:4px;font-size:11px!important}
 .profile .identity .pills button[aria-label^="Itin Score"]{padding:6px 8px!important}
}
@media(min-width:970px){.profile .identity{justify-content:center}}

.profile.waiting *,.profile.waiting *::after{animation:none!important}
@media(prefers-reduced-motion:no-preference){
 .profile.ready .identity :is(.hello,.share){animation:driftIn .42s .08s backwards}
 #__next .profile.ready .identity h1.up{animation:driftIn .52s cubic-bezier(.22,.78,.23,1) backwards}
 .profile.ready .identity h1 span:after{animation-delay:.36s}
 .profile.ready .actionRail{animation-delay:.23s}
 .profile.ready .content .musicLine{animation:driftIn .44s .36s backwards}
 .profile.ready .content .foot{animation-delay:.44s}
}
/* Profile layout and theme */
#__next .profile{
 --wash:color-mix(in srgb,var(--toneInk) 7%,transparent);
 --hairline:color-mix(in srgb,var(--toneInk) 14%,transparent);
 --lift:0 4px 14px var(--wash);
 font:500 16px/1.5 "DM Sans Variable",system-ui,sans-serif;
 -webkit-font-smoothing:antialiased;
}
.profile .identity{container-type:inline-size}
.profile .identity :is(.hello,.share){
 background:rgb(255 255 255 / .89)!important;box-shadow:0 1px 6px #0001;
 backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)
}
.profile .identity .hello{display:flex;align-items:center;gap:4px;height:35px;font-size:12px;font-weight:650}
.profile .identity .share{width:40px;height:40px;top:max(16px,env(safe-area-inset-top))}
#__next .profile .identity h1.up{letter-spacing:-.037em;line-height:1.21;text-wrap:balance;font-weight:400;font-synthesis:none}
#__next .profile .identity h1.up:not(.long,.medium){font-size:clamp(30px,11.9cqw,60px)}
#__next .profile .identity h1.up.medium{font-size:clamp(24px,8.95cqw,46px)}
#__next .profile .identity h1.up.long{font-size:clamp(22px,7.2cqw,37px)}
#__next .profile .identity h1 span:after{display:none}
#__next .profile .identity .pills{margin-top:14px;gap:7px;min-height:32px}
.profile .identity .pills:empty{display:none}
#__next .profile .identity .pills .pill{line-height:1.2;box-shadow:none;border:1px solid var(--hairline)!important;background:#ffffffb8!important;color:var(--toneInk)!important}
#__next .profile .identity .pills .pill.role{background:var(--soft)!important;border-color:transparent!important}
.profile .identity .pill.role span{min-width:0;overflow-wrap:anywhere}
.profile .content .actionRail{width:min(100%,324px);margin:20px auto 0;padding:4px;background:var(--wash);border:0;scroll-margin-top:16px}
.profile .content .actionRail[data-size="2"]{width:min(100%,224px)}
.profile .content .actionRail:before{inset:4px auto 4px 4px;width:calc((100% - 8px)/var(--tabs));box-shadow:0 2px 5px var(--hairline)}
.profile .content .actionRail button{min-height:42px;gap:6px;font-weight:680;font-size:clamp(12px,3.45vw,14px)}
.profile .content [role=tabpanel]{display:flow-root}
.profile .content [role=tabpanel][hidden]{display:none}
.profile .content .socials:not(:empty){margin:19px auto 0;gap:clamp(5px,2.3vw,12px)}
#__next .profile .content .socials .soc{width:44px;height:44px;border-radius:50%;background:rgb(255 255 255 / .72);box-shadow:inset 0 0 0 1px var(--hairline);font-size:19px}
.profile .content .bio{font-size:clamp(15px,4vw,16.5px);line-height:1.56;margin-top:16px;padding:0 6px;color:color-mix(in srgb,var(--toneInk) 90%,var(--surface));text-wrap:pretty}
.profile .content .links:not(:empty){width:100%;margin-top:20px}
.profile .content .link{box-sizing:border-box;min-height:54px;border:1px solid var(--hairline);background:#ffffffa6;border-radius:15px;box-shadow:0 2px 5px var(--wash);letter-spacing:-.02em}
.profile .content .link .ic{color:var(--toneAccent)}
.profile .content .musicLine{padding:18px 0 10px;margin-top:21px;gap:12px;border-color:var(--hairline)}
.profile .content .sleeve{border-radius:12px;box-shadow:var(--lift)}
.profile .content .recordText strong{font-size:clamp(16px,5cqw,19px)}
.profile .content .recordText span{font-size:13px}
.profile .content .duet .fave{flex-basis:23%;min-width:0;border-color:var(--hairline)}
.profile .content .foot{margin:19px auto 4px;gap:2px}
.profile .identity .seal{background:var(--toneInk);color:var(--surface);font:400 45px "Rammetto One",sans-serif}
/* A border follows the silhouette, leaving the page background exposed. */
.profile .content .magicPrint{position:relative;margin:0;gap:0;padding:10px 0 0}
.profile .content .magicDrawing{isolation:isolate;margin:0;height:clamp(230px,min(104cqw,100svh - 195px),465px)}
.magicDrawing svg.printInk{width:91%;height:92%;filter:drop-shadow(0 2px 0 var(--edge)) drop-shadow(0 9px 10px var(--wash))}
.magicDrawing .paperCut{stroke:white;stroke-width:7px;stroke-linejoin:round;fill:white}
.magicDrawing .magicOutline{stroke-width:.65;stroke-linejoin:round}
.profile .magicPrint figcaption{position:relative;min-height:46px;line-height:1.25;display:flex;align-items:center;gap:5px;margin:2px 0 0}
.profile .magicPrint figcaption strong{font:700 14px "DM Sans Variable",sans-serif}
.profile .magicPrint figcaption span{font-size:12px;color:var(--sub);opacity:1}
.profile .magicPrint .playArt{display:grid;place-items:center;flex:none;margin-left:auto;min-height:44px;height:44px;width:44px;border-radius:50%;padding:0;background:var(--soft);color:var(--toneInk)}
.profile .playArt svg{width:18px;height:18px}
.profile .magicSketch svg{width:88px}
.profile .content .supportSheet{background:transparent;width:min(100%,388px);box-sizing:border-box;margin:0 auto;max-height:none;overflow:visible;border:0;box-shadow:none;padding:28px 0 12px}
.profile .supportSheet .via{font-size:10px;letter-spacing:.17em}
.profile .supportSheet h2{margin:6px 0 8px;font:760 26px/1.2 "DM Sans Variable",sans-serif;letter-spacing:-.045em}
.profile .supportSheet label{font-size:14px;color:var(--sub)}
.profile .supportSheet .rupees{gap:5px;margin:16px auto 4px;font-size:40px;line-height:1.3}
.profile .supportSheet .rupees input{font-variant-numeric:tabular-nums;border-bottom:2px solid var(--edge);width:4.7ch}
.profile .supportSheet .payReady{border-color:var(--hairline);margin:20px 0 14px;padding:15px 0}
.profile .supportSheet .payApps :is(a,.makeQR){color:var(--toneInk);border-color:var(--hairline);background:#ffffffcf;min-width:0}
.profile .supportSheet .payApps a.payNow{background:var(--toneInk);color:white;min-height:54px}
.profile .supportSheet .payReady .upiCopy{background:none;padding:8px 0;border-radius:0;min-height:40px}
.profile .supportSheet .payReady:has(img){flex-direction:column;text-align:center}
.profile .supportSheet .payReady img{width:min(65%,205px);max-width:100%}
.profile .sheet[open]{background:var(--surface);padding:20px 20px max(22px,env(safe-area-inset-bottom));color:var(--toneInk);border:0;box-shadow:0 16px 64px #10132628}
.profile .sheet .head .x{flex:none;width:44px;height:44px;background:var(--soft);box-shadow:none}
.profile .sheet .qrCenter img{border:6px solid white;box-shadow:var(--lift)}
.profile .sheet .grid a{gap:6px;font-size:12px;font-weight:550;line-height:1.25}
.profile .sheet .sharingActions button{min-height:48px}
.profile .sheet .sharingActions button:first-child{background:var(--toneInk);color:white}
@media(max-width:540px){.profile .sheet[open]{border-radius:26px 26px 0 0}}
@media(max-width:360px){
 .profile .content .actionRail button{gap:4px}
 #__next .profile .identity .pills{gap:4px;padding-inline:4px}
 .profile .content .musicLine{gap:6px}
 .profile .sheet[open]{padding-inline:14px}
}
@media(min-width:970px){.profile .content .actionRail{margin-top:0}.profile .content .magicDrawing{height:min(56svh,450px)}}
@media(hover:hover){
 #__next .profile .content :is(.soc,.link):hover,.profile .magicPrint .playArt:hover{background:var(--soft);translate:0 -2px}
 .profile .playArt:hover svg{rotate:-30deg;transition:rotate .24s}
}
@media(prefers-reduced-motion:reduce){
 .profile .magicPrint .playArt{display:none}
 .profile *, .profile *:before,.profile *:after{animation:none!important;transition:none!important}
}
.profile .sheet .grid button{background:none;display:grid;place-items:center;gap:6px;border:0;font:550 12px/1.25 "DM Sans Variable",sans-serif;color:inherit;padding:0;min-width:0}
.profile .sheet .grid :is(a,button){font-size:clamp(10px,2.9vw,12px)}
.profile .sheet .grid button:active i{scale:.91}
.profile .sheet .grid i{transition:scale .23s}
.profile .supportSheet .quickTip{display:flex;gap:6px;justify-content:center;margin:18px auto 0}
.profile .supportSheet .quickTip button{border:1px solid var(--hairline);border-radius:24px;background:none;color:inherit;min-height:44px;padding:0 3%;font-family:inherit;font-weight:650;font-size:14px;transition:background .2s,color .2s}
.profile .supportSheet .quickTip button[aria-pressed=true]{background:var(--toneInk);color:white}
.profile .supportSheet .rupees{width:fit-content;min-width:132px;border-bottom:2px solid var(--edge);font-size:clamp(40px,12vw,54px);padding:0 10px 5px;transition:border-color .25s}
.profile .supportSheet .rupees:focus-within{border-color:var(--toneInk)}
#__next .profile .supportSheet .rupees input{border:0;box-shadow:none;min-width:0;outline:none;text-align:center;caret-color:var(--toneAccent);font-variant-numeric:tabular-nums}
#__next .profile .supportSheet .payReady{border:0;margin:5px auto}
.profile .identity h1 .glyph{display:inline-block;transform-origin:50% 85%}
.profile .identity h1 .word{white-space:normal}
.profile .content .edition{padding-top:20px;min-width:0}
.profile .edition .emote{position:relative;display:block;isolation:isolate;width:min(100%,465px,66svh);aspect-ratio:400/380;margin:auto;background:none;border:none;color:var(--toneInk);padding:0;touch-action:manipulation;cursor:pointer;-webkit-tap-highlight-color:transparent}
.emote .glowInk{position:absolute;inset:6%;background:radial-gradient(closest-side,var(--soft) 42%,transparent);z-index:-1}
.emote .headPop{position:absolute;inset:12% 13% 14%;display:grid;place-items:center}
.emote .headSticker{width:100%;height:100%;object-fit:contain;position:absolute;filter:drop-shadow(0 8px 6px #22113625);transform-origin:50% 75%}
.emote .propOrbit{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.emote .propFloat{filter:drop-shadow(0 2px 0 white) drop-shadow(0 4px 3px #1113)}
.profile .edition figcaption small{margin-left:auto;color:var(--sub);font-size:11px}
@media(prefers-reduced-motion:no-preference){
 .emote .headPop{animation:headIn .52s cubic-bezier(.18,.9,.37,1.18) backwards}
 .emote .headPop.reacting{animation:stickerBounce .85s ease both}
 .emote .headSticker{animation:bobFace 5s ease-in-out infinite}
 .emote .propFloat{animation:littleFloat 3.6s ease-in-out infinite}
 .emote .popStar{animation:twinkleInk 2.6s ease infinite}
 .emote .popRay{animation:rayOut .72s both}
 @keyframes headIn{from{opacity:0;transform:scale(.72) rotate(-8deg)}}
 @keyframes stickerBounce{22%{transform:translateY(-7%) rotate(8deg) scale(1.08)}53%{transform:rotate(-8deg)}79%{transform:rotate(3deg)}}
 @keyframes bobFace{0%,100%{transform:translateY(1%) rotate(-2deg)}50%{transform:translateY(-2%) rotate(2deg)}}
 @keyframes littleFloat{50%{transform:translateY(-9px) rotate(-8deg)}}
 @keyframes twinkleInk{50%{transform:scale(.43) rotate(38deg);opacity:.3}}
 @keyframes rayOut{from{opacity:0}30%{opacity:1}to{transform:translateY(-57px);opacity:0}}
}
.emote .cutLoading{width:30%;opacity:.65}
@media(prefers-reduced-motion:no-preference){
 .emote .cutLoading{animation:turnInk 3s linear infinite}
 @keyframes turnInk{to{transform:rotate(360deg)}}
}
.profile .edition .reveal,.profile .edition .studio button{background:none;color:inherit;padding:10px 4px;font:650 13px "DM Sans Variable",sans-serif;border:0;min-height:44px;border-radius:24px}
.profile .edition .reveal{margin:auto;color:var(--sub)}
.edition .studio{margin-top:14px;border-top:1px solid var(--hairline);padding-top:18px;text-align:center}
.edition .studio .choices{display:flex;justify-content:center;gap:3px}
.profile .edition .studio .choices button{padding-inline:3%;font-size:12px}
.profile .edition .studio button[aria-pressed=true],.profile .edition .studio>button:first-of-type{background:var(--toneInk);color:white}
.profile .edition .studio>button{width:100%}
.edition .studio :disabled{opacity:.55;cursor:default}
.edition .studio label{display:flex;align-items:start;gap:10px;text-align:left;margin:14px 0;cursor:pointer}
.edition .studio input{flex:none;width:18px;height:18px;accent-color:var(--toneInk)}
.edition :is(.studio label,.notice,.studio p){font-size:13px;line-height:1.5;color:var(--sub)}
.edition .studio p{margin-bottom:10px}
.edition .studio h3{margin:0 0 12px}
@media(prefers-reduced-motion:no-preference){
 .edition .scan{position:absolute;inset:0;pointer-events:none;background:linear-gradient(transparent 28%,#fff9 50%,transparent 72%);animation:painting 2.5s ease-in-out infinite alternate}
 .edition .render{animation:paintReveal .85s cubic-bezier(.2,.7,.3,1) backwards}
 @keyframes painting{from{transform:translateY(-60%)}to{transform:translateY(60%)}}
 @keyframes paintReveal{from{opacity:.25;clip-path:inset(0 100% 0 0)}to{opacity:1;clip-path:inset(0)}}
}
@media(max-width:355px){.profile .actionRail[data-size="3"] button{font-size:11.5px;gap:3px}}
@keyframes bendIn{0%{opacity:0;transform:translateY(.4em) rotate(9deg)}65%{opacity:1;transform:translateY(-.08em) rotate(-3deg)}100%{transform:none}}
@keyframes softWave{0%,12%,100%{transform:none}6%{transform:translateY(-.075em) rotate(-2deg)}}
@media(prefers-reduced-motion:no-preference){
 #__next .profile.ready .identity h1.up .glyph{animation:bendIn .56s calc(.13s + var(--beat)) backwards,softWave 6s calc(3s + var(--beat)) infinite}
 #__next .profile.ready .pills{animation:driftIn .46s .51s backwards}
 #__next .profile.ready .content .actionRail{animation:driftIn .5s .61s backwards}
 #__next .profile.ready .content .socials{animation:driftIn .48s .73s backwards}
 #__next .profile.ready .content .bio{animation:driftIn .46s .82s backwards!important}
 #__next .profile.ready .content .links{animation:driftIn .48s .92s backwards}
 #__next .profile.ready .content .musicLine{animation-delay:1s}
 #__next .profile.ready .content .foot{animation-delay:1.05s}
 .profile .supportSheet .quickTip,.profile .supportSheet .rupees{animation:driftIn .42s .12s backwards}
}

`;

const delay = (n) => ({ animationDelay: `${n * 52}ms` });

export default function ProfilePage(props) {
  return <ProfileContent key={props.user?.username || props.pageUrl} {...props} />;
}

function ProfileContent({ user, pageUrl, requested = "" }) {
  const [failedPhoto, setFailedPhoto] = useState(null);
  const root = useRef(null);
  const [ready, setReady] = useState(!user);

  useEffect(() => {
    if (!root.current) return;
    let active = true;
    const finish = () => {
      if (active) setReady(true);
    };
    const timeout = window.setTimeout(finish, 4500);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let minimum;
    const delay = new Promise(resolve => {
      minimum = window.setTimeout(resolve, reduced ? 0 : 420);
    });
    const images = Array.from(root.current.querySelectorAll("img"), image => {
      const checkPhoto = () => {
        if (active && image.complete && !image.naturalWidth && image.matches(".photo img")) {
          setFailedPhoto(user?.avatar);
        }
      };
      checkPhoto();
      if (image.decode) return image.decode().catch(checkPhoto);
      if (image.complete) return Promise.resolve();
      return new Promise(resolve => {
        image.addEventListener("load", resolve, { once:true });
        image.addEventListener("error", resolve, { once:true });
      });
    });
    const fonts = document.fonts;
    Promise.allSettled([delay, ...images, fonts?.load('800 48px "Rammetto One"'), fonts?.ready])
      .then(() => {
        window.clearTimeout(timeout);
        finish();
      });
    return () => {
      active = false;
      window.clearTimeout(timeout);
      window.clearTimeout(minimum);
    };
  }, [user?.avatar]);
  const broken = Boolean(user?.avatar && failedPhoto === user.avatar);

  const [copied, setCopied] = useState(false);
  const sheet = useRef(null);

  useEffect(() => {
    if (user?.username) track(user.username, "view");
  }, [user?.username]);

  const name = user?.name?.trim() || (user ? "Fraame profile" : "Profile not found");
  const title = user
    ? `${name} | Fraame`
    : "Not Found | Fraame";
  const bio = user?.aboutme || user?.bio || "";
  const desc = bio.slice(0, 150) || `${name} on Fraame`;

  const [, role, badgeIcon] = roleInfo(user?.interests?.role);
  const [clock, setClock] = useState(null);
  const details = birthDetails(user?.dob, clock?.date);

  const [a, b, ink] = moods[user?.mood] || ["#e9effa", "#a8ccff", "#174987"];
  useEffect(() => {
    const size = window.matchMedia("(max-width:767px)");
    const update = () => setClock({ date: new Date(), small: size.matches });
    update();
    size.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    const timer = setInterval(update, 15000);
    return () => {
      clearInterval(timer);
      size.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  const hour = clock?.date.getHours();
  const hello =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const socials = Object.entries(user?.socialProfiles || {}).filter(
    ([k, v]) => PLAT[k] && typeof v === "string" && v.trim(),
  );

  const [hint, setHint] = useState("");
  async function sendVia(app) {
    setHint("Choose "+app+" in the share menu. If missing, use Copy link.");
    if (navigator.share) {
      try { await navigator.share({url:pageUrl,title}); return; }
      catch(e) { if(e.name==="AbortError") return; }
    }
    await copy();
    setHint("Paste the profile link into "+app+". If needed, copy it from the field above.");
  }
  const [manual, setManual] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(id);
  }, [copied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
    } catch {
      setManual(true);
    }
  };
  const u = encodeURIComponent(pageUrl || "");
  const shares = [
    ["WhatsApp", "fab fa-whatsapp", `https://wa.me/?text=${u}`],
    ["Instagram","fab fa-instagram"],
    ["Snapchat","fab fa-snapchat"],
    ["Messenger","fab fa-facebook-messenger"],
    ["Discord","fab fa-discord"],
    ["TikTok","fab fa-tiktok"],
    ["Signal","fas fa-comment-dots"],
    ["Pinterest","fab fa-pinterest",`https://www.pinterest.com/pin/create/button/?url=${u}`],
    ["Telegram", "fab fa-telegram", `https://t.me/share/url?url=${u}`],
    [
      "Facebook",
      "fab fa-facebook-f",
      `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    ],
    ["X", "fab fa-x-twitter", `https://twitter.com/intent/tweet?url=${u}`],
    [
      "LinkedIn",
      "fab fa-linkedin-in",
      `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    ],
    ["Email", "fas fa-envelope", `mailto:?body=${u}`],
    ["SMS", "fas fa-comment-sms", `sms:?body=${u}`],
    ["Reddit", "fab fa-reddit-alien", `https://reddit.com/submit?url=${u}`],
    [
      "Tumblr",
      "fab fa-tumblr",
      `https://www.tumblr.com/widgets/share/tool?canonicalUrl=${u}`,
    ],
    [
      "Threads",
      "fab fa-threads",
      `https://www.threads.net/intent/post?text=${u}`,
    ],
    ["Bluesky", "fas fa-feather", `https://bsky.app/intent/compose?text=${u}`],
    [
      "LINE",
      "fab fa-line",
      `https://social-plugins.line.me/lineit/share?url=${u}`,
    ],
  ];

  const jsonLd = user && {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: pageUrl,
    mainEntity: {
      "@type": "Person",
      name: user.name,
      image: user.avatar || undefined,
      knowsAbout: user.interests?.skills,
      description: bio,
      sameAs: socials
        .filter(
          ([k]) =>
            k !== "email" &&
            k !== "whatsapp" &&
            socialUrl(k, user.socialProfiles[k]) !== "#",
        )
        .map(([k, v]) => socialUrl(k, v)),
    },
  };

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />
        <meta name="theme-color" content="#faf4ea" />
        <meta name="robots" content={user ? "index, follow" : "noindex"} />
        <link rel="canonical" href={pageUrl} />
        <link rel="icon" href="/icon.png" />
        <meta property="og:type" content={user ? "profile" : "website"} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={pageUrl} />
        {user?.avatar && <meta property="og:image" content={user.avatar} />}
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={desc} />
        <meta name="twitter:card" content="summary_large_image" />
        {jsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
            }}
          />
        )}

        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      {!user ? (
        <main className="emptyFrame">
          <a className="emptyWord" href="/">Fraame</a>
          <div className="emptyBody">
            <small>404 · Profile not found</small>
            <h1>{requested ? "No profile here yet." : "This page is unavailable."}</h1>
            <p>{requested ? <>Nobody has created <strong>fraa.me/{requested}</strong> yet. Make it yours with your links, music and work.</> : "Check the address or create your own page on Fraame."}</p>
            <a className="emptyStart" href={requested ? "/create?username=" + encodeURIComponent(requested) : "/create"}>
              {requested ? "Create fraa.me/" + requested : "Create your free profile"}
            </a>
            <a className="emptyHome" href="/">Explore Fraame</a>
          </div>
          <span>Developed by Samarth</span>
        </main>
      ) : (
        <>
        <div className={"entrance" + (ready ? " finished" : "")} aria-hidden={ready}>
          {!ready && <><Dots /><small>Developed by Samarth</small></>}
        </div>
        <main
          ref={root}
          aria-busy={!ready}
          className={"profile " + (ready ? "ready" : "waiting") + (!user.avatar || broken ? " mono" : "")}
          style={{ "--a": a, "--b": b, "--ink": ink }}
        >

          <div className="identity">
            <div
              className={"photo" + (!user.avatar || broken ? " noPhoto" : "")}
            >
              {user.avatar && !broken ? (
                <img
                  loading="eager"
                  fetchPriority="high"
                  src={user.avatar}
                  onError={() => setFailedPhoto(user.avatar)}
                  alt={name}
                />
              ) : (
                <>
                  <svg
                    className="etch"
                    viewBox="0 0 500 180"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    {Array.from({ length: 28 }, (_, i) => (
                      <path
                        key={i}
                        d={
                          "M-30 " +
                          (30 + i * 4) +
                          " Q55 " +
                          (165 - i * 6) +
                          " 176 " +
                          (55 + i * 3) +
                          " T535 " +
                          (108 - i * 4)
                        }
                        fill="none"
                        stroke="currentColor"
                        strokeWidth=".8"
                      />
                    ))}
                  </svg>
                  <span className="seal">{Array.from(name)[0]}</span>
                </>
              )}
              <button
                className="share"
                type="button"
                aria-haspopup="dialog"
                onClick={() => {
                  setManual(false);
                  setCopied(false);
                  if (!sheet.current || sheet.current.open) return;
                  sheet.current.showModal();
                  track(user.username, "share");
                }}
                aria-label="Share"
              >
                <svg
                  width="23"
                  height="23"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 15V2m-4 4 4-4 4 4M7 10H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-2" />
                </svg>
              </button>
            </div>

            {clock && <p className="hello"><i className="fas fa-water" aria-hidden="true"/> {hello}</p>}
            <h1 aria-label={name}
              className={
                name.length > 15
                  ? "up long"
                  : name.length > 9
                    ? "up medium"
                    : "up"
              }
              style={delay(1)}
            >
              {/^[a-zA-Z .'-]{1,22}$/.test(name) ? name.split(" ").map((word,w)=>
                <span className="word" key={w}>{w>0?" ":""}{Array.from(word).map((letter,i)=>
                  <span className="glyph" key={i} style={{"--beat":(i+w*3)*38+"ms"}}>{letter}</span>)}</span>) : name}
            </h1>

            <div className="pills">
              {details && <BirthdayBadge key={user.username} details={details} />}
              {role && (
                <span className="pill role">
                  <i className={"fas fa-" + (/developer|coder|programmer/i.test(role) ? "code" : badgeIcon)} />
                  <span>{role}</span>
                </span>
              )}
              <ItinScoreBadge username={user.username} />
            </div>
          </div>
          <div className="content">
            <ProfilePanel user={user} key={user.username}>
              <div className="socials">
                {socials.map(([k, v], index) => (
                  <a
                    key={"social:" + k}
                    className="soc"
                    style={delay(4 + Math.min(index, 7))}
                    href={socialUrl(k, v)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={PLAT[k][3]}
                    onClick={() => track(user.username, "social_click", k)}
                  >
                    <i className={PLAT[k][0]} />
                  </a>
                ))}
              </div>
              {bio && (
                <p className="bio up" style={delay(3)}>
                  {bio}
                </p>
              )}

              <div className="links">
                {(user.links || [])
                  .filter((l) => visibleLink(l, clock?.date, clock?.small))
                  .map((l, i) => (
                    <a
                      key={l.id || i}
                      className="link up"
                      style={delay(4 + Math.min(i, 4))}
                      href={safeUrl(l.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => track(user.username, "link_click", l.id)}
                    >
                      <span className="ic">
                        {/^(https:|data:)/.test(l.icon || "") ? (
                          <img src={l.icon} alt="" />
                        ) : (
                          <i
                            className={
                              /^fa[sb] /.test(l.icon || "") &&
                              l.icon !== "fas fa-link"
                                ? l.icon
                                : linkIcon(l.title)
                            }
                          />
                        )}
                      </span>
                      <span className="grow">{l.title}</span>
                    </a>
                  ))}
              </div>

              <Music
                key={
                  "music:" +
                  user.username +
                  ":" +
                  user.favSongTrackId +
                  ":" +
                  user.artistId
                }
                user={user}
              />
            </ProfilePanel>
            <a href="/" className="foot">
              <strong>FRAAME</strong>
              <span>Create your free profile</span>
            </a>
          </div>
          <dialog
            className="sheet"
            ref={sheet}
            aria-label="Share profile"
            onClick={(e) => {
              if (e.target === sheet.current) {
                const b = e.target.getBoundingClientRect();
                if (
                  e.clientX < b.left ||
                  e.clientX > b.right ||
                  e.clientY < b.top ||
                  e.clientY > b.bottom
                )
                  e.target.close();
              }
            }}
          >
            {" "}
            <div className="head">
              <div className="grow">
                <b>Share {name}’s page</b>
                <small>{pageUrl}</small>
              </div>
              <button
                type="button"
                className="x"
                onClick={() => sheet.current.close()}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            {manual && (
              <input
                aria-label="Profile link"
                readOnly
                value={pageUrl}
                onFocus={(e) => e.target.select()}
                onClick={(e) => e.target.select()}
              />
            )}
            <div className="qrCenter">
              <QR url={pageUrl} />
            </div>
            <div className="sharingActions">
              {" "}
              <button type="button" aria-live="polite" onClick={copy}>
                <i className={copied ? "fas fa-check" : "far fa-copy"} />
                {copied ? "Copied" : "Copy link"}
              </button>
              {clock && typeof navigator !== "undefined" && navigator.share && (
                <button
                  onClick={async () => {
                    try {
                      await navigator.share({ url: pageUrl, title });
                    } catch (e) {
                      if (e.name !== "AbortError") copy();
                    }
                  }}
                >
                  <i className="fas fa-share-from-square" />
                  More apps
                </button>
              )}
            </div>
            <p className="shareTip" role="status">
              {hint||"Choose an app below or use your phone’s share menu."}
            </p>
            <div className="grid">
              {" "}
              {shares.map(([label, icon, href], index) => !href ? (
                <button key={label} type="button" onClick={()=>sendVia(label)} aria-label={"Share via "+label+" using the share menu"}>
                  <i className={icon} aria-hidden="true"/>{label}
                </button>
              ) : (
                <a
                  key={label}
                  style={{animationDelay: (100 + index*24)+"ms"}}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className={icon} style={{ color: "inherit" }} />
                  {label}
                </a>
              ))}
            </div>
          </dialog>
        </main>
        </>
      )}
    </>
  );
}

export async function getServerSideProps({ params, res }) {
  const username = params.username.toLowerCase();
  const pageUrl =
    (process.env.NEXT_PUBLIC_BASE_URL || "https://fraa.me").replace(
      /\/$/,
      "",
    ) +
    "/" +
    username;
  const db = (await clientPromise).db(process.env.DB_NAME);
  const fields =
    "username sponsorEnabled sponsorAmount name dob aboutme socialProfiles interests.role favSong favArtist favouriteArtist artistImage artistId favSongImage favSongUrl favSongTrackId links avatar greeting mood".split(
      " ",
    );
  const projection = {
    _id: 0,
    ...Object.fromEntries(fields.map((f) => [f, 1])),
  };
  const user = await db
    .collection("users")
    .findOne(publicUser(username), { projection });
  if (!user) {
    res.statusCode = 404;
    res.setHeader("Cache-Control", "private, no-store");
    const valid = /^[a-z0-9_-]{3,24}$/.test(username) &&
      !["api","create","admin","_next","dashboard","settings","login","signup","privacy","terms"].includes(username);
    const requested = valid && !(await db.collection("users").findOne(
      { username }, { projection: { _id: 1 } }
    )) ? username : "";
    return { props: { user: null, requested, pageUrl } };
  }
  user.interests = { role: user.interests?.role || "" };
  delete user.bio;
  return { props: { pageUrl, user: JSON.parse(JSON.stringify(user)) } };
}
