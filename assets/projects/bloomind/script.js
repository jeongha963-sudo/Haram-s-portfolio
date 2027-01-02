'use strict';
const filters=[...document.querySelectorAll('.filters button')];
const cards=[...document.querySelectorAll('.gallery-card')];
const dialog=document.getElementById('image-dialog');
const dialogImage=document.getElementById('dialog-image');
const dialogTitle=document.getElementById('dialog-title');
let selected='all',index=0,trigger=null;
function activeButtons(){return cards.filter(card=>!card.hidden).map(card=>card.querySelector('.photo-button'))}
function showImage(i){
  const buttons=activeButtons();if(!buttons.length)return;
  index=(i+buttons.length)%buttons.length;const button=buttons[index];
  dialogImage.src=button.dataset.image;
  dialogImage.alt=button.querySelector('img').alt;
  dialogTitle.textContent=button.dataset.title;
  const only=buttons.length===1;
  document.getElementById('previous-image').disabled=only;
  document.getElementById('next-image').disabled=only;
}
filters.forEach(button=>button.addEventListener('click',()=>{
  selected=button.dataset.filter;
  filters.forEach(f=>f.setAttribute('aria-pressed',String(f===button)));
  cards.forEach(card=>card.hidden=selected!=='all'&&card.dataset.category!==selected);
}));
document.querySelectorAll('.photo-button').forEach(button=>button.addEventListener('click',()=>{
  trigger=button;showImage(activeButtons().indexOf(button));dialog.showModal();document.body.style.overflow='hidden';
}));
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
document.getElementById('previous-image').addEventListener('click',()=>showImage(index-1));
document.getElementById('next-image').addEventListener('click',()=>showImage(index+1));
dialog.addEventListener('keydown',event=>{
 if(event.key==='ArrowLeft'){event.preventDefault();showImage(index-1)}
 if(event.key==='ArrowRight'){event.preventDefault();showImage(index+1)}
});
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>{document.body.style.overflow='';dialogImage.removeAttribute('src');trigger?.focus()});
