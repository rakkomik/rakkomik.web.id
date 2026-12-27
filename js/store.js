// Dua penyimpanan dengan fungsi yang sama: Firebase (login asli) dan lokal (mode tamu)
(() => {
  const OFFICIAL = { uid: 'official', name: 'Rakkomik', handle: 'rakkomik.id', bio: 'Akun resmi Rakkomik.web.id', photo: 'assets/logo.svg', badges: { blue: true, gold: true, dev: true } };
  window.OFFICIAL = OFFICIAL;

  /* ---------- lokal (IndexedDB) ---------- */
  let idb;
  const open = () => idb ||= new Promise((ok, no) => { const r = indexedDB.open('rakkomik', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const tx = async (mode, fn) => { const db = await open(); return new Promise((ok, no) => { const t = db.transaction('kv', mode), r = fn(t.objectStore('kv')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); };
  const get = k => tx('readonly', s => s.get(k)), put = (k, v) => tx('readwrite', s => s.put(v, k)), del = k => tx('readwrite', s => s.delete(k));
  window.kv = { get, put };

  window.LocalStore = () => ({
    uid: 'guest',
    async user(uid) {
      if (uid === 'official') return OFFICIAL;
      return (await get('me')) || { uid: 'guest', name: 'Tamu', handle: 'tamu', bio: '', photo: '' };
    },
    async saveUser(d) { await put('me', { ...await this.user('guest'), ...d }); },
    async stats(uid) {
      const f = (await get('follow')) || false;
      return uid === 'official' ? { followers: f ? 1 : 0, following: 0, followed: f } : { followers: 0, following: f ? 1 : 0, followed: false };
    },
    async follow(uid, on) { await put('follow', on); },
    async comics(uid) { const l = (await get('comics')) || []; return uid ? l.filter(c => c.uid === uid) : l; },
    async publish(meta, pages) {
      const id = 'l' + Date.now();
      await put('p:' + id, pages);
      await put('comics', [{ ...meta, id, uid: 'guest', createdAt: Date.now() }, ...await this.comics()]);
    },
    async pages(id) { return (await get('p:' + id)) || []; },
    async remove(id) { await put('comics', (await this.comics()).filter(c => c.id !== id)); await del('p:' + id); }
  });

  /* ---------- Firebase ---------- */
  window.loadFirebase = async () => {
    const [A, U, F] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(RK.sdk + 'firebase-' + n + '.js')));
    const app = A.initializeApp(RK.firebase), auth = U.getAuth(app), db = F.getFirestore(app);
    if (location.protocol === 'https:') import(RK.sdk + 'firebase-analytics.js').then(m => m.getAnalytics(app)).catch(() => {});
    const d = (...p) => F.doc(db, ...p), c = (...p) => F.collection(db, ...p);
    const count = async q => (await F.getCountFromServer(q)).data().count;

    const store = uid => ({
      uid,
      async user(id) {
        if (id === 'official') return OFFICIAL;
        const [u, b] = await Promise.all([F.getDoc(d('users', id)), F.getDoc(d('badges', id))]);
        return u.exists() ? { ...u.data(), uid: id, badges: b.data() || {} } : null;
      },
      async saveUser(data) {
        const ref = d('users', uid);
        await F.runTransaction(db, async t => {
          const old = (await t.get(ref)).data() || {};
          if (data.handle && data.handle !== old.handle) {
            const h = d('handles', data.handle);
            if ((await t.get(h)).exists()) throw new Error('taken');
            t.set(h, { uid });
            if (old.handle) t.delete(d('handles', old.handle));
          }
          t.set(ref, data, { merge: true });
        });
      },
      async stats(id) {
        const [followers, following, me] = await Promise.all([
          count(c('users', id, 'followers')), count(c('users', id, 'following')), F.getDoc(d('users', id, 'followers', uid))]);
        return { followers, following, followed: me.exists() };
      },
      async follow(id, on) {
        const b = F.writeBatch(db), a = d('users', id, 'followers', uid), z = d('users', uid, 'following', id);
        if (on) { b.set(a, { at: Date.now() }); b.set(z, { at: Date.now() }); } else { b.delete(a); b.delete(z); }
        await b.commit();
      },
      async comics(id) {
        const q = id ? F.query(c('comics'), F.where('uid', '==', id)) : F.query(c('comics'), F.orderBy('createdAt', 'desc'), F.limit(60));
        return (await F.getDocs(q)).docs.map(x => ({ ...x.data(), id: x.id })).sort((a, b) => b.createdAt - a.createdAt);
      },
      async publish(meta, pages) {
        const ref = d(c('comics').path, F.doc(c('comics')).id);
        // halaman ditulis satu per satu agar tidak melewati batas ukuran request
        await F.setDoc(ref, { ...meta, uid, createdAt: Date.now() });
        try { for (let i = 0; i < pages.length; i++) await F.setDoc(d('comics', ref.id, 'pages', String(i)), { img: pages[i], n: i }); }
        catch (e) { await this.remove(ref.id).catch(() => {}); throw e; }
      },
      async pages(id) { return (await F.getDocs(F.query(c('comics', id, 'pages'), F.orderBy('n')))).docs.map(x => x.data().img); },
      async remove(id) {
        for (const p of (await F.getDocs(c('comics', id, 'pages'))).docs) await F.deleteDoc(p.ref);
        await F.deleteDoc(d('comics', id));
      }
    });

    return {
      onUser: cb => U.onAuthStateChanged(auth, async u => {
        if (!u) return cb(null);
        const s = store(u.uid);
        if (!await s.user(u.uid)) {
          const base = { name: (u.displayName || 'Komikus').slice(0, 50), handle: 'komikus_' + u.uid.slice(0, 10).toLowerCase(), bio: '', photo: u.photoURL || '' };
          await s.saveUser(base);
        }
        cb(s);
      }),
      login: kind => U.signInWithPopup(auth, kind === 'google' ? new U.GoogleAuthProvider() : new U.GithubAuthProvider()),
      token: tk => U.signInWithCustomToken(auth, tk),
      logout: () => U.signOut(auth)
    };
  };
})();
