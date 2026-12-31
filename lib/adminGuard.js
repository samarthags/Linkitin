import {isIP} from "node:net";
import {createHash, timingSafeEqual} from "node:crypto";

export const cookie="__Host-fraame-admin";
export const digest=value=>createHash("sha256").update(value).digest("hex");
export function adminAddress(req){
  const pass=process.env.ADMIN_PASSWORD;
  if(!pass||pass.trim().length<16||!process.env.DB_NAME)return null;
  const ip=process.env.VERCEL==="1"?req.headers["x-vercel-forwarded-for"]:req.socket?.remoteAddress;
  if(typeof ip!=="string"||!isIP(ip))return null;
  const clean=x=>x.toLowerCase().replace(/^::ffff:(?=\d+\.)/,"");
  const allowed=(process.env.ADMIN_IP||"").split(",").map(x=>x.trim()).filter(x=>isIP(x)).map(clean);
  return allowed.includes(clean(ip))?clean(ip):null;
}
export function matches(value){
  return typeof value==="string"&&timingSafeEqual(Buffer.from(digest(value)),Buffer.from(digest(process.env.ADMIN_PASSWORD)));
}
