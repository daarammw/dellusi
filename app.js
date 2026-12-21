// DELLUSI — application (commerçant + client), données dans Firebase.
{
const day = 864e5;
const COLS = ['#0b4dff', '#06215f', '#0e8a4c', '#e5243b', '#8a2be2', '#c27c0e'];
const BASE = self.DELLUSI_BASE || (location.origin + location.pathname);
const RULES0 = {
  relance: { on: true, days: 21, txt: '{prenom}, ça fait longtemps ! On te garde une place cette semaine ?' },
  fete: { on: true, txt: 'Bonne fête {prenom} ! Passe nous voir.' },
  anniv: { on: false, txt: 'Joyeux anniversaire {prenom} ! Un tampon offert ce mois-ci.' },
  prox: { on: false, rad: 50, txt: 'Tu es à côté ! Passe dire bonjour, ta carte a déjà {tampons} tampon(s).' }
};

const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const first = n => String(n || '').split(' ')[0];
const ago = t => { const d = Math.floor((Date.now() - t) / day); return d <= 0 ? "aujourd'hui" : d == 1 ? 'hier' : 'il y a ' + d + ' j'; };
const digits = t => String(t || '').replace(/\D/g, '').slice(-9);
const toast = t => { const e = $('toast'); e.textContent = t; e.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(() => e.style.display = 'none', 2600); };
const wa = (tel, txt) => 'https://wa.me/221' + digits(tel) + '?text=' + encodeURIComponent(txt);
const loading = (on, t) => { $('load').classList.toggle('off', !on); if (t) $('load_t').textContent = t; };

if (!self.DELLUSI_FIREBASE || !self.firebase) { loading(true, 'Configuration Firebase manquante (config.js).'); throw new Error('config'); }
firebase.initializeApp(self.DELLUSI_FIREBASE);
const auth = firebase.auth(), db = firebase.firestore();
const shopRef = id => db.collection('shops').doc(id);
const cliRef = (sid, cid) => shopRef(sid).collection('clients').doc(cid);

// ---------- état ----------
// MODE : 'none' (personne), 'pro' (commerçant connecté), 'cli' (client d'un commerce)
let busy = false, MODE = 'none', SID = null, ME = null, unsub = [];
const S = { m: null, c: [] };           // m = commerce, c = clients (commerçant) ou [moi] (client)
const R = () => Object.assign({}, RULES0, S.m && S.m.r || {});
const fill = (t, c) => t.replace('{prenom}', first(c.name)).replace('{tampons}', (c.st % S.m.n) || (c.st ? S.m.n : 0));
const last = c => c.log && c.log.length ? Math.max(...c.log) : (c.joined || Date.now());
const V = () => S.c.filter(c => c.status == 'ok');
// Visites : jours distincts où le client a ouvert sa carte (scan du QR ou connexion).
const dkey = t => new Date(t).toLocaleDateString('fr-FR');
const visits = c => new Set([...(c.seen || []), c.joined || 0].filter(Boolean).map(dkey)).size;
const today = t => t && dkey(t) == dkey(Date.now());
const seenToday = c => (c.seen || []).some(today) || today(c.joined);
const lastSeen = c => Math.max(c.joined || 0, ...(c.seen || []));
const stop = () => { unsub.forEach(f => f()); unsub = []; };

// Lien du comptoir : ?s=<id du commerce>
const qs = new URLSearchParams(location.search), linkSid = qs.get('s');
if (linkSid) { try { localStorage.setItem('dellusi-shop', linkSid) } catch (e) {} }
const savedSid = (() => { try { return localStorage.getItem('dellusi-shop') } catch (e) { return null } })();
const jlink = () => BASE + '?s=' + SID;

const qr = (el, txt, s) => { el.innerHTML = ''; try { new QRCode(el, { text: txt, width: s, height: s, colorDark: '#07142e', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M }) } catch (e) { el.textContent = 'QR' } };
const cardHTML = (c, big) => {
  const n = S.m.n, k = c ? c.st % n : 0, full = c && c.st > 0 && c.st % n == 0;
  return `<div class="card" style="background:linear-gradient(140deg,${esc(S.m.col)},#06215f)"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:18px">${esc(S.m.biz)}</b><span style="font-size:13px;opacity:.85">${c ? esc(c.name) : ''}</span></div><div class="stamps">${Array.from({ length: n }, (_, j) => `<i class="${full || j < k ? 'on' : ''}" style="color:${esc(S.m.col)}">${self.DELLUSI_ICONS(S.m.type)}</i>`).join('')}</div><div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700"><span>TAMPONS</span><span>${full ? n : k} / ${n}</span></div>${full ? `<div style="margin-top:12px;background:var(--yel);color:#07142e;border-radius:14px;padding:10px;text-align:center;font-weight:900">${esc(S.m.gift)} !</div>` : `<div style="margin-top:12px;font-size:14px;opacity:.9">Encore ${n - k} pour : ${esc(S.m.gift)}</div>`}<div class="cq" style="background:#fff;border-radius:14px;padding:10px;margin:14px auto 0;width:${big ? 150 : 120}px"></div></div>`;
};

// ---------- inscription commerçant ----------
let col = COLS[0];
$('s_cols').innerHTML = COLS.map(c => `<button type="button" data-c="${c}" aria-label="Couleur" style="background:${c}"></button>`).join('');
const markCol = () => $('s_cols').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.c == col)); markCol();
$('s_cols').onclick = e => { const b = e.target.closest('button'); if (b) { col = b.dataset.c; markCol(); } };
(() => {
  const g1 = document.querySelector('.g1'), g2 = document.querySelector('.g2'); let n = 10;
  const prev = () => { $('s_prev').innerHTML = Array.from({ length: 5 }, (_, j) => `<i class="${j < 3 ? 'on' : ''}" style="color:${col}">${self.DELLUSI_ICONS($('s_type').value)}</i>`).join(''); $('s_prev').style.background = `linear-gradient(140deg,${col},#06215f)`; };
  const GIFT = { 'Barbier': 'Une coupe offerte', 'Salon de coiffure': 'Une coiffure offerte', 'Institut de beauté': 'Un soin offert', 'Onglerie': 'Une pose offerte', 'Spa et massage': 'Un massage offert', 'Maquilleuse': 'Un maquillage offert', 'Restaurant': 'Un plat offert', 'Fast-food': 'Un menu offert', 'Café': 'Un café offert', 'Boulangerie et pâtisserie': 'Une pâtisserie offerte', 'Dibiterie et grillades': 'Une portion offerte', 'Glacier et jus': 'Un jus offert', 'Pressing et laverie': 'Un lavage offert', 'Lavage auto': 'Un lavage offert', 'Couture et tailleur': 'Une retouche offerte', 'Salle de sport': 'Une séance offerte', 'Impression et cyber': '20 impressions offertes', 'Photographe': 'Une photo offerte' };
  let giftTouched = false; $('s_gift').addEventListener('input', () => giftTouched = true);
  $('s_type').addEventListener('change', () => { if (!giftTouched) $('s_gift').value = GIFT[$('s_type').value] || '10 % de réduction'; });
  $('s_type').addEventListener('change', prev); $('s_cols').addEventListener('click', () => setTimeout(prev)); prev();
  const up = () => { $('nv').textContent = n; $('s_n').value = n; $('nex').textContent = 'Exemple : à la ' + n + 'e visite, le client reçoit son cadeau.'; };
  $('nm').onclick = () => { n = Math.max(3, n - 1); up(); }; $('np').onclick = () => { n = Math.min(20, n + 1); up(); };
  $('next1').onclick = () => { for (const i of ['s_type', 's_biz', 's_tel', 's_pin', 's_first', 's_last']) if (!$(i).reportValidity()) return; g1.style.display = 'none'; g2.style.display = 'contents'; $('st1').className = ''; $('st2').className = 'on'; scrollTo(0, 0); };
  $('back1').onclick = () => { g2.style.display = 'none'; g1.style.display = 'contents'; $('st2').className = ''; $('st1').className = 'on'; };
  $('sign').addEventListener('reset', () => { n = 10; up(); $('back1').onclick(); });
})();
const email = tel => digits(tel) + '@dellusi.app';
const errFr = e => ({ 'auth/email-already-in-use': 'Ce numéro a déjà un compte. Connectez-vous.', 'auth/wrong-password': 'Numéro ou code secret incorrect.', 'auth/invalid-credential': 'Numéro ou code secret incorrect.', 'auth/user-not-found': 'Aucune entreprise avec ce numéro.', 'auth/invalid-login-credentials': 'Numéro ou code secret incorrect.', 'auth/too-many-requests': 'Trop d\'essais. Attendez quelques minutes.', 'auth/network-request-failed': 'Pas de connexion internet.', 'auth/admin-restricted-operation': 'Inscription des clients pas encore activée par Dellusi. Réessayez plus tard.', 'auth/operation-not-allowed': 'Ce mode de connexion n\'est pas encore activé par Dellusi.', 'permission-denied': 'Accès refusé. Réessayez ou contactez Dellusi.' }[e && e.code] || 'Erreur : ' + (e && e.message || e));
$('sign').onsubmit = async e => {
  e.preventDefault();
  const tel = $('s_tel').value.trim(), pin = $('s_pin').value.trim();
  if (digits(tel).length < 9) return toast('Numéro WhatsApp incomplet');
  if (!/^\d{6}$/.test(pin)) return toast('Le code secret doit avoir 6 chiffres');
  loading(true, 'Création de votre espace…');
  try {
    busy = true;
    if (auth.currentUser && auth.currentUser.isAnonymous) await auth.signOut();
    const u = (await auth.createUserWithEmailAndPassword(email(tel), pin)).user;
    await shopRef(u.uid).set({ owner: u.uid, type: $('s_type').value, biz: $('s_biz').value.trim(), first: $('s_first').value.trim(), last: $('s_last').value.trim(), tel, city: $('s_city').value.trim(), n: +$('s_n').value || 10, gift: $('s_gift').value.trim() || 'Un cadeau', col, created: Date.now(), r: RULES0 });
    e.target.reset(); history.replaceState(null, '', location.pathname + '#tableau');
    toast('Espace créé ! Essai gratuit : 15 jours');
  } catch (er) { loading(false); toast(errFr(er)); }
  busy = false;
};
$('lg').onsubmit = async e => {
  e.preventDefault(); $('l_err').textContent = '';
  loading(true, 'Connexion…');
  try {
    busy = true;
    if (auth.currentUser && auth.currentUser.isAnonymous) await auth.signOut();
    await auth.signInWithEmailAndPassword(email($('l_tel').value), $('l_pin').value.trim());
    e.target.reset(); history.replaceState(null, '', location.pathname + '#tableau');
  } catch (er) { loading(false); $('l_err').textContent = errFr(er); }
  busy = false;
};
$('out').onclick = async () => { stop(); await auth.signOut(); history.replaceState(null, '', location.pathname + '#accueil'); toast('Déconnecté'); };

