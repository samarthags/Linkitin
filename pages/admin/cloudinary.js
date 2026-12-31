import Admin from "../admin.js";
export async function getServerSideProps({req,res}){
  res.setHeader("Cache-Control","private, no-store");
  res.setHeader("X-Frame-Options","DENY");
  res.setHeader("Referrer-Policy","no-referrer");
  const {adminAddress}=await import("../../lib/adminGuard");
  return adminAddress(req)?{props:{}}:{notFound:true};
}
export default function Cloudinary(){return <Admin gallery/>}
