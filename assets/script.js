// ==========================================================================
// Documentation Site Enhancements & Screenshot Viewer Lightbox
// ==========================================================================

const body = document.body;
const menu = document.querySelector('[data-menu]');
const sidebar = document.querySelector('.sidebar');
const progress = document.querySelector('[data-reading-progress]');
const themeButtons = document.querySelectorAll('[data-theme-toggle]');

// --- Mobile Navigation Drawer ---
const closeMobileNav = () => {
  body.classList.remove('mobile-open');
  if (sidebar) sidebar.classList.remove('open');
  if (menu) menu.setAttribute('aria-expanded', 'false');
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const navigationDelay = 180;

const isPlainLeftClick = (event) => (
  event.button === 0 &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey
);

const getSameSitePageTarget = (link) => {
  if (!link || link.hasAttribute('download') || link.classList.contains('media-link')) return null;

  const target = link.getAttribute('target');
  if (target && target.toLowerCase() !== '_self') return null;

  const rawHref = link.getAttribute('href');
  if (!rawHref || rawHref.startsWith('#')) return null;

  const url = new URL(link.href, window.location.href);
  const current = new URL(window.location.href);
  const ignoredProtocols = new Set(['mailto:', 'tel:', 'javascript:']);

  if (ignoredProtocols.has(url.protocol)) return null;
  if (url.origin !== current.origin) return null;

  const isHashOnlyNavigation =
    url.pathname === current.pathname &&
    url.search === current.search &&
    url.hash;

  if (isHashOnlyNavigation) return null;
  if (!url.pathname.endsWith('.html') && !url.pathname.endsWith('/')) return null;

  return url.href;
};

const navigateWithFade = (event) => {
  if (!isPlainLeftClick(event)) return;

  const targetHref = getSameSitePageTarget(event.currentTarget);
  if (!targetHref) return;

  event.preventDefault();
  closeMobileNav();

  if (prefersReducedMotion.matches) {
    window.location.href = targetHref;
    return;
  }

  body.classList.add('is-navigating');
  window.setTimeout(() => {
    window.location.href = targetHref;
  }, navigationDelay);
};

document.querySelectorAll('a[href]').forEach((link) => {
  link.addEventListener('click', navigateWithFade);
});

window.addEventListener('pageshow', () => {
  body.classList.remove('is-navigating');
});

if (menu) {
  menu.setAttribute('aria-expanded', 'false');
  menu.addEventListener('click', () => {
    const isOpen = body.classList.toggle('mobile-open');
    if (sidebar) sidebar.classList.toggle('open', isOpen);
    menu.setAttribute('aria-expanded', String(isOpen));
  });
}

// --- Theme Management ---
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

// --- Local Sidebar Search Filter ---
const search = document.querySelector('[data-search]');
if (search) {
  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    document.querySelectorAll('.nav-link').forEach((a) => {
      a.style.display = !q || a.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  });
}

// --- Active Nav Page Selection ---
const current = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-link').forEach((a) => {
  if (a.getAttribute('href') === current) {
    a.classList.add('active');
    a.setAttribute('aria-current', 'page');
  }
});
document.querySelectorAll('.nav-link').forEach((a) => a.addEventListener('click', closeMobileNav));

// --- Code Copying to Clipboard ---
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

// --- Responsive Table Wrapping ---
document.querySelectorAll('main table').forEach((table) => {
  if (!table.parentElement.classList.contains('table-wrap')) {
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    table.parentNode.insertBefore(wrap, table);
    wrap.appendChild(table);
  }
});

// --- Active Table of Contents (TOC) Highlight ---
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

// --- Click Outside to Close Drawer ---
document.addEventListener('click', (e) => {
  if (body.classList.contains('mobile-open') && sidebar && menu && !sidebar.contains(e.target) && !menu.contains(e.target)) {
    closeMobileNav();
  }
});

