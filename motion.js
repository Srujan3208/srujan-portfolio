/* Motion direction: cinematic, tactile, restrained — no framework migration required. */
(()=> {
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const header=document.querySelector('.topbar');
 const nav=document.querySelector('.nav');
 const menuButton=document.querySelector('#menuBtn');
 const loader=document.querySelector('#site-loader');
 const navLinks=[...document.querySelectorAll('.nav a')];
 if(!header||!nav)return;

 // Build one full-screen mobile menu from the existing navigation, preserving every destination.
 let backdrop=document.querySelector('.motion-menu-backdrop');
 if(!backdrop){
  backdrop=document.createElement('div');
  backdrop.className='motion-menu-backdrop';
  backdrop.setAttribute('aria-hidden','true');
  backdrop.innerHTML='<div class="motion-menu-panel" role="dialog" aria-modal="true" aria-label="Main navigation"><span class="motion-menu-label">SRUJAN.DEV / EXPLORE</span><button class="motion-menu-close" type="button" aria-label="Close navigation">×</button><span class="motion-menu-footer">BUILD · LEARN · INNOVATE · SOLVE</span></div>';
  document.body.appendChild(backdrop);
  const panel=backdrop.querySelector('.motion-menu-panel');
  navLinks.forEach(link=>{const clone=link.cloneNode(true);clone.removeAttribute('class');panel.insertBefore(clone,panel.querySelector('.motion-menu-footer'));});
 }
 const panelLinks=[...backdrop.querySelectorAll('.motion-menu-panel a')];
 const closeButton=backdrop.querySelector('.motion-menu-close');
 let menuOpen=false;
 const setMenu=(open)=>{
  menuOpen=open;nav.classList.remove('open');backdrop.classList.toggle('is-open',open);
  backdrop.setAttribute('aria-hidden',String(!open));
  document.body.classList.toggle('motion-menu-open',open);
  menuButton?.setAttribute('aria-expanded',String(open));
  menuButton?.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  if(open)closeButton?.focus();else menuButton?.focus();
 };
 menuButton?.setAttribute('aria-controls','motion-mobile-navigation');
 backdrop.id='motion-mobile-navigation';
 menuButton?.setAttribute('aria-expanded','false');
 menuButton?.addEventListener('click',()=>setMenu(!menuOpen));
 closeButton?.addEventListener('click',()=>setMenu(false));
 backdrop.addEventListener('click',e=>{if(e.target===backdrop)setMenu(false)});
 panelLinks.forEach(a=>a.addEventListener('click',()=>setMenu(false)));
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menuOpen)setMenu(false);
  if(e.key==='Tab'&&menuOpen){
   const focusables=[closeButton,...panelLinks].filter(Boolean);
   const first=focusables[0],last=focusables[focusables.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
 });

 // Compact glass navigation and a precise scroll progress line.
 let lastY=-1;
 const onScroll=()=>{
  const y=window.scrollY||0;
  if(y!==lastY){header.classList.toggle('is-compact',y>28);lastY=y;}
 };
 window.addEventListener('scroll',onScroll,{passive:true});onScroll();

 // Reveal section headers and card groups in cinematic staggered sequences.
 const revealTargets=document.querySelectorAll('.section');
 const staggerTargets=document.querySelectorAll('.project-grid,.cert-grid,.certificate-grid,.recognition-grid,.timeline,.skill-grid,.about-grid');
 staggerTargets.forEach(el=>el.classList.add('motion-stagger'));
 if('IntersectionObserver' in window){
  const revealObserver=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('motion-visible');revealObserver.unobserve(entry.target);}
   });
  },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  revealTargets.forEach(el=>revealObserver.observe(el));
  staggerTargets.forEach(el=>revealObserver.observe(el));
 }else{
  revealTargets.forEach(el=>el.classList.add('motion-visible'));
  staggerTargets.forEach(el=>el.classList.add('motion-visible'));
 }

 // Keep active navigation synchronized with the visible section.
 const sectionLinks=new Map(navLinks.map(a=>[a.getAttribute('href')?.slice(1),a]));
 const observedSections=[...document.querySelectorAll('main section[id]')];
 if('IntersectionObserver' in window){
  const activeObserver=new IntersectionObserver(entries=>{
   const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
   if(!visible)return;
   const id=visible.target.id;
   navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+id));
   panelLinks.forEach(a=>{if(a.getAttribute('href')==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  },{rootMargin:'-28% 0px -58% 0px',threshold:[0,.15,.35,.6]});
  observedSections.forEach(s=>activeObserver.observe(s));
 }

 // Cursor-following light on cards; no tilt on touch devices.
 if(!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  document.querySelectorAll('.project,.cert-card,.certificate-card').forEach(card=>{
   card.addEventListener('pointermove',e=>{
    const r=card.getBoundingClientRect();
    card.style.setProperty('--spot-x',(e.clientX-r.left)+'px');
    card.style.setProperty('--spot-y',(e.clientY-r.top)+'px');
   },{passive:true});
  });
  document.querySelectorAll('.button,.socials a').forEach(el=>{
   el.addEventListener('pointermove',e=>{
    const r=el.getBoundingClientRect();
    const x=(e.clientX-r.left-r.width/2)*.08;
    const y=(e.clientY-r.top-r.height/2)*.12;
    el.style.translate=x+'px '+y+'px';
   },{passive:true});
   el.addEventListener('pointerleave',()=>{el.style.translate='';});
  });
 }

 // Make the existing long-form intro skippable without changing its visual sequence.
 if(loader&&!loader.querySelector('.motion-skip-intro')){
  const skip=document.createElement('button');
  skip.type='button';skip.className='motion-skip-intro';skip.textContent='SKIP INTRO ↗';
  skip.addEventListener('click',()=>{
   loader.classList.add('is-launching');
   loader.classList.add('is-hidden');
   window.setTimeout(()=>loader.remove(),950);
  });
  loader.appendChild(skip);
 }

 // Prevent stale mobile menu state when returning from a narrow viewport.
 window.addEventListener('resize',()=>{if(window.innerWidth>760&&menuOpen)setMenu(false);},{passive:true});
})();
