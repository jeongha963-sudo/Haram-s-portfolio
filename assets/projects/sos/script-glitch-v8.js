const player=document.querySelector('#project-video');
document.querySelectorAll('.frame-button').forEach(button=>{
 button.addEventListener('click',()=>{
 const t=Number(button.dataset.time);
 const seek=()=>{player.currentTime=Math.min(t,Number.isFinite(player.duration)?player.duration:t);player.play().catch(()=>{});};
 if(player.readyState>0){seek();}else{player.addEventListener('loadedmetadata',seek,{once:true});player.load();}
 document.querySelector('#film').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});
 });
});

// Signal-loss title treatment: independently displaced horizontal strips,
 // short RGB fringes, broken scan fragments, then a clean red title.
const sosTitle=document.querySelector('.sos-word');
const sosTrigger=document.querySelector('.sos-trigger');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let introTimer,glitchFrame;
if(sosTitle&&sosTrigger){
 const slices=sosTitle.querySelector('.glitch-slices');
 const staticLayer=sosTitle.querySelector('.glitch-static');
 const label=sosTrigger.textContent.trim();
 const bandCount=16;
 const makeText=(cls)=>{
  const node=document.createElement('span');
  node.className=cls;node.textContent=label;slices.append(node);return node;
 };
 const bands=Array.from({length:bandCount},()=>makeText('glitch-slice'));
 const fringes=Array.from({length:6},()=>makeText('glitch-fringe'));
 const grain=makeText('glitch-grain');
 const bars=Array.from({length:16},()=>{
  const node=document.createElement('i');node.className='glitch-bar';
  staticLayer.append(node);return node;
 });
 // Stable noise seed; each burst has changing strip width and displacement.
 function randomSequence(seed){
  let state=seed>>>0;
  return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 }
 const clip=(top,bottom)=>'inset('+top.toFixed(2)+'% -0.15em '+(100-bottom).toFixed(2)+'% -0.15em)';
 function clearGlitch(){
  cancelAnimationFrame(glitchFrame);
  sosTitle.classList.remove('glitch-on');
  sosTrigger.style.removeProperty('opacity');
  sosTrigger.style.removeProperty('transform');
 }
 function drawSignal(frame,amplitude){
  const rand=randomSequence(1193+frame*4517);
  const signed=()=>rand()*2-1;
  // Split the title into irregularly sized strips. The primary red lettering
  // is duplicated by the strips, so it never turns into an unreadable flash.
  const edges=[-10];
  for(let i=1;i<bandCount;i++)edges.push(-10+i*120/bandCount+signed()*2.8);
  edges.push(110);
  sosTrigger.style.opacity=String(1-amplitude*.78);
  sosTrigger.style.transform='translateX('+(signed()*amplitude*.025).toFixed(3)+'em)';
  bands.forEach((node,i)=>{
   const tear=rand()>.63?1.65:.65;
   const x=signed()*amplitude*.24*tear;
   const stretch=1+signed()*amplitude*.07;
   node.style.clipPath=clip(edges[i]-.09,edges[i+1]+.09);
   node.style.transform='translateX('+x.toFixed(3)+'em) scaleX('+stretch.toFixed(3)+')';
   node.style.opacity=(.81+rand()*.19).toFixed(2);
   node.style.textShadow=(signed()*amplitude*.055).toFixed(3)+'em 0 #aa1429';
  });
  fringes.forEach((node,i)=>{
   const top=rand()*88-2;
   node.style.clipPath=clip(top,top+1.5+rand()*5.4);
   node.style.color=i%3===0?'#ff6473':'#58cad5';
   node.style.transform='translateX('+(signed()*amplitude*.31).toFixed(3)+'em)';
   node.style.opacity=(amplitude*(.35+rand()*.45)).toFixed(2);
  });
  grain.style.opacity=(amplitude*.57).toFixed(2);
  grain.style.backgroundPosition='0 '+(frame%6)+'px';
  grain.style.transform='translateX('+(signed()*amplitude*.055).toFixed(3)+'em)';
  bars.forEach((node,i)=>{
   const width=2+rand()*(i%5===0?36:12);
   node.style.cssText='left:'+(-3+rand()*(101-width)).toFixed(2)+'%;top:'+(3+rand()*91).toFixed(2)+'%;width:'+width.toFixed(2)+'%;height:'+(i%5===0?2+rand()*2:0.6+rand()*1.1).toFixed(2)+'%;opacity:'+(amplitude*(.15+rand()*.48)).toFixed(2)+';transform:translateX('+(signed()*amplitude*.1).toFixed(3)+'em)';
  });
 }
 function replayGlitch(){
  clearTimeout(introTimer);
  clearGlitch();
  if(reducedMotion.matches)return;
  sosTitle.classList.add('glitch-on');
  const start=performance.now(),duration=2550;
  let prev=-1;
  function tick(now){
   const t=now-start;
   if(t>=duration||reducedMotion.matches){clearGlitch();return;}
   // Three brief bursts of interference separated by readable signal locks.
   let amp=0;
   if(t<760)amp=.78+.22*Math.sin(t/760*Math.PI);
   else if(t>=980&&t<1660)amp=.70+.30*Math.sin((t-980)/680*Math.PI);
   else if(t>=1880&&t<2480)amp=.88*Math.pow(1-(t-1880)/600,.55);
   const frame=Math.floor(t/(1000/23));
   if(frame!==prev){
    prev=frame;
    if(amp>.055){
     slices.style.visibility='visible';staticLayer.style.visibility='visible';
     drawSignal(frame,amp);
    }else{
     slices.style.visibility='hidden';staticLayer.style.visibility='hidden';
     sosTrigger.style.opacity='1';sosTrigger.style.transform='none';
    }
   }
   glitchFrame=requestAnimationFrame(tick);
  }
  tick(start);
 }
 sosTrigger.addEventListener('click',replayGlitch);
 reducedMotion.addEventListener?.('change',()=>{if(reducedMotion.matches){clearTimeout(introTimer);clearGlitch();}});
 const fontReady=document.fonts?document.fonts.ready:Promise.resolve();
 fontReady.then(()=>{introTimer=setTimeout(replayGlitch,850);});
}
