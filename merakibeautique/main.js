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
document.querySelectorAll('details').forEach(section=>{
  section.addEventListener('toggle',()=>{
    if(section.open && section.getBoundingClientRect().top > window.innerHeight * .7) {
      section.scrollIntoView({block:'start'});
    }
  });
});
