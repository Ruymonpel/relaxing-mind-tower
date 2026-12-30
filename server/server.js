// Relaxing Mind 판매용 서버 — 설치할 패키지 없음 (Node 22.5 이상)
// 하는 일: 회원 · AI 대행(키 숨김) · 사용량 제한 · 토스페이먼츠 자동결제 · 기기 간 보관 · 유튜브 숫자
'use strict';
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const APP_DIR = path.join(__dirname, '..', 'app');
const DAY = 86400000;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
// 앱마다 따로 파는 월 구독. 가격은 .env 의 PRICE_STUDIO 등으로 바꿈
const PRODUCTS = { studio: ['쇼츠 드라마 스튜디오', 9900], tower: ['크리에이터 관제탑', 9900], sleep: ['교대잠', 3900], book: ['달빛 책방', 4900] };
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

function readConfig(env) {
  const c = {
    port: Number(env.PORT) || 8080,
    baseUrl: (env.BASE_URL || 'http://localhost:8080').replace(/\/+$/, ''),
    books: env.BOOKS_DIR || path.join(__dirname, 'books'),
    db: env.DB_FILE || path.join(__dirname, 'data.sqlite'),
    geminiKey: env.GEMINI_API_KEY || '',
    models: (env.GEMINI_MODELS || 'gemini-3.5-flash,gemini-3.8-flash,gemini-3.5-flash-lite').split(',').map(s => s.trim()).filter(Boolean),
    youtubeKey: env.YOUTUBE_API_KEY || '',
    tossClient: env.TOSS_CLIENT_KEY || '',
    tossSecret: env.TOSS_SECRET_KEY || '',
    encKey: env.BILLING_ENC_KEY || '',
    products: Object.entries(PRODUCTS).map(([id, [name, price]]) => ({ id, name, price: Number(env['PRICE_' + id.toUpperCase()]) || price })),
    freeAi: Number(env.FREE_AI) || 10,
    proAi: Number(env.PRO_AI) || 300,
    dailyAi: Number(env.DAILY_AI_LIMIT) || 500,
    trustProxy: env.TRUST_PROXY === '1',
    bizInfo: env.BIZ_INFO || '',
    contact: env.CONTACT || '',
  };
  c.payReady = !!(c.tossClient && c.tossSecret);
  if (c.payReady && !/^[0-9a-f]{64}$/i.test(c.encKey)) throw new Error('BILLING_ENC_KEY가 필요합니다 (64자리 16진수). 만드는 법: openssl rand -hex 32');
  if (c.payReady && /^live_/.test(c.tossClient) !== /^live_/.test(c.tossSecret)) throw new Error('토스 클라이언트 키와 시크릿 키의 종류(test/live)가 서로 다릅니다');
  if (/^live_/.test(c.tossSecret)) {
    if (!c.baseUrl.startsWith('https://')) throw new Error('실제 결제는 https 주소에서만 켤 수 있습니다 (BASE_URL)');
    if (!c.bizInfo || !c.contact) throw new Error('실제 결제를 켜려면 BIZ_INFO(사업자 정보)와 CONTACT(연락처)가 필요합니다');
  }
  return c;
}

