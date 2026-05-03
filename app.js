// ── Particles Background ──
function initParticles() {
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let w, h, particles = [];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * w;
      this.y = Math.random() * h;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.r = Math.random() * 2 + 0.5;
      this.alpha = Math.random() * 0.3 + 0.1;
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.x < 0 || this.x > w || this.y < 0 || this.y > h) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(59,130,246,${this.alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < 80; i++) particles.push(new Particle());

  function animate() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => { p.update(); p.draw(); });
    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(59,130,246,${0.06 * (1 - dist / 150)})`;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }
  animate();
}

// ── Scroll Progress ──
function initScrollProgress() {
  const bar = document.querySelector('.scroll-progress');
  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (window.scrollY / h * 100) + '%';
  });
}

// ── Navbar scroll effect ──
function initNavbar() {
  const nav = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  });

  // Active link highlighting
  const sections = document.querySelectorAll('section[id]');
  const links = document.querySelectorAll('.nav-links a');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 200) current = s.id;
    });
    links.forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === '#' + current);
    });
  });
}

// ── Reveal on scroll ──
function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        // Animate progress bars
        e.target.querySelectorAll('.progress-fill').forEach(bar => {
          bar.style.width = bar.dataset.width;
        });
        // Animate counters
        e.target.querySelectorAll('.counter').forEach(c => {
          animateCounter(c);
        });
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function animateCounter(el) {
  const target = parseFloat(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const prefix = el.dataset.prefix || '';
  const duration = 2000;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = target * eased;
    el.textContent = prefix + (Number.isInteger(target) ? Math.floor(current) : current.toFixed(1)) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ── Tabs ──
function initTabs() {
  document.querySelectorAll('.tabs').forEach(tabContainer => {
    const btns = tabContainer.querySelectorAll('.tab-btn');
    const parentSection = tabContainer.closest('.section-inner') || tabContainer.parentElement;
    const panels = parentSection.querySelectorAll('.tab-panel');

    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(b => b.classList.remove('active'));
        panels.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const panel = parentSection.querySelector(`#${btn.dataset.tab}`);
        if (panel) panel.classList.add('active');
      });
    });
  });
}

