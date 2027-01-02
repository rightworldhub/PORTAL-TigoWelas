const SPREADSHEET_ID = 'ISI_ID_SPREADSHEET';

const SYS = 'id,client_tx_id,status_batal,status_sinkron,dibuat_oleh,diubah_oleh,diperbarui_pada';
const KAS = 'tanggal,periode,no_kk,kasus_id,jenis,kategori,nominal,keterangan';
const PESERTA = 'no_kk,nama_kepala,status,tanggal_daftar';
const SCHEMA = {
  Users: 'username,password_hash,salt,nama,peran,aktif',
  Audit_Log: 'waktu,username,aksi,detail',
  Pengaturan: 'kunci,nilai',
  Data_Warga: 'no_kk,nik,nama,hubungan,tempat_lahir,tanggal_lahir,jenis_kelamin,is_kepala_keluarga,aktif,no_wa,pin_cek_tagihan',
  Pengumuman: 'jenis,judul,isi,waktu_acara,lokasi,status,is_pinned,tanggal_berakhir,tanggal',
  Notulen: 'tanggal,judul,isi',
  Pengajuan_Surat: 'tiket,nama_pemohon,jenis_surat,keperluan_surat,tanggal_dibutuhkan,no_wa,status,tanggapan,nomor_surat,ttl_pemohon,jenis_kelamin,no_kk_atau_nik,alamat_domisili,tanggal_terbit',
  Template_Surat: 'nama,isi',
  Aspirasi_Warga: 'tiket,kategori,pesan,nama,status,tanggapan',
  Kas_Utama: KAS,
  Rekap_Bulanan: 'periode,status,catatan',
  Kategori_Kas: 'nama,jenis,subkas_tujuan',
  Formula_Alokasi_Jimpitan: 'potongan_pkk,rincian',
  Riwayat_Alokasi_Jimpitan: 'periode,total,potongan_pkk,hasil',
  Peserta_C1: PESERTA, Kas_C1_Peduli: KAS, Kas_Peduli: KAS, Kas_Tali_Asih: KAS, Setoran_Ronda: 'tanggal,periode,petugas,nominal,keterangan', Peserta_Arisan: PESERTA, Kas_Arisan: KAS,
  Kas_Sosial: KAS, Peserta_Pangrupiloyo: PESERTA, Kas_Pangrupiloyo: KAS,
  Peserta_Pepadang: PESERTA, Kas_Rukun_Pepadang: KAS, Kas_Pembangunan: KAS,
  Wajib_Ronda: PESERTA, Kas_Jimpitan: KAS,
  Agenda_Acara: 'tanggal,kegiatan,panitia,lokasi,lpj', Kas_Acara: KAS,
  Data_UMKM: 'nama_usaha,pemilik,kategori,deskripsi,no_wa,tampil',
  Kas_Budaya: KAS,
  Inventaris_RT: 'nama_barang,jumlah,kondisi,lokasi',
  Peminjaman_Aset: 'nama_barang,jumlah,peminjam,acara,tanggal_pinjam,tanggal_kembali,status'
};

// w = boleh ubah, r = hanya baca
const ROLE = {
  ADMIN_SEKRETARIS: { w: 'Data_Warga,Pengumuman,Notulen,Pengajuan_Surat,Template_Surat,Aspirasi_Warga', r: 'Kas_Pangrupiloyo,Kas_Rukun_Pepadang,Kas_C1_Peduli,Kas_Arisan,Kas_Jimpitan' },
  BENDAHARA: { w: 'Kas_Utama,Rekap_Bulanan,Kategori_Kas,Formula_Alokasi_Jimpitan,Riwayat_Alokasi_Jimpitan', r: 'Kas_Tali_Asih,Setoran_Ronda,Kas_C1_Peduli,Kas_Peduli,Kas_Arisan,Kas_Sosial,Kas_Pangrupiloyo,Kas_Rukun_Pepadang,Kas_Pembangunan,Kas_Jimpitan,Kas_Acara,Kas_Budaya' },
  DIV_C1_PEDULI: { w: 'Kas_C1_Peduli,Kas_Peduli' },
  DIV_ARISAN: { w: 'Peserta_Arisan,Kas_Arisan' },
  DIV_SOSIAL: { w: 'Kas_Sosial,Kas_Tali_Asih' },
  DIV_PANGRUPILOYO: { w: 'Peserta_Pangrupiloyo,Kas_Pangrupiloyo' },
  DIV_RUKUN_PEPADANG: { w: 'Peserta_Pepadang,Kas_Rukun_Pepadang' },
  DIV_PEMBANGUNAN: { w: 'Kas_Pembangunan' },
  DIV_RONDA_JIMPITAN: { w: 'Wajib_Ronda,Kas_Jimpitan,Setoran_Ronda', r: 'Formula_Alokasi_Jimpitan,Riwayat_Alokasi_Jimpitan' },
  DIV_AGENDA_ACARA: { w: 'Agenda_Acara,Kas_Acara' },
  DIV_UMKM: { w: 'Data_UMKM' },
  DIV_BUDAYA: { w: 'Kas_Budaya' },
  DIV_PERLENGKAPAN: { w: 'Inventaris_RT,Peminjaman_Aset' }
};
const IURAN = ['Kas_Pangrupiloyo', 'Kas_Rukun_Pepadang', 'Kas_C1_Peduli', 'Kas_Arisan', 'Kas_Jimpitan'];

let BUKU, MEMO = {};
const ss = () => BUKU || (BUKU = SpreadsheetApp.openById(SPREADSHEET_ID));
// kolom tambahan selalu di akhir agar data lama tidak bergeser
const EXTRA = { Data_Warga: 'alamat,status_kependudukan,status_nikah,agama', Template_Surat: 'bukti,nama_berkas', Users: 'no_wa,wajib_ganti' };
Object.keys(SCHEMA).filter(n => /^Kas_/.test(n)).forEach(n => EXTRA[n] = 'bukti');
const cols = n => (SCHEMA[n] + ',' + SYS + (EXTRA[n] ? ',' + EXTRA[n] : '')).split(',');
const now = () => new Date().toISOString();
const bulan = () => Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM');
const hash = (p, s) => Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s + p, Utilities.Charset.UTF_8));
const clean = v => { v = String(v == null ? '' : v); return /^[=+\-@]/.test(v) && isNaN(v) ? "'" + v : v.slice(0, 49000); };
const SLOGAN = 'Bangkitkan Empati dan Peduli, Bersama Berarti dan Memberi Arti';
const GAMBAR = /^(logo|slide_[1-5])$/;
const truthy = v => String(v).toUpperCase() === 'TRUE';

