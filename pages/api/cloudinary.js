import clientPromise from "../../lib/mongodb";
import {adminAddress,cookie,digest} from "../../lib/adminGuard";

export const config={api:{bodyParser:{sizeLimit:"16kb"}}};
const valid=id=>typeof id==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(id);
const picture=a=>a?.resource_type==="image"&&valid(a.asset_id)&&
  !/^(pdf|psd|ai|eps|indd|pptx?|docx?|xlsx?|zip)$/i.test(a.format);
const revision=a=>digest(JSON.stringify([a.asset_id,a.public_id,a.type,a.version,a.bytes,a.format]));
function describe(a){
  const safe=a.type==="upload"&&!a.access_control?.length&&a.access_mode!=="authenticated"&&
    /^https:\/\//.test(a.secure_url)&&/^(avif|jpe?g|png|webp|gif|bmp|heic|tiff?|svg|ico)$/i.test(a.format);
  return {id:a.asset_id,name:a.public_id,folder:a.asset_folder||"",bytes:a.bytes||0,
    format:a.format||"image",width:a.width,height:a.height,src:safe?a.secure_url:"",
    created:a.created_at,rev:revision(a)};
}
function problem(e){
  const code=Number(e?.http_code||e?.error?.http_code);
  if([420,429].includes(code))return "Cloudinary API limit reached. Wait for it to reset before retrying.";
  if(code===401)return "Cloudinary rejected the credentials. Check the key, secret and cloud name together.";
  if(code===403)return "Cloudinary denied this operation. Check Admin API permissions.";
  return "Cloudinary could not confirm the request"+(code?" ("+code+")":"")+". Reload to check the assets.";
}
export default async function handler(req,res){
  res.setHeader("Cache-Control","private, no-store");
  const fail=(status,error)=>res.status(status).json({error});
  if(!adminAddress(req))return res.status(404).end();
  const origin=req.headers.origin,host=req.headers.host;
  if(req.method!=="POST"||req.headers["x-fraame-admin"]!=="1"||
    !req.headers["content-type"]?.startsWith("application/json")||
    (origin!=="https://"+host&&!(process.env.VERCEL!=="1"&&origin==="http://"+host))||
    (req.headers["sec-fetch-site"]&&req.headers["sec-fetch-site"]!=="same-origin"))return fail(403,"Access denied.");
  const token=req.cookies[cookie]||"";
  if(!/^[a-f0-9]{64}$/.test(token))return fail(401,"Sign in again.");
  try{
    const db=(await clientPromise).db(process.env.DB_NAME);
    const key=digest(["password-v2",token,process.env.ADMIN_PASSWORD].join("|"));
    if(!await db.collection("adminSessions").findOne({_id:key,expiresAt:{$gt:new Date()}}))return fail(401,"Sign in again.");
    const cloud=process.env.CLOUDINARY_CLOUD_NAME?.trim(),apiKey=process.env.CLOUDINARY_API_KEY?.trim(),secret=process.env.CLOUDINARY_API_SECRET?.trim();
    if(!cloud||!/^[-\w]+$/.test(cloud)||!apiKey||!secret)return fail(503,"Check your three Cloudinary variables in Vercel.");
    const {action,cursor="",selected,confirm}=req.body||{};
    async function call(path,params=[],method="GET"){
      const url=new URL("https://api.cloudinary.com/v1_1/"+cloud+"/"+path);
      url.search=new URLSearchParams(params).toString();
      const response=await fetch(url,{method,headers:{Authorization:"Basic "+Buffer.from(apiKey+":"+secret).toString("base64")},
        cache:"no-store",redirect:"error",signal:AbortSignal.timeout(11000)});
      if(!response.ok){
        // Interpret only provider JSON. A proxy or HTML 404 is not evidence of absence.
        const message=String((await response.json().catch(()=>null))?.error?.message||"");
        const missing=response.status===404&&/\b(?:resource|asset|image|backup|version)s?\b/i.test(message)
          &&/not found|does not exist|no (?:backed[ -]up |backup )?versions|no backups/i.test(message);
        throw {http_code:response.status,missing};
      }
      const value=await response.json();
      if(!value||value.error)throw Error("Invalid response");
      return value;
    }
    // Separate receipt queue. No profile lookup or profile write is involved.
    const pending=db.collection("cloudinaryBackupTasks");
    const task=id=>digest(cloud+"|"+id);
    if(action==="library"){
      if(typeof cursor!=="string"||cursor.length>4096)return fail(400,"Reload the gallery.");
      const result=await call("resources/image",{max_results:500,...(cursor?{next_cursor:cursor}:{})});
      if(!Array.isArray(result.resources))throw Error("Empty response");
      return res.json({cloud,rows:result.resources.filter(picture).map(describe),next:result.next_cursor||null,
        pending:await pending.countDocuments({cloud})});
    }
    if(confirm!=="permanent")return fail(400,"Confirm permanent deletion.");
    let tasks=[],removed=[];
    if(action==="erase"){
      if(!Array.isArray(selected)||!selected.length||selected.length>10||
         selected.some(x=>!valid(x?.id)||typeof x.rev!=="string")||
         new Set(selected.map(x=>x.id)).size!==selected.length)return fail(400,"Invalid image selection.");
      const ids=selected.map(x=>x.id);
      const result=await call("resources/by_asset_ids",ids.map(id=>["asset_ids[]",id]));
      const assets=result.resources.filter(picture);
      if(assets.length!==ids.length||selected.some(x=>!assets.some(a=>a.asset_id===x.id&&revision(a)===x.rev)))
        return fail(409,"An image changed or disappeared. Reload and select again.");
      const {v2}=await import("cloudinary");
      const outcome=await v2.api.delete_resources_by_asset_ids(ids,{cloud_name:cloud,api_key:apiKey,api_secret:secret,
        invalidate:true,keep_original:false,timeout:11000});
      for(const a of assets){
        const status=outcome.deleted?.[a.asset_id]??outcome.deleted?.[a.public_id];
        if(status!=="deleted")continue;
        removed.push(a.asset_id);
        const item={_id:task(a.asset_id),cloud,id:a.asset_id,createdAt:new Date()};
        await pending.updateOne({_id:item._id},{$setOnInsert:item},{upsert:true});
        tasks.push(item);
      }
    }else if(action==="retry"){
      tasks=await pending.find({cloud}).sort({createdAt:1}).limit(10).toArray();
    }else return fail(400,"Unknown operation.");
    let error="",cleared=0,absent=0;
    async function removeBackup(id){
      try{
        const result=await call("resources/backup/"+id,{all:"true"},"DELETE");
        if(result.result==="not_found")throw {http_code:404,missing:true};
        if(result.result==="error"||result.result==="failed"||result.partial||result.success===false)throw Error("Incomplete");
        return "removed";
      }catch(e){
        if(e.http_code!==404)throw e;
        // Never repeat the original deletion. Check the same immutable asset ID.
        try{
          const info=await call("resources/"+id,{versions:"true"});
          if(info.asset_id===id&&Array.isArray(info.versions)&&info.versions.length===0&&!info.next_cursor)return "absent";
        }catch(check){
          if(check.http_code!==404)throw check;
          if(check.missing&&e.missing)return "absent";
        }
        throw e;
      }
    }
    await Promise.all(tasks.map(async item=>{
      try{
        if(!valid(item.id)||task(item.id)!==item._id)throw Error("Invalid task");
        const status=await removeBackup(item.id);
        await pending.deleteOne({_id:item._id});
        if(status==="absent")absent++;
        else cleared++;
      }catch(e){
        error=e.http_code===404?"Cloudinary returned 404 and backup status is unclear. Check Deleted assets in Cloudinary or retry backups.":problem(e);
      }
    }));
    return res.json({removed,cleared,absent,error,pending:await pending.countDocuments({cloud})});
  }catch(e){return fail(502,problem(e))}
}

