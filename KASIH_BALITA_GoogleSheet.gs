/**
 * KASIH BALITA · Pantau Tumbuh — pusat data Google Sheet (kirim + sinkron)
 * Program Studi PPDS KKLP FK UPH · Wilayah Kerja UPTD Puskesmas Sepinggan, Balikpapan
 * Dikembangkan oleh dr. Lely Sustantine Totalia
 *
 * Cara pasang (SEKALI SAJA, oleh pengelola program — kader tidak perlu mengatur apa pun):
 * 1. Buat Google Sheet baru, misalnya "Rekap KASIH BALITA 2027". Jangan dibagikan publik.
 * 2. Menu Ekstensi > Apps Script. Hapus isi Code.gs, tempel seluruh kode ini.
 * 3. Ganti KODE_AKSES di bawah (huruf/angka, rahasiakan). Kode ini HANYA untuk sinkron
 *    (membaca data ke HP lain). Mengirim data dari aplikasi tidak memerlukan kode.
 * 4. Pilih fungsi "siapkanSheet" di menu atas editor > Jalankan > izinkan akses.
 *    Lembar Kunjungan, Rekap Bulanan, Ringkasan, Per Kelurahan, dan Perlu Rujuk akan dibuat.
 * 5. Terapkan > Deployment baru > jenis "Aplikasi web".
 *    Jalankan sebagai: Saya.  Siapa yang memiliki akses: Siapa saja.  Terapkan.
 * 6. Salin "URL aplikasi web" (berakhiran /exec), lalu tempel SEKALI di index.html
 *    (baris GS_URL di bagian "ATUR DI SINI"). Setelah itu semua HP kader langsung terhubung.
 */
const KODE_AKSES = 'ganti-kode-ini';

const SH_VISIT = 'Kunjungan';
const SH_MONTH = 'Rekap Bulanan';
const SH_SUM = 'Ringkasan';
const SH_REF = 'Perlu Rujuk';
const HEAD_VISIT = ['waktu_kirim', 'id_kunjungan', 'bulan', 'posyandu', 'kader_asuh', 'pengirim', 'nama_anak', 'jk',
  'tgl_lahir', 'tgl_timbang', 'usia_bln', 'tempat', 'pengantar', 'bb_kg', 'pb_tb_cm', 'cara_ukur', 'lk_cm', 'lila_cm',
  'status_nt', 'z_bbu', 'z_pbu', 'z_bbpb', 'z_imtu', 'kategori_bbu', 'kategori_pbu', 'kategori_bbpb', 'perlu_rujuk',
  'id_anak', 'orang_tua', 'wa_orang_tua', 'nik_anak', 'kelurahan', 'rt'];
const HEAD_MONTH = ['waktu_kirim', 'kunci', 'bulan', 'posyandu', 'pengirim', 'S', 'D', 'N', 'T', 'O', 'B',
  'D_hari_kerja', 'D_sabtu_bazar', 'D_luar', 'D_kunjungan_rumah', 'DS_persen'];
const TEXT_COLS = [0, 1, 7, 8, 28, 29, 31]; // id, bulan, tgl_lahir, tgl_timbang, no. WA, NIK, RT disimpan sebagai teks
const SH_KEL = 'Per Kelurahan';

