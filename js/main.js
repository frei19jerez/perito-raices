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

    // Validador simple de email
    const isEmail = s => /^\S+@\S+\.\S+$/.test(String(s || '').trim());

    // Construye el enlace WA con datos del formulario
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

    // ¿Formulario listo para enviar?
    const readyToSend = () => {
      const nombre  = (form.nombre?.value || '').trim();
      const correo  = (form.correo?.value || '').trim();
      const mensaje = (form.mensaje?.value || '').trim();
      return Boolean(nombre && isEmail(correo) && mensaje);
    };

    // Debounce simple
    let t;
    const debounce = (fn, ms = 150) => (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(null, args), ms);
    };

    // Actualiza href y estado del botón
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
    updateWA(); // inicial

    // Envío → abrir WhatsApp
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!readyToSend()) {
        alert('Por favor completa nombre, correo válido y mensaje.');
        return;
      }
      if (waBtn?.href) {
        const win = window.open(waBtn.href, '_blank', 'noopener,noreferrer');
        if (!win) window.location.href = waBtn.href; // fallback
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

    // Escape cierra el banner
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
      const open = typeof force === 'boolean' ? force : !mainNav.classList.contains('open');
      mainNav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    };

    menuBtn.addEventListener('click', () => toggleMenu());

    // Cierra al hacer clic en enlace
    mainNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => toggleMenu(false));
    });

    // Cierra al hacer clic fuera
    document.addEventListener('click', (e) => {
      if (!mainNav.contains(e.target) && !menuBtn.contains(e.target)) {
        toggleMenu(false);
      }
    });

    // Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') toggleMenu(false);
    });

    // Sincroniza con escritorio
    const mq = window.matchMedia('(min-width: 769px)');
    const sync = () => toggleMenu(false);
    mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync);
  }
})();