// ---------- commerçant : écritures ----------
const push = (c, x) => [{ t: Date.now(), x }, ...(c.msgs || [])].slice(0, 30);
const upd = (cid, data) => cliRef(SID, cid).update(data);
const shopUpd = data => shopRef(SID).update(data).catch(er => toast(errFr(er)));
const code = c => (first(c.name).toUpperCase().normalize('NFD').replace(/[^A-Z]/g, '').slice(0, 6) || 'AMI') + '-' + String(Math.floor(1000 + Math.random() * 9000));

async function stamp(id) {
  const c = S.c.find(x => x.id == id); if (!c) return;
  const now = Date.now(), b = db.batch();
  let st = c.st + 1;
  const k = st % S.m.n, full = k == 0;
  b.update(cliRef(SID, c.id), { st, req: 0, log: [...(c.log || []), now], msgs: push(c, full ? `Bravo ${first(c.name)} ! Ta carte est pleine : ${S.m.gift}. Montre ce message à ${S.m.biz}.` : `+1 tampon chez ${S.m.biz} ! Tu as ${k}/${S.m.n}. Encore ${S.m.n - k} pour : ${S.m.gift}.`) });
  try { await b.commit(); toast(`Tampon donné. Message envoyé à ${first(c.name)}`); } catch (er) { toast(errFr(er)); }
}
async function validate(id) {
  const c = S.c.find(x => x.id == id); if (!c) return;
  const cd = code(c), b = db.batch(), now = Date.now();
  const pr = c.parCode && V().find(x => x.code == c.parCode);
  const st = pr ? 2 : 1;
  b.update(cliRef(SID, id), { status: 'ok', code: cd, st, log: [now], msgs: push(c, `Bienvenue chez ${S.m.biz} ! Ta carte est validée et tu as déjà ${st} tampon${st > 1 ? 's' : ''}${pr ? ' (dont 1 offert grâce à ton ami ' + first(pr.name) + ')' : ''}. ${S.m.n} passages = ${S.m.gift}. Ton code de parrainage : ${cd}. Partage-le : quand un ami s'inscrit avec, vous gagnez chacun 1 tampon.`) });
  if (pr) b.update(cliRef(SID, pr.id), { st: pr.st + 1, log: [...(pr.log || []), now], fil: [...(pr.fil || []).filter(f => f.id != id), { id, n: first(c.name), s: 'venu' }], msgs: push(pr, `Ton ami ${first(c.name)} s'est inscrit chez ${S.m.biz} avec ton code : +1 tampon pour toi !`) });
  try { await b.commit(); toast(`${first(c.name)} est dans vos clients : 1er tampon donné`); } catch (er) { toast(errFr(er)); }
}
const refuse = id => { const c = S.c.find(x => x.id == id); upd(id, { status: 'no', msgs: push(c, `${S.m.biz} n'a pas validé ton inscription.`) }).then(() => toast('Inscription refusée'), er => toast(errFr(er))); };
const reqNo = id => { const c = S.c.find(x => x.id == id); upd(id, { req: 0, msgs: push(c, `${S.m.biz} n'a pas validé ta demande de tampon.`) }).catch(er => toast(errFr(er))); };

