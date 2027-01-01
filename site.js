// TekPlace IT Solutions — Interactive UI Script
const contactEmail = 'sales@tekplace.in';
const $ = s => document.querySelector(s);

// Mobile Navigation
const menuBtn = $('#menu');
const nav = $('#nav');
function toggleMenu(open) {
  if (!nav || !menuBtn) return;
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? '×' : '☰';
}
if (menuBtn) {
  menuBtn.onclick = () => toggleMenu(!nav.classList.contains('open'));
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') toggleMenu(false);
});

// Quick Enquiry Dialog Modal
const dialog = $('#quick-dialog');
if (dialog) {
  const select = dialog.querySelector('select');
  const output = dialog.querySelector('output');
  const closeBtn = $('#close');
  const form = dialog.querySelector('form');

  document.querySelectorAll('[data-topic]').forEach(btn => {
    btn.addEventListener('click', () => {
      toggleMenu(false);
      if (select) select.value = btn.dataset.topic || '';
      if (output) output.textContent = '';
      dialog.showModal();
    });
  });

  if (closeBtn) closeBtn.onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    if (e.target === dialog) dialog.close();
  });

  if (form) {
    form.onsubmit = event => {
      event.preventDefault();
      const [service, name, email, details] = event.target.elements;
      const subject = 'TekPlace Enquiry – ' + service.selectedOptions[0].text;
      const body = `${details.value}\n\nName: ${name.value}\nEmail: ${email.value}`;
      output.textContent = `Opening your email client addressed to ${contactEmail}...`;
      location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };
  }
}

// Contact Page Form Handler
const contactForm = $('#contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const status = $('#form-status');
    if (status) status.style.display = 'block';
    contactForm.reset();
  });
}

// Subtle Scroll Reveal
const revealEls = document.querySelectorAll('.reveal');
if (revealEls.length && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('visible'));
}

// Active Tab Highlighting on Services Page
const subnavLinks = document.querySelectorAll('.subnav-inner a');
const serviceSections = document.querySelectorAll('.service-block[id]');

if (subnavLinks.length && serviceSections.length) {
  const setActiveTab = id => {
    subnavLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
    });
  };

  subnavLinks.forEach(link => {
    link.addEventListener('click', () => {
      const targetId = link.getAttribute('href').slice(1);
      setActiveTab(targetId);
    });
  });

  const tabObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setActiveTab(entry.target.id);
      }
    });
  }, { rootMargin: '-25% 0px -60% 0px' });

  serviceSections.forEach(section => tabObserver.observe(section));
}