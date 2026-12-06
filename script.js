const slides = [...document.querySelectorAll('.slide')];
const dots = [...document.querySelectorAll('.slider-dots button')];
let activeSlide = 0;
let autoplay;
let scrollFrame = 0;
let previousScrollBehavior = '';

function smoothScrollTo(target) {
  const root = document.documentElement;
  if (scrollFrame) {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    root.style.scrollBehavior = previousScrollBehavior;
  }

  previousScrollBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  const startY = window.scrollY;
  const topPadding = Number.parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
  const targetY = Math.max(0, target.getBoundingClientRect().top + startY - topPadding);
  const distance = targetY - startY;
  const duration = 1100;
  const startTime = performance.now();

  function animate(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 4);
    window.scrollTo(0, startY + distance * eased);

    if (progress < 1) {
      scrollFrame = requestAnimationFrame(animate);
    } else {
      scrollFrame = 0;
      root.style.scrollBehavior = previousScrollBehavior;
    }
  }

  scrollFrame = requestAnimationFrame(animate);
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const hash = link.getAttribute('href');
    if (hash.length < 2) return;
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    event.preventDefault();
    history.pushState(null, '', hash);
    smoothScrollTo(target);
  });
});

function showSlide(index) {
  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle('active', i === activeSlide));
  dots.forEach((dot, i) => dot.classList.toggle('active', i === activeSlide));
}

function startAutoplay() {
  clearInterval(autoplay);
  autoplay = setInterval(() => showSlide(activeSlide + 1), 6500);
}

document.querySelector('#prev-slide')?.addEventListener('click', () => {
  showSlide(activeSlide - 1);
  startAutoplay();
});

document.querySelector('#next-slide')?.addEventListener('click', () => {
  showSlide(activeSlide + 1);
  startAutoplay();
});

dots.forEach((dot) => dot.addEventListener('click', () => {
  showSlide(Number(dot.dataset.go));
  startAutoplay();
}));

if (slides.length) startAutoplay();

const menuToggle = document.querySelector('#menu-toggle');
const nav = document.querySelector('#main-nav');
if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));
}

document.querySelectorAll('.nav-dropdown-trigger').forEach((button) => {
  button.addEventListener('click', () => {
    const dropdown = button.closest('.nav-dropdown');
    const isOpen = dropdown.classList.toggle('open');
    button.setAttribute('aria-expanded', String(isOpen));
  });
});

document.querySelectorAll('.garden-product-media').forEach((media) => {
  const card = media.closest('.garden-product-card');
  const alternate = media.querySelectorAll('img')[1];
  if (!card || !alternate) return;

  let ready;
  const loadAlternate = () => {
    if (!ready) {
      ready = new Promise((resolve) => {
        if (alternate.naturalWidth > 0) return resolve();
        alternate.addEventListener('load', resolve, { once: true });
        alternate.addEventListener('error', resolve, { once: true });
        alternate.loading = 'eager';
        if (alternate.naturalWidth > 0) resolve();
      }).then(() => {
        if (alternate.naturalWidth && typeof alternate.decode === 'function') {
          return alternate.decode().catch(() => {});
        }
      });
    }
    return ready;
  };

  const isActive = () => card.matches(':hover') || card.contains(document.activeElement);
  const activate = async () => {
    await loadAlternate();
    if (isActive()) card.classList.add('is-hovering');
  };
  const deactivate = () => requestAnimationFrame(() => {
    if (!isActive()) card.classList.remove('is-hovering');
  });

  card.addEventListener('pointerenter', activate);
  card.addEventListener('pointerleave', deactivate);
  card.addEventListener('focusin', activate);
  card.addEventListener('focusout', deactivate);
});

const cultureFilterButtons = [...document.querySelectorAll('[data-culture-filter]')];
const agricultureProductCards = [...document.querySelectorAll('.agri-product-card[data-culture]')];
const agricultureFilterStatus = document.querySelector('.agri-filter-status');

if (cultureFilterButtons.length && agricultureProductCards.length) {
  cultureFilterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selectedCulture = button.dataset.cultureFilter;
      let visibleCount = 0;

      cultureFilterButtons.forEach((option) => {
        const isSelected = option === button;
        option.classList.toggle('is-selected', isSelected);
        option.setAttribute('aria-pressed', String(isSelected));
      });

      agricultureProductCards.forEach((card) => {
        const isVisible = selectedCulture === 'all' || card.dataset.culture === selectedCulture;
        card.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
      });

      if (agricultureFilterStatus) {
        agricultureFilterStatus.textContent = selectedCulture === 'all'
          ? `Показаны все направления — ${visibleCount} продуктов`
          : `Найдено: ${visibleCount} ${visibleCount === 1 ? 'продукт' : 'продуктов'}`;
      }
    });
  });
}

const homeRevealElements = [...document.querySelectorAll('#home .home-reveal')];

if (homeRevealElements.length && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('home-reveal-ready');
  const homeRevealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -45px 0px' });

  homeRevealElements.forEach((element) => homeRevealObserver.observe(element));

  let homeScrollFrame = 0;
  const updateHomeScrollMotion = () => {
    const viewportCenter = window.innerHeight / 2;
    homeRevealElements.forEach((element) => {
      const rect = element.getBoundingClientRect();
      const elementCenter = rect.top + rect.height / 2;
      const drift = Math.max(-34, Math.min(34, (viewportCenter - elementCenter) * 0.065));
      element.style.setProperty('--home-scroll-drift', `${drift.toFixed(1)}px`);
    });
    homeScrollFrame = 0;
  };
  const scheduleHomeScrollMotion = () => {
    if (homeScrollFrame) return;
    homeScrollFrame = requestAnimationFrame(updateHomeScrollMotion);
  };

  window.addEventListener('scroll', scheduleHomeScrollMotion, { passive: true });
  window.addEventListener('resize', scheduleHomeScrollMotion);
  scheduleHomeScrollMotion();
}

document.querySelector('#contact-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  document.querySelector('#form-success')?.classList.add('visible');
  event.currentTarget.reset();
});