// ---------- commerçant : affichage ----------
const logo = el => { el.style.backgroundImage = S.m.logo ? `url(${S.m.logo})` : ''; el.style.backgroundColor = S.m.col; el.textContent = S.m.logo ? '' : (S.m.biz[0] || 'D').toUpperCase(); };
const head = () => { $('ah_name').textContent = S.m.biz; logo($('ah_logo')); logo($('pf_logo')); $('pc_name').textContent = S.m.biz; $('pc_sub').textContent = [S.m.type, S.m.city].filter(Boolean).join(' · '); $('t_sub').textContent = [S.m.type, S.m.city].filter(Boolean).join(' · '); };
const kpi = () => { const now = Date.now(), w = V().reduce((a, c) => a + (c.log || []).filter(t => now - t < 7 * day).length, 0), due = V().filter(c => now - last(c) > R().relance.days * day).length, rw = V().reduce((a, c) => a + Math.floor(c.st / S.m.n), 0);
  $('kpi').innerHTML = [[S.c.filter(c => c.status != 'no' && seenToday(c)).length, 'visites aujourd\'hui'], [V().length, 'clients'], [w, 'tampons cette semaine'], [due, 'à relancer']].map(([v, l]) => `<div><b>${v}</b>${l}</div>`).join(''); };