function doGet(e) {
  const prm = (e && e.parameter) || {};
  const cb = /^[A-Za-z0-9_]+$/.test(prm.callback || '') ? prm.callback : '';
  // Membaca data (sinkron ke HP lain) wajib memakai kode akses; mengirim data tidak.
  if (prm.action === 'list') {
    if (prm.k !== KODE_AKSES) return js_(cb || 'callback', { ok: false, error: 'Kode akses sinkron salah' });
    return list_(cb);
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (!prm.d) return page_('KASIH BALITA', 'Penerima data aktif. Gunakan dari aplikasi KASIH BALITA.');
    const json = Utilities.newBlob(Utilities.base64DecodeWebSafe(prm.d)).getDataAsString('UTF-8');
    const p = JSON.parse(json);
    ensure_();
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const isMonth = p.t === 'r';
    const sh = ss.getSheetByName(isMonth ? SH_MONTH : SH_VISIT);
    const width = (isMonth ? HEAD_MONTH : HEAD_VISIT).length;
    const last = sh.getLastRow();
    const keys = last > 1 ? sh.getRange(2, 2, last - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
    let add = 0, upd = 0;
    (p.rows || []).forEach(function (r) {
      const txt = isMonth ? [0, 1] : TEXT_COLS;
      const row = [new Date()].concat(r.map(function (v, i) { return (txt.indexOf(i) >= 0 && v !== '') ? "'" + v : v; }));
      while (row.length < width) row.push('');
      const i = keys.indexOf(String(r[0]));
      if (i >= 0) { sh.getRange(i + 2, 1, 1, width).setValues([row.slice(0, width)]); upd++; }
      else { sh.appendRow(row.slice(0, width)); keys.push(String(r[0])); add++; }
    });
    if (cb) return js_(cb, { ok: true, add: add, upd: upd });
    return page_('Terkirim ke Google Sheet ✓', add + ' baris baru, ' + upd + ' baris diperbarui. Tab ini boleh ditutup.');
  } catch (err) {
    if (cb) return js_(cb, { ok: false, error: String(err) });
    return page_('Gagal mengirim', String(err));
  } finally {
    lock.releaseLock();
  }
}

function list_(cb) {
  ensure_();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const sh = ss.getSheetByName(SH_VISIT);
  const vals = sh.getDataRange().getValues();
  const head = vals.shift();
  const rows = vals.filter(function (r) { return r[1] !== ''; }).map(function (r) {
    const o = {};
    head.forEach(function (h, i) {
      let v = r[i];
      if (v instanceof Date) v = Utilities.formatDate(v, tz, i === 0 ? "yyyy-MM-dd'T'HH:mm:ss" : 'yyyy-MM-dd');
      o[h] = v;
    });
    return o;
  });
  return js_(cb || 'callback', { ok: true, rows: rows, at: new Date().toISOString() });
}

function js_(cb, obj) {
  return ContentService.createTextOutput(cb + '(' + JSON.stringify(obj) + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
}

function ensure_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  [[SH_VISIT, HEAD_VISIT], [SH_MONTH, HEAD_MONTH]].forEach(function (x) {
    let sh = ss.getSheetByName(x[0]);
    if (!sh) { sh = ss.insertSheet(x[0]); sh.setFrozenRows(1); }
    if (sh.getRange(1, x[1].length).getValue() !== x[1][x[1].length - 1]) {
      sh.getRange(1, 1, 1, x[1].length).setValues([x[1]]).setFontWeight('bold').setBackground('#0E8C88').setFontColor('#ffffff');
    }
  });
  if (!ss.getSheetByName(SH_SUM)) {
    const s = ss.insertSheet(SH_SUM);
    s.getRange('A1').setValue('Ringkasan SKDN per bulan dan Posyandu (jumlah dari semua pengirim)').setFontWeight('bold');
    s.getRange('A2').setFormula("=QUERY('" + SH_MONTH + "'!A:P,\"select C, D, sum(F), sum(G), sum(G)/sum(F), sum(H), sum(I), sum(J), sum(K), sum(L), sum(M), sum(N), sum(O) where C is not null group by C, D order by C desc label C 'Bulan', D 'Posyandu', sum(F) 'S', sum(G) 'D', sum(G)/sum(F) 'D/S', sum(H) 'N', sum(I) 'T', sum(J) 'O', sum(K) 'B', sum(L) 'Hari kerja', sum(M) 'Sabtu/Bazar', sum(N) 'D-luar', sum(O) 'Kunjungan rumah' format sum(G)/sum(F) '0.0%'\",1)");
  }
  if (!ss.getSheetByName(SH_KEL)) {
    const k = ss.insertSheet(SH_KEL);
    k.getRange('A1').setValue('Jumlah balita ditimbang (D) per bulan, kelurahan, dan RT').setFontWeight('bold');
    k.getRange('A2').setFormula("=QUERY('" + SH_VISIT + "'!A:AG,\"select C, AF, AG, count(B) where B is not null and AF <> '' group by C, AF, AG order by C desc, AF, AG label C 'Bulan', AF 'Kelurahan', AG 'RT', count(B) 'Ditimbang (D)'\",1)");
  }
  if (!ss.getSheetByName(SH_REF)) {
    const r = ss.insertSheet(SH_REF);
    r.getRange('A1').setValue('Balita yang perlu tindak lanjut ≤7 hari').setFontWeight('bold');
    r.getRange('A2').setFormula("=QUERY('" + SH_VISIT + "'!A:AA,\"select J, D, E, G, S, X, Y, Z, AA where AA <> '' order by J desc label J 'Tanggal', D 'Posyandu', E 'Kader asuh', G 'Anak', S 'N/T', X 'BB/U', Y 'PB/U', Z 'BB/PB', AA 'Perlu rujuk'\",1)");
  }
}

/** Jalankan sekali dari editor untuk membuat semua lembar dan meminta izin akses. */
function siapkanSheet() {
  ensure_();
  SpreadsheetApp.getActiveSpreadsheet().toast('Lembar KASIH BALITA siap. Lanjutkan ke Terapkan > Deployment baru.');
}

function page_(title, msg) {
  return HtmlService.createHtmlOutput(
    '<div style="font-family:system-ui,sans-serif;padding:24px;max-width:520px">' +
    '<h2 style="color:#0E8C88;margin:0 0 8px">' + title + '</h2>' +
    '<p style="font-size:17px">' + String(msg).replace(/</g, '&lt;') + '</p>' +
    '<p style="color:#5b706d;font-size:14px">KASIH BALITA · UPTD Puskesmas Sepinggan</p></div>'
  ).setTitle('KASIH BALITA').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
