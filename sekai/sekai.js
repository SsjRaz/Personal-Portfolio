'use strict';

const one = (selector, scope = document) => scope.querySelector(selector);
const all = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

// Navigation remains an ordinary list of anchors without JavaScript.
const nav = one('.nav-bar');
const toggle = one('.menu-toggle');

function setMenu(open) {
  nav.classList.toggle('expanded', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

toggle.hidden = false;
nav.classList.add('ready');
toggle.addEventListener('click', event => {
  const open = !nav.classList.contains('expanded');
  setMenu(open);
  if (open && event.detail === 0) one('nav a', nav).focus();
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('expanded')) {
    setMenu(false);
    toggle.focus();
  }
});
window.matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));

const filters = one('.filters');
const projects = all('.project');
const more = one('#more');
const tablet = window.matchMedia('(min-width: 621px) and (max-width: 760px)');
let category = 'All';
let expanded = false;

function renderProjects() {
  const visible = category === 'All' ? projects : projects.filter(item => item.dataset.category === category);
  const limit = expanded || category !== 'All' ? visible.length : tablet.matches ? 4 : 3;
  const shown = visible.slice(0, limit);
  projects.forEach(card => { card.hidden = !shown.includes(card); });
  all('[data-filter]', filters).forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
  more.hidden = category !== 'All';
  more.setAttribute('aria-expanded', String(expanded));
  more.firstChild.textContent = expanded ? 'Show fewer demos' : 'View all ' + projects.length + ' demos';
  one('#demo-status').textContent = 'Showing ' + shown.length + ' of ' + visible.length + ' demos.';
}

filters.hidden = false;
renderProjects();
filters.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  category = button.dataset.filter;
  expanded = false;
  renderProjects();
});
tablet.addEventListener('change', renderProjects);
more.addEventListener('click', () => {
  const next = projects.find(project => project.hidden);
  expanded = !expanded;
  renderProjects();
  if (expanded && next) {
    one('a', next).focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest' });
  } else {
    one('[data-filter="All"]').focus({ preventScroll: true });
    one('#work').scrollIntoView();
  }
});

// Draw live, inert thumbnails of the local demos only as they come into view.
// The surrounding anchors and photos also work on their own.
if ('ResizeObserver' in window && 'IntersectionObserver' in window && !navigator.connection?.saveData) {
  const scale = (box, width) => {
    const frame = one('iframe', box);
    if (width > 0) frame.style.transform = 'scale(' + width / Number(frame.width) + ')';
  };
  const resize = new ResizeObserver(entries => {
    for (const entry of entries) scale(entry.target, entry.contentRect.width);
  });
  const near = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const box = entry.target;
      const frame = document.createElement('iframe');
      frame.width = box.closest('li').dataset.previewWidth || '1280';
      frame.tabIndex = -1;
      frame.inert = true;
      frame.title = one('h3', box.parentElement).textContent + ' design preview';
      frame.setAttribute('scrolling', 'no');
      frame.setAttribute('sandbox', 'allow-same-origin');
      frame.src = box.closest('a').href;
      frame.addEventListener('load', async () => {
        const page = frame.contentDocument;
        if (!page?.querySelector('h1')) return;
        await page.fonts.ready;
        frame.classList.add('loaded');
      }, { once: true });
      box.append(frame);
      scale(box, box.getBoundingClientRect().width);
      resize.observe(box);
      near.unobserve(box);
    }
  }, { rootMargin: '240px 0px' });
  all('.thumbnail').forEach(box => near.observe(box));
}

function openPolicy(hash) {
  const target = document.getElementById(hash.slice(1));
  if (target?.matches('details')) target.open = true;
}
openPolicy(location.hash);
window.addEventListener('hashchange', () => openPolicy(location.hash));
all('footer nav a').forEach(link => link.addEventListener('click', () => openPolicy(link.hash)));

// The browser prepares a draft. There is no remote form submission or payment.
const dialog = one('#inquiry');
const form = one('#contact-form');
const plan = one('#plan');
const business = one('#business');
const details = one('#details');
const statusMessage = one('.message');
const originalHint = statusMessage.textContent;
const address = one('.direct a').textContent;
function resetPreview() {
  statusMessage.textContent = originalHint;
  one('#manual').hidden = true;
}
if (typeof dialog.showModal === 'function') {
  all('[data-start]').forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    plan.value = link.dataset.start;
    resetPreview();
    dialog.showModal();
  }));
}
one('#dismiss').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
form.addEventListener('input', () => {
  business.setCustomValidity('');
  resetPreview();
});
function message() {
  if (!business.value.trim()) {
    business.setCustomValidity('Enter your business name.');
    business.reportValidity();
    return;
  }
  const intro = 'Hi Sheraz,\n\nI’m interested in a website for ' + business.value.trim() + '.';
  const choice = {
    monthly: 'I’d like to discuss the $39 monthly plan with no setup fee.',
    upfront: 'I’d like to discuss the $175 upfront plan with $25 monthly payments starting 30 days later.',
    '': 'Could you help me choose a plan?'
  }[plan.value];
  return [intro + ' ' + choice, details.value.trim(), 'What are the next steps?'].filter(Boolean).join('\n\n');
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const body = message();
  if (!body) return;
  const subject = 'Website inquiry for ' + business.value.trim();
  statusMessage.textContent = 'No email app? Copy the message and send it to ' + address + '.';
  window.location.href = 'mailto:' + address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
});
one('#copy').addEventListener('click', async () => {
  const body = message();
  if (!body) return;
  try {
    await navigator.clipboard.writeText(body);
    statusMessage.textContent = 'Copied. Paste your message into an email to ' + address + '.';
  } catch {
    statusMessage.textContent = 'Copy the draft below and email it to ' + address + '.';
    one('#manual').hidden = false;
    const draft = one('#draft');
    draft.value = body;
    draft.focus();
    draft.select();
  }
});
