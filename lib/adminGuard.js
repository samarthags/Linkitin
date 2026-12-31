import {isIP} from "node:net";
import {createHash, timingSafeEqual} from "node:crypto";

export const cookie="__Host-fraame-admin";
export const digest=value=>createHash("sha256").update(value).digest("hex");
export function adminAddress(req){
  const pass=process.env.ADMIN_PASSWORD;
  if(!pass||pass.trim().length<16||!process.env.DB_NAME)return null;
  // Used only to group login failures. Never trust client-supplied X-Forwarded-For.
  const raw=process.env.VERCEL==="1"?req.headers["x-vercel-forwarded-for"]:req.socket?.remoteAddress;
  const ip=typeof raw==="string"?raw.trim():"";
  if(isIP(ip)===4)return ip;
  if(isIP(ip)===6&&!ip.includes("%")){
    return new URL("http://["+ip+"]/").hostname.slice(1,-1);
  }
  // A missing address must not give each attempt a fresh counter.
  return "unknown";
}
export function matches(value){
  return typeof value==="string"&&timingSafeEqual(Buffer.from(digest(value)),Buffer.from(digest(process.env.ADMIN_PASSWORD)));
}

