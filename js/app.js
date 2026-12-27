(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let store = null, fb = null, me = null, month = new Date(), seq = 0, ready = false, toastTimer;
  const toast = m => { $('#toast').textContent = m; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').textContent = '', 3500); };
  const session = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} }, del: k => { try { sessionStorage.removeItem(k); } catch {} } };

  const ava = (u, big) => /^(https:\/\/|data:image\/|assets\/)/.test(u.photo || '')
    ? `<img class="ava ${big ? 'big' : ''}" src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer">`
    : `<span class="ava ${big ? 'big' : ''}">${esc((u.name || '?')[0].toUpperCase())}</span>`;
  const badges = (u, followers = 0) => {
    const b = u.badges || {}, one = (cls, icon, label) => `<span class="bdg ${cls}" title="${label}" role="img" aria-label="${label}"><i class="fa-solid fa-${icon}"></i></span>`;
    return `<span class="badges">${b.blue || followers >= RK.blueAt ? one('', 'check', 'Verified (blue)') : ''}${b.gold ? one('g', 'check', 'Verified (gold)') : ''}${b.dev ? one('d', 'computer', 'Developer') : ''}</span>`;
  };
  const card = c => `<button class="card" data-id="${esc(c.id)}"><img src="${/^data:image\//.test(c.cover) ? esc(c.cover) : 'assets/logo.svg'}" alt=""><b class="notranslate">${esc(c.title)}</b><small>${new Date(c.createdAt).toLocaleDateString(getLang())}</small></button>`;
  const grid = list => list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="empty"><p>${t('empty')}</p><a class="btn gold" href="#studio">${t('create')}</a></div>`;

  async function openComic(c) {
    const dlg = $('#reader');
    try {
      const [pages, author] = await Promise.all([store.pages(c.id), store.user(c.uid)]);
      dlg.innerHTML = `<div class="row"><button class="btn small" data-x>${t('close')}</button>${c.uid === store.uid ? `<button class="btn small" data-del>${t('delete')}</button>` : ''}</div>
        <h2 class="notranslate">${esc(c.title)}</h2>${author ? `<a class="row" href="#u/${esc(c.uid)}" data-author>${ava(author)}<b class="notranslate">@${esc(author.handle)}</b></a>` : ''}
        <p class="notranslate">${esc(c.desc)}</p>${pages.filter(p => /^data:image\//.test(p)).map((p, i) => `<img class="pg" src="${esc(p)}" alt="${i + 1}">`).join('')}`;
      dlg.querySelector('[data-x]').onclick = () => dlg.close();
      dlg.querySelector('[data-author]')?.addEventListener('click', () => dlg.close());
      dlg.querySelector('[data-del]')?.addEventListener('click', async () => { if (!confirm(t('confirmdel'))) return; try { await store.remove(c.id); dlg.close(); render(); } catch { toast(t('fail')); } });
      dlg.showModal();
    } catch (e) { console.error(e); toast(t('fail')); }
  }
  const bindCards = (root, list) => root.querySelectorAll('.card').forEach(b => b.onclick = () => openComic(list.find(c => c.id === b.dataset.id)));

  window.render = async () => {
    if (!store || $('#app').hidden) return;
    const n = ++seq, v = $('#view'), [route, arg] = (location.hash.slice(1) || 'home').split('/');
    $('#side').classList.remove('open');
    document.querySelectorAll('#side nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + route));
    try {
      me = await store.user(store.uid);
      const mine = await store.stats(store.uid);
      $('#mecard').innerHTML = `${ava(me)}<span><span class="notranslate">${esc(me.name)}</span>${badges(me, mine.followers)}<br><small class="notranslate">@${esc(me.handle)}</small></span>`;
      $('.official').innerHTML = `${ava(OFFICIAL)}<span class="notranslate">@rakkomik.id${badges(OFFICIAL)}</span>`;
      if (route === 'studio') return await studio(v, store, toast);
      if (route === 'settings') return settings(v);
      let html, list = [];
      if (route === 'me' || route === 'u') {
        const id = route === 'me' ? store.uid : arg;
        const [u, s, l] = await Promise.all([store.user(id), store.stats(id), store.comics(id)]);
        if (n !== seq) return;
        if (!u) return location.hash = 'home';
        list = l;
        html = `<div class="profile">${ava(u, true)}<div><h1><span class="notranslate">${esc(u.name)}</span>${badges(u, s.followers)}</h1>
          <p class="notranslate">@${esc(u.handle)}</p><p class="notranslate">${esc(u.bio)}</p>
          <p><b>${s.followers.toLocaleString(getLang())}</b> ${t('followers')} &nbsp; <b>${s.following}</b> ${t('following')} &nbsp; <b>${l.length}</b> ${t('comics')}</p>
          ${id !== store.uid ? `<button class="btn green" id="fol">${t(s.followed ? 'unfollow' : 'follow')}</button>` : `<a class="btn" href="#settings">${t('settings')}</a>`}</div></div>
          <h2>${t(id === store.uid ? 'mine' : 'comics')}</h2>${grid(l)}`;
        v.innerHTML = html; bindCards(v, list);
        const f = v.querySelector('#fol');
        if (f) f.onclick = async () => { f.disabled = true; try { await store.follow(id, !s.followed); } catch { toast(t('fail')); } render(); };
        return;
      }
      list = await store.comics(route === 'dates' ? store.uid : null);
      if (n !== seq) return;
      if (route === 'dates') {
        const y = month.getFullYear(), m = month.getMonth();
        const inMonth = list.filter(c => { const d = new Date(c.createdAt); return d.getFullYear() === y && d.getMonth() === m; });
        const days = new Set(inMonth.map(c => new Date(c.createdAt).getDate()));
        const head = [...Array(7)].map((_, i) => `<em>${new Date(2023, 0, 1 + i).toLocaleDateString(getLang(), { weekday: 'narrow' })}</em>`).join('');
        v.innerHTML = `<h2>${t('dates')}</h2><div class="row"><button class="btn small" data-mo="-1" aria-label="Previous month">‹</button><b>${month.toLocaleDateString(getLang(), { month: 'long', year: 'numeric' })}</b><button class="btn small" data-mo="1" aria-label="Next month">›</button></div>
          <div class="cal">${head}${'<i></i>'.repeat(new Date(y, m, 1).getDay())}${[...Array(new Date(y, m + 1, 0).getDate())].map((_, i) => `<span class="${days.has(i + 1) ? 'has' : ''}">${i + 1}</span>`).join('')}</div>${grid(inMonth)}`;
        v.querySelectorAll('[data-mo]').forEach(b => b.onclick = () => { month = new Date(y, m + +b.dataset.mo, 1); render(); });
      } else if (route === 'explore') {
        v.innerHTML = `<h2>${t('explore')}</h2><input type="search" id="q" placeholder="${t('search')}" aria-label="${t('search')}"><h2 class="notranslate">@rakkomik.id</h2><a class="btn" href="#u/official">${t('profile')}</a><h2>${t('latest')}</h2><div id="res">${grid(list)}</div>`;
        v.querySelector('#q').oninput = e => { const r = v.querySelector('#res'); r.innerHTML = grid(list.filter(c => c.title.toLowerCase().includes(e.target.value.toLowerCase()))); bindCards(r, list); };
      } else {
        v.innerHTML = `<div class="hero"><h1>${t('hero')}</h1><div class="actions"><a class="btn" href="#explore">${t('read')}</a><a class="btn green" href="#studio">${t('draw')}</a></div></div><h2>${t('latest')}</h2>${grid(list)}`;
      }
      bindCards(v, list);
    } catch (e) { console.error(e); v.innerHTML = `<div class="empty">${t('fail')}</div>`; }
  };

  function settings(v) {
    let photo = me.photo;
    v.innerHTML = `<h2>${t('settings')}</h2><form class="panel">
      <div class="row">${ava(me, true)}<label>${t('photo')}<br><input type="file" id="ph" accept="image/*"></label></div>
      <label>${t('name')}<input type="text" id="nm" maxlength="50" required></label>
      <label>${t('username')}<input type="text" id="hd" maxlength="30" required></label>
      <label>${t('bio')}<textarea id="bio" maxlength="160" rows="3"></textarea></label>
      <label>${t('language')}<select class="langsel notranslate"></select></label>
      <button class="btn green">${t('save')}</button></form>
      <div class="row" style="margin-top:20px"><button class="btn" id="rp">${t('replay')}</button><button class="btn dark" id="out">${t('logout')}</button></div>`;
    applyLang();
    v.querySelector('#nm').value = me.name; v.querySelector('#hd').value = me.handle; v.querySelector('#bio').value = me.bio || '';
    v.querySelector('#ph').onchange = async e => { try { photo = await shrink(await readFile(e.target.files[0]), 240); v.querySelector('.row .ava').outerHTML = ava({ ...me, photo }, true); } catch { toast(t('fail')); } };
    v.querySelector('form').onsubmit = async e => {
      e.preventDefault();
      const handle = v.querySelector('#hd').value.trim().toLowerCase();
      if (!/^[a-z0-9._]{3,30}$/.test(handle)) return toast(t('badname'));
      if (handle === 'rakkomik.id') return toast(t('taken'));
      try { await store.saveUser({ name: v.querySelector('#nm').value.trim() || me.name, handle, bio: v.querySelector('#bio').value.trim(), photo: photo || '' }); toast(t('saved')); render(); }
      catch (err) { console.error(err); toast(t(err.message === 'taken' ? 'taken' : 'fail')); }
    };
    v.querySelector('#rp').onclick = () => playIntro();
    v.querySelector('#out').onclick = async () => { if (store.uid === 'guest') { session.del('rk-guest'); store = null; show(); } else await fb.logout(); location.hash = ''; };
  }

  function show() {
    if (!ready) return;
    $('#login').hidden = !!store; $('#app').hidden = !store;
    applyLang(); render();
  }
  const guest = () => { session.set('rk-guest', '1'); store = LocalStore(); show(); };

  const msg = m => $('#login-msg').textContent = m;
  const firebaseReady = loadFirebase().then(async f => {
    fb = f;
    // token TikTok hanya diterima kalau login memang dimulai dari tab ini
    const m = location.hash.match(/^#tiktok_token=(.+)$/);
    if (m) { history.replaceState(null, '', location.pathname); if (session.get('rk-tiktok')) { session.del('rk-tiktok'); await f.token(m[1]).catch(() => msg(t('fail'))); } }
    f.onUser(s => { if (s) store = s; else if (store?.uid !== 'guest') store = null; show(); }, );
    return f;
  }).catch(e => { console.error(e); return null; });

  document.querySelectorAll('[data-login]').forEach(b => b.onclick = async () => {
    const kind = b.dataset.login; msg('');
    if (kind === 'guest') return guest();
    if (kind === 'tiktok') {
      if (!RK.tiktokReady) return msg(t('tiktokoff'));
      session.set('rk-tiktok', '1'); return location.href = '/auth/tiktok/start';
    }
    if (!fb) return msg(t('fail'));
    try { await fb.login(kind); }
    catch (e) { console.error(e); msg(`${t('fail')} (${e.code || e.message})`); }
  });

  $('#menu').onclick = () => $('#side').classList.toggle('open');
  addEventListener('hashchange', render);

  const begin = () => { ready = true; if (!store && session.get('rk-guest')) store = LocalStore(); show(); };
  applyLang();
  if (session.get('rk-skip') || location.hash.startsWith('#tiktok_token')) { session.del('rk-skip'); document.getElementById('intro').hidden = true; begin(); }
  else playIntro(begin);
})();