// --- Rebuild Sidebar Footer Dynamically (Screenshot Matching) ---
const rebuildSidebarFooter = () => {
  const footer = document.querySelector('.sidebar-footer');
  if (!footer) return;

  const container = document.createElement('div');
  container.className = 'sidebar-links-section';
  container.innerHTML = `
    <div class="sidebar-divider"></div>
    <div class="sidebar-links-title">Official Skyward Games links</div>
    <div class="sidebar-links-grid">
      <a class="sidebar-link-btn" href="https://skywardgames.com.br/" rel="noopener" target="_blank">Website</a>
      <a class="sidebar-link-btn" href="https://discord.gg/DTXjRH5TVz" rel="noopener" target="_blank">Support Discord</a>
      <a class="sidebar-link-btn" href="https://www.youtube.com/@skywardgames-youtube" rel="noopener" target="_blank">YouTube</a>
      <a class="sidebar-link-btn" href="https://x.com/skyward_games" rel="noopener" target="_blank">Twitter/X</a>
    </div>
  `;
  footer.replaceWith(container);
};
rebuildSidebarFooter();



// ==========================================================================
// Interactive Screenshot Lightbox Viewer
// ==========================================================================

let galleryItems = [];
let currentGalleryIndex = -1;
let currentScale = 1;
let panX = 0;
let panY = 0;
let isDragging = false;
let startX = 0;
let startY = 0;

// Create Lightbox DOM structure if missing
const createLightbox = () => {
  if (document.querySelector('.ar-lightbox')) return;

  const lightbox = document.createElement('div');
  lightbox.className = 'ar-lightbox';
  lightbox.setAttribute('aria-hidden', 'true');
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-label', 'Screenshot Viewer');

  lightbox.innerHTML = `
    <div class="ar-lightbox-controls">
      <button class="ar-lightbox-btn" id="lightbox-zoom-out" aria-label="Zoom Out" title="Zoom Out">−</button>
      <button class="ar-lightbox-btn" id="lightbox-zoom-in" aria-label="Zoom In" title="Zoom In">+</button>
      <button class="ar-lightbox-btn" id="lightbox-reset" aria-label="Reset Zoom" title="Reset Zoom">⟲</button>
      <button class="ar-lightbox-btn" id="lightbox-newtab" aria-label="Open image in new tab" title="Open Image in New Tab">↗</button>
      <button class="ar-lightbox-btn" id="lightbox-close" aria-label="Close" title="Close">×</button>
    </div>
    <div class="ar-lightbox-nav ar-lightbox-prev">
      <button class="ar-lightbox-btn ar-lightbox-nav-btn" id="lightbox-prev-btn" aria-label="Previous image" title="Previous Image">‹</button>
    </div>
    <div class="ar-lightbox-viewport">
      <img class="ar-lightbox-img" src="" alt="" draggable="false">
    </div>
    <div class="ar-lightbox-nav ar-lightbox-next">
      <button class="ar-lightbox-btn ar-lightbox-nav-btn" id="lightbox-next-btn" aria-label="Next image" title="Next Image">›</button>
    </div>
    <div class="ar-lightbox-caption"></div>
    <div class="ar-lightbox-zoom-indicator">100%</div>
  `;
  document.body.appendChild(lightbox);
  setupLightboxListeners();
};

const applyTransform = () => {
  const lightbox = document.querySelector('.ar-lightbox');
  if (!lightbox) return;
  const img = lightbox.querySelector('.ar-lightbox-img');
  const indicator = lightbox.querySelector('.ar-lightbox-zoom-indicator');

  if (img) {
    img.style.transform = `translate(${panX}px, ${panY}px) scale(${currentScale})`;
  }

  if (indicator) {
    const rounded = Math.round(currentScale * 100);
    indicator.textContent = `${rounded}%`;
    indicator.classList.toggle('visible', currentScale > 1);
  }
};

const resetZoomPan = () => {
  currentScale = 1;
  panX = 0;
  panY = 0;
  const img = document.querySelector('.ar-lightbox-img');
  if (img) {
    img.classList.remove('zoomed');
    img.style.cursor = '';
  }
  applyTransform();
};

const openLightbox = (index) => {
  createLightbox();
  currentGalleryIndex = index;
  const item = galleryItems[index];
  if (!item) return;

  const lightbox = document.querySelector('.ar-lightbox');
  const img = lightbox.querySelector('.ar-lightbox-img');
  const captionEl = lightbox.querySelector('.ar-lightbox-caption');

  img.style.opacity = '0';
  img.src = item.href;
  img.alt = item.caption;
  captionEl.textContent = item.caption;
  captionEl.style.display = item.caption ? '' : 'none';

  resetZoomPan();

  lightbox.classList.add('active');
  lightbox.setAttribute('aria-hidden', 'false');
  body.style.overflow = 'hidden';

  // Smooth entry transition matching style.css
  setTimeout(() => {
    img.style.opacity = '1';
  }, 50);

  updateNavButtons();
};