function rows(n) {
  const v = (MEMO[n] || (MEMO[n] = ss().getSheetByName(n).getDataRange().getDisplayValues())).slice(), h = v.shift();
  return v.map((r, i) => { const o = { _row: i + 2 }; h.forEach((k, j) => o[k] = r[j]); return o; });
}
function put(n, o, row) {
  delete MEMO[n];
  const s = ss().getSheetByName(n), line = cols(n).map(k => clean(o[k]));
  s.getRange(row || s.getLastRow() + 1, 1, 1, line.length).setNumberFormat('@').setValues([line]);
}
function add(n, o, user) {
  o.id = o.id || Utilities.getUuid(); o.dibuat_oleh = user; o.diperbarui_pada = now();
  put(n, o); return o;
}
const log = (u, a, d) => add('Audit_Log', { waktu: now(), username: u, aksi: a, detail: d }, u);
const live = n => rows(n).filter(r => !truthy(r.status_batal));

function setupDatabase() {
  MEMO = {};
  folderBukti(); // sekaligus meminta izin Google Drive
  const book = ss();
  Object.keys(SCHEMA).forEach(n => {
    const s = book.getSheetByName(n) || book.insertSheet(n);
    s.getRange(1, 1, 1, cols(n).length).setValues([cols(n)]);
    s.setFrozenRows(1);
  });
  if (!rows('Formula_Alokasi_Jimpitan').length)
    add('Formula_Alokasi_Jimpitan', { potongan_pkk: 100000, rincian: 'Sosial:30,Budaya:10,Pembangunan:40,Tali Asih:10,Empati Peduli:10' }, 'setup');
  const ada = rows('Pengaturan').map(r => r.kunci);
  [['link_adart', ''], ['struktur_pengurus', ''], ['link_dokumentasi', ''], ['tarif_pangrupiloyo', 25000], ['tarif_pepadang', 15000], ['tarif_c1', 1000], ['tarif_arisan', 0], ['tarif_jimpitan', 30000], ['nama_ketua_rw', ''], ['nama_pengurus_rt', '']]
      .filter(x => ada.indexOf(x[0]) < 0).forEach(x => add('Pengaturan', { kunci: x[0], nilai: x[1] }, 'setup'));
  rows('Pengaturan').filter(r => r.kunci === 'tarif_c1' && !Number(r.nilai)).forEach(r => { r.nilai = 1000; put('Pengaturan', r, r._row); });
  rows('Pengaturan').filter(r => r.kunci === 'tarif_jimpitan' && !Number(r.nilai)).forEach(r => { r.nilai = 30000; put('Pengaturan', r, r._row); });
  if (!rows('Users').length) {
    const pw = Utilities.getUuid().slice(0, 12), salt = Utilities.getUuid();
    add('Users', { username: 'superadmin', password_hash: hash(pw, salt), salt: salt, nama: 'Super Admin', peran: 'SUPER_ADMIN', aktif: 'TRUE' }, 'setup');
    Logger.log('Akun awal: superadmin / ' + pw + '  (catat sekarang)');
  }
}

// Baca yang jarang berubah disimpan sementara; setiap tulisan menaikkan nomor versi
const BACA_SAJA = ['publik', 'pull', 'lacak', 'bukti', 'cariwarga', 'berkas', 'cek'];
function versiData(cache) { let v = cache.get('ver'); if (!v) { v = Utilities.getUuid(); cache.put('ver', v, 21600); } return v; }
function doPost(e) {
  let out;
  try {
    const q = JSON.parse(e.postData.contents), cache = CacheService.getScriptCache();
    if (q.action === 'publik') {
      const hit = cache.get('publik_' + versiData(cache));
      if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
    }
    MEMO = {};
    if (BACA_SAJA.indexOf(q.action) >= 0) out = route(q);
    else {
      const lock = LockService.getScriptLock(); lock.waitLock(30000);
      try { MEMO = {}; out = route(q); SpreadsheetApp.flush(); } finally { lock.releaseLock(); }
      if (!out || !out.error) cache.put('ver', Utilities.getUuid(), 21600);
    }
    if (q.action === 'publik' && out && !out.error) {
      try { cache.put('publik_' + versiData(cache), JSON.stringify(out), 120); } catch (err) {}
    }
  } catch (err) { out = { error: err.message }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// Buka alamat /exec di browser: harus tampil {"ok":true}. Jika tampil halaman login Google, akses deployment belum "Siapa saja".
function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, pesan: 'Server RT 13 aktif', versi: 'v43' })).setMimeType(ContentService.MimeType.JSON);
}