// ── Interactive Map Simulation ──
function initMap() {
  const mapCanvas = document.getElementById('city-map');
  if (!mapCanvas) return;
  const ctx = mapCanvas.getContext('2d');
  let w, h;

  function resize() {
    w = mapCanvas.width = mapCanvas.parentElement.offsetWidth;
    h = mapCanvas.height = 400;
  }
  resize();
  window.addEventListener('resize', resize);

  // Simulate Kryvyi Rih linear shape
  const districts = [
    { name: 'Інгулець', x: 0.5, y: 0.92, color: '#3b82f6', r: 12 },
    { name: 'Центрально-Міський', x: 0.48, y: 0.65, color: '#06b6d4', r: 16 },
    { name: 'Саксаганський', x: 0.52, y: 0.48, color: '#10b981', r: 14 },
    { name: 'Довгинцівський', x: 0.46, y: 0.35, color: '#8b5cf6', r: 13 },
    { name: 'Металургійний', x: 0.50, y: 0.20, color: '#f59e0b', r: 12 },
    { name: 'Покровський', x: 0.54, y: 0.08, color: '#f43f5e', r: 11 },
    { name: 'Тернівський', x: 0.42, y: 0.50, color: '#ec4899', r: 10 },
  ];

  const sensors = [];
  for (let i = 0; i < 25; i++) {
    sensors.push({
      x: 0.3 + Math.random() * 0.4,
      y: Math.random(),
      pulse: Math.random() * Math.PI * 2,
      type: ['air', 'traffic', 'energy'][Math.floor(Math.random() * 3)]
    });
  }

  let hovered = null;
  mapCanvas.addEventListener('mousemove', (e) => {
    const rect = mapCanvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / w;
    const my = (e.clientY - rect.top) / h;
    hovered = null;
    for (const d of districts) {
      const dx = mx - d.x, dy = my - d.y;
      if (Math.sqrt(dx*dx + dy*dy) < d.r / Math.min(w, h) * 3) {
        hovered = d;
        mapCanvas.style.cursor = 'pointer';
        break;
      }
    }
    if (!hovered) mapCanvas.style.cursor = 'default';
  });

  function draw() {
    ctx.clearRect(0, 0, w, h);

    // Draw city outline (linear shape)
    ctx.beginPath();
    ctx.moveTo(w * 0.4, h * 0.02);
    ctx.bezierCurveTo(w * 0.35, h * 0.2, w * 0.55, h * 0.4, w * 0.45, h * 0.6);
    ctx.bezierCurveTo(w * 0.42, h * 0.75, w * 0.52, h * 0.85, w * 0.5, h * 0.98);
    ctx.strokeStyle = 'rgba(59,130,246,0.15)';
    ctx.lineWidth = 40;
    ctx.stroke();

    // Rivers
    ctx.beginPath();
    ctx.moveTo(w * 0.42, h * 0.02);
    ctx.bezierCurveTo(w * 0.38, h * 0.25, w * 0.50, h * 0.45, w * 0.46, h * 0.65);
    ctx.bezierCurveTo(w * 0.44, h * 0.8, w * 0.50, h * 0.9, w * 0.48, h * 0.98);
    ctx.strokeStyle = 'rgba(6,182,212,0.2)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Tram line
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.05);
    ctx.bezierCurveTo(w * 0.48, h * 0.3, w * 0.52, h * 0.5, w * 0.5, h * 0.95);
    ctx.strokeStyle = 'rgba(245,158,11,0.3)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // IoT sensors
    const t = performance.now() / 1000;
    sensors.forEach(s => {
      const sx = s.x * w, sy = s.y * h;
      const pulse = Math.sin(t * 2 + s.pulse) * 0.5 + 0.5;
      const color = s.type === 'air' ? '16,185,129' : s.type === 'traffic' ? '59,130,246' : '245,158,11';
      ctx.beginPath();
      ctx.arc(sx, sy, 3 + pulse * 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color},${0.3 + pulse * 0.3})`;
      ctx.fill();
    });

    // Districts
    districts.forEach(d => {
      const dx = d.x * w, dy = d.y * h;
      const isH = hovered === d;
      const r = d.r * (isH ? 1.4 : 1);

      // Glow
      ctx.beginPath();
      ctx.arc(dx, dy, r * 2, 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(dx, dy, 0, dx, dy, r * 2);
      grad.addColorStop(0, d.color + '40');
      grad.addColorStop(1, d.color + '00');
      ctx.fillStyle = grad;
      ctx.fill();

      // Circle
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fillStyle = d.color + (isH ? 'cc' : '88');
      ctx.fill();
      ctx.strokeStyle = d.color;
      ctx.lineWidth = isH ? 3 : 1;
      ctx.stroke();

      // Label
      if (isH) {
        ctx.font = '600 13px Inter';
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.fillText(d.name, dx, dy - r - 10);
      }
    });

    // Legend
    ctx.font = 'italic 500 20px Titillium Web';
    const legend = [
      { color: 'rgba(16,185,129,0.8)', label: '* Датчик повітря' },
      { color: 'rgba(59,130,246,0.8)', label: '* Датчик трафіку' },
      { color: 'rgba(245,158,11,0.8)', label: '* Датчик енергії' },
      { color: 'rgba(245,158,11,0.6)', label: '- - Лінія швидкісного трамвая' },
    ];
    legend.forEach((l, i) => {
      ctx.fillStyle = l.color;
      ctx.textAlign = 'left';
      ctx.fillText(l.label, 12, h - 100 + i * 30);
    });

    requestAnimationFrame(draw);
  }
  draw();
}

// ── Budget Chart ──
function initBudgetChart() {
  const canvas = document.getElementById('budget-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = 300;
  }
  resize();
  window.addEventListener('resize', () => { resize(); draw(); });

  const data = [
    { label: 'Smart Mobility', value: 180, color: '#3b82f6' },
    { label: 'Smart Environment', value: 120, color: '#10b981' },
    { label: 'Smart Governance', value: 65, color: '#8b5cf6' },
    { label: 'Інфраструктура', value: 95, color: '#06b6d4' },
    { label: 'IoT мережа', value: 40, color: '#f59e0b' },
  ];
  const total = data.reduce((s, d) => s + d.value, 0);

  function draw() {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const barH = 36, gap = 16, startY = 20;
    const maxW = w * 0.55;

    data.forEach((d, i) => {
      const y = startY + i * (barH + gap);
      const bw = (d.value / total) * maxW;

      // Label
      ctx.font = '500 13px Inter';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'left';
      ctx.fillText(d.label, 0, y + barH / 2 + 4);

      // Bar background
      const bx = w * 0.35;
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.beginPath();
      ctx.roundRect(bx, y, maxW, barH, 6);
      ctx.fill();

      // Bar fill
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.roundRect(bx, y, bw, barH, 6);
      ctx.fill();

      // Value
      ctx.font = '700 13px Space Grotesk';
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'left';
      ctx.fillText(`€${d.value}M`, bx + bw + 12, y + barH / 2 + 5);
    });
  }
  draw();
}

// ── Initialize everything ──
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initScrollProgress();
  initNavbar();
  initReveal();
  initTabs();
  initMap();
  initBudgetChart();
});
