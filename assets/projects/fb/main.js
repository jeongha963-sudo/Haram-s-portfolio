"use strict";
const videos=[...document.querySelectorAll("video")];
for(const v of videos){v.addEventListener("play",()=>{for(const other of videos)if(other!==v)other.pause();});}
for(const button of document.querySelectorAll(".scene")){
 button.addEventListener("click",()=>{
  const v=document.getElementById(button.dataset.video);
  if(!v)return;
  const t=Number(button.dataset.time);
  const seek=()=>{v.currentTime=Math.min(t,Number.isFinite(v.duration)?v.duration:t);};
  v.pause();
  if(v.readyState>=1)seek();else{v.addEventListener("loadedmetadata",seek,{once:true});v.load();}
  v.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"center"});
  v.focus({preventScroll:true});
 });
}
if(!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window){
 document.documentElement.classList.add("js-motion");
 const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add("in-view");observer.unobserve(e.target);}}, {threshold:.05});
 document.querySelectorAll(".reveal-rule").forEach(el=>observer.observe(el));
}