function route(q) {
  if (q.action === 'ping') return { ok: true, versi: 'v43' };
  if (q.action === 'publik') { const p = Object.assign(publik(), tambahan()); p.info = dukaOtomatis().concat(p.info); return p; }
  if (q.action === 'cek') return cek(q);
  if (q.action === 'cariwarga') return cariWarga(q);
  if (q.action === 'berkas') return berkasPublik(q);
  if (q.action === 'kirim') return kirim(q);
  if (q.action === 'login') return login(q);
  const c = CacheService.getScriptCache(), name = c.get('t_' + q.token);
  const u = name && live('Users').find(r => r.username === name && truthy(r.aktif));
  if (!u) return { error: 'SESI_HABIS' };
  const acc = access(u.peran);
  if (u.wajib_ganti !== 'TIDAK' && q.action !== 'gantisandi') return { error: 'GANTI_SANDI' };
  if (q.action === 'pull') return pull(acc);
  if (q.action === 'profil') return ubahProfil(q, u);
  if (q.action === 'tombolberkas') return tombolBerkas(q, u);
  if (q.action === 'gantisandi') {
    if (hash(q.lama, u.salt) !== u.password_hash.replace(/^'/, '')) return { error: 'Kata sandi sekarang salah' };
    if (q.baru === q.lama) return { error: 'Kata sandi baru harus berbeda' };
    if (String(q.baru).length < 8) return { error: 'Kata sandi baru minimal 8 karakter' };
    u.salt = Utilities.getUuid(); u.password_hash = hash(q.baru, u.salt); u.wajib_ganti = 'TIDAK'; u.diperbarui_pada = now(); put('Users', u, u._row);
    log(u.username, 'GANTI_SANDI', ''); return { ok: true };
  }
  if (q.action === 'alokasi') return acc.Formula_Alokasi_Jimpitan === 'w' ? salurkan(q, u) : { error: '403 FORBIDDEN' };
  if (q.action === 'bukti') {
    if (!acc[q.sheet] || !/^(Kas_|Template_Surat)/.test(q.sheet)) return { error: '403 FORBIDDEN' };
    const r = live(q.sheet).find(x => x.id === q.id);
    if (!r || !r.bukti) return { error: 'Bukti tidak ditemukan' };
    const blob = DriveApp.getFileById(r.bukti).getBlob();
    return { mime: blob.getContentType(), isi: Utilities.base64Encode(blob.getBytes()) };
  }
  if (q.action === 'sync') { const baru = {}; return { results: q.items.map(it => apply(it, u, acc, baru)) }; }
  if (q.action === 'tampilan') return tampilan(q, u);
  return { error: 'Aksi tidak dikenal' };
}

function tampilan(q, u) {
  if (!u.peran.split(',').map(s => s.trim()).includes('SUPER_ADMIN')) { log(u.username, '403_FORBIDDEN', 'tampilan'); return { error: '403 FORBIDDEN' }; }
  const gambar = GAMBAR.test(q.kunci), nilai = String(q.nilai || '');
  if (!gambar && !/^(slogan|slogan_font|slogan_mode|tombol_[1234])$/.test(q.kunci)) return { error: 'Kunci tidak dikenal' };
  if (gambar && nilai && (!/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(nilai) || nilai.length > 49000)) return { error: 'Gambar tidak valid atau terlalu besar' };
  const old = rows('Pengaturan').find(r => r.kunci === q.kunci);
  if (old) { old.nilai = nilai; old.status_batal = ''; old.diperbarui_pada = now(); put('Pengaturan', old, old._row); }
  else add('Pengaturan', { kunci: q.kunci, nilai: nilai }, u.username);
  log(u.username, 'UBAH_TAMPILAN', q.kunci);
  return { ok: true };
}

function login(q) {
  const c = CacheService.getScriptCache(), k = 'l_' + q.username, n = Number(c.get(k) || 0);
  if (n >= 5) return { error: 'Terlalu banyak percobaan. Coba lagi 15 menit.' };
  const u = live('Users').find(r => r.username === q.username && truthy(r.aktif));
  if (!u || hash(q.password, u.salt) !== u.password_hash.replace(/^'/, '')) {
    c.put(k, String(n + 1), 900); log(q.username, 'LOGIN_GAGAL', ''); return { error: 'Nama pengguna atau kata sandi salah' };
  }
  const token = Utilities.getUuid(); c.put('t_' + token, u.username, 21600);
  return { token: token, username: u.username, nama: u.nama, peran: u.peran, wajib: u.wajib_ganti !== 'TIDAK' };
}

function access(peran) {
  const a = {}, list = peran.split(',').map(s => s.trim());
  if (list.includes('SUPER_ADMIN')) { Object.keys(SCHEMA).forEach(n => a[n] = 'w'); a.Audit_Log = 'r'; return a; }
  list.forEach(p => {
    if (SCHEMA[p] && p !== 'Users' && p !== 'Audit_Log') a[p] = 'w';
    const x = ROLE[p]; if (!x) return;
    (x.r || '').split(',').filter(String).forEach(n => a[n] = a[n] || 'r');
    x.w.split(',').forEach(n => a[n] = 'w');
  });
  return a;
}

function pull(acc) {
  delete acc.Peserta_C1;
  const data = {}, meta = {};
  const need = Object.keys(acc).concat('Pengaturan');
  if (need.some(n => /^(Kas_|Peserta|Wajib)/.test(n))) need.push('Data_Warga', 'Pengaturan');
  [...new Set(need)].forEach(n => {
    data[n] = rows(n).slice(n === 'Audit_Log' ? -200 : 0).filter(r => !(n === 'Pengaturan' && (GAMBAR.test(r.kunci) || r.kunci === 'slogan'))).map(r => {
      delete r.pin_cek_tagihan;
      if (n === 'Data_Warga' && acc[n] !== 'w') delete r.agama;
      delete r._row; delete r.password_hash; delete r.salt;
      if (n === 'Data_Warga' && !acc[n]) { delete r.nik; delete r.pin_cek_tagihan; }
      return r;
    });
    meta[n] = { cols: SCHEMA[n].split(',').concat(EXTRA[n] ? EXTRA[n].split(',') : []).filter(k => k !== 'pin_cek_tagihan' && k !== 'bukti' && k !== 'nama_berkas' && k !== 'wajib_ganti').filter(k => k !== 'password_hash' && k !== 'salt'), w: acc[n] === 'w', menu: !!acc[n] };
  });
  const petugas = {};
  live('Users').filter(r => truthy(r.aktif)).forEach(r => String(r.peran).split(',').forEach(p => { p = p.trim(); if (p && !petugas[p]) petugas[p] = r.nama || r.username; }));
  return { data: data, meta: meta, petugas: petugas };
}

// it = {client_tx_id, sheet, op:'add'|'update'|'batal', data, base, username}
function apply(it, u, acc, baru) {
  const res = (ok, msg) => ({ client_tx_id: it.client_tx_id, ok: ok, msg: msg || '' });
  const n = it.sheet;
  if (acc[n] !== 'w' || it.username !== u.username) { log(u.username, '403_FORBIDDEN', n); return res(false, '403 FORBIDDEN'); }
  if (it.op === 'program') return res(n === 'Data_Warga' && setProgram(it.data, u.username), 'Program hanya untuk Kepala Keluarga');
  const all = rows(n);
  if (all.some(r => r.client_tx_id === it.client_tx_id)) return res(true);
  const old = all.find(r => r.id === it.data.id);
  const isSuper = u.peran.split(',').map(s => s.trim()).indexOf('SUPER_ADMIN') >= 0;
  if (it.op === 'hapus' || it.op === 'tinjau') {
    if (!isSuper) { log(u.username, '403_FORBIDDEN', it.op + ' ' + n); return res(false, '403 FORBIDDEN'); }
    if (!old) return res(it.op === 'hapus', 'Data tidak ditemukan');
    if (it.op === 'hapus') { ss().getSheetByName(n).deleteRow(old._row); delete MEMO[n]; log(u.username, 'HAPUS_PERMANEN', n + ' ' + old.id); return res(true); }
    let v = old;
    if (it.data.pakaiBaru) {
      const usul = rows('Audit_Log').filter(r => r.aksi === 'PERLU_TINJAUAN' && r.detail.indexOf(n + ' ') === 0 && r.detail.indexOf(old.id) > 0).pop();
      if (!usul) return res(false, 'Usulan perubahan tidak ditemukan');
      v = Object.assign({}, old, JSON.parse(usul.detail.slice(n.length + 1)));
      const salah = validate(n, v, old, u); if (salah) return res(false, salah);
    }
    Object.assign(v, { status_sinkron: '', diubah_oleh: u.username, diperbarui_pada: now(), client_tx_id: it.client_tx_id });
    put(n, v, old._row); log(u.username, 'TINJAU', n + ' ' + old.id + (it.data.pakaiBaru ? ' baru' : ' lama')); return res(true);
  }
  if (it.op !== 'add' && !old) return res(false, 'Data tidak ditemukan');
  const d = Object.assign({}, old || {}, it.data, { client_tx_id: it.client_tx_id });
  ['password_hash', 'salt', 'status_sinkron'].forEach(k => d[k] = old ? old[k] : '');
  const per = d.periode || String(d.tanggal || '').slice(0, 7);
  if (/^Kas_/.test(n) && live('Rekap_Bulanan').some(r => r.status === 'TUTUP' && (r.periode === per || (old && r.periode === old.periode))))
    return res(false, 'Bulan sudah tutup buku');
  if (old && !baru[old.id] && it.base !== old.diperbarui_pada) {
    old.status_sinkron = 'PERLU_TINJAUAN'; put(n, old, old._row);
    log(u.username, 'PERLU_TINJAUAN', n + ' ' + JSON.stringify(Object.assign({}, it.data, { password: undefined, lampiran: undefined })));
    return res(false, 'PERLU_TINJAUAN: data sudah diubah orang lain');
  }
  const lampiran = it.data.lampiran; delete d.lampiran;
  d.bukti = old ? old.bukti : ''; // id berkas hanya boleh diisi server
  if (it.op === 'batal') d.status_batal = 'TRUE';
  else {
    const err = validate(n, d, old, u);
    if (err) return res(false, err);
  }
  if (old && n === 'Data_Warga' && /^9999/.test(old.no_kk) && d.no_kk !== old.no_kk)
    Object.keys(SCHEMA).filter(k => cols(k).includes('no_kk')).forEach(k => rows(k).filter(r => r.no_kk === old.no_kk && r.id !== d.id).forEach(r => { r.no_kk = d.no_kk; put(k, r, r._row); }));
  if (lampiran && /^(Kas_|Template_Surat)/.test(n) && it.op !== 'batal') {
    const m = /^data:(image\/jpeg|image\/png|application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document);base64,([A-Za-z0-9+\/=]+)$/.exec(lampiran);
    if (!m || m[2].length > 4200000) return res(false, 'Berkas harus foto, PDF, atau Word, maksimal 3 MB');
    d.bukti = folderBukti().createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], n + '-' + d.tanggal + '-' + Utilities.getUuid().slice(0, 8))).getId();
  }
  if (old) { d.diubah_oleh = u.username; d.diperbarui_pada = now(); put(n, d, old._row); }
  else { add(n, d, u.username); after(n, d, u.username); }
  baru[d.id] = true;
  if (it.op === 'batal' && n === 'Kas_Rukun_Pepadang' && d.jenis === 'KASUS') {
    rows(n).filter(r => r.jenis === 'TAGIHAN' && r.kasus_id === d.id).forEach(r => { r.status_batal = 'TRUE'; put(n, r, r._row); });
    setAktif(d.kategori, 'TRUE');
  }
  log(u.username, it.op, n + ' ' + d.id);
  return res(true);
}

