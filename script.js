(() => {
  // ---- Nav: hide on scroll down, show on scroll up ----
  const navEl = document.querySelector('.nav');
  if (navEl) {
    let lastY = window.scrollY;
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < 40) {
          navEl.classList.remove('nav-hidden');
        } else if (y > lastY) {
          navEl.classList.add('nav-hidden');
        } else if (y < lastY) {
          navEl.classList.remove('nav-hidden');
        }
        lastY = y;
        ticking = false;
      });
    }, { passive: true });
  }

  // ---- Frame 01: hero diagnose -> fix loop ----
  const heroViz = document.getElementById('heroViz');
  const vizStatus = document.getElementById('vizStatus');
  const leadNum = document.getElementById('leadNum');
  let leadTimer = null;

  function animateLeads(target) {
    clearInterval(leadTimer);
    const start = parseInt(leadNum.textContent, 10);
    const t0 = Date.now();
    const duration = 800;
    leadTimer = setInterval(() => {
      const progress = Math.min((Date.now() - t0) / duration, 1);
      leadNum.textContent = Math.round(start + (target - start) * progress);
      if (progress === 1) clearInterval(leadTimer);
    }, 45);
  }

  if (heroViz && vizStatus && leadNum) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      heroViz.classList.add('fixed');
      vizStatus.textContent = 'Leaks fixed';
      leadNum.textContent = '27';
    } else {
      let fixedState = false;
      setInterval(() => {
        fixedState = !fixedState;
        heroViz.classList.add('sweep');
        setTimeout(() => heroViz.classList.remove('sweep'), 1200);
        setTimeout(() => {
          heroViz.classList.toggle('fixed', fixedState);
          vizStatus.textContent = fixedState ? 'Leaks fixed' : 'Finding leaks…';
          animateLeads(fixedState ? 27 : 3);
        }, 550);
      }, 6000);
    }
  }

  // ---- Frame 02: build 100-dot grid ----
  const dotGrid = document.getElementById('dotGrid');
  const scanCount = document.getElementById('scanCount');
  const totalDots = 100;
  if (dotGrid) {
    for (let i = 0; i < totalDots; i++) {
      const s = document.createElement('span');
      dotGrid.appendChild(s);
    }
  }

  const scanItems = Array.from(document.querySelectorAll('.scan-item'));
  let maxIndexSeen = -1;

  function applyScanState(index) {
    if (index <= maxIndexSeen) return;
    maxIndexSeen = index;
    let remaining = totalDots;
    const dots = dotGrid ? Array.from(dotGrid.children) : [];
    for (let i = 0; i <= index; i++) {
      remaining -= parseInt(scanItems[i].dataset.drop, 10);
    }
    remaining = Math.max(remaining, 0);
    const removedCount = totalDots - remaining;
    dots.forEach((d, i) => d.classList.toggle('removed', i < removedCount));
    if (scanCount) scanCount.textContent = remaining;
  }

  if ('IntersectionObserver' in window && scanItems.length) {
    const scanObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          const idx = scanItems.indexOf(entry.target);
          applyScanState(idx);
        }
      });
    }, { threshold: 0.5 });
    scanItems.forEach((item) => scanObserver.observe(item));
  }

  // ---- Frame 03: puzzle pieces lock in ----
  const pieces = document.querySelectorAll('.piece');
  if ('IntersectionObserver' in window && pieces.length) {
    const pieceObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('locked');
          pieceObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    pieces.forEach((p) => pieceObserver.observe(p));
  }

  // ---- Frame 05: before/after drag slider ----
  const baRange = document.getElementById('baRange');
  const baAfterLayer = document.getElementById('baAfterLayer');
  const baDivider = document.getElementById('baDivider');

  function setBaPosition(value) {
    const pct = Math.min(Math.max(value, 0), 100);
    if (baAfterLayer) baAfterLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    if (baDivider) baDivider.style.left = pct + '%';
  }

  if (baRange) {
    setBaPosition(parseInt(baRange.value, 10));
    baRange.addEventListener('input', (e) => setBaPosition(parseInt(e.target.value, 10)));
  }

  // ---- Nav arrows: step through sections ----
  const sectionIds = ['top', 'system', 'puzzle', 'services', 'proof', 'faq', 'offer'];
  document.querySelectorAll('.arrow-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dir = btn.dataset.dir;
      const y = window.scrollY + 10;
      const positions = sectionIds
        .map((id) => document.getElementById(id))
        .filter(Boolean)
        .map((el) => ({ el, top: el.offsetTop }));
      let target;
      if (dir === 'next') {
        target = positions.find((p) => p.top > y);
      } else {
        target = [...positions].reverse().find((p) => p.top < y - 20);
      }
      if (target) target.el.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // ---- FAQ: ensure single-open accordion (fallback for browsers without name= support) ----
  const faqDetails = Array.from(document.querySelectorAll('.faq-list details'));
  faqDetails.forEach((d) => {
    d.addEventListener('toggle', () => {
      if (d.open) {
        faqDetails.forEach((other) => {
          if (other !== d) other.open = false;
        });
      }
    });
  });
})();
