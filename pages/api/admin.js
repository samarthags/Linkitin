import {randomBytes} from "node:crypto";
import clientPromise from "../../lib/mongodb";
import {adminAddress,cookie,digest,matches} from "../../lib/adminGuard";
import {roles,PLAT} from "../../lib/design";
import {socialIssue} from "../../lib/profileFields";
export const config={api:{bodyParser:{sizeLimit:"32kb"}}};
const fields={avatar:1,"links.icon":1,username:1,name:1,aboutme:1,dob:1,"interests.role":1,socialProfiles:1,itinScore:1,updatedAt:1};
const integer=n=>Number.isSafeInteger(n)&&n>=0&&n<Number.MAX_SAFE_INTEGER;
function snapshot(u){
  const data={username:u.username,name:u.name||"",aboutme:u.aboutme||"",dob:u.dob||"",role:u.interests?.role||"",itinScore:u.itinScore??0,socialProfiles:Object.fromEntries(Object.keys(PLAT).filter(k=>u.socialProfiles?.[k]).map(k=>[k,u.socialProfiles[k]]))};
  return {...data,version:digest(JSON.stringify([u._id,u.updatedAt,data,photos(u)]))};
}
function edits(input,old){
  if(!input||typeof input.name!=="string"||!input.name.trim()||input.name.length>80||
    typeof input.aboutme!=="string"||input.aboutme.length>500||!integer(input.itinScore)||
    typeof input.role!=="string"||input.role&&input.role!==old.role&&!roles.some(r=>r[0]===input.role))return null;
  if(typeof input.dob!=="string"||input.dob&&(!/^\d{4}-\d\d-\d\d$/.test(input.dob)||!Number.isFinite(Date.parse(input.dob))||new Date(input.dob).toISOString().slice(0,10)!==input.dob||Date.parse(input.dob)>Date.now()))return null;
  if(!input.socialProfiles||typeof input.socialProfiles!=="object"||Array.isArray(input.socialProfiles))return null;
  const socialProfiles={};
  for(const [k,v] of Object.entries(input.socialProfiles)){
    if(!Object.hasOwn(PLAT,k)||typeof v!=="string"||v!==old.socialProfiles[k]&&socialIssue(k,v,PLAT))return null;
    if(v.trim())socialProfiles[k]=k==="whatsapp"&&v!==old.socialProfiles[k]?"91"+v.trim().slice(-10):v.trim();
  }
  return {name:input.name.trim(),dob:input.dob||null,aboutme:input.aboutme.trim(),"interests.role":input.role,socialProfiles,itinScore:input.itinScore,updatedAt:new Date()};
}
async function storage(db){
  const limit=Number(process.env.ADMIN_STORAGE_MB);
  const stats=await db.command({dbStats:1,scale:1,maxTimeMS:3500}).catch(()=>null);
  return {limit:limit>0&&Number.isFinite(limit)?limit*1048576:null,bytes:stats?stats.dataSize+stats.indexSize:null,allocated:stats?.totalSize??null};
}
// Only canonical, versioned upload URLs from Fraame's own Cloudinary folder
// are candidates. A transformed URL may protect an asset, never authorize deletion.
function photos(u){
  return [u.avatar,...(Array.isArray(u.links)?u.links:[]).map(l=>l?.icon)].filter(v=>typeof v==="string"&&v);
}
function candidate(url){
  const match=/^https:\/\/res\.cloudinary\.com\/([\w-]+)\/image\/upload\/v(\d+)\/(linkitin\/[\w-]+)\.[a-zA-Z0-9]+$/.exec(url);
  if(!match||match[1]!==process.env.CLOUDINARY_CLOUD_NAME?.trim())return null;
  return {_id:digest(url),url,name:match[3],version:match[2]};
}
async function enqueue(db,session,current){
  const queue=db.collection("adminImageCleanup");
  const jobs=new Map();
  for(const url of current.flatMap(photos)){
    const job=candidate(url);
    if(job)jobs.set(job._id,job);
  }
  for(const job of jobs.values()){
    await queue.updateOne({_id:job._id},{$setOnInsert:{...job,createdAt:new Date()}},{session,upsert:true});
  }
  return [...jobs.values()];
}
async function cleanup(db,jobs){
  const report={deleted:0,shared:0,review:0,absent:0,pending:jobs.length};
  const queue=db.collection("adminImageCleanup");
  let stage="verification";
  try{
    for(let offset=0;offset<jobs.length;offset+=24){
      const part=jobs.slice(offset,offset+24);
      stage="verification";
      const names=[...new Set(part.map(j=>j.name))];
      const result=await readCloud("resources/image/upload",names.map(n=>["public_ids[]",n]));
      if(!Array.isArray(result.resources)||result.next_cursor)throw Error("Incomplete lookup");
      const assets=new Map(result.resources.map(a=>[a.public_id,a]));
      stage="profile lookup";
      const refs=await references(db.collection("users"),[...assets.values()]);
      const ready=[],done=[];
      for(const job of part){
        const a=assets.get(job.name);
        if(!a){report.absent++;done.push(job._id);continue}
        if(!candidate(job.url)||a.type!=="upload"||a.resource_type!=="image"||!a.asset_id||
           String(a.version)!==job.version||a.secure_url!==job.url){
          report.review++;done.push(job._id);continue;
        }
        if(refs.get(a.asset_id)?.size){report.shared++;done.push(job._id);continue}
        ready.push({job,a});
      }
      if(ready.length){
        stage="deletion";
        const {v2}=await import("cloudinary");
        const result=await v2.api.delete_resources_by_asset_ids(ready.map(x=>x.a.asset_id),{...cloudConfig(),invalidate:true});
        for(const {job,a} of ready){
          const status=result.deleted?.[a.asset_id]??result.deleted?.[a.public_id];
          if(status==="deleted"){report.deleted++;done.push(job._id)}
          else if(status==="not_found"){report.absent++;done.push(job._id)}
        }
      }
      stage="profile lookup";
      if(done.length)await queue.deleteMany({_id:{$in:done}});
      report.pending-=done.length;
      if(done.length!==part.length){report.error="Some Cloudinary deletions were not confirmed.";break}
    }
  }catch(e){report.error=cloudIssue(e,stage)}
  return report;
}
async function references(users,assets){
  const refs=new Map(),direct=new Map();
  for(const a of assets)for(const url of [a.url,a.secure_url])if(url)direct.set(url,a.asset_id);
  if(!assets.length)return refs;
  // Project only the URL fields. Include transformed, unversioned and resized copies.
  const cursor=users.find({},{projection:{username:1,avatar:1,"links.icon":1}});
  for await(const doc of cursor){
    for(const url of photos(doc)){
      let id=direct.get(url);
      if(!id&&/cloudinary\.com/i.test(url)){
        let path;
        try{path=decodeURIComponent(new URL(url).pathname)}catch{continue}
        const base=path.replace(/\.[a-zA-Z0-9]+$/,"");
        id=assets.find(a=>base.endsWith("/"+a.public_id)||path.endsWith("/"+a.public_id))?.asset_id;
      }
      if(!id)continue;
      if(!refs.has(id))refs.set(id,new Set());
      refs.get(id).add(doc.username||"profile");
    }
  }
  return refs;
}
async function imageRows(resources,users){
  const assets=resources.filter(a=>a.resource_type==="image"&&a.asset_id);
  const refs=await references(users,assets);
  return assets.map(a=>{
    const linked=[...(refs.get(a.asset_id)||[])].sort();
    const preview=a.type==="upload"&&a.access_mode!=="authenticated"&&!a.access_control?.length&&/^https:\/\//.test(a.secure_url)&&/^(jpe?g|png|webp|gif|avif|heic|bmp|tiff|svg)$/i.test(a.format);
    return {id:a.asset_id,name:a.public_id,version:digest(JSON.stringify([a.asset_id,a.public_id,a.version,a.type,linked])),
      src:preview?a.secure_url:"",bytes:a.bytes,width:a.width,height:a.height,format:a.format,linked};
  });
}
function cloudConfig(){
  const env=name=>(process.env[name]||"").trim();
  const cloud_name=env("CLOUDINARY_CLOUD_NAME"),api_key=env("CLOUDINARY_API_KEY"),api_secret=env("CLOUDINARY_API_SECRET");
  if(!cloud_name||!api_key||!api_secret||!/^[-a-zA-Z0-9_]+$/.test(cloud_name))
    throw Error("config");
  return {cloud_name,api_key,api_secret,timeout:12000};
}
async function readCloud(path,params={}){
  const {cloud_name,api_key,api_secret}=cloudConfig();
  const url=new URL("https://api.cloudinary.com/v1_1/"+cloud_name+"/"+path);
  url.search=new URLSearchParams(params).toString();
  const response=await fetch(url,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000),
    headers:{Authorization:"Basic "+Buffer.from(api_key+":"+api_secret).toString("base64")}});
  if(!response.ok)throw Object.assign(Error("cloud"),{http_code:response.status});
  return response.json();
}
function cloudIssue(e,stage){
  const code=Number(e?.error?.http_code||e?.http_code);
  if(e?.message==="config")return "Check CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in Vercel Production, then redeploy.";
  if(stage==="profile lookup")return "Could not check profile links in MongoDB. Retry before deleting.";
  const reason={
    400:"Invalid request. Clear the search and reload.",
    401:"Verify that the API key, secret and cloud name belong to the same Cloudinary environment.",
    403:"This key lacks permission. Check Cloudinary Admin API access for this operation.",
    404:"Cloud or asset unavailable. Check the cloud name and reload.",
    420:"API limit reached. Wait for the quota to reset.",
    429:"API limit reached. Wait for the quota to reset."
  }[code]||((e?.name==="TimeoutError"||code===499)?"Request timed out.":"Could not reach the service or read its response.");
  return "Cloudinary "+stage+(code?" ("+code+")":"")+". "+reason+(stage==="deletion"?" Refresh to verify what was removed.":"");
}
async function cloudImages(users,body,res,fail){
  let stage="image listing";
  try{
    if(body.action==="images"){
      const {prefix="",cursor=""}=body;
      if(typeof prefix!=="string"||prefix.length>150||typeof cursor!=="string"||cursor.length>2048)return fail(400,"Check search and refresh.");
      const result=await readCloud("resources/image"+(prefix?"/upload":""),{max_results:100,...(cursor?{next_cursor:cursor}:{}),...(prefix?{prefix}:{})});
      if(!Array.isArray(result.resources))throw Error("response");
      stage="profile lookup";
      return res.json({rows:await imageRows(result.resources,users),next:result.next_cursor||null});
    }
    const selected=body.selected;
    if(!Array.isArray(selected)||!selected.length||selected.length>24||selected.some(x=>typeof x?.id!=="string"||!/^[a-zA-Z0-9_-]{1,100}$/.test(x.id)))return fail(400,"Choose up to 24 images per request.");
    stage="verification";
    const ids=[...new Set(selected.map(x=>x.id))];
    const batches=[];
    for(let i=0;i<ids.length;i+=10)batches.push(readCloud("resources/by_asset_ids",ids.slice(i,i+10).map(id=>["asset_ids[]",id])));
    const resources=(await Promise.all(batches)).flatMap(b=>b.resources);
    stage="profile lookup";
    const rows=await imageRows(resources,users);
    if(ids.length!==selected.length||rows.length!==ids.length||selected.some(x=>!rows.some(r=>r.id===x.id&&r.version===x.version)))return fail(409,"An image or its usage changed. Refresh before deleting.");
    stage="deletion";
    const {v2}=await import("cloudinary");
    const result=await v2.api.delete_resources_by_asset_ids(ids,{...cloudConfig(),invalidate:true});
    const removed=rows.filter(r=>result.deleted?.[r.id]==="deleted"||result.deleted?.[r.name]==="deleted").map(r=>r.id);
    return res.json({removed,unconfirmed:ids.length-removed.length});
  }catch(e){return fail(502,cloudIssue(e,stage))}
}
export default async function handler(req,res){
  res.setHeader("Cache-Control","private, no-store");
  res.setHeader("X-Frame-Options","DENY");
  const fail=(status,error)=>res.status(status).json({error});
  const ip=adminAddress(req);
  if(!ip)return res.status(404).end();
  if(req.method!=="POST"||req.headers["x-fraame-admin"]!=="1"||!req.headers["content-type"]?.startsWith("application/json")||
    req.headers.origin!=="https://"+req.headers.host&&!(process.env.VERCEL!=="1"&&req.headers.origin==="http://"+req.headers.host)||
    req.headers["sec-fetch-site"]&&req.headers["sec-fetch-site"]!=="same-origin")return fail(403,"Access denied.");
  const body=req.body||{},action=body.action;
  try{
    const client=await clientPromise, db=client.db(process.env.DB_NAME);
    const sessions=db.collection("adminSessions"),users=db.collection("users"),counters=db.collection("counters");
    const key=t=>digest(["password-v2",t,process.env.ADMIN_PASSWORD].join("|"));
    const token=req.cookies[cookie]||"";
    const setCookie=t=>res.setHeader("Set-Cookie",cookie+"="+t+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age="+(t?1800:0));
    if(action==="login"){
      await sessions.createIndex({expiresAt:1},{expireAfterSeconds:0});
      const valid=matches(body.password);
      const limitMs=15*60*1000;
      // One atomic update per IP across all server instances. An active block
      // cannot be cleared by the right password or prolonged by extra requests.
      const rate=await sessions.findOneAndUpdate(
        {_id:"admin-login-v2:"+digest(ip)},
        [
          {$set:{
            locked:{$gt:[{$ifNull:["$blockedUntil",new Date(0)]},"$$NOW"]},
            prior:{$cond:[{$gt:[{$ifNull:["$expiresAt",new Date(0)]},"$$NOW"]},"$failures",0]}
          }},
          {$set:{failures:{$cond:["$locked","$prior",valid?0:{$add:["$prior",1]}]}}},
          {$set:{
            expiresAt:{$cond:["$locked","$expiresAt",{$add:["$$NOW",limitMs]}]},
            blockedUntil:{$cond:["$locked","$blockedUntil",
              {$cond:[{$gte:["$failures",3]},{$add:["$$NOW",limitMs]},null]}]}
          }},
          {$unset:["locked","prior"]}
        ],
        {upsert:true,returnDocument:"after",includeResultMetadata:false}
      );
      if(rate.blockedUntil){
        const seconds=Math.max(1,Math.ceil((rate.blockedUntil.getTime()-Date.now())/1000));
        res.setHeader("Retry-After",String(seconds));
        return fail(429,"Too many wrong passwords. Try again in "+Math.ceil(seconds/60)+" min.");
      }
      if(!valid)return fail(401,"Incorrect password. "+(3-rate.failures)+" attempts left.");
      const fresh=randomBytes(32).toString("hex");
      await sessions.insertOne({_id:key(fresh),expiresAt:new Date(Date.now()+1800000)});
      if(token)await sessions.deleteOne({_id:key(token)});
      setCookie(fresh);return res.json({ok:true});
    }
    if(action==="logout"){
      setCookie("");if(token)await sessions.deleteOne({_id:key(token)});
      return res.json({ok:true});
    }
    if(!/^[a-f0-9]{64}$/.test(token)||!await sessions.findOne({_id:key(token),expiresAt:{$gt:new Date()}}))return fail(401,"Sign in again.");
    if(action==="images"||action==="removeImages")return await cloudImages(users,body,res,fail);
    if(action==="retryCleanup"){
      const queue=db.collection("adminImageCleanup");
      const jobs=await queue.find({}).sort({createdAt:1}).limit(24).toArray();
      return res.json({cleanup:await cleanup(db,jobs),remaining:await queue.countDocuments({})});
    }
    if(action==="removeProfiles"){
      const rows=body.selected;
      if(!Array.isArray(rows)||!rows.length||rows.length>15||rows.some(r=>typeof r?.username!=="string"||!/^[a-z0-9_-]{1,24}$/.test(r.username)))return fail(400,"Choose up to 15 profiles.");
      const names=[...new Set(rows.map(r=>r.username))];
      const ok=await client.withSession(session=>session.withTransaction(async()=>{
        const current=await users.find({username:{$in:names}},{projection:fields,session}).toArray();
        if(current.length!==rows.length||names.length!==rows.length||current.some(u=>snapshot(u).version!==rows.find(r=>r.username===u.username)?.version))return false;
        const ids=current.map(u=>u._id);
        await db.collection("duos").deleteMany({$or:[{userA:{$in:names}},{userB:{$in:names}}]},{session});
        await db.collection("profileOwners").deleteMany({_id:{$in:ids}},{session});
        await db.collection("personaImages").deleteMany({$or:[{target:{$in:ids}},{_id:{$in:ids.flatMap(id=>[String(id),"draft:"+id])}}]},{session});
        const deleted=await users.deleteMany({_id:{$in:ids}},{session});
        if(deleted.deletedCount!==ids.length)throw Error("Profile change");
        return {jobs:await enqueue(db,session,current)};
      }));
      if(!ok)return fail(409,"A selected profile changed. Refresh and select again.");
      return res.json({removed:names,cleanup:await cleanup(db,ok.jobs)});
    }
    if(action==="session")return res.json({ok:true});
    if(action==="usage"){
      const units=await db.collection("personaUsage").findOne({_id:"flux-units:"+new Date().toISOString().slice(0,10)});
      let cloud=null,cloudError="";
      try{
        const account=await readCloud("usage");
        cloud={bytes:account.storage?.usage??null,limit:account.storage?.limit??null,credits:account.credits?.usage??null,creditLimit:account.credits?.limit??null};
      }catch(e){cloudError=cloudIssue(e,"usage")}
      return res.json({units:units?.n??0,cloud,cloudError});
    }
    if(action==="list"){
      const q=String(body.search||"").toLowerCase(),page=body.page??0;
      if(!/^[a-z0-9_-]{0,24}$/.test(q)||!integer(page)||page>100000)return fail(400,"Search by username.");
      const filter=q?{username:{$regex:"^"+q}}:{};
      const [found,total,matched,counter,usage]=await Promise.all([
        users.find(filter,{projection:fields}).sort({_id:-1}).skip(page*100).limit(100).toArray(),
        users.countDocuments({}),q?users.countDocuments(filter):null,counters.findOne({_id:"profile_count"}),storage(db)]);
      const rows=found.map(u=>({username:u.username,name:u.name,itinScore:u.itinScore||0,version:snapshot(u).version}));
      return res.json({pendingImages:await db.collection("adminImageCleanup").countDocuments({}),rows,total,matched:matched??total,count:counter?.count??null,usage,page});
    }
    if(action==="counter"){
      if(!integer(body.count)||body.previous!==null&&!integer(body.previous))return fail(400,"Use a nonnegative whole number.");
      const updated=await counters.updateOne({_id:"profile_count",count:body.previous},{$set:{count:body.count,updatedAt:new Date()}},{upsert:body.previous===null});
      if(!updated.matchedCount&&!updated.upsertedCount)return fail(409,"Count changed. Refresh first.");
      return res.json({ok:true});
    }
    const name=body.username;
    if(!["get","save"].includes(action)||typeof name!=="string"||!/^[a-z0-9_-]{1,24}$/.test(name))return fail(400,"Check username.");
    const result=await client.withSession(session=>session.withTransaction(async()=>{
      const user=await users.findOne({username:name},{projection:fields,session});
      if(!user)return [404,"Profile not found."];
      const old=snapshot(user);
      if(action==="get")return [200,old];
      if(old.version!==body.version)return [409,"Profile changed. Reopen it before saving."];
      if(action==="save"){
        const changes=edits(body.data,old);
        if(!changes)return [400,"Check the name, date, badge, social links and score."];
        await users.updateOne({_id:user._id},{$set:changes},{session});
      }
      return [200,{ok:true}];
    }));
    if(result[0]!==200)return fail(...result);
    return res.json(result[1]);
  }catch(e){return fail(e.code===11000?409:503,"Action unavailable. Refresh to check the current state.")}
}