const closeLightbox = () => {
  const lightbox = document.querySelector('.ar-lightbox');
  if (!lightbox || !lightbox.classList.contains('active')) return;

  lightbox.classList.remove('active');
  lightbox.setAttribute('aria-hidden', 'true');
  body.style.overflow = '';

  setTimeout(() => {
    resetZoomPan();
    const img = lightbox.querySelector('.ar-lightbox-img');
    if (img) img.src = '';
  }, 300);

  const currentItem = galleryItems[currentGalleryIndex];
  if (currentItem && currentItem.element) {
    currentItem.element.focus();
  }
};

const navigateLightbox = (direction) => {
  const newIndex = currentGalleryIndex + direction;
  if (newIndex >= 0 && newIndex < galleryItems.length) {
    const lightbox = document.querySelector('.ar-lightbox');
    const img = lightbox.querySelector('.ar-lightbox-img');
    const captionEl = lightbox.querySelector('.ar-lightbox-caption');

    img.style.opacity = '0';
    img.style.transform = 'scale(0.95)';
    captionEl.style.opacity = '0';

    setTimeout(() => {
      currentGalleryIndex = newIndex;
      const item = galleryItems[newIndex];
      img.src = item.href;
      img.alt = item.caption;
      captionEl.textContent = item.caption;
      captionEl.style.display = item.caption ? '' : 'none';

      resetZoomPan();

      img.style.opacity = '1';
      img.style.transform = 'scale(1)';
      captionEl.style.opacity = '1';

      updateNavButtons();
    }, 150);
  }
};

const updateNavButtons = () => {
  const prevBtn = document.getElementById('lightbox-prev-btn');
  const nextBtn = document.getElementById('lightbox-next-btn');
  if (prevBtn) prevBtn.style.visibility = currentGalleryIndex > 0 ? '' : 'hidden';
  if (nextBtn) nextBtn.style.visibility = currentGalleryIndex < galleryItems.length - 1 ? '' : 'hidden';
};

// --- Lightbox Pointer Event Handlers ---
const handleWheel = (e) => {
  e.preventDefault();
  const lightbox = document.querySelector('.ar-lightbox');
  const img = lightbox.querySelector('.ar-lightbox-img');
  if (!img) return;

  const rect = img.getBoundingClientRect();
  const mouseX = e.clientX - rect.left - rect.width / 2;
  const mouseY = e.clientY - rect.top - rect.height / 2;

  const zoomIntensity = 0.12;
  const delta = -e.deltaY;
  const factor = delta > 0 ? (1 + zoomIntensity) : (1 - zoomIntensity);

  const prevScale = currentScale;
  currentScale = Math.min(5.0, Math.max(1.0, currentScale * factor));

  if (currentScale > 1.0) {
    img.classList.add('zoomed');
    const ratio = currentScale / prevScale;
    panX = (panX - mouseX) * ratio + mouseX;
    panY = (panY - mouseY) * ratio + mouseY;
    img.style.cursor = 'grab';
  } else {
    img.classList.remove('zoomed');
    panX = 0;
    panY = 0;
    img.style.cursor = '';
  }

  applyTransform();
};

const handleMouseDown = (e) => {
  if (currentScale <= 1.0) return;
  isDragging = true;
  startX = e.clientX - panX;
  startY = e.clientY - panY;
  const img = document.querySelector('.ar-lightbox-img');
  if (img) img.style.cursor = 'grabbing';
};

const handleMouseMove = (e) => {
  if (!isDragging) return;
  panX = e.clientX - startX;
  panY = e.clientY - startY;
  applyTransform();
};

const handleMouseUp = () => {
  if (!isDragging) return;
  isDragging = false;
  const img = document.querySelector('.ar-lightbox-img');
  if (img) img.style.cursor = currentScale > 1.0 ? 'grab' : '';
};

const handleDoubleClick = (e) => {
  const img = document.querySelector('.ar-lightbox-img');
  if (!img) return;

  if (currentScale > 1.0) {
    resetZoomPan();
  } else {
    currentScale = 2.5;
    img.classList.add('zoomed');

    const rect = img.getBoundingClientRect();
    const mouseX = e.clientX - rect.left - rect.width / 2;
    const mouseY = e.clientY - rect.top - rect.height / 2;

    panX = -mouseX * 1.5;
    panY = -mouseY * 1.5;

    applyTransform();
  }
};