const tday = () => { const L = S.c.filter(c => c.status != 'no' && seenToday(c)).sort((a, b) => lastSeen(b) - lastSeen(a));
  $('tday').innerHTML = L.map(c => { const n = visits(c), firstV = today(c.joined) && n <= 1; const hr = new Date(lastSeen(c)).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    return `<div class="hit"><b>${esc(c.name)} ${firstV ? '<span class="tag y">1re visite</span>' : `<span class="tag g">Déjà inscrit · ${n}e visite</span>`}<br><span class="note">${hr} · ${c.status == 'pending' ? 'inscription à valider' : (c.st % S.m.n) + ' / ' + S.m.n + ' tampons'}</span></b>${c.status == 'ok' ? `<button class="b1" data-s="${esc(c.id)}">+1 tampon</button>` : ''}</div>`; }).join('') || '<p class="note">Personne n\'a encore scanné votre QR aujourd\'hui.</p>'; };
$('tday').onclick = e => { const b = e.target.closest('[data-s]'); if (b) stamp(b.dataset.s); };
const news = () => { const L = S.c.filter(c => c.status == 'pending'); $('news').innerHTML = L.map(c => { const pr = c.parCode && V().find(x => x.code == c.parCode); return `<div class="hit"><b>${esc(c.name)} <span class="tag y">Nouveau</span><br><span class="note">${esc(c.tel)} · ${ago(c.joined || Date.now())}${pr ? ' · invité par ' + esc(first(pr.name)) : ''}</span></b><button class="b1" data-v="${esc(c.id)}">Valider</button><button class="b2" data-x="${esc(c.id)}" style="padding:10px 12px">Non</button></div>`; }).join('') || '<p class="note">Aucune inscription en attente.</p>'; };
$('news').onclick = e => { const v = e.target.closest('[data-v]'), x = e.target.closest('[data-x]'); if (v) validate(v.dataset.v); if (x) refuse(x.dataset.x); };
const reqs = () => { const L = V().filter(c => c.req); $('reqb').style.display = L.length ? '' : 'none'; $('reqs').innerHTML = L.map(c => `<div class="hit"><b>${esc(c.name)}<br><span class="note">${c.st % S.m.n} / ${S.m.n} · demandé ${ago(c.req)}</span></b><button class="b1" data-ok="${esc(c.id)}">Valider</button><button class="b2" data-no="${esc(c.id)}" style="padding:10px 12px">Non</button></div>`).join(''); };
$('reqs').onclick = e => { const o = e.target.closest('[data-ok]'), n = e.target.closest('[data-no]'); if (o) stamp(o.dataset.ok); if (n) reqNo(n.dataset.no); };
const hits = () => { const q = $('q').value.trim().toLowerCase(); const L = V().filter(c => !q || c.name.toLowerCase().includes(q) || digits(c.tel).includes(q.replace(/\D/g, '') || '#')).slice(0, 8);
  $('hits').innerHTML = L.map(c => `<div class="hit"><b>${esc(c.name)}<br><span class="note">${c.st % S.m.n} / ${S.m.n} · ${ago(last(c))}</span></b><button class="b1" data-s="${esc(c.id)}">+1 tampon</button></div>`).join('') || '<p class="note">Aucun client trouvé.</p>'; };