const PROGRAM = ['Peserta_Pangrupiloyo', 'Peserta_Pepadang', 'Peserta_C1', 'Peserta_Arisan', 'Wajib_Ronda'];
function setProgram(d, user) {
  const h = live('Data_Warga').find(r => r.id === d.id && truthy(r.is_kepala_keluarga));
  if (!h || PROGRAM.indexOf(d.program) < 0) return false;
  const status = d.ikut ? 'Aktif' : 'Nonaktif';
  const found = live(d.program).filter(r => r.no_kk === h.no_kk);
  found.forEach(r => { r.status = status; r.diubah_oleh = user; r.diperbarui_pada = now(); put(d.program, r, r._row); });
  if (!found.length && d.ikut) add(d.program, { no_kk: h.no_kk, nama_kepala: h.nama, status: status, tanggal_daftar: Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd') }, user);
  log(user, 'PROGRAM', d.program + ' ' + status + ' ' + h.id);
  return true;
}

function validate(n, d, old, u) {
  if (n === 'Pengumuman' && d.jenis === 'Undangan' && !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(d.waktu_acara)) return 'Isi tanggal dan jam acara';
  if (n === 'Kas_Rukun_Pepadang' && d.jenis === 'KASUS' && !old) {
    const w = live('Data_Warga').find(r => r.id === d.kategori);
    if (!w) return 'Gunakan tombol Catat kasus kematian dan pilih nama warga';
    if (live('Peserta_Pepadang').some(r => r.no_kk === w.no_kk && r.status === 'Nonaktif')) return 'KK almarhum tidak aktif di Rukun Pepadang';
    if (live(n).some(r => r.jenis === 'KASUS' && r.kategori === w.id)) return 'Kematian warga ini sudah dicatat';
    d.no_kk = w.no_kk; d.keterangan = w.nama;
  }
  if (n === 'Data_Warga') {
    if (!/^\d{16}$/.test(d.no_kk)) return 'Nomor KK harus 16 digit';
    d.is_kepala_keluarga = truthy(d.is_kepala_keluarga) ? 'TRUE' : 'FALSE';
    if (truthy(d.is_kepala_keluarga)) {
      if (live(n).some(r => r.no_kk === d.no_kk && truthy(r.is_kepala_keluarga) && r.id !== d.id)) return 'KK ini sudah punya Kepala Keluarga';
    }
  }
  if (n === 'Users') {
    const list = String(d.peran || '').split(',').filter(String);
    if (!list.length) return 'Pilih minimal satu menu atau peran';
    if (list.some(p => p !== 'SUPER_ADMIN' && !ROLE[p] && (!SCHEMA[p] || p === 'Audit_Log' || p === 'Users'))) return 'Akses tidak dikenal';
    if (d.password) { d.salt = Utilities.getUuid(); d.password_hash = hash(d.password, d.salt); d.wajib_ganti = 'YA'; delete d.password; }
    if (!d.password_hash) return 'Kata sandi wajib diisi';
    if (live(n).some(r => r.username === d.username && r.id !== d.id)) return 'Nama pengguna sudah dipakai';
  }
  if (d.jenis === 'KASUS') d.nominal = 15000;
  if (/^(Peserta_|Wajib_)/.test(n)) {
    const h = live('Data_Warga').find(r => r.no_kk === d.no_kk && truthy(r.is_kepala_keluarga));
    if (!h) return 'Pilih Kepala Keluarga';
    if (live(n).some(r => r.no_kk === d.no_kk && r.id !== d.id)) return 'KK ini sudah terdaftar';
    d.nama_kepala = h.nama;
  }
  if (n === 'Rekap_Bulanan' && d.status === 'TUTUP') {
    d.catatan = Object.keys(SCHEMA).filter(k => /^Kas_/.test(k)).map(k => {
      const t = j => live(k).filter(r => r.periode === d.periode && r.jenis === j).reduce((s, r) => s + Number(r.nominal), 0);
      return k.slice(4) + ' masuk ' + t('MASUK') + ' keluar ' + t('KELUAR');
    }).join('; ');
  }
  if (/^Kas_/.test(n)) {
    if (!(Number(d.nominal) > 0)) return 'Nominal harus lebih dari 0';
    d.periode = d.periode || String(d.tanggal || bulan()).slice(0, 7);
  }
  if (n === 'Kas_Pangrupiloyo' && d.jenis === 'MASUK' && d.no_kk &&
    live(n).filter(r => r.no_kk === d.no_kk && r.jenis === 'MASUK' && r.id !== d.id).reduce((s, r) => s + Number(r.nominal), 0) >= 25000)
    return 'KK ini sudah lunas keanggotaan Pangrupiloyo';
  if (n === 'Formula_Alokasi_Jimpitan') {
    const total = String(d.rincian).split(',').reduce((s, x) => s + Number(x.split(':')[1]), 0);
    if (Math.abs(total - 100) > 0.001) return 'Total persentase harus tepat 100%';
  }
  if (n === 'Pengajuan_Surat' && d.status === 'Selesai' && !d.nomor_surat) {
    const [y, m] = bulan().split('-');
    const no = live(n).filter(r => r.nomor_surat.endsWith('/' + y)).length + 1;
    d.nomor_surat = String(no).padStart(3, '0') + '/RT13-RW03/KRC/' + 'I,II,III,IV,V,VI,VII,VIII,IX,X,XI,XII'.split(',')[m - 1] + '/' + y;
    d.tanggal_terbit = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'dd-MM-yyyy');
  }
  return '';
}

function after(n, d, user) {
  // Satu kasus kematian = satu tagihan per KK aktif
  if (n === 'Kas_Rukun_Pepadang' && d.jenis === 'KASUS') {
    const non = live('Peserta_Pepadang').filter(r => r.status === 'Nonaktif').map(r => r.no_kk);
    setAktif(d.kategori, 'FALSE');
    [...new Set(live('Data_Warga').filter(r => truthy(r.is_kepala_keluarga)).map(r => r.no_kk))].filter(kk => !non.includes(kk))
      .forEach(kk => add(n, { tanggal: d.tanggal, periode: d.periode, no_kk: kk, kasus_id: d.id, jenis: 'TAGIHAN', nominal: 15000, keterangan: d.keterangan }, user));
  }
  if (n === 'Kas_Utama' && d.kategori) {
    const k = live('Kategori_Kas').find(r => r.nama === d.kategori);
    if (k && /^Kas_/.test(k.subkas_tujuan) && SCHEMA[k.subkas_tujuan] && k.subkas_tujuan !== n)
      add(k.subkas_tujuan, Object.assign({}, d, { id: '', client_tx_id: d.client_tx_id + '-sub' }), user);
  }
}

// Undangan tidak ditampilkan lagi 1 jam setelah acara dimulai (waktu WIB)
const lewat = r => r.jenis === 'Undangan' && Date.parse(r.waktu_acara + ':00+07:00') + 3600000 <= Date.now();

function setAktif(id, nilai) {
  const w = rows('Data_Warga').find(r => r.id === id);
  if (w) { w.aktif = nilai; w.diperbarui_pada = now(); put('Data_Warga', w, w._row); }
}

function isiDuka(r) {
  const w = rows('Data_Warga').find(x => x.id === r.kategori), muslim = w && w.agama === 'Islam';
  const t = live('Template_Surat').filter(x => x.nama === (muslim ? 'Berita Duka Muslim' : 'Berita Duka Umum') && x.isi).pop();
  const baku = muslim ? 'Innalillahi wa inna ilaihi raji’un. Telah berpulang ke rahmatullah {{nama}}. Semoga husnul khatimah dan diampuni segala dosanya.'
    : 'Telah berpulang {{nama}}. Semoga mendapat tempat terbaik di sisi Tuhan Yang Maha Esa dan keluarga diberi kekuatan.';
  return (t ? t.isi : baku).split('{{nama}}').join(r.keterangan) + '\nAlmarhum/almarhumah: anggota Rukun Pepadang RT 13.';
}

function dukaOtomatis() {
  return live('Kas_Rukun_Pepadang').filter(r => r.jenis === 'KASUS').map(r => {
    const t = new Date(r.tanggal + 'T00:00:00+07:00');
    const sampai = isNaN(t) ? '' : Utilities.formatDate(new Date(t.getTime() + 3 * 86400000), 'Asia/Jakarta', 'yyyy-MM-dd');
    return { jenis: 'Berita Duka', judul: r.keterangan, sampai: sampai, tanggal: r.tanggal, lokasi: '', is_pinned: 'TRUE',
      waktu_acara: 'Wafat ' + r.tanggal.split('-').reverse().join('-'),
      isi: isiDuka(r) };
  }).filter(x => x.sampai >= Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd'));
}

function folderBukti() {
  const it = DriveApp.getFoldersByName('Bukti Pengeluaran RT13');
  return it.hasNext() ? it.next() : DriveApp.createFolder('Bukti Pengeluaran RT13');
}

const punyaC1 = h => !h.status_kependudukan || /\bKK\b/i.test(h.status_kependudukan);

// Uang yang terkumpul bulan N dibagi pada bulan N + JEDA_ALOKASI
const JEDA_ALOKASI = 2;
function mundur(b, n) { const [y, m] = b.split('-').map(Number); const d = new Date(Date.UTC(y, m - 1 - n, 1)); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); }

// Salurkan jimpitan sebulan: keluar dari Kas Jimpitan, masuk ke kas tujuan sesuai formula
const TUJUAN = { 'Sosial': 'Kas_Sosial', 'Budaya': 'Kas_Budaya', 'Pembangunan': 'Kas_Pembangunan', 'Tali Asih': 'Kas_Tali_Asih', 'Empati Peduli': 'Kas_Peduli' };
function salurkan(q, u) {
  const p = String(q.periode), tanda = 'alok-' + p + '-';
  if (!/^\d{4}-\d\d$/.test(p)) return { error: 'Bulan tidak valid' };
  if (live('Rekap_Bulanan').some(r => r.periode === p && r.status === 'TUTUP')) return { error: 'Bulan sudah tutup buku' };
  const sudah = n => live(n).filter(r => String(r.client_tx_id).indexOf(tanda) === 0);
  if (q.batal) {
    Object.keys(SCHEMA).filter(n => /^Kas_|^Riwayat/.test(n)).forEach(n => sudah(n).forEach(r => { r.status_batal = 'TRUE'; r.diubah_oleh = u.username; put(n, r, r._row); }));
    log(u.username, 'BATAL_ALOKASI', p); return { ok: true };
  }
  if (sudah('Kas_Jimpitan').length) return { error: 'Jimpitan bulan ini sudah disalurkan' };
  const jumlah = l => l.reduce((s, r) => s + Number(r.nominal), 0);
  const sumber = mundur(p, JEDA_ALOKASI);
  const bayar = jumlah(live('Kas_Jimpitan').filter(r => r.periode === sumber && r.jenis === 'MASUK' && r.no_kk));
  const setor = jumlah(live('Setoran_Ronda').filter(r => r.periode === sumber));
  if (bayar !== setor) return { error: 'Belum cocok: bayar warga ' + bayar + ', setoran ronda ' + setor };
  const f = live('Formula_Alokasi_Jimpitan').sort((a, b) => a.diperbarui_pada.localeCompare(b.diperbarui_pada)).pop();
  const pkk = Number(f.potongan_pkk), sisa = bayar - pkk;
  if (sisa <= 0) return { error: 'Total belum melebihi potongan Kas PKK ' + pkk };
  const bagi = String(f.rincian).split(',').map(x => { const y = x.split(':'); return { nama: y[0].trim(), persen: Number(y[1]) }; });
  const asing = bagi.find(x => !TUJUAN[x.nama]);
  if (asing) return { error: 'Kas tujuan tidak dikenal: ' + asing.nama };
  let habis = 0;
  bagi.forEach((x, i) => { x.nominal = i === bagi.length - 1 ? sisa - habis : Math.round(sisa * x.persen / 100); habis += x.nominal; });
  const tgl = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd');
  const catat = (n, i, jenis, nominal, ket) => add(n, { client_tx_id: tanda + i, tanggal: tgl, periode: p, jenis: jenis, kategori: 'Alokasi Jimpitan', nominal: nominal, keterangan: ket }, u.username);
  if (pkk > 0) catat('Kas_Jimpitan', 'pkk', 'KELUAR', pkk, 'Potongan Kas PKK ' + p);
  if (pkk > 0) catat('Kas_Utama', 'utama', 'MASUK', pkk, 'Kas PKK dari Jimpitan ' + p);
  bagi.filter(x => x.nominal > 0).forEach((x, i) => {
    catat('Kas_Jimpitan', 'k' + i, 'KELUAR', x.nominal, 'Alokasi ' + x.nama + ' ' + x.persen + '%');
    catat(TUJUAN[x.nama], 'm' + i, 'MASUK', x.nominal, 'Jimpitan ' + p + ' (' + x.persen + '%)');
  });
  add('Riwayat_Alokasi_Jimpitan', { client_tx_id: tanda + 'r', periode: p, total: bayar, potongan_pkk: pkk, hasil: bagi.map(x => x.nama + ':' + x.nominal).join(', ') }, u.username);
  log(u.username, 'ALOKASI', p + ' ' + bayar);
  return { ok: true };
}

// publik: hanya nama dan alamat
function cariWarga(q) {
  const t = String(q.kata || '').trim().toLowerCase(), nomor = /^\d{1,5}$/.test(t);
  if (!nomor && t.length < 3) return { error: 'Ketik minimal 3 huruf nama atau nomor rumah' };
  const cocok = live('Data_Warga').filter(r => String(r.aktif).toUpperCase() !== 'FALSE' && (nomor
    ? ((String(r.alamat).replace(/\s*RT\s*\d+.*$/i, '').match(/\d+/g) || []).indexOf(t) >= 0)
    : r.nama.toLowerCase().indexOf(t) >= 0));
  return { hasil: cocok.slice(0, 20).map(r => ({ nama: r.nama, alamat: r.alamat })), lebih: cocok.length > 20 };
}

// Berkas tombol footer: hanya kunci tombol_1..3 yang boleh dibuka publik
function berkasPublik(q) {
  if (!/^tombol_[1234]$/.test(q.kunci)) return { error: 'Berkas tidak tersedia' };
  const set = live('Pengaturan').find(r => r.kunci === q.kunci);
  const p = set ? String(set.nilai).split('|') : [];
  if (!p[2]) return { error: 'Berkas belum diunggah' };
  const blob = DriveApp.getFileById(p[2]).getBlob();
  return { mime: blob.getContentType(), isi: Utilities.base64Encode(blob.getBytes()), nama: p[3] || 'berkas' };
}
function tombolBerkas(q, u) {
  if (!u.peran.split(',').map(s => s.trim()).includes('SUPER_ADMIN')) { log(u.username, '403_FORBIDDEN', 'tombolberkas'); return { error: '403 FORBIDDEN' }; }
  if (!/^tombol_[1234]$/.test(q.kunci)) return { error: 'Kunci tidak dikenal' };
  const m = /^data:(application\/pdf|image\/jpeg|image\/png|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document);base64,([A-Za-z0-9+\/=]+)$/.exec(String(q.berkas || ''));
  if (!m || m[2].length > 4200000) return { error: 'Berkas harus PDF, gambar, atau Word, maksimal 3 MB' };
  const file = folderBukti().createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], 'tombol-' + q.kunci + '-' + Utilities.getUuid().slice(0, 6)));
  const nama = String(q.nama || 'Tombol').replace(/\|/g, ' ').slice(0, 24);
  const url = /^https:\/\//.test(q.url || '') ? String(q.url) : '';
  const nilai = [nama, url, file.getId(), String(q.namaFile || 'berkas').replace(/\|/g, ' ').slice(0, 80)].join('|');
  const lama = rows('Pengaturan').find(r => r.kunci === q.kunci);
  if (lama) {
    const pl = String(lama.nilai).split('|');
    if (pl[2]) { try { DriveApp.getFileById(pl[2]).setTrashed(true); } catch (e) {} }
    lama.nilai = nilai; lama.diperbarui_pada = now(); put('Pengaturan', lama, lama._row);
  } else add('Pengaturan', { kunci: q.kunci, nilai: nilai }, u.username);
  log(u.username, 'UNGGAH_TOMBOL', q.kunci); return { ok: true };
}

