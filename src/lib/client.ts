type SearchItem = { title: string; summary: string; href: string };
const input = document.querySelector<HTMLInputElement>('#page-search');
const results = document.querySelector<HTMLElement>('#search-results');
const raw = document.querySelector('#search-data')?.textContent;
const pages: SearchItem[] = raw ? JSON.parse(raw) : [];
input?.addEventListener('input', () => {
  if (!results) return;
  const query = input.value.trim().toLocaleLowerCase();
  results.replaceChildren();
  results.hidden = !query;
  if (!query) return;
  const matches = pages.filter(p => `${p.title} ${p.summary}`.toLocaleLowerCase().includes(query));
  for (const item of matches.slice(0, 12)) {
    const link = document.createElement('a');
    link.href = item.href;
    link.textContent = item.title;
    results.append(link);
  }
  if (!matches.length) results.textContent = document.documentElement.lang === 'ko' ? '검색 결과가 없습니다' : 'No results found';
});
const toggle = document.querySelector<HTMLButtonElement>('#menu-toggle');
const sidebar = document.querySelector<HTMLElement>('#sidebar');
const shade = document.querySelector<HTMLButtonElement>('#drawer-shade');
function setMenu(open: boolean) {
  sidebar?.classList.toggle('drawer-open', open);
  toggle?.setAttribute('aria-expanded', String(open));
  if (shade) shade.hidden = !open;
  if (!open && document.activeElement && sidebar?.contains(document.activeElement)) toggle?.focus();
}
toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
shade?.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
window.matchMedia('(min-width: 768px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
const tocLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-heading]')];
document.querySelectorAll<HTMLElement>('[data-work-list]').forEach(list => {
  const buttons = [...list.querySelectorAll<HTMLButtonElement>('[data-role]')];
  buttons.forEach(button => button.addEventListener('click', () => {
    const role = button.dataset.role;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    list.querySelectorAll<HTMLElement>('[data-roles]').forEach(entry => {
      entry.hidden = role !== 'All' && !entry.dataset.roles?.split(',').includes(role || '');
    });
  }));
});
document.querySelector('[data-print]')?.addEventListener('click', () => window.print());
const diagrams = [...document.querySelectorAll<HTMLElement>('pre > code.language-mermaid')];
if (diagrams.length) {
  import('mermaid').then(async ({ default: mermaid }) => {
    mermaid.initialize({ startOnLoad: false, theme: 'neutral' });
    for (const code of diagrams) {
      const target = document.createElement('div');
      target.className = 'mermaid';
      target.textContent = code.textContent;
      const pre = code.parentElement;
      if (!pre) continue;
      pre.after(target);
      try { await mermaid.run({ nodes: [target] }); pre.hidden = true; }
      catch { target.remove(); }
    }
  }).catch(() => { /* Leave the source visible when the diagram module is unavailable. */ });
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      tocLinks.forEach(a => a.classList.toggle('current', a.dataset.heading === entry.target.id));
    }
  }, { rootMargin: '-10% 0px -65% 0px' });
  tocLinks.forEach(a => { const h = document.getElementById(a.dataset.heading || ''); if (h) observer.observe(h); });
}
