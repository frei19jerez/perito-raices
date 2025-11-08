/* =====================================================================
   main.js — Utilidades del sitio del Perito
   - Seguro para AdSense (usar <script defer>)
   - Año del footer, WhatsApp en contacto, banner de cookies, hamburguesa
   ===================================================================== */
(() => {
  'use strict';

  /* ---------- Año actual en el/los footer(s) ---------- */
  const setYear = () => {
    const y = String(new Date().getFullYear());
    document.querySelectorAll('#year').forEach(el => { el.textContent = y; });
  };
  setYear();

  /* ---------- Formulario → WhatsApp ---------- */
  const form = document.getElementById('contactForm');
  if (form) {
    const waBtn = document.getElementById('whatsappLink');
    const RAW_NUMBER = '573143877670'; // número en formato internacional

    const isEmail = s => /^\S+@\S+\.\S+$/.test(String(s || '').trim());

    const buildHref = () => {
      const fd = new FormData(form);
      const nombre   = (fd.get('nombre')   || '').trim();
      const correo   = (fd.get('correo')   || '').trim();
      const telefono = (fd.get('telefono') || '').trim();
      const servicio = (fd.get('servicio') || '').trim() || 'General';
      const mensaje  = (fd.get('mensaje')  || '').trim();

      const texto = encodeURIComponent(
        `Hola, soy ${nombre}. Correo: ${correo}. Tel: ${telefono}. ` +
        `Servicio: ${servicio}. Mensaje: ${mensaje}`
      );
      return `https://wa.me/${RAW_NUMBER}?text=${texto}`;
    };

    const readyToSend = () => {
      const nombre  = (form.nombre?.value || '').trim();
      const correo  = (form.correo?.value || '').trim();
      const mensaje = (form.mensaje?.value || '').trim();
      return Boolean(nombre && isEmail(correo) && mensaje);
    };

    let t;
    const debounce = (fn, ms = 150) => (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(null, args), ms);
    };

    const updateWA = () => {
      if (!waBtn) return;
      waBtn.href = buildHref();
      const ok = readyToSend();
      waBtn.setAttribute('aria-disabled', String(!ok));
      waBtn.style.pointerEvents = ok ? 'auto' : 'none';
      waBtn.style.opacity = ok ? '1' : '0.6';
      waBtn.title = ok ? 'Abrir WhatsApp' : 'Completa nombre, correo válido y mensaje';
    };

    form.addEventListener('input', debounce(updateWA));
    form.addEventListener('change', updateWA);
    updateWA();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!readyToSend()) {
        alert('Por favor completa nombre, correo válido y mensaje.');
        return;
      }
      if (waBtn?.href) {
        const win = window.open(waBtn.href, '_blank', 'noopener,noreferrer');
        if (!win) window.location.href = waBtn.href;
      }
    });
  }

  /* ---------- Aviso de cookies ---------- */
  const cookieBanner = document.getElementById('cookieBanner');
  const acceptCookies = document.getElementById('acceptCookies');

  if (cookieBanner && acceptCookies) {
    if (!localStorage.getItem('cookiesAccepted')) {
      cookieBanner.style.display = 'flex';
      cookieBanner.setAttribute('role', 'dialog');
      cookieBanner.setAttribute('aria-live', 'polite');
    }

    acceptCookies.addEventListener('click', () => {
      localStorage.setItem('cookiesAccepted', 'yes');
      cookieBanner.style.display = 'none';
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && cookieBanner.style.display !== 'none') {
        cookieBanner.style.display = 'none';
      }
    });
  }

  /* ---------- Menú hamburguesa ---------- */
  const menuBtn = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  if (menuBtn && mainNav) {
    const toggleMenu = (force) => {
      const isOpen = typeof force === 'boolean' ? force : !mainNav.classList.contains('open');
      mainNav.classList.toggle('open', isOpen);
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    };

    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation(); // evita cierre inmediato
      toggleMenu();
    });

    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => toggleMenu(false));
    });

    document.addEventListener('click', (e) => {
      if (!mainNav.contains(e.target) && !menuBtn.contains(e.target)) {
        toggleMenu(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') toggleMenu(false);
    });

    const mq = window.matchMedia('(min-width: 769px)');
    const syncMenu = () => toggleMenu(false);
    if (mq.addEventListener) {
      mq.addEventListener('change', syncMenu);
    } else {
      mq.addListener(syncMenu);
    }
  }
})();