function publik() {
  const today = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd'), month = {}, pos = {};
  Object.keys(SCHEMA).filter(n => /^Kas_/.test(n)).forEach(n => live(n).forEach(r => {
    if (r.jenis !== 'MASUK' && r.jenis !== 'KELUAR') return;
    if (n === 'Kas_Utama') { const k = live('Kategori_Kas').find(x => x.nama === r.kategori); if (k && k.subkas_tujuan) return; }
    pos[n] = pos[n] || { MASUK: 0, KELUAR: 0 }; pos[n][r.jenis] += Number(r.nominal);
    month[r.periode] = month[r.periode] || { MASUK: 0, KELUAR: 0 }; month[r.periode][r.jenis] += Number(r.nominal);
  }));
  const pick = (n, f, k) => live(n).filter(f).map(r => k.split(',').reduce((o, x) => (o[x] = r[x], o), {}));
  const set = {}; live('Pengaturan').forEach(r => set[r.kunci] = r.nilai);
  return {
    tampil: { logo: set.logo || '', slogan: set.slogan || SLOGAN, sfont: set.slogan_font || 'tegak', smode: set.slogan_mode || 'diam', slides: [1, 2, 3, 4, 5].map(i => set['slide_' + i] || '') },
    info: pick('Pengumuman', r => r.status === 'TAYANG' && !lewat(r) && (!r.tanggal_berakhir || r.tanggal_berakhir >= today), 'jenis,judul,isi,waktu_acara,lokasi,is_pinned,tanggal')
      .sort((a, b) => (truthy(b.is_pinned) - truthy(a.is_pinned)) || b.tanggal.localeCompare(a.tanggal)),
    bulanan: month,
    pos: pos,
    tautan: live('Pengaturan').filter(r => ['link_adart', 'struktur_pengurus', 'link_dokumentasi'].indexOf(r.kunci) >= 0).reduce((o, r) => (o[r.kunci] = r.nilai, o), {}),
    agenda: pick('Agenda_Acara', r => r.tanggal >= today, 'tanggal,kegiatan,lokasi'),
    umkm: pick('Data_UMKM', r => truthy(r.tampil), 'nama_usaha,pemilik,kategori,deskripsi,no_wa')
  };
}

