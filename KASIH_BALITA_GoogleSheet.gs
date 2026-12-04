/**
 * KASIH BALITA · Pantau Tumbuh — penerima data Google Sheet
 * Program Studi PPDS KKLP FK UPH · Wilayah Kerja UPTD Puskesmas Sepinggan, Balikpapan
 * Dikembangkan oleh dr. Lely Sustantine Totalia
 *
 * Cara pasang (sekali saja, oleh pengelola program):
 * 1. Buat Google Sheet baru, misalnya "Rekap KASIH BALITA 2027".
 * 2. Menu Ekstensi > Apps Script. Hapus isi Code.gs, tempel seluruh kode ini, lalu Simpan.
 * 3. Terapkan > Deployment baru > jenis "Aplikasi web".
 *    Jalankan sebagai: Saya.  Siapa yang memiliki akses: Siapa saja.
 * 4. Izinkan akses, lalu salin "URL aplikasi web" (berakhiran /exec).
 * 5. Tempel URL itu di aplikasi KASIH BALITA, menu Rekap D/S > Google Sheet.
 * Lembar "Kunjungan", "Rekap Bulanan", "Ringkasan", dan "Perlu Rujuk" dibuat otomatis
 * pada kiriman pertama.
 */
const SH_VISIT = 'Kunjungan';
const SH_MONTH = 'Rekap Bulanan';
const SH_SUM = 'Ringkasan';
const SH_REF = 'Perlu Rujuk';
const HEAD_VISIT = ['waktu_kirim', 'id_kunjungan', 'bulan', 'posyandu', 'kader_asuh', 'pengirim', 'nama_anak', 'jk',
  'tgl_lahir', 'tgl_timbang', 'usia_bln', 'tempat', 'pengantar', 'bb_kg', 'pb_tb_cm', 'cara_ukur', 'lk_cm', 'lila_cm',
  'status_nt', 'z_bbu', 'z_pbu', 'z_bbpb', 'z_imtu', 'kategori_bbu', 'kategori_pbu', 'kategori_bbpb', 'perlu_rujuk'];
const HEAD_MONTH = ['waktu_kirim', 'kunci', 'bulan', 'posyandu', 'pengirim', 'S', 'D', 'N', 'T', 'O', 'B',
  'D_hari_kerja', 'D_sabtu_bazar', 'D_luar', 'D_kunjungan_rumah', 'DS_persen'];

function doGet(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const raw = (e && e.parameter && e.parameter.d) || '';
    if (!raw) return page_('KASIH BALITA', 'Penerima data aktif. Kirim data dari aplikasi.');
    const json = Utilities.newBlob(Utilities.base64DecodeWebSafe(raw)).getDataAsString('UTF-8');
    const p = JSON.parse(json);
    ensure_();
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(p.t === 'r' ? SH_MONTH : SH_VISIT);
    const width = (p.t === 'r' ? HEAD_MONTH : HEAD_VISIT).length;
    const last = sh.getLastRow();
    const keys = last > 1 ? sh.getRange(2, 2, last - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
    let add = 0, upd = 0;
    (p.rows || []).forEach(function (r) {
      const row = [new Date()].concat(r.map(function (v, i) { return (i <= 1) ? "'" + v : v; }));
      while (row.length < width) row.push('');
      const i = keys.indexOf(String(r[0]));
      if (i >= 0) { sh.getRange(i + 2, 1, 1, width).setValues([row.slice(0, width)]); upd++; }
      else { sh.appendRow(row.slice(0, width)); keys.push(String(r[0])); add++; }
    });
    return page_('Terkirim ke Google Sheet ✓', add + ' baris baru, ' + upd + ' baris diperbarui (' + (p.t === 'r' ? 'rekap bulanan' : 'kunjungan') + '). Tab ini boleh ditutup.');
  } catch (err) {
    return page_('Gagal mengirim', String(err));
  } finally {
    lock.releaseLock();
  }
}

function ensure_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  [[SH_VISIT, HEAD_VISIT], [SH_MONTH, HEAD_MONTH]].forEach(function (x) {
    let sh = ss.getSheetByName(x[0]);
    if (!sh) {
      sh = ss.insertSheet(x[0]);
      sh.getRange(1, 1, 1, x[1].length).setValues([x[1]]).setFontWeight('bold').setBackground('#0f5f5c').setFontColor('#ffffff');
      sh.setFrozenRows(1);
    }
  });
  if (!ss.getSheetByName(SH_SUM)) {
    const s = ss.insertSheet(SH_SUM);
    s.getRange('A1').setValue('Ringkasan SKDN per bulan dan Posyandu (jumlah dari semua pengirim)').setFontWeight('bold');
    s.getRange('A2').setFormula("=QUERY('" + SH_MONTH + "'!A:P,\"select C, D, sum(F), sum(G), sum(G)/sum(F), sum(H), sum(I), sum(J), sum(K), sum(L), sum(M), sum(N), sum(O) where C is not null group by C, D order by C desc label C 'Bulan', D 'Posyandu', sum(F) 'S', sum(G) 'D', sum(G)/sum(F) 'D/S', sum(H) 'N', sum(I) 'T', sum(J) 'O', sum(K) 'B', sum(L) 'Hari kerja', sum(M) 'Sabtu/Bazar', sum(N) 'D-luar', sum(O) 'Kunjungan rumah' format sum(G)/sum(F) '0.0%'\",1)");
  }
  if (!ss.getSheetByName(SH_REF)) {
    const r = ss.insertSheet(SH_REF);
    r.getRange('A1').setValue('Balita yang perlu tindak lanjut ≤7 hari').setFontWeight('bold');
    r.getRange('A2').setFormula("=QUERY('" + SH_VISIT + "'!A:AA,\"select J, D, E, G, S, X, Y, Z, AA where AA <> '' order by J desc label J 'Tanggal', D 'Posyandu', E 'Kader asuh', G 'Anak', S 'N/T', X 'BB/U', Y 'PB/U', Z 'BB/PB', AA 'Perlu rujuk'\",1)");
  }
}

function page_(title, msg) {
  return HtmlService.createHtmlOutput(
    '<div style="font-family:system-ui,sans-serif;padding:24px;max-width:520px">' +
    '<h2 style="color:#0f5f5c;margin:0 0 8px">' + title + '</h2>' +
    '<p style="font-size:17px">' + String(msg).replace(/</g, '&lt;') + '</p>' +
    '<p style="color:#5b706d;font-size:14px">KASIH BALITA · UPTD Puskesmas Sepinggan</p></div>'
  ).setTitle('KASIH BALITA').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
