import {initLoopingScroller} from './looping-scroller';
import './work-carousel';
import {rememberOrigin} from '../lib/lead-origin';
import './tracking';
import './enquiry';
import {initHomeMotion} from './home-motion';
import {initRollingNumbers} from './rolling-number';
import {initLogoDots} from './logo-dots';
import {initBookingDemo} from './booking-demo';
import {initBenefitIcons} from './benefit-icons';
import {initStoreAlerts} from './store-alerts';
import {initStudioIsland} from './studio-island';
import {initWeightWave} from './weight-wave';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
rememberOrigin();
gsap.registerPlugin(ScrollTrigger);
const menu=document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const nav=document.querySelector<HTMLElement>('#main-nav');
const setMenu=(open:boolean,restoreFocus=false)=>{
 document.body.classList.toggle('menu-open',open);
 menu?.setAttribute('aria-expanded',String(open));menu?.setAttribute('aria-label',open?'Close menu':'Open menu');
 document.querySelectorAll<HTMLElement>('main,.site-footer').forEach(el=>{el.inert=open});
 if(open)nav?.querySelector<HTMLAnchorElement>('a')?.focus();
 else if(restoreFocus)menu?.focus();
};
menu?.addEventListener('click',()=>setMenu(!document.body.classList.contains('menu-open')));
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{
 if(!document.body.classList.contains('menu-open'))return;
 if(e.key==='Escape'){e.preventDefault();setMenu(false,true);}
 if(e.key==='Tab'){
  const items=[...nav!.querySelectorAll<HTMLAnchorElement>('a'),menu!];
  const index=items.indexOf(document.activeElement as HTMLAnchorElement);
  if(e.shiftKey&&(index<=0)){e.preventDefault();items.at(-1)?.focus();}
  else if(!e.shiftKey&&(index===items.length-1)){e.preventDefault();items[0]?.focus();}
 }
});
window.matchMedia('(min-width:761px)').addEventListener('change',event=>{if(event.matches)setMenu(false)});
const header=document.querySelector('[data-header]');
window.addEventListener('scroll',()=>header?.classList.toggle('is-scrolled',window.scrollY>20),{passive:true});
const motion=document.querySelector<HTMLButtonElement>('[data-motion-toggle]');
motion?.addEventListener('click',()=>{const paused=document.body.classList.toggle('motion-paused');motion.setAttribute('aria-pressed',String(paused));motion.setAttribute('aria-label',paused?'Resume page motion':'Pause page motion');});
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
const pageMotionPaused=()=>document.body.classList.contains('motion-paused');
const moveRows=[...document.querySelectorAll<HTMLElement>('[data-hero-reel]')].map((reel,index)=>{
 const move=initLoopingScroller(reel,'.hero-reel-set',(index===0?.014:.021)*(Number(reel.dataset.direction)||1),pageMotionPaused,true);
 return (direction:number)=>{
  const card=reel.querySelector<HTMLElement>('.reel-card');
  const set=reel.querySelector<HTMLElement>('.hero-reel-set');
  if(card&&set)move?.(direction*(parseFloat(getComputedStyle(card).width)+parseFloat(getComputedStyle(set).gap)));
 };
});
document.querySelector('[data-reel-prev]')?.addEventListener('click',()=>moveRows.forEach(move=>move(-1)));
document.querySelector('[data-reel-next]')?.addEventListener('click',()=>moveRows.forEach(move=>move(1)));
const proofMarquee=document.querySelector<HTMLElement>('[data-proof-marquee]');
const proofPause=proofMarquee?.querySelector<HTMLButtonElement>('[data-proof-pause]');
proofPause?.addEventListener('click',()=>{
 const paused=proofMarquee!.classList.toggle('is-paused');
 proofPause.setAttribute('aria-pressed',String(paused));
 proofPause.setAttribute('aria-label',paused?'Resume motion for testimonials':'Pause motion for testimonials');
 const label=proofPause.querySelector<HTMLElement>('[data-proof-pause-label]');
 if(label)label.textContent=paused?'Resume motion':'Pause motion';
});
proofMarquee?.querySelectorAll<HTMLElement>('[data-proof-row]').forEach((row,index)=>{
 initLoopingScroller(row,'.proof-marquee-set',index===0?.043:-.039,()=>pageMotionPaused()||Boolean(proofMarquee?.classList.contains('is-paused')));
});
const serviceShowcase=document.querySelector<HTMLElement>('[data-services-showcase]');
if(serviceShowcase){
 const steps=[...serviceShowcase.querySelectorAll<HTMLElement>('[data-service-step]')];
 const visuals=[...serviceShowcase.querySelectorAll<HTMLElement>('[data-service-visual]')];
 const activate=(index:number)=>{
  steps.forEach((step,i)=>step.classList.toggle('is-active',i===index));
  visuals.forEach((visual,i)=>visual.classList.toggle('is-active',i===index));
 };
 steps.forEach((step,index)=>{
  step.addEventListener('focusin',()=>activate(index));
  step.addEventListener('mouseenter',()=>activate(index));
 });
 const showcaseMotion=gsap.matchMedia();
 showcaseMotion.add('(prefers-reduced-motion: no-preference)',()=>{
  steps.forEach((step,index)=>ScrollTrigger.create({trigger:step,start:'top 32%',end:'bottom 32%',onEnter:()=>activate(index),onEnterBack:()=>activate(index)}));
 });
}
const interiorMotion=gsap.matchMedia();
interiorMotion.add('(prefers-reduced-motion: no-preference)',()=>{
if(!document.querySelector('[data-home-motion]')){gsap.from('.hero-copy > *',{opacity:0,y:24,duration:.7,stagger:.1,ease:'power2.out'});gsap.utils.toArray<HTMLElement>('.reveal').forEach(el=>gsap.from(el,{opacity:0,x:el.classList.contains('work-row')&&window.innerWidth>1000?60:0,y:el.classList.contains('work-row')&&window.innerWidth<=1000?40:28,duration:el.classList.contains('work-row')?.9:.65,ease:el.classList.contains('work-row')?'power3.out':'power2.out',scrollTrigger:{trigger:el,start:'top 90%',once:true}}));}
});
const filters=[...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];
const tiles=[...document.querySelectorAll<HTMLElement>('[data-project-grid] [data-category]')];
filters.forEach(btn=>btn.addEventListener('click',()=>{
 const value=btn.dataset.filter;
 filters.forEach(b=>{const active=b===btn;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active))});
 tiles.forEach(tile=>{tile.hidden=value!=='All'&&!tile.dataset.category?.split('|').includes(value||'')});
 ScrollTrigger.refresh();
}));

initHomeMotion();
initRollingNumbers();
initLogoDots();
initBookingDemo();
initBenefitIcons();
initStoreAlerts();
initStudioIsland();
initWeightWave();