function createApp(cfg, deps = {}) {
  const doFetch = deps.fetch || fetch, now = deps.now || Date.now;
  const db = new DatabaseSync(cfg.db);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
  CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL, pw TEXT NOT NULL, customer_key TEXT NOT NULL, created INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS subs(user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, app TEXT NOT NULL, price INTEGER NOT NULL, billing_key TEXT NOT NULL, card TEXT, status TEXT NOT NULL, period_end INTEGER NOT NULL, anchor_day INTEGER NOT NULL, cancel_at_end INTEGER NOT NULL DEFAULT 0, retry_at INTEGER NOT NULL DEFAULT 0, fails INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(user_id,app));
  CREATE TABLE IF NOT EXISTS payments(order_id TEXT PRIMARY KEY, user_id INTEGER NOT NULL, app TEXT NOT NULL, amount INTEGER NOT NULL, status TEXT NOT NULL, payment_key TEXT, error TEXT, created INTEGER NOT NULL, paid_at INTEGER);
  CREATE TABLE IF NOT EXISTS usage(user_id INTEGER NOT NULL, app TEXT NOT NULL, month TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY(user_id,app,month));
  CREATE TABLE IF NOT EXISTS daily(day TEXT PRIMARY KEY, n INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS data(user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, app TEXT NOT NULL, json TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY(user_id,app));`);
  const get = (q, ...a) => db.prepare(q).get(...a), run = (q, ...a) => db.prepare(q).run(...a), all = (q, ...a) => db.prepare(q).all(...a);

  // ── 공통 ──
  const sha = s => crypto.createHash('sha256').update(s).digest('hex');
  const kst = t => new Date(t + 9 * 3600000).toISOString();
  const hits = new Map();
  function limit(key, max, windowMs) {
    const t = now(); let h = hits.get(key);
    if (!h || h.until < t) hits.set(key, h = { n: 0, until: t + windowMs });
    if (++h.n > max) throw new HttpError(429, '시도가 너무 많습니다. 잠시 후 다시 해 주세요');
    if (hits.size > 20000) for (const [k, v] of hits) if (v.until < t) hits.delete(k);
  }
  const scrypt = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw, salt, 32, (e, k) => e ? no(e) : ok(k)));
  async function hashPw(pw) { const s = crypto.randomBytes(16); return s.toString('hex') + ':' + (await scrypt(pw, s)).toString('hex'); }
  async function checkPw(pw, stored) { const [s, h] = stored.split(':'); return crypto.timingSafeEqual(await scrypt(pw, Buffer.from(s, 'hex')), Buffer.from(h, 'hex')); }
  function seal(text) {
    const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', Buffer.from(cfg.encKey, 'hex'), iv);
    const body = Buffer.concat([c.update(text, 'utf8'), c.final()]);
    return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64');
  }
  function unseal(b64) {
    const b = Buffer.from(b64, 'base64'), d = crypto.createDecipheriv('aes-256-gcm', Buffer.from(cfg.encKey, 'hex'), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8');
  }

  // ── 회원 ──
  function cookie(token, maxAge) { return `rm_sid=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${cfg.baseUrl.startsWith('https') ? '; Secure' : ''}`; }
  function login(userId) {
    const token = crypto.randomBytes(32).toString('hex');
    run('DELETE FROM sessions WHERE expires<?', now());
    run('INSERT INTO sessions VALUES(?,?,?)', sha(token), userId, now() + 30 * DAY);
    return cookie(token, 30 * 86400);
  }
  function tokenOf(req) { const m = /(?:^|;\s*)rm_sid=([0-9a-f]{64})/.exec(req.headers.cookie || ''); return m && sha(m[1]); }
  function userOf(req) { const t = tokenOf(req); return t && get('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?', t, now()); }
  const subOf = (id, app) => get('SELECT * FROM subs WHERE user_id=? AND app=?', id, app);
  const productOf = app => { const p = cfg.products.find(x => x.id === app); if (!p) throw new HttpError(400, '판매하는 앱이 아닙니다'); return p; };
  const customerKey = (u, app) => u.customer_key + '-' + app; // 앱마다 카드 등록이 따로
  // 갱신 결제가 실패해도 3일 동안은 다시 시도하면서 이용을 유지
  const isPro = s => !!s && (s.status === 'active' || s.status === 'past_due') && now() < s.period_end + 3 * DAY;
  const month = () => kst(now()).slice(0, 7);
  function meJson(u) {
    const base = { payReady: cfg.payReady, testMode: cfg.payReady && !/^live_/.test(cfg.tossSecret), aiReady: !!cfg.geminiKey, products: cfg.products, freeAi: cfg.freeAi, proAi: cfg.proAi, bizInfo: cfg.bizInfo, contact: cfg.contact };
    if (!u) return { ...base, user: null };
    const apps = {};
    for (const { id } of cfg.products) {
      const s = subOf(u.id, id), pro = isPro(s);
      apps[id] = { pro, used: get('SELECT n FROM usage WHERE user_id=? AND app=? AND month=?', u.id, id, month())?.n || 0, quota: pro ? cfg.proAi : cfg.freeAi, sub: s ? { status: s.status, price: s.price, periodEnd: s.period_end, cancelAtEnd: !!s.cancel_at_end, card: s.card } : null };
    }
    return { ...base, user: { email: u.email, apps } };
  }

  function readBook(id) { const f = path.join(cfg.books, id + '.json'); if (!fs.existsSync(f)) throw new HttpError(404, '없는 책입니다'); return { id, ...JSON.parse(fs.readFileSync(f, 'utf8')) }; }

  // ── AI 대행 ──
  async function ai(u, body) {
    if (!cfg.geminiKey) throw new HttpError(503, 'AI가 아직 준비되지 않았습니다');
    const { id: app } = productOf(body.app);
    const parts = typeof body.parts === 'string' ? [{ text: body.parts }] : body.parts;
    if (!Array.isArray(parts) || !parts.length || parts.length > 4) throw new HttpError(400, '잘못된 요청입니다');
    let len = 0, imgs = 0;
    const clean = parts.map(p => {
      if (typeof p?.text === 'string') { len += p.text.length; return { text: p.text }; }
      const d = p?.inline_data;
      if (d && /^image\/(jpeg|png|webp)$/.test(d.mime_type) && typeof d.data === 'string' && d.data.length < 1.5e6 && ++imgs === 1) return { inline_data: { mime_type: d.mime_type, data: d.data } };
      throw new HttpError(400, '잘못된 요청입니다');
    });
    if (len > 40000) throw new HttpError(413, '내용이 너무 깁니다');
    limit('ai:' + u.id, 10, 60000);
    const m = month(), day = kst(now()).slice(0, 10), pro = isPro(subOf(u.id, app)), quota = pro ? cfg.proAi : cfg.freeAi;
    if ((get('SELECT n FROM usage WHERE user_id=? AND app=? AND month=?', u.id, app, m)?.n || 0) >= quota) throw new HttpError(402, pro ? `이번 달 AI ${quota}회를 모두 썼습니다` : `무료 AI ${quota}회를 모두 썼습니다. 구독하면 월 ${cfg.proAi}회까지 쓸 수 있습니다`);
    if ((get('SELECT n FROM daily WHERE day=?', day)?.n || 0) >= cfg.dailyAi) throw new HttpError(503, '오늘 AI 사용이 몰려 마감됐습니다. 내일 다시 이용해 주세요');
    // 먼저 차감하고, 실패하면 돌려줌 (동시에 여러 번 눌러도 한도를 넘지 않음)
    const add = d => { run('INSERT INTO usage VALUES(?,?,?,1) ON CONFLICT DO UPDATE SET n=n+?', u.id, app, m, d); run('INSERT INTO daily VALUES(?,1) ON CONFLICT DO UPDATE SET n=n+?', day, d); };
    add(1);
    try {
      const payload = { contents: [{ role: 'user', parts: clean }], generationConfig: { temperature: 0.7, maxOutputTokens: 16384, ...(body.json ? { responseMimeType: 'application/json' } : {}) } };
      let last = 0;
      for (const model of cfg.models) {
        let r;
        try { r = await doFetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.geminiKey }, body: JSON.stringify(payload), signal: AbortSignal.timeout(90000) }); }
        catch { last = 0; continue; }
        const d = await r.json().catch(() => ({}));
        if (r.ok) {
          const text = (d.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
          if (!text) throw new HttpError(502, 'AI가 답을 만들지 못했습니다. 표현을 조금 바꿔 다시 해 주세요');
          return { text };
        }
        last = r.status; console.error('[ai]', model, r.status, d.error?.message || '');
        if (![404, 429, 500, 503].includes(r.status)) break;
      }
      throw new HttpError(502, 'AI가 지금 바쁩니다. 1~2분 뒤 다시 해 주세요' + (last ? ` (${last})` : ''));
    } catch (e) { add(-1); throw e; }
  }

  // ── 토스페이먼츠 자동결제 ──
  async function toss(method, p, body, idem) {
    const headers = { Authorization: 'Basic ' + Buffer.from(cfg.tossSecret + ':').toString('base64') };
    if (body) headers['Content-Type'] = 'application/json';
    if (idem) headers['Idempotency-Key'] = idem;
    try {
      const r = await doFetch('https://api.tosspayments.com' + p, { method, headers, body: body && JSON.stringify(body), signal: AbortSignal.timeout(60000) });
      const d = await r.json().catch(() => null);
      return { status: r.status, ok: r.ok && !!d, d: d || {} };
    } catch (e) { return { status: 0, ok: false, d: { message: String(e.message) } }; } // 응답을 못 받음 = 결제 여부 모름
  }
  function addMonth(t, anchor) {
    const d = new Date(t + 9 * 3600000), y = d.getUTCFullYear(), m = d.getUTCMonth() + 1;
    const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return Date.UTC(y, m, Math.min(anchor, last), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()) - 9 * 3600000;
  }
  const isPaid = (r, p) => r.ok && r.d.status === 'DONE' && r.d.orderId === p.order_id && r.d.totalAmount === p.amount;
  // 결과: 'paid' | 'failed' | 'unknown'. 같은 주문번호를 다시 써서 두 번 결제되지 않게 함
  async function charge(u, s, p, isRetry) {
    if (isRetry) {
      const q = await toss('GET', '/v1/payments/orders/' + encodeURIComponent(p.order_id));
      if (isPaid(q, p)) return finish(p, 'paid', q.d);
      if (q.status !== 404 && !(q.ok && ['ABORTED', 'EXPIRED'].includes(q.d.status))) return 'unknown';
      if (q.ok) return finish(p, 'failed', { message: q.d.failure?.message || q.d.status });
      // 첫 결제가 안 된 게 확인되면 나중에 몰래 청구하지 않고 끝냄 (손님이 다시 신청)
      if (s.status === 'pending') return finish(p, 'failed', { message: '첫 결제가 완료되지 않았습니다' });
    }
    const r = await toss('POST', '/v1/billing/' + encodeURIComponent(unseal(s.billing_key)), { customerKey: customerKey(u, s.app), amount: p.amount, orderId: p.order_id, orderName: productOf(s.app).name + ' 1개월', customerEmail: u.email }, p.order_id);
    if (isPaid(r, p)) return finish(p, 'paid', r.d);
    // 4xx만 확실한 거절. 시간 초과·5xx·중복 처리 중은 다음 점검 때 조회로 확인
    if (r.status >= 400 && r.status < 500 && ![408, 409, 429].includes(r.status) && !(r.status === 401 && s.status !== 'pending') && !/ALREADY|IDEMPOTENT/.test(r.d.code || '')) return finish(p, 'failed', r.d);
    console.error('[pay] 결과 확인 필요', p.order_id, r.status, r.d.code || r.d.message || '');
    return 'unknown';
  }
  function finish(p, status, d) {
    run('UPDATE payments SET status=?, payment_key=?, error=?, paid_at=? WHERE order_id=?', status, d.paymentKey || null, status === 'paid' ? null : `${d.code || ''} ${d.message || ''}`.trim(), status === 'paid' ? now() : null, p.order_id);
    return status;
  }
  const busy = new Set();
  async function locked(id, fn) {
    if (busy.has(id)) throw new HttpError(409, '결제를 처리하고 있습니다. 잠시 후 확인해 주세요');
    busy.add(id); try { return await fn(); } finally { busy.delete(id); }
  }
  async function bill(u, app) { // 현재 구독 상태에 맞게 한 번 청구하고 상태를 바꿈
    const s = subOf(u.id, app);
    let p = get("SELECT * FROM payments WHERE user_id=? AND app=? AND status='pending'", u.id, app); const retry = !!p;
    if (!p) {
      const id = `rm-${u.id}-${crypto.randomBytes(9).toString('hex')}`;
      run("INSERT INTO payments(order_id,user_id,app,amount,status,created) VALUES(?,?,?,?,'pending',?)", id, u.id, app, s.price, now());
      p = get('SELECT * FROM payments WHERE order_id=?', id);
    }
    const res = await charge(u, s, p, retry);
    if (res === 'paid') {
      const from = s.status === 'pending' || now() > s.period_end + 3 * DAY ? now() : s.period_end;
      run("UPDATE subs SET status='active', period_end=?, fails=0, retry_at=0 WHERE user_id=? AND app=?", addMonth(from, s.anchor_day), u.id, app);
    } else if (res === 'failed') {
      const fails = s.fails + 1;
      if (s.status === 'pending' || fails >= 3) run('DELETE FROM subs WHERE user_id=? AND app=?', u.id, app);
      else run("UPDATE subs SET status='past_due', fails=?, retry_at=? WHERE user_id=? AND app=?", fails, now() + DAY, u.id, app);
    } else run('UPDATE subs SET retry_at=? WHERE user_id=? AND app=?', now() + 10 * 60000, u.id, app);
    return res;
  }
  async function subscribe(u, app, authKey) {
    const product = productOf(app);
    if (!cfg.payReady) throw new HttpError(503, '결제가 아직 준비되지 않았습니다');
    if (typeof authKey !== 'string' || !authKey || authKey.length > 400) throw new HttpError(400, '카드 등록 정보가 없습니다');
    return locked(u.id, async () => {
      if (subOf(u.id, app)) throw new HttpError(409, '이미 구독 중이거나 결제를 확인하고 있습니다');
      const r = await toss('POST', '/v1/billing/authorizations/issue', { authKey, customerKey: customerKey(u, app) });
      if (!r.ok || !r.d.billingKey) throw new HttpError(402, '카드 등록에 실패했습니다: ' + (r.d.message || '다시 시도해 주세요'));
      const card = [r.d.cardCompany, r.d.card?.number || r.d.cardNumber].filter(Boolean).join(' ').slice(0, 60);
      run("INSERT INTO subs(user_id,app,price,billing_key,card,status,period_end,anchor_day) VALUES(?,?,?,?,?,'pending',0,?)", u.id, app, product.price, seal(r.d.billingKey), card, Number(kst(now()).slice(8, 10)));
      const res = await bill(u, app);
      if (res === 'failed') throw new HttpError(402, '결제가 거절됐습니다: ' + (get('SELECT error FROM payments WHERE user_id=? AND app=? ORDER BY created DESC, rowid DESC', u.id, app)?.error || ''));
      return { pending: res === 'unknown', ...meJson(u) };
    });
  }
  async function cancel(u, app) {
    productOf(app);
    return locked(u.id, async () => {
      const s = subOf(u.id, app);
      if (!s) throw new HttpError(400, '구독 중이 아닙니다');
      if (get("SELECT 1 FROM payments WHERE user_id=? AND app=? AND status='pending'", u.id, app)) throw new HttpError(409, '결제 결과를 확인하고 있습니다. 10분쯤 뒤 다시 해지해 주세요');
      if (s.status === 'past_due') run('DELETE FROM subs WHERE user_id=? AND app=?', u.id, app);
      else run('UPDATE subs SET cancel_at_end=1 WHERE user_id=? AND app=?', u.id, app);
      return meJson(u);
    });
  }
  async function processDue() {
    if (!cfg.payReady) return;
    for (const { user_id: id, app } of all('SELECT user_id, app FROM subs WHERE period_end<=? AND retry_at<=?', now(), now())) {
      try {
        await locked(id, async () => {
          const s = subOf(id, app); if (!s || s.period_end > now() || s.retry_at > now()) return;
          if (s.cancel_at_end) { run('DELETE FROM subs WHERE user_id=? AND app=?', id, app); return; }
          await bill(get('SELECT * FROM users WHERE id=?', id), app);
        });
      } catch (e) { console.error('[renew]', id, app, e.message); }
    }
  }

  // ── 유튜브 공개 숫자 ──
  const ytCache = new Map();
  async function youtube(u, handle) {
    if (!isPro(subOf(u.id, 'tower'))) throw new HttpError(402, '유튜브 자동 불러오기는 관제탑 구독 기능입니다');
    if (!cfg.youtubeKey) throw new HttpError(503, '유튜브 연동이 아직 준비되지 않았습니다');
    const h = String(handle || '').trim().replace(/^https?:\/\/(www\.|m\.)?youtube\.com\//, '').replace(/^@/, '').split(/[/?]/)[0];
    if (!/^[\p{L}\p{N}._·-]{2,60}$/u.test(h)) throw new HttpError(400, '채널 핸들을 @이름 형식으로 적어 주세요');
    const c = ytCache.get(h); if (c && c.t > now() - 3600000) return c.v;
    limit('yt:' + u.id, 20, 3600000);
    const r = await doFetch('https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&forHandle=' + encodeURIComponent('@' + h), { headers: { 'x-goog-api-key': cfg.youtubeKey }, signal: AbortSignal.timeout(15000) }).catch(() => null);
    if (!r || !r.ok) throw new HttpError(502, '유튜브에서 숫자를 받지 못했습니다');
    const it = (await r.json()).items?.[0]; if (!it) throw new HttpError(404, '그 핸들의 채널을 찾지 못했습니다');
    const st = it.statistics || {}, v = { title: it.snippet?.title || '', subs: st.hiddenSubscriberCount ? null : Number(st.subscriberCount), views: Number(st.viewCount), videos: Number(st.videoCount) };
    if (ytCache.size > 5000) ytCache.clear();
    ytCache.set(h, { t: now(), v }); return v;
  }

  // ── 주소 ──
  async function api(req, res, url, body, ip) {
    const key = req.method + ' ' + url.pathname, u = userOf(req);
    if (key === 'GET /api/me') return meJson(u);
    // 책방: 유료 책은 공개 폴더가 아니라 BOOKS_DIR 에 두고, 구독자에게만 전문을 보냄
    if (key === 'GET /api/books') return { list: fs.existsSync(cfg.books) ? fs.readdirSync(cfg.books).filter(f => /^[a-z0-9-]{1,40}\.json$/.test(f)).map(f => { const b = readBook(f.slice(0, -5)); return { id: b.id, t: b.t, a: b.a, d: b.d || '', n: b.ch.length }; }) : [] };
    const bk = /^GET \/api\/books\/([a-z0-9-]{1,40})$/.exec(key);
    if (bk) {
      const b = readBook(bk[1]); if (u && isPro(subOf(u.id, 'book'))) return b;
      return { ...b, locked: true, ch: [{ h: b.ch[0].h, p: [b.ch[0].p.join('\n').slice(0, 400) + '…'] }] };
    }
    if (key === 'POST /api/signup' || key === 'POST /api/login') {
      const email = String(body.email || '').trim().toLowerCase(), pw = String(body.password || '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) throw new HttpError(400, '이메일을 확인해 주세요');
      if (pw.length < 8 || pw.length > 200) throw new HttpError(400, '비밀번호는 8자 이상이어야 합니다');
      let id;
      if (url.pathname === '/api/signup') {
        limit('signup:' + ip, 5, 3600000);
        if (body.agree !== true) throw new HttpError(400, '이용약관과 개인정보 처리방침에 동의해 주세요');
        const hash = await hashPw(pw);
        try { id = Number(run('INSERT INTO users(email,pw,customer_key,created) VALUES(?,?,?,?)', email, hash, crypto.randomUUID(), now()).lastInsertRowid); }
        catch (e) { if (/UNIQUE/.test(e.message)) throw new HttpError(409, '이미 가입된 이메일입니다. 로그인해 주세요'); throw e; }
      } else {
        limit('login:' + ip, 20, 15 * 60000); limit('login:' + email, 10, 15 * 60000);
        const x = get('SELECT * FROM users WHERE email=?', email);
        if (!(await checkPw(pw, x ? x.pw : '00'.repeat(16) + ':' + '00'.repeat(32))) || !x) throw new HttpError(401, '이메일 또는 비밀번호가 맞지 않습니다');
        id = x.id;
      }
      res.setHeader('Set-Cookie', login(id));
      return meJson(get('SELECT * FROM users WHERE id=?', id));
    }
    if (!u) throw new HttpError(401, '로그인이 필요합니다');
    if (key === 'POST /api/logout') { run('DELETE FROM sessions WHERE token=?', tokenOf(req)); res.setHeader('Set-Cookie', cookie('', 0)); return meJson(null); }
    if (key === 'POST /api/delete-account') {
      limit('del:' + u.id, 5, 15 * 60000);
      if (!(await checkPw(String(body.password || ''), u.pw))) throw new HttpError(401, '비밀번호가 맞지 않습니다');
      return locked(u.id, async () => {
        if (get("SELECT 1 FROM payments WHERE user_id=? AND status='pending'", u.id)) throw new HttpError(409, '결제 결과를 확인하고 있습니다. 10분쯤 뒤 다시 해 주세요');
        run('DELETE FROM usage WHERE user_id=?', u.id); run('DELETE FROM users WHERE id=?', u.id); // 결제 기록만 법정 보관
        res.setHeader('Set-Cookie', cookie('', 0)); return meJson(null);
      });
    }
    if (key === 'POST /api/ai') return ai(u, body);
    if (key === 'GET /api/youtube') return youtube(u, url.searchParams.get('handle'));
    if (key === 'POST /api/billing/start') {
      if (!cfg.payReady) throw new HttpError(503, '결제가 아직 준비되지 않았습니다');
      const { id: app } = productOf(body.app), back = `${cfg.baseUrl}/app/${app}/?billing=`;
      if (subOf(u.id, app)) throw new HttpError(409, '이미 구독 중이거나 결제를 확인하고 있습니다');
      return { clientKey: cfg.tossClient, customerKey: customerKey(u, app), email: u.email, successUrl: back + 'success', failUrl: back + 'fail' };
    }
    if (key === 'POST /api/billing/confirm') { const p = cfg.products.find(x => customerKey(u, x.id) === body.customerKey); if (!p) throw new HttpError(403, '카드를 등록한 계정과 로그인한 계정이 다릅니다'); return subscribe(u, p.id, body.authKey); }
    if (key === 'POST /api/billing/cancel') return cancel(u, body.app);
    if (key === 'POST /api/billing/resume') return locked(u.id, async () => { run('UPDATE subs SET cancel_at_end=0 WHERE user_id=? AND app=? AND period_end>?', u.id, productOf(body.app).id, now()); return meJson(u); });
    if (key === 'GET /api/billing/history') return { list: all('SELECT order_id AS orderId, app, amount, status, created, paid_at AS paidAt FROM payments WHERE user_id=? ORDER BY created DESC LIMIT 24', u.id) };
    const m = /^\/api\/data\/(\w+)$/.exec(url.pathname);
    if (m && cfg.products.some(p => p.id === m[1])) {
      if (req.method === 'GET') { const r = get('SELECT json,updated FROM data WHERE user_id=? AND app=?', u.id, m[1]); return r ? { data: JSON.parse(r.json), updated: r.updated } : { data: null }; }
      if (req.method === 'POST') {
        if (!isPro(subOf(u.id, m[1]))) throw new HttpError(402, '기기 간 보관은 구독 기능입니다');
        run('INSERT INTO data VALUES(?,?,?,?) ON CONFLICT DO UPDATE SET json=excluded.json, updated=excluded.updated', u.id, m[1], JSON.stringify(body.data ?? null), now());
        return { updated: now() };
      }
    }
    throw new HttpError(404, '없는 주소입니다');
  }

  function readBody(req) {
    return new Promise((ok, no) => {
      let n = 0; const a = [];
      req.on('data', c => { n += c.length; if (n > 3e6) { no(new HttpError(413, '용량이 너무 큽니다')); req.resume(); a.length = 0; } else a.push(c); });
      req.on('end', () => { try { const v = JSON.parse(Buffer.concat(a).toString() || '{}'); ok(v && typeof v === 'object' ? v : {}); } catch { no(new HttpError(400, '잘못된 요청입니다')); } });
      req.on('error', no);
    });
  }
  function serveFile(req, res, pathname) {
    let p; try { p = decodeURIComponent(pathname); } catch { p = ''; }
    if (p === '/' || p === '/app') { res.writeHead(302, { Location: '/app/' }); return res.end(); }
    const f = path.normalize(path.join(APP_DIR, p.replace(/^\/app/, ''), p.endsWith('/') ? 'index.html' : ''));
    const type = MIME[path.extname(f)];
    if (p.startsWith('/app/') && !path.extname(f)) { res.writeHead(302, { Location: pathname + '/' }); return res.end(); }
    if (!p.startsWith('/app/') || !f.startsWith(APP_DIR + path.sep) || !type || !fs.existsSync(f)) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('페이지를 찾을 수 없습니다'); }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
    req.method === 'HEAD' ? res.end() : fs.createReadStream(f).pipe(res);
  }
  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('X-Frame-Options', 'SAMEORIGIN'); res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    let url; try { url = new URL(req.url, 'http://x'); } catch { res.writeHead(400); return res.end(); }
    if (!url.pathname.startsWith('/api/')) { if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405); return res.end(); } return serveFile(req, res, url.pathname); }
    let status = 200, out;
    try {
      let body = {};
      if (req.method === 'POST') {
        // 다른 사이트가 몰래 보내는 요청 차단
        if (req.headers.origin && req.headers.origin !== new URL(cfg.baseUrl).origin) throw new HttpError(403, '허용되지 않은 접근입니다');
        if (!/^application\/json/.test(req.headers['content-type'] || '')) throw new HttpError(415, '잘못된 요청입니다');
        body = await readBody(req);
      }
      const ip = (cfg.trustProxy && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim()) || req.socket.remoteAddress;
      out = await api(req, res, url, body, ip);
    } catch (e) {
      status = e.status || 500; if (status === 500) console.error(e);
      out = { error: status === 500 ? '서버에 문제가 생겼습니다. 잠시 후 다시 해 주세요' : e.message };
    }
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(out));
  });
  async function resetPassword(email) {
    const pw = crypto.randomBytes(9).toString('base64url'), u = get('SELECT id FROM users WHERE email=?', String(email).toLowerCase());
    if (!u) return null;
    run('UPDATE users SET pw=? WHERE id=?', await hashPw(pw), u.id); run('DELETE FROM sessions WHERE user_id=?', u.id); return pw;
  }
  return { server, db, cfg, processDue, resetPassword, addMonth };
}

module.exports = { createApp, readConfig };

if (require.main === module) {
  const envFile = path.join(__dirname, '.env');
  if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
  let cfg; try { cfg = readConfig(process.env); } catch (e) { console.error('설정 오류:', e.message); process.exit(1); }
  const app = createApp(cfg);
  if (process.argv[2] === 'reset-password') {
    app.resetPassword(process.argv[3] || '').then(pw => console.log(pw ? '새 임시 비밀번호: ' + pw : '그 이메일의 회원이 없습니다'));
  } else {
    app.server.listen(cfg.port, () => console.log(`실행 중: ${cfg.baseUrl}/app/  | AI ${cfg.geminiKey ? '켜짐' : '꺼짐'} | 결제 ${cfg.payReady ? (/^live_/.test(cfg.tossSecret) ? '실제' : '테스트') : '꺼짐'}`));
    const tick = () => app.processDue().catch(e => console.error('[renew]', e)); tick(); setInterval(tick, 5 * 60000);
  }
}
