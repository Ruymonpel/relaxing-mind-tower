// 실행: node --test server/
'use strict';
const test = require('node:test'), assert = require('node:assert');
const { createApp, readConfig } = require('./server.js');
const T0 = Date.UTC(2027, 0, 31, 3);

async function setup(over = {}) {
  const st = { t: T0, charges: [], orders: {}, mode: 'ok', ai: 'ok' };
  const j = (status, d) => new Response(JSON.stringify(d), { status });
  const fetchMock = async (url, o = {}) => {
    url = String(url);
    if (url.includes('generativelanguage')) return st.ai === 'ok' ? j(200, { candidates: [{ content: { parts: [{ text: '답' }] } }] }) : j(500, {});
    if (url.includes('youtube/v3')) return j(200, { items: [{ snippet: { title: 'T' }, statistics: { subscriberCount: '12', viewCount: '34', videoCount: '5' } }] });
    assert.equal(o.headers.Authorization, 'Basic ' + Buffer.from('test_sk:').toString('base64'));
    if (url.endsWith('/authorizations/issue')) return j(200, { billingKey: 'BK-secret', cardCompany: '국민', card: { number: '1234****' } });
    if (url.includes('/v1/payments/orders/')) { const id = url.split('/').pop(); return st.orders[id] ? j(200, st.orders[id]) : j(404, { code: 'NOT_FOUND_PAYMENT' }); }
    if (url.includes('/v1/billing/BK-secret')) {
      const b = JSON.parse(o.body); st.charges.push(b); assert.equal(o.headers['Idempotency-Key'], b.orderId);
      if (st.mode === 'decline') return j(400, { code: 'REJECT_CARD_PAYMENT', message: '한도초과' });
      if (st.mode === 'lost-unpaid') throw new Error('timeout');
      st.orders[b.orderId] = { status: 'DONE', orderId: b.orderId, totalAmount: b.amount, paymentKey: 'pk' };
      if (st.mode === 'lost-paid') throw new Error('timeout');
      return j(200, st.orders[b.orderId]);
    }
    throw new Error('예상 밖 호출 ' + url);
  };
  const cfg = readConfig({ DB_FILE: ':memory:', GEMINI_API_KEY: 'g', YOUTUBE_API_KEY: 'y', TOSS_CLIENT_KEY: 'test_ck', TOSS_SECRET_KEY: 'test_sk', BILLING_ENC_KEY: 'ab'.repeat(32), FREE_AI: '2', ...over });
  const app = createApp(cfg, { fetch: fetchMock, now: () => st.t });
  await new Promise(r => app.server.listen(0, r));
  const base = 'http://localhost:' + app.server.address().port;
  const client = () => { let ck = ''; return async (m, p, b, h = {}) => {
    const r = await fetch(base + p, { method: m, redirect: 'manual', headers: { cookie: ck, ...(b ? { 'Content-Type': 'application/json' } : {}), ...h }, body: b && JSON.stringify(b) });
    const sc = r.headers.get('set-cookie'); if (sc) ck = sc.split(';')[0];
    const t = await r.text(); let d; try { d = JSON.parse(t); } catch { d = t; } return { s: r.status, d }; }; };
  const c = client();
  const join = async (x = c, email = 'a@b.co') => { const r = await x('POST', '/api/signup', { email, password: 'password1', agree: true }); assert.equal(r.s, 200); return r; };
  const buy = async (app = 'tower') => { const s = await c('POST', '/api/billing/start', { app }); return c('POST', '/api/billing/confirm', { authKey: 'ak', customerKey: s.d.customerKey }); };
  return { st, app, c, client, join, buy, close: () => { app.server.closeAllConnections(); app.server.close(); } };
}
const pro = async x => (await x.c('GET', '/api/me')).d.user.apps.tower.pro;

