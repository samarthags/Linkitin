import "@fortawesome/fontawesome-free/css/all.min.css";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/sora";

import "@fontsource-variable/manrope";
import "@fontsource-variable/jetbrains-mono";
import "../styles/fraame.css";
import Head from "next/head";

const palette = `(function(){
 const names=["sky","lilac","mint","rose","ice","periwinkle"];
 const key="fraame_palette",root=document.documentElement;
 let i=-1;
 try{i=names.indexOf(sessionStorage.getItem(key))}catch{}
 if(i<0)i=Math.floor(Math.random()*names.length);
 else if(performance.getEntriesByType?.("navigation")[0]?.type==="reload")i=(i+1+Math.floor(Math.random()*(names.length-1)))%names.length;
 root.dataset.palette=names[i];
 try{sessionStorage.setItem(key,names[i])}catch{}
 window.addEventListener("pageshow",function(e){
 if(e.persisted)try{const last=sessionStorage.getItem(key);if(names.includes(last))root.dataset.palette=last}catch{}
 const meta=document.querySelector('meta[name="theme-color"]');
 if(meta)meta.content=getComputedStyle(root).getPropertyValue("--surface").trim()
 });
})();`;
export default function App({Component,pageProps}){
 return <><Head><script id="fraame-palette" dangerouslySetInnerHTML={{__html:palette}} /></Head><Component {...pageProps}/></>
}