$('q').oninput = hits; $('hits').onclick = e => { const b = e.target.closest('[data-s]'); if (b) stamp(b.dataset.s); };
const rows = () => { const r = R(); $('rows').innerHTML = V().map(c => { const d = Math.floor((Date.now() - last(c)) / day), k = c.st % S.m.n, full = c.st > 0 && k == 0, lt = d > r.relance.days; return `<tr><td><b>${esc(c.name)}</b><br><span class="note">${esc(c.tel)}</span></td><td><div class="bar"><i style="width:${(full ? S.m.n : k) / S.m.n * 100}%"></i></div><span class="note">${full ? S.m.n : k} / ${S.m.n}</span></td><td>${visits(c)} visite${visits(c) > 1 ? 's' : ''}<br><span class="note">dernière : ${ago(lastSeen(c))}</span></td><td>${ago(last(c))}</td><td>${full ? '<span class="tag y">Récompense</span>' : lt ? '<span class="tag r">À relancer</span>' : '<span class="tag g">Fidèle</span>'}</td><td><a class="wa" href="${wa(c.tel, fill(r.relance.txt, c))}" target="_blank" rel="noopener">WhatsApp</a></td></tr>`; }).join('') || '<tr><td colspan="6" class="note">Pas encore de client. Posez le QR sur votre comptoir.</td></tr>'; };
const RL = [['relance', 'Relance des clients absents', 'Après {d} jours sans visite'], ['fete', 'Fêtes : Tabaski, Korité, Noël', 'Le matin de la fête'], ['anniv', 'Anniversaire', 'Le jour de l\'anniversaire'], ['prox', 'Alerte de proximité', 'Voir Profil → Proximité']];
const rules = () => { const r = R(); $('rules').innerHTML = RL.map(([k, t, w]) => `<div class="rule"><div class="tx"><b>${t}</b><div class="note">${w.replace('{d}', `<input data-d="${k}" type="number" min="3" max="90" value="${r[k].days || 21}" style="width:70px;min-height:36px;border-radius:8px;border:2px solid var(--line);background:var(--bg);color:var(--ink);padding:4px 6px">`)}</div><div class="msgp" contenteditable="true" data-t="${k}">${esc(r[k].txt)}</div></div><button class="sw ${r[k].on ? 'on' : ''}" data-k="${k}" aria-label="Activer ${t}"></button></div>`).join('');
  const due = r.relance.on ? V().filter(c => Date.now() - last(c) > r.relance.days * day) : []; $('due').innerHTML = due.map(c => `<div class="hit"><b>${esc(c.name)}<br><span class="note">${esc(fill(r.relance.txt, c))}</span></b><a class="wa" href="${wa(c.tel, fill(r.relance.txt, c))}" target="_blank" rel="noopener">Envoyer</a></div>`).join('') || '<p class="note">Personne à relancer aujourd\'hui.</p>'; };
const setRule = (k, f) => { const r = R(); r[k] = Object.assign({}, r[k], f); shopUpd({ r }); };
$('rules').onclick = e => { const b = e.target.closest('.sw'); if (b) setRule(b.dataset.k, { on: !R()[b.dataset.k].on }); };
$('rules').addEventListener('focusout', e => { const t = e.target; if (t.dataset.t) setRule(t.dataset.t, { txt: t.textContent.trim() }); if (t.dataset.d) setRule('relance', { days: Math.max(3, +t.value || 21) }); });
const prox = () => { const P = R().prox; $('bell').classList.toggle('on', !!P.on); $('bst').textContent = P.on ? 'Alerte activée' : 'Alerte désactivée'; $('bsub').textContent = P.on ? `Vos clients recevront ce message quand ils passent à ${P.rad} m.` : 'Touchez la cloche pour activer.';
  $('rads').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.r == P.rad)); if (document.activeElement != $('pmsg')) $('pmsg').value = P.txt; $('pbiz').textContent = S.m.biz; $('ptxt').textContent = P.txt.replace('{prenom}', 'Moussa').replace('{tampons}', '3'); $('pnot').classList.add('on'); };
