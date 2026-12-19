/* XenConsept — ana kütüphane: gece/gündüz modu, bölüm vurgusu, kitap katmanı */
    (() => {
      /* Gece / gündüz modu — seçim tarayıcıda hatırlanır */
      const THEME_KEY = 'xenconsept-theme';
      const rootEl = document.documentElement;
      const themeBtn = document.getElementById('themeToggle');
      const themeMeta = document.querySelector('meta[name="theme-color"]');

      function applyTheme(theme) {
        const dark = theme === 'dark';
        rootEl.setAttribute('data-theme', dark ? 'dark' : 'light');
        if (themeBtn) {
          themeBtn.setAttribute('aria-pressed', String(dark));
          themeBtn.setAttribute('aria-label', dark ? 'Gündüz modunu aç' : 'Gece modunu aç');
        }
        if (themeMeta) themeMeta.setAttribute('content', dark ? '#0d1117' : '#231710');
      }

      let savedTheme = 'light';
      try { savedTheme = localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch (err) { /* depolama kapalı */ }
      applyTheme(savedTheme);

      if (themeBtn) {
        themeBtn.addEventListener('click', () => {
          const next = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
          applyTheme(next);
          try { localStorage.setItem(THEME_KEY, next); } catch (err) { /* depolama kapalı */ }
        });
      }

      const sectionLinks = document.querySelectorAll('[data-section-link]');
      const sectionTargets = Array.from(sectionLinks)
        .map((link) => document.getElementById(link.dataset.sectionLink))
        .filter(Boolean);

      function setActiveSection(id) {
        sectionLinks.forEach((link) => {
          const active = link.dataset.sectionLink === id;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      }

      sectionLinks.forEach((link) => {
        link.addEventListener('click', () => setActiveSection(link.dataset.sectionLink));
      });

      if ('IntersectionObserver' in window && sectionTargets.length) {
        const sectionObserver = new IntersectionObserver((entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (visible) setActiveSection(visible.target.id);
        }, { rootMargin: '-18% 0px -62% 0px', threshold: [0, .15, .35, .6] });

        sectionTargets.forEach((section) => sectionObserver.observe(section));
      }

      const stage = document.getElementById('bookStage');
      const backdrop = document.getElementById('bookStageBackdrop');
      const layer = document.getElementById('bookLayer');
      const frame = document.getElementById('bookLayerFrame');
      const layerTitle = document.getElementById('bookLayerTitle');
      const closeBtn = document.getElementById('bookLayerClose');

      if (!stage || !backdrop || !layer || !frame || !closeBtn) return;

      const books = document.querySelectorAll('.book');
      let activeBook = null;

      function openLayer(book) {
        const src = book.getAttribute('href');
        const hinge = book.getBoundingClientRect().left - layer.getBoundingClientRect().left;

        layer.style.transformOrigin = `${Math.max(0, hinge)}px 50%`;

        layerTitle.textContent = book.dataset.layerTitle || 'Çalışma Alanı';

        if (frame.getAttribute('src') !== src) {
          frame.setAttribute('src', src);
        }

        stage.classList.add('is-open');
        layer.setAttribute('aria-hidden', 'false');

        activeBook = book;
        closeBtn.focus();
      }

      function closeLayer() {
        stage.classList.remove('is-open');
        layer.setAttribute('aria-hidden', 'true');

        if (activeBook) {
          activeBook.focus();
        }
      }

      books.forEach((book) => {
        book.addEventListener('click', (event) => {
          event.preventDefault();
          openLayer(book);
        });
      });

      closeBtn.addEventListener('click', closeLayer);
      backdrop.addEventListener('click', closeLayer);

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && stage.classList.contains('is-open')) {
          closeLayer();
        }
      });
    })();
