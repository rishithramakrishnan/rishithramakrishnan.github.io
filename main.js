'use strict';

const $ = (q, el = document) => el.querySelector(q);
let clearCopy;
$('#copy').addEventListener('click', async () => {
  const email = $('.email a');
  const msg = $('.email span');
  try {
    await navigator.clipboard.writeText(email.textContent);
    msg.textContent='Email copied';
  } catch {
    const range=document.createRange();
    range.selectNodeContents(email);
    const sel=window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    msg.textContent='Email selected. Use Copy to save it.';
  }
  clearTimeout(clearCopy);
  clearCopy=setTimeout(()=>msg.textContent='',3000);
});

const studies = [...document.querySelectorAll('.study')];
const buttons = [...document.querySelectorAll('[data-filter]')];
const destinations={professional:'professional',side:'side-projects',cases:'case-studies'};
function filter(group) {
  let order=0;
  for (const btn of buttons) btn.setAttribute('aria-pressed',String(btn.dataset.filter===group));
  for (const row of studies){
    row.hidden=row.dataset.type!==group;
    if(!row.hidden) $('.number',row).textContent=String(++order).padStart(2,'0');
  }
}
buttons.forEach(btn=>btn.onclick=()=>{
  filter(btn.dataset.filter);
  history.replaceState(null,'','#'+destinations[btn.dataset.filter]);
});
function reveal(){
  const alias={'#rattle-role':'rattle','#experience':'work','#notes':'edgeverve'};
  const id=alias[location.hash]||location.hash.slice(1);
  const row=document.getElementById(id);
  const group=Object.keys(destinations).find(key=>destinations[key]===id);
  if(group)filter(group);
  if(row?.matches('details.study')){
    filter(row.dataset.type);
    row.open=true;
    requestAnimationFrame(()=>row.scrollIntoView({block:'start',behavior:'instant'}));
  }
}
filter('professional');
window.addEventListener('hashchange',reveal);
reveal();
const stages=[...document.querySelectorAll('[data-stage]')];
stages.forEach(btn=>btn.onclick=()=>{
  for(const tab of stages){
    const selected=tab===btn;
    tab.setAttribute('aria-pressed',String(selected));
    document.getElementById(tab.dataset.stage).hidden=!selected;
  }
  if(motionOK())Motion.animate('.phase',{opacity:[.35,1],x:[6,0]},{duration:.3,ease});
});
$('.go[href="leadership.html"]').addEventListener('click',e=>{
  history.replaceState(null,'','#leadership');
  e.currentTarget.href=document.documentElement.classList.contains('dark')?'leadership.html?night':'leadership.html';
});
studies.forEach(row=>row.addEventListener('toggle',()=>{
  if(!row.open && location.hash==='#'+row.id) history.replaceState(null,'','#'+destinations[row.dataset.type]);
}));
document.querySelectorAll('.permalink').forEach(a=>a.onclick=async e=>{
  e.preventDefault();
  history.replaceState(null,'',a.hash);
  try {await navigator.clipboard.writeText(a.href);a.textContent='Link copied'}catch{a.textContent='Link in address bar'}
  setTimeout(()=>a.textContent='Copy case study link',2400);
});
const shot=$('#shot');
const tabs=[...document.querySelectorAll('[data-shot]')];
tabs.forEach(b=>b.onclick=()=>{
  tabs.forEach(t=>t.setAttribute('aria-pressed',String(b===t)));
  shot.src='assets/'+b.dataset.shot+'.webp';
  shot.alt=b.dataset.alt;
  $('#caption').textContent=b.dataset.alt;
});

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const motionOK=()=>!reduced.matches && !!window.Motion;
const ease=[.22,.8,.22,1];
const scene=$('.scene'), flock=$('.flock');
const theme=$('#theme');
function flight(){
  if(!motionOK())return;
  Motion.animate(flock,{x:[-45,0],y:[17,0]},{duration:3.6,ease});
  Motion.animate('.flock path',{scaleY:[1,.4,1,.64,1]},{duration:2.1,delay:Motion.stagger(.14),ease:'easeInOut'});
}
theme.onclick=()=>{
  const night=document.documentElement.classList.toggle('dark');
  theme.setAttribute('aria-pressed',String(night));
  theme.title=night?'Switch to day':'Switch to night';
  if(!night)flight();
  if(motionOK())Motion.animate('#theme svg',{rotate:[-40,0]},{type:'spring',stiffness:180,damping:15});
};
if(motionOK() && !location.hash){
  Motion.animate('.intro > *',{opacity:[0,1],y:[14,0]},{duration:.64,delay:Motion.stagger(.075),ease});
  flight();
}
function parallax(){
  const ratio=Math.min(window.scrollY/scene.offsetHeight,1);
  scene.style.transform=motionOK()?'scale('+(1+Math.max(0,ratio)*.075)+')':'none';
}
window.addEventListener('scroll',parallax,{passive:true});
reduced.addEventListener('change',parallax);
buttons.forEach(btn=>btn.addEventListener('click',()=>{
  if(motionOK())Motion.animate('.study:not([hidden]) summary',{opacity:[.35,1],y:[9,0]},{duration:.34,ease,delay:Motion.stagger(.045)});
}));
for(const row of studies){
  let running;
  $('summary',row).addEventListener('click',e=>{
    if(!motionOK())return;
    e.preventDefault();
    if(running)return;
    const inside=$('.inside',row),opening=!row.open;
    const start=row.offsetHeight;
    if(opening)row.open=true;
    const end=opening?row.offsetHeight:$('summary',row).offsetHeight+1;
    row.style.overflow='hidden';
    Motion.animate(inside,{opacity:opening?[0,1]:[1,0],y:opening?[-10,0]:[0,-8]},{duration:opening?.32:.17,ease});
    running=Motion.animate(row,{height:[start,end]},{duration:opening?.41:.3,ease});
    running.then(()=>{
      if(!opening)row.open=false;
      row.style.height=row.style.overflow=inside.style.opacity=inside.style.transform='';
      running=null;
    });
  });
}
tabs.forEach(b=>b.addEventListener('click',()=>{
  if(motionOK())Motion.animate(shot,{opacity:[.55,1],scale:[.984,1]},{duration:.32,ease});
}));
