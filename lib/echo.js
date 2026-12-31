import { hashToken } from "./ownership";

// The Profile and Cloudflare calls can complete in either order.
// Join only matching uploads, without making artwork a condition of profile creation.
export function echoKey(token, photo) {
  if(typeof token!=="string"||!/^[a-f0-9-]{36}$/.test(token)||typeof photo!=="string"||photo!==""&&!photo.startsWith("data:image/jpeg;base64,"))return null;
  return "upload:"+hashToken(token+":"+hashToken(photo));
}
export async function finishEcho(client,db,key){
  const session=client.startSession();
  try {
    await session.withTransaction(async()=>{
      const images=db.collection("personaImages");
      const row=await images.findOne({_id:key,expiresAt:{$gt:new Date()}},{session});
      if(!row?.target||!row?.revision||!row?.data)return;
      const user=await db.collection("users").findOne({_id:row.target},{session,projection:{avatar:1,"interests.role":1,"interests.personaEnabled":1}});
      if(!user||(!user.avatar&&!user.interests?.role)||user.interests?.personaEnabled===false||row.bound!==hashToken("scene-v1:"+user.avatar))return;
      const id=String(row.target);
      const prev=await images.findOne({_id:id},{session,projection:{count:1,revision:1,lock:1}});
      if(!prev?.count&&!prev?.revision&&!prev?.lock){
        await images.replaceOne({_id:id},{_id:id,source:row.bound,revision:row.revision,count:1,data:row.data,mimeType:row.mimeType},{session,upsert:true});
      }
      await images.deleteOne({_id:key},{session});
    });
  } finally {await session.endSession()}
}
