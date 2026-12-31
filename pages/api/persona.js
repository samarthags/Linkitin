
import {echoKey,finishEcho} from "../../lib/echo";
import client from "../../lib/mongodb";
import { owned, hashToken } from "../../lib/ownership";
import { limited } from "../../lib/login";
import { publicUser } from "../../lib/publicUser";
import { randomUUID } from "node:crypto";

export const config = { maxDuration: 120, api: { bodyParser: {sizeLimit:"2mb"}, responseLimit:"9mb" } };
import sharp from "sharp";
const high=process.env.PERSONA_MODEL==="9b";
const model="@cf/black-forest-labs/flux-2-klein-"+(high?"9b":"4b");
const account=process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
const endpoint="https://api.cloudflare.com/client/v4/accounts/"+account+"/ai/run/"+model;
import { roles } from "../../lib/design";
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

function direction(user,redraw){
  const [,label,icon]=roles.find(([id])=>id===user.interests?.role)||[];
  const note=String(user.aboutme||"").slice(0,500);
  const seed=parseInt(hashToken((user.avatar||String(user._id))+"|"+label).slice(0,8),16)+(redraw?13:0);
  const details=[
    [/photograph|camera/i,"a vintage camera"],[/sketch|paint|illustrat|draw/i,"a paintbrush with a splash of color"],
    [/football|soccer/i,"a football"],[/cricket/i,"a cricket bat"],[/guitar/i,"a pocket guitar"],
    [/garden|plants/i,"a little potted sprout"],[/books|poetry|reading/i,"a stack of books"],
    [/gaming|gamer/i,"a controller"],[/film|editor|cinema/i,"a film clapper"],[/coding|developer|programming|web app/i,"a laptop"],
    [/chess/i,"a giant chess knight"],[/robot|machine learning/i,"a miniature robot"],[/running|marathon/i,"a race baton"],
    [/coffee/i,"a steaming cup"],[/astronom|space/i,"a telescope"],[/danc/i,"a twirling ribbon"],
    [/dog|pupp/i,"a little puppy"],[/\bcat[s]?\b|kitten/i,"a kitten"],[/basketball/i,"a basketball"],
    [/travel|hiking/i,"a tiny backpack"],[/baking|cooking/i,"a wooden spoon"],[/cycling|biking/i,"a bicycle helmet"]
  ];
  const hint=details.find(([re])=>re.test(note))?.[1];
  const prop=({code:"a pocket laptop",camera:"a camera",palette:"a brush",film:"a clapperboard",music:"headphones",gamepad:"a controller"})[icon];
  const pose=["a relaxed three-quarter pose","leaning slightly into the frame","one shoulder angled forward","a relaxed upright pose"][seed%4];
  const look=["short tight curls, round glasses, cinnamon jacket","layered bob, teal overshirt and chunky shoes","messy topknot, lilac bomber jacket and freckles","waves, deep brown skin, bright cobalt sweatshirt","copper buzz cut, angular spectacles and denim"][seed%5];
  return [
    user.avatar?"Redraw the person in the reference as one connected waist-up illustrated portrait. Preserve the head tilt, gaze, smile, lips, visible teeth and expression exactly. Keep the person's natural age, complexion, face width, cheek shape, jaw, nose, eye spacing, eyebrow shape, hair parting, hair texture, facial hair, eyewear and outfit colors. Keep hidden eyes hidden.":"Draw one original fictional adult character with "+look+".",
    "Contemporary 2D animation key art, clean tapered ink lines, soft cel shading, natural facial proportions and smooth skin. Single centered bust, hair fully in frame, head attached to neck and shoulders, torso ending at the waist. Face fills about half the frame. Pure white empty background, crisp silhouette.",
    label||hint?"Use "+pose+" while keeping the face unchanged.":"",
    label?"Subtle "+label+" theme in the outfit detail.":"",
    hint||prop?"Include "+(hint||prop)+" below shoulder level.":"",
    "No duplicate, inset, extra head, cutaway, caricature, exaggerated features, signature or text."
  ].join(" ");
}
// Reject a separate second subject before it can replace a saved portrait.
function splitFigure(raw,size,queue){
  const seen=new Uint8Array(size*size);
  let largest=0,second=0;
  for(let i=0;i<seen.length;i++){
    if(seen[i]||!raw[4*i+3])continue;
    let tail=1;
    queue[0]=i;seen[i]=1;
    const add=j=>{
      if(j>=0&&j<seen.length&&!seen[j]&&raw[4*j+3]){seen[j]=1;queue[tail++]=j}
    };
    for(let n=0;n<tail;n++){
      const k=queue[n];
      if(k%size)add(k-1);
      if(k%size<size-1)add(k+1);
      add(k-size);add(k+size);
    }
    if(tail>largest){second=largest;largest=tail}
    else second=Math.max(second,tail);
  }
  return second>size*size*.018&&second>largest*.10;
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
  if(splitFigure(raw,size,queue))return null;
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
  const {username,action,revision}=post?(req.body||{}):req.query;
  const prepare=post&&action==="prepare";
  const badgeOnly=prepare&&req.body.photo===""&&roles.some(([id])=>id===req.body.role);
  if(prepare&&(req.body.consent!==true||typeof req.body.photo!=="string"||!badgeOnly&&!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(req.body.photo)))
    return error(400,"Choose a profile photo first.");
  if(!prepare&&(typeof username!=="string"||!/^[a-z0-9_-]{1,24}$/.test(username)))return error(400,"Invalid profile.");
  const key=/^[a-f0-9]{32}$/i.test(account||"") && process.env.CLOUDFLARE_API_TOKEN?.trim();
  try{
    const connection=await client;
    const db=connection.db(process.env.DB_NAME);
    if(prepare&&await limited(db,req,"portrait-upload",4))return error(429,"Too many uploads. Try again in ten minutes.");
    const keyId=prepare?echoKey(req.body.echoToken,req.body.photo):null;
    if(prepare&&!keyId)return error(400,"Invalid upload.");
    if(!prepare&&post&&action==="visibility"){
      const me=await owned(db,req,username,{projection:{_id:1}});
      if(!me||typeof req.body.visible!=="boolean")return error(403,"Reopen your dashboard on the domain where you created this profile, or restore access.");
      const changed=await db.collection("users").updateOne({_id:me._id},{$set:{"interests.personaEnabled":req.body.visible}});
      if(!changed.matchedCount)return error(404,"Missing profile.");
      return res.json({visible:req.body.visible});
    }
    const user=prepare?{_id:keyId,avatar:req.body.photo,interests:{role:req.body.role},aboutme:req.body.about}:await db.collection("users").findOne(publicUser(username),{projection:{avatar:1,interests:1,aboutme:1}});
    if(!user||user.interests?.personaEnabled===false)return error(404,"Profile unavailable.");
    const id=String(user._id),source=hashToken("scene-v1:"+(user.avatar||""));
    const records=db.collection("personaImages");
    const owner=prepare||!!(await owned(db,req,username,{projection:{_id:1}}));
    // Only successful generations consume the lifetime allowance. Existing portraits count once.
    const current=await records.findOne({_id:id},{projection:{revision:1,source:1,count:1,until:1}});
    const count=current?.count??(current?.revision?1:0);
    const live=current?.source===source?current.revision||null:null;
    const pending=current?.until>new Date();
    if(!post){
      if(action==="status")return res.json({live,pending,...(owner?{count,revision:current?.revision||null}:{})});
      if(action!=="live"||!live||revision!==live)return error(404,"Unavailable.");
      const saved=await records.findOne({_id:id,source,revision});
      if(!saved)return error(404,"Unavailable.");
      res.setHeader("Content-Type",saved.mimeType);
      return res.end(Buffer.from(saved.data,"base64"));
    }
    if(!owner)return error(403,"Reopen your dashboard on the domain where you created this profile, or restore access.");
    if((!user.avatar&&!user.interests?.role)||req.body.consent!==true)return error(400,"Save a profile photo with Echo on first.");
    if(action==="generate"&&count)return res.json({live,count,revision:current.revision});
    if(!prepare&&action!=="generate"&&action!=="regenerate")return error(400,"Invalid action.");
    if(action==="regenerate"&&(count!==1||revision!==current.revision))
      return error(409,"One redraw per profile. Refresh to see the current status.");
    if(pending)return error(409,"A portrait is already being drawn.");
    if(prepare)await records.createIndex({expiresAt:1},{expireAfterSeconds:0});
    const lock=randomUUID();
    try{
      await records.updateOne({_id:id,revision:current?.revision||null,
        $or:[{until:{$exists:false}},{until:{$lte:new Date()}}]},
        {$set:{...(prepare?{expiresAt:new Date(Date.now()+3600000)}:{}),lock,until:new Date(Date.now()+150000)}},{upsert:true});
    }catch(e){if(e.code===11000)return error(409,"Portrait changed or already in progress.");throw e}
    try{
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
      let ref;
      try{ref=await reference(user.avatar)}catch{return error(422,"Use a JPG, PNG or WebP profile photo uploaded through Fraame.")}
      const form=new FormData();
      let closeup=false;
      form.append("width","1024");
      form.append("height","1024");
      if(ref){
        let bytes;
        try{
          const original=Buffer.from(ref.inlineData.data,"base64");
          const img=sharp(original,{limitInputPixels:24000000}).rotate();
          bytes=await img.clone().resize(768,768,{fit:"inside",withoutEnlargement:true}).jpeg({quality:94}).toBuffer();

          const box=req.body.crop;
          if(Array.isArray(box)&&box.length===4&&box.every(v=>Number.isFinite(v)&&v>=0&&v<=1)){
            const meta=await img.metadata();
            const w=meta.autoOrient?.width||meta.width,h=meta.autoOrient?.height||meta.height;
            const [x,y,r,b]=box.map((n,i)=>Math.floor(n*(i%2?h:w)));
            if(r-x>28&&b-y>28){
              const crop=await img.extract({left:x,top:y,width:r-x,height:b-y}).resize(768,768,{fit:"inside"}).jpeg({quality:94}).toBuffer();
              closeup=true;
              bytes=crop;
            }
          }
          form.append("input_image_0",new Blob([bytes],{type:"image/jpeg"}),closeup?"face.jpg":"reference.jpg");
        }catch{return error(422,"Use a smaller JPG, PNG or WebP photo.")}
      }
      form.append("prompt",direction(user,count));
    if(!await reserve("user:"+id,2)||!await reserve("flux-units",9600,high?1550:120))
      return error(429,"Daily generation limit reached. Try again after 00:00 UTC.");
      const response=await fetch(endpoint,{method:"POST",headers:{Authorization:"Bearer "+key},
        body:form,redirect:"error",signal:AbortSignal.timeout(90000)});
      if(!response.ok){
        console.warn("Echo Workers AI status",response.status);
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
      if(!portrait)return error(422,"Echo couldn’t separate one clear portrait. Your redraw is still available. Try a closer photo of one person.");
      const image={mimeType:"image/webp",data:portrait};
      if(prepare){
        const result=await records.updateOne({_id:id,lock},{$set:{...image,source,revision:randomUUID()},$unset:{lock:"",until:""}});
        if(!result.matchedCount)return error(409,"Upload expired. Retry the portrait.");
        await finishEcho(connection,db,id);
        return res.json({ok:true});
      }
      const fresh=await db.collection("users").findOne({...publicUser(username),_id:user._id,
        avatar:user.avatar,"interests.personaEnabled":{$ne:false}},{projection:{_id:1}});
      if(!fresh)return error(409,"Photo or visibility changed. Save your settings again.");
      const next=randomUUID();
      const resultWrite=await records.updateOne({_id:id,lock},{$set:{...image,source,revision:next,count:count+1},
        $unset:{lock:"",until:"",expiresAt:""}});
      if(!resultWrite.matchedCount)return error(409,"Profile changed. Refresh your dashboard.");
      return res.json({live:next,revision:next,count:count+1});
    }finally{await records.updateOne({_id:id,lock},{$unset:{lock:"",until:""}}).catch(()=>{})}
  }catch(e){
    if(e.name==="TimeoutError")return error(504,"The illustration took too long. Refresh to check your Echo before retrying.");
    console.warn("Echo request failed",e.name);
    return error(503,"Portrait unavailable right now. Please try later.");
  }
}
