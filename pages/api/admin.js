import {randomBytes} from "node:crypto";
import clientPromise from "../../lib/mongodb";
import {adminAddress,cookie,digest,matches} from "../../lib/adminGuard";
import {roles,PLAT} from "../../lib/design";
import {socialIssue} from "../../lib/profileFields";
export const config={api:{bodyParser:{sizeLimit:"32kb"}}};
const fields={username:1,name:1,aboutme:1,dob:1,"interests.role":1,socialProfiles:1,itinScore:1,updatedAt:1};
const integer=n=>Number.isSafeInteger(n)&&n>=0&&n<Number.MAX_SAFE_INTEGER;
function snapshot(u){
  const data={username:u.username,name:u.name||"",aboutme:u.aboutme||"",dob:u.dob||"",role:u.interests?.role||"",itinScore:u.itinScore??0,socialProfiles:Object.fromEntries(Object.keys(PLAT).filter(k=>u.socialProfiles?.[k]).map(k=>[k,u.socialProfiles[k]]))};
  return {...data,version:digest(JSON.stringify([u._id,u.updatedAt,data]))};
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
    const key=t=>digest([ip,t,process.env.ADMIN_PASSWORD].join("|"));
    const token=req.cookies[cookie]||"";
    const setCookie=t=>res.setHeader("Set-Cookie",cookie+"="+t+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age="+(t?1800:0));
    if(action==="login"){
      await sessions.createIndex({expiresAt:1},{expireAfterSeconds:0});
      const rate=await sessions.findOneAndUpdate({_id:"login:"+digest(ip)+":"+Math.floor(Date.now()/600000)},{$inc:{attempts:1},$setOnInsert:{expiresAt:new Date(Date.now()+1200000)}},{upsert:true,returnDocument:"after",includeResultMetadata:false});
      if(rate.attempts>6)return fail(429,"Too many attempts. Wait ten minutes.");
      if(!matches(body.password))return fail(401,"Access denied.");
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
    if(action==="usage"){
      const units=await db.collection("personaUsage").findOne({_id:"flux-units:"+new Date().toISOString().slice(0,10)});
      let cloud=null;
      if(process.env.CLOUDINARY_CLOUD_NAME&&process.env.CLOUDINARY_API_KEY&&process.env.CLOUDINARY_API_SECRET){
        try{
          const {v2}=await import("cloudinary");
          const account=await v2.api.usage({cloud_name:process.env.CLOUDINARY_CLOUD_NAME,api_key:process.env.CLOUDINARY_API_KEY,api_secret:process.env.CLOUDINARY_API_SECRET,timeout:4500});
          cloud={bytes:account.storage?.usage??null,limit:account.storage?.limit??null,credits:account.credits?.usage??null,creditLimit:account.credits?.limit??null};
        }catch{}
      }
      return res.json({units:units?.n??0,cloud});
    }
    if(action==="list"){
      const q=String(body.search||"").toLowerCase(),page=body.page??0;
      if(!/^[a-z0-9_-]{0,24}$/.test(q)||!integer(page)||page>100000)return fail(400,"Search by username.");
      const filter=q?{username:{$regex:"^"+q}}:{};
      const [rows,total,matched,counter,usage]=await Promise.all([
        users.find(filter,{projection:{_id:0,username:1,name:1,itinScore:1}}).sort({_id:-1}).skip(page*15).limit(15).toArray(),
        users.countDocuments({}),q?users.countDocuments(filter):null,counters.findOne({_id:"profile_count"}),storage(db)]);
      return res.json({rows,total,matched:matched??total,count:counter?.count??null,usage,page});
    }
    if(action==="counter"){
      if(!integer(body.count)||body.previous!==null&&!integer(body.previous))return fail(400,"Use a nonnegative whole number.");
      const updated=await counters.updateOne({_id:"profile_count",count:body.previous},{$set:{count:body.count,updatedAt:new Date()}},{upsert:body.previous===null});
      if(!updated.matchedCount&&!updated.upsertedCount)return fail(409,"Count changed. Refresh first.");
      return res.json({ok:true});
    }
    const name=body.username;
    if(!["get","save","delete"].includes(action)||typeof name!=="string"||!/^[a-z0-9_-]{1,24}$/.test(name))return fail(400,"Check username.");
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
      }else{
        if(body.confirm!==name)return [400,"Type the exact username."];
        const id=user._id;
        await db.collection("duos").deleteMany({$or:[{userA:name},{userB:name}]},{session});
        await db.collection("profileOwners").deleteOne({_id:id},{session});
        await db.collection("personaImages").deleteMany({$or:[{target:id},{_id:{$in:[String(id),"draft:"+id]}}]},{session});
        await users.deleteOne({_id:id},{session});
      }
      return [200,{ok:true}];
    }));
    if(result[0]!==200)return fail(...result);
    return res.json(result[1]);
  }catch(e){return fail(e.code===11000?409:503,"Action unavailable. Refresh to check the current state.")}
}
