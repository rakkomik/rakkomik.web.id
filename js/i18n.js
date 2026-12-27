(() => {
  const keys = 'tagline signin google github tiktok guest home profile explore dates create settings hero read draw latest empty followers following follow unfollow comics search upload title desc publish published save saved logout name username bio photo replay language mine download addpage delpage clear undo redo delete close needtitle needpage tiktokoff fail taken badname confirmdel'.split(' ');
  const raw = {
    en: "Read, draw and publish your own comics.|Sign in|Continue with Google|Continue with GitHub|Continue with TikTok|Try without an account|Home|Profile|Explore|My post dates|Create comic|Account settings|Your comic belongs on this shelf|Start reading|Start drawing|Newest comics|No comics yet. Be the first to publish one.|Followers|Following|Follow|Unfollow|Comics|Search titles|Upload images|Title|Description|Publish|Published|Save|Saved|Sign out|Display name|Username|Bio|Change photo|Replay intro|Language|My comics|Download page|Add page|Delete page|Clear page|Undo|Redo|Delete|Close|Add a title first.|Add at least one page.|TikTok login is not active yet. Use Google or GitHub.|That did not work. Check your connection and try again.|That username is taken.|Use 3-30 letters, numbers, dots or underscores.|Delete this comic?",
    id: "Baca, gambar, dan terbitkan komikmu sendiri.|Masuk|Lanjut dengan Google|Lanjut dengan GitHub|Lanjut dengan TikTok|Coba tanpa akun|Beranda|Profil|Jelajahi|Tanggal posting saya|Buat komik|Pengaturan akun|Komikmu pantas ada di rak ini|Mulai baca|Mulai gambar|Komik terbaru|Belum ada komik. Jadilah yang pertama.|Pengikut|Mengikuti|Ikuti|Berhenti mengikuti|Komik|Cari judul|Unggah gambar|Judul|Deskripsi|Terbitkan|Sudah terbit|Simpan|Tersimpan|Keluar|Nama|Username|Bio|Ganti foto|Putar ulang intro|Bahasa|Komik saya|Unduh halaman|Tambah halaman|Hapus halaman|Bersihkan|Urungkan|Ulangi|Hapus|Tutup|Isi judul dulu.|Tambahkan minimal satu halaman.|Login TikTok belum aktif. Pakai Google atau GitHub.|Gagal. Cek koneksi lalu coba lagi.|Username sudah dipakai.|Pakai 3-30 huruf, angka, titik, atau garis bawah.|Hapus komik ini?",
    ms: "Baca, lukis dan terbitkan komik anda.|Log masuk|Teruskan dengan Google|Teruskan dengan GitHub|Teruskan dengan TikTok|Cuba tanpa akaun|Utama|Profil|Teroka|Tarikh siaran saya|Cipta komik|Tetapan akaun|Komik anda layak di rak ini|Mula baca|Mula lukis|Komik terbaharu|Belum ada komik. Jadilah yang pertama.|Pengikut|Mengikuti|Ikut|Berhenti ikut|Komik|Cari tajuk|Muat naik imej|Tajuk|Penerangan|Terbitkan|Diterbitkan|Simpan|Disimpan|Log keluar|Nama|Nama pengguna|Bio|Tukar foto|Main semula intro|Bahasa|Komik saya|Muat turun halaman|Tambah halaman|Padam halaman|Kosongkan|Buat asal|Buat semula|Padam|Tutup|Isi tajuk dahulu.|Tambah sekurang-kurangnya satu halaman.|Log masuk TikTok belum aktif. Guna Google atau GitHub.|Gagal. Semak sambungan dan cuba lagi.|Nama pengguna sudah diambil.|Guna 3-30 huruf, nombor, titik atau garis bawah.|Padam komik ini?",
    es: "Lee, dibuja y publica tus propios cómics.|Iniciar sesión|Continuar con Google|Continuar con GitHub|Continuar con TikTok|Probar sin cuenta|Inicio|Perfil|Explorar|Mis fechas de publicación|Crear cómic|Ajustes de la cuenta|Tu cómic merece estar en este estante|Empezar a leer|Empezar a dibujar|Cómics nuevos|Aún no hay cómics. Publica el primero.|Seguidores|Siguiendo|Seguir|Dejar de seguir|Cómics|Buscar títulos|Subir imágenes|Título|Descripción|Publicar|Publicado|Guardar|Guardado|Cerrar sesión|Nombre|Usuario|Biografía|Cambiar foto|Repetir intro|Idioma|Mis cómics|Descargar página|Añadir página|Borrar página|Limpiar|Deshacer|Rehacer|Eliminar|Cerrar|Añade un título primero.|Añade al menos una página.|El acceso con TikTok aún no está activo. Usa Google o GitHub.|No funcionó. Revisa tu conexión e inténtalo de nuevo.|Ese usuario ya existe.|Usa 3-30 letras, números, puntos o guiones bajos.|¿Eliminar este cómic?",
    fr: "Lisez, dessinez et publiez vos BD.|Connexion|Continuer avec Google|Continuer avec GitHub|Continuer avec TikTok|Essayer sans compte|Accueil|Profil|Explorer|Mes dates de publication|Créer une BD|Paramètres du compte|Votre BD a sa place sur ce rayon|Lire|Dessiner|Nouvelles BD|Aucune BD. Publiez la première.|Abonnés|Abonnements|Suivre|Ne plus suivre|BD|Chercher un titre|Importer des images|Titre|Description|Publier|Publiée|Enregistrer|Enregistré|Déconnexion|Nom|Identifiant|Bio|Changer la photo|Revoir l'intro|Langue|Mes BD|Télécharger la page|Ajouter une page|Supprimer la page|Effacer|Annuler|Rétablir|Supprimer|Fermer|Ajoutez d'abord un titre.|Ajoutez au moins une page.|La connexion TikTok n'est pas encore active. Utilisez Google ou GitHub.|Échec. Vérifiez la connexion et réessayez.|Cet identifiant est pris.|3 à 30 lettres, chiffres, points ou tirets bas.|Supprimer cette BD ?",
    pt: "Leia, desenhe e publique seus quadrinhos.|Entrar|Continuar com Google|Continuar com GitHub|Continuar com TikTok|Testar sem conta|Início|Perfil|Explorar|Minhas datas de postagem|Criar quadrinho|Configurações da conta|Seu quadrinho merece esta estante|Começar a ler|Começar a desenhar|Quadrinhos novos|Nenhum quadrinho ainda. Publique o primeiro.|Seguidores|Seguindo|Seguir|Deixar de seguir|Quadrinhos|Buscar títulos|Enviar imagens|Título|Descrição|Publicar|Publicado|Salvar|Salvo|Sair|Nome|Usuário|Bio|Trocar foto|Rever intro|Idioma|Meus quadrinhos|Baixar página|Nova página|Apagar página|Limpar|Desfazer|Refazer|Excluir|Fechar|Adicione um título.|Adicione ao menos uma página.|O login com TikTok ainda não está ativo. Use Google ou GitHub.|Não funcionou. Verifique a conexão e tente de novo.|Esse usuário já existe.|Use 3-30 letras, números, pontos ou sublinhados.|Excluir este quadrinho?",
    ar: "اقرأ وارسم وانشر قصصك المصورة.|تسجيل الدخول|المتابعة عبر Google|المتابعة عبر GitHub|المتابعة عبر TikTok|جرّب بدون حساب|الرئيسية|الملف الشخصي|استكشف|تواريخ منشوراتي|أنشئ قصة|إعدادات الحساب|قصتك تستحق مكانا على هذا الرف|ابدأ القراءة|ابدأ الرسم|أحدث القصص|لا توجد قصص بعد. كن أول من ينشر.|المتابعون|يتابع|متابعة|إلغاء المتابعة|القصص|ابحث عن عنوان|رفع صور|العنوان|الوصف|نشر|تم النشر|حفظ|تم الحفظ|خروج|الاسم|اسم المستخدم|نبذة|تغيير الصورة|إعادة المقدمة|اللغة|قصصي|تنزيل الصفحة|إضافة صفحة|حذف الصفحة|مسح|تراجع|إعادة|حذف|إغلاق|أضف عنوانا أولا.|أضف صفحة واحدة على الأقل.|دخول TikTok غير مفعّل بعد. استخدم Google أو GitHub.|لم ينجح الأمر. تحقق من الاتصال وحاول مجددا.|اسم المستخدم محجوز.|استخدم 3-30 حرفا أو رقما أو نقطة أو شرطة سفلية.|حذف هذه القصة؟",
    ja: "マンガを読んで、描いて、公開しよう。|ログイン|Googleで続ける|GitHubで続ける|TikTokで続ける|登録せずに試す|ホーム|プロフィール|探す|投稿した日|マンガを作る|アカウント設定|あなたのマンガをこの本棚へ|読む|描く|新着マンガ|まだ作品がありません。最初の投稿者になろう。|フォロワー|フォロー中|フォロー|フォロー解除|作品|タイトル検索|画像をアップロード|タイトル|説明|公開する|公開しました|保存|保存しました|ログアウト|表示名|ユーザー名|自己紹介|写真を変更|イントロを再生|言語|自分の作品|ページを保存|ページ追加|ページ削除|全消去|元に戻す|やり直す|削除|閉じる|先にタイトルを入力してください。|1ページ以上追加してください。|TikTokログインは準備中です。GoogleかGitHubを使ってください。|失敗しました。接続を確認して再試行してください。|そのユーザー名は使われています。|3〜30文字の英数字、ドット、_を使ってください。|この作品を削除しますか？",
    "zh-CN": "阅读、绘制并发布你的漫画。|登录|使用 Google 继续|使用 GitHub 继续|使用 TikTok 继续|免注册体验|首页|个人主页|发现|我的发布日期|创作漫画|账号设置|你的漫画值得摆上这个书架|开始阅读|开始绘制|最新漫画|还没有漫画，来发布第一部吧。|粉丝|关注中|关注|取消关注|作品|搜索标题|上传图片|标题|简介|发布|已发布|保存|已保存|退出登录|昵称|用户名|个性签名|更换头像|重播开场|语言|我的漫画|下载本页|添加页面|删除页面|清空|撤销|重做|删除|关闭|请先填写标题。|请至少添加一页。|TikTok 登录尚未开启，请使用 Google 或 GitHub。|操作失败，请检查网络后重试。|该用户名已被占用。|请使用 3-30 位字母、数字、点或下划线。|确定删除这部漫画？",
    hi: "अपनी कॉमिक पढ़ें, बनाएँ और प्रकाशित करें।|साइन इन|Google से जारी रखें|GitHub से जारी रखें|TikTok से जारी रखें|बिना खाते के आज़माएँ|होम|प्रोफ़ाइल|खोजें|मेरी पोस्ट की तारीखें|कॉमिक बनाएँ|खाता सेटिंग|आपकी कॉमिक इस शेल्फ़ पर होनी चाहिए|पढ़ना शुरू करें|बनाना शुरू करें|नई कॉमिक|अभी कोई कॉमिक नहीं। पहली आप डालें।|फ़ॉलोअर|फ़ॉलोइंग|फ़ॉलो करें|अनफ़ॉलो|कॉमिक|शीर्षक खोजें|चित्र अपलोड करें|शीर्षक|विवरण|प्रकाशित करें|प्रकाशित हुआ|सहेजें|सहेजा गया|साइन आउट|नाम|यूज़रनेम|बायो|फ़ोटो बदलें|इंट्रो फिर देखें|भाषा|मेरी कॉमिक|पेज डाउनलोड करें|पेज जोड़ें|पेज हटाएँ|साफ़ करें|पूर्ववत|फिर करें|हटाएँ|बंद करें|पहले शीर्षक लिखें।|कम से कम एक पेज जोड़ें।|TikTok लॉगिन अभी चालू नहीं है। Google या GitHub इस्तेमाल करें।|नहीं हुआ। कनेक्शन जाँचकर फिर कोशिश करें।|यह यूज़रनेम लिया जा चुका है।|3-30 अक्षर, अंक, डॉट या अंडरस्कोर रखें।|यह कॉमिक हटाएँ?"
  };
  const dict = {};
  for (const l in raw) { const v = raw[l].split('|'); dict[l] = Object.fromEntries(keys.map((k, i) => [k, v[i]])); }

  // Bahasa lain diterjemahkan otomatis lewat Google Translate
  const all = 'en id ms es fr pt ar ja zh-CN hi af ak am as ay az be bg bho bm bn bs ca ceb ckb co cs cy da de doi dv ee el eo et eu fa fi fy ga gd gl gn gom gu ha haw iw hmn hr ht hu hy ig ilo is it jw ka kk km kn ko kri ku ky la lb lg ln lo lt lus lv mai mg mi mk ml mn mni-Mtei mr mt my ne nl no nso ny om or pa pl ps qu ro ru rw sa sd si sk sl sm sn so sq sr st su sv sw ta te tg th ti tk tl tr ts tt ug uk ur uz vi xh yi yo zh-TW zu'.split(' ');
  const nameOf = c => { const x = ({ iw: 'he', jw: 'jv', 'mni-Mtei': 'mni' })[c] || c; try { return new Intl.DisplayNames([x, 'en'], { type: 'language' }).of(x); } catch { return c; } };

  let lang = 'en';
  try { lang = localStorage.getItem('rk-lang') || 'en'; } catch {}
  window.t = k => (dict[lang] || dict.en)[k];
  window.getLang = () => lang;

  function google(code) {
    const pick = (n = 0) => {
      const s = document.querySelector('.goog-te-combo');
      if (s && s.options.length > 1) { s.value = code; s.dispatchEvent(new Event('change')); }
      else if (n < 40) setTimeout(() => pick(n + 1), 250);
    };
    if (!window.googleTranslateElementInit) {
      window.googleTranslateElementInit = () => { new window.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'gt'); pick(); };
      const s = document.createElement('script');
      s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      document.body.append(s);
    } else pick();
  }

  window.applyLang = () => {
    document.documentElement.lang = lang;
    document.documentElement.dir = ['ar', 'iw', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb'].includes(lang) ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
    document.querySelectorAll('select.langsel').forEach(s => {
      if (!s.options.length) all.forEach(c => s.add(new Option(nameOf(c), c)));
      s.value = lang;
    });
    if (!dict[lang]) google(lang);
  };
  window.setLang = c => {
    const wasAuto = !dict[lang];
    lang = c;
    try { localStorage.setItem('rk-lang', c); } catch {}
    if (wasAuto) {
      document.cookie = 'googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
      sessionStorage.setItem('rk-skip', '1'); location.reload(); return;
    }
    applyLang(); window.render && render();
  };
  document.addEventListener('change', e => { if (e.target.matches('select.langsel')) setLang(e.target.value); });
})();
