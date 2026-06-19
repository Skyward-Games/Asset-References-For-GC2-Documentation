const body = document.body;
const menu = document.querySelector('[data-menu]');
const sidebar = document.querySelector('.sidebar');
const progress = document.querySelector('[data-reading-progress]');
const themeButtons = document.querySelectorAll('[data-theme-toggle]');
const closeMobileNav = () => {
  body.classList.remove('mobile-open');
  if (sidebar) sidebar.classList.remove('open');
  if (menu) menu.setAttribute('aria-expanded', 'false');
};

const storedTheme = localStorage.getItem('asset-references-docs-theme');
if (storedTheme === 'dark' || storedTheme === 'light') {
  document.documentElement.setAttribute('data-theme', storedTheme);
}
const syncThemeButtons = () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  themeButtons.forEach((button) => {
    button.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    const text = button.querySelector('.label');
    if (text) text.textContent = isDark ? 'Light' : 'Dark';
    const icon = button.querySelector('.icon');
    if (icon) icon.textContent = isDark ? '☀' : '☾';
  });
};
syncThemeButtons();
themeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('asset-references-docs-theme', next);
    syncThemeButtons();
  });
});

if (menu) {
  menu.setAttribute('aria-expanded', 'false');
  menu.addEventListener('click', () => {
    const isOpen = body.classList.toggle('mobile-open');
    if (sidebar) sidebar.classList.toggle('open', isOpen);
    menu.setAttribute('aria-expanded', String(isOpen));
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMobileNav();
  if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    const search = document.querySelector('[data-search]');
    if (search) {
      e.preventDefault();
      search.focus();
    }
  }
});
document.addEventListener('click', (e) => {
  if (body.classList.contains('mobile-open') && sidebar && menu && !sidebar.contains(e.target) && !menu.contains(e.target)) closeMobileNav();
});

document.querySelectorAll('.nav-link').forEach((a) => a.addEventListener('click', closeMobileNav));
const search = document.querySelector('[data-search]');
if (search) {
  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    document.querySelectorAll('.nav-link').forEach((a) => {
      a.style.display = !q || a.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  });
}

const current = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-link').forEach((a) => {
  if (a.getAttribute('href') === current) {
    a.classList.add('active');
    a.setAttribute('aria-current', 'page');
  }
});

document.querySelectorAll('pre').forEach((pre) => {
  const button = document.createElement('button');
  button.className = 'copy-code';
  button.type = 'button';
  button.textContent = 'Copy';
  button.setAttribute('aria-label', 'Copy code block');
  button.addEventListener('click', async () => {
    const code = pre.querySelector('code');
    const text = code ? code.innerText : pre.innerText.replace(/^Copy\n?/, '');
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
      setTimeout(() => { button.textContent = 'Copy'; }, 1600);
    } catch {
      button.textContent = 'Failed';
      setTimeout(() => { button.textContent = 'Copy'; }, 1600);
    }
  });
  pre.appendChild(button);
});

document.querySelectorAll('main table').forEach((table) => {
  if (!table.parentElement.classList.contains('table-wrap')) {
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    table.parentNode.insertBefore(wrap, table);
    wrap.appendChild(table);
  }
});

const headings = [...document.querySelectorAll('main h2[id], main h3[id]')];
const tocLinks = [...document.querySelectorAll('.toc a')];
const updateActiveToc = () => {
  if (progress) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = max > 0 ? `${Math.min(100, Math.max(0, (window.scrollY / max) * 100))}%` : '0%';
  }
  let activeId = '';
  for (const heading of headings) {
    if (heading.getBoundingClientRect().top <= 120) activeId = heading.id;
  }
  tocLinks.forEach((link) => link.classList.toggle('active', activeId && link.getAttribute('href') === `#${activeId}`));
};
window.addEventListener('scroll', updateActiveToc, { passive: true });
window.addEventListener('resize', updateActiveToc);
updateActiveToc();
