import { showToast, buildWhatsAppUrl, escapeHtml } from './main.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateField(input) {
  const name = input.name;
  const value = input.value.trim();
  let errorMessage = '';

  if (name === 'nombre') {
    if (!value) {
      errorMessage = 'El nombre completo es obligatorio.';
    } else if (value.length < 2) {
      errorMessage = 'Ingresa al menos 2 caracteres.';
    }
  } else if (name === 'correo') {
    if (!value) {
      errorMessage = 'El correo electrónico es obligatorio.';
    } else if (!EMAIL_REGEX.test(value)) {
      errorMessage = 'Ingresa un correo electrónico con formato válido (ej. nombre@dominio.com).';
    }
  } else if (name === 'asunto') {
    if (!value) {
      errorMessage = 'El asunto es obligatorio.';
    } else if (value.length < 4) {
      errorMessage = 'El asunto debe tener al menos 4 caracteres.';
    }
  } else if (name === 'mensaje') {
    if (!value) {
      errorMessage = 'Escribe tu mensaje o consulta.';
    } else if (value.length < 12) {
      errorMessage = 'El mensaje debe contener al menos 12 caracteres.';
    }
  }

  const errorEl = document.getElementById(`error-${name}`);
  input.classList.toggle('is-invalid', Boolean(errorMessage));
  input.setAttribute('aria-invalid', errorMessage ? 'true' : 'false');
  if (errorEl) {
    errorEl.textContent = errorMessage;
  }

  return !errorMessage;
}

function initWhatsAppQuickBox() {
  const quickInput = document.getElementById('wa-quick-message');
  const quickLink = document.getElementById('wa-quick-send');
  if (!quickLink) return;

  const updateHref = () => {
    const customMsg = quickInput ? quickInput.value.trim() : '';
    const message =
      customMsg || 'Hola GeekNew, me gustaría recibir asesoría sobre un producto.';
    quickLink.href = buildWhatsAppUrl(message);
  };

  updateHref();
  if (quickInput) {
    quickInput.addEventListener('input', updateHref);
  }
}

function initContactPage() {
  initWhatsAppQuickBox();

  const form = document.getElementById('contact-form');
  const confirmationBox = document.getElementById('contact-confirmation');
  const resetBtn = document.getElementById('contact-new-btn');
  const waConfirmLink = document.getElementById('contact-wa-link');
  if (!form) return;

  const fields = Array.from(form.querySelectorAll('input, textarea'));

  fields.forEach((field) => {
    field.addEventListener('blur', () => {
      if (field.value.trim() !== '' || field.classList.contains('is-invalid')) {
        validateField(field);
      }
    });

    field.addEventListener('input', () => {
      if (field.classList.contains('is-invalid')) {
        validateField(field);
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    let allValid = true;
    let firstInvalid = null;

    fields.forEach((field) => {
      const valid = validateField(field);
      if (!valid) {
        allValid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    if (!allValid) {
      showToast('Revisa los campos marcados antes de enviar.', 'error');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const formData = new FormData(form);
    const nombre = String(formData.get('nombre') || '').trim();
    const correo = String(formData.get('correo') || '').trim();
    const asunto = String(formData.get('asunto') || '').trim();
    const mensaje = String(formData.get('mensaje') || '').trim();
    const ticketId = `GN-${Math.floor(10000 + Math.random() * 90000)}`;

    if (confirmationBox) {
      const summaryEl = document.getElementById('contact-confirmation-text');
      if (summaryEl) {
        summaryEl.innerHTML = `Gracias, <strong>${escapeHtml(nombre)}</strong>. Recibimos tu consulta sobre <em>"${escapeHtml(asunto)}"</em> (referencia <span class="tabular-nums">${ticketId}</span>). Te responderemos a <strong>${escapeHtml(correo)}</strong> en menos de 24 horas hábiles.`;
      }
      if (waConfirmLink) {
        waConfirmLink.href = buildWhatsAppUrl(
          `Hola GeekNew, soy ${nombre} (${correo}). Referencia ${ticketId} — ${asunto}: ${mensaje}`
        );
      }
      confirmationBox.hidden = false;
      form.hidden = true;
    }

    form.reset();
    fields.forEach((field) => {
      field.classList.remove('is-invalid');
      field.setAttribute('aria-invalid', 'false');
      const errorEl = document.getElementById(`error-${field.name}`);
      if (errorEl) errorEl.textContent = '';
    });

    showToast('Mensaje enviado correctamente.', 'success');
  });

  if (resetBtn && confirmationBox) {
    resetBtn.addEventListener('click', () => {
      confirmationBox.hidden = true;
      form.hidden = false;
      const firstInput = form.querySelector('input');
      if (firstInput) firstInput.focus();
    });
  }
}

document.addEventListener('DOMContentLoaded', initContactPage);
