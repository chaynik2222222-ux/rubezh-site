document.documentElement.classList.add('js');

const SERVER_ADDRESS = 'RUBEZHmine.aternos.me:44624';
const topbar = document.querySelector('.topbar');
const menuToggle = document.querySelector('.menu-toggle');
const primaryNavigation = document.querySelector('#primary-navigation');

const closeMenu = () => {
  if (!topbar || !menuToggle || !primaryNavigation) return;
  topbar.classList.remove('menu-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Открыть меню');
};

if (topbar && menuToggle && primaryNavigation) {
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    topbar.classList.toggle('menu-open', !isOpen);
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Открыть меню' : 'Закрыть меню');
  });

  primaryNavigation.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });

  document.addEventListener('pointerdown', event => {
    if (!topbar.contains(event.target)) closeMenu();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });

  const currentPath = (window.location.pathname.replace(/\/+$/, '') || '/') === '/'
    ? '/index.html'
    : window.location.pathname.replace(/\/+$/, '');
  primaryNavigation.querySelectorAll('a').forEach(link => {
    const linkPath = new URL(link.href, window.location.href).pathname.replace(/\/+$/, '') || '/';
    if (linkPath === currentPath) link.setAttribute('aria-current', 'page');
  });
}

const sectionNavigation = document.querySelectorAll('.section-nav');
sectionNavigation.forEach(navigation => {
  navigation.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    navigation.querySelectorAll('a').forEach(item => item.removeAttribute('aria-current'));
    link.setAttribute('aria-current', 'location');
  });
});

const revealItems = [...document.querySelectorAll('.reveal')];
revealItems.forEach((item, index) => {
  item.style.setProperty('--reveal-delay', ((index % 4) * 65) + 'ms');
});

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  revealItems.forEach(item => revealObserver.observe(item));

  const sectionLinks = [...document.querySelectorAll('.section-nav a[href^="#"]')];
  if (sectionLinks.length) {
    const sections = sectionLinks
      .map(link => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);
    const sectionObserver = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      sectionLinks.forEach(link => {
        if (link.hash === '#' + visible.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-18% 0px -63% 0px', threshold: [0, 0.15, 0.35] });
    sections.forEach(section => sectionObserver.observe(section));
  }
} else {
  revealItems.forEach(item => item.classList.add('is-visible'));
}

let scrollFrame = 0;
const updateScrollLine = () => {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(() => {
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const progress = range > 0 ? Math.min(100, (window.scrollY / range) * 100) : 0;
    document.documentElement.style.setProperty('--scroll', progress + '%');
    scrollFrame = 0;
  });
};
window.addEventListener('scroll', updateScrollLine, { passive: true });
window.addEventListener('resize', updateScrollLine);
updateScrollLine();

const toast = document.querySelector('.toast');
const showToast = message => {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2200);
};

const copyButton = document.querySelector('.copy-address');
if (copyButton) {
  copyButton.addEventListener('click', async event => {
    const button = event.currentTarget;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(SERVER_ADDRESS);
      } else {
        const field = document.createElement('textarea');
        field.value = SERVER_ADDRESS;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.append(field);
        field.select();
        const copied = document.execCommand('copy');
        field.remove();
        if (!copied) throw new Error('Clipboard unavailable');
      }
      button.textContent = 'Скопировано ✓';
      showToast('Адрес сервера скопирован');
      window.setTimeout(() => { button.textContent = 'Копировать'; }, 2200);
    } catch {
      showToast(SERVER_ADDRESS);
    }
  });
}

const map = document.querySelector('.hero-art');
if (map && window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  map.addEventListener('pointermove', event => {
    const bounds = map.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    map.style.setProperty('--mx', Math.round(x * 18) + 'px');
    map.style.setProperty('--my', Math.round(y * 18) + 'px');
  });
  map.addEventListener('pointerleave', () => {
    map.style.setProperty('--mx', '0px');
    map.style.setProperty('--my', '0px');
  });
}
