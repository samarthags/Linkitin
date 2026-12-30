export const teams = {
 CSK:["Chennai Super Kings","sunflower yellow and royal blue","#ffcb15","#2354a4"],
 RCB:["Royal Challengers Bengaluru","scarlet red and midnight blue","#db183a","#102353"],
 MI:["Mumbai Indians","cobalt blue and gold","#0460ba","#efba53"],
 KKR:["Kolkata Knight Riders","deep purple and antique gold","#492878","#d9ae51"],
 DC:["Delhi Capitals","electric blue and red","#184ace","#e94c55"],
 GT:["Gujarat Titans","navy and champagne gold","#122440","#ecc786"],
 LSG:["Lucknow Super Giants","blue and orange","#2862d8","#f47837"],
 PBKS:["Punjab Kings","crimson and silver","#ce1a37","#c9d0db"],
 RR:["Rajasthan Royals","bright pink and blue","#ed489e","#1d3586"],
 SRH:["Sunrisers Hyderabad","burnt orange and charcoal","#fa6223","#242737"]
};
export const fields={skills:"Skills",hobbies:"Hobbies",sports:"Sports",car:"Favourite car",goals:"Goals",iplTeam:"Favourite IPL team"};
export function socialIssue(key,raw,platforms){
 const s=String(raw??"").trim(),name=platforms[key]?.[3];
 if(!s)return "";
 const invalid="Check your "+name+" profile.";
 if(!name||s.length>180||/\s/.test(s))return invalid;
 if(key==="email")return /^[^@\s<>]+@(?:[a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z]{2,}$/i.test(s)&&!s.includes("..")&&!/^\.|\.@/.test(s)?"":"Enter a valid email address.";
 if(key==="whatsapp"){
   const n=s.replace(/^\+?91(?=\d{10}$)/,"");
   return /^[6-9]\d{9}$/.test(n)&&!/^(.+)\1+$/.test(n)&&!["9876543210","9999999990"].includes(n)&&!/^([6-9])\1{7}/.test(n)?"":"Enter a 10-digit Indian mobile number starting with 6–9.";
 }
 let value=s.replace(/^@/,"");
 if(/^https?:\/\//i.test(s)){
   try{
     const u=new URL(s),host=u.hostname.replace(/^www\./,"");
     if(u.username||u.password||u.port||!host.includes(".")||!u.pathname.slice(1))return invalid;
     if(key==="mastodon")return u.protocol==="https:"&&/^\/@[\w.-]+\/?$/.test(u.pathname)?"" : invalid;
     const expected=new URL(platforms[key][2]).hostname;
     if(host!==expected&&!(key==="twitter"&&host==="twitter.com")&&!(key==="threads"&&host==="threads.com")&&!(key==="bandcamp"&&host.endsWith(".bandcamp.com")))return invalid;
     value=u.pathname.slice(1).replace(/\/$/,"").replace(/^@/,"");
     if(/^(linkedin|stackoverflow|reddit|discord|spotify|steam|etsy|strava|snapchat|youtubeMusic)$/.test(key)){
       const prefix=new URL(platforms[key][2]).pathname.slice(1);
       if(!value.startsWith(prefix))return invalid;
       value=value.slice(prefix.length).split("/")[0];
     }
     if(key==="youtube")value=value.replace(/^(channel|c|user)\//,"");
   }catch{return invalid}
 }else if(key==="mastodon")return "Use a full Mastodon profile URL.";
 const rules={instagram:/^(?!\.)(?!.*\.\.)(?!.*\.$)[\w.]{1,30}$/,github:/^(?!-)(?!.*--)(?!.*-$)[a-z\d-]{1,39}$/i,twitter:/^\w{1,15}$/,telegram:/^[a-z]\w{4,31}$/i,discord:/^\d{17,20}$/,snapchat:/^[a-z][\w.-]{1,13}[a-z0-9]$/i,strava:/^\d+$/,stackoverflow:/^\d+$/};
 return (rules[key]||/^[\p{L}\p{N}_][\p{L}\p{N}_.~-]{0,99}$/u).test(value)?"":invalid;
}