test('회원·파일 보호', async () => {
  const x = await setup(); try {
    assert.equal((await x.c('POST', '/api/signup', { email: 'a@b.co', password: 'password1' })).s, 400);
    await x.join(); assert.equal((await x.c('GET', '/api/me')).d.user.email, 'a@b.co');
    assert.equal((await x.client()('POST', '/api/login', { email: 'a@b.co', password: 'wrong-pass' })).s, 401);
    assert.equal((await x.client()('POST', '/api/login', { email: 'a@b.co', password: 'password1' })).s, 200);
    assert.equal((await x.c('POST', '/api/logout', {}, { origin: 'https://evil.com' })).s, 403);
    for (const p of ['/server/server.js', '/app/..%2fserver/server.js', '/app/%2e%2e/server/.env', '/.gitignore', '/index.html']) assert.equal((await x.c('GET', p)).s, 404, p);
    assert.equal((await x.c('POST', '/api/logout', {})).s, 200); assert.equal((await x.c('GET', '/api/me')).d.user, null);
  } finally { x.close(); }
});
test('AI 한도: 동시 호출도 못 넘고, 실패는 차감 안 함', async () => {
  const x = await setup(); try {
    assert.equal((await x.c('POST', '/api/ai', { app: 'tower', parts: 'hi' })).s, 401); await x.join();
    x.st.ai = 'down'; assert.equal((await x.c('POST', '/api/ai', { app: 'tower', parts: 'hi' })).s, 502); assert.equal((await x.c('GET', '/api/me')).d.user.apps.tower.used, 0);
    x.st.ai = 'ok'; const rs = await Promise.all([1, 2, 3, 4].map(() => x.c('POST', '/api/ai', { app: 'tower', parts: 'hi' })));
    assert.deepEqual(rs.map(r => r.s).sort(), [200, 200, 402, 402]);
  } finally { x.close(); }
});
test('구독 → 월말 갱신 → 해지', async () => {
  const x = await setup(); try {
    await x.join(); assert.equal((await x.c('POST', '/api/data/tower', { data: 1 })).s, 402);
    const r = await x.buy(); assert.equal(r.s, 200); assert.ok(r.d.user.apps.tower.pro); assert.equal(x.st.charges[0].amount, 9900);
    assert.equal((await x.c('POST', '/api/billing/start', { app: 'tower' })).s, 409); assert.equal(x.st.charges.length, 1);
    assert.equal(new Date(r.d.user.apps.tower.sub.periodEnd).toISOString().slice(0, 10), '2027-02-28');
    assert.ok(!JSON.stringify(x.app.db.prepare('SELECT * FROM subs').all()).includes('BK-secret'));
    assert.equal((await x.c('POST', '/api/data/tower', { data: { a: 1 } })).s, 200); assert.deepEqual((await x.c('GET', '/api/data/tower')).d.data, { a: 1 });
    assert.equal((await x.c('GET', '/api/youtube?handle=@abc')).d.subs, 12);
    await x.app.processDue(); assert.equal(x.st.charges.length, 1);
    x.st.t = Date.UTC(2027, 1, 28, 4); await Promise.all([x.app.processDue(), x.app.processDue()]); assert.equal(x.st.charges.length, 2);
    // 2월 28일 다음은 다시 31일
    await x.c('POST', '/api/login', { email: 'a@b.co', password: 'password1' });
    const me = (await x.c('POST', '/api/billing/cancel', { app: 'tower' })).d; assert.equal(new Date(me.user.apps.tower.sub.periodEnd).toISOString().slice(0, 10), '2027-03-31'); assert.ok(me.user.apps.tower.pro);
    x.st.t = Date.UTC(2027, 3, 1); await x.app.processDue(); assert.equal(x.st.charges.length, 2);
    await x.c('POST', '/api/login', { email: 'a@b.co', password: 'password1' }); assert.equal(await pro(x), false);
  } finally { x.close(); }
});
test('앱마다 따로 판매: 결제·해지·AI·보관함이 섞이지 않음', async () => {
  const x = await setup({ PRICE_SLEEP: '4900' }); try {
    await x.join(); await x.buy('studio'); const r = await x.buy('sleep'); const a = r.d.user.apps;
    assert.deepEqual([a.studio.pro, a.sleep.pro, a.tower.pro], [true, true, false]);
    assert.deepEqual(x.st.charges.map(c => c.amount), [9900, 4900]); assert.notEqual(x.st.charges[0].customerKey, x.st.charges[1].customerKey); assert.match(x.st.charges[1].orderName, /교대잠/);
    assert.equal((await x.c('POST', '/api/data/studio', { data: 1 })).s, 200); assert.equal((await x.c('POST', '/api/data/tower', { data: 1 })).s, 402);
    assert.equal((await x.c('GET', '/api/youtube?handle=@abc')).s, 402);
    await x.c('POST', '/api/ai', { app: 'studio', parts: 'hi' }); const m = (await x.c('GET', '/api/me')).d.user.apps; assert.deepEqual([m.studio.used, m.tower.used, m.studio.quota, m.tower.quota], [1, 0, 300, 2]);
    assert.equal((await x.c('POST', '/api/billing/start', { app: 'kids' })).s, 400); assert.equal((await x.c('POST', '/api/billing/cancel', {})).s, 400);
    await x.c('POST', '/api/billing/cancel', { app: 'studio' }); x.st.t = Date.UTC(2027, 1, 28, 4); await x.app.processDue();
    assert.equal(x.st.charges.length, 3); assert.equal(x.st.charges[2].amount, 4900); // 해지한 스튜디오는 청구 없음
  } finally { x.close(); }
});
test('정가를 올려도 기존 손님은 동의한 금액 그대로', async () => {
  const x = await setup(); try {
    await x.join(); await x.buy(); x.app.cfg.products.find(p => p.id === 'tower').price = 19900;
    x.st.t = Date.UTC(2027, 1, 28, 4); await x.app.processDue(); assert.equal(x.st.charges[1].amount, 9900);
  } finally { x.close(); }
});
test('응답이 끊겨도 두 번 결제하지 않음', async () => {
  const x = await setup(); try {
    await x.join(); x.st.mode = 'lost-paid'; const r = await x.buy(); assert.equal(r.d.pending, true); assert.equal(await pro(x), false);
    x.st.mode = 'ok'; x.st.t += 11 * 60000; await x.app.processDue(); assert.equal(x.st.charges.length, 1); assert.equal(await pro(x), true);
  } finally { x.close(); }
});
test('첫 결제가 안 됐으면 나중에 몰래 청구하지 않음', async () => {
  const x = await setup(); try {
    await x.join(); x.st.mode = 'lost-unpaid'; await x.buy(); x.st.mode = 'ok'; x.st.t += 11 * 60000; await x.app.processDue();
    assert.equal(x.st.charges.length, 1); assert.equal((await x.c('GET', '/api/me')).d.user.apps.tower.sub, null); assert.equal((await x.buy()).s, 200);
  } finally { x.close(); }
});
test('거절: 첫 결제는 바로 종료, 갱신은 3번 후 종료', async () => {
  const x = await setup(); try {
    await x.join(); x.st.mode = 'decline'; assert.equal((await x.buy()).s, 402); assert.equal(await pro(x), false);
    x.st.mode = 'ok'; await x.buy(); x.st.mode = 'decline'; const n = x.st.charges.length;
    x.st.t = Date.UTC(2027, 1, 28, 4); for (let i = 0; i < 5; i++) { await x.app.processDue(); if (!i) assert.equal(await pro(x).catch(() => true), true); x.st.t += 86400000 + 1; }
    assert.equal(x.st.charges.length - n, 3); assert.equal(x.app.db.prepare('SELECT count(*) n FROM subs').get().n, 0);
  } finally { x.close(); }
});
test('남의 카드 등록 결과는 거부 · 탈퇴 시 삭제', async () => {
  const x = await setup(); try {
    await x.join(); const s = await x.c('POST', '/api/billing/start', { app: 'tower' }); const y = x.client(); await x.join(y, 'c@d.co');
    assert.equal((await y('POST', '/api/billing/confirm', { authKey: 'ak', customerKey: s.d.customerKey })).s, 403);
    await x.buy(); assert.equal((await x.c('POST', '/api/delete-account', { password: 'no-no-no' })).s, 401);
    assert.equal((await x.c('POST', '/api/delete-account', { password: 'password1' })).s, 200);
    assert.equal(x.app.db.prepare('SELECT count(*) n FROM subs').get().n, 0); assert.equal(x.app.db.prepare('SELECT count(*) n FROM payments').get().n, 1);
  } finally { x.close(); }
});
test('실제 결제 키는 사업자 정보·https 없이는 켜지지 않음', () => {
  const live = { TOSS_CLIENT_KEY: 'live_ck', TOSS_SECRET_KEY: 'live_sk', BILLING_ENC_KEY: 'ab'.repeat(32) };
  assert.throws(() => readConfig(live)); assert.throws(() => readConfig({ ...live, BASE_URL: 'https://x.kr' })); assert.throws(() => readConfig({ ...live, TOSS_SECRET_KEY: 'test_sk' }));
  assert.ok(readConfig({ ...live, BASE_URL: 'https://x.kr', BIZ_INFO: 'b', CONTACT: 'c' }).payReady);
});

test('책방: 유료 책은 구독자에게만 전문', async () => {
  const fs = require('node:fs'), dir = fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(), 'bk'));
  fs.writeFileSync(dir + '/blog-1.json', JSON.stringify({ t: '밤', a: '나', ch: [{ h: '1', p: ['가'.repeat(900)] }, { h: '2', p: ['비밀 문장'] }] }));
  const x = await setup({ BOOKS_DIR: dir });
  try {
    assert.equal((await x.c('GET', '/api/books')).d.list[0].n, 2);
    const a = await x.c('GET', '/api/books/blog-1'); assert.equal(a.d.locked, true); assert.ok(!JSON.stringify(a.d).includes('비밀')); assert.ok(a.d.ch[0].p[0].length < 410);
    await x.join(); await x.buy('tower'); assert.equal((await x.c('GET', '/api/books/blog-1')).d.locked, true);
    await x.buy('book'); const b = await x.c('GET', '/api/books/blog-1'); assert.equal(b.d.locked, undefined); assert.equal(b.d.ch[1].p[0], '비밀 문장');
    assert.equal((await x.c('GET', '/api/books/none')).s, 404); assert.notEqual((await x.c('GET', '/api/books/..%2fserver')).s, 200);
  } finally { x.close(); }
});
