if (window.location.pathname === '/index.html') {
  window.history.replaceState(null, '', `/${window.location.search}${window.location.hash}`);
}

const nav = document.querySelector('.nav');
const toggle = document.querySelector('.menu-toggle');
const main = document.querySelector('main');
const backToTop = document.querySelector('[data-page-top]');
if (backToTop) backToTop.href = location.pathname + location.search + '#top';

if (main) {
  main.id = 'main-content';
  const skipLink = document.createElement('a');
  skipLink.className = 'skip-link';
  skipLink.href = `${window.location.pathname}${window.location.search}#main-content`;
  skipLink.textContent = 'Skip to main content';
  document.body.prepend(skipLink);
}

document.querySelectorAll('.nav-links a').forEach(link => {
  const linkPath = new URL(link.href, window.location.href).pathname;
  if (linkPath === window.location.pathname) {
    link.setAttribute('aria-current', 'page');
  }
});

const themeToggle = document.createElement('button');
themeToggle.className = 'theme-toggle';
themeToggle.type = 'button';
themeToggle.setAttribute('aria-label', 'Switch to dark mode');
(nav || document.body).append(themeToggle);

const setTheme = (isDark) => {
  document.body.classList.toggle('dark-mode', isDark);
  themeToggle.textContent = isDark ? '☼' : '☾';
  themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  themeToggle.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#171819' : '#f4f0e9');
  try { localStorage.setItem('kanchan-theme', isDark ? 'dark' : 'light'); } catch {}
};

let savedTheme = false;
try { savedTheme = localStorage.getItem('kanchan-theme') === 'dark'; } catch {}
setTheme(savedTheme);
themeToggle.addEventListener('click', () => setTheme(!document.body.classList.contains('dark-mode')));

toggle?.setAttribute('aria-controls', 'site-navigation');
document.querySelector('.nav-links')?.setAttribute('id', 'site-navigation');

const setMenuOpen = (open) => {
  nav?.classList.toggle('open', open);
  toggle?.setAttribute('aria-expanded', String(open));
  toggle?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  if (toggle) toggle.textContent = open ? '×' : '☰';
};

toggle?.addEventListener('click', () => {
  setMenuOpen(!nav.classList.contains('open'));
});

document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => setMenuOpen(false));
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav?.classList.contains('open')) {
    setMenuOpen(false);
    toggle?.focus();
  }
});

document.addEventListener('click', event => {
  if (nav?.classList.contains('open') && !nav.contains(event.target)) {
    setMenuOpen(false);
  }
});

const inquiryForm = document.querySelector('.inquiry-form');
inquiryForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!inquiryForm.reportValidity()) return;

  const status = inquiryForm.querySelector('.form-status');
  const submitButton = inquiryForm.querySelector('button[type="submit"]');
  const originalButtonContent = submitButton.innerHTML;
  submitButton.disabled = true;
  submitButton.textContent = 'SENDING...';
  status.dataset.state = 'pending';
  status.textContent = 'Sending your inquiry...';

  try {
    const response = await fetch(inquiryForm.action, {
      method: 'POST',
      body: new FormData(inquiryForm),
      headers: { Accept: 'application/json' }
    });
    const result = response.headers.get('content-type')?.includes('application/json')
      ? await response.json()
      : null;

    if (!response.ok) {
      const formErrors = result?.errors?.map(error => error.message).filter(Boolean).join(' ');
      throw new Error(formErrors || result?.error || 'Please try again in a moment.');
    }

    inquiryForm.reset();
    status.dataset.state = 'success';
    status.textContent = 'Thanks for writing. I’ll read your note and get back to you.';
  } catch (error) {
    status.dataset.state = 'error';
    status.textContent = error instanceof Error
      ? `Your note couldn’t be sent. ${error.message}`
      : 'Your note couldn’t be sent. Please try again in a moment.';
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = originalButtonContent;
  }
});

const revealElements = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach(element => {
    let sibling = element.previousElementSibling;
    let staggerIndex = 0;
    while (sibling?.classList.contains('reveal')) {
      staggerIndex++;
      sibling = sibling.previousElementSibling;
    }
    element.style.setProperty('--reveal-delay', `${Math.min(staggerIndex * 90, 270)}ms`);
    observer.observe(element);
  });
} else {
  revealElements.forEach(element => element.classList.add('visible'));
}

/* Studio experience: optional contact context and accessible comparison. */
const studioService = document.querySelector('.inquiry-form select[name="service"]');
if (studioService) {
  const requested = new URLSearchParams(window.location.search).get('service');
  if (requested && Array.from(studioService.options).some(option => option.value === requested)) studioService.value = requested;
}
document.querySelectorAll('.studio-compare').forEach(compare => {
  const range = compare.querySelector('input[type="range"]');
  if (!range) return;
  const paint = () => {
    compare.style.setProperty('--compare', range.value + '%');
    range.setAttribute('aria-valuetext', range.value + '% redesign revealed');
  };
  range.addEventListener('input', paint);
  paint();
  compare.classList.add('studio-compare-ready');
});
