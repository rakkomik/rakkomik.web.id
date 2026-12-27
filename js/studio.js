(() => {
  const W = 800, H = 1100;
  const blank = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); return c.toDataURL('image/webp', .9); };
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  // perkecil gambar supaya muat di Firestore (maks. 1 MB per dokumen)
  window.shrink = async (src, max = 1100) => {
    const i = await load(src), k = Math.min(1, max / Math.max(i.width, i.height));
    const c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height);
    let q = .88, out = c.toDataURL('image/jpeg', q);
    while (out.length > 800000 && q > .2) out = c.toDataURL('image/jpeg', q -= .1);
    return out;
  };
  window.readFile = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });

  let mode = 'draw', pages = [blank()], cur = 0, uploads = [], info = { title: '', desc: '' }, owner = null;
  let tool = 'brush', color = '#0e2a1b', size = 7, undo = [], redo = [];
  const tools = [['brush', 'paintbrush', 'Brush'], ['eraser', 'eraser', 'Eraser'], ['line', 'slash', 'Line'], ['rect', 'square', 'Panel'], ['oval', 'circle', 'Oval'], ['balloon', 'comment', 'Speech bubble'], ['text', 'font', 'Text'], ['kiko', 'dragon', 'Kiko'], ['boom', 'burst', 'Boom']];
  const btn = (a, icon, label) => `<button class="btn" data-a="${a}" title="${label}" aria-label="${label}"><i class="fa-solid fa-${icon}"></i></button>`;

  window.studio = async (view, store, toast) => {
    if (owner !== store.uid) { // jangan campur draf antar akun
      owner = store.uid;
      const d = await kv.get('draft:' + owner).catch(() => null);
      pages = d?.pages || [blank()]; info = d?.info || { title: '', desc: '' }; cur = 0; uploads = []; undo = []; redo = [];
    }
    const save = () => kv.put('draft:' + owner, { pages, info }).catch(() => {});
    view.innerHTML = `
      <div class="tabs"><button class="btn ${mode === 'draw' ? 'on' : ''}" data-m="draw">${t('draw')}</button><button class="btn ${mode === 'up' ? 'on' : ''}" data-m="up">${t('upload')}</button></div>
      <div class="studio">
        ${mode === 'draw' ? `<div class="tools">
          <div class="row">${tools.map(x => btn(...x)).join('')}</div>
          <div class="row"><input type="color" id="color" value="${color}" aria-label="Color"><input type="range" id="size" min="1" max="60" value="${size}" aria-label="Size"></div>
          <div class="row">${btn('undo', 'rotate-left', t('undo'))}${btn('redo', 'rotate-right', t('redo'))}${btn('layout', 'table-cells-large', 'Layout')}${btn('img', 'image', t('upload'))}${btn('fill', 'fill-drip', 'Background')}${btn('clear', 'trash', t('clear'))}${btn('down', 'download', t('download'))}</div>
          <input type="file" id="imp" accept="image/*" hidden>
          <div class="thumbs" id="pg"></div>
          <button class="btn small" data-a="add">${t('addpage')}</button><button class="btn small" data-a="del">${t('delpage')}</button>
        </div><canvas id="page" width="${W}" height="${H}"></canvas>`
        : `<div class="panel"><input type="file" id="files" accept="image/*" multiple><div class="thumbs" id="up"></div></div>`}
        <div class="panel" style="width:260px">
          <input type="text" id="title" maxlength="80" placeholder="${t('title')}" aria-label="${t('title')}">
          <textarea id="desc" rows="3" maxlength="300" placeholder="${t('desc')}" aria-label="${t('desc')}"></textarea>
          <button class="btn gold" id="pub">${t('publish')}</button>
        </div>
      </div>`;
    const $ = s => view.querySelector(s);
    $('#title').value = info.title; $('#desc').value = info.desc;
    $('#title').oninput = e => { info.title = e.target.value; save(); };
    $('#desc').oninput = e => { info.desc = e.target.value; save(); };
    view.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; studio(view, store, toast); });
    $('#pub').onclick = async e => {
      const list = mode === 'draw' ? pages : uploads;
      if (!info.title.trim()) return toast(t('needtitle'));
      if (!list.length) return toast(t('needpage'));
      e.target.disabled = true;
      try {
        const out = []; for (const p of list) out.push(await shrink(p));
        await store.publish({ title: info.title.trim(), desc: info.desc.trim(), cover: await shrink(out[0], 420), count: out.length }, out);
        pages = [blank()]; uploads = []; info = { title: '', desc: '' }; cur = 0; undo = []; redo = []; save();
        toast(t('published')); location.hash = 'me';
      } catch (err) { console.error(err); toast(t('fail')); e.target.disabled = false; }
    };

    if (mode === 'up') {
      const show = () => {
        $('#up').innerHTML = uploads.map((s, i) => `<figure><img src="${s}" alt="${i + 1}"><button data-i="${i}" data-d="-1" aria-label="Move left">‹</button> <button data-i="${i}" data-d="1" aria-label="Move right">›</button> <button data-i="${i}" data-d="0" aria-label="${t('delete')}">×</button></figure>`).join('');
        $('#up').querySelectorAll('button').forEach(b => b.onclick = () => {
          const i = +b.dataset.i, d = +b.dataset.d;
          if (!d) uploads.splice(i, 1); else if (uploads[i + d]) [uploads[i], uploads[i + d]] = [uploads[i + d], uploads[i]];
          show();
        });
      };
      $('#files').onchange = async e => { for (const f of e.target.files) { try { uploads.push(await shrink(await readFile(f))); } catch { toast(t('fail')); } } e.target.value = ''; show(); };
      return show();
    }

    const cv = $('#page'), g = cv.getContext('2d', { willReadFrequently: true });
    const paint = async src => { const i = await load(src); g.clearRect(0, 0, W, H); g.drawImage(i, 0, 0, W, H); };
    const thumbs = () => {
      $('#pg').innerHTML = pages.map((p, i) => `<figure class="${i === cur ? 'on' : ''}" data-i="${i}"><img src="${p}" alt="${i + 1}"></figure>`).join('');
      $('#pg').querySelectorAll('figure').forEach(f => f.onclick = () => { cur = +f.dataset.i; undo = []; redo = []; paint(pages[cur]); thumbs(); });
    };
    const commit = () => { pages[cur] = cv.toDataURL('image/webp', .9); thumbs(); save(); };
    const mark = () => { undo.push(pages[cur]); if (undo.length > 25) undo.shift(); redo = []; };
    const style = () => { g.strokeStyle = g.fillStyle = color; g.lineWidth = size; g.lineCap = g.lineJoin = 'round'; };
    const pick = () => view.querySelectorAll('.tools [data-a]').forEach(b => b.classList.toggle('on', b.dataset.a === tool));

    function stamp(x, y, str) {
      const fs = 18 + size * 2;
      g.font = `900 ${fs}px Nunito, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const lines = []; let line = '';
      for (const w of str.split(/\s+/)) { const n = line ? line + ' ' + w : w; if (g.measureText(n).width > 320 && line) { lines.push(line); line = w; } else line = n; }
      lines.push(line);
      if (tool === 'balloon') {
        const w = Math.max(...lines.map(l => g.measureText(l).width)) + 70, h = lines.length * fs * 1.2 + 50;
        g.fillStyle = '#fff'; g.strokeStyle = '#0e2a1b'; g.lineWidth = 5;
        g.beginPath(); g.moveTo(x - 20, y + h / 2 - 8); g.lineTo(x - 40, y + h / 2 + 40); g.lineTo(x + 25, y + h / 2 - 8); g.fill(); g.stroke();
        g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, Math.min(46, h / 2)); g.fill(); g.stroke();
        g.fillRect(x - 17, y + h / 2 - 5, 38, 7);
        g.fillStyle = '#0e2a1b';
      }
      lines.forEach((l, i) => g.fillText(l, x, y + (i - (lines.length - 1) / 2) * fs * 1.2));
    }

    let start, snap;
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    cv.onpointerdown = async e => {
      const [x, y] = pos(e); style();
      if (tool === 'text' || tool === 'balloon') { const s = prompt(t('desc')); if (s) { mark(); style(); stamp(x, y, s); commit(); } return; }
      if (tool === 'kiko' || tool === 'boom') {
        mark();
        const k = 1 + size / 12;
        const svg = tool === 'kiko' ? kiko(80, 80) : '<path d="M80 5l18 40 45-18-22 42 35 22-42 8 6 48-34-32-32 40-3-48-46 8 34-32L8 55l45 5z" fill="#f4b400" stroke="#0e2a1b" stroke-width="5"/>';
        const i = await load('data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">${svg}</svg>`));
        g.drawImage(i, x - 80 * k, y - 80 * k, 160 * k, 160 * k); return commit();
      }
      mark(); cv.setPointerCapture(e.pointerId); start = [x, y]; snap = g.getImageData(0, 0, W, H);
      if (tool === 'eraser') g.strokeStyle = '#fff';
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + .1, y); if (tool === 'brush' || tool === 'eraser') g.stroke();
    };
    cv.onpointermove = e => {
      if (!start) return;
      const [x, y] = pos(e), [a, b] = start;
      if (tool === 'brush' || tool === 'eraser') { g.lineTo(x, y); g.stroke(); return; }
      g.putImageData(snap, 0, 0); g.beginPath();
      if (tool === 'line') { g.moveTo(a, b); g.lineTo(x, y); }
      if (tool === 'rect') g.rect(a, b, x - a, y - b);
      if (tool === 'oval') g.ellipse((a + x) / 2, (b + y) / 2, Math.abs(x - a) / 2, Math.abs(y - b) / 2, 0, 0, 7);
      g.stroke();
    };
    cv.onpointerup = cv.onpointercancel = () => { if (start) { start = null; commit(); } };

    let layout = 0;
    view.querySelectorAll('.tools [data-a]').forEach(el => el.onclick = async () => {
      const a = el.dataset.a;
      if (tools.some(x => x[0] === a)) { tool = a; return pick(); }
      if (a === 'undo' && undo.length) { redo.push(pages[cur]); pages[cur] = undo.pop(); await paint(pages[cur]); thumbs(); save(); }
      if (a === 'redo' && redo.length) { undo.push(pages[cur]); pages[cur] = redo.pop(); await paint(pages[cur]); thumbs(); save(); }
      if (a === 'clear' || a === 'fill') { mark(); g.fillStyle = a === 'fill' ? color : '#fff'; g.fillRect(0, 0, W, H); commit(); }
      if (a === 'layout') {
        const sets = [[[30, 30, 740, 340], [30, 390, 360, 340], [410, 390, 360, 340], [30, 750, 740, 320]], [[30, 30, 360, 510], [410, 30, 360, 510], [30, 560, 360, 510], [410, 560, 360, 510]], [[30, 30, 740, 340], [30, 390, 740, 330], [30, 740, 740, 330]]];
        mark(); g.strokeStyle = '#0e2a1b'; g.lineWidth = 7; g.lineJoin = 'miter'; sets[layout++ % 3].forEach(r => g.strokeRect(...r)); commit();
      }
      if (a === 'img') $('#imp').click();
      if (a === 'down') { const l = document.createElement('a'); l.href = cv.toDataURL('image/png'); l.download = `rakkomik-${cur + 1}.png`; l.click(); }
      if (a === 'add' && pages.length < 30) { pages.splice(++cur, 0, blank()); undo = []; redo = []; await paint(pages[cur]); thumbs(); save(); }
      if (a === 'del') { pages.splice(cur, 1); if (!pages.length) pages = [blank()]; cur = Math.min(cur, pages.length - 1); undo = []; redo = []; await paint(pages[cur]); thumbs(); save(); }
    });
    $('#imp').onchange = async e => {
      if (!e.target.files[0]) return;
      const i = await load(await readFile(e.target.files[0])), k = Math.min(1, W / i.width, H / i.height);
      mark(); g.drawImage(i, (W - i.width * k) / 2, (H - i.height * k) / 2, i.width * k, i.height * k); commit(); e.target.value = '';
    };
    $('#color').oninput = e => color = e.target.value;
    $('#size').oninput = e => size = +e.target.value;
    await paint(pages[cur]); thumbs(); pick();
  };
})();
