const { put, get } = require('@vercel/blob');
const crypto = require('crypto');

const BOOKS = {
  course: { file: 'edutech/books/course.pdf', name: 'Speak-English-Little-Stars-Course-Book.pdf', seed: 'https://bgd26.com/edutech-pdf/speak-english-little-stars-course-book.pdf' },
  vocab1: { file: 'edutech/books/vocab1.pdf', name: 'Vocabulary-Class-1.pdf', seed: 'https://bgd26.com/edutech-pdf/vocabulary-class-1.pdf' },
  vocab2: { file: 'edutech/books/vocab2.pdf', name: 'Vocabulary-Class-2.pdf', seed: 'https://bgd26.com/edutech-pdf/vocabulary-class-2.pdf' },
  vocab3: { file: 'edutech/books/vocab3.pdf', name: 'Vocabulary-Class-3.pdf', seed: 'https://bgd26.com/edutech-pdf/vocabulary-class-3.pdf' },
  vocab4: { file: 'edutech/books/vocab4.pdf', name: 'Vocabulary-Class-4.pdf', seed: 'https://bgd26.com/edutech-pdf/vocabulary-class-4.pdf' },
  vocab5: { file: 'edutech/books/vocab5.pdf', name: 'Vocabulary-Class-5.pdf', seed: 'https://bgd26.com/edutech-pdf/vocabulary-class-5.pdf' },
  vocab6: { file: 'edutech/books/vocab6.pdf', name: 'Vocabulary-Class-6.pdf', seed: 'https://bgd26.com/edutech-pdf/vocabulary-class-6.pdf' },
  vocab7: { file: 'edutech/books/vocab7.pdf', name: 'Vocabulary-Class-7.pdf', seed: 'https://bgd26.com/edutech-pdf/vocabulary-class-7.pdf' },
  vocab8: { file: 'edutech/books/vocab8.pdf', name: 'Vocabulary-Class-8.pdf', seed: 'https://bgd26.com/edutech-pdf/vocabulary-class-8.pdf' },
  vocab9: { file: 'edutech/books/vocab9.pdf', name: 'Vocabulary-Class-9.pdf', seed: 'https://bgd26.com/edutech-pdf/vocabulary-class-9.pdf' },
  'vocab11-12': { file: 'edutech/books/vocab11-12.pdf', name: 'Vocabulary-Class-11-12.pdf', seed: 'https://bgd26.com/edutech-pdf/vocabulary-class-11-12.pdf' },
  wordpower: { file: 'edutech/books/wordpower.pdf', name: 'Word-Power-English-Root-to-Result-Companion.pdf', seed: 'https://bgd26.com/edutech-pdf/word-power-companion.pdf' },
  'wordpower-roots': { file: 'edutech/books/wordpower-roots.pdf', name: 'Word-Power-Roots-Prefixes-Suffixes.pdf', seed: 'https://bgd26.com/edutech-pdf/word-power-roots-prefixes-suffixes.pdf' },
  'crochet-en': { file: 'edutech/books/crochet-en.pdf', name: 'Crochet-Handbook-English.pdf' },
  'crochet-bn': { file: 'edutech/books/crochet-bn.pdf', name: 'Crochet-Handbook-Bangla.pdf' },
};
const DATA = 'edutech/allowed.json';

