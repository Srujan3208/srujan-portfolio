/* Motion controller: fail-safe reveals, responsive navigation, portrait magnetism and scroll choreography. */
(()=> {
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const header=document.querySelector('.topbar'),nav=document.querySelector('.nav'),menuButton=document.querySelector('#menuBtn'),loader=document.querySelector('#site-loader');
 if(!header||!nav)return;
 const navLinks=[...document.querySelectorAll('.nav a')];
 let backdrop=document.querySelector('.motion-menu-backdrop');
 if(!backdrop){
  backdrop=document.createElement('div');backdrop.className='motion-menu-backdrop';backdrop.setAttribute('aria-hidden','true');
  backdrop.innerHTML='<div class="motion-menu-panel" role="dialog" aria-modal="true" aria-label="Main navigation"><span class="motion-menu-label">SRUJAN.DEV / EXPLORE</span><button class="motion-menu-close" type="button" aria-label="Close navigation">×</button><span class="motion-menu-footer">BUILD · LEARN · INNOVATE · SOLVE</span></div>';
  document.body.appendChild(backdrop);
  const panel=backdrop.querySelector('.motion-menu-panel');
  navLinks.forEach(link=>{const clone=link.cloneNode(true);clone.removeAttribute('class');panel.insertBefore(clone,panel.querySelector('.motion-menu-footer'));});
 }
 const panelLinks=[...backdrop.querySelectorAll('.motion-menu-panel a')],closeButton=backdrop.querySelector('.motion-menu-close');
 let menuOpen=false;
 const setMenu=open=>{
  menuOpen=open;backdrop.classList.toggle('is-open',open);backdrop.setAttribute('aria-hidden',String(!open));
  document.body.classList.toggle('motion-menu-open',open);menuButton?.setAttribute('aria-expanded',String(open));
  menuButton?.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  if(open)closeButton?.focus();else menuButton?.focus();
 };
 backdrop.id='motion-mobile-navigation';menuButton?.setAttribute('aria-controls',backdrop.id);menuButton?.setAttribute('aria-expanded','false');
 menuButton?.addEventListener('click',()=>setMenu(!menuOpen));closeButton?.addEventListener('click',()=>setMenu(false));
 backdrop.addEventListener('click',e=>{if(e.target===backdrop)setMenu(false)});
 panelLinks.forEach(a=>a.addEventListener('click',()=>setMenu(false)));
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menuOpen)setMenu(false);
  if(e.key==='Tab'&&menuOpen){const f=[closeButton,...panelLinks],first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
 });
 /* Keep the navigation pinned to the viewport on every section.
    Reassert positioning inline so compact-state styles cannot detach it. */
 const pinHeader=()=>{
  if(!document.body.classList.contains('portfolio-entered')){
   header.style.setProperty('visibility','hidden','important');
   header.style.setProperty('opacity','0','important');
   return;
  }
  if(header.parentElement!==document.body)document.body.appendChild(header);
  const fixed={position:'fixed',top:'0px',left:'0px',right:'0px',bottom:'auto',transform:'none',translate:'none',zIndex:'2147483647',visibility:'visible',opacity:'1'};
  Object.entries(fixed).forEach(([key,value])=>header.style.setProperty(key.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),value,'important'));
 };
 const onScroll=()=>{
  pinHeader();
  const y=window.scrollY||0;header.classList.toggle('is-compact',y>28);
  const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
  document.documentElement.style.setProperty('--motion-progress',String(Math.min(1,y/max)));
 };
 window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll,{passive:true});onScroll();
 const sections=[...document.querySelectorAll('main section[id]')];
 const groups=[...document.querySelectorAll('.project-grid,.cert-grid,.certificate-grid,.recognition-grid,.timeline,.skill-grid,.about-grid')];
 groups.forEach(el=>el.classList.add('motion-stagger'));
 const revealAll=()=>{document.querySelectorAll('.section,.motion-stagger').forEach(el=>el.classList.add('motion-visible'));};
 if('IntersectionObserver' in window){
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('motion-visible');revealObserver.unobserve(entry.target)}}),{threshold:.1,rootMargin:'0px 0px -4% 0px'});
  document.querySelectorAll('.section').forEach(el=>revealObserver.observe(el));groups.forEach(el=>revealObserver.observe(el));
 }else revealAll();
 /* Reliable section navigation: click-to-scroll + one active-tab controller. */
 const setActive=id=>{
  navLinks.forEach(a=>{
   const active=a.getAttribute('href')==='#'+id;
   a.classList.toggle('active',active);
   if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  });
  panelLinks.forEach(a=>{
   if(a.getAttribute('href')==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  });
 };
 const getSections=()=>navLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
 navLinks.forEach(link=>link.addEventListener('click',event=>{
  const target=document.querySelector(link.getAttribute('href'));
  if(!target)return;
  event.preventDefault();
  const mobile=window.innerWidth<=980;
  const offset=header.getBoundingClientRect().height+(mobile?28:24);
  const top=window.scrollY+target.getBoundingClientRect().top-offset;
  setActive(target.id);
  window.history.replaceState(null,'','#'+target.id);
  window.scrollTo({top:Math.max(0,top),behavior:reduce?'auto':'smooth'});
 }));
 let scrollTick=false;
 const updateActive=()=>{
  scrollTick=false;
  const sections=getSections();
  if(!sections.length)return;
  const marker=header.getBoundingClientRect().bottom+32;
  let current=sections[0];
  sections.forEach(section=>{if(section.getBoundingClientRect().top<=marker)current=section;});
  if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-4)current=sections[sections.length-1];
  setActive(current.id);
 };
 window.addEventListener('scroll',()=>{
  if(scrollTick)return;scrollTick=true;requestAnimationFrame(updateActive);
 },{passive:true});
 window.addEventListener('resize',updateActive,{passive:true});
 updateActive();
 /* Reveal motion is opt-in only after observers exist. A failsafe reveals everything if an observer stalls. */
 requestAnimationFrame(()=>document.documentElement.classList.add('motion-ready'));
 window.setTimeout(revealAll,1600);
 if(!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  const hero=document.querySelector('.hero'),art=document.querySelector('.hero-art'),portrait=document.querySelector('.portrait-wrap');
  hero?.addEventListener('pointermove',e=>{
   const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
   if(portrait){portrait.style.setProperty('--portrait-tilt-y',(x*5).toFixed(2)+'deg');portrait.style.setProperty('--portrait-tilt-x',(-y*4).toFixed(2)+'deg');portrait.style.translate=(x*10).toFixed(1)+'px '+(y*8).toFixed(1)+'px'}
  },{passive:true});
  hero?.addEventListener('pointerleave',()=>{if(portrait){portrait.style.removeProperty('--portrait-tilt-x');portrait.style.removeProperty('--portrait-tilt-y');portrait.style.translate=''}}, {passive:true});
  document.querySelectorAll('.project,.cert-card,.certificate-card').forEach(card=>card.addEventListener('pointermove',e=>{
   const r=card.getBoundingClientRect();card.style.setProperty('--spot-x',(e.clientX-r.left)+'px');card.style.setProperty('--spot-y',(e.clientY-r.top)+'px');
  },{passive:true}));
  document.querySelectorAll('.button,.socials a').forEach(el=>{
   el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)*.07,y=(e.clientY-r.top-r.height/2)*.1;el.style.translate=x+'px '+y+'px'},{passive:true});
   el.addEventListener('pointerleave',()=>{el.style.translate=''});
  });
 }
 const video=document.querySelector('.hero-cinema-video');
 if(video){video.addEventListener('loadeddata',()=>video.classList.add('is-loaded'),{once:true});video.play?.().catch(()=>{});}
 if(loader&&!loader.querySelector('.motion-skip-intro')){
  const skip=document.createElement('button');skip.type='button';skip.className='motion-skip-intro';skip.textContent='SKIP INTRO ↗';
  skip.addEventListener('click',()=>{loader.classList.add('is-launching','is-hidden');window.setTimeout(()=>loader.remove(),950)});
  loader.appendChild(skip);
 }
 window.addEventListener('resize',()=>{if(window.innerWidth>980&&menuOpen)setMenu(false)},{passive:true});
})();