$('bell').onclick = () => { const on = !R().prox.on; setRule('prox', { on }); toast(on ? 'Alerte de proximité activée' : 'Alerte désactivée'); };
$('rads').onclick = e => { const b = e.target.closest('[data-r]'); if (b) setRule('prox', { rad: +b.dataset.r }); };
$('pmsg').onchange = e => setRule('prox', { txt: e.target.value.trim() });
const aff = () => { $('a_biz').textContent = S.m.biz; $('a_rule').textContent = `${S.m.n} passages = ${S.m.gift}`; qr($('qr1'), jlink(), 200); $('jl').textContent = jlink(); };
$('cpy').onclick = async () => { try { await navigator.clipboard.writeText(jlink()); toast('Lien copié'); } catch (e) { toast('Copie impossible'); } };
$('burg').onclick = e => { e.stopPropagation(); $('menu').classList.toggle('on'); }; document.addEventListener('click', e => { if (!e.target.closest('#menu')) $('menu').classList.remove('on'); });
$('pf_file').onchange = e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d'), k = Math.max(200 / im.width, 200 / im.height); x.drawImage(im, (200 - im.width * k) / 2, (200 - im.height * k) / 2, im.width * k, im.height * k); shopUpd({ logo: c.toDataURL('image/jpeg', .8) }).then(() => toast('Photo changée')); }; im.src = rd.result; }; rd.readAsDataURL(f); };
const pf = () => { const m = S.m, left = Math.min(15, Math.max(0, 15 - Math.floor((Date.now() - (m.created || Date.now())) / day))); $('pf_trial').textContent = `🎁 Essai gratuit : ${left} jour${left > 1 ? 's' : ''} restant${left > 1 ? 's' : ''}`; if (!$('v-infos').classList.contains('on')) for (const k of ['type', 'biz', 'tel', 'first', 'last', 'city', 'n', 'gift']) $('pf_' + k).value = m[k] ?? ''; };
$('pf_tel').readOnly = true; $('pf_tel').title = 'Le numéro sert à la connexion et ne peut pas être changé ici.';
$('pf').onsubmit = e => { e.preventDefault(); const d = {}; for (const k of ['type', 'biz', 'first', 'last', 'city', 'gift']) d[k] = $('pf_' + k).value.trim(); d.n = Math.min(20, Math.max(3, +$('pf_n').value || 10)); shopUpd(d).then(() => { toast('Informations enregistrées'); location.hash = 'profil'; }); };