function normMobile(m) {
  let d = String(m || '').replace(/\D/g, '');
  if (d.startsWith('880')) d = d.slice(2);
  if (!d.startsWith('0')) d = '0' + d;
  return d;
}
function isAdmin(req) {
  const expected = process.env.ADMIN_PASSWORD || '';
  const given = req.headers['x-admin-password'] || '';
  if (!expected || !given) return false;
  const a = Buffer.from(expected), b = Buffer.from(given);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
async function readData() {
  try {
    const r = await get(DATA, { access: 'private', useCache: false });
    if (!r || !r.stream) return { entries: [] };
    const text = await new Response(r.stream).text();
    const j = JSON.parse(text);
    return Array.isArray(j.entries) ? j : { entries: [] };
  } catch (e) { return { entries: [] }; }
}
async function writeData(data) {
  await put(DATA, JSON.stringify(data), { access: 'private', allowOverwrite: true, contentType: 'application/json' });
}
function json(res, code, obj) { res.status(code).json(obj); }

module.exports = async (req, res) => {
  if (req.method !== 'POST') return json(res, 405, { error: 'POST only' });
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
    return json(res, 503, { error: 'setup_needed', message: 'Download system setup baki ache. WhatsApp-e jogajog korun.' });
  }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  const action = body.action;

  try {
    if (action === 'download') {
      const book = BOOKS[body.book];
      if (!book) return json(res, 400, { error: 'unknown_book' });
      const mobile = normMobile(body.mobile);
      if (!/^01\d{9}$/.test(mobile)) return json(res, 400, { error: 'bad_mobile', message: 'Sothik mobile number din (01XXXXXXXXX).' });
      const data = await readData();
      const ok = data.entries.some(e => normMobile(e.mobile) === mobile && (e.books.includes('all') || e.books.includes(body.book)));
      if (!ok) return json(res, 403, { error: 'not_allowed', message: 'Ei number-e download onumoti nei. Payment kore WhatsApp-e janale onumoti deya hobe.' });
      const r = await get(book.file, { access: 'private', useCache: false });
      if (!r || !r.stream) return json(res, 503, { error: 'book_not_uploaded', message: 'Boi ekhono upload hoyni. WhatsApp-e jogajog korun.' });
      const buf = Buffer.from(await new Response(r.stream).arrayBuffer());
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="' + book.name + '"');
      res.setHeader('Content-Length', buf.length);
      return res.status(200).send(buf);
    }

    if (!isAdmin(req)) return json(res, 401, { error: 'admin_password_wrong' });

    if (action === 'admin-list') {
      const data = await readData();
      return json(res, 200, data);
    }
    if (action === 'admin-add') {
      const mobile = normMobile(body.mobile);
      if (!/^01\d{9}$/.test(mobile)) return json(res, 400, { error: 'bad_mobile' });
      const books = Array.isArray(body.books) ? body.books.filter(b => b === 'all' || BOOKS[b]) : [];
      if (!books.length) return json(res, 400, { error: 'no_books' });
      const data = await readData();
      data.entries = data.entries.filter(e => normMobile(e.mobile) !== mobile);
      data.entries.push({ mobile, name: String(body.name || '').slice(0, 80), books, added: new Date().toISOString() });
      await writeData(data);
      return json(res, 200, { ok: true, entries: data.entries });
    }
    if (action === 'admin-remove') {
      const mobile = normMobile(body.mobile);
      const data = await readData();
      data.entries = data.entries.filter(e => normMobile(e.mobile) !== mobile);
      await writeData(data);
      return json(res, 200, { ok: true, entries: data.entries });
    }
    if (action === 'admin-seed') {
      const done = [];
      for (const [id, book] of Object.entries(BOOKS)) {
        if (!book.seed) continue;
        const resp = await fetch(book.seed);
        if (!resp.ok) { done.push(id + ':fetch_failed'); continue; }
        const buf = Buffer.from(await resp.arrayBuffer());
        await put(book.file, buf, { access: 'private', allowOverwrite: true, contentType: 'application/pdf' });
        done.push(id + ':ok');
      }
      return json(res, 200, { ok: true, done });
    }
    if (action === 'admin-upload') {
      const book = BOOKS[body.book];
      if (!book || !body.dataBase64) return json(res, 400, { error: 'bad_upload' });
      const buf = Buffer.from(body.dataBase64, 'base64');
      if (buf.length < 1000 || buf.slice(0, 4).toString() !== '%PDF') return json(res, 400, { error: 'not_pdf' });
      await put(book.file, buf, { access: 'private', allowOverwrite: true, contentType: 'application/pdf' });
      return json(res, 200, { ok: true, book: body.book, size: buf.length });
    }
    return json(res, 400, { error: 'unknown_action' });
  } catch (e) {
    return json(res, 500, { error: 'server_error', message: String(e && e.message || e).slice(0, 200) });
  }
};
