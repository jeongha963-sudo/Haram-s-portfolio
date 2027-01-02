"use strict";
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const intro=document.querySelector('#dream-intro'),page=document.querySelector('#page'),skip=document.querySelector('#skip-intro');
let introTimer,closeTimer,previousFocus;
let seen=false;try{seen=sessionStorage.getItem('dallergut-intro-seen')==='1'}catch(e){}
function finishIntro(immediate=false){
  clearTimeout(introTimer);clearTimeout(closeTimer);
  if(intro.hidden)return;
  seen=true;try{sessionStorage.setItem('dallergut-intro-seen','1')}catch(e){}
  page.inert=false;document.body.classList.remove('intro-open');
  function done(){intro.hidden=true;intro.classList.remove('exiting');if(previousFocus&&previousFocus!==document.body)previousFocus.focus({preventScroll:true})}
  if(immediate||reduced.matches){done();return}
  intro.classList.add('exiting');closeTimer=setTimeout(done,680);
}
function startIntro(replay=false){
  const root=document.documentElement;
  if(reduced.matches||(!replay&&(seen||window.__dreamIntroBootDismissed))){root.classList.remove('intro-boot');return}
  clearTimeout(introTimer);clearTimeout(closeTimer);
  previousFocus=document.activeElement;
  if(replay)window.scrollTo({top:0,behavior:'instant'});
  page.inert=true;document.body.classList.add('intro-open');
  if(root.classList.contains('intro-boot')&&!replay){
    // The initial frame is already visible. Resume without hiding or flashing the page.
    intro.hidden=false;intro.classList.remove('exiting');root.classList.remove('intro-boot');
  }else{
    intro.hidden=true;intro.classList.remove('exiting');
    void intro.offsetWidth;intro.hidden=false;
  }
  skip.focus({preventScroll:true});
  introTimer=setTimeout(()=>finishIntro(),4400);
}
skip.addEventListener('click',()=>finishIntro(true));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!intro.hidden){e.preventDefault();finishIntro(true)}});
document.querySelector('#replay-intro').addEventListener('click',()=>{if(reduced.matches){window.scrollTo({top:0,behavior:'instant'});return}startIntro(true)});
reduced.addEventListener('change',e=>{if(e.matches)finishIntro(true)});
if(reduced.matches)document.querySelector('#replay-intro').hidden=true;
const starFields=[...document.querySelectorAll('.starfield')];let seed=1827;
function random(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
starFields.forEach(field=>{
  const n=field.classList.contains('intro-stars')?45:field.classList.contains('gift-stars')?15:24;
  const fragment=document.createDocumentFragment();
  for(let i=0;i<n;i++){
    const star=document.createElement('i');star.className='star'+(i%10===0?' large':'');
    star.style.setProperty('--x',(random()*96+2).toFixed(2)+'%');
    star.style.setProperty('--y',(random()*90+4).toFixed(2)+'%');
    star.style.setProperty('--s',(random()*1.8+1.1).toFixed(2)+'px');
    star.style.setProperty('--d',(random()*2.8+1.8).toFixed(2)+'s');
    star.style.setProperty('--delay',(-random()*4).toFixed(2)+'s');
    fragment.append(star);
  }
  field.append(fragment);
});
if('IntersectionObserver' in window&&!reduced.matches){
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.remove('pending');revealObserver.unobserve(entry.target)}}),{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>{el.classList.add('pending');revealObserver.observe(el)});
}
const dialog=document.querySelector('#lightbox'),zoomImage=document.querySelector('#zoom-image'),zoomCaption=document.querySelector('#zoom-caption');let lastFocus;
document.querySelectorAll('.art-button').forEach(btn=>btn.addEventListener('click',()=>{
  lastFocus=btn;zoomImage.src=btn.dataset.src;zoomImage.alt=btn.dataset.caption;zoomCaption.textContent=btn.dataset.caption;dialog.showModal();
}));
document.querySelector('.lightbox-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>{zoomImage.removeAttribute('src');lastFocus?.focus()});
startIntro();
