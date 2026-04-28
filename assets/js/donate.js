export async function initDonate(config, getLang) {
  const net = config.donate.networks[0];
  if (!net || !config.donate.enabled) return;

  const addrEl = document.getElementById('donate-addr');
  const warningEl = document.getElementById('donate-warning');
  const copyBtn = document.getElementById('donate-copy-btn');
  const explorerLink = document.getElementById('donate-explorer');

  if (addrEl) addrEl.textContent = net.address;
  if (explorerLink && net.explorer) {
    explorerLink.href = net.explorer;
    explorerLink.style.display = '';
  }

  function setWarning() {
    if (!warningEl) return;
    warningEl.textContent = getLang() === 'en' ? net.warning_en : net.warning_ru;
  }
  setWarning();
  document.addEventListener('langchange', setWarning);

  // QR code
  renderQR(net.address);
  document.addEventListener('themechange', () => renderQR(net.address));

  // Copy button
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(net.address);
        copyBtn.classList.add('copied');
        copyBtn.querySelector('[data-copy-text]').textContent =
          getLang() === 'en' ? 'Copied!' : 'Скопировано!';
        setTimeout(() => {
          copyBtn.classList.remove('copied');
          copyBtn.querySelector('[data-copy-text]').textContent =
            getLang() === 'en' ? 'Copy address' : 'Копировать адрес';
        }, 2000);
        showToast(getLang() === 'en' ? 'Address copied' : 'Адрес скопирован');
      } catch {
        // fallback: select text
        if (addrEl) {
          const sel = window.getSelection();
          const range = document.createRange();
          range.selectNodeContents(addrEl);
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }
    });
  }
}

function renderQR(address) {
  const el = document.getElementById('donate-qr');
  if (!el) return;

  // Compute colors from CSS vars
  const style = getComputedStyle(document.documentElement);
  const fg = style.getPropertyValue('--qr-fg').trim() || '#000000';
  const bg = style.getPropertyValue('--qr-bg').trim() || '#ffffff';

  el.innerHTML = '';

  if (typeof QRCode !== 'undefined') {
    try {
      new QRCode(el, {
        text: address,
        width: 134,
        height: 134,
        colorDark: fg,
        colorLight: bg,
        correctLevel: QRCode.CorrectLevel.M
      });
      return;
    } catch (e) {
      console.warn('QRCode lib error:', e);
    }
  }

  // Fallback: SVG placeholder
  el.innerHTML = `
    <svg width="134" height="134" viewBox="0 0 134 134" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="134" height="134" fill="${bg}"/>
      <text x="67" y="72" text-anchor="middle" font-size="10" fill="${fg}" font-family="monospace">QR недоступен</text>
      <text x="67" y="86" text-anchor="middle" font-size="8" fill="#888" font-family="monospace">vendor/qrcode.min.js</text>
    </svg>`;
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}
