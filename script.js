const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('.topbar nav');
menuButton?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');menuButton?.setAttribute('aria-expanded','false');}));
const cards=[...document.querySelectorAll('.project')];
const lightbox=document.querySelector('.lightbox');
const lightboxImage=lightbox.querySelector('img');
const count=lightbox.querySelector('.lightbox-count');
let current=0;
function showPhoto(index){current=(index+cards.length)%cards.length;const source=cards[current].querySelector('img');lightboxImage.src=source.src;lightboxImage.alt=source.alt;count.textContent=`${String(current+1).padStart(2,'0')} / ${String(cards.length).padStart(2,'0')}`;lightbox.classList.add('open');lightbox.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}
function closePhoto(){lightbox.classList.remove('open');lightbox.setAttribute('aria-hidden','true');document.body.style.overflow='';}
cards.forEach((card,index)=>card.addEventListener('click',()=>showPhoto(index)));
lightbox.querySelector('.lightbox-close').addEventListener('click',closePhoto);
lightbox.querySelector('.lightbox-prev').addEventListener('click',()=>showPhoto(current-1));
lightbox.querySelector('.lightbox-next').addEventListener('click',()=>showPhoto(current+1));
lightbox.addEventListener('click',e=>{if(e.target===lightbox)closePhoto();});
document.addEventListener('keydown',e=>{if(!lightbox.classList.contains('open'))return;if(e.key==='Escape')closePhoto();if(e.key==='ArrowLeft')showPhoto(current-1);if(e.key==='ArrowRight')showPhoto(current+1);});
const revealItems=document.querySelectorAll('.approach-card,.project,.about-grid,.tool-list>div');
if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.08});revealItems.forEach(item=>{item.classList.add('reveal');observer.observe(item);});}else revealItems.forEach(item=>item.classList.add('is-visible'));
