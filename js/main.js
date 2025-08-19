/* =====================================================================
   main.js — Utilidades del sitio del Perito
   - Seguro para AdSense (no bloquea render; usar <script defer>)
   - Año del footer, WhatsApp en contacto, banner de cookies
   ===================================================================== */
(() => {
  'use strict';

  /* ---------- Año actual en el/los footer(s) ---------- */
  const setYear = () => {
    const y = String(new Date().getFullYear());
    document.querySelectorAll('#year').forEach(el => { el.textContent = y; });
  };
  setYear();

  /* ---------- Formulario → WhatsApp (si existe en la página) ---------- */
  const form = document.getElementById('contactForm');
  if (form) {
    const waBtn = document.getElementById('whatsappLink');
    const RAW_NUMBER = '573143877670'; // +57 + número, solo dígitos

    // Validador simple de email
    const isEmail = s => /^\S+@\S+\.\S+$/.test(String(s || '').trim());

    // Construye el enlace WA con los datos del formulario
    const buildHref = () => {
      const fd = new FormData(form);
      const nombre   = (fd.get('nombre')   || '').toString().trim();
      const correo   = (fd.get('correo')   || '').toString().trim();
      const telefono = (fd.get('telefono') || '').toString().trim();
      const servicio = (fd.get('servicio') || '').toString().trim() || 'General';
      const mensaje  = (fd.get('mensaje')  || '').toString().trim();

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

    // Debounce liviano para no recalcular en cada tecla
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
    updateWA(); // estado inicial

    // Envío → abrir WhatsApp (con fallback si bloquean popups)
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!readyToSend()) {
        alert('Por favor completa nombre, correo válido y mensaje.');
        return;
      }
      if (waBtn && waBtn.href) {
        const win = window.open(waBtn.href, '_blank', 'noopener,noreferrer');
        if (!win) window.location.href = waBtn.href;
      } else {
        alert('No se pudo generar el mensaje de WhatsApp.');
      }
    });
  }

  /* ---------- Aviso de cookies (simple, respetuoso con AdSense) ---------- */
  const cookieBanner = document.getElementById('cookieBanner');
  const acceptCookies = document.getElementById('acceptCookies');

  if (cookieBanner && acceptCookies) {
    // Mostrar solo si no se aceptó antes
    if (!localStorage.getItem('cookiesAccepted')) {
      cookieBanner.style.display = 'flex';
      cookieBanner.setAttribute('role', 'dialog');
      cookieBanner.setAttribute('aria-live', 'polite');
    }

    // Aceptar
    acceptCookies.addEventListener('click', () => {
      localStorage.setItem('cookiesAccepted', 'yes');
      cookieBanner.style.display = 'none';
    });

    // Cerrar con Escape (accesibilidad)
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && cookieBanner.style.display !== 'none') {
        cookieBanner.style.display = 'none';
      }
    });
  }
})();
