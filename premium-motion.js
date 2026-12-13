/* Premium interaction layer: scroll reveals, pointer lighting and progress. */
(()=>{
 const root=document.documentElement,body=document.body;
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const progress=document.createElement('div');progress.id='premium-scroll-progress';progress.setAttribute('aria-hidden','true');body.appendChild(progress);
 const glow=document.createElement('div');glow.className='motion-pointer-glow';glow.setAttribute('aria-hidden','true');body.appendChild(glow);
 root.classList.add('motion-enhanced');
 const revealTargets=[
  ...document.querySelectorAll('.section-head,.about-grid > *,#projects .project,.timeline article,.skill-grid > div,.cert-grid > *, .certificate-grid > *, .recognition-grid > *, .contact-panel,.site-footer .footer-main')
 ];
 if(reduce||!('IntersectionObserver'in window)){
  revealTargets.forEach(el=>el.classList.add('motion-reveal','is-inview'));
 }else{
  const observer=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    entry.target.classList.add('is-inview');observer.unobserve(entry.target);
   });
  },{threshold:.12,rootMargin:'0px 0px -5% 0px'});
  revealTargets.forEach((el,i)=>{
   el.classList.add('motion-reveal');
   if(el.matches('.project,.cert-card,.certificate-card,.skill-grid > div,.recognition-grid > *'))el.classList.add('motion-scale');
   el.style.setProperty('--motion-delay',(i%4)*75+'ms');
   observer.observe(el);
  });
 }
 let scrollQueued=false;
 const updateProgress=()=>{
  const max=Math.max(1,root.scrollHeight-window.innerHeight);
  const amount=Math.min(1,Math.max(0,(window.scrollY||root.scrollTop)/max));
  progress.style.transform='scaleX('+amount+')';
  scrollQueued=false;
 };
 const onScroll=()=>{if(scrollQueued)return;scrollQueued=true;requestAnimationFrame(updateProgress)};
 addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll,{passive:true});updateProgress();
 if(!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  let pointerQueued=false,lastX=0,lastY=0;
  addEventListener('pointermove',e=>{
   lastX=e.clientX;lastY=e.clientY;
   if(pointerQueued)return;pointerQueued=true;
   requestAnimationFrame(()=>{
    glow.style.transform='translate3d('+lastX+'px,'+lastY+'px,0) translate(-50%,-50%)';
    body.classList.add('motion-pointer-active');
    document.querySelectorAll('.project:hover,.cert-card:hover,.certificate-card:hover,.skill-logo-card:hover,.recognition-grid>div:hover').forEach(card=>{
     const r=card.getBoundingClientRect();
     card.style.setProperty('--motion-x',(lastX-r.left)+'px');
     card.style.setProperty('--motion-y',(lastY-r.top)+'px');
    });
    pointerQueued=false;
   });
  },{passive:true});
  addEventListener('pointerleave',()=>body.classList.remove('motion-pointer-active'));
 }
 // Keep decorative movement paused when the tab is not visible.
 document.addEventListener('visibilitychange',()=>{body.classList.toggle('motion-tab-hidden',document.hidden)});
})();