// Cari tanpa PIN: nama, No. KK, NIK, atau 4 digit akhir WA. Nomor tidak pernah dikirim utuh.
function cek(q) {
  const c = CacheService.getScriptCache(), n = Number(c.get('cek') || 0);
  if (n >= 150) return { error: 'Pencarian sedang ramai. Coba 15 menit lagi.' };
  c.put('cek', String(n + 1), 900);
  const t = String(q.cari || '').trim().toLowerCase(), angka = /^\d+$/.test(t);
  if (angka ? (t.length !== 4 && t.length !== 16) : t.length < 3) return { error: 'Ketik minimal 3 huruf nama, 16 digit No. KK/NIK, atau 4 digit akhir WA' };
  const w = live('Data_Warga');
  const cocok = w.filter(r => angka ? (t.length === 16 ? r.no_kk === t || r.nik === t : r.no_wa.replace(/\D/g, '').slice(-4) === t) : r.nama.toLowerCase().includes(t));
  const kk = [...new Set(cocok.map(r => r.no_kk))];
  if (!kk.length) return { error: 'Data tidak ditemukan' };
  const hasil = kk.slice(0, 5).map(no => {
    const h = w.find(r => r.no_kk === no && truthy(r.is_kepala_keluarga)) || w.find(r => r.no_kk === no);
  const tarif = {}; live('Pengaturan').forEach(r => tarif[r.kunci] = Number(r.nilai));
  const program = [['Pangrupiloyo', 'Peserta_Pangrupiloyo', 'Kas_Pangrupiloyo'], ['Rukun Pepadang', 'Peserta_Pepadang', 'Kas_Rukun_Pepadang'], ['Iuran C1', 'Peserta_C1', 'Kas_C1_Peduli'], ['Arisan', 'Peserta_Arisan', 'Kas_Arisan'], ['Ronda / Jimpitan', 'Wajib_Ronda', 'Kas_Jimpitan']].map(p => {
    const ikut = live(p[1]).find(r => r.no_kk === h.no_kk) || (p[0] === 'Rukun Pepadang' || (p[0] === 'Iuran C1' && punyaC1(h)) ? { status: 'Aktif' } : null);
    const kas = live(p[2]).filter(r => r.no_kk === h.no_kk);
    const sum = f => kas.filter(f).reduce((s, r) => s + Number(r.nominal), 0);
    let bayar;
    if (p[2] === 'Kas_Rukun_Pepadang') {
      const due = sum(r => r.jenis === 'TAGIHAN'), paid = sum(r => r.jenis === 'MASUK');
      bayar = paid >= due ? 'Lunas' : 'Kurang Rp' + (due - paid);
    } else {
      const sekali = p[2] === 'Kas_Pangrupiloyo';
      const paid = sum(r => r.jenis === 'MASUK' && (sekali || r.periode === bulan()));
      const due = sekali ? 25000 : tarif['tarif_' + p[2].split('_')[1].toLowerCase()] || 0;
      bayar = paid === 0 ? 'Belum Lunas' : paid < due ? 'Kurang Bayar' : (paid > due && p[2] === 'Kas_Jimpitan' ? 'Bayar lebih' : 'Lunas');
    }
    return { nama: p[0], peserta: !ikut ? 'Belum Terdaftar' : ikut.status === 'Aktif' ? 'Peserta Aktif' : 'Peserta Nonaktif', bayar: ikut ? bayar : '-' };
  });
    return { kepala: h.nama, kk: /^9999/.test(no) ? 'belum diisi' : '************' + no.slice(-4), anggota: w.filter(r => r.no_kk === no && truthy(r.aktif)).length, program: program };
  });
  return { hasil: hasil, lebih: kk.length > 5 };
}

