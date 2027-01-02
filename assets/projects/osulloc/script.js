'use strict';
document.documentElement.classList.add('js');

const dialog = document.querySelector('.lightbox');
const title = document.querySelector('#lightbox-title');
const sizeText = document.querySelector('#lightbox-size');
const image = document.querySelector('#lightbox-image');
const scroll = document.querySelector('.lightbox-scroll');
const steps = Array.from(document.querySelectorAll('[data-step]'));
const items = Array.from(document.querySelectorAll('[data-detail]')).map((btn) => {
  const img = btn.querySelector('img');
  return { src: img.getAttribute('src'), alt: img.alt, width: img.width || Number(img.getAttribute('width')), height: Number(img.getAttribute('height')), title: btn.closest('.detail-panel').querySelector('h3').textContent };
});
let current = -1, previousFocus = null;

function selectItem(index) {
  if (index < 0 || index >= items.length) return;
  current = index;
  const entry = items[index];
  const original = document.querySelector('[data-detail="'+index+'"] img');
  showImage(entry.src, entry.title, entry.alt, Number(original.getAttribute('width')), Number(original.getAttribute('height')), false);
  steps[0].disabled = current === 0;
  steps[1].disabled = current === items.length - 1;
}
function showImage(src, caption, alt, w, h, wide) {
  title.textContent = caption;
  sizeText.textContent = w + ' × ' + h + ' px · 원본 비율';
  image.alt = alt;
  image.src = src;
  image.width = w;
  image.height = h;
  image.classList.toggle('wide', wide);
  steps.forEach(b=>{b.hidden=wide;});
  scroll.scrollTop = 0;
}
function openDialog(btn) {
  previousFocus = btn;
  if(btn.hasAttribute('data-detail')) selectItem(Number(btn.dataset.detail));
  else {
    const img=btn.querySelector('img');
    current=-1;
    showImage(btn.dataset.image,btn.dataset.title,img.alt,Number(img.getAttribute('width')),Number(img.getAttribute('height')),true);
  }
  if(!dialog.open) dialog.showModal();
  document.body.style.overflow='hidden';
  scroll.scrollTop=0;
  dialog.querySelector('.close-dialog').focus();
}
document.querySelectorAll('[data-image],[data-detail]').forEach(btn=>btn.addEventListener('click',()=>openDialog(btn)));
dialog.querySelector('.close-dialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{document.body.style.overflow='';image.removeAttribute('src');if(previousFocus)previousFocus.focus({preventScroll:true});});
steps.forEach(btn=>btn.addEventListener('click',()=>selectItem(current+Number(btn.dataset.step))));
dialog.addEventListener('keydown',e=>{
  if(current<0)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();selectItem(current+(e.key==='ArrowLeft'?-1:1));}
});

const panels=Array.from(document.querySelectorAll('[data-panel]'));
const tabs=Array.from(document.querySelectorAll('.mobile-tabs button'));
function selectTab(index,shouldScroll) {
  panels.forEach((p,i)=>p.classList.toggle('active',i===index));
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  if(shouldScroll)document.querySelector('.mobile-tabs').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
document.querySelectorAll('[data-tab]').forEach(btn=>btn.addEventListener('click',()=>selectTab(Number(btn.dataset.tab),btn.classList.contains('mobile-next'))));

if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.16});
  document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
}
