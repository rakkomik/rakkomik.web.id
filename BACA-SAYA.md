# Rakkomik.web.id

## Coba di komputer
Ekstrak zip, lalu buka `index.html` (butuh internet). Tombol "Coba tanpa akun" bisa langsung dipakai;
datanya hanya tersimpan di browser itu. Login Google/GitHub **tidak jalan** kalau file dibuka langsung,
harus lewat server:

    python -m http.server 5000      -> buka http://localhost:5000

## Aktifkan Firebase (project web-kelas-c8be5)
1. Console > Authentication > Sign-in method: aktifkan **Google**.
2. Aktifkan **GitHub**: buat OAuth App di GitHub (Settings > Developer settings), isi callback URL
   yang ditampilkan Firebase, lalu tempel Client ID dan Secret ke Firebase.
3. Console > Firestore Database: buat database.
4. Authentication > Settings > Authorized domains: tambahkan `rakkomik.web.id` (dan `localhost` bila perlu).

## Online-kan
**Penting, baca dulu.** Project `web-kelas-c8be5` sepertinya juga dipakai web kelas. Kalau di sana sudah ada
website atau data:
- deploy hosting biasa akan **menimpa website lama**, jadi buat situs hosting terpisah (langkah di bawah);
- `firestore.rules` akan **mengganti semua rules Firestore** yang lama. Salin dulu rules lama dari Console,
  lalu gabungkan sebelum deploy.

Daftarkan domain rakkomik.web.id di registrar (syarat .web.id mengikuti PANDI), lalu:

    npm install -g firebase-tools
    firebase login
    firebase hosting:sites:create NAMA-SITUS-RAKKOMIK --project web-kelas-c8be5

Buka `firebase.json` dan `firebase.tiktok.json`, di bagian `"hosting"` tambahkan baris
`"site": "NAMA-SITUS-RAKKOMIK",`, lalu:

    firebase deploy --project web-kelas-c8be5

Setelah itu: Console > Hosting > pilih situs tadi > Add custom domain > rakkomik.web.id.

## Login TikTok
Firebase tidak punya TikTok bawaan, jadi perlu server (folder `functions`).
1. Daftar aplikasi di developers.tiktok.com, tambahkan Login Kit, redirect URI:
   `https://rakkomik.web.id/auth/tiktok/callback`
2. Upgrade project Firebase ke paket Blaze (wajib untuk Cloud Functions).
3. Jalankan:

       cd functions && npm install && cd ..
       firebase functions:secrets:set TIKTOK_CLIENT_KEY --project web-kelas-c8be5
       firebase functions:secrets:set TIKTOK_CLIENT_SECRET --project web-kelas-c8be5

4. Di `js/config.js` ubah `tiktokReady: true`.
5. `firebase deploy --config firebase.tiktok.json --project web-kelas-c8be5`
6. Jika muncul error izin saat membuat token, beri service account fungsi peran
   "Service Account Token Creator" di Google Cloud IAM.

## Centang
- Biru: otomatis saat followers mencapai `blueAt` di `js/config.js` (bawaan 1.000.000.000).
- Emas / komputer: di Firestore buat dokumen `badges/{uid}` berisi `gold: true` atau `dev: true`.
- @rakkomik.id adalah akun resmi bawaan situs, sudah punya ketiga centang. Komik dan profilnya
  tidak bisa diubah dari dalam situs.

## Bahasa
10 bahasa diterjemahkan langsung (Inggris bawaan). Bahasa lain memakai Google Translate otomatis,
jadi butuh internet dan hasilnya tidak selalu pas.
