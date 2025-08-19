// Año actual en footer
document.querySelectorAll('#year')
  .forEach(n => n.textContent = new Date().getFullYear());

// ---- Formulario → WhatsApp ----
const form = document.getElementById('contactForm');
if (form) {
  const waBtn = document.getElementById('whatsappLink');
  const numero = '573206780200'; // +57 320 678 0200 (formato internacional sin +)

  // Genera el enlace a WhatsApp con los datos del formulario
  const updateWA = () => {
    const fd = new FormData(form);
    const nombre   = (fd.get('nombre')   || '').toString().trim();
    const correo   = (fd.get('correo')   || '').toString().trim();
    const telefono = (fd.get('telefono') || '').toString().trim();
    const servicio = (fd.get('servicio') || '').toString().trim();
    const mensaje  = (fd.get('mensaje')  || '').toString().trim();

    const texto = encodeURIComponent(
      `Hola, soy ${nombre}. Correo: ${correo}. Tel: ${telefono}. ` +
      `Servicio: ${servicio}. Mensaje: ${mensaje}`
    );

    if (waBtn) waBtn.href = `https://wa.me/${numero}?text=${texto}`;
  };

  // Actualiza enlace en vivo
  form.addEventListener('input', updateWA);
  updateWA();

  // Enviar → abrir WhatsApp
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nombre  = form.nombre.value.trim();
    const correo  = form.correo.value.trim();
    const mensaje = form.mensaje.value.trim();

    if (!nombre || !correo || !mensaje) {
      alert('Por favor completa los campos requeridos.');
      return;
    }

    if (waBtn && waBtn.href) {
      // si el navegador bloquea popups, usa redirect como fallback
      const opened = window.open(waBtn.href, '_blank');
      if (!opened) window.location.href = waBtn.href;
    } else {
      alert('No se pudo generar el mensaje de WhatsApp.');
    }
  });
}

// ---- Aviso de cookies (fuera del submit) ----
const cookieBanner = document.getElementById('cookieBanner');
const acceptCookies = document.getElementById('acceptCookies');

if (cookieBanner && acceptCookies) {
  if (!localStorage.getItem('cookiesAccepted')) {
    cookieBanner.style.display = 'flex';
  }
  acceptCookies.addEventListener('click', () => {
    localStorage.setItem('cookiesAccepted', 'yes');
    cookieBanner.style.display = 'none';
  });
}
