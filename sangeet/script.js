document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const envelopeStage = document.getElementById('envelopeStage');
  const envelope = document.getElementById('envelope');
  const waxSealBtn = document.getElementById('waxSealBtn');
  const tapHint = document.getElementById('tapHint');
  const invitationMain = document.getElementById('invitationMain');
  const scrollCue = document.getElementById('scrollCue');
  const addToCalendarBtn = document.getElementById('addToCalendarBtn');

  body.classList.add('locked');

  // 1. Wax Seal Click -> Open Envelope -> Reveal Scrollable Card
  let isOpened = false;
  waxSealBtn.addEventListener('click', () => {
    if (isOpened) return;
    isOpened = true;

    envelope.classList.add('is-opening');
    tapHint.style.opacity = '0';

    setTimeout(() => {
      envelopeStage.classList.add('is-dismissed');
      invitationMain.classList.add('is-visible');
      invitationMain.setAttribute('aria-hidden', 'false');
      body.classList.remove('locked');
      revealVisibleSegments();
    }, 1050);
  });

  // 2. Scroll-Triggered Segment Reveals
  const segments = document.querySelectorAll('.reveal-segment');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
        }
      });
    },
    { threshold: 0.18, rootMargin: '0px 0px -30px 0px' }
  );

  segments.forEach((seg) => observer.observe(seg));

  function revealVisibleSegments() {
    segments.forEach((seg, idx) => {
      if (idx === 0) {
        seg.classList.add('in-view');
      }
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      if (window.scrollY > 45 && scrollCue) {
        scrollCue.classList.add('is-hidden');
      }
    },
    { passive: true }
  );

  // 3. Client-Side .ics Calendar Download
  if (addToCalendarBtn) {
    addToCalendarBtn.addEventListener('click', () => {
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Turai and Arpita Sangeet//EN',
        'BEGIN:VEVENT',
        'DTSTART:20270127T120000Z',
        'DTEND:20270127T170000Z',
        'SUMMARY:Engagement & Sangeet Ceremony - Turai & Arpita',
        'LOCATION:Modern Park and Resort, Dhaka-Mawa Hwy-1544',
        'DESCRIPTION:Bole Churiyaan Bole Kangana - Turai & Arpita Engagement & Sangeet Ceremony.',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Turai-Arpita-Sangeet.ics';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    });
  }

  // 4. Falling Pink Lotus Petals Extracted from the Card Image
  const canvas = document.getElementById('petalsCanvas');
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const petalImg = new Image();
  petalImg.src = './assets/petal-sprite.png';

  const count = Math.min(26, Math.max(12, Math.floor(window.innerWidth / 52)));
  const particles = Array.from({ length: count }, () => createParticle(true));

  function createParticle(randomY = false) {
    return {
      x: Math.random() * (width || window.innerWidth),
      y: randomY ? Math.random() * (height || window.innerHeight) : -32,
      size: 16 + Math.random() * 16,
      speedY: 0.55 + Math.random() * 0.7,
      speedX: -0.35 + Math.random() * 0.7,
      swayAmp: 0.45 + Math.random() * 0.75,
      swayFreq: 0.012 + Math.random() * 0.018,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.025,
      alpha: 0.72 + Math.random() * 0.25
    };
  }

  function animateParticles() {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.phase += p.swayFreq;
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(p.phase) * p.swayAmp;
      p.rot += p.rotSpeed;

      if (p.y > height + 36 || p.x < -44 || p.x > width + 44) {
        particles[i] = createParticle(false);
        continue;
      }

      if (!petalImg.complete || petalImg.naturalWidth === 0) continue;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.drawImage(petalImg, -p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }
    requestAnimationFrame(animateParticles);
  }

  requestAnimationFrame(animateParticles);
});