const handleTouchStart = (e) => {
  if (currentScale <= 1.0) return;
  if (e.touches.length === 1) {
    isDragging = true;
    startX = e.touches[0].clientX - panX;
    startY = e.touches[0].clientY - panY;
  }
};

const handleTouchMove = (e) => {
  if (!isDragging || e.touches.length !== 1) return;
  panX = e.touches[0].clientX - startX;
  panY = e.touches[0].clientY - startY;
  applyTransform();
};

const handleTouchEnd = () => {
  isDragging = false;
};

// Setup Listeners once DOM elements exist
const setupLightboxListeners = () => {
  const lightbox = document.querySelector('.ar-lightbox');
  if (!lightbox) return;

  const closeBtn = document.getElementById('lightbox-close');
  const zoomInBtn = document.getElementById('lightbox-zoom-in');
  const zoomOutBtn = document.getElementById('lightbox-zoom-out');
  const resetBtn = document.getElementById('lightbox-reset');
  const newtabBtn = document.getElementById('lightbox-newtab');
  const prevBtn = document.getElementById('lightbox-prev-btn');
  const nextBtn = document.getElementById('lightbox-next-btn');
  const viewport = lightbox.querySelector('.ar-lightbox-viewport');
  const img = lightbox.querySelector('.ar-lightbox-img');

  closeBtn.addEventListener('click', closeLightbox);
  zoomInBtn.addEventListener('click', () => {
    currentScale = Math.min(5.0, currentScale + 0.5);
    if (currentScale > 1.0) img.classList.add('zoomed');
    applyTransform();
  });
  zoomOutBtn.addEventListener('click', () => {
    currentScale = Math.max(1.0, currentScale - 0.5);
    if (currentScale === 1.0) img.classList.remove('zoomed');
    applyTransform();
  });
  resetBtn.addEventListener('click', resetZoomPan);
  newtabBtn.addEventListener('click', () => {
    const item = galleryItems[currentGalleryIndex];
    if (item) window.open(item.href, '_blank', 'noopener,noreferrer');
  });
  prevBtn.addEventListener('click', () => navigateLightbox(-1));
  nextBtn.addEventListener('click', () => navigateLightbox(1));

  // Dismiss overlay when clicking backdrop/viewport outside controls/images
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target === viewport) {
      closeLightbox();
    }
  });

  viewport.addEventListener('wheel', handleWheel, { passive: false });
  img.addEventListener('mousedown', handleMouseDown);
  window.addEventListener('mousemove', handleMouseMove);
  window.addEventListener('mouseup', handleMouseUp);
  img.addEventListener('dblclick', handleDoubleClick);

  img.addEventListener('touchstart', handleTouchStart, { passive: true });
  img.addEventListener('touchmove', handleTouchMove, { passive: true });
  img.addEventListener('touchend', handleTouchEnd);
};

// Initialize interactive media links in the page context
const initGallery = () => {
  galleryItems = [];
  const mediaLinks = document.querySelectorAll('main a.media-link');
  mediaLinks.forEach((link, idx) => {
    let caption = '';
    const figure = link.closest('.media-figure');
    if (figure) {
      const figcap = figure.querySelector('figcaption');
      if (figcap) caption = figcap.textContent.trim();
    }
    if (!caption) {
      const img = link.querySelector('img');
      if (img && img.alt) caption = img.alt.trim();
    }

    galleryItems.push({
      href: link.getAttribute('href'),
      caption: caption,
      element: link
    });

    link.addEventListener('click', (e) => {
      e.preventDefault();
      openLightbox(idx);
    });
  });
};

// --- Hotkey Event Listeners ---
document.addEventListener('keydown', (e) => {
  const lightbox = document.querySelector('.ar-lightbox');
  const isLightboxActive = lightbox && lightbox.classList.contains('active');

  if (isLightboxActive) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      navigateLightbox(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      navigateLightbox(1);
    }
    return;
  }

  if (e.key === 'Escape') {
    closeMobileNav();
  }
  
  if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    const search = document.querySelector('[data-search]');
    if (search) {
      e.preventDefault();
      search.focus();
    }
  }
});

// Run Gallery Initialization
initGallery();
