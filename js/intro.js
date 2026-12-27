(() => {
  // Karakter asli Rakkomik: Kiko si tokek
  window.kiko = (x, y, s = 1, mood = 0) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#0e2a1b" stroke-width="3" stroke-linejoin="round">
    <path d="M22 30q42 8 30 -20" fill="none" stroke="#0e2a1b" stroke-width="12" stroke-linecap="round"/><path d="M22 30q42 8 30 -20" fill="none" stroke="#22d366" stroke-width="6" stroke-linecap="round"/>
    <ellipse cy="28" rx="24" ry="28" fill="#22d366"/><ellipse cy="34" rx="12" ry="17" fill="#fff3bf"/>
    <ellipse cy="-12" rx="34" ry="26" fill="#22d366"/>
    <circle cx="-19" cy="-32" r="13" fill="#fff"/><circle cx="19" cy="-32" r="13" fill="#fff"/>
    <circle cx="-16" cy="-31" r="4" fill="#0e2a1b"/><circle cx="16" cy="-31" r="4" fill="#0e2a1b"/>
    ${mood ? '<ellipse cy="-4" rx="9" ry="10" fill="#8a1f2d"/>' : '<path d="M-15 -8q15 14 30 0" fill="none"/>'}
    <path d="M-14 55h-10M14 55h10" fill="none" stroke-linecap="round" stroke-width="6"/></g>`;

  const panel = (y, bg, text, inner) => `<g transform="translate(0 ${y})"><rect x="6" y="6" width="188" height="178" fill="${bg}" stroke="#0e2a1b" stroke-width="3"/>${inner}
    <rect x="16" y="16" width="168" height="34" rx="17" fill="#fff" stroke="#0e2a1b" stroke-width="3"/>
    <text x="100" y="38" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="13" fill="#0e2a1b">${text}</text></g>`;
  document.getElementById('reading').innerHTML = `<svg viewBox="0 0 200 960">${
    panel(0, '#bfe9ff', 'Kiko, sudah siang!', kiko(100, 118))}${
    panel(190, '#ffe58a', 'Komikku belum jadi!', kiko(100, 118, 1.1, 1))}${
    panel(380, '#d9f8c4', 'Ambil pena emas!', kiko(70, 122) + '<path d="M128 150l36-70 12 6-36 70-16 10z" fill="#f4b400" stroke="#0e2a1b" stroke-width="3"/>')}${
    panel(570, '#ffd0c2', 'WUSSS... selesai!', '<path d="M100 56l18 36 40-10-22 34 34 28-42 4-4 34-24-30-30 24 4-40-36-12 36-18-14-36 34 18z" fill="#fff" stroke="#0e2a1b" stroke-width="3"/>' + kiko(100, 122, .8))}${
    panel(760, '#e6dcff', 'Bersambung...', kiko(100, 118))}</svg>`;

  const intro = document.getElementById('intro');
  let timers = [], done = null;
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const finish = () => { timers.forEach(clearTimeout); intro.hidden = true; done && done(); done = null; };
  document.getElementById('skip').onclick = finish;

  window.playIntro = cb => {
    done = cb; timers.forEach(clearTimeout); timers = []; intro.hidden = false;
    // salin ulang scene supaya animasi CSS mulai dari awal saat diputar lagi
    intro.querySelectorAll('.scene').forEach(s => { const c = s.cloneNode(true); c.classList.remove('on'); s.replaceWith(c); });
    const phone = document.getElementById('s-phone'), dev = document.getElementById('s-dev'), wel = document.getElementById('s-welcome'), rig = document.getElementById('rig');
    rig.classList.remove('is-off', 'is-boot', 'zoom');
    rig.style.setProperty('--fit', Math.min(1.25, innerWidth / 390, innerHeight / 580));
    phone.classList.add('on');
    at(5000, () => rig.classList.add('is-off'));
    at(6000, () => { rig.classList.remove('is-off'); rig.classList.add('is-boot'); });
    at(7800, () => rig.classList.add('zoom'));
    at(8900, () => { phone.classList.remove('on'); dev.classList.add('on'); });
    at(13200, () => { dev.classList.remove('on'); wel.classList.add('on'); });
    at(16200, finish);
  };
})();