function kirim(q) {
  const n = q.sheet;
  if (n !== 'Pengajuan_Surat' && n !== 'Aspirasi_Warga') return { error: '403 FORBIDDEN' };
  if (live(n).some(r => r.client_tx_id === q.client_tx_id)) return { ok: true };
  const d = { client_tx_id: q.client_tx_id, tiket: q.tiket, status: 'Baru' };
  (n === 'Pengajuan_Surat' ? 'nama_pemohon,jenis_surat,keperluan_surat,tanggal_dibutuhkan,no_wa' : 'kategori,pesan,nama').split(',').forEach(k => d[k] = q.data[k]);
  add(n, d, 'publik'); return { ok: true };
}

// Nama tampil pengguna sendiri (tanpa kata sandi)
function ubahProfil(q, u) {
  const nama = String(q.nama || '').replace(/[<>]/g, '').trim().slice(0, 60);
  if (nama.length < 2) return { error: 'Nama minimal 2 huruf' };
  const r = rows('Users').find(x => x.username === u.username);
  if (!r) return { error: 'Akun tidak ditemukan' };
  r.nama = nama; r.diperbarui_pada = now(); put('Users', r, r._row);
  log(u.username, 'UBAH_PROFIL', nama);
  return { ok: true, nama: nama };
}

