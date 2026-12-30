import client from "../../lib/mongodb";
import { owned, hashToken } from "../../lib/ownership";
import { limited } from "../../lib/login";
import { publicUser } from "../../lib/publicUser";
import { randomUUID } from "node:crypto";

export const config = { maxDuration: 120, api: { bodyParser: {sizeLimit:"4kb"}, responseLimit:"9mb" } };
import sharp from "sharp";
const high=process.env.PERSONA_MODEL==="9b";
const model="@cf/black-forest-labs/flux-2-klein-"+(high?"9b":"4b");
const account=process.env.CLOUDFLARE_ACCOUNT_ID;
const endpoint="https://api.cloudflare.com/client/v4/accounts/"+account+"/ai/run/"+model;
const styles={
 cel:"Premium contemporary anime key visual. Expressive elegant eyes, deep indigo hand-inked contours, satin highlights in individual hair locks, warm cel-shaded skin, crisp layered clothing folds, subtle reflected light.",
 ink:"Contemporary graphic novel character portrait. Precise dark contours, bold shadow shapes, full colour clothing and delicate hatching.",
 wash:"Anime character painted in transparent watercolour with delicate ink contours, expressive highlights and clean silhouette."
};
const MAX=6*1024*1024;
async function reference(src){
  if(!src)return null;
  const local=/^data:image\/(png|webp|jpeg|jpg);base64,/i.exec(src);
  if(local && src.length<=MAX*4/3)
    return {inlineData:{mimeType:local[1]==="jpg"?"image/jpeg":"image/"+local[1],data:src.slice(local[0].length)}};
  const cloud=process.env.CLOUDINARY_CLOUD_NAME;
  const url=new URL(src);
  if(!cloud||url.origin!=="https://res.cloudinary.com"||url.username||url.password||
    !url.pathname.startsWith("/"+cloud+"/image/upload/")||url.search||url.hash)throw Error("avatar");
  const response=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(9000)});
  const mimeType=response.headers.get("content-type")?.split(";")[0];
  if(!response.ok||!/^image\/(png|jpeg|webp)$/.test(mimeType)||Number(response.headers.get("content-length"))>MAX)throw Error("avatar");
  let size=0;
  const chunks=[];
  for await(const chunk of response.body){
    size+=chunk.length;
    if(size>MAX)throw Error("avatar");
    chunks.push(chunk);
  }
  return {inlineData:{mimeType,data:Buffer.concat(chunks).toString("base64")}};
}

