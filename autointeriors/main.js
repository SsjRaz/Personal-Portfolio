const one = selector => document.querySelector(selector);
const toggle = one('.toggle'), nav = one('#site-menu');
function menu(open) {
  nav.classList.toggle('shown',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open ? 'Close menu' : 'Open menu');
}
toggle.addEventListener('click', e=>{
  const open=!nav.classList.contains('shown');
  menu(open);
  if(open && e.detail===0) nav.querySelector('a').focus();
});
document.addEventListener('focusin', e=>{
  if(!toggle.contains(e.target) && !nav.contains(e.target)) menu(false);
});
document.addEventListener('click', e=>{
  if(!toggle.contains(e.target)) menu(false);
});
document.addEventListener('keydown', e=>{
  if(e.key==='Escape' && nav.classList.contains('shown')) {menu(false);toggle.focus();}
});
window.addEventListener('resize',()=>menu(false));

const figure=one('.comparison'), range=one('#position'), stage=one('.stage');
function draw() {
  const value=Number(range.value);
  figure.style.setProperty('--pos',value+'%');
  range.setAttribute('aria-valuetext',value+'% before, '+(100-value)+'% after');
  stage.classList.toggle('only-after',value<23);
  stage.classList.toggle('only-before',value>77);
  stage.classList.toggle('at-start',value===0);
  stage.classList.toggle('at-end',value===100);
}
range.addEventListener('input',draw);
draw();
// Keep the thumb under the pointer even near the edges on mobile.
let dragging=false, originX, originY;
function setPosition(e){
  const rect=stage.getBoundingClientRect();
  range.value=String(Math.round(100*(e.clientX-rect.left)/rect.width));
  draw();
}
range.addEventListener('pointerdown',e=>{
  if(e.button!==0 || !e.isPrimary) return;
  e.preventDefault();
  originX=e.clientX; originY=e.clientY;
  range.setPointerCapture(e.pointerId);
  range.focus({preventScroll:true});
  dragging=e.pointerType!=='touch';
  if(dragging) setPosition(e);
});
range.addEventListener('pointermove',e=>{
  if(!range.hasPointerCapture(e.pointerId))return;
  if(!dragging && Math.abs(e.clientX-originX)>4)dragging=true;
  if(dragging) setPosition(e);
});
range.addEventListener('pointerup',e=>{
  if(!range.hasPointerCapture(e.pointerId))return;
  if(dragging || Math.abs(e.clientY-originY)<6) setPosition(e);
  range.releasePointerCapture(e.pointerId); dragging=false;
});
range.addEventListener('pointercancel',()=>dragging=false);
const modal=one('#viewer'), expand=one('.expand'), holder=one('.photo-holder');
expand.addEventListener('click',()=>{
  holder.style.minHeight=holder.offsetHeight+'px';
  one('.enlarged').append(figure);
  modal.showModal(); range.focus({preventScroll:true});
});
one('.dismiss').addEventListener('click',()=>modal.close());
modal.addEventListener('click',e=>{if(e.target===modal) modal.close();});
modal.addEventListener('close',()=>{
  holder.append(figure);holder.style.minHeight='';
  expand.focus({preventScroll:true});
});

const form=one('#vehicle'), prepared=one('#prepared'), message=one('#message');
const copy=one('#copy'), copyText=copy.querySelector('span');
function refresh() {
  const body=encodeURIComponent(message.value);
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  one('#sms').href='sms:+16149751245'+(ios?'&':'?')+'body='+body;
  one('#email').href='mailto:pertosqi@gmail.com?subject=Auto%20interior%20estimate&body='+body;
  copyText.textContent='Copy message';
}
function step(second){
  form.hidden=second;prepared.hidden=!second;
  (second ? prepared.querySelector('h3') : form.elements.year).focus({preventScroll:true});
  const card=one('.builder'),bounds=card.getBoundingClientRect();
  if(bounds.top<0||bounds.bottom>window.innerHeight) card.scrollIntoView({block:'start'});
}
form.addEventListener('submit',e=>{
  e.preventDefault();
  const fields=new FormData(form), issues=fields.getAll('issue');
  const car=['year','make','model'].map(k=>fields.get(k).trim()).join(' ');
  const notes=fields.get('notes').trim();
  const kind=issues.includes('other')?'an interior repair':'a headliner replacement';
  const tags=issues.filter(x=>x!=='other');
  const extra=[tags.length?'Headliner issues: '+tags.join(', ')+'.':'',notes].filter(Boolean).join(' ');
  message.value='Hi David, could I get a free estimate for '+kind+' on my '+car+'?'+(extra?'\n\n'+extra:'')+'\n\nThank you!';
  refresh(); step(true);
});
one('#edit').addEventListener('click',()=>step(false));
message.addEventListener('input',refresh);
copy.addEventListener('click', async ()=>{
  try {await navigator.clipboard.writeText(message.value);copyText.textContent='Copied';}
  catch{message.focus();message.select();copyText.textContent='Select Copy on your device';}
});
