// Ganti URL berikut dengan Web App URL GAS Anda (akhiran /exec)
const SCRIPT_URL = "https://developers.google.com/apps-script/guides/web";

const form = document.getElementById('contactForm');
const statusEl = document.getElementById('statusMessage');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  statusEl.textContent = 'Mengirim…';

  const fd = new FormData(form);

  try {
    await fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      body: fd,
    });
    form.reset();
    statusEl.textContent = 'Data berhasil dikirim.';
  } catch (err) {
    statusEl.textContent = 'Gagal mengirim: ' + err.message;
  }
});
