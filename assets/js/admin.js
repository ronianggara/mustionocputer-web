/* =========================================================
   SEKOLAHPRO - Admin SPA (9 role)
   Login, dashboard, PPDB, pembayaran, akademik, perpustakaan,
   surat/kartu, laporan, CMS, SEO, pengguna, log, pengaturan.
   ========================================================= */
(function () {
  'use strict';

  var CFG = window.SEKOLAHPRO_CONFIG || {};
  var DEMO = !SP.hasApi();

  var ROLE_LABEL = {
    admin: 'Administrator', kepala: 'Kepala Sekolah', ketua_ppdb: 'Ketua PPDB',
    panitia: 'Panitia/Verifikator', bendahara: 'Bendahara', operator: 'Operator Sekolah (TU)',
    humas: 'Humas & Konten', pustakawan: 'Pustakawan', pendaftar: 'Calon Peserta Didik'
  };
  var STAFF = ['admin', 'kepala', 'ketua_ppdb', 'panitia', 'bendahara', 'operator', 'humas', 'pustakawan'];
  var STAFF_OPTIONS = STAFF.map(function (r) { return { value: r, label: ROLE_LABEL[r] }; });

  var APP_STATUS = {
    DRAFT: ['Draf', 'badge'], TERKIRIM: ['Terkirim', 'badge-blue'], TERVERIFIKASI: ['Terverifikasi', 'badge-green'],
    LULUS: ['Lulus', 'badge-green'], CADANGAN: ['Cadangan', 'badge-gold'], TIDAK_LULUS: ['Tidak Lulus', 'badge-red'],
    DAFTAR_ULANG: ['Daftar Ulang', 'badge-amber'], SISWA: ['Siswa', 'badge-green']
  };
  var INV_STATUS = {
    BELUM_BAYAR: ['Belum Bayar', 'badge-amber'], MENUNGGU_VERIFIKASI: ['Menunggu Verifikasi', 'badge-blue'],
    LUNAS: ['Lunas', 'badge-green'], BATAL: ['Batal', 'badge-red']
  };
  var PAY_STATUS = {
    MENUNGGU_VERIFIKASI: ['Menunggu', 'badge-blue'], TERVERIFIKASI: ['Terverifikasi', 'badge-green'], DITOLAK: ['Ditolak', 'badge-red']
  };
  var DOC_STATUS = {
    PENDING: ['Belum Diverifikasi', 'badge-amber'], VERIFIED: ['Terverifikasi', 'badge-green'], REJECTED: ['Ditolak', 'badge-red']
  };
  var STUDENT_STATUS = { AKTIF: ['Aktif', 'badge-green'], LULUS: ['Lulus', 'badge-blue'], PINDAH: ['Pindah', 'badge-amber'], KELUAR: ['Keluar', 'badge-red'] };
  var COMPLAINT_STATUS = { BARU: ['Baru', 'badge-amber'], DIPROSES: ['Diproses', 'badge-blue'], SELESAI: ['Selesai', 'badge-green'] };
  var INV_TYPE = { PENDAFTARAN: 'Biaya Pendaftaran', DAFTAR_ULANG: 'Daftar Ulang', LAINNYA: 'Lainnya' };
  var LETTER_TYPE = { AKTIF: 'Surat Keterangan Aktif', LULUS: 'Surat Keterangan Lulus', PINDAH: 'Surat Keterangan Pindah', LAINNYA: 'Surat Keterangan Lainnya' };
  var DOC_LABEL = { PENDING: 'Menunggu', VERIFIED: 'Valid', REJECTED: 'Ditolak' };

  var OPT_PUBLISH = [{ value: 'draft', label: 'Draf' }, { value: 'publish', label: 'Terbit' }];
  var OPT_POSTTYPE = [{ value: 'berita', label: 'Berita' }, { value: 'pengumuman', label: 'Pengumuman' }, { value: 'artikel', label: 'Artikel' }];
  var OPT_ACTIVE = [{ value: 'aktif', label: 'Aktif' }, { value: 'nonaktif', label: 'Nonaktif' }];
  var OPT_GENDER = [{ value: 'L', label: 'Laki-laki' }, { value: 'P', label: 'Perempuan' }];
  var OPT_RELIGION = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'].map(function (x) { return { value: x, label: x }; });
  var OPT_AWARD = [{ value: 'sekolah', label: 'Sekolah' }, { value: 'kecamatan', label: 'Kecamatan' }, { value: 'kabupaten', label: 'Kabupaten/Kota' }, { value: 'provinsi', label: 'Provinsi' }, { value: 'nasional', label: 'Nasional' }, { value: 'internasional', label: 'Internasional' }];
  var OPT_CLASS = [{ value: 'VII', label: 'VII' }, { value: 'VIII', label: 'VIII' }, { value: 'IX', label: 'IX' }];
  var OPT_WAVE = [{ value: 'buka', label: 'Dibuka' }, { value: 'tutup', label: 'Ditutup' }];
  var OPT_CONF = [{ value: 'BIASA', label: 'Biasa' }, { value: 'TERBATAS', label: 'Terbatas' }, { value: 'RAHASIA', label: 'Rahasia' }];
  var OPT_REDIR = [{ value: '301', label: '301 - Permanen' }, { value: '302', label: '302 - Sementara' }];
  var OPT_STUDENT = [{ value: 'AKTIF', label: 'Aktif' }, { value: 'LULUS', label: 'Lulus' }, { value: 'PINDAH', label: 'Pindah' }, { value: 'KELUAR', label: 'Keluar' }];
  var OPT_PPSTATUS = ['DRAFT', 'TERKIRIM', 'TERVERIFIKASI', 'LULUS', 'CADANGAN', 'TIDAK_LULUS', 'DAFTAR_ULANG', 'SISWA'].map(function (k) { return { value: k, label: APP_STATUS[k][0] }; });
  var OPT_INVTYPE = [{ value: 'PENDAFTARAN', label: INV_TYPE.PENDAFTARAN }, { value: 'DAFTAR_ULANG', label: INV_TYPE.DAFTAR_ULANG }, { value: 'LAINNYA', label: INV_TYPE.LAINNYA }];
  var OPT_INVSTATUS = Object.keys(INV_STATUS).map(function (k) { return { value: k, label: INV_STATUS[k][0] }; });
  var OPT_COMPLAINT = Object.keys(COMPLAINT_STATUS).map(function (k) { return { value: k, label: COMPLAINT_STATUS[k][0] }; });

  var MENU = [
    { group: 'Utama', items: [
      { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', roles: STAFF },
      { id: 'notifikasi', label: 'Notifikasi', icon: 'bell', roles: STAFF }
    ] },
    { group: 'PPDB', items: [
      { id: 'ppdb', label: 'Pendaftaran PPDB', icon: 'clipboard', roles: ['admin', 'kepala', 'ketua_ppdb', 'panitia', 'operator', 'bendahara'] },
      { id: 'cms/programs', label: 'Jurusan', icon: 'graduation', roles: ['admin', 'kepala', 'ketua_ppdb'] },
      { id: 'cms/jalur', label: 'Jalur Pendaftaran', icon: 'map-pin', roles: ['admin', 'kepala', 'ketua_ppdb'] },
      { id: 'cms/years', label: 'Tahun Ajaran', icon: 'calendar', roles: ['admin', 'kepala', 'ketua_ppdb'] },
      { id: 'cms/waves', label: 'Gelombang', icon: 'clock', roles: ['admin', 'kepala', 'ketua_ppdb'] },
      { id: 'cms/quota', label: 'Kuota Jurusan × Jalur', icon: 'chart', roles: ['admin', 'kepala', 'ketua_ppdb'] },
      { id: 'cms/doc_req', label: 'Syarat Dokumen', icon: 'file-text', roles: ['admin', 'kepala', 'ketua_ppdb'] }
    ] },
    { group: 'Keuangan', items: [
      { id: 'pembayaran', label: 'Pembayaran & Kuitansi', icon: 'wallet', roles: ['admin', 'bendahara', 'operator'] }
    ] },
    { group: 'Akademik', items: [
      { id: 'akademik', label: 'Siswa & Kelas', icon: 'users', roles: ['admin', 'kepala', 'operator'] },
      { id: 'perpustakaan', label: 'Perpustakaan', icon: 'book', roles: ['admin', 'kepala', 'pustakawan', 'operator'] },
      { id: 'surat', label: 'Surat & Kartu', icon: 'printer', roles: ['admin', 'operator'] },
      { id: 'cms/students', label: 'Data Siswa', icon: 'user', roles: ['admin', 'kepala', 'operator'] },
      { id: 'cms/classes', label: 'Kelas', icon: 'bars', roles: ['admin', 'kepala', 'operator'] },
      { id: 'cms/teachers', label: 'Guru & Staf', icon: 'id-card', roles: ['admin', 'kepala', 'operator'] }
    ] },
    { group: 'Konten & Profil', items: [
      { id: 'cms/posts', label: 'Berita & Artikel', icon: 'file-text', roles: ['admin', 'kepala', 'humas'] },
      { id: 'cms/pages', label: 'Halaman Statis', icon: 'clipboard', roles: ['admin', 'kepala', 'humas'] },
      { id: 'cms/categories', label: 'Kategori', icon: 'filter', roles: ['admin', 'kepala', 'humas'] },
      { id: 'cms/sliders', label: 'Slider Beranda', icon: 'image', roles: ['admin', 'kepala', 'humas'] },
      { id: 'cms/gallery', label: 'Galeri Foto', icon: 'image', roles: ['admin', 'kepala', 'humas'] },
      { id: 'cms/gallery_items', label: 'Foto Galeri', icon: 'image', roles: ['admin', 'kepala', 'humas'] },
      { id: 'cms/agenda', label: 'Agenda', icon: 'calendar', roles: ['admin', 'kepala', 'humas'] },
      { id: 'cms/achievements', label: 'Prestasi', icon: 'award', roles: ['admin', 'kepala', 'humas'] },
      { id: 'cms/facilities', label: 'Fasilitas', icon: 'image', roles: ['admin', 'kepala', 'humas'] },
      { id: 'cms/extracurricular', label: 'Ekstrakurikuler', icon: 'star', roles: ['admin', 'kepala', 'humas'] },
      { id: 'cms/alumni', label: 'Alumni', icon: 'graduation', roles: ['admin', 'kepala', 'humas'] },
      { id: 'cms/books', label: 'Katalog Buku', icon: 'book', roles: ['admin', 'kepala', 'pustakawan'] },
      { id: 'cms/downloads', label: 'Pusat Unduhan', icon: 'download', roles: ['admin', 'kepala', 'humas'] },
      { id: 'cms/redirects', label: 'Pengalihan URL', icon: 'refresh', roles: ['admin', 'kepala', 'humas'] }
    ] },
    { group: 'Layanan', items: [
      { id: 'pengaduan', label: 'Pengaduan', icon: 'message', roles: ['admin', 'kepala', 'humas'] },
      { id: 'seo', label: 'Audit SEO', icon: 'search', roles: ['admin', 'kepala', 'humas'] },
      { id: 'cms/archives', label: 'E-Arsip Privat', icon: 'lock', roles: ['admin', 'kepala', 'operator'] }
    ] },
    { group: 'Sistem', items: [
      { id: 'laporan', label: 'Laporan', icon: 'chart', roles: STAFF },
      { id: 'pengguna', label: 'Pengguna', icon: 'shield', roles: ['admin'] },
      { id: 'log', label: 'Log Aktivitas', icon: 'history', roles: ['admin', 'kepala'] },
      { id: 'pengaturan', label: 'Pengaturan', icon: 'settings', roles: ['admin'] }
    ] }
  ];

  var TITLES = {
    dashboard: ['Dashboard', 'Ringkasan operasional sekolah'],
    notifikasi: ['Notifikasi', 'Pesan & pengumuman'],
    ppdb: ['Pendaftaran PPDB', 'Verifikasi berkas & seleksi'],
    pembayaran: ['Pembayaran', 'Tagihan, verifikasi, dan kuitansi'],
    akademik: ['Siswa & Kelas', 'Naik kelas & kelulusan massal'],
    perpustakaan: ['Perpustakaan', 'Peminjaman, perpanjangan, denda'],
    surat: ['Surat & Kartu', 'Cetak dokumen PDF'],
    laporan: ['Laporan', 'Tampil, cetak, PDF ber-kop, CSV'],
    pengaduan: ['Pengaduan', 'Tindak lanjut pengaduan'],
    seo: ['Audit SEO', 'Kualitas konten & sitemap'],
    pengguna: ['Pengguna', 'Akun & hak akses'],
    log: ['Log Aktivitas', 'Jejak audit sistem'],
    pengaturan: ['Pengaturan', 'Identitas & konfigurasi sekolah']
  };

  var REPORT_DEFS = [
    { id: 'ppdb_rekap', title: 'Rekapitulasi Pendaftar per Jurusan & Jalur', desc: 'Kuota, jumlah pendaftar, lulus, dan sisa kuota.', icon: 'chart' },
    { id: 'ppdb_hasil', title: 'Hasil Seleksi PPDB', desc: 'Daftar peserta dengan nilai dan status seleksi.', icon: 'award' },
    { id: 'ppdb_daftar_ulang', title: 'Daftar Ulang & Siswa Baru', desc: 'Peserta lulus yang melakukan daftar ulang beserta NIS.', icon: 'user-check' },
    { id: 'siswa_kelas', title: 'Data Siswa per Kelas', desc: 'Seluruh siswa aktif beserta kelas dan jurusan.', icon: 'users' },
    { id: 'guru', title: 'Data Guru & Staf', desc: 'Daftar pendidik dan tenaga kependidikan.', icon: 'id-card' },
    { id: 'pembayaran', title: 'Rekap Pembayaran', desc: 'Seluruh transaksi pembayaran terverifikasi.', icon: 'wallet' },
    { id: 'tunggakan', title: 'Tagihan Belum Lunas', desc: 'Tagihan yang belum dibayar atau menunggu verifikasi.', icon: 'receipt' },
    { id: 'perpustakaan', title: 'Peminjaman Perpustakaan', desc: 'Riwayat pinjam, jatuh tempo, dan denda.', icon: 'book' },
    { id: 'alumni', title: 'Data Alumni', desc: 'Daftar alumni beserta tujuan setelah lulus.', icon: 'graduation' },
    { id: 'pengaduan', title: 'Rekap Pengaduan', desc: 'Pengaduan masyarakat dan status penanganannya.', icon: 'message' },
    { id: 'konten', title: 'Konten & Audit SEO', desc: 'Skor SEO setiap halaman dan berita.', icon: 'search' },
    { id: 'log', title: 'Log Aktivitas', desc: 'Jejak aktivitas pengguna dalam sistem.', icon: 'history' },
    { id: 'kuitansi', title: 'Rekap Kuitansi', desc: 'Kuitansi bernomor yang telah diterbitkan.', icon: 'file-text' },
    { id: 'statistik', title: 'Statistik Sekolah', desc: 'Ringkasan indikator utama sekolah.', icon: 'pie' }
  ];

  var PALETTE = ['#059669', '#0ea5e9', '#f59e0b', '#8b5cf6', '#ef4444', '#14b8a6', '#f97316', '#64748b'];
  var state = { me: null, notifs: { rows: [], unread: 0 }, tab: {}, opts: null, ppdbInfo: null, charts: [], cmsQ: '', cmsKey: '', report: null, demoDB: null };
  var ACT = {};

  /* ---------------- Helpers ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var esc = SP.esc;
  function tahunAjaran(v) {
    var s = String(v == null ? '' : v);
    var m = s.match(/\d{4}\s*\/\s*\d{4}/);
    if (m) return m[0].replace(/\s+/g, '');
    var y = new Date().getFullYear();
    return y + '/' + (y + 1);
  }
  function isTrue(v) { return v === true || v === 'true' || v === '1' || v === 1 || v === 'ya' || v === 'aktif'; }
  function bdg(map, key) { var v = map[key] || [key, 'badge']; return '<span class="badge ' + v[1] + '">' + esc(v[0]) + '</span>'; }
  function can(list) { return !!state.me && list.indexOf(state.me.role) !== -1; }
  function canVerify() { return can(['admin', 'ketua_ppdb', 'panitia']); }
  function canSelect() { return can(['admin', 'ketua_ppdb']); }
  function canPayVerify() { return can(['admin', 'bendahara']); }
  function canInvoice() { return can(['admin', 'bendahara', 'operator']); }
  function canAcademic() { return can(['admin', 'operator']); }
  function canLib() { return can(['admin', 'pustakawan', 'operator']); }
  function canRenew() { return can(['admin', 'pustakawan']); }
  function canDocs() { return can(['admin', 'operator']); }
  function canFinalize() { return can(['admin', 'operator', 'bendahara']); }
  function canBroadcast() { return can(['admin', 'humas', 'kepala']); }
  function canReply() { return can(['admin', 'humas']); }

  function loading() { return '<div class="loading"><span class="spinner"></span> Memuat data…</div>'; }
  var loadSeq = 0;
  /* Tampilkan spinner hanya bila pemuatan melebihi 200 ms (data cache tampil seketika). */
  function loadingSoon(host) {
    var seq = loadSeq;
    var timer = setTimeout(function () {
      if (seq === loadSeq && host && host.isConnected) host.innerHTML = loading();
    }, 200);
    return function () { clearTimeout(timer); };
  }
  function errBox(e) {
    return '<div class="panel"><div class="empty-state">' + SP.icon('alert', 34) +
      '<div style="font-weight:800;color:var(--ink);margin-bottom:4px">Gagal memuat data</div>' +
      '<div>' + esc((e && e.message) || 'Terjadi kesalahan.') + '</div>' +
      '<button class="btn btn-outline btn-sm" style="margin-top:14px" data-act="retry">Coba lagi</button></div></div>';
  }
  function pageHead(title, sub, actions) {
    return '<div class="page-head"><div><h2>' + esc(title) + '</h2><p>' + sub + '</p></div><div class="flex gap wrap">' + (actions || '') + '</div></div>';
  }
  function emptyRow(cols) { return '<tr><td colspan="' + cols + '"><div class="empty">Belum ada data.</div></td></tr>'; }
  function toneIcon(tone) {
    return { green: 'users', blue: 'user-check', amber: 'clock', purple: 'wallet', red: 'alert' }[tone] || 'chart';
  }
  function kpiCard(c, i) {
    return '<div class="kpi ' + esc(c.tone || 'green') + '"><div class="label">' + esc(c.label) + '</div>' +
      '<div class="value">' + esc(c.value) + '</div><div class="sub">' + esc(c.sub || '') + '</div>' +
      '<div class="ico">' + SP.icon(toneIcon(c.tone), 19) + '</div></div>';
  }
  function legendHtml(c) {
    return '<div class="chart-legend">' + (c.labels || []).map(function (l, i) {
      return '<span><i style="background:' + PALETTE[i % PALETTE.length] + '"></i>' + esc(l) + '</span>';
    }).join('') + '</div>';
  }
  function setTitle(t, s) {
    var el = $('#pageTitle');
    if (el) el.innerHTML = esc(t) + '<span>' + esc(s || '') + '</span>';
  }
  function spinnerBtn(btn, on) {
    if (!btn) return;
    if (on) { btn.dataset.h = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner" style="width:14px;height:14px"></span>'; }
    else { btn.disabled = false; if (btn.dataset.h) btn.innerHTML = btn.dataset.h; }
  }
  function act(p, okMsg, after) {
    if (p && p.catch) { /* noop */ }
    return p.then(function (d) {
      if (okMsg) SP.toast(okMsg, 'ok');
      if (after) after(d);
      return d;
    }).catch(function (e) {
      SP.toast((e && e.message) || 'Gagal memproses.', 'error');
      return null;
    });
  }
  function call(action, data, token) {
    if (DEMO) return demoCall(action, data || {});
    return SP.api(action, data || {}, token);
  }
  function openDrawer(headHtml, bodyHtml, footHtml) {
    var dr = $('#drawerRoot');
    dr.innerHTML = '<div class="drawer-panel"><div class="drawer-head">' + headHtml +
      '<button class="icon-btn" data-act="drawer-close" aria-label="Tutup">' + SP.icon('x') + '</button></div>' +
      '<div class="drawer-body">' + bodyHtml + '</div>' +
      (footHtml ? '<div class="drawer-foot">' + footHtml + '</div>' : '') + '</div>';
    dr.classList.add('open');
  }
  function closeDrawer() { var dr = $('#drawerRoot'); dr.classList.remove('open'); dr.innerHTML = ''; }
  function tabsHtml(name, current, tabs) {
    return '<div class="tabs">' + tabs.map(function (t) {
      return '<button type="button" class="tab ' + (t.id === current ? 'active' : '') + '" data-act="tab-' + name + '" data-tab="' + t.id + '">' + esc(t.label) + '</button>';
    }).join('') + '</div>';
  }
  function kvRows(pairs) {
    return '<dl class="kv">' + pairs.map(function (p) {
      return '<dt>' + esc(p[0]) + '</dt><dd>' + (p[1] === undefined || p[1] === null || p[1] === '' ? '-' : p[1]) + '</dd>';
    }).join('') + '</dl>';
  }
  function avatar(name, size) {
    return '<span style="width:' + (size || 31) + 'px;height:' + (size || 31) + 'px;border-radius:50%;background:var(--g-700);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;flex-shrink:0">' + esc(SP.initials(name)) + '</span>';
  }
  function retryLoad(host, p, render) {
    var done = loadingSoon(host);
    p.then(function (d) { done(); render(host, d); }).catch(function (e) { done(); host.innerHTML = errBox(e); });
  }

  /* ---------------- Charts ---------------- */
  function cssVar(n) { return getComputedStyle(document.body).getPropertyValue(n).trim(); }
  function shortNum(v) {
    v = Number(v) || 0;
    if (Math.abs(v) >= 1e9) return (v / 1e9).toFixed(1) + 'M';
    if (Math.abs(v) >= 1e6) return (v / 1e6).toFixed(1) + 'jt';
    if (Math.abs(v) >= 1e3) return Math.round(v / 1e3) + 'rb';
    return String(Math.round(v));
  }
  function drawChart(cv, cfg) {
    if (!cv || !cv.parentNode) return;
    var w = cv.parentNode.clientWidth || 320, h = cv.parentNode.clientHeight || 260;
    var dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var ink = cssVar('--muted') || '#64748b', line = cssVar('--line') || '#e3ebe6', card = cssVar('--card') || '#fff';
    var vals = (cfg.values || []).map(function (v) { return Number(v) || 0; });
    var labels = cfg.labels || [];
    var max = Math.max.apply(null, vals.concat([1]));
    if (cfg.kind === 'doughnut') {
      var total = vals.reduce(function (a, b) { return a + b; }, 0);
      var cx = w / 2, cy = h / 2 - 4, r = Math.max(30, Math.min(w, h) / 2 - 30);
      var start = -Math.PI / 2;
      vals.forEach(function (v, i) {
        var ang = total ? (v / total) * Math.PI * 2 : 0;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, start, start + ang); ctx.closePath();
        ctx.fillStyle = PALETTE[i % PALETTE.length]; ctx.fill();
        start += ang;
      });
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2); ctx.fillStyle = card; ctx.fill();
      ctx.fillStyle = cssVar('--ink') || '#0f172a'; ctx.textAlign = 'center';
      ctx.font = '700 20px "Plus Jakarta Sans",sans-serif'; ctx.fillText(String(total), cx, cy + 2);
      ctx.font = '10px "Plus Jakarta Sans",sans-serif'; ctx.fillStyle = ink; ctx.fillText('total', cx, cy + 16);
      ctx.textAlign = 'left';
      return;
    }
    var pad = { t: 14, r: 12, b: 26, l: 42 };
    var rawStep = max / 4;
    var mag = Math.pow(10, Math.floor(Math.log10(Math.max(rawStep, 1))));
    var norm = rawStep / mag;
    var tickStep = Math.max(1, Math.ceil((norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag));
    max = tickStep * 4;
    var pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;
    ctx.font = '10px "Plus Jakarta Sans",sans-serif';
    for (var g = 0; g <= 4; g++) {
      var gy = pad.t + (ph * g) / 4;
      ctx.strokeStyle = line; ctx.beginPath(); ctx.moveTo(pad.l, gy); ctx.lineTo(w - pad.r, gy); ctx.stroke();
      ctx.fillStyle = ink; ctx.fillText(shortNum(max * (1 - g / 4)), 6, gy + 3);
    }
    var n = vals.length;
    var step = n > 1 ? pw / (n - 1) : pw;
    var every = Math.max(1, Math.ceil(n / 7));
    ctx.textAlign = 'center';
    var lastLabX = -1e9;
    labels.forEach(function (l, i) {
      if (i % every !== 0 && i !== n - 1) return;
      var x = n > 1 ? pad.l + step * i : pad.l + pw / 2;
      var half = ctx.measureText(String(l)).width / 2;
      if (x - lastLabX < 34) return;
      lastLabX = x;
      ctx.fillStyle = ink;
      ctx.fillText(String(l), Math.min(x, w - half - 2), h - 8);
    });
    ctx.textAlign = 'left';
    if (cfg.kind === 'bar') {
      var bw = Math.max(6, Math.min(34, (pw / Math.max(1, n)) * 0.6));
      vals.forEach(function (v, i) {
        var x = pad.l + (pw / Math.max(1, n)) * i + (pw / Math.max(1, n) - bw) / 2;
        var bh = (v / max) * ph;
        var grad = ctx.createLinearGradient(0, pad.t + ph - bh, 0, pad.t + ph);
        grad.addColorStop(0, '#059669'); grad.addColorStop(1, '#10b981');
        ctx.fillStyle = grad;
        ctx.beginPath();
        if (ctx.roundRect) { ctx.roundRect(x, pad.t + ph - bh, bw, bh, 4); ctx.fill(); }
        else ctx.fillRect(x, pad.t + ph - bh, bw, bh);
      });
      return;
    }
    var pts = vals.map(function (v, i) {
      return { x: n > 1 ? pad.l + step * i : pad.l + pw / 2, y: pad.t + ph - (v / max) * ph };
    });
    if (!pts.length) return;
    var grad2 = ctx.createLinearGradient(0, pad.t, 0, pad.t + ph);
    grad2.addColorStop(0, 'rgba(5,150,105,.28)'); grad2.addColorStop(1, 'rgba(5,150,105,0)');
    ctx.beginPath(); ctx.moveTo(pts[0].x, pad.t + ph);
    pts.forEach(function (p) { ctx.lineTo(p.x, p.y); });
    ctx.lineTo(pts[pts.length - 1].x, pad.t + ph); ctx.closePath(); ctx.fillStyle = grad2; ctx.fill();
    ctx.beginPath(); pts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); });
    ctx.strokeStyle = '#059669'; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();
    pts.forEach(function (p) { ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2); ctx.fillStyle = '#059669'; ctx.fill(); });
  }
  function renderCharts(charts, host) {
    state.charts = [];
    (charts || []).forEach(function (c, i) {
      var cv = document.getElementById('chart' + i);
      if (!cv) return;
      state.charts.push({ cv: cv, cfg: c });
      setTimeout(function () { drawChart(cv, c); }, 40);
    });
  }
  window.addEventListener('resize', SP.debounce(function () {
    state.charts.forEach(function (x) { if (x.cv && x.cv.isConnected) drawChart(x.cv, x.cfg); });
  }, 200));

  /* ================= DEMO ENGINE ================= */
  var demoUser = { id: 'du1', name: 'Administrator Sekolah', username: 'admin', email: 'admin@sekolah.sch.id', phone: '0812-3456-7890', role: 'admin', role_label: 'Administrator' };
  try {
    var dr = localStorage.getItem('sp_demo_role');
    if (dr && ROLE_LABEL[dr]) { demoUser.role = dr; demoUser.role_label = ROLE_LABEL[dr]; }
  } catch (e) { }
  function demoErr(msg, code) { var e = new Error(msg); e.code = code || 'DEMO'; return e; }
  function f(n, l, t, x) {
    x = x || {};
    var o = { name: n, label: l, type: t || 'text', required: !!x.r, help: x.h || '' };
    if (x.o) o.options = x.o;
    if (x.rf) o.ref = x.rf;
    return o;
  }
  var DEMO_CRUD = {
    pages: { table: 'PAGES', label: 'Halaman Statis', titleField: 'title', write: ['admin', 'humas'], fields: [f('title', 'Judul Halaman', 'text', { r: 1 }), f('slug', 'Slug URL', 'text', { h: 'Kosongkan untuk otomatis dari judul' }), f('content', 'Isi Halaman', 'richtext', { r: 1 }), f('status', 'Status', 'select', { o: OPT_PUBLISH }), f('meta_title', 'Meta Title (SEO)', 'text'), f('meta_desc', 'Meta Description (SEO)', 'textarea'), f('og_image', 'Gambar Open Graph', 'image')] },
    posts: { table: 'POSTS', label: 'Berita / Pengumuman / Artikel', titleField: 'title', write: ['admin', 'humas'], fields: [f('title', 'Judul', 'text', { r: 1 }), f('slug', 'Slug URL', 'text'), f('type', 'Jenis', 'select', { o: OPT_POSTTYPE, r: 1 }), f('category_id', 'Kategori', 'ref', { rf: 'categories' }), f('excerpt', 'Ringkasan', 'textarea'), f('content', 'Isi (editor teks kaya)', 'richtext', { r: 1 }), f('image', 'Gambar Utama', 'image'), f('author', 'Penulis', 'text'), f('published_at', 'Tanggal Terbit', 'datetime'), f('status', 'Status', 'select', { o: OPT_PUBLISH }), f('featured', 'Tampilkan di Beranda', 'checkbox'), f('meta_title', 'Meta Title (SEO)', 'text'), f('meta_desc', 'Meta Description (SEO)', 'textarea'), f('og_image', 'Gambar Open Graph', 'image')] },
    categories: { table: 'CATEGORIES', label: 'Kategori Konten', titleField: 'name', write: ['admin', 'humas'], fields: [f('name', 'Nama Kategori', 'text', { r: 1 }), f('slug', 'Slug', 'text')] },
    sliders: { table: 'SLIDERS', label: 'Slider Beranda', titleField: 'title', write: ['admin', 'humas'], fields: [f('title', 'Judul', 'text', { r: 1 }), f('subtitle', 'Subjudul', 'textarea'), f('image', 'Gambar Slider', 'image', { r: 1 }), f('cta_text', 'Teks Tombol', 'text'), f('cta_link', 'Tautan Tombol', 'text'), f('sort', 'Urutan', 'number'), f('active', 'Tampilkan', 'checkbox')] },
    gallery: { table: 'GALLERY', label: 'Galeri Foto', titleField: 'title', write: ['admin', 'humas'], fields: [f('title', 'Nama Album', 'text', { r: 1 }), f('date', 'Tanggal', 'date'), f('cover', 'Foto Sampul', 'image'), f('desc', 'Deskripsi', 'textarea')] },
    gallery_items: { table: 'GALLERY_ITEMS', label: 'Foto Galeri', titleField: 'caption', write: ['admin', 'humas'], fields: [f('gallery_id', 'Album', 'ref', { rf: 'gallery', r: 1 }), f('image', 'Foto', 'image', { r: 1 }), f('caption', 'Keterangan', 'text'), f('sort', 'Urutan', 'number')] },
    agenda: { table: 'AGENDA', label: 'Agenda Sekolah', titleField: 'title', write: ['admin', 'humas'], fields: [f('title', 'Nama Kegiatan', 'text', { r: 1 }), f('start_date', 'Tanggal Mulai', 'date', { r: 1 }), f('end_date', 'Tanggal Selesai', 'date'), f('start_time', 'Jam Mulai', 'time'), f('end_time', 'Jam Selesai', 'time'), f('location', 'Lokasi', 'text'), f('desc', 'Deskripsi', 'textarea'), f('color', 'Warna Label', 'color')] },
    achievements: { table: 'ACHIEVEMENTS', label: 'Prestasi', titleField: 'title', write: ['admin', 'humas'], fields: [f('title', 'Nama Prestasi', 'text', { r: 1 }), f('student_name', 'Nama Siswa/Tim', 'text'), f('level', 'Tingkat', 'select', { o: OPT_AWARD }), f('rank', 'Peringkat', 'text'), f('year', 'Tahun', 'number'), f('desc', 'Deskripsi', 'textarea'), f('image', 'Foto', 'image')] },
    teachers: { table: 'TEACHERS', label: 'Guru & Staf', titleField: 'name', write: ['admin', 'operator'], fields: [f('name', 'Nama Lengkap', 'text', { r: 1 }), f('nip', 'NIP/NUPTK', 'text'), f('gender', 'Jenis Kelamin', 'select', { o: OPT_GENDER }), f('subject', 'Mata Pelajaran', 'text'), f('position', 'Jabatan', 'text'), f('phone', 'No. HP', 'tel'), f('email', 'Email', 'email'), f('photo', 'Foto', 'image'), f('status', 'Status', 'select', { o: OPT_ACTIVE })] },
    facilities: { table: 'FACILITIES', label: 'Fasilitas', titleField: 'name', write: ['admin', 'humas'], fields: [f('name', 'Nama Fasilitas', 'text', { r: 1 }), f('desc', 'Deskripsi', 'textarea'), f('image', 'Foto', 'image'), f('sort', 'Urutan', 'number')] },
    extracurricular: { table: 'EXTRACURRICULAR', label: 'Ekstrakurikuler', titleField: 'name', write: ['admin', 'humas'], fields: [f('name', 'Nama Ekskul', 'text', { r: 1 }), f('coach', 'Pembina', 'text'), f('schedule', 'Jadwal', 'text'), f('desc', 'Deskripsi', 'textarea'), f('image', 'Foto', 'image')] },
    alumni: { table: 'ALUMNI', label: 'Alumni', titleField: 'name', write: ['admin', 'humas'], fields: [f('name', 'Nama Alumni', 'text', { r: 1 }), f('graduation_year', 'Tahun Lulus', 'number'), f('class_name', 'Kelas', 'text'), f('program_name', 'Jurusan', 'text'), f('university', 'Perguruan Tinggi/Instansi', 'text'), f('occupation', 'Pekerjaan', 'text'), f('photo', 'Foto', 'image'), f('testimonial', 'Testimoni', 'textarea')] },
    books: { table: 'BOOKS', label: 'Katalog Buku', titleField: 'title', write: ['admin', 'pustakawan'], fields: [f('code', 'Kode Buku', 'text'), f('title', 'Judul Buku', 'text', { r: 1 }), f('author', 'Pengarang', 'text'), f('publisher', 'Penerbit', 'text'), f('year', 'Tahun Terbit', 'number'), f('category', 'Kategori', 'text'), f('isbn', 'ISBN', 'text'), f('stock', 'Jumlah Koleksi', 'number'), f('shelf', 'Rak', 'text'), f('desc', 'Sinopsis', 'textarea')] },
    downloads: { table: 'DOWNLOADS', label: 'Pusat Unduhan', titleField: 'title', write: ['admin', 'humas'], fields: [f('title', 'Judul Dokumen', 'text', { r: 1 }), f('category', 'Kategori', 'text'), f('file_url', 'Berkas', 'file', { r: 1 }), f('desc', 'Deskripsi', 'textarea')] },
    archives: { table: 'ARCHIVES', label: 'E-Arsip Privat', titleField: 'title', write: ['admin', 'operator'], fields: [f('title', 'Judul Arsip', 'text', { r: 1 }), f('category', 'Kategori', 'text'), f('confidentiality', 'Sifat', 'select', { o: OPT_CONF }), f('desc', 'Keterangan', 'textarea'), f('file_url', 'Berkas', 'file', { r: 1 })] },
    redirects: { table: 'REDIRECTS', label: 'Pengalihan URL', titleField: 'from_path', write: ['admin', 'humas'], fields: [f('from_path', 'Dari Path', 'text', { r: 1, h: 'Contoh: /berita/lama' }), f('to_path', 'Ke Path/Tujuan', 'text', { r: 1, h: 'Contoh: /#/berita/baru' }), f('code', 'Kode', 'select', { o: OPT_REDIR }), f('active', 'Aktif', 'checkbox')] },
    programs: { table: 'PROGRAMS', label: 'Jurusan / Program', titleField: 'name', write: ['admin', 'ketua_ppdb'], fields: [f('code', 'Kode', 'text', { r: 1 }), f('name', 'Nama Jurusan', 'text', { r: 1 }), f('desc', 'Deskripsi', 'textarea')] },
    jalur: { table: 'JALUR', label: 'Jalur PPDB', titleField: 'name', write: ['admin', 'ketua_ppdb'], fields: [f('name', 'Nama Jalur', 'text', { r: 1 }), f('desc', 'Deskripsi', 'textarea'), f('fee', 'Biaya (Rupiah)', 'money'), f('active', 'Aktif', 'checkbox')] },
    years: { table: 'YEARS', label: 'Tahun Ajaran', titleField: 'name', write: ['admin', 'ketua_ppdb'], fields: [f('name', 'Tahun Ajaran', 'text', { r: 1, h: 'Contoh: 2026/2027' }), f('start_date', 'Mulai', 'date'), f('end_date', 'Selesai', 'date'), f('status', 'Status', 'select', { o: OPT_ACTIVE })] },
    waves: { table: 'WAVES', label: 'Gelombang', titleField: 'name', write: ['admin', 'ketua_ppdb'], fields: [f('year_id', 'Tahun Ajaran', 'ref', { rf: 'years', r: 1 }), f('name', 'Nama Gelombang', 'text', { r: 1 }), f('start_date', 'Mulai', 'date'), f('end_date', 'Selesai', 'date'), f('fee', 'Biaya Pendaftaran', 'money'), f('status', 'Status', 'select', { o: OPT_WAVE }), f('desc', 'Keterangan', 'textarea')] },
    quota: { table: 'QUOTA', label: 'Kuota Jurusan × Jalur', titleField: 'id', write: ['admin', 'ketua_ppdb'], fields: [f('year_id', 'Tahun Ajaran', 'ref', { rf: 'years', r: 1 }), f('program_id', 'Jurusan', 'ref', { rf: 'programs', r: 1 }), f('jalur_id', 'Jalur', 'ref', { rf: 'jalur', r: 1 }), f('quota', 'Kuota', 'number', { r: 1 })] },
    doc_req: { table: 'DOC_REQ', label: 'Syarat Dokumen', titleField: 'name', write: ['admin', 'ketua_ppdb'], fields: [f('name', 'Nama Dokumen', 'text', { r: 1 }), f('desc', 'Keterangan', 'text'), f('required', 'Wajib', 'checkbox'), f('max_mb', 'Maks. Ukuran (MB)', 'number'), f('active', 'Aktif', 'checkbox')] },
    classes: { table: 'CLASSES', label: 'Kelas', titleField: 'name', write: ['admin', 'operator'], fields: [f('name', 'Nama Kelas', 'text', { r: 1 }), f('level', 'Tingkat', 'select', { o: OPT_CLASS }), f('program_id', 'Jurusan', 'ref', { rf: 'programs' }), f('homeroom', 'Wali Kelas', 'text'), f('academic_year', 'Tahun Ajaran', 'text'), f('capacity', 'Kapasitas', 'number')] },
    students: { table: 'STUDENTS', label: 'Siswa', titleField: 'full_name', write: ['admin', 'operator'], fields: [f('full_name', 'Nama Lengkap', 'text', { r: 1 }), f('nis', 'NIS', 'text', { h: 'Kosongkan untuk otomatis' }), f('gender', 'Jenis Kelamin', 'select', { o: OPT_GENDER }), f('birth_place', 'Tempat Lahir', 'text'), f('birth_date', 'Tanggal Lahir', 'date'), f('religion', 'Agama', 'select', { o: OPT_RELIGION }), f('address', 'Alamat', 'textarea'), f('phone', 'No. HP', 'tel'), f('email', 'Email', 'email'), f('class_id', 'Kelas', 'ref', { rf: 'classes' }), f('program_id', 'Jurusan', 'ref', { rf: 'programs' }), f('parent_name', 'Nama Orang Tua', 'text'), f('parent_phone', 'HP Orang Tua', 'tel'), f('status', 'Status', 'select', { o: OPT_STUDENT }), f('entry_year', 'Tahun Masuk', 'number')] }
  };

  function demoDB() {
    if (state.demoDB) return state.demoDB;
    var site = SP.demoSite();
    var t = SP.today();
    var db = { site: site, announce: false };
    db.notifs = [
      { id: 'n1', title: 'Pendaftar Baru', body: 'Aditya Pratama (PPDB-2026-0001) mengirim pendaftaran.', link: '#/ppdb', is_read: false, created_at: t + ' 08:12' },
      { id: 'n2', title: 'Bukti Pembayaran Baru', body: 'Dimas Saputra mengunggah bukti transfer tagihan INV/2026/0004.', link: '#/pembayaran', is_read: false, created_at: t + ' 07:40' },
      { id: 'n3', title: 'Pengaduan Baru', body: 'AC ruang kelas rusak dari Rina (TKT-' + t.replace(/-/g, '') + '-0001).', link: '#/pengaduan', is_read: true, created_at: SP.addDays(t, -1) + ' 15:20' }
    ];
    db.users = [
      { id: 'u1', name: 'Administrator Sekolah', username: 'admin', email: 'admin@sekolah.sch.id', phone: '0812-3456-7890', role: 'admin', role_label: ROLE_LABEL.admin, status: 'aktif', last_login: t + ' 08:15' },
      { id: 'u2', name: 'Yohanes Sucipto, S.Ag.', username: 'kepala', email: 'kepala@sekolah.sch.id', phone: '0812-1111-2222', role: 'kepala', role_label: ROLE_LABEL.kepala, status: 'aktif', last_login: SP.addDays(t, -1) + ' 09:10' },
      { id: 'u3', name: 'Rahmat Hidayat, S.Kom.', username: 'ketua.ppdb', email: 'ppdb@sekolah.sch.id', phone: '0812-3333-4444', role: 'ketua_ppdb', role_label: ROLE_LABEL.ketua_ppdb, status: 'aktif', last_login: t + ' 07:35' },
      { id: 'u4', name: 'Panitia PPDB', username: 'panitia', email: 'panitia@sekolah.sch.id', phone: '0812-5555-6666', role: 'panitia', role_label: ROLE_LABEL.panitia, status: 'aktif', last_login: t + ' 07:30' },
      { id: 'u5', name: 'Bendahara Sekolah', username: 'bendahara', email: 'bendahara@sekolah.sch.id', phone: '0812-7777-8888', role: 'bendahara', role_label: ROLE_LABEL.bendahara, status: 'aktif', last_login: t + ' 08:00' },
      { id: 'u6', name: 'Operator TU', username: 'operator', email: 'tu@sekolah.sch.id', phone: '0812-9999-0000', role: 'operator', role_label: ROLE_LABEL.operator, status: 'aktif', last_login: SP.addDays(t, -2) + ' 10:20' },
      { id: 'u7', name: 'Humas Sekolah', username: 'humas', email: 'humas@sekolah.sch.id', phone: '0813-1111-2222', role: 'humas', role_label: ROLE_LABEL.humas, status: 'aktif', last_login: SP.addDays(t, -1) + ' 13:45' },
      { id: 'u8', name: 'Pustakawan Sekolah', username: 'pustakawan', email: 'pustaka@sekolah.sch.id', phone: '0813-3333-4444', role: 'pustakawan', role_label: ROLE_LABEL.pustakawan, status: 'nonaktif', last_login: SP.addDays(t, -8) + ' 11:05' }
    ];

    var docs = site.ppdb.docs;
    var waveFee = { w1: 0, w2: 0 };
    var spec = [
      ['Aditya Pratama', 'L', '2013-03-12', 'pr1', 'j2', 'TERVERIFIKASI', 88.4, 'w1', 1],
      ['Bunga Lestari', 'P', '2013-05-04', 'pr1', 'j2', 'LULUS', 91.2, 'w1', 3],
      ['Citra Dewi', 'P', '2013-08-21', 'pr1', 'j1', 'TERVERIFIKASI', 84.6, 'w1', 2],
      ['Dimas Saputra', 'L', '2013-01-15', 'pr1', 'j1', 'TERKIRIM', 80.2, 'w2', 4],
      ['Eka Wulandari', 'P', '2013-11-30', 'pr1', 'j2', 'CADANGAN', 79.8, 'w1', 5],
      ['Fajar Nugroho', 'L', '2013-07-09', 'pr1', 'j3', 'SISWA', 86.0, 'w1', 6],
      ['Gita Maharani', 'P', '2013-02-18', 'pr1', 'j1', 'DAFTAR_ULANG', 83.5, 'w1', 8],
      ['Hendra Wijaya', 'L', '2013-09-25', 'pr1', 'j1', 'TIDAK_LULUS', 74.3, 'w1', 9],
      ['Indah Pertiwi', 'P', '2013-06-02', 'pr1', 'j3', 'TERVERIFIKASI', 87.1, 'w2', 7]
    ];
    db.applicants = spec.map(function (x, i) {
      return {
        id: 'ap' + (i + 1), reg_no: 'PPDB-2026-' + ('000' + (i + 1)).slice(-4), full_name: x[0], gender: x[1], birth_date: x[2],
        birth_place: 'Kediri', religion: 'Katolik', address: 'Jl. Brawijaya No. ' + (10 + i) + ', Pakelan, Kota Kediri', city: 'Kediri', province: 'Jawa Timur',
        phone: '0812-3456-' + ('00' + i).slice(-2), email: x[0].split(' ')[0].toLowerCase() + '@mail.com',
        parent_name: 'Bpk. ' + x[0].split(' ')[0], parent_phone: '0812-9876-54' + i, parent_job: 'Karyawan', mother_name: 'Ibu ' + x[0].split(' ')[0],
        school_origin: 'SD Negeri ' + ((i % 5) + 1) + ' Kediri', school_address: 'Jl. Pendidikan, Kediri', graduation_year: 2026,
        program_id: x[3], jalur_id: x[4], wave_id: x[7], year_id: 'y1', nisn: '007' + (2345678 + i),
        rapor_mat: 80 + i, rapor_ipa: 78 + i, rapor_ips: 76 + i, rapor_bind: 82 + i, rapor_ing: 79 + i, prestasi_level: i % 3 === 0 ? 'kabupaten' : 'none',
        prestasi_note: i % 3 === 0 ? 'Juara 2 OSN Kabupaten' : '', avg_score: x[6], status: x[5],
        step: 5, submitted_at: SP.addDays(t, -x[8]) + ' 0' + ((i % 8) + 1) + ':30', created_at: SP.addDays(t, -x[8]) + ' 07:00'
      };
    });
    db.docs = [];
    db.applicants.forEach(function (a, i) {
      docs.slice(0, 4).forEach(function (d, di) {
        var st = 'VERIFIED';
        if (a.status === 'TERKIRIM' && di > 0) st = 'PENDING';
        if (a.status === 'TERVERIFIKASI' && di === 3) st = 'PENDING';
        db.docs.push({
          id: 'dc' + i + di, applicant_id: a.id, doc_id: d.id, doc_name: d.name, filename: d.name.toLowerCase().replace(/\s+/g, '-') + '.pdf',
          mime: 'application/pdf', file_id: '', file_url: '', status: st, note: st === 'REJECTED' ? 'Berkas buram' : '',
          uploaded_at: a.submitted_at, verified_by: st === 'VERIFIED' ? 'Panitia PPDB' : ''
        });
      });
    });
    db.invoices = [];
    db.payments = [];
    db.applicants.forEach(function (a, i) {
      var amount = waveFee.hasOwnProperty(a.wave_id) ? waveFee[a.wave_id] : 0;
      var paid = [1, 2, 5, 6].indexOf(i) !== -1;
      var inv = {
        id: 'inv' + i, number: 'INV/2026/' + ('000' + (i + 1)).slice(-4), applicant_id: a.id, student_name: a.full_name,
        type: 'PENDAFTARAN', description: 'Biaya Pendaftaran PPDB Gelombang - ' + a.reg_no, amount: amount,
        due_date: SP.addDays(a.submitted_at.slice(0, 10), 3), status: paid ? 'LUNAS' : (i === 3 ? 'MENUNGGU_VERIFIKASI' : 'BELUM_BAYAR'),
        created_at: a.submitted_at
      };
      db.invoices.push(inv);
      if (paid) {
        db.payments.push({
          id: 'pm' + i, invoice_id: inv.id, method: i % 3 === 0 ? 'TUNAI' : 'TRANSFER', bank: 'Bank Jatim', sender: a.full_name,
          amount: amount, paid_at: SP.addDays(t, -2), proof_file_id: '', proof_url: '', status: 'TERVERIFIKASI',
          receipt_no: 'KW/2026/' + ('000' + (i + 1)).slice(-4), verified_by: 'Bendahara Sekolah',
          verified_at: SP.addDays(t, -2) + ' 09:15', note: '', created_at: SP.addDays(t, -2)
        });
      } else if (i === 3) {
        db.payments.push({
          id: 'pm' + i, invoice_id: inv.id, method: 'TRANSFER', bank: 'Bank Jatim', sender: a.full_name,
          amount: amount, paid_at: t, proof_file_id: '', proof_url: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=70',
          status: 'MENUNGGU_VERIFIKASI', receipt_no: '', verified_by: '', verified_at: '', note: '', created_at: t + ' 07:40'
        });
      }
      if (['LULUS', 'DAFTAR_ULANG', 'SISWA'].indexOf(a.status) !== -1) {
        var inv2 = {
          id: 'invr' + i, number: 'INV/2026/1' + ('000' + (i + 1)).slice(-3), applicant_id: a.id, student_name: a.full_name,
          type: 'DAFTAR_ULANG', description: 'Daftar Ulang PPDB - ' + a.reg_no, amount: 0,
          due_date: SP.addDays(t, 7), status: a.status === 'SISWA' ? 'LUNAS' : 'BELUM_BAYAR', created_at: SP.addDays(t, -1)
        };
        db.invoices.push(inv2);
        if (a.status === 'SISWA') {
          db.payments.push({
            id: 'pmr' + i, invoice_id: inv2.id, method: 'TRANSFER', bank: 'Bank Jatim', sender: a.full_name, amount: 0,
            paid_at: SP.addDays(t, -1), proof_file_id: '', proof_url: '', status: 'TERVERIFIKASI',
            receipt_no: 'KW/2026/1' + ('000' + (i + 1)).slice(-3), verified_by: 'Bendahara Sekolah',
            verified_at: SP.addDays(t, -1) + ' 10:00', note: '', created_at: SP.addDays(t, -1)
          });
        }
      }
    });

    db.classes = [
      { id: 'k1', name: 'VII A', level: 'VII', program_id: 'pr1', homeroom: 'Eva Lamria Aritonang, S.Pd., M.Pd.', academic_year: '2026/2027', capacity: 32 },
      { id: 'k2', name: 'VII B', level: 'VII', program_id: 'pr1', homeroom: 'Gregoria Englin Paskayanti, S.Pd.', academic_year: '2026/2027', capacity: 32 },
      { id: 'k3', name: 'VII C', level: 'VII', program_id: 'pr1', homeroom: 'Heni Ristijianingsih Sidi, S.Pd.', academic_year: '2026/2027', capacity: 32 },
      { id: 'k4', name: 'VII D', level: 'VII', program_id: 'pr1', homeroom: 'Lucia Sunarsih, S.Pd.', academic_year: '2026/2027', capacity: 32 },
      { id: 'k5', name: 'VIII A', level: 'VIII', program_id: 'pr1', homeroom: 'Lukas Santoso, S.Pd.', academic_year: '2026/2027', capacity: 32 },
      { id: 'k6', name: 'VIII B', level: 'VIII', program_id: 'pr1', homeroom: 'Rosariana Wulandari, S.Pd.', academic_year: '2026/2027', capacity: 32 },
      { id: 'k7', name: 'VIII C', level: 'VIII', program_id: 'pr1', homeroom: 'Khosmas Aditya, S.Pd.', academic_year: '2026/2027', capacity: 32 },
      { id: 'k8', name: 'IX A', level: 'IX', program_id: 'pr1', homeroom: 'Theresia Rusdiwardani, S.Pd.', academic_year: '2026/2027', capacity: 32 },
      { id: 'k9', name: 'IX B', level: 'IX', program_id: 'pr1', homeroom: 'Ch. Lilik Budiarsih, S.Pd.', academic_year: '2026/2027', capacity: 32 },
      { id: 'k10', name: 'IX C', level: 'IX', program_id: 'pr1', homeroom: 'Lidia Sri Puji Utami, S.Pd.', academic_year: '2026/2027', capacity: 32 }
    ];
    var snames = ['Agnes Natalia Putri', 'Bernardus Arya Pratama', 'Clara Yesinta Wijaya', 'Dominikus Rafael Surya', 'Elisabeth Intan Permata', 'Fransiskus Adi Nugroho', 'Gratia Maria Lestari', 'Hendrikus Bima Saputra', 'Ignasia Putri Maharani', 'Yosef Kristian Aditya'];
    db.students = snames.map(function (n, i) {
      return {
        id: 'st' + (i + 1), nis: '2026' + ('100' + (i + 1)), full_name: n, gender: i % 2 ? 'L' : 'P',
        birth_place: 'Kediri', birth_date: '2013-' + ('0' + ((i % 9) + 1)).slice(-2) + '-1' + ((i % 9)),
        religion: 'Katolik', address: 'Jl. Brawijaya No. ' + (i + 1) + ', Kota Kediri', phone: '0813-2000-' + ('00' + i).slice(-2), email: n.split(' ')[0].toLowerCase() + '@siswa.smpksantamaria.sch.id',
        class_id: 'k' + (i + 1), program_id: 'pr1', parent_name: 'Bapak/Ibu ' + n.split(' ')[0],
        parent_phone: '0813-3000-' + ('00' + i).slice(-2), status: 'AKTIF', entry_year: 2026, created_at: SP.addDays(t, -200)
      };
    });

    db.loans = [
      { id: 'ln1', book_id: 'b1', student_id: 'st1', borrowed_at: SP.addDays(t, -12), due_at: SP.addDays(t, -5), returned_at: '', renew_count: 0, fine: 0, status: 'DIPINJAM', note: '', created_at: SP.addDays(t, -12) },
      { id: 'ln2', book_id: 'b2', student_id: 'st2', borrowed_at: SP.addDays(t, -4), due_at: SP.addDays(t, 3), returned_at: '', renew_count: 1, fine: 0, status: 'DIPINJAM', note: '', created_at: SP.addDays(t, -4) },
      { id: 'ln3', book_id: 'b4', student_id: 'st3', borrowed_at: SP.addDays(t, -20), due_at: SP.addDays(t, -13), returned_at: SP.addDays(t, -10), renew_count: 0, fine: 3000, status: 'KEMBALI', note: 'Denda Rp 3.000', created_at: SP.addDays(t, -20) },
      { id: 'ln4', book_id: 'b1', student_id: 'st6', borrowed_at: SP.addDays(t, -2), due_at: SP.addDays(t, 5), returned_at: '', renew_count: 0, fine: 0, status: 'DIPINJAM', note: '', created_at: SP.addDays(t, -2) }
    ];

    db.complaints = [
      { id: 'cp1', ticket: 'TKT-' + t.replace(/-/g, '') + '-0001', name: 'Rina Wati', contact: '0812-3456-1111', email: 'rina@mail.com', category: 'Sarana Prasarana', subject: 'AC ruang kelas rusak', body: 'AC di kelas VII A tidak dingin sejak minggu lalu. Mohon diperbaiki.', status: 'BARU', reply: '', replied_by: '', created_at: t + ' 08:00', updated_at: t + ' 08:00' },
      { id: 'cp2', ticket: 'TKT-' + t.replace(/-/g, '') + '-0002', name: 'Budi Santoso', contact: '0812-2222-3333', email: 'budi@mail.com', category: 'Pembayaran', subject: 'Bukti transfer belum terverifikasi', body: 'Saya sudah mengunggah bukti daftar ulang 3 hari lalu namun status masih menunggu.', status: 'DIPROSES', reply: 'Sedang kami cek ke bendahara, mohon tunggu 1x24 jam.', replied_by: 'Humas Sekolah', created_at: SP.addDays(t, -2) + ' 10:00', updated_at: SP.addDays(t, -1) + ' 09:00' },
      { id: 'cp3', ticket: 'TKT-' + t.replace(/-/g, '') + '-0003', name: 'Siti Aminah', contact: '0813-4444-5555', email: 'siti@mail.com', category: 'PPDB', subject: 'Tanya jadwal daftar ulang', body: 'Kapan batas akhir daftar ulang gelombang 1?', status: 'SELESAI', reply: 'Batas daftar ulang 10 Juli 2026. Terima kasih.', replied_by: 'Humas Sekolah', created_at: SP.addDays(t, -5) + ' 11:00', updated_at: SP.addDays(t, -4) + ' 08:00' }
    ];
    db.letters = [
      { id: 'lt1', number: '001/SKA/2026', type: 'AKTIF', student_id: 'st1', student_name: 'Ayu Lestari', purpose: '', date: SP.addDays(t, -3), created_by: 'Operator TU', created_at: SP.addDays(t, -3) + ' 09:00' },
      { id: 'lt2', number: '002/SKL/2026', type: 'LULUS', student_id: 'st4', student_name: 'Dewangga Putra', purpose: '', date: SP.addDays(t, -1), created_by: 'Operator TU', created_at: SP.addDays(t, -1) + ' 10:30' }
    ];
    db.logs = [
      { id: 'lg1', time: t + ' 08:15:22', actor: 'Administrator Sekolah', role: 'admin', action: 'LOGIN', detail: 'Berhasil masuk sebagai Administrator' },
      { id: 'lg2', time: t + ' 08:20:10', actor: 'Panitia PPDB', role: 'panitia', action: 'VERIFIKASI_BERKAS', detail: 'Kartu Keluarga -> VERIFIED' },
      { id: 'lg3', time: t + ' 08:35:44', actor: 'Bendahara Sekolah', role: 'bendahara', action: 'VERIFIKASI_BAYAR', detail: 'INV/2026/0002 -> LUNAS (KW/2026/0002)' },
      { id: 'lg4', time: t + ' 09:02:18', actor: 'Humas Sekolah', role: 'humas', action: 'UBAH_POSTS', detail: 'Pengumuman Jadwal PPDB 2026/2027' },
      { id: 'lg5', time: SP.addDays(t, -1) + ' 13:45:01', actor: 'Humas Sekolah', role: 'humas', action: 'LOGIN', detail: 'Berhasil masuk sebagai Humas & Konten' },
      { id: 'lg6', time: SP.addDays(t, -1) + ' 14:10:52', actor: 'Administrator Sekolah', role: 'admin', action: 'SIMPAN_PENGATURAN', detail: 'bank_name, bank_account, bank_holder' }
    ];

    db.tables = {
      pages: site.pages.slice(),
      posts: site.posts.slice(),
      categories: site.categories.slice(),
      sliders: site.sliders.slice(),
      gallery: site.gallery.map(function (g) { var c = Object.assign({}, g); delete c.items; return c; }),
      gallery_items: site.gallery.reduce(function (arr, g) { return arr.concat((g.items || []).map(function (it) { it = Object.assign({}, it); it.gallery_id = g.id; return it; })); }, []),
      agenda: site.agenda.slice(),
      achievements: site.achievements.slice(),
      teachers: site.teachers.map(function (x) { var c = Object.assign({}, x); c.status = 'aktif'; c.nip = '1985' + (1000 + Number(x.id.replace(/\D/g, '') || 1)); return c; }),
      facilities: site.facilities.slice(),
      extracurricular: site.extracurricular.slice(),
      alumni: site.alumni.slice(),
      books: site.books.map(function (b) { var c = Object.assign({}, b); c.author = b.author || '-'; c.shelf = 'R-' + b.code; c.publisher = 'Erlangga'; return c; }),
      downloads: site.downloads.map(function (d) { var c = Object.assign({}, d); c.downloads = 12; return c; }),
      archives: [{ id: 'ar1', title: 'Akta Pendirian Sekolah', category: 'Legalitas', confidentiality: 'RAHASIA', desc: 'Dokumen asli tersimpan.', file_url: '#', created_at: SP.addDays(t, -300) }],
      redirects: [{ id: 'rd1', from_path: '/berita/lama', to_path: '/#/berita/juara-umum-osn', code: '301', active: '1', created_at: SP.addDays(t, -30) }],
      programs: site.ppdb.programs.slice(),
      jalur: site.ppdb.jalur.map(function (j) { var c = Object.assign({}, j); c.active = '1'; return c; }),
      years: [{ id: 'y1', name: site.ppdb.year.name, start_date: '2026-07-01', end_date: '2027-06-30', status: 'aktif', created_at: SP.addDays(t, -60) }],
      waves: site.ppdb.waves.map(function (w) { var c = Object.assign({}, w); c.year_id = 'y1'; c.desc = ''; return c; }),
      quota: site.ppdb.quotas.map(function (q, i) { return { id: 'q' + (i + 1), year_id: 'y1', program_id: q.program_id, jalur_id: q.jalur_id, quota: q.quota, created_at: SP.addDays(t, -50) }; }),
      doc_req: site.ppdb.docs.map(function (d) { var c = Object.assign({}, d); c.active = '1'; c.required = d.required ? '1' : '0'; return c; }),
      classes: db.classes.slice(),
      students: db.students.slice()
    };
    state.demoDB = db;
    return db;
  }

  function demoRefOptions(ref) {
    var db = demoDB();
    function opts(list, fn) { return list.map(fn); }
    switch (ref) {
      case 'programs': return opts(db.tables.programs, function (r) { return { value: r.id, label: r.code + ' - ' + r.name }; });
      case 'jalur': return opts(db.tables.jalur, function (r) { return { value: r.id, label: r.name }; });
      case 'years': return opts(db.tables.years, function (r) { return { value: r.id, label: r.name + (r.status === 'aktif' ? ' (Aktif)' : '') }; });
      case 'waves': return opts(db.tables.waves, function (r) { return { value: r.id, label: r.name }; });
      case 'classes': return opts(db.tables.classes, function (r) { return { value: r.id, label: r.name + (r.academic_year ? ' · ' + r.academic_year : '') }; });
      case 'categories': return opts(db.tables.categories, function (r) { return { value: r.id, label: r.name }; });
      case 'gallery': return opts(db.tables.gallery, function (r) { return { value: r.id, label: r.title }; });
      case 'doc_req': return opts(db.tables.doc_req, function (r) { return { value: r.id, label: r.name + (isTrue(r.required) ? ' (Wajib)' : '') }; });
      case 'students': return opts(db.tables.students, function (r) { return { value: r.id, label: r.full_name + ' · ' + r.nis }; });
      case 'books': return opts(db.tables.books, function (r) { return { value: r.id, label: r.code + ' · ' + r.title }; });
      default: return [];
    }
  }

  function demoSchema(key) {
    var c = DEMO_CRUD[key];
    if (!c) throw demoErr('Modul tidak dikenal.');
    var fields = c.fields.map(function (x) {
      var o = Object.assign({}, x);
      if (o.type === 'ref' && o.ref) o.options = demoRefOptions(o.ref);
      return o;
    });
    return { key: key, table: c.table, label: c.label, fields: fields, titleField: c.titleField, write: c.write || ['admin'] };
  }

  function demoReport(id) {
    var db = demoDB(), site = db.site;
    var def = REPORT_DEFS.filter(function (r) { return r.id === id; })[0];
    if (!def) throw demoErr('Laporan tidak dikenal.');
    var q = function (pid, jid) { return db.tables.quota.filter(function (x) { return x.program_id === pid && x.jalur_id === jid; })[0] || { quota: 0 }; };
    var pname = function (id) { var p = db.tables.programs.filter(function (x) { return x.id === id; })[0]; return p ? p.name : '-'; };
    var jname = function (id) { var j = db.tables.jalur.filter(function (x) { return x.id === id; })[0]; return j ? j.name : '-'; };
    var cname = function (id) { var c = db.tables.classes.filter(function (x) { return x.id === id; })[0]; return c ? c.name : '-'; };
    var sname = function (id) { var s = db.tables.students.filter(function (x) { return x.id === id; })[0]; return s ? s.full_name : '-'; };
    var bname = function (id) { var b = db.tables.books.filter(function (x) { return x.id === id; })[0]; return b ? b.title : '-'; };
    var cols, aligns, rows;
    if (id === 'ppdb_rekap') {
      cols = ['Jurusan', 'Jalur', 'Kuota', 'Pendaftar', 'Lulus', 'Sisa']; aligns = ['left', 'left', 'right', 'right', 'right', 'right'];
      rows = db.tables.quota.map(function (x) {
        var list = db.applicants.filter(function (a) { return a.program_id === x.program_id && a.jalur_id === x.jalur_id && a.status !== 'DRAFT'; });
        return [pname(x.program_id), jname(x.jalur_id), x.quota, list.length, list.filter(function (a) { return ['LULUS', 'DAFTAR_ULANG', 'SISWA'].indexOf(a.status) !== -1; }).length, Math.max(0, x.quota - list.length)];
      });
    } else if (id === 'ppdb_hasil') {
      cols = ['No. Pendaftaran', 'Nama', 'Jurusan', 'Jalur', 'Nilai', 'Status']; aligns = ['left', 'left', 'left', 'left', 'right', 'left'];
      rows = db.applicants.slice().sort(function (a, b) { return b.avg_score - a.avg_score; }).map(function (a) { return [a.reg_no, a.full_name, pname(a.program_id), jname(a.jalur_id), Number(a.avg_score).toFixed(2), APP_STATUS[a.status][0]]; });
    } else if (id === 'ppdb_daftar_ulang') {
      cols = ['No. Pendaftaran', 'Nama', 'Jurusan', 'Status', 'NIS', 'Asal Sekolah']; aligns = ['left', 'left', 'left', 'left', 'left', 'left'];
      rows = db.applicants.filter(function (a) { return ['LULUS', 'DAFTAR_ULANG', 'SISWA'].indexOf(a.status) !== -1; }).map(function (a) {
        var st = db.students.filter(function (s) { return s.full_name === a.full_name; })[0];
        return [a.reg_no, a.full_name, pname(a.program_id), APP_STATUS[a.status][0], st ? st.nis : '-', a.school_origin];
      });
    } else if (id === 'siswa_kelas') {
      cols = ['NIS', 'Nama', 'Kelas', 'Jurusan', 'Status', 'Tahun Masuk']; aligns = ['left', 'left', 'left', 'left', 'left', 'right'];
      rows = db.students.filter(function (s) { return s.status === 'AKTIF'; }).map(function (s) { return [s.nis, s.full_name, cname(s.class_id), pname(s.program_id), s.status, s.entry_year]; });
    } else if (id === 'guru') {
      cols = ['Nama', 'NIP/NUPTK', 'Mata Pelajaran', 'Jabatan', 'Email', 'Status']; aligns = ['left', 'left', 'left', 'left', 'left', 'left'];
      rows = db.tables.teachers.map(function (t) { return [t.name, t.nip || '-', t.subject || '-', t.position || '-', t.email || '-', t.status || 'aktif']; });
    } else if (id === 'pembayaran') {
      cols = ['Tanggal', 'No. Kuitansi', 'Pembayar', 'Jenis', 'Metode', 'Nominal']; aligns = ['left', 'left', 'left', 'left', 'left', 'right'];
      rows = db.payments.filter(function (p) { return p.status === 'TERVERIFIKASI'; }).map(function (p) {
        var inv = db.invoices.filter(function (x) { return x.id === p.invoice_id; })[0] || {};
        return [SP.tgl(p.verified_at.slice(0, 10)), p.receipt_no || '-', p.sender, INV_TYPE[inv.type] || '-', p.method, SP.rp(p.amount)];
      });
    } else if (id === 'tunggakan') {
      cols = ['No. Tagihan', 'Nama', 'Keterangan', 'Nominal', 'Jatuh Tempo', 'Status']; aligns = ['left', 'left', 'left', 'right', 'left', 'left'];
      rows = db.invoices.filter(function (i) { return i.status === 'BELUM_BAYAR' || i.status === 'MENUNGGU_VERIFIKASI'; }).map(function (i) {
        return [i.number, i.student_name, i.description, SP.rp(i.amount), SP.tgl(i.due_date), INV_STATUS[i.status][0]];
      });
    } else if (id === 'perpustakaan') {
      cols = ['Buku', 'Siswa', 'Tgl Pinjam', 'Jatuh Tempo', 'Tgl Kembali', 'Denda']; aligns = ['left', 'left', 'left', 'left', 'left', 'right'];
      rows = db.loans.map(function (l) { return [bname(l.book_id), sname(l.student_id), SP.tgl(l.borrowed_at), SP.tgl(l.due_at), l.returned_at ? SP.tgl(l.returned_at) : '-', SP.rp(l.fine)]; });
    } else if (id === 'alumni') {
      cols = ['Nama', 'Tahun Lulus', 'Kelas', 'Jurusan', 'PT/Instansi', 'Pekerjaan']; aligns = ['left', 'right', 'left', 'left', 'left', 'left'];
      rows = db.tables.alumni.map(function (a) { return [a.name, a.graduation_year || '-', a.class_name || '-', a.program_name || '-', a.university || '-', a.occupation || '-']; });
    } else if (id === 'pengaduan') {
      cols = ['Tiket', 'Nama', 'Kategori', 'Subjek', 'Status', 'Tanggal']; aligns = ['left', 'left', 'left', 'left', 'left', 'left'];
      rows = db.complaints.map(function (c) { return [c.ticket, c.name, c.category, c.subject, COMPLAINT_STATUS[c.status][0], SP.tgl(c.created_at)]; });
    } else if (id === 'konten') {
      cols = ['Judul', 'Jenis', 'Status', 'Skor SEO', 'Tanggal']; aligns = ['left', 'left', 'left', 'right', 'left'];
      rows = db.tables.posts.map(function (p) { return [p.title, 'Berita/Pengumuman', p.status === 'publish' ? 'Terbit' : 'Draf', p.seo_score || 0, SP.tgl(p.published_at)]; })
        .concat(db.tables.pages.map(function (p) { return [p.title, 'Halaman', p.status === 'publish' ? 'Terbit' : 'Draf', 0, SP.tgl(p.created_at || SP.today())]; }));
    } else if (id === 'log') {
      cols = ['Waktu', 'Pengguna', 'Role', 'Aksi', 'Detail']; aligns = ['left', 'left', 'left', 'left', 'left'];
      rows = db.logs.map(function (l) { return [l.time, l.actor, ROLE_LABEL[l.role] || l.role, l.action, l.detail]; });
    } else if (id === 'kuitansi') {
      cols = ['No. Kuitansi', 'Tanggal', 'Pembayar', 'Nominal', 'Verifikator']; aligns = ['left', 'left', 'left', 'right', 'left'];
      rows = db.payments.filter(function (p) { return p.status === 'TERVERIFIKASI' && p.receipt_no; }).map(function (p) { return [p.receipt_no, SP.tgl(p.verified_at), p.sender, SP.rp(p.amount), p.verified_by]; });
    } else {
      cols = ['Indikator', 'Jumlah']; aligns = ['left', 'right'];
      rows = [
        ['Siswa Aktif', db.students.filter(function (s) { return s.status === 'AKTIF'; }).length],
        ['Alumni (data)', db.tables.alumni.length],
        ['Guru & Staf', db.tables.teachers.length],
        ['Kelas', db.tables.classes.length],
        ['Pendaftar PPDB', db.applicants.length],
        ['Lulus Seleksi', db.applicants.filter(function (a) { return ['LULUS', 'DAFTAR_ULANG', 'SISWA'].indexOf(a.status) !== -1; }).length],
        ['Siswa Baru (daftar ulang)', db.applicants.filter(function (a) { return a.status === 'SISWA'; }).length],
        ['Total Pemasukan Terverifikasi', SP.rp(db.payments.filter(function (p) { return p.status === 'TERVERIFIKASI'; }).reduce(function (a, b) { return a + b.amount; }, 0))],
        ['Judul Buku', db.tables.books.length],
        ['Konten Terbit', db.tables.posts.filter(function (p) { return p.status === 'publish'; }).length + db.tables.pages.filter(function (p) { return p.status === 'publish'; }).length]
      ];
    }
    return { id: def.id, title: def.title, desc: def.desc, columns: cols, aligns: aligns, rows: rows, generated_at: SP.today() + ' 09:00', school: site.settings.school_name, total: rows.length };
  }

  function demoDashboard() {
    var db = demoDB();
    var submitted = db.applicants.filter(function (a) { return a.status !== 'DRAFT'; });
    var days = [], labels = [];
    for (var i = 13; i >= 0; i--) { var dd = SP.addDays(SP.today(), -i); labels.push(dd.slice(8, 10) + '/' + dd.slice(5, 7)); days.push(db.applicants.filter(function (a) { return String(a.submitted_at).slice(0, 10) === dd; }).length); }
    var statusKeys = ['DRAFT', 'TERKIRIM', 'TERVERIFIKASI', 'LULUS', 'CADANGAN', 'TIDAK_LULUS', 'DAFTAR_ULANG', 'SISWA'];
    var revenue = db.payments.filter(function (p) { return p.status === 'TERVERIFIKASI'; }).reduce(function (a, b) { return a + b.amount; }, 0);
    return {
      role: state.me.role, role_label: ROLE_LABEL[state.me.role], name: state.me.name, generated_at: SP.today() + ' 09:00',
      cards: [
        { label: 'Pendaftar PPDB', value: String(submitted.length), sub: 'total terkirim', tone: 'green' },
        { label: 'Siswa Aktif', value: String(db.students.filter(function (s) { return s.status === 'AKTIF'; }).length), sub: 'tahun ini', tone: 'blue' },
        { label: 'Berkas Menunggu', value: String(db.docs.filter(function (d) { return d.status === 'PENDING'; }).length), sub: 'dokumen', tone: 'amber' },
        { label: 'Pemasukan', value: SP.rp(revenue), sub: 'terverifikasi', tone: 'purple' }
      ],
      charts: [
        { kind: 'line', title: 'Pendaftar 14 Hari Terakhir', labels: labels, values: days },
        { kind: 'doughnut', title: 'Status Pendaftar', labels: statusKeys.map(function (k) { return APP_STATUS[k][0]; }), values: statusKeys.map(function (k) { return db.applicants.filter(function (a) { return a.status === k; }).length; }) }
      ],
      lists: [
        { title: 'Pendaftar Terbaru', link: '#/ppdb', items: submitted.slice(0, 6).map(function (a) { return { title: a.full_name, sub: a.reg_no + ' · ' + (db.tables.programs.filter(function (p) { return p.id === a.program_id; })[0] || {}).name, badge: APP_STATUS[a.status][0] }; }) },
        { title: 'Agenda Mendatang', link: '#/cms/agenda', items: db.tables.agenda.filter(function (a) { return String(a.start_date) >= SP.today(); }).slice(0, 5).map(function (a) { return { title: a.title, sub: SP.tgl(a.start_date) + (a.start_time ? ' · ' + a.start_time : '') + (a.location ? ' · ' + a.location : '') }; }) }
      ]
    };
  }

  function demoCall(action, data) {
    var db = demoDB();
    var resp = function (x) { return Promise.resolve(x); };
    switch (action) {
      case 'auth.login':
        if (!data.username || !data.password) return Promise.reject(demoErr('Username dan kata sandi wajib diisi.', 'VALIDATION'));
        return resp({ token: 'DEMO-TOKEN', user: Object.assign({}, demoUser) });
      case 'auth.me':
        return SP.token.get() ? resp({ user: Object.assign({}, demoUser) }) : Promise.reject(demoErr('Sesi tidak ditemukan.', 'AUTH'));
      case 'auth.logout': return resp({ ok: true });
      case 'auth.password': return resp({ ok: true });
      case 'dashboard': return resp(demoDashboard());
      case 'notif.list':
        return resp({ rows: db.notifs.slice(), unread: db.notifs.filter(function (n) { return !isTrue(n.is_read); }).length });
      case 'notif.read':
        if (data.all) db.notifs.forEach(function (n) { n.is_read = true; });
        else db.notifs.forEach(function (n) { if (n.id === data.id) n.is_read = true; });
        return resp({ ok: true });
      case 'notif.broadcast':
        db.notifs.push({ id: 'n' + Date.now(), title: data.title, body: data.body, link: data.link || '', is_read: false, created_at: SP.today() + ' 09:00' });
        return resp({ sent: db.users.filter(function (u) { return u.status === 'aktif'; }).length });
      case 'ppdb.info':
        var info = Object.assign({}, db.site.ppdb);
        info.announcement_published = db.announce;
        return resp(info);
      case 'ppdb.applicants':
        var list = db.applicants.map(function (a) {
          var c = Object.assign({}, a);
          c.program = (db.tables.programs.filter(function (p) { return p.id === a.program_id; })[0] || {}).name;
          c.jalur = (db.tables.jalur.filter(function (j) { return j.id === a.jalur_id; })[0] || {}).name;
          var dd = db.docs.filter(function (x) { return x.applicant_id === a.id; });
          c.docs_total = dd.length; c.docs_verified = dd.filter(function (x) { return x.status === 'VERIFIED'; }).length;
          return c;
        });
        if (data.status) list = list.filter(function (a) { return a.status === data.status; });
        if (data.program_id) list = list.filter(function (a) { return a.program_id === data.program_id; });
        if (data.jalur_id) list = list.filter(function (a) { return a.jalur_id === data.jalur_id; });
        if (data.wave_id) list = list.filter(function (a) { return a.wave_id === data.wave_id; });
        var q = String(data.q || '').toLowerCase();
        if (q) list = list.filter(function (a) { return (a.full_name + ' ' + a.reg_no + ' ' + a.nisn + ' ' + a.phone).toLowerCase().indexOf(q) !== -1; });
        return resp({ rows: list });
      case 'ppdb.detail':
        var app = db.applicants.filter(function (a) { return a.id === data.id; })[0];
        if (!app) return Promise.reject(demoErr('Pendaftar tidak ditemukan.'));
        var invs = db.invoices.filter(function (x) { return x.applicant_id === app.id; });
        var invIds = invs.map(function (x) { return x.id; });
        return resp({
          applicant: Object.assign({}, app),
          program: (db.tables.programs.filter(function (p) { return p.id === app.program_id; })[0] || {}).name,
          jalur: (db.tables.jalur.filter(function (j) { return j.id === app.jalur_id; })[0] || {}).name,
          wave: (db.tables.waves.filter(function (w) { return w.id === app.wave_id; })[0] || {}).name,
          year: '2026/2027',
          docs: db.docs.filter(function (x) { return x.applicant_id === app.id; }).slice(),
          invoices: invs,
          payments: db.payments.filter(function (p) { return invIds.indexOf(p.invoice_id) !== -1; }),
          letters: []
        });
      case 'ppdb.verifyDoc':
        db.docs.forEach(function (x) { if (x.id === data.id) { x.status = data.status || 'PENDING'; x.note = data.note || ''; x.verified_by = state.me.name; } });
        return resp({ ok: true });
      case 'ppdb.select.preview':
        var groups = {};
        db.applicants.filter(function (a) { return a.status === 'TERVERIFIKASI'; }).forEach(function (a) {
          var k = a.program_id + '|' + a.jalur_id;
          (groups[k] = groups[k] || []).push(a);
        });
        var rows = [];
        Object.keys(groups).forEach(function (k) {
          var gl = groups[k].slice().sort(function (a, b) { return b.avg_score - a.avg_score; });
          var sample = gl[0];
          var qr = db.tables.quota.filter(function (x) { return x.program_id === sample.program_id && x.jalur_id === sample.jalur_id; })[0];
          var quota = qr ? qr.quota : 0;
          var buffer = quota > 0 ? Math.max(1, Math.ceil(quota * 0.2)) : 0;
          gl.forEach(function (a, i) {
            var rank = i + 1;
            var proposed = rank <= quota ? 'LULUS' : (rank <= quota + buffer ? 'CADANGAN' : 'TIDAK_LULUS');
            rows.push({ id: a.id, reg_no: a.reg_no, full_name: a.full_name, nisn: a.nisn, program: (db.tables.programs.filter(function (p) { return p.id === a.program_id; })[0] || {}).name, jalur: (db.tables.jalur.filter(function (j) { return j.id === a.jalur_id; })[0] || {}).name, score: a.avg_score, rank: rank, quota: quota, buffer: buffer, status_now: a.status, proposed: proposed });
          });
        });
        return resp({ rows: rows, year: { id: 'y1', name: '2026/2027' }, summary: { total: rows.length, lulus: rows.filter(function (r) { return r.proposed === 'LULUS'; }).length, cadangan: rows.filter(function (r) { return r.proposed === 'CADANGAN'; }).length, tidak: rows.filter(function (r) { return r.proposed === 'TIDAK_LULUS'; }).length } });
      case 'ppdb.select.apply':
        return demoCall('ppdb.select.preview', data).then(function (pv) {
          pv.rows.forEach(function (r) { db.applicants.forEach(function (a) { if (a.id === r.id) a.status = r.proposed; }); });
          return { ok: true, summary: pv.summary };
        });
      case 'ppdb.select.reset':
        db.applicants.forEach(function (a) { if (['LULUS', 'CADANGAN', 'TIDAK_LULUS'].indexOf(a.status) !== -1) a.status = 'TERVERIFIKASI'; });
        return resp({ ok: true, total: db.applicants.length });
      case 'ppdb.announce':
        db.announce = !!data.published;
        return resp({ published: db.announce });
      case 'ppdb.promote':
        db.applicants.forEach(function (a) { if (a.id === data.id && a.status === 'CADANGAN') a.status = 'LULUS'; });
        return resp({ ok: true });
      case 'ppdb.finalize':
        db.applicants.forEach(function (a) { if (a.id === data.id) a.status = 'SISWA'; });
        return resp({ student_id: 'st-new', nis: '2026' + ('200' + Math.floor(Math.random() * 800)).slice(-3) });
      case 'pay.invoices':
        var invList = db.invoices.map(function (i) {
          var c = Object.assign({}, i);
          var pays = db.payments.filter(function (p) { return p.invoice_id === i.id; });
          c.payments = pays;
          c.payer = i.student_name;
          c.reg_no = (db.applicants.filter(function (a) { return a.id === i.applicant_id; })[0] || {}).reg_no || '';
          c.program = (db.tables.programs.filter(function (p) { var aa = db.applicants.filter(function (a) { return a.id === i.applicant_id; })[0]; return aa && p.id === aa.program_id; })[0] || {}).name || '';
          c.paid = pays.filter(function (p) { return p.status === 'TERVERIFIKASI'; }).reduce(function (a, b) { return a + b.amount; }, 0);
          return c;
        });
        if (data.status) invList = invList.filter(function (i) { return i.status === data.status; });
        if (data.type) invList = invList.filter(function (i) { return i.type === data.type; });
        var qq = String(data.q || '').toLowerCase();
        if (qq) invList = invList.filter(function (i) { return (i.number + ' ' + i.payer + ' ' + i.reg_no + ' ' + i.description).toLowerCase().indexOf(qq) !== -1; });
        return resp({
          rows: invList,
          summary: { total_tagihan: invList.reduce(function (a, b) { return a + b.amount; }, 0), lunas: invList.filter(function (i) { return i.status === 'LUNAS'; }).length, menunggu: invList.filter(function (i) { return i.status === 'MENUNGGU_VERIFIKASI'; }).length, belum: invList.filter(function (i) { return i.status === 'BELUM_BAYAR'; }).length }
        });
      case 'pay.verify':
        db.payments.forEach(function (p) {
          if (p.id === data.payment_id) {
            if (data.approve) {
              p.status = 'TERVERIFIKASI'; p.receipt_no = p.receipt_no || ('KW/2026/' + ('900' + Math.floor(Math.random() * 90)).slice(-3));
              p.verified_by = state.me.name; p.verified_at = SP.today() + ' 09:30';
              db.invoices.forEach(function (i) { if (i.id === p.invoice_id) i.status = 'LUNAS'; });
            } else { p.status = 'DITOLAK'; p.note = data.note || 'Bukti tidak valid'; db.invoices.forEach(function (i) { if (i.id === p.invoice_id) i.status = 'BELUM_BAYAR'; }); }
          }
        });
        return resp({ ok: true, receipt_no: 'KW/2026/999' });
      case 'pay.cash':
        var invc = db.invoices.filter(function (i) { return i.id === data.invoice_id; })[0];
        if (invc) {
          invc.status = 'LUNAS';
          db.payments.push({ id: 'pmx' + Date.now(), invoice_id: invc.id, method: 'TUNAI', bank: 'Kas Sekolah', sender: invc.student_name, amount: Number(data.amount) || invc.amount, paid_at: data.paid_at || SP.today(), status: 'TERVERIFIKASI', receipt_no: 'KW/2026/' + ('800' + Math.floor(Math.random() * 90)).slice(-3), verified_by: state.me.name, verified_at: SP.today() + ' 10:00', note: data.note || 'Pembayaran tunai' });
        }
        return resp({ ok: true, receipt_no: 'KW/2026/800', payment_id: 'pmx' });
      case 'pay.cancel':
        db.invoices.forEach(function (i) { if (i.id === data.id) i.status = 'BATAL'; });
        return resp({ ok: true });
      case 'pay.receipts':
        return resp({
          rows: db.payments.filter(function (p) { return p.status === 'TERVERIFIKASI'; }).map(function (p) {
            var inv = db.invoices.filter(function (x) { return x.id === p.invoice_id; })[0] || {};
            return Object.assign({}, p, { invoice_number: inv.number || '', invoice_type: inv.type || '', payer: inv.student_name || p.sender });
          })
        });
      case 'pay.receipt': return Promise.reject(demoErr('Kuitansi PDF hanya tersedia saat backend Apps Script terhubung.', 'DEMO'));
      case 'academic.overview':
        return resp({
          students: db.students.filter(function (s) { return s.status === 'AKTIF'; }).length,
          alumni: db.students.filter(function (s) { return s.status === 'LULUS'; }).length,
          teachers: db.tables.teachers.length, classes: db.tables.classes.length,
          perClass: db.tables.classes.map(function (c) { return { name: c.name, total: db.students.filter(function (s) { return s.class_id === c.id && s.status === 'AKTIF'; }).length, capacity: c.capacity }; })
        });
      case 'academic.students':
        var st = db.students.map(function (s) {
          var c = Object.assign({}, s);
          c.class_name = (db.tables.classes.filter(function (k) { return k.id === s.class_id; })[0] || {}).name;
          c.program = (db.tables.programs.filter(function (p) { return p.id === s.program_id; })[0] || {}).name;
          return c;
        });
        if (data.class_id) st = st.filter(function (s) { return s.class_id === data.class_id; });
        if (data.status) st = st.filter(function (s) { return s.status === data.status; });
        var qs = String(data.q || '').toLowerCase();
        if (qs) st = st.filter(function (s) { return (s.full_name + ' ' + s.nis + ' ' + s.class_name).toLowerCase().indexOf(qs) !== -1; });
        return resp({ rows: st });
      case 'academic.student':
        var s1 = db.students.filter(function (s) { return s.id === data.id; })[0];
        if (!s1) return Promise.reject(demoErr('Siswa tidak ditemukan.'));
        return resp({
          student: Object.assign({}, s1, { class_name: (db.tables.classes.filter(function (k) { return k.id === s1.class_id; })[0] || {}).name, program: (db.tables.programs.filter(function (p) { return p.id === s1.program_id; })[0] || {}).name }),
          loans: db.loans.filter(function (l) { return l.student_id === s1.id; }).map(function (l) { return Object.assign({}, l, { book_title: (db.tables.books.filter(function (b) { return b.id === l.book_id; })[0] || {}).title }); }),
          invoices: db.invoices.filter(function (i) { return i.applicant_id === '' && i.student_id === s1.id; })
        });
      case 'academic.promote':
        var cnt = 0;
        db.students.forEach(function (s) { if (s.class_id === data.from_class_id && s.status === 'AKTIF') { s.class_id = data.to_class_id; cnt++; } });
        return resp({ ok: true, total: cnt, to: (db.tables.classes.filter(function (c) { return c.id === data.to_class_id; })[0] || {}).name });
      case 'academic.graduate':
        var n = 0;
        db.students.forEach(function (s) {
          if (s.class_id === data.from_class_id && s.status === 'AKTIF') {
            s.status = 'LULUS'; n++;
            db.tables.alumni.push({ id: 'al' + Date.now() + n, name: s.full_name, graduation_year: Number(data.year) || 2026, class_name: (db.tables.classes.filter(function (c) { return c.id === s.class_id; })[0] || {}).name, program_name: (db.tables.programs.filter(function (p) { return p.id === s.program_id; })[0] || {}).name, university: '', occupation: '', photo: '', testimonial: '' });
          }
        });
        return resp({ ok: true, total: n, alumni: n, year: Number(data.year) || 2026 });
      case 'library.stats':
        var actL = db.loans.filter(function (l) { return !l.returned_at; });
        var over = actL.filter(function (l) { return String(l.due_at).slice(0, 10) < SP.today(); });
        return resp({ titles: db.tables.books.length, copies: db.tables.books.reduce(function (a, b) { return a + Number(b.stock || 0); }, 0), active: actL.length, overdue: over.length, fines_total: db.loans.reduce(function (a, b) { return a + Number(b.fine || 0); }, 0) });
      case 'library.loans':
        var loans = db.loans.map(function (l) {
          var c = Object.assign({}, l);
          c.book_title = (db.tables.books.filter(function (b) { return b.id === l.book_id; })[0] || {}).title || '(buku)';
          c.book_code = (db.tables.books.filter(function (b) { return b.id === l.book_id; })[0] || {}).code || '';
          var s = db.students.filter(function (x) { return x.id === l.student_id; })[0] || {};
          c.student_name = s.full_name || '(siswa)'; c.student_nis = s.nis || '';
          var late = !l.returned_at && String(l.due_at).slice(0, 10) < SP.today() ? Math.max(0, Math.round((new Date(SP.today()) - new Date(String(l.due_at).slice(0, 10))) / 86400000)) : 0;
          c.display_status = l.returned_at ? 'KEMBALI' : (late ? 'TERLAMBAT' : 'DIPINJAM');
          c.late_days = late; c.fine_estimate = late * 1000 || Number(l.fine || 0);
          return c;
        });
        if (data.status === 'AKTIF') loans = loans.filter(function (l) { return !l.returned_at; });
        if (data.status === 'KEMBALI') loans = loans.filter(function (l) { return !!l.returned_at; });
        return resp({ rows: loans });
      case 'library.loan':
        var book = db.tables.books.filter(function (b) { return b.id === data.book_id; })[0];
        var stu = db.students.filter(function (s) { return s.id === data.student_id; })[0];
        if (!book || !stu) return Promise.reject(demoErr('Buku/siswa tidak ditemukan.'));
        db.loans.unshift({ id: 'ln' + Date.now(), book_id: book.id, student_id: stu.id, borrowed_at: SP.today(), due_at: SP.addDays(SP.today(), 7), returned_at: '', renew_count: 0, fine: 0, status: 'DIPINJAM', note: data.note || '', created_at: SP.today() });
        return resp({ id: 'ln-new', due_at: SP.addDays(SP.today(), 7) });
      case 'library.renew':
        db.loans.forEach(function (l) { if (l.id === data.loan_id) { l.due_at = SP.addDays(String(l.due_at).slice(0, 10), 7); l.renew_count = Number(l.renew_count || 0) + 1; } });
        return resp({ due_at: SP.addDays(SP.today(), 7) });
      case 'library.return':
        var fine = 0;
        db.loans.forEach(function (l) {
          if (l.id === data.loan_id) {
            var late = Math.max(0, Math.round((new Date(SP.today()) - new Date(String(l.due_at).slice(0, 10))) / 86400000));
            fine = late * 1000; l.returned_at = SP.today(); l.fine = fine; l.status = 'KEMBALI';
          }
        });
        return resp({ fine: fine, late_days: fine / 1000 });
      case 'docs.letters':
        return resp({ rows: db.letters.map(function (l) { return Object.assign({}, l, { type_label: LETTER_TYPE[l.type] || l.type }); }) });
      case 'docs.letter': case 'docs.studentCard': case 'docs.participantCard':
        return Promise.reject(demoErr('Dokumen PDF hanya tersedia saat backend Apps Script terhubung.', 'DEMO'));
      case 'reports.list': return resp({ rows: REPORT_DEFS });
      case 'reports.data': return resp(demoReport(data.id));
      case 'reports.pdf': return Promise.reject(demoErr('PDF laporan hanya tersedia saat backend Apps Script terhubung.', 'DEMO'));
      case 'reports.csv':
        var rp = demoReport(data.id);
        var csv = '\uFEFF' + rp.title + '\n' + rp.columns.join(';') + '\n' + rp.rows.map(function (row) { return row.map(function (v) { return '"' + String(v === undefined ? '' : v).replace(/"/g, '""') + '"'; }).join(';'); }).join('\n') + '\n';
        return resp({ filename: 'Laporan-' + rp.id + '.csv', content: csv });
      case 'complaints.list':
        var cl = db.complaints.slice();
        if (data.status) cl = cl.filter(function (c) { return c.status === data.status; });
        return resp({ rows: cl });
      case 'complaints.reply':
        db.complaints.forEach(function (c) { if (c.id === data.id) { c.reply = data.reply || c.reply; c.status = data.status || 'SELESAI'; c.replied_by = state.me.name; } });
        return resp({ ok: true });
      case 'seo.audit':
        var rows = db.tables.posts.map(function (p) { return { id: p.id, type: 'Berita', title: p.title, slug: '/#/berita/' + p.slug, score: Number(p.seo_score || 0), status: p.status, issues: [] }; })
          .concat(db.tables.pages.map(function (p) { return { id: p.id, type: 'Halaman', title: p.title, slug: '/#/halaman/' + p.slug, score: 55, status: p.status, issues: ['Meta description belum diisi', 'Isi konten terlalu pendek'] }; }));
        return resp({ rows: rows.sort(function (a, b) { return a.score - b.score; }), average: rows.length ? Math.round(rows.reduce(function (a, b) { return a + b.score; }, 0) / rows.length) : 0, sitemap_url: '?action=sitemap' });
      case 'users.list':
        return resp(db.users.map(function (u) { var c = Object.assign({}, u); c.role_label = ROLE_LABEL[c.role]; return c; }));
      case 'users.save':
        if (data.id) { db.users.forEach(function (u) { if (u.id === data.id) Object.assign(u, { name: data.name, username: data.username, email: data.email, phone: data.phone, role: data.role, status: data.status }); }); return resp({ id: data.id }); }
        var nid = 'u' + Date.now();
        db.users.push({ id: nid, name: data.name, username: data.username, email: data.email || '', phone: data.phone || '', role: data.role || 'operator', status: data.status || 'aktif' });
        return resp({ id: nid });
      case 'users.toggle':
        db.users.forEach(function (u) { if (u.id === data.id) u.status = u.status === 'aktif' ? 'nonaktif' : 'aktif'; });
        return resp({ status: 'ok' });
      case 'settings.get':
        return resp({ settings: Object.assign({ denda_per_hari: '1000', cadangan_ratio: '0.2', selection_require_verified: '1', reregister_deadline: '2026-07-10', website: '', map_embed: '' }, db.site.settings), defaults: db.site.settings });
      case 'settings.save':
        Object.assign(db.site.settings, data.settings || {});
        return resp({ settings: db.site.settings });
      case 'log.list':
        return resp({ rows: db.logs.map(function (l) { return Object.assign({}, l, { role_label: ROLE_LABEL[l.role] || l.role }); }) });
      case 'options':
        return resp({
          programs: demoRefOptions('programs'), jalur: demoRefOptions('jalur'), years: demoRefOptions('years'), waves: demoRefOptions('waves'),
          classes: demoRefOptions('classes'), doc_req: demoRefOptions('doc_req'), students: demoRefOptions('students'), books: demoRefOptions('books'),
          categories: demoRefOptions('categories'), gallery: demoRefOptions('gallery'),
          teachers: db.tables.teachers.map(function (t) { return { value: t.id, label: t.name }; })
        });
      case 'crud.schema': return resp(demoSchema(data.table));
      case 'crud.list':
        var cfg = DEMO_CRUD[data.table];
        if (!cfg) return Promise.reject(demoErr('Modul tidak dikenal.'));
        var lrows = (db.tables[data.table] || []).slice();
        if (data.q) { var lq = String(data.q).toLowerCase(); lrows = lrows.filter(function (r) { return Object.keys(r).some(function (k) { return String(r[k]).toLowerCase().indexOf(lq) !== -1; }); }); }
        return resp({ rows: lrows, schema: demoSchema(data.table) });
      case 'crud.save':
        var tkey = data.table, tcfg = DEMO_CRUD[tkey];
        if (!tcfg) return Promise.reject(demoErr('Modul tidak dikenal.'));
        var tbl = db.tables[tkey] = db.tables[tkey] || [];
        var row = data.row || {};
        if (data.id) {
          tbl.forEach(function (r) { if (r.id === data.id) Object.assign(r, row, { id: data.id }); });
          return resp({ id: data.id });
        }
        var rid = 'new' + Date.now();
        row.id = rid;
        if (!row.created_at) row.created_at = SP.today();
        tbl.push(row);
        return resp({ id: rid });
      case 'crud.delete':
        var dkey = data.table;
        if (db.tables[dkey]) db.tables[dkey] = db.tables[dkey].filter(function (r) { return r.id !== data.id; });
        return resp({ ok: true });
      case 'upload': return Promise.reject(demoErr('Unggah berkas memerlukan backend Apps Script. Untuk pratinjau, tempel URL gambar.', 'DEMO'));
      default: return Promise.reject(demoErr('Aksi demo tidak tersedia: ' + action, 'DEMO'));
    }
  }

  /* ================= LOGIN & SHELL ================= */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('sp_theme', t); } catch (e) { }
  }
  function initTheme() {
    var t = 'light';
    try { t = localStorage.getItem('sp_theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch (e) { }
    applyTheme(t);
  }
  function toggleTheme() {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    state.charts.forEach(function (x) { if (x.cv && x.cv.isConnected) drawChart(x.cv, x.cfg); });
  }
  function themeBtnHtml(id) {
    return '<button class="icon-btn" id="' + id + '" title="Ganti tema" aria-label="Ganti tema">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/><circle cx="12" cy="12" r="4"/></svg></button>';
  }

  function renderLogin() {
    state.me = null;
    var root = $('#adminRoot');
    var school = CFG.SCHOOL_NAME || 'SMP Katolik Santa Maria Kediri';
    var feats = [
      ['clipboard', 'PPDB online end-to-end dengan verifikasi berkas & seleksi otomatis.'],
      ['wallet', 'Pembayaran, verifikasi bendahara, kuitansi bernomor PDF.'],
      ['users', 'Siswa, guru, kelas, naik kelas & kelulusan massal.'],
      ['chart', '14 laporan siap cetak, PDF ber-kop, dan CSV.'],
      ['shield', 'Hak akses 9 role, log aktivitas, dan proteksi login.']
    ];
    root.innerHTML =
      '<div class="login-page">' +
      '<div class="login-visual">' +
      '<div><div class="footer-brand" style="margin-bottom:26px"><div class="logo-mark" style="background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);box-shadow:none">' + esc(SP.initials(school)) + '</div>' +
      '<div><b style="font-size:16px">' + esc(school) + '</b><span>Panel Administrasi</span></div></div>' +
      '<h1>Kelola Sekolah dalam Satu Panel</h1>' +
      '<p>Website profil, PPDB online, pembayaran, akademik, perpustakaan, dan laporan — semuanya terhubung ke Google Sheets.</p>' +
      '<div class="login-feats">' + feats.map(function (f) {
        return '<div class="login-feat">' + SP.icon(f[0], 19) + '<div>' + esc(f[1]) + '</div></div>';
      }).join('') + '</div></div>' +
      '<div style="position:relative;z-index:2;font-size:11.5px;color:#8fb3a2">SEKOLAHPRO v1.0.0 · Google Sheets + GitHub Pages</div>' +
      '</div>' +
      '<div class="login-form-side"><div class="login-card">' +
      '<div class="between" style="margin-bottom:18px"><div class="logo-mark">' + esc(SP.initials(school)) + '</div>' + themeBtnHtml('loginTheme') + '</div>' +
      '<h2>Masuk Panel</h2><p class="sub">Gunakan akun staf sekolah. Portal pendaftar tersedia di halaman PPDB.</p>' +
      '<div class="form-note hide" id="loginErr" style="margin-bottom:14px;background:var(--danger-bg);color:var(--danger)"></div>' +
      '<form id="loginForm">' +
      '<div class="field" style="margin-bottom:14px"><label>Username atau Email <span class="req">*</span></label>' +
      '<input id="loginUser" class="input" autocomplete="username" placeholder="admin" required></div>' +
      '<div class="field" style="margin-bottom:18px"><label>Kata Sandi <span class="req">*</span></label>' +
      '<input id="loginPass" class="input" type="password" autocomplete="current-password" placeholder="••••••••" required></div>' +
      '<button class="btn btn-primary btn-block" id="loginBtn" type="submit">Masuk</button></form>' +
      (DEMO ? '<div class="divider">pratinjau</div><button class="btn btn-outline btn-block" id="demoBtn">' + SP.icon('eye') + ' Masuk Mode Pratinjau</button>' +
        '<div class="login-hint">Mode pratinjau memakai <b>data contoh</b> agar tampilan dapat dicoba tanpa backend. Hubungkan <b>API_URL</b> pada assets/js/config.js untuk data nyata.</div>' : '') +
      '<div class="login-hint">Akun bawaan setelah setup: <b>admin</b> / <b>Admin#2026</b>. Segera ganti kata sandi melalui menu akun.</div>' +
      '<div class="login-links"><a href="index.html">← Kembali ke website</a><a href="#" id="forgotLink">Lupa sandi?</a></div>' +
      '</div></div></div>';
    $('#loginTheme').onclick = toggleTheme;
    $('#forgotLink').onclick = function (e) { e.preventDefault(); SP.toast('Hubungi Administrator sekolah untuk mengatur ulang kata sandi.'); };
    $('#loginForm').onsubmit = function (e) {
      e.preventDefault();
      var u = $('#loginUser').value.trim(), p = $('#loginPass').value;
      var err = $('#loginErr'), btn = $('#loginBtn');
      err.classList.add('hide');
      if (!u || !p) { err.textContent = 'Username dan kata sandi wajib diisi.'; err.classList.remove('hide'); return; }
      spinnerBtn(btn, true);
      call('auth.login', { username: u, password: p }, '').then(function (d) {
        if (STAFF.indexOf(d.user.role) === -1) throw new Error('Akun ini bukan akun staf. Gunakan Portal Pendaftar di website.');
        SP.token.set(d.token); state.me = d.user;
        renderShell(); route(); refreshNotifs();
        setTimeout(prefetchAll, 600);
      }).catch(function (e2) {
        err.textContent = e2.message || 'Gagal masuk.';
        err.classList.remove('hide');
      }).then(function () { spinnerBtn(btn, false); });
    };
    if (DEMO) {
      $('#demoBtn').onclick = function () {
        call('auth.login', { username: 'admin', password: 'demo' }, '').then(function (d) {
          SP.token.set(d.token); state.me = d.user; renderShell(); route(); refreshNotifs();
        });
      };
    }
  }

  function menuForRole() {
    return MENU.map(function (g) {
      return { group: g.group, items: g.items.filter(function (it) { return it.roles.indexOf(state.me.role) !== -1; }) };
    }).filter(function (g) { return g.items.length; });
  }
  function findMenu(id) {
    var found = null;
    MENU.forEach(function (g) { g.items.forEach(function (it) { if (it.id === id) found = it; }); });
    return found && found.roles.indexOf(state.me.role) !== -1 ? found : null;
  }

  /* Panaskan cache semua menu sesuai role agar perpindahan menu tampil seketika. */
  function prefetchAll() {
    if (DEMO || !SP.warm || !state.me) return;
    try { if (navigator.connection && navigator.connection.saveData) return; } catch (e) { }
    var jobs = [];
    function add(action, data) { jobs.push({ action: action, data: data || {} }); }
    add('dashboard'); add('notif.list'); add('options');
    if (findMenu('ppdb')) add('ppdb.info');
    if (canVerify() || canSelect()) add('ppdb.applicants', { q: '', status: '', program_id: '', jalur_id: '' });
    if (canInvoice()) { add('pay.invoices', { q: '', status: '', type: '' }); add('pay.receipts'); }
    if (canAcademic()) { add('academic.overview'); add('academic.students', { q: '', class_id: '', status: '' }); }
    if (canLib()) { add('library.stats'); add('library.loans', { status: 'AKTIF' }); }
    if (canDocs()) { add('docs.letters'); add('ppdb.applicants', { status: 'SISWA' }); }
    if (findMenu('pengaduan')) add('complaints.list', { status: '' });
    if (findMenu('seo')) add('seo.audit');
    if (findMenu('pengguna')) add('users.list');
    if (findMenu('log')) add('log.list');
    if (findMenu('pengaturan')) add('settings.get');
    MENU.forEach(function (g) {
      g.items.forEach(function (it) {
        if (it.id.indexOf('cms/') === 0 && findMenu(it.id)) add('crud.list', { table: it.id.slice(4), q: '' });
      });
    });
    SP.warm(jobs, 2);
  }

  function renderShell() {
    var school = CFG.SCHOOL_NAME || 'SMP Katolik Santa Maria Kediri';
    var groups = menuForRole();
    var side = '<aside class="sidebar" id="sidebar">' +
      '<div class="side-brand"><div class="logo-mark">' + esc(SP.initials(school)) + '</div><div><b>' + esc(school) + '</b><span>Panel Admin</span></div></div>' +
      '<div class="side-scroll">' + groups.map(function (g) {
        return '<div class="side-group">' + esc(g.group) + '</div>' + g.items.map(function (it) {
          var count = it.id === 'notifikasi' ? '<span class="count" data-count="notifikasi" style="display:' + (state.notifs.unread ? '' : 'none') + '">' + state.notifs.unread + '</span>' : '';
          return '<a class="side-link" data-nav="' + it.id + '" href="#/' + it.id + '">' + SP.icon(it.icon, 17) + '<span>' + esc(it.label) + '</span>' + count + '</a>';
        }).join('');
      }).join('') + '</div>' +
      '<div class="side-foot">' + esc(ROLE_LABEL[state.me.role]) + '<div style="margin-top:6px"><a href="index.html" style="color:#a7f3d0">Lihat website →</a></div></div>' +
      '</aside>';
    var top = '<div class="admin-main">' +
      (DEMO ? '<div class="demo-banner">' + SP.icon('info', 15) + '<span>Mode pratinjau — data contoh, bukan data sekolah. Hubungkan API_URL di assets/js/config.js untuk data nyata.</span></div>' : '') +
      '<div class="admin-topbar">' +
      '<div class="flex gap"><button class="icon-btn side-toggle" id="sideToggle" aria-label="Buka menu">' + SP.icon('menu') + '</button>' +
      '<div class="page-title" id="pageTitle">Dashboard<span>Ringkasan</span></div></div>' +
      '<div class="top-actions">' + themeBtnHtml('shellTheme') +
      '<button class="icon-btn" id="notifBtn" title="Notifikasi">' + SP.icon('bell') + '<span class="dot hide" id="notifDot"></span></button>' +
      '<button class="admin-user" id="userChip" style="cursor:pointer">' + avatar(state.me.name) +
      '<div style="text-align:left"><b>' + esc(state.me.name) + '</b><span>' + esc(ROLE_LABEL[state.me.role]) + '</span></div></button>' +
      '</div></div>' +
      '<div class="admin-content" id="adminContent"></div></div>';
    $('#adminRoot').innerHTML = '<div class="admin-shell">' + side + top + '</div>';

    $('#shellTheme').onclick = toggleTheme;
    $('#sideToggle').onclick = function () { closeNav(); $('#sidebar').classList.add('open'); $('#sideBackdrop').classList.add('open'); };
    $('#sideBackdrop').onclick = closeNav;
    $('#notifBtn').onclick = function (e) { e.stopPropagation(); toggleNotifPanel(); };
    $('#userChip').onclick = openAccount;
    $$('.side-link').forEach(function (a) { a.onclick = function () { closeNav(); }; });
    updateNotifBadge();
  }
  function closeNav() { var sb = $('#sidebar'); if (sb) sb.classList.remove('open'); var bd = $('#sideBackdrop'); if (bd) bd.classList.remove('open'); }
  function updateNotifBadge() {
    var dot = $('#notifDot');
    if (dot) dot.classList.toggle('hide', !state.notifs.unread);
    var c = $('[data-count="notifikasi"]');
    if (c) { c.textContent = state.notifs.unread; c.style.display = state.notifs.unread ? '' : 'none'; }
  }
  function refreshNotifs() {
    if (!state.me) return;
    call('notif.list').then(function (d) {
      state.notifs = { rows: d.rows || [], unread: d.unread || 0 };
      updateNotifBadge();
      if ($('#notifPanel').classList.contains('open')) renderNotifPanel();
    }).catch(function () { });
  }
  function toggleNotifPanel() {
    var p = $('#notifPanel');
    if (p.classList.contains('open')) { p.classList.remove('open'); return; }
    renderNotifPanel(); p.classList.add('open');
    refreshNotifs();
  }
  function renderNotifPanel() {
    var p = $('#notifPanel');
    var rows = state.notifs.rows || [];
    p.innerHTML = '<div class="np-head"><span>Notifikasi' + (state.notifs.unread ? ' · ' + state.notifs.unread + ' baru' : '') + '</span>' +
      '<button class="btn btn-ghost btn-sm" data-act="notif-all">Tandai semua</button></div>' +
      '<div class="notif-list">' + (rows.length ? rows.map(function (n) {
        return '<div class="notif-item ' + (isTrue(n.is_read) ? '' : 'unread') + '" data-act="notif-open" data-id="' + esc(n.id) + '" data-link="' + esc(n.link || '') + '">' +
          '<b>' + esc(n.title) + '</b><span>' + esc(n.body) + '</span><div class="time">' + esc(SP.waktu(n.created_at)) + '</div></div>';
      }).join('') : '<div class="notif-empty">Tidak ada notifikasi.</div>') + '</div>' +
      (canBroadcast() ? '<div style="padding:12px"><button class="btn btn-primary btn-block btn-sm" data-act="notif-broadcast">' + SP.icon('plus') + ' Pengumuman Massal</button></div>' : '');
  }

  function openAccount() {
    var m = SP.openModal({
      title: 'Akun Saya', size: 'slim',
      body: '<div class="flex gap" style="margin-bottom:16px">' + avatar(state.me.name, 46) +
        '<div><b style="display:block">' + esc(state.me.name) + '</b><span class="mini">' + esc(ROLE_LABEL[state.me.role]) + ' · ' + esc(state.me.username || '') + '</span></div></div>' +
        (DEMO ? '<div class="field" style="margin-bottom:14px"><label>Pratinjau role (mode demo)</label><select class="input" id="demoRole">' +
          STAFF_OPTIONS.map(function (o) { return '<option value="' + o.value + '"' + (o.value === state.me.role ? ' selected' : '') + '>' + esc(o.label) + '</option>'; }).join('') + '</select></div>' : '') +
        '<div class="divider">ubah kata sandi</div>' +
        '<form id="pwForm"><div class="field" style="margin-bottom:10px"><label>Kata sandi lama</label><input type="password" class="input" id="pwOld" autocomplete="current-password"></div>' +
        '<div class="field" style="margin-bottom:10px"><label>Kata sandi baru (min. 6 karakter)</label><input type="password" class="input" id="pwNew" autocomplete="new-password"></div>' +
        '<button class="btn btn-outline btn-block btn-sm" type="submit">Simpan kata sandi</button></form>',
      footer: '<button class="btn btn-outline" data-mclose>Tutup</button><button class="btn btn-danger" id="logoutBtn">' + SP.icon('logout') + ' Keluar</button>'
    });
    if (!m) return;
    $('#logoutBtn', m.root).onclick = function () {
      call('auth.logout').catch(function () { }).then(function () {
        SP.token.clear(); m.close(); SP.closeModal(); state.me = null; renderLogin();
      });
    };
    var pwForm = $('#pwForm', m.root);
    if (pwForm) pwForm.onsubmit = function (e) {
      e.preventDefault();
      var o = $('#pwOld', m.root).value, n = $('#pwNew', m.root).value;
      if (!o || !n) { SP.toast('Isi kata sandi lama dan baru.', 'error'); return; }
      if (n.length < 6) { SP.toast('Kata sandi baru minimal 6 karakter.', 'error'); return; }
      call('auth.password', { old_password: o, new_password: n }).then(function () {
        SP.toast('Kata sandi diperbarui.', 'ok'); m.close();
      }).catch(function (e2) { SP.toast(e2.message, 'error'); });
    };
    var dr = $('#demoRole', m.root);
    if (dr) dr.onchange = function () {
      state.me.role = dr.value; state.me.role_label = ROLE_LABEL[dr.value];
      if (demoUser) { demoUser.role = dr.value; demoUser.role_label = ROLE_LABEL[dr.value]; }
      try { localStorage.setItem('sp_demo_role', dr.value); } catch (e) { }
      m.close(); renderShell(); route();
    };
  }

  /* ================= ROUTER ================= */
  function route() {
    if (!state.me) return;
    renderRoute();
    SP.checkRev();
  }
  function renderRoute() {
    var raw = (location.hash || '').replace(/^#\/?/, '');
    var parts = raw.split('/');
    var id = parts[0] || 'dashboard';
    var sub = parts[1] || '';
    var oldBanner = $('#revBanner');
    if (oldBanner) oldBanner.parentNode.removeChild(oldBanner);
    closeDrawer(); SP.closeModal(); closeNav();
    var menuId = id === 'cms' ? 'cms/' + sub : (id === 'laporan' ? 'laporan' : id);
    var item = findMenu(menuId);
    if (!item) { location.hash = '#/dashboard'; if (id !== 'dashboard') route(); return; }
    ACT = {};
    ACT['retry'] = function () { route(); };
    ACT['drawer-close'] = closeDrawer;
    ACT['notif-all'] = function () { call('notif.read', { all: true }).then(function () { refreshNotifs(); renderNotifPanel(); }); };
    ACT['notif-open'] = function (el) {
      var nid = el.getAttribute('data-id'), link = el.getAttribute('data-link');
      call('notif.read', { id: nid }).then(function () { refreshNotifs(); }).catch(function () { });
      $('#notifPanel').classList.remove('open');
      if (link) location.hash = '#' + link.replace(/^#/, '');
    };
    ACT['notif-broadcast'] = function () { openBroadcast(); };
    $$('.side-link').forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-nav') === menuId); });
    var title = TITLES[id] || ['Panel', ''];
    if (id === 'laporan' && sub) title = ['Detail Laporan', 'Laporan siap cetak'];
    if (id === 'cms') title = ['Data Master', 'Kelola konten & referensi'];
    setTitle(title[0], ROLE_LABEL[state.me.role] + ' · ' + title[1]);
    var host = $('#adminContent');
    if (!host) return;
    loadSeq++;
    window.scrollTo(0, 0);
    if (id === 'dashboard') pageDashboard(host);
    else if (id === 'notifikasi') pageNotifikasi(host);
    else if (id === 'ppdb') pagePpdb(host);
    else if (id === 'pembayaran') pagePembayaran(host);
    else if (id === 'akademik') pageAkademik(host);
    else if (id === 'perpustakaan') pagePerpustakaan(host);
    else if (id === 'surat') pageSurat(host);
    else if (id === 'laporan') { if (sub) pageReport(host, sub); else pageReports(host); }
    else if (id === 'cms') pageCms(host, sub);
    else if (id === 'pengaduan') pagePengaduan(host);
    else if (id === 'seo') pageSeo(host);
    else if (id === 'pengguna') pagePengguna(host);
    else if (id === 'log') pageLog(host);
    else if (id === 'pengaturan') pagePengaturan(host);
    else location.hash = '#/dashboard';
  }

  /* ================= DASHBOARD ================= */
  function pageDashboard(host) {
    var done = loadingSoon(host);
    call('dashboard').then(function (d) {
      done();
      var qa = [];
      if (canVerify()) qa.push(['#/ppdb', 'Verifikasi PPDB', 'clipboard']);
      if (canPayVerify()) qa.push(['#/pembayaran', 'Verifikasi Bayar', 'wallet']);
      if (canAcademic()) qa.push(['#/akademik', 'Naik Kelas', 'users']);
      if (canLib()) qa.push(['#/perpustakaan', 'Sirkulasi Buku', 'book']);
      if (can(['admin', 'humas', 'kepala'])) qa.push(['#/cms/posts', 'Tulis Berita', 'edit']);
      qa.push(['#/laporan', 'Buka Laporan', 'chart']);
      var first = String(d.name || '').split(' ')[0] || 'Pengguna';
      var html = '<div class="panel" style="background:linear-gradient(135deg,#064e3b,#047857);border:0;color:#fff;border-radius:18px;padding:22px 24px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap">' +
        '<div><div style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#a7f3d0;font-weight:800">' + esc(d.role_label) + '</div>' +
        '<h2 style="font-family:var(--font);font-size:23px;margin:6px 0 4px">Selamat datang, ' + esc(first) + '</h2>' +
        '<p style="margin:0;color:#d1fae5;font-size:13px">Data per ' + esc(SP.waktu(d.generated_at)) + '</p></div>' +
        '<div class="flex gap wrap">' + qa.map(function (q) {
          return '<a class="btn btn-sm" href="' + q[0] + '" style="background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.24)">' + SP.icon(q[2], 16) + ' ' + esc(q[1]) + '</a>';
        }).join('') + '</div></div>' +
        '<div class="kpi-grid">' + (d.cards || []).map(kpiCard).join('') + '</div>';
      var charts = d.charts || [];
      if (charts.length) {
        html += '<div class="dash-grid' + (charts.length === 1 ? ' one' : '') + '" style="margin-top:4px">' + charts.map(function (c, i) {
          return '<div class="chart-card"><div class="list-head"><b>' + esc(c.title) + '</b>' + (c.money ? '<span class="mini">dalam Rupiah</span>' : '') + '</div>' +
            '<div class="chart-box"><canvas id="chart' + i + '"></canvas></div>' + (c.kind === 'doughnut' ? legendHtml(c) : '') + '</div>';
        }).join('') + '</div>';
      }
      var lists = d.lists || [];
      if (lists.length) {
        html += '<div class="dash-grid' + (lists.length === 1 ? ' one' : '') + '">' + lists.map(function (l) {
          return '<div class="list-card"><div class="list-head"><b>' + esc(l.title) + '</b><a class="mini" href="' + esc(l.link || '#/dashboard') + '">Lihat semua →</a></div>' +
            (l.items && l.items.length ? l.items.map(function (it) {
              return '<div class="list-item"><div class="li-main"><b>' + esc(it.title) + '</b><span>' + esc(it.sub || '') + '</span></div>' +
                (it.badge ? '<span class="badge">' + esc(it.badge) + '</span>' : '') + '</div>';
            }).join('') : '<div class="empty">Tidak ada data.</div>') + '</div>';
        }).join('') + '</div>';
      }
      host.innerHTML = html;
      renderCharts(charts);
    }).catch(function (e) { done(); host.innerHTML = errBox(e); });
  }

  /* ================= NOTIFIKASI ================= */
  function pageNotifikasi(host) {
    var done = loadingSoon(host);
    call('notif.list').then(function (d) {
      done();
      state.notifs = { rows: d.rows || [], unread: d.unread || 0 };
      updateNotifBadge();
      ACT['notif-all'] = function () {
        call('notif.read', { all: true }).then(function () { SP.toast('Semua notifikasi ditandai dibaca.', 'ok'); pageNotifikasi(host); refreshNotifs(); });
      };
      ACT['notif-broadcast'] = openBroadcast;
      host.innerHTML = pageHead('Notifikasi', 'Pesan sistem dan pengumuman untuk akun Anda',
        '<button class="btn btn-outline btn-sm" data-act="notif-all">' + SP.icon('check') + ' Tandai semua</button>' +
        (canBroadcast() ? '<button class="btn btn-primary btn-sm" data-act="notif-broadcast">' + SP.icon('plus') + ' Pengumuman Massal</button>' : '')) +
        '<div class="panel" style="padding:6px 18px">' + (d.rows.length ? d.rows.map(function (n) {
          var unread = !isTrue(n.is_read);
          return '<div class="list-item" style="padding:14px 0;border-left:3px solid ' + (unread ? 'var(--g-600)' : 'transparent') + ';padding-left:12px">' +
            '<div class="li-main"><b>' + esc(n.title) + (unread ? ' <span class="badge badge-green">Baru</span>' : '') + '</b><span>' + esc(n.body) + '</span>' +
            '<span class="mini">' + esc(SP.waktu(n.created_at)) + (n.link ? ' · <a href="' + esc(n.link) + '">Buka</a>' : '') + '</span></div></div>';
        }).join('') : '<div class="empty">Tidak ada notifikasi.</div>') + '</div>';
    }).catch(function (e) { done(); host.innerHTML = errBox(e); });
  }

  /* ================= PPDB ================= */
  function pagePpdb(host) {
    state.tab.ppdb = state.tab.ppdb || 'pendaftar';
    var done = loadingSoon(host);
    call('ppdb.info').then(function (info) {
      done();
      state.ppdbInfo = info;
      var ann = isTrue(info.announcement_published);
      var actions = '';
      if (canSelect()) {
        actions += '<button class="btn btn-sm ' + (ann ? 'btn-outline' : 'btn-primary') + '" data-act="ppdb-announce">' +
          (ann ? SP.icon('x') : SP.icon('check')) + ' ' + (ann ? 'Tutup Pengumuman' : 'Terbitkan Pengumuman') + '</button>';
      }
      if (canFinalize()) actions += '<a class="btn btn-outline btn-sm" href="#/pembayaran">' + SP.icon('wallet') + ' Tagihan Daftar Ulang</a>';
      actions += '<button class="btn btn-outline btn-sm" data-act="retry">' + SP.icon('refresh') + ' Muat Ulang</button>';
      var tabs = [{ id: 'pendaftar', label: 'Data Pendaftar' }];
      if (canSelect()) tabs.push({ id: 'seleksi', label: 'Seleksi Otomatis' });
      host.innerHTML = pageHead('Pendaftaran PPDB',
        'Tahun ' + esc(info.year ? tahunAjaran(info.year.name) : '-') + ' · ' + (info.open ? 'PPDB dibuka' : 'PPDB ditutup') + ' · ' + (ann ? 'Pengumuman terbit' : 'Pengumuman belum terbit'), actions) +
        '<div class="kpi-grid">' +
        kpiCard({ label: 'Kuota Total', value: String(info.total_quota || 0), sub: 'kursi tersedia', tone: 'green' }) +
        kpiCard({ label: 'Terpakai', value: String(info.total_used || 0), sub: 'pendaftar aktif', tone: 'blue' }) +
        kpiCard({ label: 'Sisa Kuota', value: String(Math.max(0, (info.total_quota || 0) - (info.total_used || 0))), sub: 'masih tersedia', tone: 'amber' }) +
        kpiCard({ label: 'Pengumuman', value: ann ? 'Terbit' : 'Draf', sub: ann ? 'tampil di website' : 'belum diumumkan', tone: ann ? 'purple' : 'red' }) +
        '</div>' + tabsHtml('ppdb', state.tab.ppdb, tabs) + '<div id="ppdbBody"></div>';
      ACT['tab-ppdb'] = function (el) { state.tab.ppdb = el.getAttribute('data-tab'); pagePpdb(host); };
      ACT['ppdb-announce'] = function () {
        var next = !state.ppdbInfo.announcement_published;
        SP.confirm(next ? 'Terbitkan pengumuman hasil seleksi di website publik?' : 'Tutup pengumuman hasil seleksi dari website publik?', next ? 'Ya, terbitkan' : 'Ya, tutup').then(function (ok) {
          if (!ok) return;
          call('ppdb.announce', { published: next }).then(function () { SP.toast(next ? 'Pengumuman diterbitkan.' : 'Pengumuman ditutup.', 'ok'); pagePpdb(host); }).catch(function (e) { SP.toast(e.message, 'error'); });
        });
      };
      var body = $('#ppdbBody', host);
      if (state.tab.ppdb === 'seleksi' && canSelect()) renderSeleksi(body, host);
      else renderPendaftar(body, host);
    }).catch(function (e) { done(); host.innerHTML = errBox(e); });
  }

  function renderPendaftar(body, host) {
    var f = state.ppdbFilter || (state.ppdbFilter = { q: '', status: '', program_id: '', jalur_id: '' });
    var info = state.ppdbInfo || {};
    body.innerHTML = '<div class="toolbar" style="margin-bottom:14px">' +
      '<div class="search"><input class="input" id="ppdbQ" placeholder="Cari nama / no. pendaftaran / NISN" value="' + esc(f.q) + '"></div>' +
      '<select class="select-sm" id="ppdbStatus"><option value="">Semua status</option>' +
      ['DRAFT', 'TERKIRIM', 'TERVERIFIKASI', 'LULUS', 'CADANGAN', 'TIDAK_LULUS', 'DAFTAR_ULANG', 'SISWA'].map(function (k) {
        return '<option value="' + k + '"' + (f.status === k ? ' selected' : '') + '>' + APP_STATUS[k][0] + '</option>';
      }).join('') + '</select>' +
      '<select class="select-sm" id="ppdbProgram"><option value="">Semua jurusan</option>' +
      (info.programs || []).map(function (p) { return '<option value="' + p.id + '"' + (f.program_id === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' +
      '<select class="select-sm" id="ppdbJalur"><option value="">Semua jalur</option>' +
      (info.jalur || []).map(function (j) { return '<option value="' + j.id + '"' + (f.jalur_id === j.id ? ' selected' : '') + '>' + esc(j.name) + '</option>'; }).join('') + '</select>' +
      '<button class="btn btn-primary btn-sm" data-act="ppdb-filter">' + SP.icon('search') + ' Terapkan</button>' +
      '<button class="btn btn-ghost btn-sm" data-act="ppdb-reset-filter">Reset</button>' +
      '<span class="spacer"></span><span class="mini" id="ppdbCount"></span></div>' +
      '<div class="panel" style="padding:0"><div id="ppdbTable">' + loading() + '</div></div>';
    function loadRows() {
      var box = $('#ppdbTable');
      if (!box) return;
      var params = { q: f.q, status: f.status, program_id: f.program_id, jalur_id: f.jalur_id };
      call('ppdb.applicants', params).then(function (d) {
        var rows = d.rows || [];
        var count = $('#ppdbCount'); if (count) count.textContent = rows.length + ' pendaftar';
        box.innerHTML = '<div class="table-wrap"><table class="data"><thead><tr>' +
          '<th>Peserta</th><th>Jurusan / Jalur</th><th>Berkas</th><th class="num">Nilai</th><th>Status</th><th></th></tr></thead><tbody>' +
          (rows.length ? rows.map(function (a) {
            var docTone = a.docs_total && a.docs_verified >= a.docs_total ? 'var(--g-600)' : 'var(--warn)';
            return '<tr><td><div class="flex gap"><div>' + '<b>' + esc(a.full_name) + '</b><div class="mini">' + esc(a.reg_no) + ' · NISN ' + esc(a.nisn || '-') + '</div></div></div></td>' +
              '<td>' + esc(a.program || '-') + '<div class="mini">' + esc(a.jalur || '-') + '</div></td>' +
              '<td><span style="color:' + docTone + ';font-weight:700">' + (a.docs_verified || 0) + '/' + (a.docs_total || 0) + '</span><div class="mini">dokumen</div></td>' +
              '<td class="num"><b>' + Number(a.avg_score || 0).toFixed(2) + '</b></td>' +
              '<td>' + bdg(APP_STATUS, a.status) + '</td>' +
              '<td><button class="btn btn-outline btn-sm" data-act="ppdb-detail" data-id="' + esc(a.id) + '">' + SP.icon('eye') + ' Detail</button></td></tr>';
          }).join('') : emptyRow(6)) + '</tbody></table></div>';
      }).catch(function (e) {
        box.innerHTML = '<div class="empty">' + esc(e.message) + '</div>';
      });
    }
    ACT['ppdb-filter'] = function () {
      f.q = $('#ppdbQ').value.trim(); f.status = $('#ppdbStatus').value;
      f.program_id = $('#ppdbProgram').value; f.jalur_id = $('#ppdbJalur').value;
      loadRows();
    };
    ACT['ppdb-reset-filter'] = function () { state.ppdbFilter = { q: '', status: '', program_id: '', jalur_id: '' }; renderPendaftar(body, host); };
    ACT['ppdb-detail'] = function (el) { openPpdbDetail(el.getAttribute('data-id')); };
    loadRows();
  }

  function openPpdbDetail(id) {
    openDrawer('<div class="drawer-title">Detail Pendaftar</div>', loading());
    call('ppdb.detail', { id: id }).then(function (d) {
      var a = d.applicant || {};
      var head = '<div><b>' + esc(a.full_name) + '</b><span class="mini">' + esc(a.reg_no) + ' · ' + esc(d.program) + ' · ' + esc(d.jalur) + '</span></div>';
      var docs = (d.docs || []).map(function (doc) {
        return '<div class="list-item" style="align-items:center"><div class="li-main"><b>' + esc(doc.doc_name || doc.filename) + '</b>' +
          '<span class="mini">' + esc(doc.filename || '') + (doc.verified_by ? ' · oleh ' + esc(doc.verified_by) : '') + '</span>' +
          (doc.note ? '<span class="mini" style="color:var(--danger)">Catatan: ' + esc(doc.note) + '</span>' : '') + '</div>' +
          '<div class="flex gap" style="align-items:center;flex-wrap:wrap">' + bdg(DOC_STATUS, doc.status) +
          (doc.file_url ? '<a class="btn btn-ghost btn-sm" href="' + esc(doc.file_url) + '" target="_blank" rel="noopener">' + SP.icon('eye') + ' Lihat</a>' : '') +
          (canVerify() ? '<button class="icon-btn" title="Verifikasi" data-act="doc-ok" data-id="' + esc(doc.id) + '">' + SP.icon('check') + '</button>' +
            '<button class="icon-btn" title="Tolak" data-act="doc-no" data-id="' + esc(doc.id) + '">' + SP.icon('x') + '</button>' : '') +
          '</div></div>';
      }).join('');
      var invs = (d.invoices || []).map(function (inv) {
        return '<div class="list-item"><div class="li-main"><b>' + esc(inv.number) + ' · ' + esc(INV_TYPE[inv.type] || inv.type) + '</b>' +
          '<span class="mini">' + SP.rp(inv.amount) + ' · jatuh tempo ' + esc(SP.tgl(inv.due_date)) + '</span></div>' + bdg(INV_STATUS, inv.status) + '</div>';
      }).join('');
      var pays = (d.payments || []).map(function (p) {
        return '<div class="list-item"><div class="li-main"><b>' + esc(p.receipt_no || '(belum ada kuitansi)') + '</b>' +
          '<span class="mini">' + esc(p.method) + ' · ' + SP.rp(p.amount) + ' · ' + esc(SP.tgl(p.paid_at)) + '</span></div>' + bdg(PAY_STATUS, p.status) + '</div>';
      }).join('') || '<div class="mini">Belum ada pembayaran.</div>';
      var body = '<div class="panel" style="margin-bottom:14px">' + kvRows([
        ['Nama Lengkap', esc(a.full_name)], ['No. Pendaftaran', esc(a.reg_no)], ['NISN', esc(a.nisn || '-')],
        ['Jenis Kelamin', a.gender === 'P' ? 'Perempuan' : 'Laki-laki'], ['Tempat/Tgl Lahir', esc(a.birth_place || '-') + ', ' + esc(a.birth_date ? SP.tgl(a.birth_date) : '-')],
        ['Sekolah Asal', esc(a.school_origin || '-')], ['No. HP', esc(a.phone || '-')], ['Email', esc(a.email || '-')],
        ['Orang Tua', esc((a.parent_name || '-') + ' · ' + (a.parent_phone || '-'))], ['Jurusan / Jalur', esc(d.program || '-') + ' / ' + esc(d.jalur || '-')],
        ['Gelombang', esc(d.wave || '-')], ['Nilai Rata-rata', '<b>' + Number(a.avg_score || 0).toFixed(2) + '</b>'],
        ['Status', bdg(APP_STATUS, a.status)], ['Dikirim', esc(SP.waktu(a.submitted_at))]
      ]) + '</div>' +
        '<div class="divider">Berkas Pendaftaran</div><div class="panel" style="padding:6px 16px;margin-bottom:14px">' + (docs || '<div class="empty">Belum ada berkas.</div>') + '</div>' +
        '<div class="divider">Tagihan</div><div class="panel" style="padding:6px 16px;margin-bottom:14px">' + (invs || '<div class="empty">Belum ada tagihan.</div>') + '</div>' +
        '<div class="divider">Pembayaran</div><div class="panel" style="padding:6px 16px">' + pays + '</div>';
      var actHtml = '';
      if (canSelect() && a.status === 'CADANGAN') actHtml += '<button class="btn btn-outline" data-act="ppdb-promote" data-id="' + esc(a.id) + '">Naikkan dari Cadangan</button>';
      if (canFinalize() && a.status === 'DAFTAR_ULANG') actHtml += '<button class="btn btn-primary" data-act="ppdb-finish" data-id="' + esc(a.id) + '">' + SP.icon('check') + ' Selesaikan Daftar Ulang</button>';
      if (can(['admin', 'operator']) && ['LULUS', 'DAFTAR_ULANG', 'SISWA'].indexOf(a.status) !== -1) actHtml += '<button class="btn btn-outline" data-act="ppdb-card" data-id="' + esc(a.id) + '">' + SP.icon('id-card') + ' Kartu Peserta</button>';
      actHtml += '<button class="btn btn-ghost" data-act="drawer-close">Tutup</button>';
      openDrawer(head, body, actHtml);
      ACT['doc-ok'] = function (el) {
        var docId = el.getAttribute('data-id');
        noteModal('Verifikasi Berkas', 'Berkas akan ditandai valid. Beri catatan bila perlu.', 'Verifikasi').then(function (note) {
          if (note === null) return;
          call('ppdb.verifyDoc', { id: docId, status: 'VERIFIED', note: note }).then(function () { SP.toast('Berkas diverifikasi.', 'ok'); openPpdbDetail(id); }).catch(function (e) { SP.toast(e.message, 'error'); });
        });
      };
      ACT['doc-no'] = function (el) {
        var docId = el.getAttribute('data-id');
        noteModal('Tolak Berkas', 'Tuliskan alasan penolakan agar pendaftar dapat memperbaiki.', 'Tolak Berkas', true).then(function (note) {
          if (note === null) return;
          call('ppdb.verifyDoc', { id: docId, status: 'REJECTED', note: note }).then(function () { SP.toast('Berkas ditolak.', 'ok'); openPpdbDetail(id); }).catch(function (e) { SP.toast(e.message, 'error'); });
        });
      };
      ACT['ppdb-promote'] = function () {
        SP.confirm('Naikkan pendaftar ini dari cadangan menjadi LULUS?', 'Ya, naikkan').then(function (ok) {
          if (!ok) return;
          call('ppdb.promote', { id: id }).then(function () { SP.toast('Status diubah menjadi Lulus.', 'ok'); openPpdbDetail(id); }).catch(function (e) { SP.toast(e.message, 'error'); });
        });
      };
      ACT['ppdb-finish'] = function () {
        SP.confirm('Selesaikan daftar ulang dan buat data siswa + NIS otomatis?', 'Ya, selesaikan').then(function (ok) {
          if (!ok) return;
          call('ppdb.finalize', { id: id }).then(function (r) { SP.toast('Siswa dibuat dengan NIS ' + r.nis + '.', 'ok'); openPpdbDetail(id); }).catch(function (e) { SP.toast(e.message, 'error'); });
        });
      };
      ACT['ppdb-card'] = function () {
        call('docs.participantCard', { applicant_id: id }).then(function (p) { downloadPdf(p, 'Kartu-Peserta-' + (a.reg_no || '') + '.pdf'); }).catch(function (e) { SP.toast(e.message, 'error'); });
      };
    }).catch(function (e) {
      openDrawer('<div class="drawer-title">Detail Pendaftar</div>', '<div class="empty">' + esc(e.message) + '</div>');
    });
  }

  function renderSeleksi(body, host) {
    body.innerHTML = '<div class="panel" style="margin-bottom:14px"><div class="between wrap gap"><div>' +
      '<b>Seleksi otomatis berdasarkan nilai rata-rata rapor.</b>' +
      '<p class="mini" style="margin:6px 0 0">Peserta diurutkan per jurusan × jalur, lalu kuota dipenuhi berurutan. Sisa kuota menjadi cadangan sesuai rasio, sisanya Tidak Lulus. Lakukan <b>Pratinjau</b> sebelum menerapkan.</p></div>' +
      '<div class="flex gap"><button class="btn btn-outline btn-sm" data-act="sel-preview">' + SP.icon('eye') + ' Pratinjau</button>' +
      '<button class="btn btn-ghost btn-sm" data-act="sel-reset">Reset Hasil</button></div></div></div><div id="selBox"></div>';
    function loadPreview() {
      var box = $('#selBox');
      box.innerHTML = loading();
      call('ppdb.select.preview', {}).then(function (d) {
        state.selPreview = d;
        box.innerHTML = '<div class="kpi-grid">' +
          kpiCard({ label: 'Peserta', value: String(d.summary.total), sub: 'berkas terverifikasi', tone: 'blue' }) +
          kpiCard({ label: 'Lulus', value: String(d.summary.lulus), sub: 'usulan', tone: 'green' }) +
          kpiCard({ label: 'Cadangan', value: String(d.summary.cadangan), sub: 'usulan', tone: 'amber' }) +
          kpiCard({ label: 'Tidak Lulus', value: String(d.summary.tidak), sub: 'usulan', tone: 'red' }) + '</div>' +
          '<div class="panel" style="padding:0"><div class="table-wrap"><table class="data"><thead><tr><th>#</th><th>Peserta</th><th>Jurusan / Jalur</th><th class="num">Nilai</th><th class="num">Kuota</th><th>Usulan</th></tr></thead><tbody>' +
          (d.rows.length ? d.rows.map(function (r) {
            return '<tr><td>' + r.rank + '</td><td><b>' + esc(r.full_name) + '</b><div class="mini">' + esc(r.reg_no) + '</div></td>' +
              '<td>' + esc(r.program || '-') + '<div class="mini">' + esc(r.jalur || '-') + '</div></td>' +
              '<td class="num">' + Number(r.score || 0).toFixed(2) + '</td><td class="num">' + r.quota + '</td>' +
              '<td>' + bdg(APP_STATUS, r.proposed) + '</td></tr>';
          }).join('') : emptyRow(6)) + '</tbody></table></div></div>' +
          '<div class="flex gap wrap" style="margin-top:14px"><button class="btn btn-primary" data-act="sel-apply">' + SP.icon('check') + ' Terapkan Hasil Seleksi</button>' +
          '<span class="mini" style="align-self:center">Hasil seleksi belum mengubah data sampai tombol diterapkan.</span></div>';
      }).catch(function (e) { box.innerHTML = '<div class="panel"><div class="empty">' + esc(e.message) + '</div></div>'; });
    }
    ACT['sel-preview'] = loadPreview;
    ACT['sel-apply'] = function () {
      var pv = state.selPreview;
      if (!pv) { loadPreview(); return; }
      SP.confirm('Terapkan hasil seleksi? ' + pv.summary.lulus + ' lulus, ' + pv.summary.cadangan + ' cadangan, ' + pv.summary.tidak + ' tidak lulus. Status pendaftar akan diperbarui.', 'Ya, terapkan').then(function (ok) {
        if (!ok) return;
        call('ppdb.select.apply', {}).then(function (r) {
          SP.toast('Seleksi diterapkan: ' + r.summary.lulus + ' lulus, ' + r.summary.cadangan + ' cadangan.', 'ok');
          pagePpdb(host);
        }).catch(function (e) { SP.toast(e.message, 'error'); });
      });
    };
    ACT['sel-reset'] = function () {
      SP.confirm('Reset semua hasil seleksi (Lulus/Cadangan/Tidak Lulus) kembali ke Terverifikasi?', 'Ya, reset', true).then(function (ok) {
        if (!ok) return;
        call('ppdb.select.reset', {}).then(function (r) { SP.toast('Hasil seleksi direset. ' + r.total + ' peserta dikembalikan.', 'ok'); pagePpdb(host); }).catch(function (e) { SP.toast(e.message, 'error'); });
      });
    };
  }

  /* ================= PEMBAYARAN ================= */
  function pagePembayaran(host) {
    if (!canInvoice()) { host.innerHTML = errBox(new Error('Anda tidak memiliki akses ke modul pembayaran.')); return; }
    state.tab.pay = state.tab.pay || 'tagihan';
    var tabs = [{ id: 'tagihan', label: 'Tagihan' }, { id: 'kuitansi', label: 'Kuitansi' }];
    host.innerHTML = pageHead('Pembayaran', 'Tagihan, verifikasi bukti, kuitansi bernomor', '<button class="btn btn-outline btn-sm" data-act="retry">' + SP.icon('refresh') + ' Muat Ulang</button>') +
      tabsHtml('pay', state.tab.pay, tabs) + '<div id="payBody"></div>';
    ACT['tab-pay'] = function (el) { state.tab.pay = el.getAttribute('data-tab'); pagePembayaran(host); };
    var body = $('#payBody', host);
    state.payFilter = state.payFilter || { q: '', status: '', type: '' };
    if (state.tab.pay === 'kuitansi') renderKuitansi(body, host);
    else renderTagihan(body, host);
  }

  function renderTagihan(body, host) {
    var f = state.payFilter;
    body.innerHTML = '<div class="toolbar" style="margin-bottom:14px">' +
      '<div class="search"><input class="input" id="payQ" placeholder="Cari no. tagihan / nama" value="' + esc(f.q) + '"></div>' +
      '<select class="select-sm" id="payStatus"><option value="">Semua status</option>' +
      Object.keys(INV_STATUS).map(function (k) { return '<option value="' + k + '"' + (f.status === k ? ' selected' : '') + '>' + INV_STATUS[k][0] + '</option>'; }).join('') + '</select>' +
      '<select class="select-sm" id="payType"><option value="">Semua jenis</option>' +
      Object.keys(INV_TYPE).map(function (k) { return '<option value="' + k + '"' + (f.type === k ? ' selected' : '') + '>' + INV_TYPE[k] + '</option>'; }).join('') + '</select>' +
      '<button class="btn btn-primary btn-sm" data-act="pay-filter">' + SP.icon('search') + ' Terapkan</button>' +
      '<button class="btn btn-ghost btn-sm" data-act="pay-reset-filter">Reset</button><span class="spacer"></span><span class="mini" id="payCount"></span></div>' +
      '<div class="panel" style="padding:0"><div id="payTable">' + loading() + '</div></div>';
    function loadRows() {
      var box = $('#payTable');
      call('pay.invoices', { q: f.q, status: f.status, type: f.type }).then(function (d) {
        var rows = d.rows || [], s = d.summary || {};
        var cnt = $('#payCount'); if (cnt) cnt.textContent = rows.length + ' tagihan · ' + (s.belum || 0) + ' belum bayar · ' + (s.menunggu || 0) + ' menunggu';
        box.innerHTML = '<div class="table-wrap"><table class="data"><thead><tr><th>Tagihan</th><th>Pembayar</th><th>Jenis</th><th class="num">Nominal</th><th>Jatuh Tempo</th><th>Status</th><th></th></tr></thead><tbody>' +
          (rows.length ? rows.map(function (i) {
            var pending = (i.payments || []).filter(function (p) { return p.status === 'MENUNGGU_VERIFIKASI'; })[0];
            var verified = (i.payments || []).filter(function (p) { return p.status === 'TERVERIFIKASI'; })[0];
            var act = '';
            if (pending && canPayVerify()) act += '<button class="btn btn-primary btn-sm" data-act="pay-verify" data-pid="' + esc(pending.id) + '">Verifikasi</button> ';
            if (i.status !== 'LUNAS' && i.status !== 'BATAL' && canPayVerify() && !pending) act += '<button class="btn btn-outline btn-sm" data-act="pay-cash" data-id="' + esc(i.id) + '" data-amount="' + i.amount + '" data-name="' + esc(i.payer || '') + '">Tunai</button> ';
            if (verified && canInvoice()) act += '<button class="btn btn-ghost btn-sm" data-act="pay-print" data-pid="' + esc(verified.id) + '">Kuitansi</button>';
            if (i.status === 'BELUM_BAYAR' && canPayVerify()) act += '<button class="icon-btn" title="Batalkan tagihan" data-act="pay-cancel" data-id="' + esc(i.id) + '">' + SP.icon('x') + '</button>';
            return '<tr><td><b>' + esc(i.number) + '</b><div class="mini">' + esc(i.description || '') + '</div></td>' +
              '<td>' + esc(i.payer || i.student_name || '-') + (i.reg_no ? '<div class="mini">' + esc(i.reg_no) + '</div>' : '') + '</td>' +
              '<td>' + esc(INV_TYPE[i.type] || i.type) + '</td><td class="num">' + SP.rp(i.amount) + '</td>' +
              '<td>' + esc(SP.tgl(i.due_date)) + '</td><td>' + bdg(INV_STATUS, i.status) + '</td><td><div class="row-actions">' + act + '</div></td></tr>';
          }).join('') : emptyRow(7)) + '</tbody></table></div>';
      }).catch(function (e) { box.innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
    }
    ACT['pay-filter'] = function () { f.q = $('#payQ').value.trim(); f.status = $('#payStatus').value; f.type = $('#payType').value; loadRows(); };
    ACT['pay-reset-filter'] = function () { state.payFilter = { q: '', status: '', type: '' }; renderTagihan(body, host); };
    ACT['pay-verify'] = function (el) { openVerifyPay(el.getAttribute('data-pid'), function () { renderTagihan(body, host); }); };
    ACT['pay-cash'] = function (el) { openCash(el.getAttribute('data-id'), Number(el.getAttribute('data-amount')) || 0, el.getAttribute('data-name'), function () { renderTagihan(body, host); }); };
    ACT['pay-print'] = function (el) { printReceipt(el.getAttribute('data-pid')); };
    ACT['pay-cancel'] = function (el) {
      SP.confirm('Batalkan tagihan ini? Tindakan tidak dapat diurungkan.', 'Ya, batalkan', true).then(function (ok) {
        if (!ok) return;
        call('pay.cancel', { id: el.getAttribute('data-id') }).then(function () { SP.toast('Tagihan dibatalkan.', 'ok'); loadRows(); }).catch(function (e) { SP.toast(e.message, 'error'); });
      });
    };
    loadRows();
  }

  function findPayment(list, pid) {
    var out = null;
    (list || []).forEach(function (i) { (i.payments || []).forEach(function (p) { if (String(p.id) === String(pid)) out = p; }); });
    return out;
  }
  function openVerifyPay(pid, after) {
    call('pay.invoices', {}).then(function (d) {
      var p = findPayment(d.rows, pid);
      if (!p) { SP.toast('Pembayaran tidak ditemukan.', 'error'); return; }
      var proof = '<div class="mini" style="margin-bottom:8px">Metode ' + esc(p.method) + ' · ' + esc(p.bank || '-') + ' · Pengirim ' + esc(p.sender || '-') + '</div>';
      if (p.proof_url) proof += '<img class="pay-proof" src="' + esc(p.proof_url) + '" alt="Bukti pembayaran">';
      else if (p.proof_file_id) proof += '<button class="btn btn-outline btn-sm" id="proofBtn">' + SP.icon('eye') + ' Lihat Bukti</button>';
      else proof += '<div class="empty" style="padding:20px">Bukti tidak tersedia.</div>';
      var m = SP.openModal({
        title: 'Verifikasi Pembayaran', size: 'slim',
        body: '<div style="margin-bottom:12px"><b style="font-size:18px">' + SP.rp(p.amount) + '</b><div class="mini">' + esc(SP.tgl(p.paid_at)) + '</div></div>' + proof +
          '<div class="field" style="margin-top:12px"><label>Catatan (opsional)</label><textarea id="vNote" class="input" rows="2"></textarea></div>',
        footer: '<button class="btn btn-outline" data-mclose>Batal</button><button class="btn btn-outline" id="rjBtn" style="color:var(--danger)">Tolak</button><button class="btn btn-primary" id="okBtn">Setujui</button>'
      });
      if (!m) return;
      if (p.proof_file_id) {
        var pb = $('#proofBtn', m.root);
        if (pb) pb.onclick = function () {
          call('file.get', { id: p.proof_file_id }).then(function (f) { openBase64(f.base64, f.mime); }).catch(function (e) { SP.toast(e.message, 'error'); });
        };
      }
      $('#okBtn', m.root).onclick = function () {
        var note = $('#vNote', m.root).value;
        call('pay.verify', { payment_id: pid, approve: true, note: note }).then(function (r) {
          SP.toast('Pembayaran diverifikasi.' + (r.receipt_no ? ' Kuitansi ' + r.receipt_no : ''), 'ok'); m.close(); after && after();
        }).catch(function (e) { SP.toast(e.message, 'error'); });
      };
      $('#rjBtn', m.root).onclick = function () {
        var note = $('#vNote', m.root).value.trim();
        if (!note) { SP.toast('Isi catatan alasan penolakan.', 'error'); return; }
        call('pay.verify', { payment_id: pid, approve: false, note: note }).then(function () { SP.toast('Pembayaran ditolak.', 'ok'); m.close(); after && after(); }).catch(function (e) { SP.toast(e.message, 'error'); });
      };
    }).catch(function (e) { SP.toast(e.message, 'error'); });
  }
  function openCash(invId, amount, name, after) {
    var m = SP.openModal({
      title: 'Pembayaran Tunai', size: 'slim',
      body: '<div class="mini" style="margin-bottom:12px">' + esc(name) + '</div>' +
        '<div class="field" style="margin-bottom:10px"><label>Nominal (Rupiah)</label><input id="cAmount" class="input" type="number" min="0" step="1000" value="' + amount + '"></div>' +
        '<div class="field" style="margin-bottom:10px"><label>Tanggal Bayar</label><input id="cDate" class="input" type="date" value="' + SP.today() + '"></div>' +
        '<div class="field"><label>Catatan</label><input id="cNote" class="input" placeholder="Pembayaran tunai di sekolah"></div>',
      footer: '<button class="btn btn-outline" data-mclose>Batal</button><button class="btn btn-primary" id="cOk">' + SP.icon('check') + ' Catat & Buat Kuitansi</button>'
    });
    if (!m) return;
    $('#cOk', m.root).onclick = function () {
      var amt = Number($('#cAmount', m.root).value);
      if (!amt || amt <= 0) { SP.toast('Nominal tidak valid.', 'error'); return; }
      call('pay.cash', { invoice_id: invId, amount: amt, paid_at: $('#cDate', m.root).value, note: $('#cNote', m.root).value }).then(function (r) {
        SP.toast('Pembayaran tunai dicatat. Kuitansi ' + r.receipt_no + '.', 'ok'); m.close(); after && after();
      }).catch(function (e) { SP.toast(e.message, 'error'); });
    };
  }
  function printReceipt(pid) {
    call('pay.receipt', { payment_id: pid }).then(function (p) { downloadPdf(p, p.filename || 'Kuitansi.pdf'); })
      .catch(function (e) { SP.toast(e.message, 'error'); });
  }
  function renderKuitansi(body, host) {
    body.innerHTML = '<div class="panel" style="padding:0"><div id="ktTable">' + loading() + '</div></div>';
    call('pay.receipts', {}).then(function (d) {
      var rows = d.rows || [];
      $('#ktTable').innerHTML = '<div class="table-wrap"><table class="data"><thead><tr><th>No. Kuitansi</th><th>Tanggal</th><th>Pembayar</th><th>Jenis</th><th class="num">Nominal</th><th></th></tr></thead><tbody>' +
        (rows.length ? rows.map(function (p) {
          return '<tr><td><b>' + esc(p.receipt_no) + '</b><div class="mini">' + esc(p.invoice_number || '') + '</div></td>' +
            '<td>' + esc(SP.tgl(p.verified_at)) + '</td><td>' + esc(p.payer || p.sender || '-') + '</td>' +
            '<td>' + esc(INV_TYPE[p.invoice_type] || p.invoice_type || '-') + '</td><td class="num">' + SP.rp(p.amount) + '</td>' +
            '<td><button class="btn btn-outline btn-sm" data-act="pay-print" data-pid="' + esc(p.id) + '">' + SP.icon('download') + ' PDF</button></td></tr>';
        }).join('') : emptyRow(6)) + '</tbody></table></div>';
    }).catch(function (e) { $('#ktTable').innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
    ACT['pay-print'] = function (el) { printReceipt(el.getAttribute('data-pid')); };
  }

  /* ================= AKADEMIK ================= */
  function pageAkademik(host) {
    state.tab.akad = state.tab.akad || 'siswa';
    var tabs = [{ id: 'siswa', label: 'Data Siswa' }, { id: 'kenaikan', label: 'Naik Kelas & Kelulusan' }];
    host.innerHTML = pageHead('Siswa & Kelas', 'Data siswa, kenaikan kelas, dan kelulusan massal', '<button class="btn btn-outline btn-sm" data-act="retry">' + SP.icon('refresh') + ' Muat Ulang</button>') +
      '<div id="akadKpi">' + loading() + '</div>' + tabsHtml('akad', state.tab.akad, tabs) + '<div id="akadBody"></div>';
    ACT['tab-akad'] = function (el) { state.tab.akad = el.getAttribute('data-tab'); pageAkademik(host); };
    call('academic.overview').then(function (o) {
      $('#akadKpi').innerHTML = '<div class="kpi-grid">' +
        kpiCard({ label: 'Siswa Aktif', value: String(o.students), sub: 'siswa', tone: 'green' }) +
        kpiCard({ label: 'Alumni', value: String(o.alumni), sub: 'lulus', tone: 'blue' }) +
        kpiCard({ label: 'Guru & Staf', value: String(o.teachers), sub: 'aktif', tone: 'amber' }) +
        kpiCard({ label: 'Kelas', value: String(o.classes), sub: 'rombel', tone: 'purple' }) + '</div>';
    }).catch(function () { $('#akadKpi').innerHTML = ''; });
    var body = $('#akadBody');
    if (state.tab.akad === 'kenaikan') renderKenaikan(body, host);
    else renderSiswa(body, host);
  }

  function renderSiswa(body, host) {
    state.sFilter = state.sFilter || { q: '', class_id: '', status: '' };
    var f = state.sFilter;
    body.innerHTML = '<div class="toolbar" style="margin-bottom:14px">' +
      '<div class="search"><input class="input" id="sQ" placeholder="Cari nama / NIS" value="' + esc(f.q) + '"></div>' +
      '<select class="select-sm" id="sClass"><option value="">Semua kelas</option></select>' +
      '<select class="select-sm" id="sStatus"><option value="">Semua status</option>' +
      ['AKTIF', 'LULUS', 'PINDAH', 'KELUAR'].map(function (k) { return '<option value="' + k + '"' + (f.status === k ? ' selected' : '') + '>' + STUDENT_STATUS[k][0] + '</option>'; }).join('') + '</select>' +
      '<button class="btn btn-primary btn-sm" data-act="s-filter">' + SP.icon('search') + ' Terapkan</button><span class="spacer"></span>' +
      (canAcademic() ? '<a class="btn btn-outline btn-sm" href="#/cms/students">' + SP.icon('edit') + ' Kelola Data Siswa</a>' : '') + '</div>' +
      '<div class="panel" style="padding:0"><div id="sTable">' + loading() + '</div></div>';
    getOpts().then(function (o) {
      var sel = $('#sClass');
      if (sel) sel.innerHTML = '<option value="">Semua kelas</option>' + (o.classes || []).map(function (c) { return '<option value="' + c.value + '"' + (f.class_id === c.value ? ' selected' : '') + '>' + esc(c.label) + '</option>'; }).join('');
    });
    function loadRows() {
      var box = $('#sTable');
      call('academic.students', { q: f.q, class_id: f.class_id, status: f.status }).then(function (d) {
        var rows = d.rows || [];
        box.innerHTML = '<div class="table-wrap"><table class="data"><thead><tr><th>NIS</th><th>Nama</th><th>Kelas</th><th>Jurusan</th><th>Status</th><th></th></tr></thead><tbody>' +
          (rows.length ? rows.map(function (s) {
            return '<tr><td>' + esc(s.nis) + '</td><td><b>' + esc(s.full_name) + '</b><div class="mini">' + esc(s.email || '') + '</div></td>' +
              '<td>' + esc(s.class_name || '-') + '</td><td>' + esc(s.program || '-') + '</td><td>' + bdg(STUDENT_STATUS, s.status) + '</td>' +
              '<td><button class="btn btn-outline btn-sm" data-act="s-detail" data-id="' + esc(s.id) + '">' + SP.icon('eye') + ' Detail</button></td></tr>';
          }).join('') : emptyRow(6)) + '</tbody></table></div>';
      }).catch(function (e) { box.innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
    }
    ACT['s-filter'] = function () { f.q = $('#sQ').value.trim(); f.class_id = $('#sClass').value; f.status = $('#sStatus').value; loadRows(); };
    ACT['s-detail'] = function (el) { openStudent(el.getAttribute('data-id')); };
    loadRows();
  }

  function openStudent(id) {
    openDrawer('<div class="drawer-title">Detail Siswa</div>', loading());
    call('academic.student', { id: id }).then(function (d) {
      var s = d.student || {};
      var loans = (d.loans || []).map(function (l) {
        return '<div class="list-item"><div class="li-main"><b>' + esc(l.book_title || '-') + '</b><span class="mini">Pinjam ' + esc(SP.tgl(l.borrowed_at)) + ' · jatuh tempo ' + esc(SP.tgl(l.due_at)) + '</span></div>' +
          (l.returned_at ? '<span class="badge badge-green">Kembali</span>' : '<span class="badge badge-blue">Dipinjam</span>') + '</div>';
      }).join('') || '<div class="mini">Tidak ada peminjaman.</div>';
      var body = '<div class="panel" style="margin-bottom:14px">' + kvRows([
        ['NIS', esc(s.nis)], ['Nama', esc(s.full_name)], ['Kelas', esc(s.class_name || '-')], ['Jurusan', esc(s.program || '-')],
        ['Jenis Kelamin', s.gender === 'P' ? 'Perempuan' : 'Laki-laki'], ['Tempat/Tgl Lahir', esc(s.birth_place || '-') + ', ' + esc(s.birth_date ? SP.tgl(s.birth_date) : '-')],
        ['Alamat', esc(s.address || '-')], ['No. HP', esc(s.phone || '-')], ['Orang Tua', esc(s.parent_name || '-')],
        ['Status', bdg(STUDENT_STATUS, s.status)], ['Tahun Masuk', esc(s.entry_year || '-')]
      ]) + '</div><div class="divider">Peminjaman Perpustakaan</div><div class="panel" style="padding:6px 16px">' + loans + '</div>';
      var foot = '';
      if (canDocs()) {
        foot += '<button class="btn btn-outline" data-act="st-card" data-id="' + esc(s.id) + '">' + SP.icon('id-card') + ' Kartu Pelajar</button>';
        foot += '<button class="btn btn-primary" data-act="st-letter" data-id="' + esc(s.id) + '" data-name="' + esc(s.full_name) + '">' + SP.icon('file-text') + ' Surat Keterangan</button>';
      }
      foot += '<button class="btn btn-ghost" data-act="drawer-close">Tutup</button>';
      openDrawer('<div class="drawer-title">' + esc(s.full_name) + '</div>', body, foot);
      ACT['st-card'] = function () {
        call('docs.studentCard', { student_id: id }).then(function (p) { downloadPdf(p, 'Kartu-Pelajar-' + (s.nis || '') + '.pdf'); }).catch(function (e) { SP.toast(e.message, 'error'); });
      };
      ACT['st-letter'] = function () {
        var m = SP.openModal({
          title: 'Surat Keterangan', size: 'slim',
          body: '<div class="field" style="margin-bottom:10px"><label>Jenis Surat</label><select id="lType" class="input">' +
            Object.keys(LETTER_TYPE).map(function (k) { return '<option value="' + k + '">' + LETTER_TYPE[k] + '</option>'; }).join('') + '</select></div>' +
            '<div class="field"><label>Keperluan (opsional)</label><input id="lPurpose" class="input" placeholder="Contoh: pengajuan beasiswa"></div>',
          footer: '<button class="btn btn-outline" data-mclose>Batal</button><button class="btn btn-primary" id="lOk">' + SP.icon('printer') + ' Cetak PDF</button>'
        });
        if (!m) return;
        $('#lOk', m.root).onclick = function () {
          call('docs.letter', { type: $('#lType', m.root).value, student_id: id, purpose: $('#lPurpose', m.root).value.trim() }).then(function (p) {
            downloadPdf(p, p.filename || 'Surat.pdf'); m.close();
          }).catch(function (e) { SP.toast(e.message, 'error'); });
        };
      };
    }).catch(function (e) { openDrawer('<div class="drawer-title">Detail Siswa</div>', '<div class="empty">' + esc(e.message) + '</div>'); });
  }

  function renderKenaikan(body, host) {
    body.innerHTML = '<div class="dash-grid two">' +
      '<div class="panel"><div class="list-head" style="margin-bottom:12px"><b>Naik Kelas Massal</b></div>' +
      '<p class="mini" style="margin-top:0">Pindahkan seluruh siswa aktif dari kelas asal ke kelas tujuan.</p>' +
      '<div class="field" style="margin-bottom:10px"><label>Dari Kelas</label><select id="upFrom" class="input"><option value="">Pilih kelas asal</option></select></div>' +
      '<div class="field" style="margin-bottom:14px"><label>Ke Kelas</label><select id="upTo" class="input"><option value="">Pilih kelas tujuan</option></select></div>' +
      '<button class="btn btn-primary btn-block" data-act="do-promote">' + SP.icon('users') + ' Naikkan Kelas</button></div>' +
      '<div class="panel"><div class="list-head" style="margin-bottom:12px"><b>Kelulusan Massal</b></div>' +
      '<p class="mini" style="margin-top:0">Siswa pada kelas terpilih ditandai Lulus dan otomatis masuk data alumni.</p>' +
      '<div class="field" style="margin-bottom:10px"><label>Kelas Kelulusan</label><select id="grFrom" class="input"><option value="">Pilih kelas</option></select></div>' +
      '<div class="field" style="margin-bottom:14px"><label>Tahun Lulus</label><input id="grYear" class="input" type="number" value="' + new Date().getFullYear() + '"></div>' +
      '<button class="btn btn-outline btn-block" data-act="do-graduate" style="color:var(--danger)">' + SP.icon('graduation') + ' Luluskan Massal</button></div></div>';
    getOpts().then(function (o) {
      var opts = (o.classes || []).map(function (c) { return '<option value="' + c.value + '">' + esc(c.label) + '</option>'; }).join('');
      ['upFrom', 'upTo', 'grFrom'].forEach(function (idn) {
        var el = document.getElementById(idn);
        if (el) el.innerHTML = '<option value="">' + (idn === 'upTo' ? 'Pilih kelas tujuan' : 'Pilih kelas') + '</option>' + opts;
      });
    });
    ACT['do-promote'] = function () {
      var from = $('#upFrom').value, to = $('#upTo').value;
      if (!from || !to) { SP.toast('Pilih kelas asal dan tujuan.', 'error'); return; }
      if (from === to) { SP.toast('Kelas asal dan tujuan tidak boleh sama.', 'error'); return; }
      SP.confirm('Naikkan semua siswa aktif dari kelas asal ke kelas tujuan?', 'Ya, naikkan').then(function (ok) {
        if (!ok) return;
        call('academic.promote', { from_class_id: from, to_class_id: to }).then(function (r) {
          SP.toast(r.total + ' siswa dinaikkan ke ' + (r.to || 'kelas tujuan') + '.', 'ok'); pageAkademik(host);
        }).catch(function (e) { SP.toast(e.message, 'error'); });
      });
    };
    ACT['do-graduate'] = function () {
      var from = $('#grFrom').value, year = $('#grYear').value;
      if (!from) { SP.toast('Pilih kelas kelulusan.', 'error'); return; }
      SP.confirm('Luluskan seluruh siswa aktif di kelas terpilih? Data akan ditambahkan ke alumni.', 'Ya, luluskan', true).then(function (ok) {
        if (!ok) return;
        call('academic.graduate', { from_class_id: from, year: year }).then(function (r) {
          SP.toast(r.total + ' siswa diluluskan; ' + r.alumni + ' alumni ditambahkan.', 'ok'); pageAkademik(host);
        }).catch(function (e) { SP.toast(e.message, 'error'); });
      });
    };
  }

  /* ================= PERPUSTAKAAN ================= */
  function pagePerpustakaan(host) {
    state.tab.lib = state.tab.lib || 'sirkulasi';
    var tabs = [{ id: 'sirkulasi', label: 'Peminjaman' }, { id: 'pinjam', label: 'Pinjamkan Buku' }];
    host.innerHTML = pageHead('Perpustakaan', 'Sirkulasi buku, perpanjangan, dan denda', '<button class="btn btn-outline btn-sm" data-act="retry">' + SP.icon('refresh') + ' Muat Ulang</button>') +
      '<div id="libKpi">' + loading() + '</div>' + tabsHtml('lib', state.tab.lib, tabs) + '<div id="libBody"></div>';
    ACT['tab-lib'] = function (el) { state.tab.lib = el.getAttribute('data-tab'); pagePerpustakaan(host); };
    call('library.stats').then(function (s) {
      $('#libKpi').innerHTML = '<div class="kpi-grid">' +
        kpiCard({ label: 'Judul Buku', value: String(s.titles), sub: s.copies + ' koleksi', tone: 'green' }) +
        kpiCard({ label: 'Sedang Dipinjam', value: String(s.active), sub: 'peminjaman', tone: 'blue' }) +
        kpiCard({ label: 'Terlambat', value: String(s.overdue), sub: 'perlu tindak lanjut', tone: 'red' }) +
        kpiCard({ label: 'Total Denda', value: SP.rp(s.fines_total), sub: 'tercatat', tone: 'amber' }) + '</div>';
    }).catch(function () { $('#libKpi').innerHTML = ''; });
    var body = $('#libBody');
    if (state.tab.lib === 'pinjam') renderPinjam(body, host);
    else renderSirkulasi(body, host);
  }

  function renderSirkulasi(body, host) {
    state.libStatus = state.libStatus || 'AKTIF';
    body.innerHTML = '<div class="toolbar" style="margin-bottom:14px">' +
      '<button class="btn btn-sm ' + (state.libStatus === 'AKTIF' ? 'btn-primary' : 'btn-outline') + '" data-act="lib-status" data-v="AKTIF">Aktif</button>' +
      '<button class="btn btn-sm ' + (state.libStatus === 'KEMBALI' ? 'btn-primary' : 'btn-outline') + '" data-act="lib-status" data-v="KEMBALI">Dikembalikan</button>' +
      '<button class="btn btn-sm ' + (!state.libStatus ? 'btn-primary' : 'btn-outline') + '" data-act="lib-status" data-v="">Semua</button>' +
      '<span class="spacer"></span><a class="btn btn-outline btn-sm" href="#/cms/books">' + SP.icon('book') + ' Katalog Buku</a></div>' +
      '<div class="panel" style="padding:0"><div id="libTable">' + loading() + '</div></div>';
    function loadRows() {
      var box = $('#libTable');
      call('library.loans', { status: state.libStatus }).then(function (d) {
        var rows = d.rows || [];
        box.innerHTML = '<div class="table-wrap"><table class="data"><thead><tr><th>Buku</th><th>Peminjam</th><th>Pinjam</th><th>Jatuh Tempo</th><th>Status</th><th class="num">Denda</th><th></th></tr></thead><tbody>' +
          (rows.length ? rows.map(function (l) {
            var act = '';
            if (!l.returned_at && canRenew()) act += '<button class="btn btn-outline btn-sm" data-act="lib-renew" data-id="' + esc(l.id) + '">Perpanjang</button> ';
            if (!l.returned_at && canLib()) act += '<button class="btn btn-primary btn-sm" data-act="lib-return" data-id="' + esc(l.id) + '">Kembalikan</button>';
            var status = l.display_status === 'TERLAMBAT' ? '<span class="badge badge-red">Terlambat ' + l.late_days + ' hari</span>' :
              l.display_status === 'KEMBALI' ? '<span class="badge badge-green">Kembali</span>' : '<span class="badge badge-blue">Dipinjam</span>';
            return '<tr><td><b>' + esc(l.book_title) + '</b><div class="mini">' + esc(l.book_code || '') + '</div></td>' +
              '<td>' + esc(l.student_name) + '<div class="mini">' + esc(l.student_nis || '') + '</div></td>' +
              '<td>' + esc(SP.tgl(l.borrowed_at)) + '</td><td>' + esc(SP.tgl(l.due_at)) + '</td><td>' + status + '</td>' +
              '<td class="num">' + SP.rp(l.fine_estimate || l.fine || 0) + '</td><td><div class="row-actions">' + act + '</div></td></tr>';
          }).join('') : emptyRow(7)) + '</tbody></table></div>';
      }).catch(function (e) { box.innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
    }
    ACT['lib-status'] = function (el) { state.libStatus = el.getAttribute('data-v'); renderSirkulasi(body, host); };
    ACT['lib-renew'] = function (el) {
      SP.confirm('Perpanjang peminjaman 7 hari?', 'Ya, perpanjang').then(function (ok) {
        if (!ok) return;
        call('library.renew', { loan_id: el.getAttribute('data-id') }).then(function (r) { SP.toast('Diperpanjang hingga ' + SP.tgl(r.due_at) + '.', 'ok'); loadRows(); }).catch(function (e) { SP.toast(e.message, 'error'); });
      });
    };
    ACT['lib-return'] = function (el) {
      SP.confirm('Tandai buku telah dikembalikan? Denda dihitung otomatis.', 'Ya, kembalikan').then(function (ok) {
        if (!ok) return;
        call('library.return', { loan_id: el.getAttribute('data-id') }).then(function (r) {
          SP.toast('Buku dikembalikan.' + (r.fine ? ' Denda ' + SP.rp(r.fine) + ' (' + r.late_days + ' hari).' : ''), 'ok'); loadRows();
        }).catch(function (e) { SP.toast(e.message, 'error'); });
      });
    };
    loadRows();
  }

  function renderPinjam(body, host) {
    body.innerHTML = '<div class="panel" style="max-width:560px"><div class="list-head" style="margin-bottom:12px"><b>Formulir Peminjaman</b></div>' +
      '<div class="field" style="margin-bottom:10px"><label>Buku</label><select id="lnBook" class="input"><option value="">Pilih buku</option></select></div>' +
      '<div class="field" style="margin-bottom:10px"><label>Siswa</label><select id="lnStudent" class="input"><option value="">Pilih siswa</option></select></div>' +
      '<div class="field" style="margin-bottom:14px"><label>Catatan</label><input id="lnNote" class="input" placeholder="Opsional"></div>' +
      '<button class="btn btn-primary btn-block" data-act="do-loan">' + SP.icon('book') + ' Pinjamkan (7 hari)</button></div>';
    getOpts().then(function (o) {
      $('#lnBook').innerHTML = '<option value="">Pilih buku</option>' + (o.books || []).map(function (b) { return '<option value="' + b.value + '">' + esc(b.label) + '</option>'; }).join('');
      $('#lnStudent').innerHTML = '<option value="">Pilih siswa</option>' + (o.students || []).map(function (s) { return '<option value="' + s.value + '">' + esc(s.label) + '</option>'; }).join('');
    });
    ACT['do-loan'] = function () {
      var b = $('#lnBook').value, s = $('#lnStudent').value;
      if (!b || !s) { SP.toast('Pilih buku dan siswa.', 'error'); return; }
      call('library.loan', { book_id: b, student_id: s, note: $('#lnNote').value.trim() }).then(function (r) {
        SP.toast('Buku dipinjam. Jatuh tempo ' + SP.tgl(r.due_at) + '.', 'ok');
        state.tab.lib = 'sirkulasi'; pagePerpustakaan(host);
      }).catch(function (e) { SP.toast(e.message, 'error'); });
    };
  }

  /* ================= SURAT & KARTU ================= */
  function pageSurat(host) {
    host.innerHTML = pageHead('Surat & Kartu', 'Cetak surat keterangan bernomor, kartu pelajar, dan kartu peserta', '<button class="btn btn-outline btn-sm" data-act="retry">' + SP.icon('refresh') + ' Muat Ulang</button>') +
      '<div class="dash-grid two">' +
      '<div class="panel"><div class="list-head" style="margin-bottom:12px"><b>Surat Keterangan Siswa</b></div>' +
      '<div class="field" style="margin-bottom:10px"><label>Jenis Surat</label><select id="srType" class="input">' +
      Object.keys(LETTER_TYPE).map(function (k) { return '<option value="' + k + '">' + LETTER_TYPE[k] + '</option>'; }).join('') + '</select></div>' +
      '<div class="field" style="margin-bottom:10px"><label>Siswa</label><select id="srStudent" class="input"><option value="">Pilih siswa</option></select></div>' +
      '<div class="field" style="margin-bottom:14px"><label>Keperluan</label><input id="srPurpose" class="input" placeholder="Opsional"></div>' +
      '<button class="btn btn-primary btn-block" data-act="do-letter">' + SP.icon('printer') + ' Cetak Surat PDF</button></div>' +
      '<div class="panel"><div class="list-head" style="margin-bottom:12px"><b>Kartu Pelajar</b></div>' +
      '<div class="field" style="margin-bottom:10px"><label>Siswa</label><select id="cdStudent" class="input"><option value="">Pilih siswa</option></select></div>' +
      '<button class="btn btn-outline btn-block" data-act="do-card">' + SP.icon('id-card') + ' Cetak Kartu Pelajar</button>' +
      '<div class="divider" style="margin:18px 0 12px">Kartu Peserta PPDB</div>' +
      '<div class="field" style="margin-bottom:10px"><label>Peserta</label><select id="cdApplicant" class="input"><option value="">Pilih peserta</option></select></div>' +
      '<button class="btn btn-outline btn-block" data-act="do-pcard">' + SP.icon('id-card') + ' Cetak Kartu Peserta</button></div></div>' +
      '<div class="divider">Riwayat Surat Terbit</div><div class="panel" style="padding:0"><div id="ltTable">' + loading() + '</div></div>';
    getOpts().then(function (o) {
      $('#srStudent').innerHTML = '<option value="">Pilih siswa</option>' + (o.students || []).map(function (s) { return '<option value="' + s.value + '">' + esc(s.label) + '</option>'; }).join('');
      $('#cdStudent').innerHTML = '<option value="">Pilih siswa</option>' + (o.students || []).map(function (s) { return '<option value="' + s.value + '">' + esc(s.label) + '</option>'; }).join('');
    }).catch(function () { });
    call('ppdb.applicants', { status: 'SISWA' }).then(function (d) {
      var rows = (d.rows || []).filter(function (a) { return ['LULUS', 'DAFTAR_ULANG', 'SISWA'].indexOf(a.status) !== -1; });
      if (!rows.length) return call('ppdb.applicants', {});
      return { rows: rows };
    }).then(function (d) {
      var list = Array.isArray(d) ? d : (d && d.rows) || [];
      list = list.filter(function (a) { return ['LULUS', 'DAFTAR_ULANG', 'SISWA'].indexOf(a.status) !== -1; });
      var sel = $('#cdApplicant');
      if (sel) sel.innerHTML = '<option value="">Pilih peserta</option>' + list.map(function (a) { return '<option value="' + a.id + '">' + esc(a.full_name) + ' · ' + esc(a.reg_no) + '</option>'; }).join('');
    }).catch(function () { });
    function loadLetters() {
      call('docs.letters').then(function (d) {
        var rows = d.rows || [];
        $('#ltTable').innerHTML = '<div class="table-wrap"><table class="data"><thead><tr><th>Nomor</th><th>Jenis</th><th>Siswa</th><th>Tanggal</th><th>Oleh</th></tr></thead><tbody>' +
          (rows.length ? rows.map(function (l) {
            return '<tr><td><b>' + esc(l.number) + '</b></td><td>' + esc(l.type_label || LETTER_TYPE[l.type] || l.type) + '</td>' +
              '<td>' + esc(l.student_name || '-') + '</td><td>' + esc(SP.tgl(l.date || l.created_at)) + '</td><td>' + esc(l.created_by || '-') + '</td></tr>';
          }).join('') : emptyRow(5)) + '</tbody></table></div>';
      }).catch(function (e) { $('#ltTable').innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
    }
    ACT['do-letter'] = function () {
      var s = $('#srStudent').value;
      if (!s) { SP.toast('Pilih siswa.', 'error'); return; }
      call('docs.letter', { type: $('#srType').value, student_id: s, purpose: $('#srPurpose').value.trim() }).then(function (p) {
        downloadPdf(p, p.filename || 'Surat.pdf'); SP.toast('Surat tercetak.', 'ok'); loadLetters();
      }).catch(function (e) { SP.toast(e.message, 'error'); });
    };
    ACT['do-card'] = function () {
      var s = $('#cdStudent').value;
      if (!s) { SP.toast('Pilih siswa.', 'error'); return; }
      call('docs.studentCard', { student_id: s }).then(function (p) { downloadPdf(p, p.filename || 'Kartu-Pelajar.pdf'); }).catch(function (e) { SP.toast(e.message, 'error'); });
    };
    ACT['do-pcard'] = function () {
      var a = $('#cdApplicant').value;
      if (!a) { SP.toast('Pilih peserta.', 'error'); return; }
      call('docs.participantCard', { applicant_id: a }).then(function (p) { downloadPdf(p, p.filename || 'Kartu-Peserta.pdf'); }).catch(function (e) { SP.toast(e.message, 'error'); });
    };
    loadLetters();
  }

  /* ================= LAPORAN ================= */
  function pageReports(host) {
    host.innerHTML = pageHead('Laporan', '14 laporan siap ditampilkan, dicetak, diunduh PDF ber-kop, dan CSV', '') +
      '<div class="report-grid">' + REPORT_DEFS.map(function (r) {
        return '<a class="report-card" href="#/laporan/' + r.id + '"><div class="ico">' + SP.icon(r.icon, 20) + '</div>' +
          '<div><b>' + esc(r.title) + '</b><span>' + esc(r.desc) + '</span></div></a>';
      }).join('') + '</div>';
  }

  function pageReport(host, id) {
    var done = loadingSoon(host);
    call('reports.data', { id: id }).then(function (p) {
      done();
      state.report = p;
      host.innerHTML = pageHead(esc(p.title), esc(p.desc) + ' · ' + p.total + ' baris · dibuat ' + esc(SP.waktu(p.generated_at)),
        '<a class="btn btn-outline btn-sm" href="#/laporan">' + SP.icon('chevron-left') + ' Daftar Laporan</a>' +
        '<button class="btn btn-outline btn-sm" data-act="report-print">' + SP.icon('printer') + ' Cetak</button>' +
        '<button class="btn btn-outline btn-sm" data-act="report-pdf">' + SP.icon('download') + ' PDF</button>' +
        '<button class="btn btn-primary btn-sm" data-act="report-csv">' + SP.icon('download') + ' CSV</button>') +
        '<div class="panel" style="padding:0"><div class="table-wrap"><table class="data"><thead><tr>' +
        p.columns.map(function (c, i) { return '<th' + (p.aligns[i] === 'right' ? ' class="num"' : '') + '>' + esc(c) + '</th>'; }).join('') +
        '</tr></thead><tbody>' + (p.rows.length ? p.rows.map(function (r) {
          return '<tr>' + r.map(function (v, i) { return '<td' + (p.aligns[i] === 'right' ? ' class="num"' : '') + '>' + esc(v) + '</td>'; }).join('') + '</tr>';
        }).join('') : emptyRow(p.columns.length)) + '</tbody></table></div></div>';
      ACT['report-print'] = function () { SP.printHtml(reportPrintHtml(p)); };
      ACT['report-pdf'] = function () {
        call('reports.pdf', { id: p.id }).then(function (pdf) { downloadPdf(pdf, 'Laporan-' + p.id + '.pdf'); }).catch(function (e) { SP.toast(e.message, 'error'); });
      };
      ACT['report-csv'] = function () {
        call('reports.csv', { id: p.id }).then(function (r) { SP.downloadText(r.content, r.filename || 'Laporan-' + p.id + '.csv', 'text/csv;charset=utf-8'); }).catch(function (e) { SP.toast(e.message, 'error'); });
      };
    }).catch(function (e) { done(); host.innerHTML = errBox(e); });
  }

  function reportPrintHtml(p) {
    var th = p.columns.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('');
    var tr = p.rows.map(function (r) {
      return '<tr>' + r.map(function (v, i) { return '<td class="' + (p.aligns[i] === 'right' ? 'r' : '') + '">' + esc(v) + '</td>'; }).join('') + '</tr>';
    }).join('');
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + esc(p.title) + '</title><style>' +
      'body{font-family:Arial,Helvetica,sans-serif;color:#111;margin:26px}' +
      'h1{font-size:17px;text-align:center;margin:0 0 4px}.sub{text-align:center;font-size:11px;color:#555;margin-bottom:16px}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1px solid #bbb;padding:6px;font-size:11px;text-align:left}' +
      'th{background:#eef4f0}td.r{text-align:right}.foot{margin-top:26px;font-size:10px;text-align:right;color:#444}' +
      '</style></head><body><h1>' + esc(p.title) + '</h1><div class="sub">' + esc(p.school) + ' · Dicetak ' + esc(SP.waktu(p.generated_at)) + ' · ' + p.total + ' baris</div>' +
      '<table><thead><tr>' + th + '</tr></thead><tbody>' + tr + '</tbody></table>' +
      '<div class="foot">' + esc(p.school) + '</div></body></html>';
  }

  /* ================= CMS (CRUD generik) ================= */
  var PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

  function pageCms(host, key) {
    if (!key) {
      var items = [];
      MENU.forEach(function (g) { g.items.forEach(function (it) { if (it.id.indexOf('cms/') === 0) items.push(it); }); });
      host.innerHTML = pageHead('Data Master', 'Kelola konten, referensi PPDB, akademik, dan arsip', '') +
        '<div class="report-grid">' + items.map(function (it) {
          return '<a class="report-card" href="#/' + it.id + '"><div class="ico">' + SP.icon(it.icon, 20) + '</div><div><b>' + esc(it.label) + '</b><span>Buka modul ' + esc(it.label) + '</span></div></a>';
        }).join('') + '</div>';
      return;
    }
    state.cmsKey = key;
    var done = loadingSoon(host);
    call('crud.list', { table: key, q: state.cmsQ || '' }).then(function (d) {
      done();
      var schema = d.schema;
      state.cmsSchema = schema;
      var rows = d.rows || [];
      var canWrite = (schema.write || []).indexOf(state.me.role) !== -1;
      host.innerHTML = pageHead(schema.label, 'Tabel ' + schema.table + ' · ' + rows.length + ' baris',
        '<form data-form="cms-search" style="margin:0"><div class="search"><input class="input" id="cmsQ" placeholder="Cari…" value="' + esc(state.cmsQ || '') + '"></div></form>' +
        (canWrite ? '<button class="btn btn-primary btn-sm" data-act="cms-add">' + SP.icon('plus') + ' Tambah</button>' : '') +
        '<button class="btn btn-outline btn-sm" data-act="retry">' + SP.icon('refresh') + '</button>') +
        '<div class="panel" style="padding:0">' + cmsTable(key, schema, rows, canWrite) + '</div>';
      ACT['form:cms-search'] = function () { state.cmsQ = $('#cmsQ').value.trim(); pageCms(host, key); };
      ACT['cms-add'] = function () { openCmsForm(host, key, schema, null); };
      ACT['cms-edit'] = function (el) {
        var rid = el.getAttribute('data-id');
        var row = rows.filter(function (r) { return String(r.id) === String(rid); })[0];
        if (row) openCmsForm(host, key, schema, row);
      };
      ACT['cms-del'] = function (el) {
        var rid = el.getAttribute('data-id');
        SP.confirm('Hapus data ini? Tindakan tidak dapat diurungkan.', 'Hapus', true).then(function (ok) {
          if (!ok) return;
          call('crud.delete', { table: key, id: rid }).then(function () { SP.toast('Data dihapus.', 'ok'); pageCms(host, key); }).catch(function (e) { SP.toast(e.message, 'error'); });
        });
      };
    }).catch(function (e) { done(); host.innerHTML = errBox(e); });
  }

  function refName(schema, name, val) {
    var fld = null;
    (schema.fields || []).forEach(function (f) { if (f.name === name) fld = f; });
    if (!fld || !fld.options) return String(val || '');
    var label = '';
    fld.options.forEach(function (o) { if (String(o.value) === String(val)) label = o.label; });
    return label || String(val || '');
  }
  function optLabel(list, val) {
    var out = String(val || '');
    list.forEach(function (o) { if (o.value === val) out = o.label; });
    return out;
  }

  function cmsTitle(key, row, schema) {
    if (key === 'quota') return refName(schema, 'program_id', row.program_id) + ' × ' + refName(schema, 'jalur_id', row.jalur_id);
    return row[schema.titleField] || row.name || row.title || row.from_path || row.caption || '(tanpa judul)';
  }
  function cmsSub(key, row, schema) {
    if (key === 'posts' || key === 'pages') return row.slug ? '/' + row.slug : 'slug otomatis';
    if (key === 'students') return (row.nis || '-') + ' · ' + (refName(schema, 'class_id', row.class_id) || 'tanpa kelas');
    if (key === 'classes') return (row.level || '') + (row.homeroom ? ' · ' + row.homeroom : '');
    if (key === 'teachers') return (row.subject || '-') + (row.position ? ' · ' + row.position : '');
    if (key === 'books') return (row.code || '-') + ' · stok ' + (row.stock || 0);
    if (key === 'gallery_items') return refName(schema, 'gallery_id', row.gallery_id) || 'album';
    if (key === 'gallery') return row.date ? SP.tgl(row.date) : '';
    if (key === 'waves') return SP.tgl(row.start_date) + ' – ' + SP.tgl(row.end_date) + ' · ' + SP.rp(row.fee);
    if (key === 'quota') return 'Kuota ' + (row.quota || 0) + ' kursi';
    if (key === 'doc_req') return row.required ? 'Wajib diunggah' : 'Opsional';
    if (key === 'downloads') return (row.category || 'Dokumen') + ' · ' + (row.downloads || 0) + ' unduhan';
    if (key === 'alumni') return 'Lulus ' + (row.graduation_year || '-') + (row.program_name ? ' · ' + row.program_name : '');
    if (key === 'agenda') return SP.tgl(row.start_date) + (row.start_time ? ' · ' + row.start_time : '') + (row.location ? ' · ' + row.location : '');
    if (key === 'achievements') return [row.student_name, optLabel(OPT_AWARD, row.level), row.rank].filter(Boolean).join(' · ');
    if (key === 'sliders') return row.cta_text ? 'Tombol: ' + row.cta_text : 'Slider beranda';
    if (key === 'archives') return (row.category || 'Arsip') + (row.confidentiality ? ' · ' + row.confidentiality : '');
    if (key === 'redirects') return (row.from_path || '') + ' → ' + (row.to_path || '');
    return row.id || '';
  }
  function cmsMeta(key, row) {
    var out = [];
    if (key === 'posts') {
      out.push('<span class="badge">' + esc(optLabel(OPT_POSTTYPE, row.type)) + '</span>');
      out.push(row.status === 'publish' ? '<span class="badge badge-green">Terbit</span>' : '<span class="badge badge-amber">Draf</span>');
      if (isTrue(row.featured)) out.push('<span class="badge badge-gold">Beranda</span>');
    } else if (key === 'pages') {
      out.push(row.status === 'publish' ? '<span class="badge badge-green">Terbit</span>' : '<span class="badge badge-amber">Draf</span>');
    } else if (key === 'students') {
      out.push(bdg(STUDENT_STATUS, row.status));
    } else if (key === 'teachers' || key === 'sliders' || key === 'jalur') {
      out.push(isTrue(row.active) || row.status === 'aktif' ? '<span class="badge badge-green">Aktif</span>' : '<span class="badge badge-amber">Nonaktif</span>');
    } else if (key === 'years' || key === 'waves') {
      out.push(row.status === 'aktif' || row.status === 'buka' ? '<span class="badge badge-green">' + (row.status === 'buka' ? 'Dibuka' : 'Aktif') + '</span>' : '<span class="badge badge-amber">' + (row.status === 'tutup' ? 'Ditutup' : 'Nonaktif') + '</span>');
    } else if (key === 'doc_req') {
      out.push(row.required ? '<span class="badge badge-green">Wajib</span>' : '<span class="badge">Opsional</span>');
      if (!isTrue(row.active)) out.push('<span class="badge badge-amber">Nonaktif</span>');
    } else if (key === 'archives') {
      out.push('<span class="badge badge-red">' + esc(row.confidentiality || 'BIASA') + '</span>');
    } else if (key === 'redirects') {
      out.push('<span class="badge">' + esc(row.code || '301') + '</span>');
      out.push(isTrue(row.active) ? '<span class="badge badge-green">Aktif</span>' : '<span class="badge badge-amber">Nonaktif</span>');
    } else if (key === 'books') {
      out.push('<span class="badge">' + (row.stock || 0) + ' eksemplar</span>');
    }
    return out.join(' ');
  }
  function cmsTable(key, schema, rows, canWrite) {
    return '<div class="table-wrap"><table class="data"><thead><tr><th>Item</th><th>Detail</th><th>Tanggal</th><th></th></tr></thead><tbody>' +
      (rows.length ? rows.map(function (row) {
        var img = row.image || row.photo || row.cover || row.og_image || '';
        var thumb = img ? '<img src="' + esc(img) + '" alt="" style="width:40px;height:40px;border-radius:9px;object-fit:cover;flex-shrink:0">' : '';
        var date = row.published_at || row.updated_at || row.created_at || row.date || row.start_date || '';
        var acts = canWrite ? '<button class="icon-btn" title="Ubah" data-act="cms-edit" data-id="' + esc(row.id) + '">' + SP.icon('edit') + '</button>' +
          '<button class="icon-btn" title="Hapus" data-act="cms-del" data-id="' + esc(row.id) + '">' + SP.icon('trash') + '</button>' : '';
        return '<tr><td><div class="flex gap">' + thumb + '<div><b>' + esc(cmsTitle(key, row, schema)) + '</b><div class="mini">' + esc(cmsSub(key, row, schema)) + '</div></div></div></td>' +
          '<td style="max-width:320px">' + cmsMeta(key, row) + '</td>' +
          '<td>' + (date ? esc(SP.tgl(date)) : '-') + '</td>' +
          '<td><div class="row-actions">' + acts + '</div></td></tr>';
      }).join('') : emptyRow(4)) + '</tbody></table></div>';
  }

  function fieldHtml(f, val) {
    var id = 'f_' + f.name;
    var v = val === undefined || val === null ? '' : String(val);
    var label = '<label>' + esc(f.label) + (f.required ? ' <span class="req">*</span>' : '') + '</label>';
    var help = f.help ? '<div class="help">' + esc(f.help) + '</div>' : '';
    var t = f.type, input = '';
    if (t === 'textarea') input = '<textarea id="' + id + '" class="input" rows="3">' + esc(v) + '</textarea>';
    else if (t === 'richtext') {
      input = '<div class="editor-toolbar">' +
        [['B', '<b>', '</b>'], ['I', '<i>', '</i>'], ['H2', '<h2>', '</h2>'], ['H3', '<h3>', '</h3>'], ['Paragraf', '<p>', '</p>'],
        ['Daftar', '<ul><li>', '</li></ul>'], ['Tautan', '<a href="https://">', '</a>'], ['Kutipan', '<blockquote>', '</blockquote>']].map(function (b) {
          return '<button type="button" class="rt-btn" data-open="' + esc(b[1]) + '" data-close="' + esc(b[2]) + '" data-target="' + id + '">' + esc(b[0]) + '</button>';
        }).join('') + '</div><textarea id="' + id + '" class="input rt-area" rows="10">' + esc(v) + '</textarea>';
    } else if (t === 'select' || t === 'ref') {
      input = '<select id="' + id + '" class="input"><option value="">— Pilih —</option>' + (f.options || []).map(function (o) {
        return '<option value="' + esc(o.value) + '"' + (String(o.value) === v ? ' selected' : '') + '>' + esc(o.label) + '</option>';
      }).join('') + '</select>';
    } else if (t === 'checkbox') {
      input = '<label class="check"><input type="checkbox" id="' + id + '"' + (isTrue(v) ? ' checked' : '') + '> Ya</label>';
    } else if (t === 'money') input = '<input id="' + id + '" class="input" type="number" min="0" step="1000" value="' + esc(v) + '">';
    else if (t === 'number') input = '<input id="' + id + '" class="input" type="number" step="1" value="' + esc(v) + '">';
    else if (t === 'date') input = '<input id="' + id + '" class="input" type="date" value="' + esc(v.slice(0, 10)) + '">';
    else if (t === 'datetime') input = '<input id="' + id + '" class="input" type="datetime-local" value="' + esc(v.replace(' ', 'T').slice(0, 16)) + '">';
    else if (t === 'time') input = '<input id="' + id + '" class="input" type="time" value="' + esc(v.slice(0, 5)) + '">';
    else if (t === 'color') input = '<input id="' + id + '" class="input" type="color" value="' + esc(v || '#059669') + '">';
    else if (t === 'image' || t === 'file') {
      input = '<div class="img-field"><input id="' + id + '" class="input" value="' + esc(v) + '" placeholder="https://…">' +
        (t === 'image' ? '<img class="img-prev" id="pv_' + f.name + '" src="' + esc(v || PIXEL) + '" alt="">' : '<span class="mini" id="pv_' + f.name + '">' + (v ? 'Berkas terlampir' : 'Belum ada') + '</span>') +
        '<button type="button" class="btn btn-outline btn-sm" data-pick="' + f.name + '">Unggah</button>' +
        '<input type="file" class="file-input" data-up="' + f.name + '"' + (t === 'image' ? ' accept="image/*"' : '') + '></div>';
    } else {
      var type = t === 'email' ? ' type="email"' : t === 'tel' ? ' type="tel"' : t === 'url' ? ' type="url"' : '';
      input = '<input id="' + id + '" class="input"' + type + ' value="' + esc(v) + '">';
    }
    var full = ['richtext', 'textarea', 'image', 'file'].indexOf(t) !== -1 ? ' full' : '';
    return '<div class="field' + full + '" data-field="' + f.name + '">' + label + input + help + '<div class="err">Wajib diisi</div></div>';
  }

  function wrapSel(ta, open, close) {
    var s = ta.selectionStart, e = ta.selectionEnd, v = ta.value;
    var sel = v.slice(s, e) || 'Teks';
    ta.value = v.slice(0, s) + open + sel + close + v.slice(e);
    ta.focus();
    ta.selectionStart = s + open.length;
    ta.selectionEnd = ta.selectionStart + sel.length;
  }

  function uploadField(inputEl, root, key) {
    var name = inputEl.getAttribute('data-up');
    var file = inputEl.files && inputEl.files[0];
    if (!file) return;
    SP.readFile(file).then(function (f) {
      var kind = key === 'archives' ? 'Arsip' : (['gallery', 'gallery_items', 'sliders', 'teachers', 'facilities', 'achievements', 'extracurricular', 'alumni'].indexOf(key) !== -1 ? 'Galeri' : 'Uploads');
      return call('upload', { base64: f.base64, mime: f.mime, filename: f.filename, kind: kind });
    }).then(function (r) {
      var inp = $('#f_' + name, root);
      if (inp) inp.value = r.url;
      var pv = $('#pv_' + name, root);
      if (pv) { if (pv.tagName === 'IMG') pv.src = r.url; else pv.textContent = r.filename || 'Berkas terlampir'; }
      SP.toast('Berkas terunggah.', 'ok');
    }).catch(function (e) { SP.toast(e.message, 'error'); }).then(function () { inputEl.value = ''; });
  }

  function collectCms(schema, root) {
    var out = {}, bad = false;
    schema.fields.forEach(function (f) {
      var el = $('#f_' + f.name, root);
      if (!el) return;
      var v;
      if (f.type === 'checkbox') v = el.checked ? '1' : '';
      else v = String(el.value).trim();
      if (f.type === 'datetime') v = v.replace('T', ' ');
      var fld = el.closest('.field');
      if (f.required && !v) {
        bad = true;
        if (fld) fld.classList.add('invalid');
      } else if (fld) fld.classList.remove('invalid');
      out[f.name] = v;
    });
    return bad ? null : out;
  }

  function openCmsForm(host, key, schema, row) {
    var m = SP.openModal({
      title: (row ? 'Ubah ' : 'Tambah ') + schema.label, size: 'wide',
      body: '<form id="cmsForm"><div class="form-grid">' + schema.fields.map(function (f) {
        return fieldHtml(f, row ? row[f.name] : (f.type === 'checkbox' ? '' : ''));
      }).join('') + '</div></form>',
      footer: '<button class="btn btn-outline" data-mclose>Batal</button><button class="btn btn-primary" id="cmsSave">' + SP.icon('check') + ' Simpan</button>'
    });
    if (!m) return;
    m.root.querySelectorAll('.rt-btn').forEach(function (btn) {
      btn.onclick = function () {
        var ta = document.getElementById(btn.getAttribute('data-target'));
        if (ta) wrapSel(ta, btn.getAttribute('data-open'), btn.getAttribute('data-close'));
      };
    });
    m.root.querySelectorAll('[data-pick]').forEach(function (btn) {
      btn.onclick = function () {
        var inp = m.root.querySelector('[data-up="' + btn.getAttribute('data-pick') + '"]');
        if (inp) inp.click();
      };
    });
    m.root.querySelectorAll('[data-up]').forEach(function (inp) {
      inp.onchange = function () { uploadField(inp, m.root, key); };
    });
    $('#cmsSave', m.root).onclick = function () {
      var payload = collectCms(schema, m.root);
      if (!payload) { SP.toast('Lengkapi kolom wajib.', 'error'); return; }
      var btn = this;
      spinnerBtn(btn, true);
      call('crud.save', { table: key, id: row ? row.id : '', row: payload }).then(function () {
        SP.toast('Data tersimpan.', 'ok'); m.close(); pageCms(host, key);
      }).catch(function (e) { SP.toast(e.message, 'error'); spinnerBtn(btn, false); });
    };
  }

  /* ================= PENGADUAN ================= */
  function pagePengaduan(host) {
    state.complaintStatus = state.complaintStatus || '';
    host.innerHTML = pageHead('Pengaduan', 'Tindak lanjut pengaduan masyarakat dan formulir kontak',
      '<select class="select-sm" id="cpStatus" style="margin:0"><option value="">Semua status</option>' +
      Object.keys(COMPLAINT_STATUS).map(function (k) { return '<option value="' + k + '"' + (state.complaintStatus === k ? ' selected' : '') + '>' + COMPLAINT_STATUS[k][0] + '</option>'; }).join('') + '</select>' +
      '<button class="btn btn-outline btn-sm" data-act="cp-filter">Filter</button>' +
      '<button class="btn btn-outline btn-sm" data-act="retry">' + SP.icon('refresh') + '</button>') +
      '<div id="cpBox">' + loading() + '</div>';
    function loadRows() {
      call('complaints.list', { status: state.complaintStatus }).then(function (d) {
        var rows = d.rows || [];
        $('#cpBox').innerHTML = '<div class="panel" style="padding:0"><div class="table-wrap"><table class="data"><thead><tr><th>Tiket</th><th>Nama</th><th>Subjek</th><th>Status</th><th>Tanggal</th><th></th></tr></thead><tbody>' +
          (rows.length ? rows.map(function (c) {
            return '<tr><td><b>' + esc(c.ticket) + '</b><div class="mini">' + esc(c.category || '-') + '</div></td>' +
              '<td>' + esc(c.name) + '<div class="mini">' + esc(c.contact || '') + '</div></td>' +
              '<td style="max-width:320px">' + esc(c.subject) + '</td><td>' + bdg(COMPLAINT_STATUS, c.status) + '</td>' +
              '<td>' + esc(SP.tgl(c.created_at)) + '</td>' +
              '<td><button class="btn btn-outline btn-sm" data-act="cp-detail" data-id="' + esc(c.id) + '">' + SP.icon('eye') + ' Detail</button></td></tr>';
          }).join('') : emptyRow(6)) + '</tbody></table></div></div>';
      }).catch(function (e) { $('#cpBox').innerHTML = '<div class="panel"><div class="empty">' + esc(e.message) + '</div></div>'; });
    }
    ACT['cp-filter'] = function () { state.complaintStatus = $('#cpStatus').value; loadRows(); };
    ACT['cp-detail'] = function (el) { openComplaint(el.getAttribute('data-id')); };
    loadRows();
  }

  function openComplaint(id) {
    openDrawer('<div class="drawer-title">Detail Pengaduan</div>', loading());
    call('complaints.list', {}).then(function (d) {
      var c = (d.rows || []).filter(function (x) { return String(x.id) === String(id); })[0];
      if (!c) throw new Error('Pengaduan tidak ditemukan.');
      var body = '<div class="panel" style="margin-bottom:14px">' + kvRows([
        ['Tiket', esc(c.ticket)], ['Nama', esc(c.name)], ['Kontak', esc(c.contact || '-')], ['Email', esc(c.email || '-')],
        ['Kategori', esc(c.category || '-')], ['Subjek', esc(c.subject)], ['Status', bdg(COMPLAINT_STATUS, c.status)],
        ['Tanggal', esc(SP.waktu(c.created_at))]
      ]) + '</div>' +
        '<div class="divider">Isi Pengaduan</div><div class="panel" style="margin-bottom:14px;white-space:pre-line;line-height:1.7">' + esc(c.body || '') + '</div>' +
        (c.reply ? '<div class="divider">Balasan</div><div class="panel" style="margin-bottom:14px;white-space:pre-line;line-height:1.7">' + esc(c.reply) + '<div class="mini" style="margin-top:8px">oleh ' + esc(c.replied_by || '-') + '</div></div>' : '') +
        (canReply() ? '<div class="divider">Tindak Lanjut</div><div class="panel"><div class="field" style="margin-bottom:10px"><label>Status</label>' +
          '<select id="cpNewStatus" class="input">' + Object.keys(COMPLAINT_STATUS).map(function (k) { return '<option value="' + k + '"' + (c.status === k ? ' selected' : '') + '>' + COMPLAINT_STATUS[k][0] + '</option>'; }).join('') + '</select></div>' +
          '<div class="field"><label>Balasan</label><textarea id="cpReply" class="input" rows="4" placeholder="Tulis balasan untuk pengadu…">' + esc(c.reply || '') + '</textarea></div></div>' : '');
      var foot = (canReply() ? '<button class="btn btn-primary" data-act="cp-save" data-id="' + esc(c.id) + '">' + SP.icon('message') + ' Simpan Balasan</button>' : '') +
        '<button class="btn btn-ghost" data-act="drawer-close">Tutup</button>';
      openDrawer('<div class="drawer-title">' + esc(c.ticket) + '</div>', body, foot);
      ACT['cp-save'] = function () {
        var reply = $('#cpReply').value.trim();
        if (!reply) { SP.toast('Balasan wajib diisi.', 'error'); return; }
        call('complaints.reply', { id: c.id, reply: reply, status: $('#cpNewStatus').value }).then(function () {
          SP.toast('Balasan tersimpan.', 'ok'); openComplaint(c.id);
        }).catch(function (e) { SP.toast(e.message, 'error'); });
      };
    }).catch(function (e) { openDrawer('<div class="drawer-title">Detail Pengaduan</div>', '<div class="empty">' + esc(e.message) + '</div>'); });
  }

  /* ================= SEO ================= */
  function pageSeo(host) {
    host.innerHTML = pageHead('Audit SEO', 'Skor kualitas konten, sitemap, dan rekomendasi perbaikan',
      '<a class="btn btn-outline btn-sm" href="' + sitemapUrl() + '" target="_blank" rel="noopener">' + SP.icon('external') + ' Sitemap</a>' +
      '<button class="btn btn-outline btn-sm" data-act="retry">' + SP.icon('refresh') + ' Audit Ulang</button>') + '<div id="seoBox">' + loading() + '</div>';
    call('seo.audit').then(function (d) {
      var rows = d.rows || [];
      var good = rows.filter(function (r) { return r.score >= 70; }).length;
      var warn = rows.filter(function (r) { return r.score >= 40 && r.score < 70; }).length;
      var low = rows.filter(function (r) { return r.score < 40; }).length;
      $('#seoBox').innerHTML = '<div class="kpi-grid">' +
        kpiCard({ label: 'Rata-rata Skor', value: d.average + '/100', sub: 'seluruh konten', tone: 'blue' }) +
        kpiCard({ label: 'Baik', value: String(good), sub: 'skor ≥ 70', tone: 'green' }) +
        kpiCard({ label: 'Perlu Perbaikan', value: String(warn), sub: 'skor 40–69', tone: 'amber' }) +
        kpiCard({ label: 'Buruk', value: String(low), sub: 'skor < 40', tone: 'red' }) + '</div>' +
        '<div class="panel" style="padding:0"><div class="table-wrap"><table class="data"><thead><tr><th>Skor</th><th>Konten</th><th>Jenis</th><th>Status</th><th>Masalah</th></tr></thead><tbody>' +
        (rows.length ? rows.map(function (r) {
          var tone = r.score >= 70 ? 'var(--g-600)' : r.score >= 40 ? 'var(--warn)' : 'var(--danger)';
          return '<tr><td><div class="score"><b style="color:' + tone + '">' + r.score + '</b><span class="bar"><i style="width:' + r.score + '%;background:' + tone + '"></i></span></div></td>' +
            '<td><b>' + esc(r.title) + '</b><div class="mini">' + esc(r.slug) + '</div></td><td>' + esc(r.type) + '</td>' +
            '<td>' + (r.status === 'publish' ? '<span class="badge badge-green">Terbit</span>' : '<span class="badge badge-amber">Draf</span>') + '</td>' +
            '<td style="max-width:360px"><div class="mini">' + (r.issues && r.issues.length ? r.issues.map(function (x) { return '• ' + esc(x); }).join('<br>') : '<span style="color:var(--g-600)">Tidak ada masalah.</span>') + '</div></td></tr>';
        }).join('') : emptyRow(5)) + '</tbody></table></div></div>';
    }).catch(function (e) { $('#seoBox').innerHTML = '<div class="panel"><div class="empty">' + esc(e.message) + '</div></div>'; });
  }
  function sitemapUrl() {
    if (!CFG.API_URL) return '#/seo';
    return CFG.API_URL + (CFG.API_URL.indexOf('?') === -1 ? '?' : '&') + 'action=sitemap';
  }

  /* ================= PENGGUNA ================= */
  function pagePengguna(host) {
    host.innerHTML = pageHead('Pengguna', 'Akun staf dan hak akses per role',
      '<button class="btn btn-primary btn-sm" data-act="user-add">' + SP.icon('plus') + ' Tambah Pengguna</button>' +
      '<button class="btn btn-outline btn-sm" data-act="retry">' + SP.icon('refresh') + '</button>') + '<div id="usrBox">' + loading() + '</div>';
    function loadRows() {
      call('users.list').then(function (d) {
        var rows = Array.isArray(d) ? d : (d.rows || []);
        $('#usrBox').innerHTML = '<div class="panel" style="padding:0"><div class="table-wrap"><table class="data"><thead><tr><th>Nama</th><th>Role</th><th>Kontak</th><th>Status</th><th>Login Terakhir</th><th></th></tr></thead><tbody>' +
          rows.map(function (u) {
            return '<tr><td><div class="flex gap">' + avatar(u.name, 34) + '<div><b>' + esc(u.name) + '</b><div class="mini">@' + esc(u.username) + '</div></div></div></td>' +
              '<td><span class="badge-role">' + esc(u.role_label || ROLE_LABEL[u.role] || u.role) + '</span></td>' +
              '<td>' + esc(u.email || '-') + '<div class="mini">' + esc(u.phone || '') + '</div></td>' +
              '<td>' + (u.status === 'aktif' ? '<span class="badge badge-green">Aktif</span>' : '<span class="badge badge-red">Nonaktif</span>') + '</td>' +
              '<td>' + (u.last_login ? esc(SP.waktu(u.last_login)) : '-') + '</td>' +
              '<td><div class="row-actions"><button class="icon-btn" title="Ubah" data-act="user-edit" data-id="' + esc(u.id) + '">' + SP.icon('edit') + '</button>' +
              (u.username === 'admin' ? '' : '<button class="btn btn-ghost btn-sm" data-act="user-toggle" data-id="' + esc(u.id) + '">' + (u.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan') + '</button>') +
              '</div></td></tr>';
          }).join('') + '</tbody></table></div></div>';
        state.users = rows;
      }).catch(function (e) { $('#usrBox').innerHTML = '<div class="panel"><div class="empty">' + esc(e.message) + '</div></div>'; });
    }
    ACT['user-add'] = function () { openUserForm(host, null, loadRows); };
    ACT['user-edit'] = function (el) {
      var u = (state.users || []).filter(function (x) { return String(x.id) === String(el.getAttribute('data-id')); })[0];
      if (u) openUserForm(host, u, loadRows);
    };
    ACT['user-toggle'] = function (el) {
      call('users.toggle', { id: el.getAttribute('data-id') }).then(function () { SP.toast('Status pengguna diperbarui.', 'ok'); loadRows(); }).catch(function (e) { SP.toast(e.message, 'error'); });
    };
    loadRows();
  }

  function openUserForm(host, u, after) {
    var m = SP.openModal({
      title: u ? 'Ubah Pengguna' : 'Tambah Pengguna', size: 'slim',
      body: '<div class="field" style="margin-bottom:10px"><label>Nama Lengkap <span class="req">*</span></label><input id="uName" class="input" value="' + esc(u ? u.name : '') + '"></div>' +
        '<div class="field" style="margin-bottom:10px"><label>Username <span class="req">*</span></label><input id="uUser" class="input" value="' + esc(u ? u.username : '') + '"></div>' +
        '<div class="field" style="margin-bottom:10px"><label>Email</label><input id="uEmail" class="input" type="email" value="' + esc(u ? u.email : '') + '"></div>' +
        '<div class="field" style="margin-bottom:10px"><label>No. HP</label><input id="uPhone" class="input" type="tel" value="' + esc(u ? u.phone : '') + '"></div>' +
        '<div class="field" style="margin-bottom:10px"><label>Role</label><select id="uRole" class="input">' +
        STAFF_OPTIONS.map(function (o) { return '<option value="' + o.value + '"' + (u && u.role === o.value ? ' selected' : '') + '>' + esc(o.label) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field" style="margin-bottom:10px"><label>Status</label><select id="uStatus" class="input"><option value="aktif"' + (!u || u.status === 'aktif' ? ' selected' : '') + '>Aktif</option><option value="nonaktif"' + (u && u.status === 'nonaktif' ? ' selected' : '') + '>Nonaktif</option></select></div>' +
        '<div class="field"><label>Kata Sandi ' + (u ? '(kosongkan bila tidak diubah)' : '<span class="req">*</span>') + '</label><input id="uPass" class="input" type="password" autocomplete="new-password" placeholder="min. 6 karakter"></div>',
      footer: '<button class="btn btn-outline" data-mclose>Batal</button><button class="btn btn-primary" id="uSave">' + SP.icon('check') + ' Simpan</button>'
    });
    if (!m) return;
    $('#uSave', m.root).onclick = function () {
      var name = $('#uName', m.root).value.trim(), username = $('#uUser', m.root).value.trim();
      var pass = $('#uPass', m.root).value;
      if (!name || !username) { SP.toast('Nama dan username wajib diisi.', 'error'); return; }
      if (!u && pass.length < 6) { SP.toast('Kata sandi minimal 6 karakter.', 'error'); return; }
      if (u && pass && pass.length < 6) { SP.toast('Kata sandi baru minimal 6 karakter.', 'error'); return; }
      var payload = { id: u ? u.id : '', name: name, username: username, email: $('#uEmail', m.root).value.trim(), phone: $('#uPhone', m.root).value.trim(), role: $('#uRole', m.root).value, status: $('#uStatus', m.root).value, password: pass };
      call('users.save', payload).then(function () { SP.toast('Pengguna tersimpan.', 'ok'); m.close(); after && after(); }).catch(function (e) { SP.toast(e.message, 'error'); });
    };
  }

  /* ================= LOG ================= */
  function pageLog(host) {
    host.innerHTML = pageHead('Log Aktivitas', 'Jejak audit 400 aktivitas terakhir', '<button class="btn btn-outline btn-sm" data-act="retry">' + SP.icon('refresh') + ' Muat Ulang</button>') +
      '<div class="toolbar" style="margin-bottom:12px"><div class="search"><input class="input" id="logQ" placeholder="Cari pengguna / aksi / detail"></div></div>' +
      '<div id="logBox">' + loading() + '</div>';
    var rows = [];
    function paint(filter) {
      var f = String(filter || '').toLowerCase();
      var list = f ? rows.filter(function (l) { return (l.actor + ' ' + l.action + ' ' + l.detail + ' ' + (l.role_label || '')).toLowerCase().indexOf(f) !== -1; }) : rows;
      $('#logBox').innerHTML = '<div class="panel" style="padding:0"><div class="table-wrap"><table class="data"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Role</th><th>Aksi</th><th>Detail</th></tr></thead><tbody>' +
        (list.length ? list.map(function (l) {
          return '<tr><td style="white-space:nowrap">' + esc(SP.waktu(l.time)) + '</td><td>' + esc(l.actor) + '</td>' +
            '<td><span class="badge-role">' + esc(l.role_label || l.role || '-') + '</span></td><td><b>' + esc(l.action) + '</b></td>' +
            '<td style="max-width:420px" class="mini">' + esc(l.detail || '') + '</td></tr>';
        }).join('') : emptyRow(5)) + '</tbody></table></div></div>';
    }
    call('log.list').then(function (d) {
      rows = d.rows || [];
      paint('');
      $('#logQ').oninput = SP.debounce(function () { paint($('#logQ').value); }, 180);
    }).catch(function (e) { $('#logBox').innerHTML = '<div class="panel"><div class="empty">' + esc(e.message) + '</div></div>'; });
  }

  /* ================= PENGATURAN ================= */
  var SETTING_GROUPS = [
    { title: 'Identitas Sekolah', icon: 'id-card', fields: [
      ['school_name', 'Nama Sekolah', 'text', 1], ['tagline', 'Tagline', 'text'], ['motto', 'Motto', 'text'],
      ['description', 'Deskripsi Singkat', 'textarea'], ['address', 'Alamat', 'textarea'],
      ['phone', 'Telepon', 'text'], ['wa', 'WhatsApp', 'text'], ['email', 'Email', 'email'], ['website', 'Website', 'text'],
      ['headmaster', 'Nama Kepala Sekolah', 'text'], ['headmaster_nip', 'NIP Kepala Sekolah', 'text'],
      ['accreditation', 'Akreditasi', 'text'], ['founded', 'Tahun Berdiri', 'text'],
      ['logo_url', 'URL Logo', 'text'], ['theme_color', 'Warna Tema', 'color'], ['map_embed', 'Embed Peta', 'textarea']
    ] },
    { title: 'PPDB', icon: 'clipboard', fields: [
      ['ppdb_open', 'Status PPDB', 'select:open'], ['ppdb_info', 'Informasi PPDB', 'textarea'],
      ['announcement_published', 'Pengumuman Hasil', 'select:open'], ['announcement_text', 'Teks Pengumuman', 'textarea'],
      ['reregister_fee', 'Biaya Daftar Ulang', 'money'], ['reregister_deadline', 'Batas Daftar Ulang', 'date'],
      ['selection_require_verified', 'Seleksi Hanya Berkas Terverifikasi', 'select:yes'],
      ['cadangan_ratio', 'Rasio Cadangan (0 - 1)', 'text'], ['denda_per_hari', 'Denda Perpustakaan / Hari', 'money']
    ] },
    { title: 'Bank & Pembayaran', icon: 'wallet', fields: [
      ['bank_name', 'Nama Bank', 'text'], ['bank_account', 'Nomor Rekening', 'text'], ['bank_holder', 'Atas Nama', 'text']
    ] },
    { title: 'SEO & Analitik', icon: 'search', fields: [
      ['site_url', 'URL Situs', 'text'], ['seo_default_desc', 'Meta Description Default', 'textarea'], ['ga_id', 'Google Analytics ID', 'text']
    ] },
    { title: 'Media Sosial', icon: 'star', fields: [
      ['instagram', 'Instagram', 'text'], ['facebook', 'Facebook', 'text'], ['youtube', 'YouTube', 'text']
    ] }
  ];

  function pagePengaturan(host) {
    host.innerHTML = pageHead('Pengaturan', 'Identitas sekolah, PPDB, bank, SEO, dan media sosial',
      '<button class="btn btn-primary btn-sm" data-act="set-save">' + SP.icon('check') + ' Simpan Pengaturan</button>') + '<div id="setBox">' + loading() + '</div>';
    call('settings.get').then(function (d) {
      var s = d.settings || {};
      $('#setBox').innerHTML = SETTING_GROUPS.map(function (g) {
        return '<div class="panel" style="margin-bottom:16px"><div class="list-head" style="margin-bottom:14px"><b class="flex gap" style="align-items:center">' + SP.icon(g.icon, 18) + ' ' + esc(g.title) + '</b></div>' +
          '<div class="form-grid">' + g.fields.map(function (f) { return settingField(f, s[f[0]]); }).join('') + '</div></div>';
      }).join('') +
        '<div class="flex" style="justify-content:flex-end"><button class="btn btn-primary" data-act="set-save">' + SP.icon('check') + ' Simpan Pengaturan</button></div>';
      ACT['set-save'] = function () {
        var out = {};
        SETTING_GROUPS.forEach(function (g) { g.fields.forEach(function (f) { var el = $('#s_' + f[0]); if (el) out[f[0]] = el.type === 'checkbox' ? (el.checked ? '1' : '0') : el.value; }); });
        call('settings.save', { settings: out }).then(function (r) {
          SP.toast('Pengaturan tersimpan.', 'ok');
          if (r.settings && r.settings.school_name) { CFG.SCHOOL_NAME = r.settings.school_name; }
        }).catch(function (e) { SP.toast(e.message, 'error'); });
      };
    }).catch(function (e) { $('#setBox').innerHTML = errBox(e); });
  }
  function settingField(f, val) {
    var key = f[0], label = f[1], type = f[2], req = f[3];
    var v = val === undefined || val === null ? '' : String(val);
    var id = 's_' + key;
    var input;
    if (type === 'textarea') input = '<textarea id="' + id + '" class="input" rows="3">' + esc(v) + '</textarea>';
    else if (type === 'money') input = '<input id="' + id + '" class="input" type="number" min="0" step="1000" value="' + esc(v) + '">';
    else if (type === 'date') input = '<input id="' + id + '" class="input" type="date" value="' + esc(v.slice(0, 10)) + '">';
    else if (type === 'color') input = '<input id="' + id + '" class="input" type="color" value="' + esc(v || '#047857') + '">';
    else if (type === 'select:open') input = '<select id="' + id + '" class="input"><option value="1"' + (isTrue(v) ? ' selected' : '') + '>Aktif / Dibuka</option><option value="0"' + (!isTrue(v) ? ' selected' : '') + '>Nonaktif / Ditutup</option></select>';
    else if (type === 'select:yes') input = '<select id="' + id + '" class="input"><option value="1"' + (isTrue(v) ? ' selected' : '') + '>Ya</option><option value="0"' + (!isTrue(v) ? ' selected' : '') + '>Tidak</option></select>';
    else {
      var t = type === 'email' ? ' type="email"' : '';
      input = '<input id="' + id + '" class="input"' + t + ' value="' + esc(v) + '">';
    }
    var full = type === 'textarea' ? ' full' : '';
    return '<div class="field' + full + '"><label>' + esc(label) + (req ? ' <span class="req">*</span>' : '') + '</label>' + input + '</div>';
  }

  /* ================= Shared helpers ================= */
  function getOpts() {
    if (state.opts) return Promise.resolve(state.opts);
    return call('options').then(function (d) { state.opts = d; return d; });
  }
  function downloadPdf(p, fallbackName) {
    if (!p || !p.base64) { SP.toast('Dokumen tidak tersedia.', 'error'); return; }
    SP.downloadBase64(p.base64, p.filename || fallbackName || 'dokumen.pdf', p.mime || 'application/pdf');
  }
  function openBase64(b64, mime) {
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([bytes], { type: mime || 'application/octet-stream' }));
    window.open(url, '_blank');
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }

  /* ================= GLOBAL EVENTS & INIT ================= */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var fn = ACT[el.getAttribute('data-act')];
    if (fn) { e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-form]');
    if (!f) return;
    var fn = ACT['form:' + f.getAttribute('data-form')];
    if (fn) { e.preventDefault(); fn(f); }
  });
  document.addEventListener('sp:auth', function () {
    if (!SP.token.get()) return;
    SP.token.clear(); state.me = null;
    SP.toast('Sesi berakhir. Silakan masuk kembali.', 'error');
    renderLogin();
  });
  function showRevBanner() {
    if (!state.me) return;
    if ($('#revBanner')) return;
    var actions = document.querySelector('.admin-topbar .top-actions');
    if (!actions) return;
    var bar = document.createElement('button');
    bar.id = 'revBanner';
    bar.type = 'button';
    bar.className = 'btn btn-sm btn-outline';
    bar.style.cssText = 'gap:6px;font-size:12px';
    bar.innerHTML = SP.icon('refresh', 15) + ' Data diperbarui';
    bar.onclick = function () { route(); refreshNotifs(); setTimeout(prefetchAll, 500); };
    actions.insertBefore(bar, actions.firstChild);
  }
  document.addEventListener('sp:dbchange', showRevBanner);
  document.addEventListener('click', function (e) {
    var p = $('#notifPanel');
    if (p && p.classList.contains('open') && !e.target.closest('#notifPanel') && !e.target.closest('#notifBtn')) p.classList.remove('open');
  });
  window.addEventListener('hashchange', route);

  function boot() {
    initTheme();
    var token = SP.token.get();
    if (!token) { renderLogin(); return; }
    call('auth.me').then(function (d) {
      if (STAFF.indexOf(d.user.role) === -1) throw new Error('Bukan akun staf.');
      state.me = d.user;
      renderShell();
      route();
      refreshNotifs();
      setTimeout(prefetchAll, 600);
    }).catch(function () {
      SP.token.clear();
      renderLogin();
    });
  }

  /* Modal umum: catatan + konfirmasi lanjutan */
  function noteModal(title, text, okLabel, danger) {
    return new Promise(function (resolve) {
      var m = SP.openModal({
        title: title, size: 'slim',
        body: '<p style="margin:0 0 12px;color:var(--muted);font-size:13px">' + esc(text) + '</p>' +
          '<div class="field"><label>Catatan (opsional)</label><textarea id="nt" class="input" rows="3" placeholder="Tulis catatan…"></textarea></div>',
        footer: '<button class="btn btn-outline" data-cancel>Tidak</button>' +
          '<button class="btn ' + (danger ? 'btn-danger' : 'btn-primary') + '" data-ok>' + esc(okLabel || 'Lanjutkan') + '</button>'
      });
      if (!m) return resolve(null);
      m.root.querySelector('[data-ok]').onclick = function () { var v = m.root.querySelector('#nt').value; m.close(); resolve(v); };
      m.root.querySelector('[data-cancel]').onclick = function () { m.close(); resolve(null); };
    });
  }

  function openBroadcast() {
    var m = SP.openModal({
      title: 'Pengumuman Massal', size: 'slim',
      body: '<div class="field" style="margin-bottom:12px"><label>Judul</label><input id="bTitle" class="input" placeholder="Contoh: Jadwal verifikasi berkas"></div>' +
        '<div class="field" style="margin-bottom:12px"><label>Isi pengumuman</label><textarea id="bBody" class="input" rows="4"></textarea></div>' +
        '<div class="field" style="margin-bottom:12px"><label>Penerima</label><select id="bRole" class="input"><option value="all">Semua pengguna aktif</option>' +
        STAFF_OPTIONS.map(function (o) { return '<option value="' + o.value + '">' + esc(o.label) + '</option>'; }).join('') +
        '<option value="pendaftar">Calon Peserta Didik</option></select></div>' +
        '<div class="field"><label>Tautan (opsional)</label><input id="bLink" class="input" placeholder="#/ppdb"></div>',
      footer: '<button class="btn btn-outline" data-mclose>Batal</button><button class="btn btn-primary" id="bSend">Kirim</button>'
    });
    if (!m) return;
    $('#bSend', m.root).onclick = function () {
      var title = $('#bTitle', m.root).value.trim(), body = $('#bBody', m.root).value.trim();
      if (!title || !body) { SP.toast('Judul dan isi wajib diisi.', 'error'); return; }
      call('notif.broadcast', { title: title, body: body, role: $('#bRole', m.root).value, link: $('#bLink', m.root).value.trim() }).then(function (d) {
        SP.toast('Pengumuman terkirim ke ' + d.sent + ' pengguna.', 'ok'); m.close(); refreshNotifs();
      }).catch(function (e) { SP.toast(e.message, 'error'); });
    };
  }

  boot();
})();