// ---------- client ----------
// Identifiant de la carte = numéro + prénom et nom : le client la retrouve sur n'importe quel téléphone.
const slug = n => String(n).toLowerCase().normalize('NFD').replace(/[^a-z]+/g, '').slice(0, 40);
const keyOf = (name, tel) => digits(tel) + '-' + slug(name);
const myKey = sid => { try { return localStorage.getItem('dellusi-me-' + sid) } catch (e) { return null } };
const jv = () => { $('jh').innerHTML = `<i style="background:${esc(S.m.col)};${S.m.logo ? `background-image:url(${S.m.logo});background-size:cover;color:transparent` : ''}">${esc((S.m.biz[0] || 'D').toUpperCase())}</i>${esc(S.m.biz)}`; $('jrule').textContent = `${S.m.n} passages = ${S.m.gift}.`; };
$('join').onsubmit = async e => {
  e.preventDefault();
  const name = $('j_name').value.trim().replace(/\s+/g, ' '), tel = $('j_tel').value.trim();
  if (name.split(' ').length < 2) return toast('Écrivez votre prénom et votre nom');
  if (digits(tel).length < 9) return toast('Numéro WhatsApp incomplet');
  loading(true, 'Un instant…');
  try {
    if (!auth.currentUser) await auth.signInAnonymously();
    const key = keyOf(name, tel), old = await cliRef(SID, key).get();
    ME = key; try { localStorage.setItem('dellusi-me-' + SID, key) } catch (e) {}
    if (old.exists) { e.target.reset(); stop(); startClient(SID); toast('Bon retour ' + first(old.data().name) + ' !'); return; }
    await cliRef(SID, key).set({ name, tel, bd: $('j_bd').value || '', parCode: $('j_par').value.trim().toUpperCase(), status: 'pending', st: 0, log: [], code: '', req: 0, joined: Date.now(), msgs: [{ t: Date.now(), x: `Merci ${first(name)} ! Ta demande est envoyée à ${S.m.biz}. Ta carte s'active dès qu'ils la valident.` }], fil: [], seen: [Date.now()] });
    e.target.reset(); stop(); startClient(SID); toast('Demande envoyée');
  } catch (er) { toast(errFr(er)); }
  loading(false);
};
$('jtabs').onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; $('jtabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x == b)); $('join').hidden = b.dataset.j != 'new'; $('jlog').hidden = b.dataset.j != 'log'; $('l2_err').textContent = ''; };
$('jlog').onsubmit = async e => {
  e.preventDefault(); $('l2_err').textContent = '';
  const name = $('l2_name').value.trim().replace(/\s+/g, ' '), tel = $('l2_tel').value.trim();
  if (digits(tel).length < 9) return ($('l2_err').textContent = 'Numéro WhatsApp incomplet');
  loading(true, 'Recherche de votre carte…');
  try {
    if (!auth.currentUser) await auth.signInAnonymously();
    const key = keyOf(name, tel), d = await cliRef(SID, key).get();
    if (!d.exists) { loading(false); $('l2_err').textContent = 'Aucune carte avec ce nom et ce numéro. Vérifiez l\'orthographe, ou choisissez « Première visite ».'; return; }
    ME = key; try { localStorage.setItem('dellusi-me-' + SID, key) } catch (e) {}
    e.target.reset(); stop(); startClient(SID); toast('Bon retour ' + first(d.data().name) + ' !');
  } catch (er) { loading(false); $('l2_err').textContent = errFr(er); }
};
$('cout').onclick = () => { try { localStorage.removeItem('dellusi-me-' + SID) } catch (e) {} ME = null; stop(); startClient(SID); toast('Déconnecté de ce téléphone'); };
const cview = () => {
  const c = S.c[0]; if (!c) return;
  const ok = c.status == 'ok';
  $('pend').style.display = c.status == 'pending' ? '' : 'none';
  $('pend').textContent = c.status == 'no' ? `${S.m.biz} n'a pas validé votre inscription.` : '⏳ En attente de validation par le commerce. Vous recevrez un message dès que c\'est fait.';
  if (c.status == 'no') $('pend').style.display = '';
  $('ask').style.display = $('parb').style.display = ok ? '' : 'none';
  $('pcode').textContent = c.code || '';
  const F = c.fil || [], came = F.filter(f => f.s == 'venu');
  $('perf').innerHTML = `<div><b>${F.length}</b><span>amis inscrits</span></div><div><b>${came.length}</b><span>amis venus</span></div><div><b>${came.length}</b><span>tampons gagnés</span></div>` + (F.length ? `<ul>${F.map(f => `<li><span>${esc(f.n)}</span><span class="note">${f.s == 'venu' ? 'venu · +1 tampon' : 'inscrit'}</span></li>`).join('')}</ul>` : '');
  $('ask').disabled = !!c.req; $('ask').style.opacity = c.req ? .5 : 1;
  $('askn').textContent = c.req ? `Demande envoyée à ${S.m.biz}. Vous recevrez un message quand c'est validé.` : '';
  $('inbox').innerHTML = (c.msgs || []).length ? c.msgs.slice(0, 10).map(m => `<li><b>${esc(S.m.biz)} · ${ago(m.t)}</b>${esc(m.x)}</li>`).join('') : '<li>Aucun message pour le moment.</li>';
  $('cview').innerHTML = cardHTML(c, true); $('hello').textContent = 'Bonjour ' + first(c.name);
  qr($('cview').querySelector('.cq'), 'dellusi:' + SID + ':' + ME, 130);
  $('hist').innerHTML = (c.log || []).slice().sort((a, b) => b - a).map(t => `<li><span>Passage · +1 tampon</span><span class="note">${new Date(t).toLocaleDateString('fr-FR')}</span></li>`).join('') || '<li>Pas encore de passage</li>';
};
$('ask').onclick = () => cliRef(SID, ME).update({ req: Date.now() }).then(() => toast('Demande envoyée'), er => toast(errFr(er)));
$('par').onclick = async () => { const c = S.c[0]; const t = `Viens chez ${S.m.biz} ! Inscris-toi avec mon code ${c.code} et on gagne chacun 1 tampon : ${jlink()}`; try { if (navigator.share) { await navigator.share({ text: t }); return; } await navigator.clipboard.writeText(t); toast('Message copié'); } catch (e) {} };

// ---------- rendu + routes ----------
const all = () => {
  const run = fs => fs.forEach(f => { try { f(); } catch (e) { console.error(e); } });
  document.body.classList.toggle('pro', MODE == 'pro');
  if (!S.m) return;
  if (MODE == 'pro') run([head, kpi, tday, news, reqs, hits, rows, rules, prox, aff, pf]);
  if (MODE == 'cli') run([jv, cview]);
};
const APP = ['tableau', 'profil', 'infos', 'messages', 'proximite', 'clients', 'qr'];
const route = () => {
  let h = (location.hash || '').slice(1);
  let v = ['accueil', 'inscription', 'connexion', 'carte', 'rejoindre', ...APP].includes(h) ? h : '';
  if (MODE == 'pro') { if (!APP.includes(v)) v = 'tableau'; }
  else if (MODE == 'cli') { v = S.c[0] ? 'carte' : 'rejoindre'; }
  else { if (!['accueil', 'inscription', 'connexion'].includes(v)) v = APP.includes(v) ? 'connexion' : 'accueil'; }
  const b = document.body.classList;
  b.toggle('cli', v == 'carte' || v == 'rejoindre'); b.toggle('isstart', v == 'accueil'); b.toggle('isauth', v == 'connexion' || v == 'inscription'); b.toggle('app', APP.includes(v));
  const bv = ['infos', 'messages', 'proximite'].includes(v) ? 'profil' : v;
  document.querySelectorAll('.bn a').forEach(a => a.classList.toggle('on', a.dataset.b == bv));
  $('menu').classList.remove('on');
  document.querySelectorAll('.view').forEach(x => x.classList.toggle('on', x.id == 'v-' + v));
  if (v == 'infos') pf();
  scrollTo(0, 0);
};
addEventListener('hashchange', route);

function watchMe() {
  if (!ME) { S.c = []; S.cl = true; return; }
  let marked = false;
  unsub.push(cliRef(SID, ME).onSnapshot(d => {
    S.c = d.exists ? [{ id: d.id, ...d.data() }] : []; S.cl = true;
    const c = S.c[0];
    if (c && !marked) { marked = true; const sn = c.seen || []; if (Date.now() - Math.max(0, ...sn) > 36e5) cliRef(SID, ME).update({ seen: [...sn, Date.now()].slice(-60) }).catch(() => {}); }
    if (S.m) { all(); route(); loading(false); }
  }, er => { loading(false); toast(errFr(er)); }));
}
async function startClient(sid) {
  MODE = 'cli'; SID = sid; ME = myKey(sid); S.cl = false;
  unsub.push(shopRef(sid).onSnapshot(d => {
    if (!d.exists) { S.m = null; loading(true, 'Ce lien ne correspond à aucune entreprise. Demandez un nouveau QR au commerce.'); return; }
    S.m = d.data(); all(); route(); if (S.cl) loading(false);
  }, er => { loading(true, errFr(er)); }));
  watchMe();
}
function startPro(uid) {
  MODE = 'pro'; SID = uid; S.c = [];
  unsub.push(shopRef(uid).onSnapshot(d => {
    if (!d.exists) { loading(false); return; } // création en cours
    S.m = d.data(); all(); route(); loading(false);
  }, er => { loading(false); toast(errFr(er)); }));
  unsub.push(shopRef(uid).collection('clients').onSnapshot(q => {
    S.c = q.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (b.joined || 0) - (a.joined || 0)); all();
  }, er => toast(errFr(er))));
}

if (location.hash.startsWith('#r-')) { loading(true, 'Ce lien vient de l\'ancienne démo. Demandez le nouveau QR à l\'entreprise.'); throw new Error('ancien lien'); }
auth.onAuthStateChanged(u => {
  if (busy && !u) return;
  stop(); S.m = null; S.c = []; S.cl = false;
  if (u && !u.isAnonymous && !linkSid) { startPro(u.uid); return; }
  const sid = linkSid || savedSid;
  if (linkSid && !u) { auth.signInAnonymously().catch(er => loading(true, errFr(er))); return; }
  if (sid && u && (linkSid || u.isAnonymous)) { startClient(sid).catch(er => loading(true, errFr(er))); return; }
  MODE = 'none'; all(); route(); loading(false);
});
}
