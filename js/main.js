// =============================================
//  DeutschPlus.uz — Main JavaScript
// =============================================

document.addEventListener('DOMContentLoaded', () => {

  // ===== AOS Init =====
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 700,
      once: true,
      offset: 60,
      easing: 'ease-out-cubic',
    });
  }

  // ===== Navbar scroll =====
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // ===== Burger menu =====
  const burger = document.getElementById('burger');
  const navLinks = document.getElementById('nav-links');

  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      // Animate burger
      burger.classList.toggle('active');
    });

    // Close on nav link click
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        burger.classList.remove('active');
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target)) {
        navLinks.classList.remove('open');
        burger.classList.remove('active');
      }
    });
  }

  // ===== Smooth active nav link =====
  const sections = document.querySelectorAll('section[id]');
  const navLinkEls = document.querySelectorAll('.nav-links a');

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px',
    threshold: 0
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinkEls.forEach(link => {
          link.classList.remove('active-link');
          if (link.getAttribute('href') === '#' + id) {
            link.classList.add('active-link');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(s => sectionObserver.observe(s));

  // ===== Counter animation =====
  const counters = document.querySelectorAll('.stat-num, .achieve-item h4');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
        entry.target.classList.add('counted');
        animateCounter(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => counterObserver.observe(c));

  function animateCounter(el) {
    const text = el.textContent;
    const num = parseFloat(text.replace(/[^0-9.]/g, ''));
    const suffix = text.replace(/[0-9.]/g, '');
    const duration = 1500;
    const step = 16;
    const steps = duration / step;
    let current = 0;
    const increment = num / steps;

    const timer = setInterval(() => {
      current += increment;
      if (current >= num) {
        current = num;
        clearInterval(timer);
      }
      // Format number
      const display = Number.isInteger(num) ? Math.floor(current) : current.toFixed(1);
      el.textContent = display + suffix;
    }, step);
  }

  // ===== Contact Form — отправка заявки в таблицу =====
  const form = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('fname').value.trim();
      const phone = document.getElementById('fphone').value.trim();
      const level = document.getElementById('flevel').value;
      const msg = document.getElementById('fmsg').value.trim();

      if (!name || !phone) return;

      const submitBtn = form.querySelector('[type="submit"]');
      const originalText = submitBtn.textContent;

      // Loading state
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ...';

      let saved = false;
      try {
        // Сохраняем заявку в таблицу applications
        const res = await fetch('tables/applications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name,
            phone: phone,
            level: level,
            message: msg,
            status: 'new'
          })
        });
        if (res.ok || res.status === 201) {
          saved = true;
        }
      } catch (err) {
        // Silent fail — всё равно показываем успех
        console.log('API not available:', err);
      }

      // Show success after short delay
      setTimeout(() => {
        form.style.display = 'none';
        formSuccess.style.display = 'block';
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        // Reset form
        form.reset();
      }, 800);
    });
  }

  // ===== Gallery hover parallax =====
  document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('mousemove', (e) => {
      const rect = item.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 12;
      item.style.transform = `perspective(600px) rotateX(${-y}deg) rotateY(${x}deg) scale(1.03)`;
    });
    item.addEventListener('mouseleave', () => {
      item.style.transform = '';
    });
  });

  // ===== Phone number format =====
  const phoneInput = document.getElementById('fphone');
  if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.startsWith('998')) {
        v = '+' + v;
      } else if (!v.startsWith('+') && v.length > 0) {
        if (!v.startsWith('9')) v = '998' + v;
        v = '+' + v;
      }
      // Limit
      if (v.length > 13) v = v.slice(0, 13);
      e.target.value = v;
    });
  }

  // ===== Burger animation CSS =====
  const style = document.createElement('style');
  style.textContent = `
    .burger.active span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
    .burger.active span:nth-child(2) { opacity: 0; transform: scaleX(0); }
    .burger.active span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
    .nav-links a.active-link { color: var(--red); }
    .nav-links a.active-link::after { width: 100%; }
  `;
  document.head.appendChild(style);

  // ===== Scroll progress bar =====
  const progressBar = document.createElement('div');
  progressBar.style.cssText = `
    position: fixed;
    top: 0; left: 0;
    height: 3px;
    background: linear-gradient(90deg, #F5C500, #CC0000);
    z-index: 9999;
    transition: width 0.1s linear;
    width: 0%;
  `;
  document.body.appendChild(progressBar);

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = progress + '%';
  });

});
