'use strict';
const cards = [
  {file:'cover',name:'오로지 미감만으로 승부한다 · 표지'},
  {file:'grand-budapest',name:'그랜드 부다페스트 호텔'},
  {file:'amelie',name:'아멜리에'},
  {file:'emma',name:'엠마'},
  {file:'umbrellas',name:'셰르부르의 우산'},
  {file:'nutcracker',name:'호두까기 인형과 4개의 왕국'},
  {file:'ending',name:'다섯 편, 다섯 가지의 미감'}
];
const phone = document.querySelector('.phone');
const phoneArt = document.querySelector('.phone-art');
const phoneImg = document.querySelector('#phone-image');
const dots = document.querySelector('.phone-dots');
const counter = document.querySelector('.phone-counter');
const prev = document.querySelector('#phone-prev');
const next = document.querySelector('#phone-next');
const filmArea = document.querySelector('.film-area');
const filmToggle = document.querySelector('.film-toggle');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const filmFrames = Array.from(document.querySelectorAll('.film-frame'));
let phoneIndex = 0;
let phoneTouchStart = null;
let ignorePhoneClick = false;
const source = i => 'assets/projects/cinema/assets/' + cards[i].file + '.webp';
cards.forEach((card,index) => {
  const btn = document.createElement('button');
  btn.type='button';
  btn.setAttribute('aria-label',(index+1)+'번째 카드: '+card.name);
  btn.addEventListener('click',()=>selectPhone(index));
  dots.append(btn);
});
function selectPhone(index) {
  if (index<0 || index>=cards.length) return;
  const change = index !== phoneIndex;
  phoneIndex=index;
  const card=cards[index];
  if(change){
    phoneImg.classList.remove('switch');
    phoneImg.src=source(index);
    phoneImg.alt=card.name;
    void phoneImg.offsetWidth;
    phoneImg.classList.add('switch');
  }
  phoneArt.dataset.current=String(index);
  phoneArt.setAttribute('aria-label',card.name+' 확대');
  counter.textContent=(index+1)+' / '+cards.length;
  prev.disabled=index===0;
  next.disabled=index===cards.length-1;
  Array.from(dots.children).forEach((btn,i)=>btn.setAttribute('aria-current',String(i===index)));
  filmFrames.forEach(btn=>{
    if(!btn.closest('.duplicate'))btn.setAttribute('aria-pressed',String(Number(btn.dataset.select)===index));
  });
}
selectPhone(0);
prev.addEventListener('click',()=>selectPhone(phoneIndex-1));
next.addEventListener('click',()=>selectPhone(phoneIndex+1));
filmFrames.forEach(btn=>btn.addEventListener('click',()=>selectPhone(Number(btn.dataset.select))));
phone.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    selectPhone(phoneIndex+(e.key==='ArrowLeft'?-1:1));
  }
});
phoneArt.addEventListener('touchstart',e=>{
  const t=e.changedTouches[0];phoneTouchStart={x:t.clientX,y:t.clientY};
},{passive:true});
phoneArt.addEventListener('touchend',e=>{
  if(!phoneTouchStart)return;
  const t=e.changedTouches[0];const dx=t.clientX-phoneTouchStart.x,dy=t.clientY-phoneTouchStart.y;phoneTouchStart=null;
  if(Math.abs(dx)>37&&Math.abs(dx)>Math.abs(dy)*1.3){
    if(e.cancelable)e.preventDefault();
    ignorePhoneClick=true;
    selectPhone(phoneIndex+(dx<0?1:-1));
    setTimeout(()=>{ignorePhoneClick=false;},300);
  }
},{passive:false});

let paused=false;
function updateMotion() {
  filmToggle.hidden=reduced.matches;
  filmArea.classList.toggle('paused',paused||reduced.matches);
  filmToggle.textContent=paused?'자동 흐름 재생':'일시정지';
  filmToggle.setAttribute('aria-pressed',String(paused));
  filmToggle.setAttribute('aria-label',paused?'필름 자동 흐름 재생':'필름 자동 흐름 일시정지');
}
filmToggle.addEventListener('click',()=>{paused=!paused;updateMotion();});
reduced.addEventListener('change',updateMotion);
updateMotion();

const dialog=document.querySelector('.lightbox');
const lbTitle=document.querySelector('#lightbox-title');
const lbCounter=document.querySelector('#lightbox-counter');
const lbImg=document.querySelector('#lightbox-img');
const lbPrev=document.querySelector('.lb-prev');
const lbNext=document.querySelector('.lb-next');
const close=document.querySelector('.lb-close');
let lightboxIndex=0, lastFocus=null;
function showCard(index) {
  if(index<0||index>=cards.length)return;
  lightboxIndex=index;
  lbTitle.textContent=cards[index].name;
  lbCounter.textContent=(index+1)+' / '+cards.length+' · 1080 × 1080 px';
  lbImg.src=source(index);lbImg.alt=cards[index].name;
  lbPrev.hidden=false;lbNext.hidden=false;
  lbPrev.disabled=index===0;lbNext.disabled=index===cards.length-1;
  dialog.querySelector('.lightbox-body').scrollTop=0;
}
function showMockup() {
  lightboxIndex=-1;
  lbTitle.textContent='모바일 목업';
  lbCounter.textContent='1672 × 941 px · 원본 비율';
  lbImg.src='assets/projects/cinema/assets/original-mockup.webp';lbImg.alt='사용자가 제작한 카드뉴스 전체와 스마트폰 목업';
  lbPrev.hidden=true;lbNext.hidden=true;
}
function openDialog(btn,index) {
  lastFocus=btn;
  if(index===-1)showMockup();else showCard(index);
  if(!dialog.open)dialog.showModal();
  document.body.style.overflow='hidden';
  close.focus();
}
document.querySelectorAll('[data-zoom]').forEach(btn=>btn.addEventListener('click',()=>openDialog(btn,Number(btn.dataset.zoom))));
document.querySelector('[data-mockup]').addEventListener('click',e=>openDialog(e.currentTarget,-1));
phoneArt.addEventListener('click',()=>{if(!ignorePhoneClick)openDialog(phoneArt,phoneIndex);});
lbPrev.addEventListener('click',()=>showCard(lightboxIndex-1));
lbNext.addEventListener('click',()=>showCard(lightboxIndex+1));
close.addEventListener('click',()=>dialog.close());
dialog.addEventListener('keydown',e=>{
  if(lightboxIndex<0)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showCard(lightboxIndex+(e.key==='ArrowLeft'?-1:1));}
});
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
dialog.addEventListener('close',()=>{
  document.body.style.overflow='';lbImg.removeAttribute('src');
  if(lastFocus)lastFocus.focus({preventScroll:true});
});