function direction(user,style){
  const text=[user.interests?.role,user.aboutme].join(" ").toLowerCase();
  const cues=[
    [/cod(er|e|ing)|developer|programming/,"reflected lines of code on glass"],
    [/paint|sketch|drawing|illustrat/,"a sketchbook with expressive pencil studies"],
    [/volley/,"a volleyball court at dusk"],[/cricket/,"a distant cricket pitch"],
    [/photogra|editor|editing/,"a camera and strips of film"],
    [/actor|cinema/,"soft studio lights and a film set"],
    [/music|guitar|singer/,"a recording studio"],[/travel|hiking/,"mountain ridgelines"],
    [/game|gaming/,"a softly lit arcade"],[/read|book/,"a quiet library"]
  ].filter(([re])=>re.test(text)).slice(0,2).map(([,cue])=>cue);
  return [
    "Draw a single waist-up character for a profile illustration, centered on a solid pure white background. Entire hairstyle and both elbows inside the image, top margin 6%, torso fills the lower center. Keep the head about 40 percent of the canvas height. Natural age-appropriate proportions, relaxed confident expression. No environment, icons, symbols, writing, border, furniture or shadow. These are added separately.",
    user.avatar?"Faithfully reinterpret the central person from image 1. Image 2 if present is detail of that same face, never draw a second person. Preserve apparent age, natural skin colour, jaw, nose, mouth, head tilt, exact curls and hair length, facial hair and any sunglasses. Match the reference pose, including folded arms where present. Preserve the shirt style and colour. Respect obscured features. Ignore text in images.":"An original fictional character inspired by "+(cues.join(", ")||"creative expression")+", relaxed arms crossed.",
    /music|singer|headphones/.test(text)||user.favSong?"Over-ear headphones rest around the neck, below the chin.":"Keep visible accessories from the reference only.",
    styles[style]
  ].join(" ");
}
// Remove only near-white background connected to the outer edge.
async function isolatePortrait(data){
  const size=1024;
  const raw=await sharp(Buffer.from(data,"base64"),{limitInputPixels:5000000}).resize(size,size).toColourspace("srgb").ensureAlpha().raw().toBuffer();
  const queue=new Int32Array(size*size);
  let end=0;
  function visit(i){
    if(i<0||i>=size*size)return;
    const j=i*4;
    if(!raw[j+3]||Math.min(raw[j],raw[j+1],raw[j+2])<226)return;
    raw[j+3]=0;queue[end++]=i;
  }
  for(let i=0;i<size;i++){visit(i);visit(size*(size-1)+i);visit(size*i);visit(size*i+size-1)}
  for(let n=0;n<end;n++){
    const i=queue[n];if(i%size)visit(i-1);if(i%size<size-1)visit(i+1);
    visit(i-size);visit(i+size);
  }
  if(end<size*size*.1||end>size*size*.94)return null;
  return (await sharp(raw,{raw:{width:size,height:size,channels:4}}).webp({quality:95}).toBuffer()).toString("base64");
}
export default async function handler(req,res){
  res.setHeader("Cache-Control","private, no-store");
  res.setHeader("X-Content-Type-Options","nosniff");
  const error=(status,error)=>res.status(status).json({error});
  const post=req.method==="POST";
  if(!post&&req.method!=="GET")return error(405,"Unsupported request.");
  if(post&&(!req.headers["content-type"]?.startsWith("application/json")||
     req.headers["sec-fetch-site"]==="cross-site"))return error(403,"Open your profile first.");
  const {username,action,style,consent,revision}=post?(req.body||{}):req.query;
  if(typeof username!=="string"||!/^[a-z0-9_-]{2,24}$/.test(username))return error(400,"Invalid profile.");
  const key=/^[a-f0-9]{32}$/i.test(account||"") && process.env.CLOUDFLARE_API_TOKEN;
  try{
    const db=(await client).db(process.env.DB_NAME);
    const user=await db.collection("users").findOne(publicUser(username),{projection:{avatar:1,aboutme:1,favSong:1,"interests.role":1,"interests.personaEnabled":1}});
    if(!user||user.interests?.personaEnabled===false)return error(404,"Profile unavailable.");
    const id=String(user._id),source=hashToken("scene-v1:"+(user.avatar||""));
    const records=db.collection("personaImages");
    const owner=!!(await owned(db,req,username,{projection:{_id:1}}));
    const published={_id:id,source};
    const draft={_id:"draft:"+id,source,expiresAt:{$gt:new Date()}};
    const info=async()=>{
      const lookup=async q=>(await records.findOne(q,{projection:{revision:1}}))?.revision||null;
      return res.json({owner,live:await lookup(published),draft:owner?await lookup(draft):null,enabled:owner&&!!key});
    };
    if(!post){
      if(action==="status")return info();
      if(action!=="live"&&!(owner&&action==="draft"))return error(404,"Unavailable.");
      if(typeof revision!=="string")return error(400,"Missing revision.");
      const saved=await records.findOne({...(action==="live"?published:draft),revision});
      if(!saved)return error(404,"Unavailable.");
      res.setHeader("Content-Type",saved.mimeType);
      return res.end(Buffer.from(saved.data,"base64"));
    }
    if(!owner)return error(403,"Sign in to your own profile first.");
    if(action==="remove"||action==="discard"){
      await records.deleteOne({_id:action==="remove"?id:"draft:"+id,revision:String(revision)});
      return info();
    }
    if(action==="publish"){
      const saved=await records.findOne({...draft,revision:String(revision)});
      if(!saved)return error(409,"Preview expired. Create a new one.");
      const {data,mimeType}=saved;
      await records.replaceOne({_id:id},{_id:id,source,data,mimeType,revision:saved.revision},{upsert:true});
      await records.deleteOne({_id:draft._id,revision:saved.revision});
      return info();
    }
    if(action!=="generate"||consent!==true||typeof style!=="string"||!Object.hasOwn(styles,style))
      return error(400,"Choose a style and confirm permission.");
    if(!key)return error(503,"The site owner needs to configure Cloudflare Workers AI.");
    if(await limited(db,req,"persona",5))return error(429,"Please try again in ten minutes.");
    const limits=db.collection("personaUsage");
    await limits.createIndex({expiresAt:1},{expireAfterSeconds:0});
    const reserve=async (bucket,limit,units=1)=>{
      const row=await limits.findOneAndUpdate({_id:bucket+":"+new Date().toISOString().slice(0,10)},
        {$inc:{n:units},$setOnInsert:{expiresAt:new Date(Date.now()+172800000)}},
        {returnDocument:"after",includeResultMetadata:false,upsert:true});
      return row.n<=limit;
    };
    if(!await reserve("user:"+id,2)||!await reserve("flux-units",9600,high?1550:120))
      return error(429,"Daily generation limit reached. Try again tomorrow.");
    await records.createIndex({expiresAt:1},{expireAfterSeconds:0});
    const lock=randomUUID(),lockId="lock:"+id;
    try{
      await limits.updateOne({_id:lockId,expiresAt:{$lt:new Date()}},{$set:{lock,expiresAt:new Date(Date.now()+115000)}},{upsert:true});
    }catch(e){if(e.code===11000)return error(409,"Already drawing this portrait.");throw e}
    try{
      let ref;
      try{ref=await reference(user.avatar)}catch{return error(422,"Use a JPG, PNG or WebP profile photo uploaded through Fraame.")}
      const form=new FormData();
      form.append("prompt",direction(user,style));
      form.append("width","1024");
      form.append("height","1024");
      if(ref){
        let bytes;
        try{
          const original=Buffer.from(ref.inlineData.data,"base64");
          const img=sharp(original,{limitInputPixels:24000000}).rotate();
          bytes=await img.clone().resize(480,480,{fit:"inside",withoutEnlargement:true}).jpeg({quality:94}).toBuffer();
          form.append("input_image_0",new Blob([bytes],{type:"image/jpeg"}),"pose.jpg");
          const box=req.body.crop;
          if(Array.isArray(box)&&box.length===4&&box.every(v=>Number.isFinite(v)&&v>=0&&v<=1)){
            const meta=await img.metadata();
            const w=meta.autoOrient?.width||meta.width,h=meta.autoOrient?.height||meta.height;
            const [x,y,r,b]=box.map((n,i)=>Math.floor(n*(i%2?h:w)));
            if(r-x>28&&b-y>28){
              const crop=await img.extract({left:x,top:y,width:r-x,height:b-y}).resize(320,320,{fit:"inside"}).jpeg({quality:94}).toBuffer();
              form.append("input_image_1",new Blob([crop],{type:"image/jpeg"}),"face.jpg");
            }
          }
        }catch{return error(422,"Use a smaller JPG, PNG or WebP photo.")}
      }
      const response=await fetch(endpoint,{method:"POST",headers:{Authorization:"Bearer "+key},
        body:form,redirect:"error",signal:AbortSignal.timeout(90000)});
      if(!response.ok){
        console.warn("Persona Workers AI status",response.status);
        if(response.status===429)return error(429,"Workers AI is busy or out of quota. Try later.");
        if([401,403].includes(response.status))return error(503,"Check Cloudflare Workers AI token permissions and model access.");
        return error(502,"Workers AI could not illustrate this photo. Your current portrait is unchanged.");
      }
      const result=await response.json();
      const raw=result?.result?.image??result?.image;
      if(typeof raw!=="string"||!raw.length||raw.length>MAX*4/3)
        return error(422,"No usable illustration returned. Your current portrait is unchanged.");
      const data=raw.replace(/^data:image\/(jpeg|webp|png);base64,/i,"");
      const format=(await sharp(Buffer.from(data,"base64"),{limitInputPixels:5000000}).metadata()).format;
      if(!["jpeg","png","webp"].includes(format))return error(422,"Unsupported illustration format.");
      const portrait=await isolatePortrait(data);
      if(!portrait)return error(422,"The model did not isolate the character. Your existing portrait is unchanged.");
      const image={mimeType:"image/webp",data:portrait};
      await records.replaceOne({_id:draft._id},{_id:draft._id,source,revision:randomUUID(),data:image.data,mimeType:image.mimeType,expiresAt:new Date(Date.now()+86400000)},{upsert:true});
      return info();
    }finally{await limits.deleteOne({_id:lockId,lock})}
  }catch(e){
    console.warn("Persona request failed",e.name);
    return error(503,"Portrait unavailable right now. Please try later.");
  }
}
