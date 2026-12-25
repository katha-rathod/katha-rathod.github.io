const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Case study content: edit the text here */
const STEPS = ['Problem', 'Users', 'Insight', 'Solution', 'Metrics'];
const CASES = [
  { title: 'Cutting drop-off in mobile account opening', role: 'Product Manager · Digital Onboarding', body: [
    'New-to-bank customers abandoned the mobile account-opening flow at the KYC and document-upload step, so many never reached a funded account.',
    'Salaried first-time digital customers and HNI clients opening a secondary account.',
    'Most drop-off came from unclear document requirements and failed uploads, not from the form length itself.',
    'Introduce a pre-flight checklist, in-line photo-quality checks, progress save and resume, and an option to book a relationship manager call from the stuck screen.',
    ['Onboarding completion rate', 'Time to first funded transaction', 'KYC rejection rate', 'Assisted-support contacts per 100 applications']] },
  { title: 'A digital dashboard for HNI clients', role: 'Product Manager · Wealth & Personal Banking', body: [
    'HNI clients hold deposits, insurance and investments across several screens and still call their banker for a basic portfolio view.',
    'HNI clients with multiple products, and the relationship managers who serve them.',
    'Clients want a single consolidated view and a quick way to reach their banker. They do not want a full self-serve wealth platform.',
    'Build one portfolio summary with product-wise holdings, renewal and maturity reminders, and one-tap secure chat or call-back with their banker.',
    ['Weekly active HNI users', 'Share of routine queries handled without a call', 'Product cross-sell conversion', 'Client satisfaction (CSAT)']] },
  { title: 'Making insurance simple inside the banking app', role: 'Product Manager · Digital Insurance', body: [
    'Customers were interested in insurance but rarely bought it in-app. They found plans confusing and wanted advice before paying.',
    'Existing savings customers aged 28 to 45 with dependants.',
    'Trust and clarity matter more than price. Customers buy when the need is explained in plain language.',
    'Add a short needs-based questionnaire, plain-language plan comparison, human-assisted checkout and a policy tracker with renewal nudges.',
    ['In-app insurance conversion rate', 'Quote-to-purchase time', 'Policy renewal rate', 'Complaints per 1,000 policies']] }
];
const el = (tag, text) => { const n = document.createElement(tag); if (text) n.textContent = text; return n; };

/* Headline rises word by word; the statement lights up as you scroll */
const words = (n, make) => { const list = n.textContent.trim().split(/\s+/); n.replaceChildren(...list.flatMap((w, i) => [make(w, i), ' '])); };
words($('#headline'), (w, i) => { const o = el('span'); o.className = 'w'; o.style.setProperty('--i', i); o.append(el('span', w)); return o; });
const statement = $('#statement'); words(statement, w => el('span', w));
const lit = $$('span', statement), cases = $$('.case');

/* Menu */
const menu = $('#menu'), nav = $('#nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.onclick = () => setMenu(!nav.classList.contains('open'));
nav.onclick = e => e.target.closest('a') && setMenu(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

/* Scroll: progress bar, timeline fill, active link */
const top_ = $('.top'), timeline = $('#timeline'), links = $$('a', nav), targets = links.map(a => $(a.hash));
let queued = false;
const onScroll = () => {
  queued = false;
  const max = document.documentElement.scrollHeight - innerHeight, r = timeline.getBoundingClientRect();
  top_.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max) : 0);
  top_.classList.toggle('stuck', scrollY > 24);
  timeline.style.setProperty('--t', Math.max(0, Math.min(1, (innerHeight * .65 - r.top) / r.height)));
  const s = statement.getBoundingClientRect(), read = calm ? 1 : (innerHeight * .85 - s.top) / (s.height + innerHeight * .25);
  lit.forEach((w, i) => w.classList.toggle('lit', i / lit.length < read));
  // a panel shrinks slightly as the next one slides over it
  cases.forEach((c, i) => {
    const after = cases[i + 1]; if (!after) return;
    const covered = getComputedStyle(c).position === 'sticky' && !calm ? 1 - (after.getBoundingClientRect().top - c.getBoundingClientRect().top) / c.offsetHeight : 0;
    c.style.setProperty('--k', 1 - .05 * Math.max(0, Math.min(1, covered)));
  });
  let on = -1;
  targets.forEach((t, i) => { if (t.getBoundingClientRect().top < innerHeight * .4) on = i; });
  if (max - scrollY < 4) on = links.length - 1;
  links.forEach((a, i) => { a.classList.toggle('on', i === on); i === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
};
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); onScroll();

/* Reveal on scroll, staggered within each group */
const seen = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target: t }) => {
  if (!isIntersecting) return;
  seen.unobserve(t);
  const i = $$(':scope > [data-r]', t.parentElement).indexOf(t);
  t.style.setProperty('--d', i * .09 + 's'); t.classList.add('in');
}), { threshold: .12 });
$$('[data-r]').forEach(n => seen.observe(n));

/* Case study illustrations: light up one step at a time, then start again */
$$('.seq').forEach(box => {
  const rows = $$('p', box), arcs = $$('circle', box), max = rows.length;
  let n = calm ? max : 0, timer;
  const paint = () => { rows.forEach((r, i) => r.classList.toggle('lit', i < n)); arcs.forEach((a, i) => a.classList.toggle('lit', i < n)); box.style.setProperty('--n', Math.min(n, max)); };
  paint(); if (calm) return;
  new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(() => { n = n > max + 2 ? 0 : n + 1; paint(); }, 800); }, { threshold: .3 }).observe(box);
});

/* Dialogs */
$$('dialog').forEach(d => {
  $('.close', d).onclick = () => d.close();
  d.addEventListener('click', e => { if (e.target !== d) return; const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); });
  d.addEventListener('close', () => document.body.style.overflow = '');
});
const show = d => { document.body.style.overflow = 'hidden'; d.showModal(); d.scrollTop = 0; };

let current, step = 0;
const caseBox = $('#case'), steps = $('#steps'), pane = $('#pane'), prev = $('#prev'), next = $('#next');
STEPS.forEach((s, i) => { const b = el('button', s); b.onclick = () => go(i); steps.append(b); });
function go(i) {
  step = i;
  $$('button', steps).forEach((b, k) => { b.classList.toggle('done', k <= i); k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
  const text = current.body[i], box = el('div');
  box.append(el('h3', i === 4 ? 'Success metrics' : STEPS[i]));
  if (Array.isArray(text)) { const ul = el('ul'); text.forEach(t => ul.append(el('li', t))); box.append(ul); } else box.append(el('p', text));
  pane.replaceChildren(box);
  prev.disabled = i === 0; next.textContent = i === 4 ? 'Done' : 'Next: ' + STEPS[i + 1];
}
prev.onclick = () => go(step - 1);
next.onclick = () => step === 4 ? caseBox.close() : go(step + 1);
$$('[data-case]').forEach(b => b.onclick = () => { current = CASES[b.dataset.case]; $('#case-title').textContent = current.title; $('#case-role').textContent = current.role; go(0); show(caseBox); });

/* Copy email */
const copy = $('#copy'), text = $('span', copy), label = text.textContent;
copy.onclick = async () => {
  let ok = true;
  try { await navigator.clipboard.writeText(copy.dataset.email); } catch { ok = false; }
  text.textContent = ok ? 'Email copied' : copy.dataset.email;
  $('#status').textContent = ok ? 'Email address copied' : 'Could not copy. The address is ' + copy.dataset.email;
  setTimeout(() => text.textContent = label, 2000);
};
