// ===== Theme Management =====
(function() {
  const THEME_KEY = 'site-theme';

  function getPreferredTheme() {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored) return stored;
    return 'auto';
  }

  function applyTheme(theme) {
    const root = document.documentElement;
    if (theme === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', theme);
    }

    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.theme === theme);
    });
  }

  function initTheme() {
    const theme = getPreferredTheme();
    applyTheme(theme);

    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = btn.dataset.theme;
        localStorage.setItem(THEME_KEY, t);
        applyTheme(t);
      });
    });

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (getPreferredTheme() === 'auto') applyTheme('auto');
    });
  }

  // ===== Mobile Sidebar =====
  function initSidebar() {
    const hamburger = document.querySelector('.hamburger');
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');

    if (!hamburger) return;

    hamburger.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('open');
    });

    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('open');
    });
  }

  // ===== Keyboard Navigation =====
  function initKeyboard() {
    const keyMap = {};
    document.querySelectorAll('.nav-item[data-key]').forEach(item => {
      keyMap[item.dataset.key] = item.getAttribute('href') || item.dataset.href;
    });

    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        const modal = document.querySelector('.modal-overlay.active');
        if (modal) {
          modal.classList.remove('active');
          return;
        }
        const sidebar = document.querySelector('.sidebar.open');
        if (sidebar) {
          sidebar.classList.remove('open');
          document.querySelector('.sidebar-overlay').classList.remove('open');
        }
        return;
      }

      if (keyMap[e.key]) {
        e.preventDefault();
        window.location.href = keyMap[e.key];
      }
    });
  }

  // ===== Contact Modal =====
  function initContactModal() {
    const openBtns = document.querySelectorAll('[data-contact]');
    const modal = document.querySelector('.modal-overlay');
    const closeBtn = document.querySelector('.modal-cancel');
    const form = document.querySelector('.contact-form');
    const success = document.querySelector('.form-success');

    if (!modal) return;

    openBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        modal.classList.add('active');
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        modal.classList.remove('active');
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('active');
    });

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        form.style.display = 'none';
        success.style.display = 'block';
        setTimeout(() => {
          modal.classList.remove('active');
          form.style.display = 'block';
          success.style.display = 'none';
          form.reset();
        }, 2500);
      });
    }
  }

  // ===== Epigraph Carousel =====
  function initCarousel() {
    const epigraphs = document.querySelectorAll('.epigraph');
    const dots = document.querySelectorAll('.carousel-dot');
    if (epigraphs.length === 0) return;

    let current = 0;
    let interval;

    function showSlide(index) {
      epigraphs.forEach(e => e.classList.remove('active'));
      dots.forEach(d => d.classList.remove('active'));
      epigraphs[index].classList.add('active');
      dots[index].classList.add('active');
      current = index;
    }

    function nextSlide() {
      showSlide((current + 1) % epigraphs.length);
    }

    function startAutoplay() {
      interval = setInterval(nextSlide, 6000);
    }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        clearInterval(interval);
        showSlide(i);
        startAutoplay();
      });
    });

    showSlide(0);
    startAutoplay();
  }

  // ===== Featured Content Rotation =====
  function initFeaturedRotation() {
    const containers = document.querySelectorAll('[data-rotate]');
    containers.forEach(container => {
      const items = Array.from(container.children);
      if (items.length <= 1) return;

      const randomIndex = Math.floor(Math.random() * items.length);
      items.forEach((item, i) => {
        item.style.display = i === randomIndex ? 'block' : 'none';
      });
    });
  }

  // ===== Year Filter (Bookshelf) =====
  function initYearFilter() {
    const pills = document.querySelectorAll('.year-pill');
    const groups = document.querySelectorAll('.year-group');
    if (pills.length === 0) return;

    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        const year = pill.dataset.year;

        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');

        if (year === 'all') {
          groups.forEach(g => g.style.display = 'block');
        } else {
          groups.forEach(g => {
            g.style.display = g.dataset.year === year ? 'block' : 'none';
          });
        }
      });
    });
  }

  // ===== Topic Filter (Bookshelf) =====
  function initTopicFilter() {
    const filters = document.querySelectorAll('.topic-filter');
    if (filters.length === 0) return;

    filters.forEach(filter => {
      filter.addEventListener('click', () => {
        const topic = filter.dataset.topic;
        const isActive = filter.classList.contains('active');

        filters.forEach(f => f.classList.remove('active'));

        if (!isActive) {
          filter.classList.add('active');
          document.querySelectorAll('.book-card').forEach(card => {
            const topics = card.dataset.topics || '';
            card.style.display = topics.includes(topic) ? 'block' : 'none';
          });
        } else {
          document.querySelectorAll('.book-card').forEach(card => {
            card.style.display = 'block';
          });
        }
      });
    });
  }

  // ===== Initialize Everything =====
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initSidebar();
    initKeyboard();
    initContactModal();
    initCarousel();
    initFeaturedRotation();
    initYearFilter();
    initTopicFilter();
  });
})();
