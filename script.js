const slides = [...document.querySelectorAll('.hero-slider .slide')];
const dots = [...document.querySelectorAll('.hero-slider .slider-dots button')];
let activeSlide = 0;
let autoplay;
let scrollFrame = 0;
let previousScrollBehavior = '';

document.querySelectorAll('[data-about-slider]').forEach((slider) => {
  const photoSlides = [...slider.querySelectorAll('.about-photo-slide')];
  const photoDots = [...slider.querySelectorAll('.about-photo-dots button')];
  let photoIndex = 0;
  let photoTimer;

  const showPhoto = (index) => {
    photoIndex = (index + photoSlides.length) % photoSlides.length;
    photoSlides.forEach((slide, i) => slide.classList.toggle('active', i === photoIndex));
    photoDots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === photoIndex);
      dot.setAttribute('aria-pressed', String(i === photoIndex));
    });
  };
  const startPhotoTimer = () => {
    clearInterval(photoTimer);
    photoTimer = setInterval(() => showPhoto(photoIndex + 1), 5500);
  };

  slider.querySelector('.about-photo-prev')?.addEventListener('click', () => { showPhoto(photoIndex - 1); startPhotoTimer(); });
  slider.querySelector('.about-photo-next')?.addEventListener('click', () => { showPhoto(photoIndex + 1); startPhotoTimer(); });
  photoDots.forEach((dot, i) => dot.addEventListener('click', () => { showPhoto(i); startPhotoTimer(); }));
  slider.addEventListener('mouseenter', () => clearInterval(photoTimer));
  slider.addEventListener('mouseleave', startPhotoTimer);
  slider.addEventListener('focusin', () => clearInterval(photoTimer));
  slider.addEventListener('focusout', startPhotoTimer);
  startPhotoTimer();
});

document.querySelectorAll('[data-certificate-slider]').forEach((slider) => {
  const certificateSlides = [...slider.querySelectorAll('.certificate-slide')];
  const counter = slider.querySelector('.certificate-count');
  let certificateIndex = 0;
  let certificateTimer;

  const showCertificate = (index) => {
    const previousIndex = certificateIndex;
    certificateIndex = (index + certificateSlides.length) % certificateSlides.length;
    if (certificateIndex === previousIndex) return;
    const outgoing = certificateSlides[previousIndex];
    const incoming = certificateSlides[certificateIndex];
    [outgoing, incoming].forEach((slide) => slide.getAnimations().forEach((animation) => animation.cancel()));
    incoming.style.visibility = 'visible';
    incoming.style.zIndex = '2';
    outgoing.style.visibility = 'visible';
    outgoing.style.zIndex = '1';
    certificateSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === certificateIndex));
    if (counter) counter.textContent = `${String(certificateIndex + 1).padStart(2, '0')} / ${String(certificateSlides.length).padStart(2, '0')}`;

    if (typeof incoming.animate === 'function') {
      const timing = { duration: 1200, easing: 'cubic-bezier(.22,.75,.25,1)', fill: 'both' };
      const fadeIn = incoming.animate([{ opacity: 0, transform: 'scale(1.015)' }, { opacity: 1, transform: 'scale(1)' }], timing);
      const fadeOut = outgoing.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.015)' }], timing);
      fadeIn.onfinish = () => fadeIn.cancel();
      fadeOut.onfinish = () => {
        outgoing.style.visibility = 'hidden';
        outgoing.style.zIndex = '1';
        fadeOut.cancel();
      };
    } else {
      outgoing.style.visibility = '';
      incoming.style.visibility = '';
    }
  };
  const startCertificateTimer = () => {
    clearInterval(certificateTimer);
    certificateTimer = setInterval(() => showCertificate(certificateIndex + 1), 6000);
  };

  slider.querySelector('.certificate-prev')?.addEventListener('click', () => { showCertificate(certificateIndex - 1); startCertificateTimer(); });
  slider.querySelector('.certificate-next')?.addEventListener('click', () => { showCertificate(certificateIndex + 1); startCertificateTimer(); });
  slider.addEventListener('mouseenter', () => clearInterval(certificateTimer));
  slider.addEventListener('mouseleave', startCertificateTimer);
  slider.addEventListener('focusin', () => clearInterval(certificateTimer));
  slider.addEventListener('focusout', startCertificateTimer);
  startCertificateTimer();
});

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
  }, { threshold: 0.06, rootMargin: '0px 0px -12% 0px' });

  homeRevealElements.forEach((element) => {
    const group = [...element.parentElement.children]
      .filter((sibling) => sibling.classList.contains('home-reveal'));
    const order = Math.max(0, group.indexOf(element));
    element.style.setProperty('--home-reveal-delay', `${Math.min(order * 85, 255)}ms`);
    homeRevealObserver.observe(element);
  });
}
document.querySelector('#contact-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  document.querySelector('#form-success')?.classList.add('visible');
  event.currentTarget.reset();
});
