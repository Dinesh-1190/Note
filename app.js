// ============================================================
//  NoteVault - Shared App Logic
// ============================================================

// ---- LOADER ----
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) loader.classList.add('hidden');
  }, 1600);
});

// ---- NAVBAR SCROLL ----
window.addEventListener('scroll', () => {
  const nav = document.querySelector('.navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
});

// ---- PARTICLES ----
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W = canvas.width = window.innerWidth;
  let H = canvas.height = window.innerHeight;

  const PARTICLE_COUNT = window.innerWidth < 768 ? 60 : 120;
  const particles = [];
  const mouse = { x: W / 2, y: H / 2 };

  class Particle {
    constructor() { this.reset(true); }
    reset(init) {
      this.x = Math.random() * W;
      this.y = init ? Math.random() * H : H + 10;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = -Math.random() * 0.5 - 0.1;
      this.size = Math.random() * 2 + 0.5;
      this.life = 0;
      this.maxLife = Math.random() * 200 + 100;
      const hues = [270, 240, 320, 200];
      this.hue = hues[Math.floor(Math.random() * hues.length)];
      this.connected = [];
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life++;
      // mouse attraction (subtle)
      const dx = mouse.x - this.x, dy = mouse.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 200) {
        this.vx += dx * 0.00004;
        this.vy += dy * 0.00004;
      }
      if (this.life > this.maxLife || this.y < -10) this.reset(false);
    }
    draw() {
      const alpha = Math.sin((this.life / this.maxLife) * Math.PI) * 0.7;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${this.hue}, 80%, 70%, ${alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          const alpha = (1 - dist / 100) * 0.12;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(167,139,250,${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }
  loop();

  window.addEventListener('resize', () => {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  });
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
}

// ---- QUOTE HELPER ----
function getRandomQuote() {
  return QUOTES[Math.floor(Math.random() * QUOTES.length)];
}

// ---- STATE (URL params) ----
function getParams() {
  const p = new URLSearchParams(window.location.search);
  return {
    branch: p.get('branch'),
    sem: p.get('sem'),
    subject: p.get('subject')
  };
}

// ---- ENCODE/DECODE for URL ----
function enc(str) { return encodeURIComponent(str); }

// ---- RIPPLE EFFECT ----
function addRipple(el) {
  el.addEventListener('click', function(e) {
    const ripple = document.createElement('span');
    const rect = el.getBoundingClientRect();
    ripple.style.cssText = `
      position:absolute; border-radius:50%; background:rgba(255,255,255,0.15);
      width:200px; height:200px; pointer-events:none;
      left:${e.clientX - rect.left - 100}px; top:${e.clientY - rect.top - 100}px;
      animation: rippleAnim 0.6s ease-out forwards;
    `;
    el.style.position = 'relative';
    el.style.overflow = 'hidden';
    el.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
}

// Inject ripple keyframe once
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `@keyframes rippleAnim { from { transform:scale(0); opacity:1; } to { transform:scale(2); opacity:0; } }`;
document.head.appendChild(rippleStyle);

// ---- INIT on DOM ready ----
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
});
