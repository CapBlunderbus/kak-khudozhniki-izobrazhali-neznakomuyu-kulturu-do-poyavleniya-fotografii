const SPOTS = window.SPOTS || {};

(function () {
  const card = document.getElementById('spot-card');
  const cardTitle = card.querySelector('h3');
  const cardText = card.querySelector('p');
  const closeBtn = card.querySelector('.spot-close');
  let activeDot = null;

  function positionCard(dot) {
    if (window.innerWidth <= 760) return;
    const r = dot.getBoundingClientRect();
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    const gap = 14;
    let x = r.left + r.width / 2 - cw / 2;
    let y = r.top - ch - gap;
    if (y < 72) y = r.bottom + gap;
    if (y + ch > window.innerHeight - 10) y = Math.max(72, window.innerHeight - ch - 10);
    x = Math.min(Math.max(10, x), window.innerWidth - cw - 10);
    card.style.left = x + 'px';
    card.style.top = y + 'px';
  }

  function openCard(dot, data) {
    activeDot = dot;
    document.querySelectorAll('.spot.active').forEach(s => s.classList.remove('active'));
    dot.classList.add('active');
    cardTitle.textContent = data.title;
    cardText.textContent = data.text;
    card.classList.add('open');
    positionCard(dot);
  }

  function closeCard() {
    card.classList.remove('open');
    if (activeDot) activeDot.classList.remove('active');
    activeDot = null;
  }

  document.querySelectorAll('.artwork[data-artwork]').forEach(figure => {
    const key = figure.dataset.artwork;
    const spots = SPOTS[key];
    if (!spots || !spots.length) return;
    const frame = figure.querySelector('.frame');
    spots.forEach(data => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'spot';
      btn.style.left = data.x + '%';
      btn.style.top = data.y + '%';
      btn.setAttribute('aria-label', data.title);
      btn.addEventListener('click', e => {
        e.stopPropagation();
        if (activeDot === btn) { closeCard(); return; }
        openCard(btn, data);
      });
      frame.appendChild(btn);
    });
  });

  closeBtn.addEventListener('click', closeCard);
  document.addEventListener('click', e => {
    if (card.classList.contains('open') && !card.contains(e.target) && !e.target.classList.contains('spot')) {
      closeCard();
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeCard();
  });
  window.addEventListener('resize', () => {
    if (activeDot) positionCard(activeDot);
  });
  window.addEventListener('scroll', () => {
    if (activeDot && window.innerWidth > 760) positionCard(activeDot);
  }, { passive: true });

  /* Активный пункт меню */
  const links = Array.from(document.querySelectorAll('.topnav a'));
  const byId = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(a => a.classList.remove('active'));
        const link = byId.get(entry.target.id);
        if (link) link.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('section.part').forEach(s => observer.observe(s));

  /* Полоса прогресса */
  const bar = document.getElementById('progress-bar');
  function updateProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    bar.style.transform = 'scaleX(' + ratio + ')';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
})();