function tambahan() {
  const set = {}; live('Pengaturan').forEach(r => set[r.kunci] = r.nilai);
  const warga = live('Data_Warga').filter(r => truthy(r.is_kepala_keluarga)), kas = {};
  Object.keys(SCHEMA).filter(n => /^Kas_/.test(n)).forEach(n => live(n).forEach(r => {
    if (r.jenis !== 'MASUK' && r.jenis !== 'KELUAR') return;
    kas[n] = kas[n] || {}; const m = kas[n][r.periode] = kas[n][r.periode] || [0, 0];
    m[r.jenis === 'MASUK' ? 0 : 1] += Number(r.nominal);
  }));
  const status = [['Pangrupiloyo', 'Peserta_Pangrupiloyo', 'Kas_Pangrupiloyo', 25000], ['Rukun Pepadang', 'Peserta_Pepadang', 'Kas_Rukun_Pepadang', 0], ['Iuran C1', 'Peserta_C1', 'Kas_C1_Peduli', set.tarif_c1], ['Arisan', 'Peserta_Arisan', 'Kas_Arisan', set.tarif_arisan], ['Jimpitan', 'Wajib_Ronda', 'Kas_Jimpitan', set.tarif_jimpitan]].map(p => {
    let ikut = live(p[1]).filter(r => r.status === 'Aktif').map(r => r.no_kk);
    if (!ikut.length) ikut = warga.map(r => r.no_kk);
    if (p[0] === 'Iuran C1' || p[0] === 'Rukun Pepadang') { const non = live(p[1]).filter(r => r.status === 'Nonaktif').map(r => r.no_kk); ikut = warga.filter(r => p[0] !== 'Iuran C1' || punyaC1(r)).map(r => r.no_kk).filter(kk => !non.includes(kk)); }
    const all = live(p[2]), x = { nama: p[0], lunas: 0, kurang: 0, belum: 0, masuk: 0, daftar: [] };
    const namaKK = {}; warga.forEach(r => namaKK[r.no_kk] = r.nama);
    ikut.forEach(kk => {
      const k = all.filter(r => r.no_kk === kk), sum = f => k.filter(f).reduce((s, r) => s + Number(r.nominal), 0);
      const paid = sum(r => r.jenis === 'MASUK' && (p[3] === 25000 || p[0] === 'Rukun Pepadang' || r.periode === bulan()));
      const due = p[0] === 'Rukun Pepadang' ? sum(r => r.jenis === 'TAGIHAN') : Number(p[3]) || 0;
      x.masuk += paid;
      if (p[0] === 'Rukun Pepadang' && !due) return;
      const st = !paid ? 'belum' : paid < due ? 'kurang' : 'lunas';
      x[st]++;
      if (namaKK[kk]) x.daftar.push([namaKK[kk], st]);
    });
    return x;
  });
  const n = live('Notulen').sort((a, b) => b.tanggal.localeCompare(a.tanggal))[0];
  const pengurus = {}; ['nama_ketua_rt', 'nama_sekretaris', 'nama_bendahara', 'nama_ketua_rw'].forEach(k => pengurus[k] = set[k] || '');
  // hanya angka ringkasan, tanpa nama
  const jiwa = live('Data_Warga').filter(r => String(r.aktif).toUpperCase() !== 'FALSE');
  const hitung = f => jiwa.reduce((o, r) => { const k = f(r); o[k] = (o[k] || 0) + 1; return o; }, {});
  const usia = r => { const t = Date.parse(r.tanggal_lahir); if (!t) return 'Belum diisi'; const u = Math.floor((Date.now() - t) / 31557600000); return u <= 5 ? '0-5' : u <= 17 ? '6-17' : u <= 40 ? '18-40' : u <= 59 ? '41-59' : '60+'; };
  const populasi = { kk: new Set(jiwa.map(r => r.no_kk)).size, jiwa: jiwa.length, jk: hitung(r => r.jenis_kelamin || 'Belum diisi'), usia: hitung(usia), status: hitung(r => r.status_kependudukan || 'Belum diisi') };
  return { populasi: populasi, pengurus: pengurus, kas: kas, status: status, notulen: n ? { tanggal: n.tanggal, judul: n.judul, isi: n.isi } : null, tombol: [1, 2, 3, 4].map(i => set['tombol_' + i] || '') };
}
