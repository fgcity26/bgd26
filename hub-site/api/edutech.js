const { put, get, list, del } = require('@vercel/blob');
const crypto = require('crypto');

const BOOKS = {
  course: { file: 'edutech/books/course.pdf', name: 'Speak-English-Little-Stars-Course-Book.pdf' },
  vocab1: { file: 'edutech/books/vocab1.pdf', name: 'Vocabulary-Class-1.pdf' },
  vocab2: { file: 'edutech/books/vocab2.pdf', name: 'Vocabulary-Class-2.pdf' },
  vocab3: { file: 'edutech/books/vocab3.pdf', name: 'Vocabulary-Class-3.pdf' },
  vocab4: { file: 'edutech/books/vocab4.pdf', name: 'Vocabulary-Class-4.pdf' },
  vocab5: { file: 'edutech/books/vocab5.pdf', name: 'Vocabulary-Class-5.pdf' },
  vocab6: { file: 'edutech/books/vocab6.pdf', name: 'Vocabulary-Class-6.pdf' },
  vocab7: { file: 'edutech/books/vocab7.pdf', name: 'Vocabulary-Class-7.pdf' },
  vocab8: { file: 'edutech/books/vocab8.pdf', name: 'Vocabulary-Class-8.pdf' },
  vocab9: { file: 'edutech/books/vocab9.pdf', name: 'Vocabulary-Class-9.pdf' },
  'vocab11-12': { file: 'edutech/books/vocab11-12.pdf', name: 'Vocabulary-Class-11-12.pdf' },
  wordpower: { file: 'edutech/books/wordpower.pdf', name: 'Word-Power-English-Root-to-Result-Companion.pdf' },
  'wordpower-roots': { file: 'edutech/books/wordpower-roots.pdf', name: 'Word-Power-Roots-Prefixes-Suffixes.pdf' },
  'crochet-en': { file: 'edutech/books/crochet-en.pdf', name: 'Crochet-Handbook-English.pdf' },
  'crochet-bn': { file: 'edutech/books/crochet-bn.pdf', name: 'Crochet-Handbook-Bangla.pdf' },
  'export-bn': { file: 'edutech/books/export-bn.pdf', name: 'Adhunik-Roptani-Byabsha-Bangla.pdf' },
  'export-en': { file: 'edutech/books/export-en.pdf', name: 'Modern-Export-Business-English.pdf' },
  'visa-bn': { file: 'edutech/books/visa-bn.pdf', name: 'Visa-Air-Ticketing-Bangla.pdf' },
  'visa-en': { file: 'edutech/books/visa-en.pdf', name: 'Visa-Air-Ticketing-English.pdf' },
  'wordpower-model': { file: 'edutech/books/wordpower-model.pdf', name: 'Word-Power-Model-Question.pdf' },
  'wordpower-answer': { file: 'edutech/books/wordpower-answer.pdf', name: 'Word-Power-Answer-Key.pdf' },
  'dropshipping-bn': { file: 'edutech/books/dropshipping-bn.pdf', name: 'Dropshipping-Guide-Bangla.pdf' },
  'dropshipping-en': { file: 'edutech/books/dropshipping-en.pdf', name: 'Dropshipping-Guide-English.pdf' },
  'academic-word-power': { file: 'edutech/books/academic-word-power.pdf', name: 'Academic-Word-Power.pdf' },
  'academic-word-power-answer': { file: 'edutech/books/academic-word-power-answer.pdf', name: 'Academic-Word-Power-Answer-Book.pdf' },
  'olympiad-beginners': { file: 'edutech/books/olympiad-beginners.pdf', name: 'English-Olympiad-Beginners-Practice-Book.pdf' },
  'olympiad-beginners-answer': { file: 'edutech/books/olympiad-beginners-answer.pdf', name: 'English-Olympiad-Beginners-Answer-Key.pdf' },
  'olympiad-kids': { file: 'edutech/books/olympiad-kids.pdf', name: 'English-Olympiad-Kids-Practice-Book.pdf' },
  'olympiad-kids-answer': { file: 'edutech/books/olympiad-kids-answer.pdf', name: 'English-Olympiad-Kids-Answer-Key.pdf' },
  'olympiad-small-starts': { file: 'edutech/books/olympiad-small-starts.pdf', name: 'English-Olympiad-Small-Starts-Practice-Book.pdf' },
  'olympiad-small-starts-answer': { file: 'edutech/books/olympiad-small-starts-answer.pdf', name: 'English-Olympiad-Small-Starts-Answer-Key.pdf' },
  'olympiad-juniors': { file: 'edutech/books/olympiad-juniors.pdf', name: 'English-Olympiad-Juniors-Practice-Book.pdf' },
  'olympiad-juniors-answer': { file: 'edutech/books/olympiad-juniors-answer.pdf', name: 'English-Olympiad-Juniors-Answer-Key.pdf' },
  'olympiad-high-flyers': { file: 'edutech/books/olympiad-high-flyers.pdf', name: 'English-Olympiad-High-Flyers-Practice-Book.pdf' },
  'olympiad-high-flyers-answer': { file: 'edutech/books/olympiad-high-flyers-answer.pdf', name: 'English-Olympiad-High-Flyers-Answer-Key.pdf' },
  'olympiad-trailblazers': { file: 'edutech/books/olympiad-trailblazers.pdf', name: 'English-Olympiad-Trailblazers-Practice-Book.pdf' },
  'olympiad-trailblazers-answer': { file: 'edutech/books/olympiad-trailblazers-answer.pdf', name: 'English-Olympiad-Trailblazers-Answer-Key.pdf' },
  'olympiad-seniors': { file: 'edutech/books/olympiad-seniors.pdf', name: 'English-Olympiad-Seniors-Practice-Book.pdf' },
  'olympiad-seniors-answer': { file: 'edutech/books/olympiad-seniors-answer.pdf', name: 'English-Olympiad-Seniors-Answer-Key.pdf' },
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
  await put(DATA, JSON.stringify(data), { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json' });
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
      // Public PDFs are 30% previews now; full books must be uploaded via admin-upload
      // so a full book is never fetched from a public URL.
      return json(res, 400, { error: 'use_admin_upload', message: 'Public PDF ekhon 30% preview. Sompurno boi admin page theke upload korun.' });
    }
    if (action === 'admin-upload') {
      const book = BOOKS[body.book];
      if (!book || !body.dataBase64) return json(res, 400, { error: 'bad_upload' });
      const buf = Buffer.from(body.dataBase64, 'base64');
      if (buf.length < 1000 || buf.slice(0, 4).toString() !== '%PDF') return json(res, 400, { error: 'not_pdf' });
      await put(book.file, buf, { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/pdf' });
      return json(res, 200, { ok: true, book: body.book, size: buf.length });
    }
    if (action === 'admin-books' || action === 'admin-dedupe') {
      // Each book lives at one fixed pathname, so re-uploading overwrites the
      // same copy. This lists what is really in the gate and, for dedupe,
      // deletes only non-canonical copies (e.g. random-suffix leftovers)
      // whose canonical book is present. Canonical books are never deleted.
      const canonical = new Map(Object.entries(BOOKS).map(([k, b]) => [b.file, k]));
      const blobs = [];
      let cursor;
      do {
        const page = await list({ prefix: 'edutech/books/', limit: 1000, cursor });
        blobs.push(...page.blobs);
        cursor = page.hasMore ? page.cursor : undefined;
      } while (cursor);
      const present = new Set(blobs.map(b => b.pathname).filter(p => canonical.has(p)));
      const extras = blobs.filter(b => !canonical.has(b.pathname));
      const deletable = extras.filter(b => {
        const stem = b.pathname.replace(/\.pdf$/i, '');
        return [...canonical.keys()].some(p => present.has(p) && stem.startsWith(p.replace(/\.pdf$/i, '')));
      });
      let deleted = [];
      if (action === 'admin-dedupe' && deletable.length) {
        await del(deletable.map(b => b.pathname));
        deleted = deletable.map(b => b.pathname);
      }
      const remaining = blobs.filter(b => !deleted.includes(b.pathname));
      return json(res, 200, {
        ok: true,
        totalBooks: Object.keys(BOOKS).length,
        presentCount: present.size,
        missing: [...canonical.entries()].filter(([p]) => !present.has(p)).map(([, k]) => k),
        books: Object.entries(BOOKS).map(([k, b]) => {
          const hit = blobs.find(x => x.pathname === b.file);
          return { book: k, file: b.file, present: !!hit, size: hit ? hit.size : 0, uploadedAt: hit ? hit.uploadedAt : null };
        }),
        totalBlobs: remaining.length,
        extras: remaining.filter(b => !canonical.has(b.pathname)).map(b => ({ pathname: b.pathname, size: b.size })),
        deleted,
      });
    }
    return json(res, 400, { error: 'unknown_action' });
  } catch (e) {
    return json(res, 500, { error: 'server_error', message: String(e && e.message || e).slice(0, 200) });
  }
};
