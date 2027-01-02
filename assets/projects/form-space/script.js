"use strict";
const cards=[...document.querySelectorAll('.gallery-card')];
const gallery=document.querySelector('#gallery-grid');
const dots=[...document.querySelectorAll('[data-slide]')];
let active=1;
const setSlide=(index)=>{
  active=(index+cards.length)%cards.length;
  const order=[(active+cards.length-1)%cards.length,active,(active+1)%cards.length];
  order.forEach(i=>gallery.append(cards[i]));
  cards.forEach((card,i)=>card.classList.toggle('is-active',i===active));
  dots.forEach((dot,i)=>i===active?dot.setAttribute('aria-current','true'):dot.removeAttribute('aria-current'));
  document.querySelector('#gallery-status').textContent=cards[active].querySelector('figcaption').textContent;
};
document.querySelector('#prev').addEventListener('click',()=>setSlide(active-1));
document.querySelector('#next').addEventListener('click',()=>setSlide(active+1));
dots.forEach(dot=>dot.addEventListener('click',()=>setSlide(Number(dot.dataset.slide))));
const lightbox=document.querySelector('#lightbox'), zoomImage=document.querySelector('#zoom-image'),caption=document.querySelector('#zoom-caption');
let lastFocus;
document.querySelectorAll('.zoom').forEach(button=>button.addEventListener('click',()=>{
  lastFocus=button;
  zoomImage.src=button.dataset.image;
  zoomImage.alt=button.dataset.caption;
  caption.textContent=button.dataset.caption;
  lightbox.showModal();
}));
lightbox.querySelector('.close').addEventListener('click',()=>lightbox.close());
lightbox.addEventListener('click',event=>{if(event.target===lightbox)lightbox.close()});
lightbox.addEventListener('close',()=>{zoomImage.removeAttribute('src');lastFocus?.focus()});
