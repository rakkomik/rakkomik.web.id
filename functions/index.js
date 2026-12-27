// Login TikTok (Login Kit) -> Firebase Custom Token
const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const crypto = require('crypto');
initializeApp();

const KEY = defineSecret('TIKTOK_CLIENT_KEY');
const SECRET = defineSecret('TIKTOK_CLIENT_SECRET');
const SITE = 'https://rakkomik.web.id';
const REDIRECT = SITE + '/auth/tiktok/callback';

exports.tiktokStart = onRequest({ secrets: [KEY] }, (req, res) => {
  const state = crypto.randomBytes(16).toString('hex');
  // Firebase Hosting hanya meneruskan cookie bernama __session
  res.set('Cache-Control', 'private, no-store');
  res.cookie('__session', state, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 600000 });
  res.redirect('https://www.tiktok.com/v2/auth/authorize/?' + new URLSearchParams({
    client_key: KEY.value(), scope: 'user.info.basic', response_type: 'code', redirect_uri: REDIRECT, state }));
});

exports.tiktokCallback = onRequest({ secrets: [KEY, SECRET] }, async (req, res) => {
  res.set('Cache-Control', 'private, no-store');
  try {
    const cookie = /(?:^|;\s*)__session=([a-f0-9]+)/.exec(req.headers.cookie || '');
    if (!cookie || cookie[1] !== req.query.state || !req.query.code) return res.status(400).send('Login ditolak.');
    const tok = await (await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_key: KEY.value(), client_secret: SECRET.value(), code: String(req.query.code), grant_type: 'authorization_code', redirect_uri: REDIRECT })
    })).json();
    if (!tok.access_token || !tok.open_id) throw new Error('token');
    const info = await (await fetch('https://open.tiktokapis.com/v2/user/info/?fields=display_name,avatar_url', {
      headers: { Authorization: 'Bearer ' + tok.access_token } })).json();
    const uid = 'tiktok_' + tok.open_id, u = info.data?.user || {};
    const profile = { displayName: u.display_name || 'TikTok user', photoURL: u.avatar_url || undefined };
    await getAuth().updateUser(uid, profile).catch(() => getAuth().createUser({ uid, ...profile }));
    const custom = await getAuth().createCustomToken(uid);
    res.clearCookie('__session');
    res.redirect(SITE + '/#tiktok_token=' + custom);
  } catch (e) {
    console.error(e);
    res.status(500).send('Login TikTok gagal. Silakan coba lagi.');
  }
});
